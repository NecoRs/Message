const ID_RE = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/;
const PUSH_HOSTS = [/^fcm\.googleapis\.com$/, /^([a-z0-9-]+\.)*push\.services\.mozilla\.com$/, /^([a-z0-9-]+\.)*push\.apple\.com$/, /^([a-z0-9-]+\.)*notify\.windows\.com$/];
const DB_HOSTS = ['firebaseio.com', 'europe-west1.firebasedatabase.app', 'asia-southeast1.firebasedatabase.app'];
const recent = new Map();
let dbCache = '';
let keyCache = null;

async function resolveDb(v) {
  if (/^https:\/\//.test(v)) return v.replace(/\/+$/, '');
  if (dbCache) return dbCache;
  if (!/^[a-z0-9-]{3,63}$/.test(v)) return '';
  for (const h of DB_HOSTS) {
    const u = `https://${v}.${h}`;
    try {
      const r = await fetch(`${u}/keys/PROBE.json`);
      if (r.ok || r.status === 401) { dbCache = u; return u; }
    } catch (_) {}
  }
  return '';
}

const b64url = (bytes) => Buffer.from(bytes).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const enc = (obj) => b64url(new TextEncoder().encode(JSON.stringify(obj)));

export async function vapidJwt(aud, env) {
  if (!keyCache) {
    keyCache = await crypto.subtle.importKey('jwk', JSON.parse(env.VAPID_PRIVATE_JWK), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  }
  const head = enc({ typ: 'JWT', alg: 'ES256' });
  const body = enc({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: env.VAPID_SUBJECT || 'https://hamsapp.vercel.app' });
  const sig = new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, keyCache, new TextEncoder().encode(`${head}.${body}`)));
  return `${head}.${body}.${b64url(sig)}`;
}

function readBody(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return Promise.resolve(req.body);
  if (typeof req.body === 'string') return Promise.resolve(JSON.parse(req.body));
  if (Buffer.isBuffer(req.body)) return Promise.resolve(JSON.parse(req.body.toString('utf8')));
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (c) => { data += c; if (data.length > 2000) reject(new Error('too big')); });
    req.on('end', () => { try { resolve(JSON.parse(data || '{}')); } catch (e) { reject(e); } });
    req.on('error', reject);
  });
}

export default async function handler(req, res) {
  const env = process.env;
  const reply = (status, body) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify(body));
  };
  if (req.method !== 'POST') return reply(200, { service: 'hams-push' });
  if (!env.DB_URL || !env.VAPID_PUBLIC || !env.VAPID_PRIVATE_JWK) return reply(500, { error: 'not configured' });

  let to;
  try { ({ to } = await readBody(req)); } catch (_) { return reply(400, { error: 'bad body' }); }
  if (typeof to !== 'string' || !ID_RE.test(to)) return reply(400, { error: 'bad id' });

  const now = Date.now();
  if (now - (recent.get(to) || 0) < 10000) return reply(200, { sent: false, throttled: true });
  recent.set(to, now);
  if (recent.size > 5000) for (const [k, t] of recent) if (now - t > 60000) recent.delete(k);

  const db = await resolveDb(String(env.DB_URL).trim());
  if (!db) return reply(502, { error: 'database not reachable' });
  let sub = null;
  try { sub = await (await fetch(`${db}/push/${to}.json`)).json(); } catch (_) {}
  if (!sub || typeof sub.endpoint !== 'string') return reply(200, { sent: false });

  let endpoint;
  try { endpoint = new URL(sub.endpoint); } catch (_) { return reply(200, { sent: false }); }
  if (endpoint.protocol !== 'https:' || !PUSH_HOSTS.some((re) => re.test(endpoint.hostname))) return reply(200, { sent: false, reason: 'host' });

  const jwt = await vapidJwt(`${endpoint.protocol}//${endpoint.host}`, env);
  let r;
  try {
    r = await fetch(endpoint.href, {
      method: 'POST',
      headers: { TTL: '86400', Urgency: 'high', Authorization: `vapid t=${jwt}, k=${env.VAPID_PUBLIC}`, 'Content-Length': '0' },
    });
  } catch (_) {
    return reply(502, { sent: false });
  }
  if (r.status === 404 || r.status === 410) await fetch(`${db}/push/${to}.json`, { method: 'DELETE' }).catch(() => {});
  return reply(200, { sent: r.ok, status: r.status });
}
