import { setup, assert, until, sleep, SHOTS } from './harness.mjs';

const h = await setup(process.argv[2] ? { dir: process.argv[2] } : {});
let failed = false;
const texts = (c, sel) => c.page.locator(sel).allTextContents();
const lastThem = async (c) => (await texts(c, '#messages .msg.them .text')).pop() || '';
const openGroup = async (c, name) => {
  await until(() => c.page.locator('#list .item-name', { hasText: name }).count(), 25000, c.name + ' sees group ' + name);
  await c.page.locator('#list li', { has: c.page.locator('.item-name', { hasText: name }) }).first().click();
  await c.page.waitForSelector('#chat-pane:not([hidden])');
};
try {
  const A = await h.client('A');
  const B = await h.client('B');
  const C = await h.client('C');
  const D = await h.client('D');
  const idA = await h.signup(A, 'Ali');
  const idB = await h.signup(B, 'Sara');
  const idC = await h.signup(C, 'Omar');
  const idD = await h.signup(D, 'Dana');
  const back = async (c) => { await c.page.click('#btn-back'); await c.page.waitForSelector('#v-main:not(.chat-open)'); await sleep(450); };
  await h.startChat(A, idB);
  await h.sendText(A, 'hi Sara');
  await back(A);
  await h.startChat(A, idC);
  await h.sendText(A, 'hi Omar');
  await back(A);
  await h.startChat(A, idD);
  await h.sendText(A, 'hi Dana');
  await back(A);

  assert(await A.page.locator('#btn-new-group').isVisible(), 'the home screen has a Create group button above Messages');
  await A.page.click('#btn-new-group');
  await A.page.waitForSelector('#m-gnew.open');
  assert((await A.page.textContent('#gnew-go')).includes('at least 2'), 'it asks you to pick at least 2 people');
  await A.page.fill('#in-gtitle', 'Weekend');
  await A.page.locator(`#gpick label:has(input[value="${idB}"])`).click();
  await A.page.locator(`#gpick label:has(input[value="${idC}"])`).click();
  assert((await A.page.locator('#gchips .gchip').count()) === 2, 'picked people show as chips');
  await A.page.screenshot({ path: SHOTS + '/group-new.png' });
  await A.page.click('#gnew-go');
  await A.page.waitForSelector('#chat-pane:not([hidden])');
  await sleep(500);
  assert((await A.page.textContent('#c-name')) === 'Weekend', 'creating the group opens it');
  const st = await A.page.textContent('#c-status');
  assert(st.includes('Sara') && st.includes('Omar'), 'the header lists the members: ' + st);
  assert(!(await A.page.locator('#btn-voice').isVisible()) && !(await A.page.locator('#btn-video').isVisible()), 'group chats have no call buttons');
  assert((await texts(A, '#messages .note-line')).some((t) => t.includes('You created the group')), 'the chat says "You created the group"');

  await openGroup(B, 'Weekend');
  await openGroup(C, 'Weekend');
  assert((await texts(B, '#messages .note-line')).some((t) => t.includes('Ali created the group')), 'members see "Ali created the group"');

  await h.sendText(A, 'hello group');
  await until(async () => (await lastThem(B)) === 'hello group' && (await lastThem(C)) === 'hello group', 20000, 'fan-out from A');
  assert(true, 'a message reaches every member');
  assert(((await B.page.locator('#messages .msg.them .sender').last().textContent()) || '') === 'Ali', 'it shows who sent it');

  await h.sendText(B, 'hi from Sara');
  await until(async () => (await lastThem(A)) === 'hi from Sara' && (await lastThem(C)) === 'hi from Sara', 20000, 'fan-out from B');
  assert(true, 'members who are not contacts of each other can still talk in the group');
  assert(((await C.page.locator('#messages .msg.them .sender').last().textContent()) || '') === 'Sara', 'with their name from the group');
  assert(!(await C.page.locator('#req-count:not([hidden])').count()), 'group messages from non-contacts do not create chat requests');

  await C.page.locator('#messages .msg.them .bubble').last().click({ button: 'right' });
  await C.page.waitForSelector('#ctx.open');
  await C.page.locator('#ctx-reacts .react').first().click();
  await until(() => B.page.locator('#messages .msg.me .rx').count(), 15000, 'reaction reaches B');
  assert(true, 'reactions work in groups');
  await B.page.screenshot({ path: SHOTS + '/group-chat.png' });

  await B.page.click('.chat-who.head-open');
  await B.page.waitForSelector('#m-gi.open');
  assert((await B.page.locator('#gi-list .gi-item').count()) === 3, 'group info lists the 3 members');
  assert((await B.page.locator('#gi-list .gi-tag').textContent()) === 'Admin', 'the creator is marked Admin');
  await B.page.fill('#in-gname', 'Trip');
  await B.page.click('#gi-save');
  await B.page.keyboard.press('Escape');
  await until(async () => (await A.page.textContent('#c-name')) === 'Trip' && (await C.page.textContent('#c-name')) === 'Trip', 20000, 'rename syncs');
  assert((await texts(A, '#messages .note-line')).some((t) => t.includes('Sara named the group “Trip”')), 'renaming syncs and is written in the chat');

  await A.page.click('#btn-chat-menu');
  await A.page.waitForSelector('#m-gi.open');
  await A.page.click('#gi-add');
  await A.page.waitForSelector('#m-gnew.open');
  await A.page.locator(`#gpick label:has(input[value="${idD}"])`).click();
  await A.page.click('#gnew-go');
  await openGroup(D, 'Trip');
  await until(async () => (await texts(B, '#messages .note-line')).some((t) => t.includes('Ali added Dana')), 20000, 'B sees add');
  assert(true, 'adding someone syncs to everyone');
  await h.sendText(D, 'Dana here');
  await until(async () => (await lastThem(A)) === 'Dana here' && (await lastThem(B)) === 'Dana here' && (await lastThem(C)) === 'Dana here', 20000, 'new member messages');
  assert(true, 'the new member can message everyone');

  await C.page.click('.chat-who.head-open');
  await C.page.waitForSelector('#m-gi.open');
  await C.page.click('#gi-leave');
  await C.page.click('#cf-ok');
  await until(async () => (await texts(A, '#messages .note-line')).some((t) => t.includes('Omar left the group')), 20000, 'A sees leave');
  assert(true, 'leaving is shown to the others');
  await C.page.keyboard.press('Escape');
  await sleep(300);
  const lstate = await C.page.evaluate(() => ({ title: document.getElementById('req-title').textContent, barHidden: document.getElementById('req-bar').hidden, composer: document.getElementById('composer').hidden, modal: !!document.querySelector('.modal.open'), cs: document.getElementById('c-status').textContent }));
  assert(lstate.title === 'You left this group', 'the one who left can no longer send ' + JSON.stringify(lstate));
  await h.sendText(A, 'after Omar left');
  await until(async () => (await lastThem(B)) === 'after Omar left', 20000, 'B gets post-leave msg');
  await sleep(1500);
  assert((await lastThem(C)) !== 'after Omar left', 'messages after leaving do not reach them');
  await back(B);
  const prev = await B.page.locator('#list li', { has: B.page.locator('.item-name', { hasText: 'Trip' }) }).first().locator('.item-preview').textContent();
  assert(prev.startsWith('Ali:'), 'the chat list shows who wrote the last message: ' + prev);
  await B.page.screenshot({ path: SHOTS + '/group-list.png' });
  assert(![A, B, C, D].some((x) => x.page.errors.length), 'no page errors');
} catch (e) {
  failed = true;
  console.error('FAIL', e.message);
} finally {
  await h.close();
  process.exit(failed ? 1 : 0);
}
