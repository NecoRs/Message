import { setup, assert, until, sleep, SHOTS } from './harness.mjs';

const h = await setup(process.argv[2] ? { dir: process.argv[2] } : {});
let failed = false;
const vis = async (page, sel) => (await page.locator(sel).count()) > 0 && page.locator(sel).first().isVisible();
try {
  const A = await h.client('A');
  const B = await h.client('B');
  const C = await h.client('C');
  const idA = await h.signup(A, 'Ali');
  const idB = await h.signup(B, 'Sara');
  const idC = await h.signup(C, 'Omar');

  await h.startChat(A, idB, { request: false });
  assert(!(await vis(A.page, '#input')), 'a new chat has no text box');
  assert((await A.page.textContent('#btn-req-send')) === 'Request to Chat', 'it shows a "Request to Chat" button instead');
  assert((await A.page.locator('#btn-voice.locked').count()) && (await A.page.locator('#btn-video.locked').count()), 'call and video buttons are locked');
  await A.page.click('#btn-voice');
  await sleep(300);
  assert((await A.page.locator('#call').getAttribute('hidden')) !== null, 'tapping call starts nothing');
  assert(((await A.page.textContent('#toasts')) || '').includes('once your request is accepted'), 'and explains why');
  assert(!((await A.page.textContent('#c-status')) || '').includes('Active'), 'their online status is hidden');
  await A.page.screenshot({ path: SHOTS + '/req-new.png' });

  await sleep(1500);
  assert(!(await B.page.locator('#req-count:not([hidden])').count()), 'nothing reaches them before you send the request');
  await A.page.click('#btn-req-send');
  await A.page.waitForSelector('#req-bar[data-state="out"]');
  assert(((await A.page.textContent('#req-title')) || '') === 'Request sent', 'the bar switches to "Request sent"');

  await until(() => B.page.locator('#req-count:not([hidden])').count(), 20000, 'B gets request');
  assert((await B.page.textContent('#req-count')) === '1', 'the Chat Requests button shows 1');
  assert((await B.page.locator(`#list [data-id="${idA}"]`).count()) === 0, 'the requester does not appear in Messages');
  assert(((await B.page.textContent('#toasts')) || '').includes('Ali wants to chat'), 'they get a "wants to chat" notification');
  await B.page.screenshot({ path: SHOTS + '/req-home.png' });
  await B.page.click('#btn-requests');
  await B.page.waitForSelector('#m-requests.open');
  await sleep(500);
  const row = B.page.locator(`#req-list [data-id="${idA}"]`);
  assert(((await row.textContent()) || '').includes('Ali') && ((await row.textContent()) || '').includes(idA), 'the request shows their name and ID');
  assert((await row.locator('.req-yes').count()) && (await row.locator('.req-no').count()), 'with ✓ and ✗ buttons');
  await B.page.screenshot({ path: SHOTS + '/req-sheet.png' });
  await row.locator('.req-yes').click();
  await B.page.waitForSelector(`#req-list [data-id="${idA}"]`, { state: 'detached' });
  await B.page.keyboard.press('Escape');
  await until(() => B.page.locator(`#list [data-id="${idA}"]`).count(), 5000, 'A in B list');
  assert(true, 'accepting moves them into Messages');
  await A.page.waitForSelector('#input', { state: 'visible', timeout: 20000 });
  assert(true, 'the requester’s text box appears once accepted');
  await until(async () => ((await A.page.locator('#messages .note-line').textContent().catch(() => '')) || '').includes('Sara accepted your chat request'), 10000, 'A note');
  assert(true, 'the chat says "Sara accepted your chat request"');
  assert(!(await A.page.locator('#btn-voice.locked').count()), 'calls are unlocked');
  await h.sendText(A, 'hello after accept');
  await h.openChat(B, idA);
  await until(async () => (await B.page.locator('#messages .msg.them .text').allTextContents()).includes('hello after accept'), 15000, 'B gets text');
  assert(((await B.page.locator('#messages .note-line').textContent()) || '').includes('You accepted Ali’s chat request'), 'the accepter’s chat says "You accepted Ali’s chat request"');
  await h.sendText(B, 'hi Ali');
  await until(async () => (await A.page.locator('#messages .msg.them .text').allTextContents()).includes('hi Ali'), 15000, 'A gets text');
  assert(true, 'messages flow both ways after accepting');
  await until(() => A.page.locator('#c-status.on').count(), 20000, 'online after accept');
  assert(true, 'online status is shared only after accepting');

  await h.startChat(C, idB, { accept: false });
  await until(async () => (await B.page.locator('#req-count:not([hidden])').count()) > 0, 20000, 'C request');
  await B.page.click('#btn-back').catch(() => {});
  await B.page.click('#btn-requests');
  await B.page.waitForSelector('#m-requests.open');
  await B.page.locator(`#req-list [data-id="${idC}"] .req-no`).click();
  await B.page.waitForSelector(`#req-list [data-id="${idC}"]`, { state: 'detached' });
  await B.page.keyboard.press('Escape');
  await until(async () => ((await C.page.textContent('#req-title')) || '') === 'Request declined', 20000, 'C sees declined');
  assert(true, 'declining tells the requester "Request declined"');
  assert((await C.page.textContent('#btn-req-send')) === 'Request again', 'and offers "Request again"');
  assert((await B.page.locator(`#list [data-id="${idC}"]`).count()) === 0, 'a declined person never appears in Messages');
  await C.page.click('#btn-req-send');
  await until(async () => (await B.page.locator('#req-count:not([hidden])').count()) > 0, 20000, 'C again');
  assert(true, 'they can request again');
  await C.page.click('#btn-req-cancel');
  await C.page.click('#cf-ok');
  await until(async () => (await B.page.locator('#req-count:not([hidden])').count()) === 0, 20000, 'cancel reaches B');
  assert(true, 'cancelling the request removes it from the other side');

  await C.page.evaluate(() => { window.onbeforeunload = null; });
  const D = await h.client('D');
  const idD = await h.signup(D, 'Dana');
  await h.startChat(C, idD, { accept: false });
  await h.startChat(D, idC, { accept: false });
  await until(async () => !(await C.page.locator('#req-bar:not([hidden])').count()) && (await C.page.locator('#input').isVisible()), 20000, 'mutual C');
  await until(async () => await D.page.locator('#input').isVisible(), 20000, 'mutual D');
  assert(true, 'when both send a request to each other, the chat opens for both');

  await A.page.addInitScript(() => {
    const k = 'rawaq.contacts';
    const cs = JSON.parse(localStorage.getItem(k) || '{}');
    if (cs.OLDFR9) return;
    cs.OLDFR9 = { id: 'OLDFR9', name: 'Old friend', unread: 0, last: { text: 'from before', me: false, ts: Date.now() - 864e5 }, updated: Date.now() - 864e5, seen: 0 };
    localStorage.setItem(k, JSON.stringify(cs));
  });
  await A.page.evaluate(() => { window.onbeforeunload = null; });
  await A.page.reload();
  await A.page.waitForSelector('#v-main.on');
  await h.openChat(A, 'OLDFR9');
  assert(await A.page.locator('#input').isVisible() && !(await A.page.locator('#req-bar:not([hidden])').count()), 'chats that existed before this update keep working without a request');
  assert(!A.page.errors.length && !B.page.errors.length && !C.page.errors.length, 'no page errors');
} catch (e) {
  failed = true;
  console.error('FAIL', e.message);
} finally {
  await h.close();
  process.exit(failed ? 1 : 0);
}
