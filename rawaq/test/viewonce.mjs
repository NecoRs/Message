import { setup, assert, until, sleep, SHOTS } from './harness.mjs';
import fs from 'node:fs';
import path from 'node:path';

const h = await setup(process.argv[2] ? { dir: process.argv[2] } : {});
let failed = false;
const png = fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'icons', 'icon-512.png'));

try {
  fs.mkdirSync(SHOTS, { recursive: true });
  const A = await h.client('A');
  const B = await h.client('B');
  const idA = await h.signup(A, 'Ali');
  const idB = await h.signup(B, 'Sara');
  await h.startChat(A, idB);
  await h.sendText(A, 'hey');
  await until(() => B.page.locator(`#list [data-id="${idA}"]`).count(), 20000, 'B sees A');
  await h.openChat(B, idA);

  const sendVO = async () => {
    await A.page.setInputFiles('#in-media', { name: 'secret.png', mimeType: 'image/png', buffer: png });
    await A.page.waitForSelector('#m-media.open');
    assert(await A.page.locator('#vo-toggle').isVisible(), 'the send sheet offers "View once" for photos');
    await A.page.click('#vo-toggle');
    assert((await A.page.getAttribute('#vo-toggle', 'aria-pressed')) === 'true', 'view once can be switched on');
    await A.page.click('#f-media button[type=submit]');
  };
  const lastThemVo = () => B.page.locator('#messages .msg.them .media.vo').last();
  const lastMeVo = () => A.page.locator('#messages .msg.me .media.vo').last();

  await sendVO();
  await until(() => lastThemVo().count(), 20000, 'B gets a view-once photo');
  assert((await lastThemVo().textContent()).includes('View photo'), 'receiver sees "View photo"');
  assert((await B.page.locator('#messages .msg.them .media.vo img').count()) === 0, 'no thumbnail or preview is shown before opening');
  assert((await lastMeVo().textContent()).includes('Photo'), 'sender sees a "Photo" pill, not the image');
  assert(h.storageLog.length >= 1, 'view-once photo stored encrypted in project storage');
  await B.page.screenshot({ path: SHOTS + '/vo-pill.png' });

  for (let i = 1; i <= 3; i++) {
    await lastThemVo().click();
    await until(() => B.page.locator('#vo-viewer.ready').count(), 15000, 'viewer shows photo ' + i);
    const shown = (await B.page.locator('#vo-viewer').textContent()) + (await lastThemVo().textContent());
    assert(!/views? left|\d+\s*s\b|\d+\s*sec|of 3|\d:\d\d/i.test(shown), `view ${i}: no remaining views or time is shown`);
    if (i === 1) {
      const w = await B.page.locator('#vo-canvas').evaluate((c) => c.width);
      assert(w > 1, 'photo is decrypted and drawn on a canvas (' + w + 'px)');
      await B.page.screenshot({ path: SHOTS + '/vo-viewer.png' });
      await until(async () => (await lastMeVo().textContent()).includes('Opened'), 15000, 'sender sees Opened');
      assert(true, 'sender is told the photo was opened');
    }
    await B.page.click('#vo-close');
    await sleep(300);
  }
  await until(async () => (await lastThemVo().textContent()).includes('Opened') && (await lastThemVo().getAttribute('class')).includes('dead'), 5000, 'expired after 3 views');
  assert(true, 'after 3 views the photo is disabled');
  await until(() => h.deleteLog.length >= 1, 10000, 'blob deleted');
  assert(h.stored.size === 0 || ![...h.stored.keys()].some((k) => h.deleteLog.some((u) => u.endsWith(k))), 'the encrypted file is deleted from storage');
  const stored = await B.page.evaluate((cid) => JSON.parse(localStorage.getItem('rawaq.m.' + cid)).filter((m) => m.media && m.media.vo), idA);
  assert(stored.length === 1 && stored[0].media.gone && !stored[0].media.key && !stored[0].media.parts, 'the key and file links are wiped from the receiver’s data');
  const sent = await A.page.evaluate((cid) => JSON.parse(localStorage.getItem('rawaq.m.' + cid)).filter((m) => m.media && m.media.vo), idB);
  assert(sent.length === 1 && !sent[0].media.key && !sent[0].media.parts, 'the sender keeps no copy of the photo or its key');

  await sendVO();
  await until(async () => (await B.page.locator('#messages .msg.them .media.vo.live').count()) === 1, 20000, 'second view-once arrives');
  await B.page.locator('#messages .msg.them .media.vo.live').click();
  await until(() => B.page.locator('#vo-viewer.ready').count(), 15000, 'opened once');
  await B.page.click('#vo-close');
  const t0 = Date.now();
  await until(async () => (await B.page.locator('#messages .msg.them .media.vo.live').count()) === 0, 40000, 'expires 30 s after first open');
  const took = Math.round((Date.now() - t0) / 1000);
  assert(took >= 25, `opened once, it expires about 30 seconds later (${took}s after closing)`);

  const webm = await A.page.evaluate(async () => {
    const c = document.createElement('canvas');
    c.width = 320; c.height = 240;
    const g = c.getContext('2d');
    const stream = c.captureStream(30);
    const rec = new MediaRecorder(stream, { mimeType: 'video/webm' });
    const chunks = [];
    rec.ondataavailable = (e) => chunks.push(e.data);
    let f = 0;
    const iv = setInterval(() => { g.fillStyle = `hsl(${(f++ * 12) % 360} 70% 50%)`; g.fillRect(0, 0, 320, 240); }, 33);
    rec.start(100);
    await new Promise((r) => setTimeout(r, 1500));
    rec.stop();
    await new Promise((r) => { rec.onstop = r; });
    clearInterval(iv);
    const buf = new Uint8Array(await new Blob(chunks).arrayBuffer());
    let s2 = '';
    for (let i = 0; i < buf.length; i++) s2 += String.fromCharCode(buf[i]);
    return btoa(s2);
  });
  await A.page.setInputFiles('#in-media', { name: 'clip.webm', mimeType: 'video/webm', buffer: Buffer.from(webm, 'base64') });
  await A.page.waitForSelector('#m-media.open');
  assert(await A.page.locator('#vo-toggle').isVisible(), 'view once is offered for videos too');
  await A.page.click('#vo-toggle');
  await A.page.click('#f-media button[type=submit]');
  await until(async () => ((await B.page.locator('#messages .msg.them .media.vo.live').last().textContent()) || '').includes('View video'), 20000, 'B gets a view-once video');
  assert(true, 'receiver sees "View video"');
  await B.page.locator('#messages .msg.them .media.vo.live').last().click();
  await until(() => B.page.locator('#vo-viewer.ready').count(), 20000, 'video loads');
  const vw = await B.page.locator('#vo-video').evaluate((v) => !v.hidden && v.videoWidth);
  assert(vw > 0, 'view-once video is decrypted and plays (' + vw + 'px)');
  await B.page.screenshot({ path: SHOTS + '/vo-video.png' });
  await B.page.click('#vo-close');
  await until(async () => ((await A.page.locator('#messages .msg.me .media.vo').last().textContent()) || '').includes('Opened'), 15000, 'sender sees video opened');
  assert(true, 'sender sees the video was opened');

  await sendVO();
  await until(async () => (await B.page.locator('#messages .msg.them .media.vo.live').count()) === 2, 20000, 'third view-once arrives');
  await B.page.reload();
  await B.page.waitForSelector('#v-main.on');
  await h.openChat(B, idA);
  await until(async () => (await B.page.locator('#messages .msg.them .media.vo.live').count()) >= 1, 10000, 'unopened survives reload');
  assert(true, 'an unopened view-once photo stays until it is opened');
  assert(!A.page.errors.length && !B.page.errors.length, 'no page errors');
} catch (e) {
  failed = true;
  console.error('FAIL', e.message);
} finally {
  await h.close();
  process.exit(failed ? 1 : 0);
}
