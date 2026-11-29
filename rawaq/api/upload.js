import { put, del } from '@vercel/blob';
import crypto from 'node:crypto';

const MAX = 4.3 * 1024 * 1024;
const WINDOW = 10 * 60 * 1000;
const PER_IP = 80;
const hits = new Map();

function readRaw(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX) { reject(Object.assign(new Error('too large'), { code: 413 })); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

const BLOB_URL = /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/f\/[A-Za-z0-9._-]{8,120}$/;
const delHits = new Map();

async function remove(req, reply) {
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  const now = Date.now();
  const h = (delHits.get(ip) || []).filter((t) => now - t < WINDOW);
  if (h.length >= 120) return reply(429, { error: 'too many requests' });
  h.push(now);
  delHits.set(ip, h);
  let body = req.body;
  try {
    if (!body || typeof body !== 'object' || Buffer.isBuffer(body)) {
      const raw = Buffer.isBuffer(body) ? body : await readRaw(req);
      body = JSON.parse(raw.toString('utf8') || '{}');
    }
  } catch (_) { return reply(400, { error: 'bad body' }); }
  const urls = Array.isArray(body && body.urls) ? body.urls.filter((u) => typeof u === 'string' && BLOB_URL.test(u)).slice(0, 16) : [];
  if (!urls.length) return reply(400, { error: 'no valid urls' });
  try {
    await del(urls);
    return reply(200, { deleted: urls.length });
  } catch (e) {
    return reply(502, { error: 'storage error: ' + String((e && e.message) || e).slice(0, 120) });
  }
}

export default async function handler(req, res) {
  const reply = (status, body) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify(body));
  };
  if (req.method !== 'POST' && req.method !== 'DELETE') return reply(405, { error: 'POST or DELETE only' });
  if (!process.env.BLOB_READ_WRITE_TOKEN) return reply(500, { error: 'storage not configured' });
  if (req.method === 'DELETE') return remove(req, reply);

  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim();
  const now = Date.now();
  const h = (hits.get(ip) || []).filter((t) => now - t < WINDOW);
  if (h.length >= PER_IP) return reply(429, { error: 'too many uploads, try again later' });
  h.push(now);
  hits.set(ip, h);
  if (hits.size > 10000) for (const [k, v] of hits) if (!v.some((t) => now - t < WINDOW)) hits.delete(k);

  let body;
  try { body = Buffer.isBuffer(req.body) ? req.body : await readRaw(req); } catch (e) {
    return reply(e && e.code === 413 ? 413 : 400, { error: e && e.code === 413 ? 'part too large' : 'bad body' });
  }
  if (!body.length) return reply(400, { error: 'empty' });
  if (body.length > MAX) return reply(413, { error: 'part too large' });

  try {
    const blob = await put(`f/${crypto.randomBytes(12).toString('hex')}.bin`, body, {
      access: 'public',
      addRandomSuffix: true,
      contentType: 'application/octet-stream',
      cacheControlMaxAge: 31536000,
    });
    return reply(200, { url: blob.url, size: body.length });
  } catch (e) {
    return reply(502, { error: 'storage error: ' + String((e && e.message) || e).slice(0, 120) });
  }
}
