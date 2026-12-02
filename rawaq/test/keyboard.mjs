import { setup, assert, until, sleep, SHOTS } from './harness.mjs';

const h = await setup(process.argv[2] ? { dir: process.argv[2] } : {});
let failed = false;
const fakeVV = () => {
  const t = new EventTarget();
  let height = null;
  const vv = {
    get height() { return height == null ? window.innerHeight : height; }, get width() { return window.innerWidth; }, offsetTop: 0, offsetLeft: 0, scale: 1,
    addEventListener: t.addEventListener.bind(t), removeEventListener: t.removeEventListener.bind(t),
  };
  Object.defineProperty(window, 'visualViewport', { value: vv, configurable: true });
  window.__kb = (hgt) => { height = hgt; t.dispatchEvent(new Event('resize')); };
};
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
try {
  const A = await h.client('A', { viewport: { width: 390, height: 780 }, ctx: { isMobile: true, hasTouch: true, userAgent: IPHONE, screen: { width: 390, height: 844 } } });
  await A.page.addInitScript(fakeVV);
  const B = await h.client('B');
  const idA = await h.signup(A, 'Ali');
  const idB = await h.signup(B, 'Sara');
  await A.page.reload();
  await A.page.waitForSelector('#v-main.on');
  await h.startChat(A, idB);
  for (let i = 0; i < 25; i++) await h.sendText(A, 'message ' + i);
  await A.page.locator('#input').blur();
  await sleep(1200);
  const appH = () => A.page.evaluate(() => Math.round(document.getElementById('app').getBoundingClientRect().height));
  const full = await appH();
  const composerGap = () => A.page.evaluate(() => Math.round(document.getElementById('app').getBoundingClientRect().bottom - document.querySelector('.composer-box').getBoundingClientRect().bottom));
  const gapClosed = await composerGap();

  await A.page.tap('#input');
  await sleep(60);
  const pre = await appH();
  assert(pre < full - 300, `tapping the input lifts the composer right away, before Safari can push the page (${full} → ${pre})`);
  assert(await A.page.evaluate(() => document.activeElement.id === 'input'), 'the input is focused');
  const kb = 336;
  await A.page.evaluate((v) => window.__kb(v), full - kb);
  await sleep(450);
  assert((await appH()) === full - kb, `it settles exactly on the real keyboard (${await appH()})`);
  const gapOpen = await composerGap();
  assert(gapOpen <= 9 && gapOpen < gapClosed, `no big gap above the keyboard (${gapOpen}px open vs ${gapClosed}px closed)`);
  const atBottom = await A.page.evaluate(() => { const s = document.getElementById('scroller'); return s.scrollHeight - s.scrollTop - s.clientHeight; });
  assert(atBottom < 4, 'the newest message stays in view when the keyboard opens (gap ' + Math.round(atBottom) + 'px)');
  assert((await A.page.evaluate(() => localStorage.getItem('rawaq.kb.390'))) === String(kb), 'keyboard height is remembered');
  await A.page.screenshot({ path: SHOTS + '/keyboard-open.png' });

  await A.page.evaluate(() => document.getElementById('input').blur());
  await sleep(120);
  const mid = await appH();
  assert(mid > full - kb && mid < full, `closing slides the composer down smoothly (${mid}px mid-way)`);
  await sleep(400);
  assert((await appH()) === full, 'and ends at full height');
  await A.page.evaluate((v) => window.__kb(v), full);
  await sleep(200);
  assert((await appH()) === full, 'the late resize from Safari does not make it jump');

  await A.page.tap('#input');
  await sleep(60);
  assert((await appH()) === full - kb, 'next time it lifts to exactly the remembered keyboard height');
  await A.page.evaluate((v) => window.__kb(v), full - kb);
  await sleep(300);
  assert((await appH()) === full - kb, 'no movement when the keyboard arrives');
  await h.sendText(A, 'typed with keyboard');
  assert(await A.page.evaluate(() => document.activeElement.id === 'input'), 'sending keeps the keyboard open');
  assert((await appH()) === full - kb, 'composer stays put after sending');
  assert(!A.page.errors.length && !B.page.errors.length, 'no page errors');
} catch (e) {
  failed = true;
  console.error('FAIL', e.message);
} finally {
  await h.close();
  process.exit(failed ? 1 : 0);
}
