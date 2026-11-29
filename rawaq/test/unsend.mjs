import { setup, assert, until, sleep, SHOTS } from './harness.mjs';

const h = await setup(process.argv[2] ? { dir: process.argv[2] } : {});
let failed = false;
try {
  const A = await h.client('A');
  const B = await h.client('B');
  const idA = await h.signup(A, 'Ali');
  const idB = await h.signup(B, 'Sara');
  await h.startChat(A, idB);
  await h.sendText(A, 'oops wrong chat');
  await until(() => B.page.locator(`#list [data-id="${idA}"]`).count(), 20000, 'B sees A');
  await h.openChat(B, idA);
  await until(async () => ((await A.page.locator('.seen-line').textContent().catch(() => '')) || '') === 'Seen', 15000, 'A sees Seen');
  assert(true, 'message is seen');

  await A.page.locator('#messages .msg.me .bubble').last().click({ button: 'right' });
  await A.page.waitForSelector('#ctx.open');
  assert(await A.page.locator('#ctx [data-act="unsend"]').isVisible(), 'Unsend is offered for a seen message within 10 minutes');
  await A.page.click('#ctx [data-act="unsend"]');
  await A.page.click('#cf-ok');
  await until(async () => ((await B.page.locator('#messages .msg.them.deleted').textContent().catch(() => '')) || '').includes('Message deleted by sender.'), 15000, 'placeholder for B');
  assert(true, 'the other side sees "Message deleted by sender." in its place');
  assert(!(await B.page.locator('#toasts').textContent()).includes('oops wrong chat'), 'the pop-up notification with the old text is removed too');
  await sleep(400);
  await B.page.screenshot({ path: SHOTS + '/unsent-B.png' });
  await A.page.screenshot({ path: SHOTS + '/unsent-A.png' });
  assert(!(await B.page.locator('#messages').textContent()).includes('oops wrong chat'), 'the original text is gone from the other side');
  assert(((await A.page.locator('#messages .msg.me.deleted').textContent()) || '').includes('You unsent a message.'), 'the sender sees "You unsent a message."');
  assert(!(await A.page.locator('#messages').textContent()).includes('oops wrong chat'), 'and the text is gone for the sender too');
  await sleep(900);
  const stored = await B.page.evaluate((cid) => JSON.parse(localStorage.getItem('rawaq.m.' + cid)).filter((m) => m.del), idA);
  assert(stored.length === 1 && !stored[0].text && !stored[0].media, 'nothing of the original is kept in storage');
  await B.page.locator('#messages .msg.them.deleted .bubble').click({ button: 'right' });
  await B.page.waitForSelector('#ctx.open');
  const acts = await B.page.$$eval('#ctx [data-act]', (bs) => bs.filter((b) => !b.hidden).map((b) => b.dataset.act));
  assert(acts.join(',') === 'delete', 'the placeholder can only be deleted locally: ' + acts.join(','));
  await B.page.keyboard.press('Escape');
  await sleep(300);
  await until(async () => ((await B.page.locator('#list .item').first().textContent()) || '').includes('Message deleted'), 5000, 'list preview');
  assert(true, 'the chat list preview says "Message deleted"');

  await h.sendText(A, 'old message');
  await until(async () => ((await A.page.locator('.seen-line').textContent().catch(() => '')) || '') === 'Seen', 15000, 'second seen');
  await sleep(800);
  await A.page.evaluate((cid) => {
    const k = 'rawaq.m.' + cid;
    const list = JSON.parse(localStorage.getItem(k));
    list[list.length - 1].ts -= 11 * 60 * 1000;
    localStorage.setItem(k, JSON.stringify(list));
  }, idB);
  await A.page.evaluate(() => { window.onbeforeunload = null; });
  await A.page.reload();
  await A.page.waitForSelector('#v-main.on');
  await h.openChat(A, idB);
  await A.page.locator('#messages .msg.me:not(.deleted) .bubble').last().click({ button: 'right' });
  await A.page.waitForSelector('#ctx.open');
  assert(!(await A.page.locator('#ctx [data-act="unsend"]').isVisible()), 'after 10 minutes a seen message can no longer be unsent');
  assert(!A.page.errors.length && !B.page.errors.length, 'no page errors');
} catch (e) {
  failed = true;
  console.error('FAIL', e.message);
} finally {
  await h.close();
  process.exit(failed ? 1 : 0);
}
