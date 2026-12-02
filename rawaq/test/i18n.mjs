import { setup, assert, until, sleep, SHOTS } from './harness.mjs';

const h = await setup(process.argv[2] ? { dir: process.argv[2] } : {});
let failed = false;
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const ANDROID = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36';
const text = (c, sel) => c.page.textContent(sel).then((t) => (t || '').trim());
try {
  const A = await h.client('A', { ctx: { timezoneId: 'Asia/Riyadh', locale: 'en-US' } });
  assert((await A.page.getAttribute('html', 'dir')) === 'rtl' && (await A.page.getAttribute('html', 'lang')) === 'ar', 'a phone in Saudi Arabia opens in Arabic, right-to-left');
  assert((await text(A, '.tagline')) === 'رسائل خاصة. مشفّرة تمامًا بين الطرفين.', 'the welcome screen is in Arabic');
  assert((await A.page.getAttribute('#in-name', 'placeholder')) === 'اسمك', 'placeholders are translated');
  assert((await text(A, '.lang-chip-name')) === 'العربية', 'the language button shows العربية');
  await A.page.screenshot({ path: SHOTS + '/i18n-ar-welcome.png' });
  const B = await h.client('B');
  const idA = await h.signup(A, 'علي');
  const idB = await h.signup(B, 'Sara');
  assert((await text(A, '.list-title')) === 'الرسائل' && (await text(A, '#btn-requests')).startsWith('طلبات المحادثة'), 'the home screen is in Arabic');
  await h.startChat(A, idB);
  await h.sendText(A, 'مرحبا');
  const pos = await A.page.evaluate(() => {
    const b = [...document.querySelectorAll('#messages .msg.me .bubble')].pop().getBoundingClientRect();
    return { left: b.left, right: b.right, vw: innerWidth };
  });
  assert(pos.right < pos.vw / 2 + 40, 'my messages sit on the left in Arabic, like Instagram in Arabic');
  assert(((await A.page.locator('#messages .note-line').textContent()) || '').includes('Sara'), 'system lines are translated and keep the name');
  await A.page.screenshot({ path: SHOTS + '/i18n-ar-chat.png' });
  assert((await text(A, '#input').catch(() => '')) === '' && (await A.page.getAttribute('#input', 'placeholder')) === 'رسالة…', 'the message box is translated');

  const P = await h.client('P', { ctx: { timezoneId: 'America/Sao_Paulo' } });
  assert((await A.page.evaluate(() => 1)) && (await P.page.getAttribute('html', 'lang')) === 'pt', 'a phone in Brazil opens in Portuguese');
  assert((await text(P, '.tagline')) === 'Mensagens privadas. Criptografia de ponta a ponta.', 'the welcome screen is in Portuguese');
  await h.signup(P, 'Ana');
  await P.page.click('#btn-me');
  await P.page.waitForSelector('#m-me.open');
  assert((await text(P, '#lang-state')).startsWith('Automático'), 'settings show Language: Automatic · Português');
  await P.page.click('#btn-lang');
  await P.page.waitForSelector('#m-lang.open');
  const names = await P.page.$$eval('#lang-opts .lang-name b', (bs) => bs.map((b) => b.textContent));
  assert(['English', 'العربية', 'Português', 'Español', 'Français', 'Türkçe'].every((n) => names.includes(n)), 'the picker lists every language: ' + names.join(', '));
  await P.page.screenshot({ path: SHOTS + '/i18n-picker.png' });
  await P.page.evaluate(() => { window.onbeforeunload = null; });
  await Promise.all([P.page.waitForEvent('load'), P.page.locator('#lang-opts [data-lang="en"]').click()]);
  await P.page.waitForSelector('#v-main.on');
  assert((await P.page.getAttribute('html', 'lang')) === 'en' && (await text(P, '.list-title')) === 'Messages', 'picking English switches the app to English');

  const I = await h.client('I', { standalone: false, ctx: { isMobile: true, hasTouch: true, userAgent: IPHONE, viewport: { width: 390, height: 780 } } });
  await I.page.waitForSelector('#v-install.on');
  assert(true, 'on an iPhone browser the app asks to be added to the Home Screen');
  assert(await I.page.locator('#ig-ios').isVisible() && !(await I.page.locator('#ig-android').isVisible()), 'with iPhone steps (Share → Add to Home Screen)');
  assert(!(await I.page.locator('#v-welcome.on').count()), 'the app itself does not open in the browser');
  await I.page.screenshot({ path: SHOTS + '/install-gate-ios.png' });
  const G = await h.client('G', { standalone: false, ctx: { isMobile: true, hasTouch: true, userAgent: ANDROID, viewport: { width: 412, height: 860 } } });
  await G.page.waitForSelector('#v-install.on');
  assert(await G.page.locator('#ig-android').isVisible(), 'Android browsers get their own steps');
  const AI = await h.client('AI', { standalone: false, ctx: { isMobile: true, hasTouch: true, userAgent: IPHONE, timezoneId: 'Asia/Riyadh' } });
  await AI.page.waitForSelector('#v-install.on');
  assert((await text(AI, '#ig-title')) === 'أضف Hush إلى الشاشة الرئيسية', 'the install screen is translated too');
  await AI.page.screenshot({ path: SHOTS + '/install-gate-ar.png' });
  const S2 = await h.client('S2', { ctx: { isMobile: true, hasTouch: true, userAgent: IPHONE } });
  await S2.page.waitForSelector('#v-welcome.on');
  assert(true, 'opened from the Home Screen, the app works normally');
  assert(!A.page.errors.length && !P.page.errors.length && !I.page.errors.length && !G.page.errors.length, 'no page errors');
} catch (e) {
  failed = true;
  console.error('FAIL', e.message);
} finally {
  await h.close();
  process.exit(failed ? 1 : 0);
}
