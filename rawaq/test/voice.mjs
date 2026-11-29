import { setup, assert, until, sleep, SHOTS } from './harness.mjs';

const h = await setup(process.argv[2] ? { dir: process.argv[2] } : {});
let failed = false;
const noMp4 = () => {
  const MR = window.MediaRecorder;
  const orig = MR.isTypeSupported.bind(MR);
  MR.isTypeSupported = (t) => (t.startsWith('audio/mp4') || t.startsWith('audio/aac') ? false : orig(t));
};

async function recordAndCheck(A, B, label) {
  await A.page.hover('#btn-mic');
  await A.page.mouse.down();
  await sleep(1800);
  if (label.startsWith('Built-in')) await A.page.screenshot({ path: SHOTS + '/recording.png' });
  const t = await A.page.textContent('#rec-time');
  assert(t !== '0:00', `${label}: the timer runs while recording (${t})`);
  const btns = await A.page.evaluate(() => ['#rec-send', '#rec-bar .rec-x'].map((q) => { const e = document.querySelector(q); if (!e) return false; const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 20 && r.height > 20 && cs.visibility === 'visible' && cs.display !== 'none' && Number(cs.opacity) > 0.5; }));
  assert(btns[0] && btns[1], `${label}: Send and Cancel buttons are visible while recording`);
  const before = await B.page.locator('#messages .msg.them .media.voice').count();
  await A.page.mouse.up();
  await until(async () => (await B.page.locator('#messages .msg.them .media.voice').count()) > before, 30000, label + ' voice arrives');
  assert(true, `${label}: releasing the mic sends the voice message`);
  await B.page.locator('#messages .msg.them .media.voice .v-play').last().click();
  await until(() => B.page.locator('#messages .msg.them .media.voice.playing .v-wave i.on').count(), 10000, label + ' plays');
  assert(true, `${label}: the receiver can play it`);
  await B.page.locator('#messages .msg.them .media.voice .v-play').last().click();
}

try {
  const A = await h.client('A');
  const B = await h.client('B');
  const idA = await h.signup(A, 'Ali');
  const idB = await h.signup(B, 'Sara');
  await h.startChat(A, idB);
  await h.sendText(A, 'hi');
  await until(() => B.page.locator(`#list [data-id="${idA}"]`).count(), 20000, 'B sees A');
  await h.openChat(B, idA);
  await until(() => A.page.locator('#c-status.on').count(), 15000, 'online');

  await recordAndCheck(A, B, 'Built-in recorder (MP4/AAC, as on iPhone)');
  const mime1 = await A.page.evaluate((cid) => JSON.parse(localStorage.getItem('rawaq.m.' + cid)).filter((m) => m.media && m.media.kind === 'audio').pop().media.mime, idB);
  assert(mime1 === 'audio/mp4', 'recorded as MP4/AAC, which plays on iPhone and Android: ' + mime1);

  await A.page.addInitScript(noMp4);
  await A.page.reload();
  await A.page.waitForSelector('#v-main.on');
  await h.openChat(A, idB);
  await until(() => A.page.locator('#c-status.on').count(), 20000, 'online again');
  await recordAndCheck(A, B, 'WAV fallback (browsers without MP4 recording)');
  const mime2 = await A.page.evaluate((cid) => JSON.parse(localStorage.getItem('rawaq.m.' + cid)).filter((m) => m.media && m.media.kind === 'audio').pop().media.mime, idB);
  assert(mime2 === 'audio/wav', 'fallback records WAV: ' + mime2);

  await A.page.click('#btn-mic');
  await until(() => A.page.locator('#rec-bar.locked').count(), 5000, 'locked');
  await sleep(1500);
  const before = await B.page.locator('#messages .msg.them .media.voice').count();
  await A.page.click('#rec-send');
  await until(async () => (await B.page.locator('#messages .msg.them .media.voice').count()) > before, 30000, 'tap-to-lock voice arrives');
  assert(true, 'tap, then Send, also works');
  assert(!A.page.errors.length && !B.page.errors.length, 'no page errors');
} catch (e) {
  failed = true;
  console.error('FAIL', e.message);
} finally {
  await h.close();
  process.exit(failed ? 1 : 0);
}
