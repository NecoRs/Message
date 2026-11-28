import test from 'node:test';
import assert from 'node:assert/strict';

const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
const jwk = await crypto.subtle.exportKey('jwk', kp.privateKey);
const raw = new Uint8Array(await crypto.subtle.exportKey('raw', kp.publicKey));
const b64u = (u8) => Buffer.from(u8).toString('base64url');
Object.assign(process.env, { VAPID_PUBLIC: b64u(raw), VAPID_PRIVATE_JWK: JSON.stringify(jwk), DB_URL: 'https://db.test', VAPID_SUBJECT: 'https://hamsapp.vercel.app' });
const { default: handler } = await import('../api/push.js');

function call(body) {
  return new Promise((resolve) => {
    const res = { statusCode: 0, headers: {}, setHeader(k, v) { this.headers[k] = v; }, end(b) { resolve({ status: this.statusCode, body: JSON.parse(b) }); } };
    handler({ method: 'POST', body }, res);
  });
}

test('sends a signed VAPID push to the stored subscription', async () => {
  const seen = [];
  globalThis.fetch = async (url, opts = {}) => {
    seen.push({ url: String(url), opts });
    if (String(url) === 'https://db.test/push/ABCDEF.json') return new Response(JSON.stringify({ endpoint: 'https://fcm.googleapis.com/fcm/send/xyz', keys: {} }));
    if (String(url).startsWith('https://fcm.googleapis.com/')) return new Response(null, { status: 201 });
    return new Response('null');
  };
  const r = await call('{"to":"ABCDEF"}');
  assert.equal(r.body.sent, true);
  const push = seen.find((s) => s.url.startsWith('https://fcm.googleapis.com/'));
  const auth = push.opts.headers.Authorization;
  const [, jwt, k] = /^vapid t=([^,]+), k=(.+)$/.exec(auth);
  assert.equal(k, process.env.VAPID_PUBLIC);
  const [h, p, s] = jwt.split('.');
  const claims = JSON.parse(Buffer.from(p, 'base64url'));
  assert.equal(claims.aud, 'https://fcm.googleapis.com');
  assert.equal(claims.sub, 'https://hamsapp.vercel.app');
  const ok = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, kp.publicKey, Buffer.from(s, 'base64url'), new TextEncoder().encode(`${h}.${p}`));
  assert.ok(ok, 'JWT signature verifies with the public key');
});

test('throttles repeated pushes to the same ID', async () => {
  const r = await call({ to: 'ABCDEF' });
  assert.equal(r.body.throttled, true);
});

test('refuses endpoints that are not push services and bad IDs', async () => {
  globalThis.fetch = async (url) => {
    if (String(url).startsWith('https://db.test/push/')) return new Response(JSON.stringify({ endpoint: 'https://evil.example.com/hook' }));
    throw new Error('should not be called: ' + url);
  };
  assert.equal((await call({ to: 'GHJKLM' })).body.reason, 'host');
  assert.equal((await call({ to: 'bad!' })).status, 400);
});
