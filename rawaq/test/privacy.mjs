import { setup, assert, until, sleep, SHOTS } from './harness.mjs';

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
  assert(!A.page.errors.length, 'no page errors');
} catch (e) {
  failed = true;
  console.error('FAIL', e.message);
} finally {
  await h.close();
  process.exit(failed ? 1 : 0);
}
