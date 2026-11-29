import { setup, assert, until, sleep, SHOTS } from './harness.mjs';

const h = await setup(process.argv[2] ? { dir: process.argv[2] } : {});
let failed = false;
try {
  const A = await h.client('A');
  const B = await h.client('B');
  const idA = await h.signup(A, 'علي');
  const idB = await h.signup(B, 'سارة');
  await h.startChat(B, idA);
  await h.sendText(B, 'هلا');
  await until(() => A.page.locator(`#list [data-id="${idB}"]`).count(), 20000, 'A sees B');
  await h.openChat(A, idB);
  await until(async () => (await A.page.textContent('#c-name')) === 'سارة', 10000, 'name');

  await A.page.click('#btn-chat-menu');
  await A.page.click('#btn-block');
  await A.page.click('#cf-ok');
  await until(async () => (await A.page.textContent('#c-name')) === 'User not found', 5000, 'A sees not found');
  assert(true, 'blocker sees "User not found"');
  assert((await A.page.locator('#c-avatar.gone').count()) === 1, 'blocked person\'s photo is replaced');
  await A.page.click('.chat-who.head-open');
  await A.page.waitForSelector('#profile.open');
  assert(await A.page.locator('#pf-id').evaluate((e) => e.closest('.pf-row').hidden), 'blocked person\'s ID is hidden');
  await A.page.keyboard.press('Escape');
  await sleep(500);
  await h.sendText(A, 'تجربة');
  await until(() => A.page.locator('#messages .msg.me.err .err-line').count(), 5000, 'A error line');
  assert((await A.page.locator('#messages .msg.me.err .err-line').last().textContent()).includes('Couldn’t send'), 'sending to a blocked person shows the red error');

  await until(async () => (await B.page.textContent('#c-name')) === 'User not found', 20000, 'B sees not found');
  assert(true, 'the blocked person also sees "User not found"');
  await h.sendText(B, 'وينك؟');
  await until(() => B.page.locator('#messages .msg.me.err').count(), 5000, 'B error');
  assert(true, 'the blocked person gets the red error when sending');
  await sleep(700);
  await B.page.screenshot({ path: SHOTS + '/blocked-B.png' });
  const mid = await B.page.evaluate(() => {
    const c = (e) => { const r = e.getBoundingClientRect(); return r.top + r.height / 2; };
    return Math.abs(c(document.querySelector('#c-name')) - c(document.querySelector('#c-avatar')));
  });
  assert(mid < 3, `"User not found" is vertically centred next to the photo (off by ${mid.toFixed(1)}px)`);
  const tickShown = await B.page.locator('#messages .msg.me.err .bubble .tick').last().evaluate((t) => getComputedStyle(t).display !== 'none').catch(() => false);
  assert(!tickShown, 'no error icon is drawn on top of the failed message text');

  await A.page.click('#btn-chat-menu');
  await A.page.click('#btn-block');
  await until(async () => (await A.page.textContent('#c-name')) === 'سارة', 5000, 'A unblocked');
  await until(async () => (await B.page.textContent('#c-name')) === 'علي', 20000, 'B restored');
  assert(true, 'unblocking restores both sides');
  await B.page.locator('#messages .msg.me.err .err-line').last().click();
  await until(async () => ((await A.page.locator('#messages .msg.them .text').last().textContent()) || '').includes('وينك'), 20000, 'retry delivered');
  assert(true, 'tapping the error resends the message after unblock');
  assert(!A.page.errors.length && !B.page.errors.length, 'no page errors');
} catch (e) {
  failed = true;
  console.error('FAIL', e.message);
} finally {
  await h.close();
  process.exit(failed ? 1 : 0);
}
