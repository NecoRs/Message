import { setup, assert, until, sleep, SHOTS, here } from './harness.mjs';
import fs from 'node:fs';
import path from 'node:path';
let swBackup = null;

const h = await setup(process.argv[2] ? { dir: process.argv[2] } : {});
let failed = false;
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
try {
  const A = await h.client('A', { ctx: { isMobile: true, hasTouch: true, userAgent: IPHONE } });
  const B = await h.client('B');
  await h.signup(A, 'Ali');
  const idB = await h.signup(B, 'Sara');
  await h.startChat(A, idB);
  await h.sendText(A, 'private words');
  await sleep(500);
  const shown = () => A.page.evaluate(() => getComputedStyle(document.getElementById('privacy')).display !== 'none');
  assert(!(await shown()), 'no blur while using the app');

  await A.page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  assert(await shown(), 'leaving the app covers it with a blur straight away');
  const cover = await A.page.evaluate(() => {
    const r = document.getElementById('privacy').getBoundingClientRect();
    const cs = getComputedStyle(document.getElementById('privacy'));
    return { full: r.width >= innerWidth && r.height >= innerHeight, blur: (cs.backdropFilter || cs.webkitBackdropFilter || '').includes('blur'), z: +cs.zIndex };
  });
  assert(cover.full && cover.blur && cover.z >= 9999, 'the blur covers the whole screen above everything');
  await A.page.screenshot({ path: SHOTS + '/privacy.png' });

  await A.page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await sleep(400);
  assert(!(await shown()), 'coming back removes the blur');

  await A.page.evaluate(() => window.dispatchEvent(new Event('blur')));
  assert(await shown(), 'opening the app switcher (window loses focus) also blurs it');
  await A.page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await sleep(400);
  assert(!(await shown()), 'and returning removes it');

  await A.page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await A.page.tap('#messages');
  await sleep(400);
  assert(!(await shown()), 'a tap always clears it, in case the browser misses the return event');
  const cdp = await A.page.context().newCDPSession(A.page);
  const H = await A.page.evaluate(() => innerHeight);
  const touch = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' || type === 'touchCancel' ? [] : [{ x: 195, y }] });
  await touch('touchStart', H - 8);
  await touch('touchMove', H - 40);
  assert(await shown(), 'swiping up from the bottom edge (home gesture) blurs before iOS takes the app-switcher picture');
  await touch('touchCancel');
  await A.page.tap('#messages');
  await sleep(400);
  assert(!(await shown()), 'tapping back in clears it');
  await touch('touchStart', 300);
  await touch('touchMove', 260);
  await touch('touchEnd');
  assert(!(await shown()), 'normal scrolling in the middle of the screen never blurs');

  const swOk = await A.page.evaluate(async () => { const r = await navigator.serviceWorker.ready; return !!(r && navigator.serviceWorker.controller); }).catch(() => false);
  if (swOk) {
    const swFile = path.join(process.argv[2] ? path.resolve(process.argv[2]) : path.join(here, '..'), 'sw.js');
    swBackup = { file: swFile, text: fs.readFileSync(swFile, 'utf8') };
    fs.writeFileSync(swFile, swBackup.text + '\n// new version ' + Date.now() + '\n');
    const nav = A.page.waitForEvent('framenavigated', { timeout: 20000 }).catch(() => null);
    await A.page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    assert(await nav, 'a new version is picked up and the app reloads itself when you come back to it');
    await A.page.waitForSelector('#v-main.on');
    await until(() => A.page.locator('#v-main.chat-open').count(), 10000, 'chat reopened');
    assert(((await A.page.textContent('#c-name')) || '') === 'Sara', 'after the update it reopens the same chat');
  } else assert(true, 'service worker not available in this run (skipped update check)');
  assert(!A.page.errors.length, 'no page errors');
} catch (e) {
  failed = true;
  console.error('FAIL', e.message);
} finally {
  if (swBackup) fs.writeFileSync(swBackup.file, swBackup.text);
  await h.close();
  process.exit(failed ? 1 : 0);
}
