import { setup, assert, until, sleep, SHOTS } from './harness.mjs';

const h = await setup(process.argv[2] ? { dir: process.argv[2] } : {});
let failed = false;
const texts = (c) => c.page.locator('#messages .msg .text').allTextContents();
try {
  const A = await h.client('A');
  const B = await h.client('B');
  await h.signup(A, 'Ali');
  const idB = await h.signup(B, 'Sara');
  await h.startChat(A, idB);
  for (const t of ['one', 'two', 'three']) { await h.sendText(A, t); await sleep(150); }
  await sleep(600);
  const del = async () => {
    await A.page.locator('#messages .msg.me .bubble', { hasText: 'two' }).click({ button: 'right' });
    await A.page.waitForSelector('#ctx.open');
    await A.page.click('#ctx [data-act="delete"]');
    await sleep(300);
  };
  await del();
  assert(!(await texts(A)).includes('two'), 'Delete for you removes the message right away (no confirm box)');
  const toastTxt = (await A.page.textContent('#toasts')) || '';
  assert(toastTxt.includes('Message deleted') && (await A.page.locator('#toasts .toast-act').isVisible()), 'a notice with an Undo button appears at the top');
  assert(await A.page.locator('#toasts .toast-x').isVisible(), 'it can be closed');
  await A.page.screenshot({ path: SHOTS + '/undo.png' });
  await A.page.click('#toasts .toast-act');
  await sleep(500);
  assert((await texts(A)).join(',') === 'one,two,three', 'Undo puts the message back in its place');
  await sleep(900);
  const stored = await A.page.evaluate((cid) => JSON.parse(localStorage.getItem('rawaq.m.' + cid)).filter((m) => !m.sys).map((m) => m.text).join(','), idB);
  assert(stored === 'one,two,three', 'and keeps it after a reload');

  await del();
  await A.page.click('#toasts .toast-x');
  await sleep(500);
  assert(!(await A.page.locator('#toasts .toast-act').count()), 'closing the notice hides it');
  assert(!(await texts(A)).includes('two'), 'and the message stays deleted');

  await A.page.evaluate((cid) => { window.onbeforeunload = null; }, idB);
  await h.sendText(A, 'four');
  await sleep(300);
  await A.page.locator('#messages .msg.me .bubble', { hasText: 'four' }).click({ button: 'right' });
  await A.page.waitForSelector('#ctx.open');
  await A.page.click('#ctx [data-act="delete"]');
  await sleep(10800);
  assert(!(await A.page.locator('#toasts .toast-act').count()), 'the notice disappears by itself after 10 seconds');
  assert(!(await texts(A)).includes('four'), 'leaving the message deleted');
  assert(!A.page.errors.length && !B.page.errors.length, 'no page errors');
} catch (e) {
  failed = true;
  console.error('FAIL', e.message);
} finally {
  await h.close();
  process.exit(failed ? 1 : 0);
}
