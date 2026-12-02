import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

function loadLang() {
  const ctx = { window: {} };
  vm.runInNewContext(read('lang.js'), ctx);
  return ctx.window.HushLang;
}

function uiKeys() {
  const keys = new Set();
  const add = (k) => keys.add(k.replace(/\\n/g, '\n').replace(/\\'/g, "'"));
  for (const m of read('app.js').matchAll(/tx\('((?:[^'\\]|\\.)*)'/g)) add(m[1]);
  let body = read('index.html');
  body = body.slice(body.indexOf('<body>')).replace(/<script[\s\S]*?<\/script>/g, '').replace(/<svg[\s\S]*?<\/svg>/g, '');
  for (const m of body.matchAll(/>([^<>]+)</g)) {
    const t = m[1].split(/\s+/).filter(Boolean).join(' ');
    if (/[A-Za-z]{2,}/.test(t)) add(t);
  }
  for (const m of body.matchAll(/(?:aria-label|placeholder|title|alt)="([^"]+)"/g)) add(m[1]);
  for (const m of read('emoji.js').matchAll(/\['[a-z]+', '([A-Za-z ]+)'/g)) add(m[1]);
  for (const k of ['Hush', '…', 'K7M2QX']) keys.delete(k);
  return [...keys];
}

const LANGS = ['ar', 'pt', 'es', 'fr', 'tr'];
const holes = (s) => (s.match(/\{\w+\}/g) || []).sort().join(',');

test('every UI text is translated in every language', () => {
  const lang = loadLang();
  const keys = uiKeys();
  assert.ok(keys.length > 300, 'found the UI texts: ' + keys.length);
  for (const l of LANGS) {
    const missing = keys.filter((k) => !lang[l] || typeof lang[l][k] !== 'string' || !lang[l][k].trim());
    assert.deepEqual(missing, [], `${l} is missing ${missing.length} texts`);
  }
});

test('translations keep their placeholders', () => {
  const lang = loadLang();
  for (const l of LANGS) {
    for (const [k, v] of Object.entries(lang[l])) {
      assert.equal(holes(v), holes(k), `${l}: "${k}" → "${v}"`);
    }
  }
});

test('language is picked from the country, then the browser', () => {
  const run = (tz, langs, saved) => {
    const store = saved ? { 'rawaq.lang': JSON.stringify(saved) } : {};
    const doc = { documentElement: { lang: '', dir: '' } };
    const ctx = {
      window: {},
      navigator: { languages: langs, language: langs[0] },
      localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; }, removeItem: (k) => { delete store[k]; } },
      document: doc,
      Intl: { DateTimeFormat: () => ({ resolvedOptions: () => ({ timeZone: tz }) }) },
      NodeFilter: {},
    };
    ctx.globalThis = ctx;
    vm.runInNewContext(read('lang.js') + '\n' + read('i18n.js').replace('typeof window !== \'undefined\' ? window : globalThis', 'window'), ctx);
    return { lang: ctx.window.HushI18n.lang, dir: doc.documentElement.dir };
  };
  assert.deepEqual(run('Asia/Riyadh', ['en-US']), { lang: 'ar', dir: 'rtl' });
  assert.deepEqual(run('Asia/Kuwait', ['en-US']), { lang: 'ar', dir: 'rtl' });
  assert.equal(run('America/Sao_Paulo', ['en-US']).lang, 'pt');
  assert.equal(run('Europe/Lisbon', ['en-GB']).lang, 'pt');
  assert.equal(run('America/Argentina/Cordoba', ['en']).lang, 'es');
  assert.equal(run('Europe/Paris', ['en']).lang, 'fr');
  assert.equal(run('Europe/Istanbul', ['en']).lang, 'tr');
  assert.deepEqual(run('America/New_York', ['en-US']), { lang: 'en', dir: 'ltr' });
  assert.equal(run('Asia/Tokyo', ['es-MX', 'en']).lang, 'es', 'falls back to the browser language');
  assert.equal(run('Asia/Riyadh', ['en-US'], 'fr').lang, 'fr', 'a language picked in settings wins');
});
