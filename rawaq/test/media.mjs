import { setup, assert, until, sleep } from './harness.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const h = await setup(process.argv[2] ? { dir: process.argv[2] } : {});
let failed = false;
const png = fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'icons', 'icon-512.png'));
const readable = (head) => { const x = head.toString('hex'); return x.startsWith('ffd8') || x.startsWith('89504e47'); };

try {
  const A = await h.client('A');
  const B = await h.client('B');
  const idA = await h.signup(A, 'علي');
  const idB = await h.signup(B, 'سارة');
  await h.startChat(A, idB);
  await h.sendText(A, 'هلا');
  await until(() => B.page.locator(`#list [data-id="${idA}"]`).count(), 20000, 'B sees A');
  await h.openChat(B, idA);

  const sendPhoto = async (caption) => {
    await A.page.setInputFiles('#in-media', { name: 'photo.png', mimeType: 'image/png', buffer: png });
    await A.page.waitForSelector('#m-media.open');
    if (caption) await A.page.fill('#in-caption', caption);
    await A.page.click('#f-media button[type=submit]');
  };
  const lastImageDecrypted = async (n) => {
    await until(async () => (await B.page.locator('#messages .msg.them .media.image img').count()) >= n, 20000, `B has ${n} images`);
    await until(async () => ((await B.page.locator('#messages .msg.them .media.image img').nth(n - 1).getAttribute('src')) || '').startsWith('blob:'), 20000, 'B decrypts image ' + n);
    return B.page.locator('#messages .msg.them .media.image img').nth(n - 1).evaluate((i) => i.complete && i.naturalWidth);
  };

  h.flags.cloudRejectRaw = true;
  await sendPhoto('صورة مشفّرة');
  await until(() => h.storageLog.length >= 1, 15000, 'stored in Vercel storage');
  assert(h.uploadLog.length === 0, 'photo goes to the project storage, not Cloudinary');
  assert(h.storageLog[0].type === 'application/octet-stream' && !readable(h.storageLog[0].head), 'stored bytes are encrypted, not a readable image');
  assert((await lastImageDecrypted(1)) > 0, 'receiver decrypts and shows the photo even though Cloudinary rejects raw files');

  const big = crypto.randomBytes(25 * 1024 * 1024);
  const want = crypto.createHash('sha256').update(big).digest('hex');
  const before = h.storageLog.length;
  await A.page.setInputFiles('#in-media', { name: 'تقرير.pdf', mimeType: 'application/pdf', buffer: big });
  await A.page.waitForSelector('#m-media.open');
  await A.page.click('#f-media button[type=submit]');
  await until(() => h.storageLog.length >= before + 7, 90000, 'file parts stored');
  assert(h.storageLog.length - before === 7 && h.storageLog.slice(before).every((x) => x.size <= 4.3 * 1024 * 1024), 'a 25 MB file goes up as 7 encrypted parts under the 4.5 MB function limit');
  await until(() => B.page.locator('#messages .msg.them .file-card[data-view]').count(), 30000, 'B sees file card');
  const [dl] = await Promise.all([B.page.waitForEvent('download', { timeout: 60000 }), B.page.locator('#messages .msg.them .file-card').last().click()]);
  const got = crypto.createHash('sha256').update(fs.readFileSync(await dl.path())).digest('hex');
  assert(got === want, 'downloaded file decrypts to the exact original 25 MB bytes');

  h.flags.storageDown = true;
  h.flags.cloudRejectRaw = false;
  const c0 = h.uploadLog.length;
  await sendPhoto('');
  await until(() => h.uploadLog.length > c0, 20000, 'fell back to Cloudinary');
  assert(/\/raw\/upload/.test(h.uploadLog[h.uploadLog.length - 1].endpoint), 'when storage is down it falls back to Cloudinary raw upload');
  assert((await lastImageDecrypted(2)) > 0, 'photo from the Cloudinary fallback decrypts');

  h.flags.cloudRejectRaw = true;
  const c1 = h.uploadLog.length;
  await sendPhoto('');
  await until(() => h.uploadLog.length > c1, 20000, 'auto fallback');
  assert(/\/auto\/upload/.test(h.uploadLog[h.uploadLog.length - 1].endpoint), 'if Cloudinary also rejects raw files it retries with auto upload');
  assert((await lastImageDecrypted(3)) > 0, 'photo from the auto-upload fallback decrypts');

  h.flags.cloudDown = true;
  await sendPhoto('');
  await until(() => A.page.locator('#messages .msg.me .media .up.failed').count(), 20000, 'failed state');
  const toastText = await A.page.locator('#toasts .toast').last().textContent();
  assert(toastText.includes('Upload failed:'), 'when everything fails the toast explains why: ' + toastText.trim());
  h.flags.storageDown = false;
  h.flags.cloudDown = false;
  await A.page.locator('#messages .msg.me .media .up.failed [data-up="retry"]').last().click();
  await until(() => A.page.locator('#messages .msg.me .media .up.failed').count().then((n) => n === 0), 20000, 'retry ok');
  assert((await lastImageDecrypted(4)) > 0, 'retry after a failure succeeds');
  assert(!A.page.errors.length && !B.page.errors.length, 'no page errors');
} catch (e) {
  failed = true;
  console.error('FAIL', e.message);
} finally {
  await h.close();
  process.exit(failed ? 1 : 0);
}
