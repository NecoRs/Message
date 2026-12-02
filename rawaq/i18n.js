(function (root) {
  'use strict';

  const LANGS = [
    ['en', 'English'],
    ['ar', 'العربية'],
    ['pt', 'Português'],
    ['es', 'Español'],
    ['fr', 'Français'],
    ['tr', 'Türkçe'],
  ];
  const LOCALES = { en: 'en-US', ar: 'ar', pt: 'pt-BR', es: 'es', fr: 'fr', tr: 'tr' };
  const RTL = { ar: 1 };
  const D = root.HushLang || {};

  const ZONES = {
    ar: 'Asia/Riyadh Asia/Kuwait Asia/Qatar Asia/Bahrain Asia/Dubai Asia/Muscat Asia/Aden Asia/Baghdad Asia/Amman ' +
      'Asia/Damascus Asia/Beirut Asia/Gaza Asia/Hebron Africa/Cairo Africa/Tripoli Africa/Tunis Africa/Algiers ' +
      'Africa/Casablanca Africa/El_Aaiun Africa/Khartoum Africa/Nouakchott Africa/Djibouti Indian/Comoro',
    pt: 'America/Sao_Paulo America/Bahia America/Fortaleza America/Recife America/Belem America/Manaus America/Cuiaba ' +
      'America/Campo_Grande America/Porto_Velho America/Boa_Vista America/Rio_Branco America/Maceio America/Araguaina ' +
      'America/Santarem America/Noronha America/Eirunepe Europe/Lisbon Atlantic/Azores Atlantic/Madeira Africa/Luanda ' +
      'Africa/Maputo Africa/Bissau Atlantic/Cape_Verde Africa/Sao_Tome Asia/Dili',
    es: 'Europe/Madrid Atlantic/Canary Africa/Ceuta America/Mexico_City America/Cancun America/Merida America/Monterrey ' +
      'America/Matamoros America/Chihuahua America/Ojinaga America/Mazatlan America/Bahia_Banderas America/Hermosillo ' +
      'America/Tijuana America/Bogota America/Lima America/Santiago America/Punta_Arenas America/Buenos_Aires ' +
      'America/Caracas America/Guayaquil America/La_Paz America/Asuncion America/Montevideo America/Guatemala ' +
      'America/Tegucigalpa America/El_Salvador America/Managua America/Costa_Rica America/Panama America/Havana ' +
      'America/Santo_Domingo America/Puerto_Rico Africa/Malabo Pacific/Galapagos Pacific/Easter',
    fr: 'Europe/Paris Europe/Monaco Europe/Luxembourg Indian/Reunion Indian/Mayotte America/Martinique America/Guadeloupe ' +
      'America/Cayenne Pacific/Tahiti Pacific/Noumea Africa/Dakar Africa/Abidjan Africa/Bamako Africa/Ouagadougou ' +
      'Africa/Niamey Africa/Conakry Africa/Lome Africa/Porto-Novo Africa/Douala Africa/Libreville Africa/Brazzaville ' +
      'Africa/Kinshasa Africa/Lubumbashi Africa/Bangui Africa/Ndjamena Indian/Antananarivo Africa/Bujumbura',
    tr: 'Europe/Istanbul Asia/Istanbul',
  };
  const PREFIX = [['America/Argentina/', 'es']];

  const store = {
    get() { try { const v = JSON.parse(localStorage.getItem('rawaq.lang')); return typeof v === 'string' ? v : ''; } catch (_) { return ''; } },
    set(v) { try { if (v) localStorage.setItem('rawaq.lang', JSON.stringify(v)); else localStorage.removeItem('rawaq.lang'); } catch (_) {} },
  };
  const known = (l) => LANGS.some((x) => x[0] === l);

  function fromCountry() {
    let tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (_) {}
    if (!tz) return '';
    for (const l of Object.keys(ZONES)) if ((' ' + ZONES[l] + ' ').includes(' ' + tz + ' ')) return l;
    for (const [p, l] of PREFIX) if (tz.startsWith(p)) return l;
    return '';
  }
  function fromBrowser() {
    const list = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || '']);
    for (const raw of list) {
      const b = String(raw || '').slice(0, 2).toLowerCase();
      if (known(b)) return b;
    }
    return '';
  }

  const chosen = store.get();
  const auto = !known(chosen);
  const lang = !auto ? chosen : (fromCountry() || fromBrowser() || 'en');
  const dict = () => D[lang] || null;

  function t(s, vars) {
    const d = dict();
    let r = (d && d[s]) || s;
    if (vars) r = r.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? String(vars[k]) : m));
    return r;
  }

  const ATTRS = ['aria-label', 'placeholder', 'title', 'alt'];
  function apply(rootEl) {
    const d = dict();
    if (!d || !rootEl) return;
    const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        const p = n.parentElement;
        if (!p || p.closest('script, style, [translate="no"]')) return NodeFilter.FILTER_REJECT;
        return n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      },
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const n of nodes) {
      const v = n.nodeValue;
      const k = v.replace(/\s+/g, ' ').trim();
      if (d[k]) n.nodeValue = (/^\s/.test(v) ? ' ' : '') + d[k] + (/\s$/.test(v) ? ' ' : '');
    }
    for (const a of ATTRS) {
      for (const el of rootEl.querySelectorAll(`[${a}]`)) {
        const k = el.getAttribute(a);
        if (k && d[k]) el.setAttribute(a, d[k]);
      }
    }
  }

  function setLang(l) {
    store.set(known(l) ? l : '');
  }

  const html = document.documentElement;
  html.lang = lang;
  html.dir = RTL[lang] ? 'rtl' : 'ltr';

  root.HushI18n = {
    D,
    langs: LANGS,
    get lang() { return lang; },
    get auto() { return auto; },
    get rtl() { return !!RTL[lang]; },
    get locale() { return LOCALES[lang] || 'en-US'; },
    detected: () => fromCountry() || fromBrowser() || 'en',
    t,
    apply,
    setLang,
    known,
  };
})(typeof window !== 'undefined' ? window : globalThis);
