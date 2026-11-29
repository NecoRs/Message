import test from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { MockAgent, setGlobalDispatcher } from 'undici';

process.env.BLOB_READ_WRITE_TOKEN = 'vercel_blob_rw_LiXPxxLJhK8cOPbZ_testtoken';
const agent = new MockAgent();
agent.disableNetConnect();
setGlobalDispatcher(agent);
const seen = [];
agent.get('https://vercel.com').intercept({ path: (p) => p.startsWith('/api/blob'), method: 'PUT' }).reply(200, (opts) => {
  seen.push(opts);
  const pathname = new URL('https://vercel.com' + opts.path).searchParams.get('pathname');
  return { url: `https://lixpxxljhk8copbz.public.blob.vercel-storage.com/${pathname}`, pathname, contentType: 'application/octet-stream', contentDisposition: 'inline' };
}, { headers: { 'content-type': 'application/json' } }).persist();

const { default: handler } = await import('../api/upload.js');

function call(method, body, ip = '1.2.3.4') {
  return new Promise((resolve) => {
    const req = Readable.from(body ? [body] : []);
    req.method = method;
    req.headers = { 'x-forwarded-for': ip, 'content-type': 'application/octet-stream' };
    const res = { statusCode: 0, setHeader() {}, end(b) { resolve({ status: this.statusCode, body: JSON.parse(b) }); } };
    handler(req, res);
  });
}

test('stores an encrypted part and returns its public URL', async () => {
  const r = await call('POST', Buffer.alloc(3000, 9));
  assert.equal(r.status, 200, JSON.stringify(r.body));
  assert.match(r.body.url, /^https:\/\/lixpxxljhk8copbz\.public\.blob\.vercel-storage\.com\/f\/[0-9a-f]{24}/);
  assert.equal(seen.length, 1);
});

test('rejects oversized, empty and non-POST requests', async () => {
  assert.equal((await call('POST', Buffer.alloc(4.5 * 1024 * 1024))).status, 413);
  assert.equal((await call('POST', null)).status, 400);
  assert.equal((await call('GET', null)).status, 405);
});

test('rate limits one address', async () => {
  let last;
  for (let i = 0; i < 81; i++) last = await call('POST', Buffer.alloc(10, 1), '9.9.9.9');
  assert.equal(last.status, 429);
});

test('deletes stored parts and ignores foreign URLs', async () => {
  const dels = [];
  agent.get('https://vercel.com').intercept({ path: (p) => p.startsWith('/api/blob/delete'), method: 'POST' }).reply(200, (opts) => { dels.push(JSON.parse(opts.body)); return {}; }, { headers: { 'content-type': 'application/json' } }).persist();
  const good = 'https://lixpxxljhk8copbz.public.blob.vercel-storage.com/f/abcdef0123456789abcdef01-x.bin';
  const r = await new Promise((resolve) => {
    const req = Readable.from([Buffer.from(JSON.stringify({ urls: [good, 'https://evil.example.com/f/x', 'nope'] }))]);
    req.method = 'DELETE';
    req.headers = { 'x-forwarded-for': '5.5.5.5', 'content-type': 'application/json' };
    const res = { statusCode: 0, setHeader() {}, end(b) { resolve({ status: this.statusCode, body: JSON.parse(b) }); } };
    handler(req, res);
  });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  assert.equal(r.body.deleted, 1);
  assert.deepEqual(dels[0].urls, [good]);
});
