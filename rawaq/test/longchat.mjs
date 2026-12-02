import { setup, assert, until, sleep, SHOTS } from './harness.mjs';

const h = await setup(process.argv[2] ? { dir: process.argv[2] } : {});
let failed = false;
try {
  const A = await h.client('A');
  const B = await h.client('B');
  const idA = await h.signup(A, 'Ali');
  const idB = await h.signup(B, 'Sara');
  await h.startChat(A, idB);
  await h.sendText(A, 'live');
  await sleep(900);
  await A.page.addInitScript((cid) => {
    const k = 'rawaq.m.' + cid;
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    const list = JSON.parse(localStorage.getItem(k) || '[]');
    const t0 = Date.now() - 3 * 864e5;
    const old = [];
    for (let i = 0; i < 150; i++) old.push({ id: 'old' + i, me: i % 2 === 0, text: 'history ' + i, ts: t0 + i * 60000, st: 'read', seen: true, rr: true });
    old.push({ id: 'quote1', me: false, text: 'see the first one', ts: t0 + 151 * 60000, seen: true, rr: true, re: { id: 'old0', text: 'history 0', me: true } });
    localStorage.setItem(k, JSON.stringify(old.concat(list)));
  }, idB);
  await A.page.evaluate(() => { window.onbeforeunload = null; });
  await A.page.reload();
  await A.page.waitForSelector('#v-main.on');
  await h.openChat(A, idB);
  await sleep(600);
  const rows = () => A.page.locator('#messages .msg[data-id^="old"]').count();
  const n1 = await rows();
  assert(n1 > 0 && n1 <= 60, `a long chat opens with only the latest messages built (${n1} of 150)`);
  assert(await A.page.locator('#messages .msg[data-id="quote1"]').count(), 'the newest messages are there');

  const anchor = await A.page.evaluate(() => {
    const s = document.getElementById('scroller');
    s.scrollTop = 0;
    return true;
  });
  await sleep(500);
  const n2 = await rows();
  assert(anchor && n2 > n1, `scrolling to the top loads older messages (${n1} → ${n2})`);
  const keep = await A.page.evaluate(() => document.getElementById('scroller').scrollTop);
  assert(keep > 200, 'the view does not jump to the very top when older messages load (' + Math.round(keep) + 'px)');

  await A.page.evaluate(() => { const s = document.getElementById('scroller'); s.scrollTop = s.scrollHeight; });
  await sleep(300);
  await A.page.locator('#messages .msg[data-id="quote1"] .quote').click();
  await until(() => A.page.locator('#messages .msg[data-id="old0"]').count(), 5000, 'jump to old message');
  assert(true, 'tapping a reply to a very old message still finds and shows it');
  assert(!((await A.page.textContent('#toasts')) || '').includes('not found'), 'no "message not found" error');
  await A.page.screenshot({ path: SHOTS + '/longchat.png' });
  assert(!A.page.errors.length, 'no page errors');
} catch (e) {
  failed = true;
  console.error('FAIL', e.message);
} finally {
  await h.close();
  process.exit(failed ? 1 : 0);
}
