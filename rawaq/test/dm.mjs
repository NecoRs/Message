import { setup, assert, until, sleep, SHOTS } from './harness.mjs';

const h = await setup(process.argv[2] ? { dir: process.argv[2] } : {});
let failed = false;
const texts = (c, sel) => c.page.locator(sel).allTextContents();
try {
  const A = await h.client('A', { clock: true });
  const B = await h.client('B', { clock: true });
  const idA = await h.signup(A, 'Ali');
  const idB = await h.signup(B, 'Sara');
  await h.startChat(A, idB);
  await h.sendText(A, 'before timer');
  await until(() => B.page.locator(`#list [data-id="${idA}"]`).count(), 20000, 'B sees A');
  await h.openChat(B, idA);
  await until(() => A.page.locator('#c-status.on').count(), 15000, 'online');

  await A.page.click('.chat-who.head-open');
  await A.page.waitForSelector('#profile.open');
  assert(await A.page.locator('#pf-dm').isVisible(), 'profile has a Disappearing messages option');
  assert((await A.page.textContent('#pf-dm-state')) === 'Off', 'it is Off by default');
  await A.page.click('#pf-dm');
  await A.page.waitForSelector('#m-dm.open');
  const opts = await texts(A, '#dm-opts .dm-opt');
  assert(opts.join('|') === 'Off|1 hour|12 hours|1 day|2 days', 'choices: ' + opts.join(', '));
  const radios = await A.page.$$eval('#dm-opts .dm-radio', (rs) => rs.map((r) => { const b = r.getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height)]; }));
  assert(radios.every(([w, hh]) => w === hh && w >= 18 && w <= 26), 'the option circles are round, not stretched: ' + JSON.stringify(radios[0]));
  await sleep(800);
  await A.page.screenshot({ path: SHOTS + '/dm-sheet.png' });
  await A.page.locator('#dm-opts .dm-opt', { hasText: '1 hour' }).click();
  await sleep(500);
  await A.page.keyboard.press('Escape');
  await sleep(400);
  await until(async () => (await texts(A, '#messages .dm-line')).some((t) => t.includes('You set disappearing messages to 1 hour')), 5000, 'A line');
  assert(true, 'the chat shows "You set disappearing messages to 1 hour"');
  await until(async () => (await texts(B, '#messages .dm-line')).some((t) => t.includes('Ali set disappearing messages to 1 hour')), 15000, 'B line');
  assert(true, 'the other side sees it too');
  await B.page.click('.chat-who.head-open');
  await B.page.waitForSelector('#profile.open');
  assert((await B.page.textContent('#pf-dm-state')) === '1 hour', 'the setting applies to both sides');
  await B.page.keyboard.press('Escape');
  await sleep(400);
  await A.page.screenshot({ path: SHOTS + '/dm.png' });

  await h.sendText(A, 'will vanish');
  await until(async () => (await texts(B, '#messages .msg.them .text')).some((t) => t.includes('will vanish')), 15000, 'B got it');
  await h.sendText(B, 'me too');
  await until(async () => (await texts(A, '#messages .msg.them .text')).some((t) => t.includes('me too')), 15000, 'A got reply');

  await A.page.clock.fastForward('01:01:00');
  await B.page.clock.fastForward('01:01:00');
  await sleep(2500);
  const a = (await texts(A, '#messages .text')).join(' | ');
  const b = (await texts(B, '#messages .text')).join(' | ');
  assert(!a.includes('will vanish') && !a.includes('me too') && !b.includes('will vanish') && !b.includes('me too'), 'after an hour the new messages are gone on both sides');
  assert(a.includes('before timer') && b.includes('before timer'), 'messages from before the timer stay');

  await B.page.click('.chat-who.head-open');
  await B.page.waitForSelector('#profile.open');
  await B.page.click('#pf-dm');
  await B.page.waitForSelector('#m-dm.open');
  await B.page.locator('#dm-opts .dm-opt', { hasText: 'Off' }).click();
  await until(async () => (await texts(A, '#messages .dm-line')).some((t) => t.includes('Sara turned off disappearing messages')), 20000, 'A sees off');
  assert(true, 'either side can change it (Sara turned it off)');
  assert(!A.page.errors.length && !B.page.errors.length, 'no page errors');
} catch (e) {
  failed = true;
  console.error('FAIL', e.message);
} finally {
  await h.close();
  process.exit(failed ? 1 : 0);
}
