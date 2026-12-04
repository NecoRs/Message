(() => {
  'use strict';

  const CFG = Object.assign({
    prefix: 'rawaq-',
    peer: {},
    dialTimeout: 12000,
    probeEvery: 30000,
    mediaHosts: ['https://res.cloudinary.com/'],
    verified: ['QXYWNW', 'XZ6ANJ', 'U3CM32', '5SJ86X'],
    db: { url: '' },
    push: { publicKey: '', worker: '' },
  }, window.RAWAQ_CONFIG || {});
  CFG.cloud = Object.assign({ cloudName: '', uploadPreset: '', uploadUrl: '' }, CFG.cloud || {});
  CFG.files = Object.assign({ upload: '', host: '' }, CFG.files || {});

  const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const ID_LEN = 6;
  const MAX_TEXT = 2000;
  const MAX_NAME = 30;
  const KEEP = 800;
  const GROUP_GAP = 3 * 60 * 1000;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  function rand(n, abc = 'abcdefghijklmnopqrstuvwxyz0123456789') {
    const a = new Uint32Array(n);
    crypto.getRandomValues(a);
    let s = '';
    for (const x of a) s += abc[x % abc.length];
    return s;
  }
  const TAB = rand(10);
  const genId = () => rand(ID_LEN, ALPHABET);
  const msgId = () => Date.now().toString(36) + rand(8);

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  const SVG = {
    check: '<path d="m5.25 12.75 4.25 4.25 9.25-9.75"/>',
    checks: '<path d="m1.5 12.5 4.5 4.5 9.5-9.5"/><path d="m11.5 16.5.5.5 9.5-9.5"/>',
    clock: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l2.5 1.5"/>',
    copy: '<rect class="d" x="8.25" y="8.25" width="12.5" height="12.5" rx="3.5"/><rect x="8.25" y="8.25" width="12.5" height="12.5" rx="3.5"/><path d="M15.75 8.25V6.75a3.5 3.5 0 0 0-3.5-3.5h-5.5a3.5 3.5 0 0 0-3.5 3.5v5.5a3.5 3.5 0 0 0 3.5 3.5h1.5"/>',
    msg: '<path class="d" d="M12 3.75a8.25 8.25 0 0 0-7.2 12.3l-.9 3.3c-.13.46.3.88.76.75l3.3-.9A8.25 8.25 0 1 0 12 3.75Z"/><path d="M12 3.75a8.25 8.25 0 0 0-7.2 12.3l-.9 3.3c-.13.46.3.88.76.75l3.3-.9A8.25 8.25 0 1 0 12 3.75Z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    alert: '<circle class="d" cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/><path d="M12 7.75v4.75"/><path d="M12 16.1v.1" stroke-width="2.6"/>',
    ban: '<circle cx="12" cy="12" r="9"/><path d="m5.75 5.75 12.5 12.5"/>',
    x: '<path d="m7 7 10 10M17 7 7 17"/>',
    lock: '<rect class="d" x="4.75" y="10.25" width="14.5" height="10.5" rx="3.5"/><rect x="4.75" y="10.25" width="14.5" height="10.5" rx="3.5"/><path d="M8.25 10.25V7.75a3.75 3.75 0 0 1 7.5 0v2.5"/><path d="M12 14.75v1.5"/>',
    group: '<circle class="d" cx="9" cy="8.5" r="3.25"/><circle cx="9" cy="8.5" r="3.25"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path d="M15.5 5.6a3 3 0 0 1 0 5.8M17.5 14.2a5.2 5.2 0 0 1 3 4.8"/>',
    gadd: '<circle class="d" cx="10" cy="8.5" r="3.5"/><circle cx="10" cy="8.5" r="3.5"/><path d="M3.75 19.25a6.25 6.25 0 0 1 12.5 0"/><path d="M18.5 8v5M16 10.5h5"/>',
    leave: '<path d="M13.5 4.75H7.75a2.5 2.5 0 0 0-2.5 2.5v9.5a2.5 2.5 0 0 0 2.5 2.5h5.75"/><path d="M10.5 12h9.25M16.5 8.25 20.25 12l-3.75 3.75"/>',
    ucheck: '<circle cx="9" cy="8" r="3.5"/><path d="M3 19.5a6 6 0 0 1 12 0M15.5 11.5l2 2 4-4"/>',
    reply: '<path d="M9.5 7.5 4.75 12l4.75 4.5"/><path d="M5 12h9a5.25 5.25 0 0 1 5.25 5.25v1"/>',
    more: '<circle cx="5.5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18.5" cy="12" r="1.3"/>',
    cloud: '<path d="M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 8.5a4 4 0 0 1-.5 9.5Z"/>',
    play: '<path d="M8 5.5v13l11-6.5Z" fill="currentColor"/>',
    retry: '<path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v4.5h-4.5"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="m4.5 17.5 5-5 4 4 2.5-2.5 3.5 3.5"/>',
    file: '<path d="M14 3H7a2.5 2.5 0 0 0-2.5 2.5v13A2.5 2.5 0 0 0 7 21h10a2.5 2.5 0 0 0 2.5-2.5V8.5Z"/><path d="M14 3v5.5h5.5"/>',
    download: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
    timer: '<circle class="d" cx="12" cy="13" r="7.75"/><circle cx="12" cy="13" r="7.75"/><path d="M12 9.5V13l2.25 1.5M9.75 2.75h4.5"/>',
    pause: '<rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none"/><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none"/>',
    edit: '<path class="d" d="M4.75 19.25h3.5L18.5 9a2.47 2.47 0 0 0-3.5-3.5L4.75 15.75Z"/><path d="M4.75 19.25h3.5L18.5 9a2.47 2.47 0 0 0-3.5-3.5L4.75 15.75Z"/><path d="m13.6 6.9 3.5 3.5"/>',
    forward: '<path d="m14.5 7.5 4.75 4.5-4.75 4.5"/><path d="M19 12h-9a5.25 5.25 0 0 0-5.25 5.25v1"/>',
    pin: '<path class="d" d="M9.25 3.75h5.5l-.85 5 3.35 3.25v1.75H6.75V12l3.35-3.25Z"/><path d="M9.25 3.75h5.5l-.85 5 3.35 3.25v1.75H6.75V12l3.35-3.25Z"/><path d="M12 13.75v6.5"/>',
    star: '<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9Z"/>',
    plus: '<path d="M12 5.5v13M5.5 12h13"/>',
    phone: '<path class="d" d="M7.2 3.5h1.9c.6 0 1.1.4 1.25.97l.7 2.85c.13.55-.1 1.12-.57 1.42l-1.36.88a12.6 12.6 0 0 0 5.25 5.25l.88-1.36c.3-.47.87-.7 1.42-.57l2.85.7c.57.15.97.65.97 1.25v1.9c0 1.38-1.12 2.5-2.5 2.45C10.6 19.1 4.9 13.4 4.75 6c-.05-1.38 1.07-2.5 2.45-2.5Z"/><path d="M7.2 3.5h1.9c.6 0 1.1.4 1.25.97l.7 2.85c.13.55-.1 1.12-.57 1.42l-1.36.88a12.6 12.6 0 0 0 5.25 5.25l.88-1.36c.3-.47.87-.7 1.42-.57l2.85.7c.57.15.97.65.97 1.25v1.9c0 1.38-1.12 2.5-2.5 2.45C10.6 19.1 4.9 13.4 4.75 6c-.05-1.38 1.07-2.5 2.45-2.5Z"/>',
    video: '<rect class="d" x="2.75" y="6" width="12.75" height="12" rx="4"/><rect x="2.75" y="6" width="12.75" height="12" rx="4"/><path d="m15.5 10.3 3.85-2.38c.7-.43 1.65.07 1.65.9v6.36c0 .83-.95 1.33-1.65.9L15.5 13.7"/>',
    trash: '<path d="M4.75 7h14.5M9.75 3.75h4.5"/><path class="d" d="m6.6 7 .8 11.35a2.1 2.1 0 0 0 2.1 1.9h5a2.1 2.1 0 0 0 2.1-1.9L17.4 7"/><path d="m6.6 7 .8 11.35a2.1 2.1 0 0 0 2.1 1.9h5a2.1 2.1 0 0 0 2.1-1.9L17.4 7"/><path d="M10.25 10.75v5.5M13.75 10.75v5.5"/>',
  };
  const REACTS = ['❤️', '👍', '😂', '😮', '😢', '🙏'];
  const svg = (name) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${SVG[name]}</svg>`;

  const CTRL = /[\u0000-\u0008\u000B-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;
  function cleanName(s) {
    return String(s || '').replace(CTRL, '').replace(/\s+/g, ' ').trim().slice(0, MAX_NAME);
  }
  function cleanText(s) {
    return String(s || '').replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '').slice(0, MAX_TEXT);
  }

  function normalizeId(raw) {
    let s = String(raw || '');
    const m = /to=([A-Za-z0-9-]+)/.exec(s);
    if (m) s = m[1];
    s = s.replace(/[\u0660-\u0669]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
    s = s.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (s.startsWith('RAWAQ')) s = s.slice(5);
    return s;
  }
  const isValidId = (s) => s.length === ID_LEN && [...s].every((c) => ALPHABET.includes(c));
  const idFromPeer = (pid) => {
    if (typeof pid !== 'string' || !pid.startsWith(CFG.prefix)) return null;
    const id = pid.slice(CFG.prefix.length);
    return isValidId(id) ? id : null;
  };

  const firstLetter = (s) => (Array.from(String(s || '').trim())[0] || '').toUpperCase();
  const isTouch = matchMedia('(pointer: coarse)').matches;
  const mqMobile = matchMedia('(max-width: 899px)');

  function isRtl(text) {
    const m = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]|[A-Za-z\u00C0-\u024F\u0370-\u052F]/.exec(text);
    return !!m && /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/.test(m[0]);
  }
  function isJumbo(text) {
    const t = text.replace(/\s/g, '');
    if (!t || t.length > 16) return false;
    try {
      return /^(?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|\u200D|\uFE0F)+$/u.test(t) &&
        Array.from(t).filter((c) => /\p{Extended_Pictographic}/u.test(c)).length <= 3;
    } catch (_) { return false; }
  }

  const I18N = window.HushI18n || { t: (x, v) => (v ? x.replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? String(v[k]) : m)) : x), apply() {}, setLang() {}, lang: 'en', locale: 'en-US', rtl: false, auto: true, langs: [['en', 'English']], detected: () => 'en' };
  const tx = I18N.t;
  I18N.apply(document.body);
  const LOCALE = I18N.locale;
  const fNum = new Intl.NumberFormat(LOCALE);
  const fTime = new Intl.DateTimeFormat(LOCALE, { hour: 'numeric', minute: '2-digit' });
  const fDay = new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'short' });
  const fDayY = new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'short', year: 'numeric' });
  const fWeekday = new Intl.DateTimeFormat(LOCALE, { weekday: 'long' });
  const fWeekdayShort = new Intl.DateTimeFormat(LOCALE, { weekday: 'short' });

  const startOfDay = (ts) => { const d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const daysAgo = (ts) => Math.round((startOfDay(Date.now()) - startOfDay(ts)) / 864e5);

  function dayLabel(ts) {
    const n = daysAgo(ts);
    if (n <= 0) return tx('Today');
    if (n === 1) return tx('Yesterday');
    if (n < 7) return fWeekday.format(ts);
    return new Date(ts).getFullYear() === new Date().getFullYear() ? fDay.format(ts) : fDayY.format(ts);
  }
  function stampLabel(ts) {
    const n = daysAgo(ts);
    if (n <= 0) return fTime.format(ts);
    if (n === 1) return tx('Yesterday') + ' ' + fTime.format(ts);
    if (n < 7) return fWeekdayShort.format(ts) + ' ' + fTime.format(ts);
    return dayLabel(ts) + ', ' + fTime.format(ts);
  }
  function ago(ts) {
    const s2 = Math.max(0, (Date.now() - ts) / 1000);
    if (s2 < 60) return '';
    if (s2 < 3600) return tx('{n}m', { n: fNum.format(Math.floor(s2 / 60)) });
    if (s2 < 86400) return tx('{n}h', { n: fNum.format(Math.floor(s2 / 3600)) });
    if (s2 < 604800) return tx('{n}d', { n: fNum.format(Math.floor(s2 / 86400)) });
    return tx('{n}w', { n: fNum.format(Math.floor(s2 / 604800)) });
  }
  function listTime(ts) {
    return ago(ts) || tx('now');
  }
  function lastSeen(ts) {
    const a2 = ago(ts);
    return a2 ? tx('Active {time} ago', { time: a2 }) : tx('Active just now');
  }

  const store = {
    get(k, d) {
      try { const v = localStorage.getItem('rawaq.' + k); return v == null ? d : JSON.parse(v); } catch (_) { return d; }
    },
    set(k, v) {
      try { localStorage.setItem('rawaq.' + k, JSON.stringify(v)); } catch (e) { console.warn('rawaq: save failed', e); }
    },
    del(k) { try { localStorage.removeItem('rawaq.' + k); } catch (_) {} },
    clear() {
      try { Object.keys(localStorage).filter((k) => k.startsWith('rawaq.')).forEach((k) => localStorage.removeItem(k)); } catch (_) {}
    },
  };

  const S = {
    me: store.get('profile', null),
    contacts: store.get('contacts', {}) || {},
    msgs: Object.create(null),
    drafts: Object.create(null),
    active: null,
    net: 'idle',
    theme: 'dark',
    sound: store.get('sound', true) !== false,
    reply: null,
    editing: null,
    find: null,
    blocked: store.get('blocked', {}) || {},
    query: '',
    presence: new Map(),
    typing: new Map(),
  };
  if (S.me && (!isValidId(S.me.id) || !cleanName(S.me.name))) S.me = null;

  function msgsOf(id) {
    if (!S.msgs[id]) {
      const list = store.get('m.' + id, []);
      S.msgs[id] = Array.isArray(list) ? list : [];
      for (const m of S.msgs[id]) if (m.st === 'uploading') m.st = 'failed';
    }
    return S.msgs[id];
  }

  const dirty = new Set();
  let saveTimer = 0;
  function queueSave(key) {
    dirty.add(key);
    if (!saveTimer) saveTimer = setTimeout(flushSave, 250);
  }
  function flushSave() {
    clearTimeout(saveTimer);
    saveTimer = 0;
    for (const k of dirty) {
      if (k === 'contacts') store.set('contacts', S.contacts);
      else if (S.msgs[k]) store.set('m.' + k, S.msgs[k]);
    }
    dirty.clear();
  }
  const saveContacts = () => queueSave('contacts');
  const saveMsgs = (id) => queueSave(id);

  function ensureContact(id) {
    let c = S.contacts[id];
    if (!c) {
      c = S.contacts[id] = { id, name: heardNames.get(id) || '', unread: 0, last: null, updated: Date.now(), seen: 0 };
      saveContacts();
      renderList();
      if (heardPh.get(id)) post(id, { t: 'avatar?' });
    }
    return c;
  }
  const heardNames = new Map();
  const heardPh = new Map();
  const isBlocked = (id) => !!S.blocked[id];
  const isAccepted = (id) => !!S.contacts[id] && !S.contacts[id].req;
  const GROUP_MAX = 32;
  const isGroupId = (id) => typeof id === 'string' && id.length === 16 && id[0] === 'G' && [...id.slice(1)].every((ch) => ALPHABET.includes(ch));
  const groupOf = (id) => (S.contacts[id] && S.contacts[id].group) || null;
  const genGroupId = () => 'G' + rand(15, ALPHABET);
  function memberName(gid, uid) {
    if (S.me && uid === S.me.id) return tx('You');
    const c = S.contacts[uid];
    const g = groupOf(gid);
    return (c && !c.group && c.name) || (g && g.names && g.names[uid]) || heardNames.get(uid) || uid || '';
  }
  const memberC = (gid, uid) => {
    const c = S.contacts[uid];
    if (c && !c.group) return c;
    return { id: uid, name: memberName(gid, uid) };
  };
  const MEMBER_COLORS = ['#FF9E80', '#7FD1FF', '#B9E88B', '#D9A2FF', '#FFD86B', '#7FE0D2', '#FF9AC8', '#A5B4FF'];
  const memberColor = (uid) => { let h = 0; for (const ch of String(uid || '')) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return MEMBER_COLORS[h % MEMBER_COLORS.length]; };
  const pendingOut = (c) => !!c && (c.req === 'new' || c.req === 'out' || c.req === 'no');
  const NOT_FOUND = tx('User not found');
  const isHidden = (id) => !!id && (isBlocked(id) || !!(S.contacts[id] && S.contacts[id].gone));
  const realName = (c) => (c && c.name) || (c && c.id) || '';
  const nameOf = (c) => (c && isHidden(c.id) ? NOT_FOUND : realName(c));

  let peer = null;
  let stopped = true;
  let retry = 0;
  let retryTimer = 0;
  const conns = new Map();
  const dialing = new Map();

  const NET_TEXT = {
    idle: tx('Starting…'),
    connecting: tx('Connecting…'),
    online: tx('Online'),
    offline: tx('No internet'),
    taken: tx('Open somewhere else'),
    error: tx('Can’t connect'),
    unsupported: tx('Browser not supported'),
  };

  function setNet(state) {
    if (S.net === state) return;
    S.net = state;
    $('#net').dataset.state = state;
    $('#net-text').textContent = NET_TEXT[state] || '';
    if (S.active) { renderChatHead(); renderBanner(); }
  }

  function netStart() {
    if (!S.me || !owner) return;
    if (!window.Peer) { setNet('error'); return; }
    netStop();
    stopped = false;
    setNet(navigator.onLine === false ? 'offline' : 'connecting');

    loadKeys().catch(() => {});
    mbStart();
    const p = new window.Peer(CFG.prefix + S.me.id, Object.assign({ debug: 0 }, CFG.peer));
    peer = p;

    p.on('open', () => {
      if (peer !== p) return;
      retry = 0;
      setNet('online');
      probeAll();
    });
    p.on('connection', (conn) => {
      if (peer !== p) return;
      const pid = idFromPeer(conn.peer);
      if (!pid || isBlocked(pid) || !S.contacts[pid] || S.contacts[pid].req === 'in') { try { conn.close(); } catch (_) {} return; }
      adopt(conn);
    });
    p.on('disconnected', () => {
      if (peer !== p || stopped) return;
      setNet(navigator.onLine === false ? 'offline' : 'connecting');
      scheduleReconnect();
    });
    p.on('close', () => {
      if (peer !== p || stopped) return;
      scheduleReconnect();
    });
    p.on('error', (err) => onPeerError(p, err));
    p.on('call', (mc) => { if (peer === p) onIncomingMedia(mc); else { try { mc.close(); } catch (_) {} } });
  }

  function netStop() {
    mbStop();
    stopped = true;
    clearTimeout(retryTimer);
    retryTimer = 0;
    for (const d of dialing.values()) clearTimeout(d.timer);
    dialing.clear();
    const p = peer;
    peer = null;
    conns.clear();
    S.presence.clear();
    if (p) { try { p.destroy(); } catch (_) {} }
  }

  function halt(state) {
    stopped = true;
    clearTimeout(retryTimer);
    retryTimer = 0;
    setNet(state);
  }

  function scheduleReconnect() {
    if (retryTimer || stopped) return;
    const delay = Math.min(30000, 1000 * 2 ** retry) + Math.random() * 600;
    retry++;
    retryTimer = setTimeout(() => {
      retryTimer = 0;
      if (!stopped) reconnectNow(false);
    }, delay);
  }

  function reconnectNow(resetBackoff) {
    if (!owner || !S.me) return;
    if (resetBackoff) { retry = 0; clearTimeout(retryTimer); retryTimer = 0; }
    if (navigator.onLine === false) { setNet('offline'); return; }
    if (!peer || peer.destroyed) { netStart(); return; }
    if (peer.disconnected) {
      setNet('connecting');
      try { peer.reconnect(); } catch (_) { netStart(); }
      return;
    }
    if (peer.open) probeAll();
  }

  function onPeerError(p, err) {
    if (peer !== p) return;
    const type = err && err.type;
    if (type === 'peer-unavailable') {
      const m = /peer\s+(\S+)/i.exec((err && err.message) || '');
      const id = m && idFromPeer(m[1]);
      if (id) dialFailed(id, 'offline');
      return;
    }
    if (type === 'webrtc') return;
    if (type === 'browser-incompatible') { halt('unsupported'); return; }
    if (type === 'unavailable-id') {
      if (retry >= 5) { halt('taken'); return; }
      setNet('connecting');
      scheduleReconnect();
      return;
    }
    if (type === 'invalid-id' || type === 'invalid-key' || type === 'ssl-unavailable') { halt('error'); return; }
    setNet(navigator.onLine === false ? 'offline' : 'connecting');
    scheduleReconnect();
  }

  const isOpen = (id) => !!(conns.get(id) && conns.get(id).size);

  function dial(id) {
    if (!peer || !peer.open || peer.disconnected || !S.me) return;
    if (id === S.me.id || !isValidId(id) || isOpen(id) || dialing.has(id) || isBlocked(id) || !isAccepted(id)) return;
    let conn;
    try {
      conn = peer.connect(CFG.prefix + id, { reliable: true, serialization: 'json' });
    } catch (_) { return; }
    if (!conn) return;
    if (!S.presence.has(id)) setPresence(id, 'connecting');
    const timer = setTimeout(() => dialFailed(id, 'unreachable'), CFG.dialTimeout);
    dialing.set(id, { conn, timer });
    adopt(conn);
  }

  function dialFailed(id, why) {
    const d = dialing.get(id);
    if (d) {
      clearTimeout(d.timer);
      dialing.delete(id);
      try { d.conn.close(); } catch (_) {}
    }
    if (!isOpen(id)) setPresence(id, why);
  }

  const E = window.HamsE2E;
  const HS_WAIT = 8000;
  const legacy = new Set();
  const caps = store.get('caps', {}) || {};
  function setCap(id, v) {
    if ((caps[id] || 0) >= v) return;
    caps[id] = v;
    store.set('caps', caps);
  }

  function adopt(conn) {
    const id = idFromPeer(conn.peer);
    if (!id) return;
    conn._n = 0;
    conn._r = -1;
    conn._q = Promise.resolve();
    conn._rq = Promise.resolve();
    conn._s = null;
    conn._ready = false;
    let gotSession = null;
    conn._sp = new Promise((r) => { gotSession = r; });
    let theirHs = null;
    let ek = null;
    const drop = () => {
      const set = conns.get(id);
      if (!set || !set.delete(conn)) return;
      if (!set.size) {
        conns.delete(id);
        setTyping(id, false);
        setPresence(id, 'offline');
        onLinkLost(id);
      }
    };
    const kill = () => { try { conn.close(); } catch (_) {} drop(); };
    const complete = async () => {
      if (!ek || !theirHs || conn._s) return;
      const mine = ek;
      ek = null;
      try {
        const ik = await loadKeys();
        if (!(await acceptKey(id, theirHs.ik))) { kill(); return; }
        conn._s = await E.session({ myId: S.me.id, theirId: id, ik, ek: mine, theirIk: theirHs.ik, theirEk: theirHs.ek, connId: conn.connectionId });
        legacy.delete(id);
        setCap(id, 2);
        gotSession(conn._s);
        sendSecure(conn, { t: 'fin', v: 2 });
      } catch (_) { kill(); }
    };
    const ready = () => {
      if (conn._ready) return;
      conn._ready = true;
      const d = dialing.get(id);
      if (d && d.conn === conn) { clearTimeout(d.timer); dialing.delete(id); }
      if (!conns.has(id)) conns.set(id, new Set());
      const set = conns.get(id);
      set.add(conn);
      if (set.size > 1) {
        const keep = [...set].sort((a, b) => (String(a.connectionId) < String(b.connectionId) ? -1 : 1))[0];
        for (const c of [...set]) {
          if (c === keep) continue;
          set.delete(c);
          setTimeout(() => { try { c.close(); } catch (_) {} }, 1500);
        }
        if (keep !== conn) return;
      }
      sendSecure(conn, helloMsg());
      setPresence(id, 'online');
      if (S.active === id) renderBanner();
      flushOutbox(id);
      flushUnsend(id);
      flushReceipts(id);
      onLinkReady(id);
    };
    conn.on('open', async () => {
      conn._heard = Date.now();
      setTimeout(() => {
        if (conn._s || !conn.open) return;
        legacy.add(id);
        if (S.active === id) renderBanner();
        kill();
      }, HS_WAIT);
      try {
        const ik = await loadKeys();
        const e = await E.genEphemeral();
        ek = e;
        send(conn, { t: 'hs', v: 2, ik: ik.pub, ek: e.pub });
        complete();
      } catch (_) { kill(); }
    });
    conn.on('data', (data) => {
      conn._heard = Date.now();
      if (!data || typeof data !== 'object') return;
      if (data.t === 'hs') {
        if (theirHs || data.v !== 2 || !E.isPub(data.ik) || !E.isPub(data.ek)) return;
        theirHs = data;
        complete();
        return;
      }
      if (data.t === 'bye') { if (conn._ready) kill(); return; }
      if (data.t !== 'x' || !Number.isInteger(data.n) || data.n < 0 || typeof data.c !== 'string' || data.c.length > 30000) return;
      conn._rq = conn._rq.then(async () => {
        const sess = await conn._sp;
        if (!conn.open) return;
        if (data.n !== conn._r + 1) { kill(); return; }
        let obj;
        try { obj = await E.openFrame(sess, data.n, data.c); } catch (_) { kill(); return; }
        conn._r = data.n;
        if (!obj || typeof obj !== 'object') return;
        if (obj.t === 'fin') { ready(); return; }
        if (!conn._ready) return;
        if (obj.t === 'bye') { kill(); return; }
        try { onData(id, obj); } catch (e) { console.warn('hams: frame failed', e); }
      });
    });
    conn.on('close', drop);
    conn.on('error', (err) => {
      if (err && err.type === 'message-too-big') return;
      kill();
    });
  }

  const MAX_FRAME = 15000;
  const MAX_PLAIN = 10500;
  const utf8 = new TextEncoder();
  function send(conn, obj) {
    try {
      if (utf8.encode(JSON.stringify(obj)).byteLength >= MAX_FRAME) return false;
      conn.send(obj);
      return true;
    } catch (_) { return false; }
  }
  function sendSecure(conn, obj) {
    if (!conn._s || !conn.open) return false;
    let json;
    try { json = JSON.stringify(obj); } catch (_) { return false; }
    if (utf8.encode(json).byteLength > MAX_PLAIN) return false;
    const n = conn._n++;
    const sess = conn._s;
    conn._q = conn._q.then(async () => {
      const c = await E.sealFrame(sess, n, json);
      if (conn.open) conn.send({ t: 'x', n, c });
    }).catch(() => { try { conn.close(); } catch (_) {} });
    return true;
  }
  function sendTo(id, obj) {
    const set = conns.get(id);
    if (!set) return false;
    for (const c of set) if (c.open && c._ready && sendSecure(c, obj)) return true;
    return false;
  }

  function probeAll() {
    if (!peer || !peer.open || document.visibilityState === 'hidden') return;
    const ids = Object.keys(S.contacts).filter((id) => !isOpen(id) && !dialing.has(id) && !isBlocked(id) && isAccepted(id));
    ids.forEach((id, i) => setTimeout(() => dial(id), i * 180));
  }

  setInterval(() => {
    const now = Date.now();
    for (const set of conns.values()) {
      for (const c of set) {
        if (now - (c._heard || now) > 45000) { try { c.close(); } catch (_) {} } else send(c, { t: 'ping' });
      }
    }
  }, 15000);
  setInterval(probeAll, CFG.probeEvery);
  setInterval(() => retryMailbox(), CFG.probeEvery);

  function setPresence(id, p) {
    const prev = S.presence.get(id);
    if (prev === p) return;
    S.presence.set(id, p);
    const c = S.contacts[id];
    if (c && (prev === 'online' || p === 'online')) { c.seen = Date.now(); saveContacts(); }
    renderList();
    if (S.active === id) { renderChatHead(); renderBanner(); }
  }

  const DB_HOSTS = ['firebaseio.com', 'europe-west1.firebasedatabase.app', 'asia-southeast1.firebasedatabase.app'];
  const dbCandidates = () => {
    const c = CFG.db || {};
    if (typeof c.url === 'string' && c.url.trim()) return [c.url.trim().replace(/\/+$/, '')];
    const inst = typeof c.instance === 'string' ? c.instance.trim() : '';
    if (!/^[a-z0-9-]{3,63}$/.test(inst)) return [];
    return DB_HOSTS.map((h) => `https://${inst}.${h}`);
  };
  let DB = dbCandidates().length === 1 ? dbCandidates()[0] : '';
  let dbResolving = null;
  function resolveDb() {
    if (DB) return Promise.resolve(DB);
    const cands = dbCandidates();
    if (!cands.length) return Promise.resolve('');
    const cached = store.get('dbUrl', '');
    if (cached && cands.includes(cached)) { DB = cached; return Promise.resolve(DB); }
    if (!dbResolving) {
      dbResolving = (async () => {
        for (const u of cands) {
          try {
            const r = await fetch(`${u}/keys/PROBE.json`, { cache: 'no-store' });
            if (r.ok || r.status === 401) { store.set('dbUrl', u); DB = u; break; }
          } catch (_) {}
        }
        dbResolving = null;
        return DB;
      })();
    }
    return dbResolving;
  }
  let myKeys = null;
  let keysLoading = null;
  let es = null;
  let published = false;
  const pubCache = new Map();
  const mbReady = () => !!(DB && myKeys && S.me && owner && window.crypto && crypto.subtle);

  function loadKeys() {
    if (myKeys) return Promise.resolve(myKeys);
    if (!keysLoading) {
      keysLoading = (async () => {
        const saved = store.get('keys', null);
        try {
          if (saved && saved.priv && E.isPub(saved.pub)) {
            myKeys = await E.importIdentity(saved.priv, saved.pub);
            return myKeys;
          }
        } catch (_) {}
        const { jwk, pub } = await E.genIdentity();
        store.set('keys', { priv: jwk, pub });
        myKeys = await E.importIdentity(jwk, pub);
        return myKeys;
      })().finally(() => { keysLoading = null; });
    }
    return keysLoading;
  }

  async function db(method, path, body) {
    const res = await fetch(`${DB}/${path}.json`, {
      method,
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: 'no-store',
    });
    if (!res.ok) throw new Error(`db ${res.status}`);
    return res.json();
  }

  async function publishKey() {
    if (published || !mbReady()) return;
    try {
      const cur = await db('GET', `keys/${S.me.id}`);
      if (cur == null) await db('PUT', `keys/${S.me.id}`, myKeys.pub);
      else if (cur !== myKeys.pub) console.warn('hams: a different key is registered for this ID');
      published = true;
    } catch (_) {}
  }

  const pins = store.get('pins', {}) || {};
  const keyChange = new Map();
  const savePins = () => store.set('pins', pins);

  async function registeredKey(id) {
    if (pubCache.has(id)) return pubCache.get(id);
    if (!DB && dbCandidates().length) await resolveDb();
    if (!DB) return null;
    try {
      const v = await db('GET', `keys/${id}`);
      const k = E.isPub(v) ? v : null;
      if (k) pubCache.set(id, k);
      return k;
    } catch (_) { return null; }
  }

  function flagKeyChange(id, ik) {
    if (keyChange.get(id) === ik) return;
    keyChange.set(id, ik);
    if (pins[id]) { pins[id].ok = false; savePins(); }
    if (S.active === id) { renderBanner(); renderChatHead(); }
    if (!$('#m-safety').hidden && safetyFor === id) renderSafety();
  }

  async function acceptKey(id, ik) {
    if (keyChange.has(id)) { flagKeyChange(id, ik); return false; }
    const pin = pins[id];
    if (pin) {
      if (pin.ik === ik) return true;
      flagKeyChange(id, ik);
      return false;
    }
    const reg = await registeredKey(id);
    if (pins[id]) return pins[id].ik === ik;
    if (reg && reg !== ik) {
      pins[id] = { ik: reg, at: Date.now(), ok: false };
      savePins();
      flagKeyChange(id, ik);
      return false;
    }
    pins[id] = { ik, at: Date.now(), ok: false };
    savePins();
    return true;
  }

  async function acceptNewKey(id) {
    const ik = keyChange.get(id);
    if (!ik) return;
    const reg = await registeredKey(id);
    pins[id] = { ik, at: Date.now(), ok: false };
    if (reg && reg !== ik) pins[id].over = reg;
    savePins();
    keyChange.delete(id);
    if (S.active === id) { renderBanner(); renderChatHead(); }
    dial(id);
    retryMailbox();
  }

  async function peerKey(id) {
    if (keyChange.has(id)) return null;
    const reg = await registeredKey(id);
    const pin = pins[id];
    if (pin) {
      if (reg && reg !== pin.ik && reg !== pin.over) { flagKeyChange(id, reg); return null; }
      return pin.ik;
    }
    if (!reg) return null;
    pins[id] = { ik: reg, at: Date.now(), ok: false };
    savePins();
    return reg;
  }

  async function mailboxSend(to, obj, force) {
    if (!mbReady() || !isValidId(to) || (isBlocked(to) && !force)) return false;
    try {
      const theirIk = await peerKey(to);
      if (!theirIk) return false;
      const payload = { n: S.me.name, ph: S.me.photo ? hashStr(S.me.photo) : '', d: obj, v: 2, ts: Date.now() };
      const sealed = (caps[to] || 0) >= 2
        ? Object.assign(await E.mbSeal({ from: S.me.id, to, ik: myKeys, theirIk, obj: payload }), { v: 2 })
        : await E.mbSealLegacy({ from: S.me.id, to, ik: myKeys, theirIk, obj: payload });
      await db('POST', `inbox/${to}`, Object.assign({ f: S.me.id, t: Date.now() }, sealed));
      return true;
    } catch (_) {
      return false;
    }
  }

  const mbBusy = new Set();

  async function post(id, obj) {
    if (isGroupId(id)) return gpost(id, obj);
    if (isOpen(id) && sendTo(id, obj)) return true;
    return mailboxSend(id, obj);
  }
  async function gpost(gid, obj) {
    const g = groupOf(gid);
    if (!g || g.left) return false;
    return gsend(gid, g.members, obj);
  }
  async function gsend(gid, members, obj) {
    const to = members.filter((x) => x !== S.me.id && !isBlocked(x));
    if (!to.length) return true;
    const f = Object.assign({}, obj, { g: gid });
    const res = await Promise.all(to.map(async (x) => {
      if (isOpen(x) && sendTo(x, f)) return true;
      let ok = false;
      try { ok = await mailboxSend(x, f); } catch (_) {}
      if (ok && obj.t === 'msg') pingPush(x);
      return ok;
    }));
    return res.some(Boolean);
  }

  function dispatch(id, m) {
    if (isGroupId(id)) {
      post(id, wireMsg(m)).then((ok) => {
        if (!ok || m.st !== 'pending') return;
        m.st = 'sent';
        saveMsgs(id);
        if (S.active === id) updateTick(m);
      });
      return;
    }
    if (isOpen(id) && sendTo(id, wireMsg(m))) {
      if (mbReady()) setTimeout(() => { if (m.st === 'pending' && !isBlocked(id) && msgsOf(id).includes(m)) mailboxDrop(id, m); }, 4000);
      return;
    }
    dial(id);
    mailboxDrop(id, m);
  }

  function mailboxDrop(id, m) {
    if (mbBusy.has(m.id)) return;
    mbBusy.add(m.id);
    mailboxSend(id, wireMsg(m)).then((ok) => {
      mbBusy.delete(m.id);
      if (!ok) return;
      pingPush(id);
      if (m.st !== 'pending') return;
      m.st = 'sent';
      saveMsgs(id);
      if (S.active === id) updateTick(m);
    });
  }

  const pushPinged = new Map();
  function pingPush(to) {
    const url = CFG.push && CFG.push.worker;
    if (!url || !isValidId(to)) return;
    const now = Date.now();
    if (now - (pushPinged.get(to) || 0) < 15000) return;
    pushPinged.set(to, now);
    fetch(url, { method: 'POST', body: JSON.stringify({ to }), keepalive: true }).catch(() => {});
  }

  function retryMailbox() {
    if (!mbReady() || document.visibilityState === 'hidden') return;
    flushReqQ();
    for (const id of Object.keys(S.contacts)) {
      const rc = S.contacts[id];
      if (rc.okp) post(id, { t: 'req-ok', ts: rc.okAt || Date.now() }).then((ok) => { if (ok && S.contacts[id]) { delete S.contacts[id].okp; saveContacts(); } });
      if (isOpen(id) || isBlocked(id) || !isAccepted(id)) continue;
      for (const m of msgsOf(id)) if (m.me && m.st === 'pending') dispatch(id, m);
    }
  }

  let inboxChain = Promise.resolve();
  const handledKeys = new Set();
  const seenEnv = store.get('seenEnv', {}) || {};
  (() => {
    const cut = Date.now() - 30 * 864e5;
    const keys = Object.keys(seenEnv);
    for (const k of keys) if (seenEnv[k] < cut) delete seenEnv[k];
    const left = Object.keys(seenEnv);
    if (left.length > 3000) left.sort((a, b) => seenEnv[a] - seenEnv[b]).slice(0, left.length - 3000).forEach((k) => delete seenEnv[k]);
  })();
  let seenTimer = 0;
  const saveSeen = () => { clearTimeout(seenTimer); seenTimer = setTimeout(() => store.set('seenEnv', seenEnv), 500); };

  async function handleEnvelope(key, v) {
    if (handledKeys.has(key)) return;
    handledKeys.add(key);
    const drop = () => db('DELETE', `inbox/${S.me.id}/${encodeURIComponent(key)}`).catch(() => {});
    if (!v || typeof v !== 'object' || typeof v.f !== 'string' || typeof v.c !== 'string' || typeof v.iv !== 'string') return drop();
    const from = v.f;
    if (!isValidId(from) || from === S.me.id || v.c.length > 600000) return drop();
    const tag = v.c.slice(-32);
    if (seenEnv[tag]) return drop();
    let theirIk = null;
    try { theirIk = await peerKey(from); } catch (_) {}
    if (!theirIk) return;
    let payload = null;
    try {
      payload = v.v === 2 && E.isPub(v.e)
        ? await E.mbOpen({ from, to: S.me.id, ik: myKeys, theirIk, e: v.e, iv: v.iv, c: v.c })
        : await E.mbOpenLegacy({ from, to: S.me.id, ik: myKeys, theirIk, iv: v.iv, c: v.c });
    } catch (_) { payload = null; }
    if (payload && typeof payload === 'object' && payload.d && typeof payload.d === 'object') {
      seenEnv[tag] = Date.now();
      saveSeen();
      if (v.v === 2 || payload.v >= 2) setCap(from, 2);
      const name = cleanName(payload.n);
      if (name) heardNames.set(from, name);
      const ph = typeof payload.ph === 'string' ? payload.ph.slice(0, 16) : '';
      heardPh.set(from, ph);
      const c = S.contacts[from];
      const shy = c && pendingOut(c) && !['req', 'req-ok', 'hello'].includes(payload.d.t);
      if (c && !shy) {
        if (name && name !== c.name) { c.name = name; saveContacts(); refreshContact(from); }
        if (ph && c.ph !== ph && payload.d.t !== 'avatar' && c.req !== 'in') post(from, { t: 'avatar?' });
      }
      const ts = Number.isFinite(payload.ts) ? payload.ts : 0;
      try { onData(from, payload.d, ts); } catch (e) { console.warn('hams: inbox item failed', e); }
    }
    return drop();
  }

  function onInboxEvent(ev) {
    let d;
    try { d = JSON.parse(ev.data); } catch (_) { return; }
    if (!d || typeof d.path !== 'string') return;
    const parts = d.path.split('/').filter(Boolean);
    let items = [];
    if (parts.length === 0 && d.data && typeof d.data === 'object') items = Object.entries(d.data);
    else if (parts.length === 1 && d.data) items = [[parts[0], d.data]];
    items.sort((a, b) => (a[0] < b[0] ? -1 : 1));
    for (const [k, v] of items) inboxChain = inboxChain.then(() => handleEnvelope(k, v));
  }

  let mbState = 'off';
  function setMbState(st) { mbState = st; }

  async function mbStart() {
    if (es || !S.me || !owner) return;
    if (!dbCandidates().length) { setMbState('off'); return; }
    setMbState('connecting');
    if (!(await resolveDb())) { setMbState('error'); return; }
    try { await loadKeys(); } catch (_) { setMbState('error'); return; }
    if (!mbReady() || es) return;
    publishKey();
    es = new EventSource(`${DB}/inbox/${S.me.id}.json`);
    es.onopen = () => setMbState('on');
    es.onerror = () => setMbState(es && es.readyState === 2 ? 'error' : 'connecting');
    es.addEventListener('put', onInboxEvent);
    es.addEventListener('patch', (ev) => {
      let d;
      try { d = JSON.parse(ev.data); } catch (_) { return; }
      if (!d || !d.data || typeof d.data !== 'object') return;
      for (const [k, v] of Object.entries(d.data).sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
        if (v) inboxChain = inboxChain.then(() => handleEnvelope(k, v));
      }
    });
    es.addEventListener('cancel', () => mbStop());
    for (const id of Object.keys(S.contacts)) flushReceipts(id);
    setTimeout(retryMailbox, 1500);
    ensurePush();
    renderNotifCard();
  }

  function mbStop() {
    if (es) { es.close(); es = null; }
  }

  function helloMsg() {
    return { t: 'hello', name: S.me.name, v: 1, ph: S.me.photo ? hashStr(S.me.photo) : '' };
  }
  function broadcastHello() {
    for (const id of conns.keys()) if (!isBlocked(id)) sendTo(id, helloMsg());
  }

  function onLinkReady(id) {
    for (const fn of linkHooks.ready) fn(id);
  }
  function onLinkLost(id) {
    for (const fn of linkHooks.lost) fn(id);
  }
  const linkHooks = { ready: [], lost: [] };

  function onData(id, d, sentAt) {
    if (!d || typeof d !== 'object') return;
    if (isBlocked(id)) {
      if (d.t === 'msg' || d.t === 'react' || d.t === 'edit') replyBlocked(id);
      return;
    }
    if (typeof d.g === 'string') { onGroupFrame(id, d); return; }
    if (d.t === 'blk' || d.t === 'unblk') { onBlockSignal(id, d, sentAt); return; }
    const rc = S.contacts[id];
    if (!rc || rc.req === 'in') { onStranger(id, d); return; }
    if (rc.req) { if (!onPendingOut(id, rc, d)) return; }
    else if (d.t === 'req') { post(id, { t: 'req-ok', ts: Date.now() }); return; }
    else if (d.t === 'req-ok' || d.t === 'req-no' || d.t === 'req-cancel') return;
    switch (d.t) {
      case 'hello': {
        const name = cleanName(d.name);
        if (name) heardNames.set(id, name);
        const ph = typeof d.ph === 'string' ? d.ph.slice(0, 16) : '';
        heardPh.set(id, ph);
        const c = S.contacts[id];
        if (c && name && name !== c.name) {
          c.name = name;
          saveContacts();
          refreshContact(id);
        }
        if (c) {
          if (!ph && c.photo) { delete c.photo; delete c.ph; saveContacts(); refreshContact(id); }
          else if (ph && c.ph !== ph) post(id, { t: 'avatar?' });
        }
        break;
      }
      case 'avatar?':
        sendAvatar(id);
        break;
      case 'avatar':
        receiveAvatarPart(id, d);
        break;
      case 'msg': receive(id, d); break;
      case 'ack': if (typeof d.id === 'string') markMine(id, [d.id], 'delivered'); break;
      case 'read': if (Array.isArray(d.ids)) markMine(id, d.ids.slice(0, 2000), 'read'); break;
      case 'typing': setTyping(id, !!d.on); break;
      case 'react': onReact(id, d); break;
      case 'edit': onEdit(id, d); break;
      case 'vo': onVoSignal(id, d); break;
      case 'dm': onDmSignal(id, d, sentAt); break;
      case 'call': case 'call-ok': case 'call-no': case 'call-end': case 'call-fp': case 'call-st':
        if (sentAt === undefined) onCallSignal(id, d);
        break;
      case 'pin': onPin(id, d); break;
      case 'unsend': onUnsend(id, d); break;
      case 'unsent': case 'unsend-no': onUnsendReply(id, d); break;
      default: break;
    }
  }

  function onGroupFrame(from, d) {
    const gid = d.g;
    if (!isGroupId(gid) || !S.me || from === S.me.id) return;
    if (d.t === 'g-sync') { onGroupSync(from, gid, d); return; }
    const g = groupOf(gid);
    if (!g || g.left || !g.members.includes(from)) return;
    if (!g.names[from] && heardNames.get(from)) { g.names[from] = heardNames.get(from); saveContacts(); }
    switch (d.t) {
      case 'msg': receive(gid, d, false, from); break;
      case 'ack': if (typeof d.id === 'string') markMine(gid, [d.id], 'delivered'); break;
      case 'read': if (Array.isArray(d.ids)) markMine(gid, d.ids.slice(0, 2000), 'read'); break;
      case 'react': onReact(gid, d, from); break;
      case 'edit': onEdit(gid, d, from); break;
      case 'unsend': onUnsend(gid, d, from); break;
      case 'unsent': case 'unsend-no': onUnsendReply(gid, d); break;
      default: break;
    }
  }
  function cleanMembers(list) {
    if (!Array.isArray(list)) return null;
    const out = [];
    for (const x of list.slice(0, GROUP_MAX)) if (typeof x === 'string' && isValidId(x) && !out.includes(x)) out.push(x);
    return out;
  }
  function mergeNames(g, names, from) {
    if (names && typeof names === 'object') {
      for (const [k, v] of Object.entries(names).slice(0, GROUP_MAX)) {
        const n = cleanName(v);
        if (isValidId(k) && n && k !== S.me.id) g.names[k] = n;
      }
    }
    if (from && heardNames.get(from)) g.names[from] = heardNames.get(from);
  }
  function onGroupSync(from, gid, d) {
    const members = cleanMembers(d.members);
    if (!members || !Number.isFinite(d.ver)) return;
    const name = cleanName(d.name);
    const ev = d.ev && typeof d.ev === 'object' ? d.ev : {};
    let c = S.contacts[gid];
    const g = c && c.group;
    if (!g) {
      if (!isAccepted(from) || isGroupId(from) || !members.includes(S.me.id) || !members.includes(from)) return;
      c = S.contacts[gid] = {
        id: gid, name: name || tx('Group'), unread: 0, last: null, updated: Date.now(), seen: 0,
        group: { members, admin: isValidId(d.admin || '') ? d.admin : from, names: {}, ver: d.ver, created: d.ver },
      };
      mergeNames(c.group, d.names, from);
      saveContacts();
      addGroupLine(gid, ev.type === 'created' ? { type: 'created', by: from } : { type: 'added', by: from, who: [S.me.id] });
      c.unread = (c.unread || 0) + 1;
      notify(c, tx('{name} added you to the group', { name: memberName(gid, from) }));
      chime('in');
      renderList();
      updateTitle();
      return;
    }
    if (g.left || !g.members.includes(from) || d.ver <= g.ver) return;
    g.ver = d.ver;
    mergeNames(g, d.names, from);
    if (ev.type === 'left') {
      g.members = g.members.filter((x) => x !== from);
      addGroupLine(gid, { type: 'left', by: from });
    } else {
      const added = members.filter((x) => !g.members.includes(x));
      if (added.length) {
        g.members = g.members.concat(added).slice(0, GROUP_MAX);
        addGroupLine(gid, { type: 'added', by: from, who: added });
      }
      if (ev.type === 'renamed' && name && name !== c.name) {
        c.name = name;
        addGroupLine(gid, { type: 'renamed', by: from, name });
      }
    }
    saveContacts();
    refreshGroupUI(gid);
  }
  function refreshGroupUI(gid) {
    renderList();
    if (S.active === gid) { renderChatHead(true); renderComposer(); }
    if (openM && openM.id === 'm-gi' && giFor === gid) renderGroupInfo(gid);
  }
  function addGroupLine(gid, ge) {
    const c = S.contacts[gid];
    if (!c) return;
    const m = { id: msgId(), me: ge.by === S.me.id, ts: Date.now(), text: '', sys: 'grp', ge, st: 'read', seen: true, rr: true };
    const list = msgsOf(gid);
    list.push(m);
    trim(list);
    saveMsgs(gid);
    c.last = { text: groupLabel(m, gid).slice(0, 140), me: false, ts: m.ts };
    c.updated = Date.now();
    saveContacts();
    if (S.active === gid) appendMessage(m);
    renderList();
  }
  function groupLabel(m, gid) {
    const ge = m.ge || {};
    const id = gid || S.active;
    const mine = ge.by === S.me.id;
    const by = memberName(id, ge.by);
    const who = (ge.who || []).map((x) => memberName(id, x)).join(', ');
    if (ge.type === 'created') return mine ? tx('You created the group') : tx('{name} created the group', { name: by });
    if (ge.type === 'added') return mine ? tx('You added {who}', { who }) : tx('{name} added {who}', { name: by, who });
    if (ge.type === 'left') return mine ? tx('You left the group') : tx('{name} left the group', { name: by });
    if (ge.type === 'renamed') return mine ? tx('You named the group “{group}”', { group: ge.name }) : tx('{name} named the group “{group}”', { name: by, group: ge.name });
    return '';
  }
  function grpRow(m) {
    const row = el('div', 'msg note-row grp-row');
    row.dataset.id = m.id;
    const t = el('span', 'note-line');
    t.insertAdjacentHTML('beforeend', svg('group'));
    t.appendChild(document.createTextNode(groupLabel(m)));
    row.appendChild(t);
    return row;
  }
  function groupSummary(c) {
    const g = c.group;
    if (g.left) return tx('You left this group');
    const names = g.members.filter((x) => x !== S.me.id).map((x) => memberName(c.id, x));
    return names.length ? names.join(', ') : tx('Only you');
  }
  function syncFrame(gid, ev) {
    const c = S.contacts[gid];
    const g = c.group;
    return { t: 'g-sync', name: c.name, members: g.members, admin: g.admin, names: Object.assign({ [S.me.id]: S.me.name }, g.names), ver: g.ver, ev };
  }
  function createGroup(title, ids) {
    const gid = genGroupId();
    const members = [S.me.id].concat(ids.filter((x) => isValidId(x) && x !== S.me.id)).slice(0, GROUP_MAX);
    const names = {};
    for (const x of members) { const n = S.contacts[x] && S.contacts[x].name; if (n && x !== S.me.id) names[x] = n; }
    const auto = members.filter((x) => x !== S.me.id).map((x) => (memberName('', x) || x).split(' ')[0]).join(', ');
    const ver = Date.now();
    S.contacts[gid] = { id: gid, name: (cleanName(title) || cleanName(auto) || tx('Group')), unread: 0, last: null, updated: ver, seen: 0,
      group: { members, admin: S.me.id, names, ver, created: ver } };
    saveContacts();
    addGroupLine(gid, { type: 'created', by: S.me.id });
    post(gid, syncFrame(gid, { type: 'created' }));
    renderList();
    return gid;
  }
  function addMembers(gid, ids) {
    const c = S.contacts[gid];
    const g = c && c.group;
    if (!g || g.left) return;
    const add = ids.filter((x) => isValidId(x) && !g.members.includes(x)).slice(0, GROUP_MAX - g.members.length);
    if (!add.length) return;
    g.members = g.members.concat(add);
    for (const x of add) { const n = S.contacts[x] && S.contacts[x].name; if (n) g.names[x] = n; }
    g.ver = Math.max(Date.now(), g.ver + 1);
    saveContacts();
    addGroupLine(gid, { type: 'added', by: S.me.id, who: add });
    post(gid, syncFrame(gid, { type: 'added' }));
    refreshGroupUI(gid);
  }
  function renameGroup(gid, title) {
    const c = S.contacts[gid];
    const g = c && c.group;
    const name = cleanName(title);
    if (!g || g.left || !name || name === c.name) return false;
    c.name = name;
    g.ver = Math.max(Date.now(), g.ver + 1);
    saveContacts();
    addGroupLine(gid, { type: 'renamed', by: S.me.id, name });
    post(gid, syncFrame(gid, { type: 'renamed' }));
    refreshGroupUI(gid);
    return true;
  }
  async function leaveGroup(gid) {
    const c = S.contacts[gid];
    const g = c && c.group;
    if (!g || g.left) return;
    const ver = Math.max(Date.now(), g.ver + 1);
    const before = g.members.slice();
    const frame = { t: 'g-sync', name: c.name, members: before.filter((x) => x !== S.me.id), admin: g.admin, names: g.names, ver, ev: { type: 'left' } };
    g.members = frame.members;
    g.ver = ver;
    g.left = true;
    saveContacts();
    addGroupLine(gid, { type: 'left', by: S.me.id });
    refreshGroupUI(gid);
    await gsend(gid, before, frame);
  }

  const REQ_PREVIEW = { new: tx('Request to chat'), out: tx('Request sent'), no: tx('Request declined') };
  const reqNoted = new Map();
  function onStranger(id, d) {
    if (d.t === 'req') { inboundReq(id); return; }
    if (d.t === 'req-cancel') { if (S.contacts[id]) dropContact(id); return; }
    if (d.t === 'msg') { inboundReq(id); receive(id, d, true); return; }
    if (d.t === 'avatar' && S.contacts[id]) receiveAvatarPart(id, d);
  }
  function onPendingOut(id, c, d) {
    if (d.t === 'req-ok') { reqAccepted(id, 'them'); return false; }
    if (d.t === 'req') { reqAccepted(id, 'me'); post(id, { t: 'req-ok', ts: Date.now() }); return false; }
    if (d.t === 'req-no') {
      if (c.req === 'out') {
        c.req = 'no';
        c.updated = Date.now();
        saveContacts();
        refreshReqUI(id);
        if (!isViewing(id)) toast(tx('{name} declined your chat request', { name: nameOf(c) }), { icon: 'ban', ms: 3500 });
      }
      return false;
    }
    return d.t === 'hello' || d.t === 'avatar' || d.t === 'avatar?';
  }
  function inboundReq(id) {
    let c = S.contacts[id];
    const now = Date.now();
    if (!c) c = S.contacts[id] = { id, name: heardNames.get(id) || '', unread: 0, last: null, updated: now, seen: 0, req: 'in', reqAt: now };
    else {
      c.reqAt = now;
      if (!c.name && heardNames.get(id)) c.name = heardNames.get(id);
    }
    saveContacts();
    renderRequests();
    updateTitle();
    if (now - (reqNoted.get(id) || 0) > 60000) { reqNoted.set(id, now); notifyReq(c); }
  }
  function notifyReq(c) {
    const name = realName(c);
    chime('in');
    if (document.visibilityState === 'visible') { toast(tx('{name} wants to chat', { name }), { icon: 'msg', ms: 4000, onClick: () => openRequests() }); return; }
    if ('Notification' in window && Notification.permission === 'granted' && swReg && swReg.showNotification) {
      swReg.showNotification('Hush', { body: tx('{name} sent you a chat request', { name }), tag: 'rawaq-req', lang: 'en', dir: 'ltr', icon: 'icons/icon-192.png', data: { id: '' } }).catch(() => {});
    }
  }
  function reqAccepted(id, who) {
    const c = S.contacts[id];
    if (!c) return;
    delete c.req;
    c.updated = Date.now();
    saveContacts();
    addNoteLine(id, who);
    dial(id);
    if (who === 'them') notify(c, tx('Accepted your chat request'));
    renderRequests();
    refreshReqUI(id);
    updateTitle();
  }
  function refreshReqUI(id) {
    renderList();
    if (S.active === id) { renderComposer(); renderChatHead(true); renderBanner(); if (!profileEl.hidden) fillProfile(); }
  }
  function acceptReq(id) {
    const c = S.contacts[id];
    if (!c || c.req !== 'in') return;
    const held = msgsOf(id).filter((m) => !m.me && !m.sys);
    c.unread = held.length;
    c.okp = true;
    c.okAt = Date.now();
    reqAccepted(id, 'me');
    post(id, { t: 'req-ok', ts: c.okAt }).then((ok) => { if (ok && S.contacts[id]) { delete S.contacts[id].okp; saveContacts(); } });
    held.slice(-20).forEach((m) => post(id, { t: 'ack', id: m.id }));
  }
  function declineReq(id) {
    const c = S.contacts[id];
    if (!c || c.req !== 'in') return;
    queueReqFrame(id, 'req-no');
    dropContact(id);
  }
  async function sendReq(id) {
    const c = S.contacts[id];
    if (!c || (c.req !== 'new' && c.req !== 'no')) return;
    const btn = $('#btn-req-send');
    btn.disabled = true;
    const ok = await post(id, { t: 'req', ts: Date.now() });
    btn.disabled = false;
    if (!S.contacts[id]) return;
    if (!ok) { toast(tx('Couldn’t send the request. Check the ID and your connection.'), { icon: 'alert', ms: 4000 }); return; }
    c.req = 'out';
    c.reqAt = Date.now();
    c.updated = Date.now();
    saveContacts();
    sendAvatar(id);
    pingPush(id);
    refreshReqUI(id);
    toast(tx('Request sent'), { icon: 'check' });
  }
  async function cancelReq(id) {
    const c = S.contacts[id];
    if (!c || c.req !== 'out') return;
    const ok = await confirmBox(tx('Cancel your chat request?'), '', tx('Cancel request'));
    if (!ok || !S.contacts[id] || S.contacts[id].req !== 'out') return;
    queueReqFrame(id, 'req-cancel');
    dropContact(id);
    toast(tx('Request cancelled'), { icon: 'check' });
  }
  function dropContact(id) {
    if (S.active === id) closeChat();
    delete S.contacts[id];
    delete S.msgs[id];
    if (S.drafts) delete S.drafts[id];
    dirty.delete(id);
    store.del('m.' + id);
    saveContacts();
    renderList();
    renderRequests();
    updateTitle();
  }
  const reqQ = store.get('reqq', []) || [];
  let reqQBusy = false;
  function queueReqFrame(id, t) {
    reqQ.push({ id, t, ts: Date.now() });
    store.set('reqq', reqQ);
    flushReqQ();
  }
  async function flushReqQ() {
    if (reqQBusy || !reqQ.length || !mbReady()) return;
    reqQBusy = true;
    for (const it of reqQ.slice()) {
      let ok = false;
      try { ok = await mailboxSend(it.id, { t: it.t, ts: it.ts }); } catch (_) {}
      if (ok || Date.now() - it.ts > 7 * 864e5) reqQ.splice(reqQ.indexOf(it), 1);
    }
    store.set('reqq', reqQ);
    reqQBusy = false;
  }
  function addNoteLine(id, who) {
    const c = S.contacts[id];
    if (!c) return;
    const m = { id: msgId(), me: who === 'me', ts: Date.now(), text: '', sys: 'req', st: 'read', seen: true, rr: true };
    const list = msgsOf(id);
    list.push(m);
    trim(list);
    saveMsgs(id);
    c.last = { text: noteLabel(m, c).slice(0, 140), me: false, ts: m.ts };
    saveContacts();
    if (S.active === id) appendMessage(m);
  }
  function noteLabel(m, c) {
    const name = realName(c || S.contacts[S.active]) || tx('They');
    return m.me ? tx('You accepted {name}’s chat request', { name }) : tx('{name} accepted your chat request', { name });
  }
  function noteRow(m) {
    const row = el('div', 'msg note-row');
    row.dataset.id = m.id;
    const t = el('span', 'note-line');
    t.insertAdjacentHTML('beforeend', svg('ucheck'));
    t.appendChild(document.createTextNode(noteLabel(m)));
    row.appendChild(t);
    return row;
  }
  let gpMode = 'create';
  let gpFor = null;
  const gpSel = new Set();
  function gpCandidates() {
    const g = gpFor && groupOf(gpFor);
    return Object.values(S.contacts)
      .filter((c) => !c.group && !c.req && !c.gone && isValidId(c.id) && !isBlocked(c.id) && !(g && g.members.includes(c.id)))
      .sort((a, b) => realName(a).localeCompare(realName(b)));
  }
  function openGroupPicker(mode, gid) {
    gpMode = mode;
    gpFor = gid || null;
    gpSel.clear();
    $('#m-gnew-title').textContent = mode === 'add' ? tx('Add people') : tx('New group');
    $('#gnew-name-row').hidden = mode === 'add';
    $('#in-gtitle').value = '';
    $('#in-gsearch').value = '';
    renderGroupPicker();
    openModal('m-gnew');
  }
  function renderGroupPicker() {
    const q = $('#in-gsearch').value.trim().toLowerCase();
    const all = gpCandidates();
    const list = all.filter((c) => !q || realName(c).toLowerCase().includes(q) || c.id.toLowerCase().includes(q));
    const ul = $('#gpick');
    ul.textContent = '';
    $('#gpick-empty').hidden = all.length > 0;
    for (const c of list) {
      const li = el('li');
      const lab = el('label', 'pick');
      const cb = el('input');
      cb.type = 'checkbox';
      cb.value = c.id;
      cb.checked = gpSel.has(c.id);
      const av = el('span', 'avatar sm');
      setAvatar(av, c);
      const nm = el('span', 'pick-name gpick-name');
      const b = el('b', null, realName(c));
      b.dir = 'auto';
      nm.append(b, el('small', 'mono', c.id));
      const vs = el('span', 'vslot');
      setBadge(vs, c.id);
      lab.append(cb, av, nm, vs, el('span', 'pick-box'));
      cb.addEventListener('change', () => { if (cb.checked) gpSel.add(c.id); else gpSel.delete(c.id); updateGroupPicker(); });
      li.appendChild(lab);
      ul.appendChild(li);
    }
    updateGroupPicker();
  }
  function updateGroupPicker() {
    const n = gpSel.size;
    const go = $('#gnew-go');
    const need = gpMode === 'add' ? 1 : 2;
    go.disabled = n < need;
    go.textContent = gpMode === 'add'
      ? (n ? tx('Add {n}', { n }) : tx('Add people'))
      : (n >= 2 ? tx('Create group ({n})', { n: n + 1 }) : tx('Pick at least 2 people'));
    const chips = $('#gchips');
    chips.textContent = '';
    for (const id of gpSel) {
      const c = S.contacts[id];
      const chip = el('button', 'gchip');
      chip.type = 'button';
      const av = el('span', 'avatar');
      setAvatar(av, c);
      chip.append(av, el('span', null, realName(c).split(' ')[0]));
      chip.insertAdjacentHTML('beforeend', svg('x'));
      chip.addEventListener('click', () => { gpSel.delete(id); renderGroupPicker(); });
      chips.appendChild(chip);
    }
    const t = cleanName($('#in-gtitle').value);
    $('#gnew-av').dataset.letter = t ? firstLetter(t) : '#';
  }
  let giFor = null;
  function openGroupInfo(gid) {
    giFor = gid;
    renderGroupInfo(gid);
    openModal('m-gi');
  }
  function renderGroupInfo(gid) {
    const c = S.contacts[gid];
    const g = c && c.group;
    if (!g) return;
    setAvatar($('#gi-av'), c);
    $('#gi-title').textContent = c.name;
    const inp = $('#in-gname');
    if (document.activeElement !== inp) inp.value = c.name;
    inp.disabled = !!g.left;
    $('#gi-save').hidden = !!g.left;
    $('#gi-count').textContent = g.left ? tx('You left this group') : tx('{n} members', { n: g.members.length });
    $('#gi-add').hidden = !!g.left || g.members.length >= GROUP_MAX;
    $('#gi-leave').hidden = !!g.left;
    $('#gi-delete').hidden = !g.left;
    const ul = $('#gi-list');
    ul.textContent = '';
    const order = g.members.slice().sort((a, b) => (a === S.me.id ? -1 : b === S.me.id ? 1 : memberName(gid, a).localeCompare(memberName(gid, b))));
    for (const uid of order) {
      const li = el('li', 'gi-item');
      const av = el('span', 'avatar sm');
      setAvatar(av, uid === S.me.id ? S.me : memberC(gid, uid));
      const who = el('span', 'gi-who');
      const top = el('span', 'gi-top');
      const nm = el('b', null, uid === S.me.id ? S.me.name + ' · ' + tx('You') : memberName(gid, uid));
      nm.dir = 'auto';
      const vs = el('span', 'vslot');
      setBadge(vs, uid);
      top.append(nm, vs);
      who.append(top, el('small', 'mono', uid));
      li.append(av, who);
      if (uid === g.admin) li.appendChild(el('span', 'gi-tag', tx('Admin')));
      ul.appendChild(li);
    }
  }
  const langName = (code) => (I18N.langs.find((x) => x[0] === code) || ['', code])[1];
  function renderLang() {
    const cur = langName(I18N.lang);
    $('#lang-state').textContent = I18N.auto ? tx('Automatic') + ' · ' + cur : cur;
    $$('.lang-chip-name').forEach((n) => { n.textContent = cur; });
  }
  function openLang() {
    const opts = $('#lang-opts');
    opts.textContent = '';
    const list = [['', tx('Automatic (by country)'), langName(I18N.detected())], ...I18N.langs.map(([c, n]) => [c, n, ''])];
    for (const [code, name, sub] of list) {
      const on = code ? !I18N.auto && I18N.lang === code : I18N.auto;
      const b = el('button', 'row-btn dm-opt lang-opt');
      b.type = 'button';
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', on ? 'true' : 'false');
      b.dataset.lang = code;
      const lab = el('span', 'lang-name');
      const nm = el('b', null, name);
      if (code) nm.lang = code;
      lab.appendChild(nm);
      if (sub) lab.appendChild(el('small', null, sub));
      b.append(lab, el('span', 'dm-radio'));
      b.addEventListener('click', () => {
        if (on) { closeModal(); return; }
        I18N.setLang(code);
        try { history.replaceState(history.state, '', location.pathname + (S.active ? '#open=' + S.active : '')); } catch (_) {}
        location.reload();
      });
      opts.appendChild(b);
    }
    openModal('m-lang');
  }
  function openRequests() {
    renderRequests();
    openModal('m-requests');
  }
  function renderReqCount() {
    const n = Object.values(S.contacts).filter((c) => c.req === 'in' && !isBlocked(c.id)).length;
    const cnt = $('#req-count');
    cnt.hidden = !n;
    cnt.textContent = n > 99 ? '99+' : String(n);
    $('#btn-requests').classList.toggle('has', n > 0);
    return n;
  }
  function renderRequests() {
    renderReqCount();
    const ids = Object.keys(S.contacts).filter((k) => S.contacts[k].req === 'in' && !isBlocked(k))
      .sort((a, b) => (S.contacts[b].reqAt || 0) - (S.contacts[a].reqAt || 0));
    const ul = $('#req-list');
    ul.textContent = '';
    $('#req-empty').hidden = ids.length > 0;
    for (const id of ids) {
      const c = S.contacts[id];
      const li = el('li', 'req-item');
      li.dataset.id = id;
      const av = el('span', 'avatar sm');
      setAvatar(av, c);
      const who = el('span', 'req-who');
      const top = el('span', 'req-top');
      const nm = el('b', null, realName(c));
      nm.dir = 'auto';
      const vs = el('span', 'vslot');
      setBadge(vs, id);
      top.append(nm, vs);
      const sub = el('small');
      sub.append(el('span', 'mono', id), document.createTextNode(' · ' + listTime(c.reqAt || c.updated || Date.now())));
      who.append(top, sub);
      const no = el('button', 'req-act req-no');
      no.type = 'button';
      no.setAttribute('aria-label', tx('Decline {name}', { name: realName(c) }));
      no.innerHTML = svg('x');
      const yes = el('button', 'req-act req-yes');
      yes.type = 'button';
      yes.setAttribute('aria-label', tx('Accept {name}', { name: realName(c) }));
      yes.innerHTML = svg('check');
      const act = (fn, msg) => () => {
        li.classList.add('leave');
        setTimeout(() => { fn(id); if (msg) toast(msg, { icon: 'check' }); renderRequests(); }, 220);
      };
      yes.addEventListener('click', act(acceptReq, tx('You can now chat with {name}', { name: realName(c) })));
      no.addEventListener('click', act(declineReq, ''));
      li.append(av, who, no, yes);
      ul.appendChild(li);
    }
  }

  function receive(id, d, hold, from) {
    if (typeof d.id !== 'string' || d.id.length > 40) return;
    const text = cleanText(d.text).trim();
    const media = cleanMedia(d.media);
    if (!text && !media) return;
    const grp = isGroupId(id) && from;
    if (!hold) { if (grp) post(from, { t: 'ack', id: d.id, g: id }); else post(id, { t: 'ack', id: d.id }); }

    const list = msgsOf(id);
    if (list.some((m) => m.id === d.id)) return;

    const c = ensureContact(id);
    const ts = Number.isFinite(d.ts) && d.ts > 0 ? Math.min(d.ts, Date.now()) : Date.now();
    const m = { id: d.id, me: false, text, ts, seen: false, rr: false };
    if (grp) m.from = from;
    if (media) m.media = media;
    if (d.fw) m.fw = true;
    if (Number.isFinite(d.ed) && d.ed > 0) m.ed = d.ed;
    if (DM_TTLS.includes(d.ttl) && d.ttl) { m.ttl = d.ttl; m.exp = ts + d.ttl; }
    const re = d.re;
    if (re && typeof re === 'object' && typeof re.id === 'string' && re.id.length <= 40 && typeof re.text === 'string') {
      m.re = { id: re.id, text: cleanText(re.text).slice(0, 160), me: re.by === 'r' };
      if (grp) {
        const rf = typeof re.from === 'string' && isValidId(re.from) ? re.from : '';
        m.re.me = rf === S.me.id;
        m.re.from = rf;
      }
    }
    list.push(m);
    trim(list);
    saveMsgs(id);
    if (hold) return;
    setTyping(id, false);

    const label = grp ? memberName(id, from) + ': ' + mediaLabel(m) : mediaLabel(m);
    c.last = { text: label.slice(0, 140), me: false, ts };
    c.updated = Date.now();
    if (isViewing(id)) {
      m.seen = true;
      flushReceipts(id);
    } else {
      c.unread = (c.unread || 0) + 1;
      notify(c, label, m.id);
    }
    chime('in');
    saveContacts();
    if (S.active === id) appendMessage(m);
    renderList();
    updateTitle();
  }

  const RANK = { pending: 0, sent: 1, delivered: 2, read: 3 };
  function markMine(id, ids, status) {
    const list = msgsOf(id);
    const want = new Set(ids.filter((x) => typeof x === 'string'));
    let changed = false;
    for (const m of list) {
      if (m.me && want.has(m.id) && RANK[status] > RANK[m.st]) {
        m.st = status;
        changed = true;
        if (m.media && m.media.vo && m.media.parts) m.media = { kind: m.media.kind, vo: 1, w: m.media.w, h: m.media.h };
        if (S.active === id) updateTick(m);
      }
    }
    if (changed) {
      saveMsgs(id);
      if (S.active === id) renderBanner();
    }
  }

  const AVATAR_PART = 8000;
  function sendAvatar(id) {
    const data = S.me && S.me.photo;
    if (!data) return;
    const ph = hashStr(data);
    if (!isOpen(id)) { mailboxSend(id, { t: 'avatar', ph, data }); return; }
    const n = Math.ceil(data.length / AVATAR_PART);
    for (let i = 0; i < n; i++) {
      if (!sendTo(id, { t: 'avatar', ph, i, n, part: data.slice(i * AVATAR_PART, (i + 1) * AVATAR_PART) })) return;
    }
  }

  const avatarParts = new Map();
  function receiveAvatarPart(id, d) {
    const c = S.contacts[id];
    if (!c || typeof d.ph !== 'string' || d.ph.length > 16) return;
    let data = null;
    if (typeof d.data === 'string') {
      data = d.data;
    } else {
      const n = d.n;
      const i = d.i;
      if (!Number.isInteger(n) || n < 1 || n > 40 || !Number.isInteger(i) || i < 0 || i >= n) return;
      if (typeof d.part !== 'string' || d.part.length > AVATAR_PART) return;
      let a = avatarParts.get(id);
      if (!a || a.ph !== d.ph || a.n !== n) { a = { ph: d.ph, n, parts: new Array(n), got: 0 }; avatarParts.set(id, a); }
      if (a.parts[i] == null) { a.parts[i] = d.part; a.got++; }
      if (a.got < n) return;
      avatarParts.delete(id);
      data = a.parts.join('');
    }
    if (data.length > 300000 || !PHOTO_RE.test(data) || hashStr(data) !== d.ph) return;
    c.photo = data;
    c.ph = d.ph;
    saveContacts();
    refreshContact(id);
  }

  function wireMsg(m) {
    const o = { t: 'msg', id: m.id, text: m.text, ts: m.ts };
    if (m.re) o.re = { id: m.re.id, text: String(m.re.text || '').slice(0, 300), by: m.re.me ? 's' : 'r' };
    if (m.re && m.re.from) o.re.from = m.re.from;
    if (m.fw) o.fw = 1;
    if (m.ed) o.ed = m.ed;
    if (m.ttl) o.ttl = m.ttl;
    if (m.media) o.media = Object.assign({}, m.media);
    return o;
  }

  function flushOutbox(id) {
    let changed = false;
    for (const m of msgsOf(id)) {
      if (m.me && (m.st === 'pending' || m.st === 'sent') && !sendTo(id, wireMsg(m))) break;
      if (m.rxp && sendTo(id, { t: 'react', id: m.id, e: (m.rx && m.rx.me) || '' })) { delete m.rxp; changed = true; }
      if (m.edp && sendTo(id, { t: 'edit', id: m.id, text: m.text, ts: m.ed })) { delete m.edp; changed = true; }
    }
    if (changed) saveMsgs(id);
    const c = S.contacts[id];
    if (c && c.pinp && sendTo(id, { t: 'pin', id: c.pin || '', ts: c.pinAt || Date.now() })) { delete c.pinp; saveContacts(); }
    if (c && c.dmp && c.dm && sendTo(id, { t: 'dm', ttl: c.dm.ttl, ts: c.dm.at })) { delete c.dmp; saveContacts(); }
    if (c && c.okp && sendTo(id, { t: 'req-ok', ts: c.okAt || Date.now() })) { delete c.okp; saveContacts(); }
  }

  const isEmoji = (s) => typeof s === 'string' && s.length > 0 && s.length <= 16 && !/[\s<>"'&]/.test(s) && /\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(s);

  function findMsg(id, mid) {
    return msgsOf(id).find((m) => m.id === mid) || null;
  }

  function onReact(id, d, from) {
    if (typeof d.id !== 'string') return;
    const m = findMsg(id, d.id);
    if (!m || m.del) return;
    const e = isEmoji(d.e) ? d.e : '';
    if (from) {
      m.rxg = m.rxg || {};
      if (e) m.rxg[from] = e; else delete m.rxg[from];
    } else {
      m.rx = m.rx || {};
      if (e) m.rx.them = e; else delete m.rx.them;
    }
    saveMsgs(id);
    if (S.active === id) refreshRow(m, true);
    if (e && m.me && !isViewing(id)) {
      const c = S.contacts[id];
      if (c && document.visibilityState === 'visible') toast(tx('Reacted {emoji} to your message', { emoji: e }), { title: from ? memberName(id, from) : nameOf(c), onClick: () => openChat(id) });
    }
  }

  function react(m, e) {
    const id = S.active;
    if (!id || !m || m.del) return;
    m.rx = m.rx || {};
    const next = m.rx.me === e ? '' : e;
    if (next) m.rx.me = next; else delete m.rx.me;
    m.rxp = true;
    saveMsgs(id);
    refreshRow(m, true);
    post(id, { t: 'react', id: m.id, e: next }).then((ok) => { if (ok && m.rx && (m.rx.me || '') === next) { delete m.rxp; saveMsgs(id); } });
  }

  const receiptsBusy = new Set();
  async function flushReceipts(id) {
    if ((!isOpen(id) && !mbReady()) || receiptsBusy.has(id) || isBlocked(id)) return;
    const pend = msgsOf(id).filter((m) => !m.me && m.seen && !m.rr);
    if (!pend.length) return;
    receiptsBusy.add(id);
    try {
      for (let k = 0; k < pend.length; k += 200) {
        const batch = pend.slice(k, k + 200);
        if (!(await post(id, { t: 'read', ids: batch.map((m) => m.id) }))) break;
        batch.forEach((m) => { m.rr = true; });
        saveMsgs(id);
      }
    } finally { receiptsBusy.delete(id); }
  }

  function trim(list) {
    if (list.length > KEEP) list.splice(0, list.length - KEEP);
  }

  function sendMessage(text, re) {
    const id = S.active;
    if (!id) return;
    const c = ensureContact(id);
    const m = { id: msgId(), me: true, text, ts: Date.now(), st: isHidden(id) ? 'error' : 'pending' };
    stampTtl(id, m);
    if (re) m.re = re;
    const list = msgsOf(id);
    list.push(m);
    trim(list);
    saveMsgs(id);
    c.last = { text: text.slice(0, 140), me: true, ts: m.ts };
    c.updated = Date.now();
    saveContacts();
    appendMessage(m, true);
    renderList();
    if (m.st === 'error') { chime('out'); return; }
    dispatch(id, m);
    renderBanner();
    chime('out');
  }

  function setTyping(id, on) {
    const prev = S.typing.get(id);
    if (prev) clearTimeout(prev);
    if (on) S.typing.set(id, setTimeout(() => setTyping(id, false), 6000));
    else S.typing.delete(id);
    if (!!prev === on) return;
    renderList();
    if (S.active === id) {
      renderChatHead();
      const row = $('#typing');
      const stick = nearBottom();
      row.classList.toggle('show', on);
      if (on && stick) setTimeout(() => scrollToBottom(true), 30);
    }
  }

  const bc = 'BroadcastChannel' in window ? new BroadcastChannel('rawaq') : null;
  let owner = !bc;
  function claimTab() {
    if (!bc) return Promise.resolve(true);
    return new Promise((resolve) => {
      let taken = false;
      const onMsg = (e) => { if (e.data && e.data.t === 'here') taken = true; };
      bc.addEventListener('message', onMsg);
      bc.postMessage({ t: 'who', tab: TAB });
      setTimeout(() => {
        bc.removeEventListener('message', onMsg);
        owner = !taken;
        resolve(owner);
      }, 320);
    });
  }
  if (bc) {
    bc.addEventListener('message', (e) => {
      const d = e.data || {};
      if (d.t === 'who' && owner) bc.postMessage({ t: 'here' });
      if (d.t === 'takeover' && d.tab !== TAB && owner) {
        owner = false;
        flushSave();
        netStop();
        closeModal(true);
        showView('blocked');
      }
    });
  }

  function showView(name) {
    $$('.view').forEach((v) => v.classList.toggle('on', v.id === 'v-' + name));
    document.body.dataset.view = name;
  }
  const currentView = () => document.body.dataset.view;

  function setAvatar(node, c) {
    const gone = !!(c && isHidden(c.id));
    const photo = !gone && c && c.photo && PHOTO_RE.test(c.photo) ? c.photo : '';
    node.classList.toggle('gone', gone);
    node.classList.toggle('grp', !!(c && c.group));
    node.dataset.letter = gone ? '?' : photo ? '' : c ? (c.name ? firstLetter(c.name) : '#') : '';
    node.style.backgroundImage = photo ? `url("${photo}")` : '';
    node.classList.toggle('has-photo', !!photo);
  }

  function renderMe() {
    if (!S.me) return;
    $$('[data-my-id]').forEach((n) => { n.textContent = S.me.id; });
    setAvatar($('#me-avatar'), S.me);
    setAvatar($('#p-avatar'), S.me);
    $('#p-avatar').classList.toggle('ink', !S.me.photo);
    $('#btn-photo-remove').hidden = !S.me.photo;
    $('#id-hello').textContent = S.me.name;
    setBadge($('#me-badge'), S.me.id);
  }

  function refreshContact(id) {
    renderList();
    if (S.active === id) {
      renderChatHead();
      const intro = $('.chat-intro .avatar', box);
      if (intro) setAvatar(intro, S.contacts[id]);
    }
  }

  function renderIdCode() {
    const box = $('#id-code');
    box.textContent = '';
    box.setAttribute('aria-label', tx('Your ID') + ' ' + S.me.id.split('').join(' '));
    [...S.me.id].forEach((ch, k) => {
      const s = el('span', null, ch);
      s.style.setProperty('--k', k);
      s.setAttribute('aria-hidden', 'true');
      box.appendChild(s);
    });
  }

  let listQueued = false;
  const listNodes = new Map();
  function renderList() {
    if (listQueued) return;
    listQueued = true;
    requestAnimationFrame(() => { listQueued = false; drawList(); });
  }

  function drawList() {
    const ul = $('#list');
    const all = Object.values(S.contacts).filter((c) => c.req !== 'in');
    const q = S.query;
    renderNotifCard();
    renderReqCount();
    const items = all
      .filter((c) => !q || nameOf(c).toLowerCase().includes(q) || c.id.toLowerCase().includes(q) ||
        (c.last && c.last.text.toLowerCase().includes(q)))
      .sort((a, b) => (b.updated || 0) - (a.updated || 0));
    $('#list-empty').hidden = all.length > 0;
    $('#search-box').hidden = !all.length && !q;
    $('#search-empty').hidden = !(all.length && !items.length);
    ul.hidden = !items.length;

    const keep = new Set();
    let fresh = 0;
    items.forEach((c, idx) => {
      keep.add(c.id);
      let li = listNodes.get(c.id);
      if (!li) {
        li = buildItem(c.id);
        listNodes.set(c.id, li);
        li.classList.add('enter');
        li.style.setProperty('--k', Math.min(fresh++, 10));
        li.addEventListener('animationend', () => li.classList.remove('enter'), { once: true });
      }
      fillItem(li, c);
      if (ul.children[idx] !== li) ul.insertBefore(li, ul.children[idx] || null);
    });
    for (const [id, li] of listNodes) {
      if (!keep.has(id)) { li.remove(); listNodes.delete(id); }
    }
  }

  function buildItem(id) {
    const li = el('li');
    li.dataset.id = id;
    const b = el('button', 'item');
    b.type = 'button';
    const av = el('span', 'avatar');
    av.appendChild(el('i', 'dot'));
    const main = el('span', 'item-main');
    const top = el('span', 'item-top');
    const name = el('b', 'item-name');
    name.dir = 'auto';
    const time = el('span', 'item-time');
    top.append(name, el('span', 'vslot'), time);
    const bottom = el('span', 'item-bottom');
    const prev = el('span', 'item-preview');
    prev.dir = 'auto';
    bottom.append(prev);
    main.append(top, bottom);
    b.append(av, main);
    b.addEventListener('click', () => openChat(id));
    li.appendChild(b);
    return li;
  }

  function fillItem(li, c) {
    const b = li.firstChild;
    const av = $('.avatar', b);
    setAvatar(av, c);
    av.classList.toggle('online', S.presence.get(c.id) === 'online' && !isBlocked(c.id));
    $('.item-name', b).textContent = nameOf(c);
    setBadge($('.vslot', b), c.id);
    $('.item-time', b).textContent = c.last ? listTime(c.last.ts) : '';
    const prev = $('.item-preview', b);
    const typing = S.typing.has(c.id);
    prev.classList.toggle('typing', typing);
    prev.textContent = isBlocked(c.id) ? tx('Blocked')
      : c.req && REQ_PREVIEW[c.req] ? REQ_PREVIEW[c.req]
      : typing ? tx('typing…')
      : c.last ? (c.last.me ? tx('You') + ': ' : '') + c.last.text.replace(/\s+/g, ' ')
      : tx('New chat');
    b.classList.toggle('unread', c.unread > 0);
    b.classList.toggle('selected', S.active === c.id);
    let badge = $('.badge', b);
    if (c.unread > 0) {
      if (!badge) { badge = el('span', 'badge'); $('.item-bottom', b).appendChild(badge); }
      badge.textContent = c.unread > 99 ? '99+' : String(c.unread);
    } else if (badge) badge.remove();
    b.setAttribute('aria-label', nameOf(c) + (c.unread ? ', ' + tx('{n} new messages', { n: c.unread }) : ''));
  }

  function updateTitle() {
    const n = Object.values(S.contacts).reduce((s, c) => s + (c.req === 'in' ? 1 : c.unread || 0), 0);
    document.title = n ? `(${n}) Hush` : 'Hush';
    try {
      if (n && navigator.setAppBadge) navigator.setAppBadge(n).catch(() => {});
      else if (!n && navigator.clearAppBadge) navigator.clearAppBadge().catch(() => {});
    } catch (_) {}
  }

  const scroller = $('#scroller');
  const box = $('#messages');
  const input = $('#input');
  let lastShown = null;
  let jumpCount = 0;
  let stick = true;

  const isViewing = (id) => S.active === id && document.visibilityState === 'visible' &&
    currentView() === 'main' && (!mqMobile.matches || $('#v-main').classList.contains('chat-open'));

  function openChat(id) {
    const c = S.contacts[id];
    if (!c) return;
    if (c.req === 'in') { openRequests(); return; }
    if (S.active && S.active !== id) leaveChat();
    const was = S.active;
    S.active = id;
    $('#chat-empty').hidden = true;
    $('#chat-pane').hidden = false;

    input.value = S.drafts[id] || '';
    autosize();
    updateSend();
    cancelReply();
    closeFind();
    closeEmoji();
    renderComposer();
    renderChatHead(true);
    const firstUnread = msgsOf(id).find((m) => !m.me && !m.seen);
    renderMessages(firstUnread && firstUnread.id);
    $('#typing').classList.toggle('show', S.typing.has(id));
    renderBanner();
    renderPin();
    renderDm();
    $('#v-main').classList.add('chat-open');
    if (!was && mqMobile.matches) history.pushState({ chat: id }, '');
    markSeen(id);
    renderList();
    if (!isOpen(id)) dial(id);
    if (!isTouch) setTimeout(() => input.focus({ preventScroll: true }), mqMobile.matches ? 420 : 0);
  }

  function leaveChat() {
    const id = S.active;
    if (!id) return;
    closeProfile(true);
    stopTyping(id);
    if (rec) stopRecording(false);
    if (S.editing) cancelEdit();
    else S.drafts[id] = input.value;
    cancelReply();
    closeCtx();
    closeFind();
    closeEmoji();
  }

  function closeChat(fromPop) {
    if (!S.active) return;
    leaveChat();
    S.active = null;
    $('#v-main').classList.remove('chat-open');
    input.blur();
    renderList();
    const done = () => {
      if (S.active) return;
      $('#chat-pane').hidden = true;
      $('#chat-empty').hidden = false;
    };
    if (mqMobile.matches) setTimeout(done, 560); else done();
    if (!fromPop && history.state && history.state.chat) history.back();
  }

  window.addEventListener('popstate', () => {
    if (S.active && mqMobile.matches) closeChat(true);
  });

  function markSeen(id) {
    if (!isViewing(id)) return;
    const c = S.contacts[id];
    let changed = false;
    for (const m of msgsOf(id)) if (!m.me && !m.seen) { m.seen = true; changed = true; }
    if (changed) saveMsgs(id);
    if (c && c.unread) { c.unread = 0; saveContacts(); renderList(); }
    updateTitle();
    flushReceipts(id);
  }

  let lastStatus = '';
  function renderChatHead(force) {
    const id = S.active;
    if (!id) return;
    const c = S.contacts[id];
    $('#c-name').textContent = nameOf(c);
    setBadge($('#c-badge'), id);
    renderShield();
    const av = $('#c-avatar');
    setAvatar(av, c);
    av.classList.toggle('online', S.presence.get(id) === 'online' && !isBlocked(id));

    let text;
    let cls = '';
    const p = S.presence.get(id);
    if (isHidden(id)) text = '';
    else if (c && c.req) text = c.req === 'out' ? tx('Request sent') : c.req === 'no' ? tx('Request declined') : '';
    else if (c && c.group) text = groupSummary(c);
    else if (S.typing.has(id)) { text = tx('typing…'); cls = 'typing'; }
    else if (p === 'online') { text = tx('Active now'); cls = 'on'; }
    else if (S.net !== 'online') text = S.net === 'offline' ? tx('No internet') : tx('Connecting…');
    else if (p === 'connecting' || p == null) text = tx('Checking…');
    else if (p === 'unreachable') text = tx('Offline');
    else if (c && c.seen) text = lastSeen(c.seen);
    else text = tx('Offline');

    const st = $('#c-status');
    const key = text + cls;
    if (key !== lastStatus || force) {
      st.textContent = text;
      st.className = 'status ' + cls;
      if (!force) { void st.offsetWidth; st.classList.add('swap'); }
      lastStatus = key;
    }
  }

  function renderBanner() {
    const id = S.active;
    const wrap = $('#banner-wrap');
    const act = $('#banner-act');
    if (!id || isBlocked(id)) { wrap.classList.remove('show'); return; }
    let text = '';
    let action = '';
    if (keyChange.has(id)) { text = tx('Their security code changed. Sending is paused until you verify it.'); action = tx('Verify'); }
    else if (legacy.has(id) && S.presence.get(id) !== 'online') text = tx('They’re on an older version. Messages go through the encrypted mailbox.');
    else if (S.net === 'offline') text = tx('You’re offline');
    if (text) $('#banner-text').textContent = text;
    act.hidden = !action;
    act.textContent = action;
    wrap.classList.toggle('alert', keyChange.has(id));
    wrap.classList.toggle('show', !!text);
  }

  let safetyFor = null;
  let safetyRun = 0;
  function safetyKeys(id) {
    const pending = keyChange.get(id);
    const pin = pins[id];
    return { mine: myKeys && myKeys.pub, theirs: pending || (pin && pin.ik) || '', pending: !!pending };
  }
  async function renderSafety() {
    const id = safetyFor;
    if (!id) return;
    const run = ++safetyRun;
    const c = S.contacts[id];
    const k = safetyKeys(id);
    const verified = !!(pins[id] && pins[id].ok) && !k.pending;
    $('#sf-alert').hidden = !k.pending;
    const grid = $('#sf-grid');
    const qr = $('#sf-qr');
    const btn = $('#sf-verify');
    $('#sf-copy').disabled = true;
    if (!k.mine || !k.theirs) {
      $('#sf-text').textContent = tx('We don’t have {name}’s key yet. Open the chat while you’re both online and the code will appear here.', { name: nameOf(c) });
      grid.textContent = '';
      qr.textContent = '';
      btn.hidden = true;
      return;
    }
    $('#sf-text').textContent = tx('Compare these numbers with {name} in person or on a call. If they match, your chat is end-to-end encrypted with no one in between.', { name: nameOf(c) });
    grid.classList.add('loading');
    const groups = await E.safetyNumber(S.me.id, k.mine, id, k.theirs);
    if (run !== safetyRun) return;
    grid.classList.remove('loading');
    grid.textContent = '';
    groups.forEach((g) => grid.appendChild(el('span', null, g)));
    $('#sf-copy').disabled = false;
    $('#sf-copy').onclick = () => copyText(groups.join(' '), tx('Security code copied'));
    if (window.qrcode) {
      const q = window.qrcode(0, 'M');
      q.addData('HAMS-SN:' + groups.join(''));
      q.make();
      const n = q.getModuleCount();
      let d = '';
      for (let r = 0; r < n; r++) for (let cc = 0; cc < n; cc++) if (q.isDark(r, cc)) d += `M${cc} ${r}h1v1h-1z`;
      qr.innerHTML = `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges" aria-hidden="true"><path d="${d}"/></svg>`;
    }
    btn.hidden = false;
    btn.textContent = k.pending ? tx('Accept new code') : verified ? tx('Clear verification') : tx('Mark as verified');
    btn.classList.toggle('btn-primary', !verified || k.pending);
    btn.classList.toggle('btn-soft', verified && !k.pending);
  }
  function openSafety(id) {
    safetyFor = id;
    openModal('m-safety');
    renderSafety();
  }
  function renderShield() {
    const id = S.active;
    const on = !!(id && pins[id] && pins[id].ok && !keyChange.has(id));
    $('#c-shield').hidden = !on;
    const st = $('#pf-safety-state');
    if (st) st.textContent = keyChange.has(id) ? tx('Changed ⚠') : on ? tx('Verified ✓') : tx('Not verified');
  }

  const PAGE = 60;
  let shownFrom = 0;
  let loadingOlder = false;
  function renderMessages(unreadId, keepScroll, opts) {
    const top = scroller.scrollTop;
    box.textContent = '';
    lastShown = null;
    const list = msgsOf(S.active);
    let from = Math.max(0, list.length - PAGE);
    if (opts && Number.isFinite(opts.from)) from = Math.max(0, Math.min(from, opts.from));
    else if (keepScroll) from = Math.max(0, Math.min(from, shownFrom));
    if (unreadId) {
      const ui = list.findIndex((m) => m.id === unreadId);
      if (ui >= 0) from = Math.min(from, Math.max(0, ui - 10));
    }
    shownFrom = from;
    box.classList.toggle('has-older', from > 0);
    let sep = null;
    if (!list.length) {
      box.appendChild(introNode());
    } else {
      const frag = document.createDocumentFragment();
      for (let k = from; k < list.length; k++) {
        const m = list[k];
        const nodes = nodesFor(m, lastShown);
        if (unreadId && m.id === unreadId) {
          sep = el('div', 'unread-sep');
          sep.appendChild(el('span', null, tx('New messages')));
          nodes.splice(nodes.length - 1, 0, sep);
        }
        nodes.forEach((n) => frag.appendChild(n));
        lastShown = m;
      }
      box.appendChild(frag);
    }
    renderSeen();
    hideJump();
    if (opts && Number.isFinite(opts.fromBottom)) { scroller.scrollTop = scroller.scrollHeight - opts.fromBottom; return; }
    if (keepScroll) { scroller.scrollTop = top; return; }
    stick = !sep;
    requestAnimationFrame(() => {
      if (sep) {
        scroller.scrollTop = Math.max(0, sep.offsetTop - scroller.clientHeight * 0.3);
        stick = nearBottom();
      } else scrollToBottom(false);
    });
  }

  function loadOlder() {
    if (loadingOlder || !shownFrom || !S.active) return;
    loadingOlder = true;
    const fromBottom = scroller.scrollHeight - scroller.scrollTop;
    renderMessages(null, false, { from: shownFrom - PAGE, fromBottom });
    requestAnimationFrame(() => { loadingOlder = false; });
  }
  function ensureShown(mid) {
    if (!S.active || box.querySelector(`.msg[data-id="${CSS.escape(mid)}"]`)) return;
    const i = msgsOf(S.active).findIndex((m) => m.id === mid);
    if (i < 0 || i >= shownFrom) return;
    renderMessages(null, false, { from: i - 10, fromBottom: scroller.scrollHeight - scroller.scrollTop });
  }

  function introNode() {
    const c = S.contacts[S.active];
    const wrap = el('div', 'chat-intro');
    const av = el('span', 'avatar');
    setAvatar(av, c);
    wrap.appendChild(av);
    const title = el('b', null, c.name ? tx('Say hi to {name}', { name: c.name }) : tx('ID {id}', { id: c.id }));
    const slot = el('span', 'vslot');
    setBadge(slot, c.id);
    title.appendChild(slot);
    wrap.appendChild(title);
    wrap.appendChild(el('p', null, tx('Messages are end-to-end encrypted')));
    return wrap;
  }

  const STAMP_GAP = 60 * 60 * 1000;
  function nodesFor(m, prev) {
    const out = [];
    const gap = !prev || startOfDay(prev.ts) !== startOfDay(m.ts) || m.ts - prev.ts > STAMP_GAP;
    if (gap) out.push(el('div', 'day', stampLabel(m.ts)));
    const cont = !gap && prev && prev.me === m.me && (prev.from || '') === (m.from || '') && !prev.sys && !m.sys && m.ts - prev.ts < GROUP_GAP;
    out.push(bubbleFor(m, cont));
    return out;
  }

  const URL_RE = /\bhttps?:\/\/[^\s<>"']+/gi;
  function linkify(p, text) {
    let at = 0;
    for (const match of text.matchAll(URL_RE)) {
      let url = match[0].replace(/[.,!?\u061F\u060C\u061B:)\]}'"]+$/, '');
      if (match.index > at) p.appendChild(document.createTextNode(text.slice(at, match.index)));
      const a = el('a', null, url);
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer nofollow';
      p.appendChild(a);
      at = match.index + url.length;
    }
    if (at < text.length) p.appendChild(document.createTextNode(text.slice(at)));
  }

  function delRow(m, cont) {
    const row = el('div', 'msg deleted ' + (m.me ? 'me' : 'them') + (cont ? ' cont' : ''));
    row.dataset.id = m.id;
    if (!m.me) {
      const mini = el('span', 'avatar mini-av');
      setAvatar(mini, S.contacts[S.active]);
      row.appendChild(mini);
    }
    const b = el('div', 'bubble del-bubble');
    b.insertAdjacentHTML('beforeend', svg('ban'));
    b.appendChild(el('span', null, m.me ? tx('You unsent a message.') : tx('Message deleted by sender.')));
    row.appendChild(b);
    return row;
  }

  function bubbleFor(m, cont) {
    if (m.sys === 'call') return callRow(m);
    if (m.sys === 'dm') return dmRow(m);
    if (m.sys === 'req') return noteRow(m);
    if (m.sys === 'grp') return grpRow(m);
    if (m.del) return delRow(m, cont);
    const row = el('div', 'msg ' + (m.me ? 'me' : 'them') + (cont ? ' cont' : ''));
    row.dataset.id = m.id;
    const inGroup = isGroupId(S.active);
    if (!m.me) {
      const mini = el('span', 'avatar mini-av');
      setAvatar(mini, inGroup ? memberC(S.active, m.from) : S.contacts[S.active]);
      row.appendChild(mini);
    }
    if (!m.media && isJumbo(m.text)) row.classList.add('jumbo');
    const b = el('div', 'bubble');
    if (inGroup && !m.me && !cont) {
      const who = el('span', 'sender', memberName(S.active, m.from));
      who.style.color = memberColor(m.from);
      who.dir = 'auto';
      b.appendChild(who);
      row.classList.add('has-sender');
    }
    if (isRtl(m.text)) b.classList.add('rtl');
    if (m.fw) b.appendChild(el('span', 'fw-label', tx('↪ Forwarded')));
    if (S.contacts[S.active] && S.contacts[S.active].pin === m.id) row.classList.add('pinned');
    if (m.re) {
      const q = el('button', 'quote');
      q.type = 'button';
      q.dataset.ref = m.re.id;
      q.appendChild(el('b', null, m.re.me ? tx('You') : isGroupId(S.active) ? memberName(S.active, m.re.from) : nameOf(S.contacts[S.active])));
      const qt = el('span', null, m.re.text.replace(/\s+/g, ' '));
      qt.dir = 'auto';
      q.appendChild(qt);
      b.appendChild(q);
      row.classList.remove('jumbo');
    }
    if (m.media) {
      b.classList.add('has-media');
      if (m.media.vo) b.classList.add('vo-bubble');
      const card = m.media.kind === 'audio' || m.media.kind === 'file' || !!m.media.vo;
      if (!m.text) b.classList.add(card ? 'card-only' : 'media-only');
      if (card) b.classList.add('has-card');
      b.appendChild(mediaNode(m));
    }
    if (m.text || !m.media) {
      const p = el('p', 'text');
      p.dir = 'auto';
      linkify(p, m.text);
      const sp = el('span', 'meta-space');
      if (m.ed || m.star) sp.style.width = `calc(var(--ms, 46px) + ${(m.ed ? 46 : 0) + (m.star ? 16 : 0)}px)`;
      p.appendChild(sp);
      b.appendChild(p);
    }
    const meta = el('span', 'meta');
    if (m.star) meta.insertAdjacentHTML('beforeend', `<span class="m-star" aria-label="${tx('Starred')}">${svg('star')}</span>`);
    if (m.ed) meta.appendChild(el('span', 'm-ed', tx('Edited')));
    const t = el('time', null, fTime.format(m.ts));
    t.dateTime = new Date(m.ts).toISOString();
    meta.appendChild(t);
    if (m.me) {
      const tk = el('span', 'tick');
      setTick(tk, m.st);
      meta.appendChild(tk);
    }
    b.append(meta);
    const rx = reactionsOf(m);
    if (rx.length) {
      const pill = el('span', 'rx');
      pill.textContent = rx.join(' ');
      pill.setAttribute('aria-label', tx('Reactions') + ': ' + rx.join(' '));
      b.appendChild(pill);
      row.classList.add('has-rx');
    }
    const tools = el('div', 'msg-tools');
    tools.innerHTML = `<button type="button" data-tool="reply" aria-label="${tx('Reply')}">${svg('reply')}</button>` +
      `<button type="button" data-tool="more" aria-label="${tx('More')}">${svg('more')}</button>`;
    const swipe = el('span', 'swipe-hint');
    swipe.innerHTML = svg('reply');
    row.append(b, tools, swipe);
    if (m.me && m.st === 'error') {
      row.classList.add('err');
      const er = el('button', 'err-line');
      er.type = 'button';
      er.dataset.retry = '1';
      er.innerHTML = svg('alert') + '<span>' + tx('Couldn’t send. Tap to retry.') + '</span>';
      row.appendChild(er);
    }
    return row;
  }

  function reactionsOf(m) {
    if (m.rxg && Object.keys(m.rxg).length) {
      const all = Object.values(m.rxg).concat(m.rx && m.rx.me ? [m.rx.me] : []);
      const cnt = {};
      for (const e of all) cnt[e] = (cnt[e] || 0) + 1;
      return Object.entries(cnt).map(([e, n]) => (n > 1 ? e + ' ' + n : e));
    }
    if (!m.rx) return [];
    const { me, them } = m.rx;
    if (me && them && me === them) return [me + ' 2'];
    return [them, me].filter(Boolean);
  }

  function refreshRow(m, pop) {
    const row = box.querySelector(`.msg[data-id="${CSS.escape(m.id)}"]`);
    if (!row) return;
    const fresh = bubbleFor(m, row.classList.contains('cont'));
    row.replaceWith(fresh);
    const pill = $('.rx', fresh);
    if (pop && pill) pill.classList.add('pop');
    renderSeen();
  }

  const TICK = {
    uploading: ['cloud', tx('Uploading')],
    failed: ['alert', tx('Upload failed')],
    error: ['alert', tx('Couldn’t send')],
    pending: ['clock', tx('Sending')],
    sent: ['check', tx('Sent')],
    delivered: ['checks', tx('Delivered')],
    read: ['checks', tx('Seen')],
  };
  function setTick(tk, st) {
    const [ic, label] = TICK[st] || TICK.pending;
    tk.innerHTML = svg(ic);
    tk.title = label;
    tk.setAttribute('aria-label', label);
    tk.classList.toggle('read', st === 'read');
    tk.classList.toggle('failed', st === 'failed' || st === 'error');
  }
  function updateTick(m) {
    const row = box.querySelector(`.msg[data-id="${CSS.escape(m.id)}"]`);
    const tk = row && $('.tick', row);
    if (tk) setTick(tk, m.st);
    renderSeen();
  }

  const SEEN_TEXT = { uploading: tx('Uploading…'), pending: tx('Sending…'), sent: tx('Sent'), delivered: tx('Delivered'), read: tx('Seen') };
  let seenRaf = 0;
  function renderSeen() {
    if (seenRaf) return;
    seenRaf = requestAnimationFrame(() => {
      seenRaf = 0;
      const id = S.active;
      const old = box.querySelector('.seen-line');
      if (!id) { if (old) old.remove(); return; }
      const list = msgsOf(id);
      let last = null;
      for (let i = list.length - 1; i >= 0; i--) if (!list[i].sys) { last = list[i]; break; }
      const text = last && last.me ? SEEN_TEXT[last.st] : '';
      const row = text && box.querySelector(`.msg[data-id="${CSS.escape(last.id)}"]`);
      if (!row) { if (old) old.remove(); return; }
      const line = old || el('div', 'seen-line');
      line.textContent = text;
      line.classList.toggle('seen', last.st === 'read');
      if (row.nextSibling !== line) row.after(line);
    });
  }

  function appendMessage(m, mine) {
    const intro = $('.chat-intro', box);
    if (intro) intro.remove();
    const wasNear = nearBottom();
    nodesFor(m, lastShown).forEach((n) => {
      n.classList.add('enter');
      n.addEventListener('animationend', () => n.classList.remove('enter'), { once: true });
      box.appendChild(n);
    });
    lastShown = m;
    renderSeen();
    if (mine || wasNear) {
      requestAnimationFrame(() => scrollToBottom(true));
    } else {
      jumpCount++;
      showJump();
    }
  }

  function nearBottom() {
    return scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 140;
  }
  function scrollToBottom(smooth) {
    scroller.scrollTo({ top: scroller.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
  }
  function showJump() {
    $('#jump-n').textContent = jumpCount ? String(jumpCount) : '';
    $('#jump').classList.add('show');
  }
  function hideJump() {
    jumpCount = 0;
    $('#jump-n').textContent = '';
    $('#jump').classList.remove('show');
  }
  let scrollRaf = 0;
  scroller.addEventListener('scroll', () => {
    if (scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = 0;
      const gap = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight;
      stick = gap < 140;
      if (scroller.scrollTop < 400 && shownFrom > 0) loadOlder();
      if (stick) hideJump();
      else if (gap > 500) $('#jump').classList.add('show');
      if (!ctx.hidden && Math.abs(scroller.scrollTop - ctxScroll) > 24) closeCtx();
    });
  }, { passive: true });
  if ('ResizeObserver' in window) {
    let roRaf = 0;
    new ResizeObserver(() => {
      if (!stick || !S.active) return;
      scroller.scrollTop = scroller.scrollHeight;
      if (roRaf) return;
      roRaf = requestAnimationFrame(() => { roRaf = 0; if (stick && S.active) scroller.scrollTop = scroller.scrollHeight; });
    }).observe(scroller);
  }
  $('#jump').addEventListener('click', () => { scrollToBottom(true); hideJump(); });

  function autosize() {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 160) + 'px';
  }
  function updateSend() {
    const has = !!input.value.trim();
    $('#send').disabled = !has;
    $('.composer-box').classList.toggle('typing-text', has || !!S.editing || !uploadsReady() || !(window.AudioContext || window.webkitAudioContext));
  }

  let typingAt = 0;
  let typingOff = 0;
  let typingFor = null;
  function typingPing() {
    const id = S.active;
    if (!id || !isOpen(id)) return;
    if (!input.value.trim()) { stopTyping(id); return; }
    const now = Date.now();
    if (now - typingAt > 2500) {
      sendTo(id, { t: 'typing', on: true });
      typingAt = now;
      typingFor = id;
    }
    clearTimeout(typingOff);
    typingOff = setTimeout(() => stopTyping(id), 3500);
  }
  function stopTyping(id) {
    clearTimeout(typingOff);
    if (typingFor && typingFor === id) sendTo(id, { t: 'typing', on: false });
    typingFor = null;
    typingAt = 0;
  }

  function submit() {
    const text = cleanText(input.value).replace(/^\s*\n+|\s+$/g, '');
    if (!text.trim() || !S.active) return;
    stopTyping(S.active);
    input.value = '';
    S.drafts[S.active] = '';
    autosize();
    updateSend();
    const sendBtn = $('#send');
    sendBtn.classList.remove('fly');
    void sendBtn.offsetWidth;
    sendBtn.classList.add('fly');
    if (S.editing) {
      const m = S.editing.m;
      const draft = S.editing.draft;
      S.editing = null;
      $('#reply-wrap').classList.remove('show', 'editing');
      editMsg(m, text);
      input.value = draft || '';
      autosize();
      updateSend();
      return;
    }
    const re = S.reply;
    cancelReply();
    sendMessage(text, re);
  }

  function startReply(m) {
    if (!S.active || !m || m.del) return;
    S.reply = { id: m.id, text: mediaLabel(m).slice(0, 160), me: m.me };
    if (isGroupId(S.active)) S.reply.from = m.me ? S.me.id : m.from;
    $('#reply-name').textContent = m.me ? tx('Replying to yourself') : tx('Replying to {name}', { name: isGroupId(S.active) ? memberName(S.active, m.from) : nameOf(S.contacts[S.active]) });
    $('#reply-text').textContent = mediaLabel(m).replace(/\s+/g, ' ');
    $('#reply-wrap').classList.add('show');
    input.focus({ preventScroll: true });
    if (stick) setTimeout(() => scrollToBottom(true), 60);
  }
  function cancelReply() {
    S.reply = null;
    if (S.editing) cancelEdit(true);
    $('#reply-wrap').classList.remove('show', 'editing');
  }
  $('#reply-x').addEventListener('click', () => { cancelReply(); input.focus({ preventScroll: true }); });

  function startEdit(m) {
    if (!S.active || !m.me) return;
    cancelReply();
    S.editing = { m, draft: input.value };
    $('#reply-name').textContent = tx('Edit message');
    $('#reply-text').textContent = mediaLabel(m).replace(/\s+/g, ' ');
    $('#reply-wrap').classList.add('show', 'editing');
    input.value = m.text || '';
    autosize();
    updateSend();
    input.focus({ preventScroll: true });
    try { input.setSelectionRange(input.value.length, input.value.length); } catch (_) {}
  }
  function cancelEdit(keepBar) {
    const ed = S.editing;
    if (!ed) return;
    S.editing = null;
    input.value = ed.draft || '';
    autosize();
    updateSend();
    if (!keepBar) $('#reply-wrap').classList.remove('show', 'editing');
  }
  function editMsg(m, text) {
    const id = S.active;
    if (!id || !m.me) return;
    if (text === m.text) return;
    if (!text && !m.media) return;
    m.text = text;
    m.ed = Date.now();
    m.edp = true;
    saveMsgs(id);
    const list = msgsOf(id);
    const c = S.contacts[id];
    if (c && list[list.length - 1] === m) { c.last = { text: mediaLabel(m).slice(0, 140), me: true, ts: m.ts }; saveContacts(); renderList(); }
    refreshRow(m);
    if (m.st === 'pending' || m.st === 'uploading') return;
    post(id, { t: 'edit', id: m.id, text: m.text, ts: m.ed }).then((ok) => { if (ok) { delete m.edp; saveMsgs(id); } });
  }
  function onEdit(id, d, from) {
    if (typeof d.id !== 'string' || !Number.isFinite(d.ts)) return;
    const m = findMsg(id, d.id);
    if (!m || m.me || m.del) return;
    if (from && m.from !== from) return;
    if (d.ts <= (m.ed || 0)) return;
    const text = cleanText(d.text).trim();
    if (!text && !m.media) return;
    m.text = text;
    m.ed = Math.min(d.ts, Date.now() + 60000);
    saveMsgs(id);
    const list = msgsOf(id);
    const c = S.contacts[id];
    if (c && list[list.length - 1] === m) { c.last = { text: mediaLabel(m).slice(0, 140), me: false, ts: m.ts }; saveContacts(); renderList(); }
    if (S.active === id) { refreshRow(m); if (S.find) runFind(true); }
  }

  function renderPin() {
    const id = S.active;
    const bar = $('#pin-bar');
    const c = id && S.contacts[id];
    const m = c && c.pin ? findMsg(id, c.pin) : null;
    bar.hidden = !m;
    if (m) $('#pin-text').textContent = mediaLabel(m).replace(/\s+/g, ' ') || '…';
    $$('.msg.pinned', box).forEach((r) => r.classList.remove('pinned'));
    if (m) { const row = box.querySelector(`.msg[data-id="${CSS.escape(m.id)}"]`); if (row) row.classList.add('pinned'); }
  }
  function setPin(id, mid) {
    const c = id && S.contacts[id];
    if (!c) return;
    c.pin = mid || '';
    c.pinAt = Date.now();
    c.pinp = true;
    saveContacts();
    if (S.active === id) renderPin();
    toast(mid ? tx('Message pinned') : tx('Message unpinned'), { icon: 'check' });
    post(id, { t: 'pin', id: c.pin, ts: c.pinAt }).then((ok) => { if (ok) { delete c.pinp; saveContacts(); } });
  }
  function onPin(id, d) {
    const c = S.contacts[id];
    if (!c || !Number.isFinite(d.ts) || d.ts <= (c.pinAt || 0)) return;
    if (d.id !== '' && (typeof d.id !== 'string' || d.id.length > 40)) return;
    c.pin = d.id;
    c.pinAt = d.ts;
    delete c.pinp;
    saveContacts();
    if (S.active === id) renderPin();
  }

  function toggleStar(m) {
    const id = S.active;
    if (!id) return;
    if (m.star) delete m.star; else m.star = true;
    saveMsgs(id);
    refreshRow(m);
    toast(m.star ? tx('Message starred') : tx('Star removed'), { icon: 'check' });
  }
  function starredAll() {
    const out = [];
    for (const cid of Object.keys(S.contacts)) for (const m of msgsOf(cid)) if (m.star) out.push({ cid, m });
    return out.sort((a, b) => b.m.ts - a.m.ts);
  }
  function renderStarCount() {
    const n = starredAll().length;
    $('#starred-count').textContent = n ? String(n) : '';
  }
  function openStarred() {
    const ul = $('#star-list');
    ul.textContent = '';
    const all = starredAll();
    $('#star-empty').hidden = !!all.length;
    for (const { cid, m } of all) {
      const li = el('li');
      const b = el('button', 'star-item');
      b.type = 'button';
      const top = el('span', 'star-top');
      top.append(el('b', null, m.me ? tx('You') : nameOf(S.contacts[cid])), el('span', 'star-chat', m.me ? '→ ' + nameOf(S.contacts[cid]) : ''), el('time', null, listTime(m.ts)));
      const txt = el('span', 'star-text', mediaLabel(m).replace(/\s+/g, ' '));
      txt.dir = 'auto';
      b.append(top, txt);
      b.addEventListener('click', () => {
        closeModal(true);
        openChat(cid);
        setTimeout(() => jumpTo(m.id), mqMobile.matches ? 480 : 80);
      });
      li.appendChild(b);
      ul.appendChild(li);
    }
    openModal('m-starred');
  }

  let fwMsg = null;
  function openForward(m) {
    fwMsg = m;
    const ul = $('#fw-list');
    ul.textContent = '';
    const ids = Object.keys(S.contacts).filter((k) => !S.contacts[k].req && !(S.contacts[k].group && S.contacts[k].group.left))
      .sort((a, b) => (S.contacts[b].updated || 0) - (S.contacts[a].updated || 0));
    $('#fw-empty').hidden = ids.length > 0;
    for (const cid of ids) {
      const li = el('li');
      const lab = el('label', 'pick');
      const cb = el('input');
      cb.type = 'checkbox';
      cb.value = cid;
      const av = el('span', 'avatar sm');
      setAvatar(av, S.contacts[cid]);
      const nm = el('span', 'pick-name', nameOf(S.contacts[cid]));
      nm.dir = 'auto';
      lab.append(cb, av, nm, el('span', 'pick-box'));
      li.appendChild(lab);
      ul.appendChild(li);
    }
    $('#fw-send').disabled = true;
    $('#fw-send').textContent = tx('Send');
    openModal('m-forward');
  }
  function forwardTo(ids) {
    const src = fwMsg;
    if (!src) return;
    for (const cid of ids) {
      const c = S.contacts[cid];
      if (!c) continue;
      const m = { id: msgId(), me: true, text: src.text || '', ts: Date.now(), st: isHidden(cid) ? 'error' : 'pending', fw: true };
      stampTtl(cid, m);
      if (src.media) m.media = Object.assign({}, src.media);
      const list = msgsOf(cid);
      list.push(m);
      trim(list);
      saveMsgs(cid);
      c.last = { text: mediaLabel(m).slice(0, 140), me: true, ts: m.ts };
      c.updated = Date.now();
      if (S.active === cid) appendMessage(m, true);
      if (m.st !== 'error') dispatch(cid, m);
    }
    saveContacts();
    renderList();
    toast(ids.length > 1 ? tx('Sent to {n} chats', { n: ids.length }) : tx('Forwarded'), { icon: 'check' });
  }

  let findHl = null;
  function openFind() {
    if (!S.active) return;
    S.find = { q: '', hits: [], i: -1 };
    $('#find-bar').hidden = false;
    $('#find-q').value = '';
    $('#find-n').textContent = '';
    $('#find-q').focus({ preventScroll: true });
  }
  function closeFind() {
    if (!S.find) return;
    S.find = null;
    $('#find-bar').hidden = true;
    if (window.CSS && CSS.highlights) CSS.highlights.delete('hams-find');
    $$('.msg.find-cur', box).forEach((r) => r.classList.remove('find-cur'));
  }
  function runFind(keepIndex) {
    const f = S.find;
    if (!f || !S.active) return;
    const q = $('#find-q').value.trim().toLowerCase();
    f.q = q;
    const prev = f.hits[f.i];
    f.hits = q ? msgsOf(S.active).filter((m) => ((m.text || '') + ' ' + ((m.media && m.media.name) || '')).toLowerCase().includes(q)).map((m) => m.id) : [];
    f.i = keepIndex && prev && f.hits.includes(prev) ? f.hits.indexOf(prev) : f.hits.length - 1;
    paintFind(true);
  }
  function stepFind(dir) {
    const f = S.find;
    if (!f || !f.hits.length) return;
    f.i = (f.i + dir + f.hits.length) % f.hits.length;
    paintFind(true);
  }
  function paintFind(scroll) {
    const f = S.find;
    if (!f) return;
    $('#find-n').textContent = !f.q ? '' : f.hits.length ? `${f.i + 1}/${f.hits.length}` : tx('No results');
    $('#find-up').disabled = $('#find-down').disabled = f.hits.length < 2;
    $$('.msg.find-cur', box).forEach((r) => r.classList.remove('find-cur'));
    if (window.CSS && CSS.highlights && window.Highlight) {
      const ranges = [];
      if (f.q) {
        for (const p of $$('.msg .text', box)) {
          const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
          let node;
          while ((node = walker.nextNode())) {
            const low = node.data.toLowerCase();
            let at = low.indexOf(f.q);
            while (at >= 0) {
              const r = new Range();
              r.setStart(node, at);
              r.setEnd(node, Math.min(node.data.length, at + f.q.length));
              ranges.push(r);
              at = low.indexOf(f.q, at + f.q.length);
            }
          }
        }
      }
      findHl = new Highlight(...ranges);
      CSS.highlights.set('hams-find', findHl);
    }
    const id = f.hits[f.i];
    if (!id) return;
    ensureShown(id);
    const row = box.querySelector(`.msg[data-id="${CSS.escape(id)}"]`);
    if (!row) return;
    row.classList.add('find-cur');
    if (scroll) row.scrollIntoView({ block: 'center', behavior: reduceMotion() || mqMobile.matches ? 'auto' : 'smooth' });
  }

  let emojiMode = 'insert';
  let emojiMsg = null;
  let emojiTab = '';
  const emojiRecent = () => (store.get('emojiRecent', []) || []).filter(isEmoji).slice(0, 32);
  function emojiGroups() {
    const rec = emojiRecent();
    const groups = (window.HamsEmoji || []).slice();
    if (rec.length) groups.unshift({ id: 'recent', label: tx('Recent'), icon: '🕘', list: rec });
    return groups;
  }
  function renderEmojiTabs() {
    const tabs = $('#emoji-tabs');
    tabs.textContent = '';
    const groups = emojiGroups();
    if (!groups.some((g) => g.id === emojiTab)) emojiTab = groups.length ? groups[0].id : '';
    for (const g of groups) {
      const b = el('button', 'emoji-tab' + (g.id === emojiTab ? ' on' : ''), g.icon);
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(g.id === emojiTab));
      b.setAttribute('aria-label', tx(g.label));
      b.title = tx(g.label);
      b.addEventListener('click', () => { emojiTab = g.id; renderEmojiTabs(); renderEmojiGrid(); });
      tabs.appendChild(b);
    }
  }
  function renderEmojiGrid() {
    const grid = $('#emoji-grid');
    grid.textContent = '';
    const g = emojiGroups().find((x) => x.id === emojiTab);
    if (!g) return;
    const frag = document.createDocumentFragment();
    for (const e of g.list) {
      const b = el('button', 'emoji', e);
      b.type = 'button';
      b.dataset.emoji = e;
      frag.appendChild(b);
    }
    grid.appendChild(frag);
    grid.scrollTop = 0;
  }
  function openEmoji(mode, msg) {
    if (!S.active) return;
    emojiMode = mode || 'insert';
    emojiMsg = msg || null;
    $('#emoji-title').textContent = emojiMode === 'react' ? tx('Pick a reaction') : '';
    renderEmojiTabs();
    renderEmojiGrid();
    $('#emoji-panel').hidden = false;
    $('#btn-emoji').classList.add('on');
  }
  function closeEmoji() {
    if ($('#emoji-panel').hidden) return;
    $('#emoji-panel').hidden = true;
    $('#btn-emoji').classList.remove('on');
    emojiMsg = null;
  }
  function useEmoji(e) {
    const rec = [e, ...emojiRecent().filter((x) => x !== e)].slice(0, 32);
    store.set('emojiRecent', rec);
    if (emojiMode === 'react' && emojiMsg) {
      const msg = emojiMsg;
      closeEmoji();
      react(msg, e);
      return;
    }
    const a = input.selectionStart ?? input.value.length;
    const b = input.selectionEnd ?? input.value.length;
    input.setRangeText(e, a, b, 'end');
    input.dispatchEvent(new Event('input', { bubbles: true }));
    if (!isTouch) input.focus({ preventScroll: true });
  }
  $('#emoji-grid').addEventListener('click', (e) => {
    const b = e.target.closest('[data-emoji]');
    if (b) useEmoji(b.dataset.emoji);
  });
  $('#btn-emoji').addEventListener('click', () => { if ($('#emoji-panel').hidden || emojiMode !== 'insert') openEmoji('insert'); else closeEmoji(); });
  $('#btn-emoji').addEventListener('pointerdown', (e) => { if (document.activeElement === input) e.preventDefault(); });
  $('#emoji-panel').addEventListener('pointerdown', (e) => { if (document.activeElement === input && e.target.closest('button')) e.preventDefault(); });
  $('#reply-x').addEventListener('pointerdown', (e) => { if (document.activeElement === input) e.preventDefault(); });

  function jumpTo(mid) {
    ensureShown(mid);
    const row = box.querySelector(`.msg[data-id="${CSS.escape(mid)}"]`);
    if (!row) { toast(tx('Original message not found'), { icon: 'alert' }); return; }
    row.scrollIntoView({ block: 'center', behavior: reduceMotion() || mqMobile.matches ? 'auto' : 'smooth' });
    row.classList.remove('flash');
    void row.offsetWidth;
    row.classList.add('flash');
    row.addEventListener('animationend', () => row.classList.remove('flash'), { once: true });
  }

  function deleteMsg(m, cid) {
    const id = cid || S.active;
    const list = msgsOf(id);
    const i = list.indexOf(m);
    if (i < 0) return;
    list.splice(i, 1);
    saveMsgs(id);
    const c = S.contacts[id];
    const last = list[list.length - 1];
    if (c) {
      c.last = last ? { text: mediaLabel(last).slice(0, 140), me: last.me, ts: last.ts } : null;
      if (!m.me && !m.seen && c.unread) c.unread--;
      saveContacts();
      updateTitle();
    }
    if (S.reply && S.reply.id === m.id) cancelReply();
    if (playing && playing.id === m.id) stopVoice();
    const up = uploads.get(m.id);
    if (up) {
      if (up.xhr) up.xhr.abort();
      if (up.preview) setTimeout(() => URL.revokeObjectURL(up.preview), 1000);
      uploads.delete(m.id);
    }
    if (S.active !== id) { renderList(); return; }
    const row = box.querySelector(`.msg[data-id="${CSS.escape(m.id)}"]`);
    const rerender = () => { if (S.active === id) renderMessages(null, true); };
    if (row) {
      row.classList.add('leave');
      setTimeout(rerender, 280);
    } else rerender();
    renderList();
  }

  function deleteWithUndo(m) {
    const cid = S.active;
    const list = msgsOf(cid);
    const at = list.indexOf(m);
    if (at < 0) return;
    deleteMsg(m, cid);
    toast(tx('Message deleted'), {
      icon: 'trash',
      ms: 10000,
      close: true,
      action: { label: tx('Undo'), onClick: () => restoreMsg(cid, m, at) },
    });
  }
  function restoreMsg(cid, m, at) {
    if (!S.contacts[cid]) return;
    const list = msgsOf(cid);
    if (list.some((x) => x.id === m.id)) return;
    if (m.st === 'uploading') m.st = 'failed';
    let i = Math.min(at, list.length);
    while (i > 0 && list[i - 1].ts > m.ts) i--;
    while (i < list.length && list[i].ts < m.ts) i++;
    list.splice(i, 0, m);
    saveMsgs(cid);
    const c = S.contacts[cid];
    const last = list[list.length - 1];
    c.last = { text: mediaLabel(last).slice(0, 140), me: last.me, ts: last.ts };
    saveContacts();
    if (S.active === cid) {
      renderMessages(null, true);
      const row = box.querySelector(`.msg[data-id="${CSS.escape(m.id)}"]`);
      if (row) row.classList.add('del-in');
    }
    renderList();
  }

  function tombstone(m, cid) {
    const list = msgsOf(cid);
    const i = list.indexOf(m);
    if (i < 0) return null;
    const t = { id: m.id, me: !!m.me, ts: m.ts, text: '', del: 1, st: m.st, seen: true, rr: true };
    if (!m.me) unnotify(cid, m.id);
    if (m.exp) { t.exp = m.exp; t.ttl = m.ttl; }
    list[i] = t;
    saveMsgs(cid);
    const c = S.contacts[cid];
    if (c) {
      if (!m.me && !m.seen && c.unread) c.unread--;
      if (c.pin === m.id) c.pin = '';
      const last = list[list.length - 1];
      c.last = last ? { text: mediaLabel(last).slice(0, 140), me: last.me, ts: last.ts } : null;
      saveContacts();
      updateTitle();
    }
    if (S.reply && S.reply.id === m.id) cancelReply();
    if (playing && playing.id === m.id) stopVoice();
    const up = uploads.get(m.id);
    if (up) {
      if (up.xhr) up.xhr.abort();
      if (up.preview) setTimeout(() => URL.revokeObjectURL(up.preview), 1000);
      uploads.delete(m.id);
    }
    if (S.active === cid) {
      refreshRow(t);
      const row = box.querySelector(`.msg[data-id="${CSS.escape(t.id)}"]`);
      if (row) row.classList.add('del-in');
      renderPin();
    }
    renderList();
    return t;
  }

  const unsendQ = store.get('unsend', {}) || {};
  const saveUnsendQ = () => store.set('unsend', unsendQ);

  const UNSEND_WINDOW = 10 * 60 * 1000;
  const canUnsend = (m) => !!(m && m.me && !m.sys && !m.del && !isBlocked(S.active) && (m.st !== 'read' || Date.now() - m.ts <= UNSEND_WINDOW));

  function unsendMsg(m) {
    const cid = S.active;
    if (!cid || !canUnsend(m)) return;
    const delivered = m.st === 'delivered' || m.st === 'sent' || m.st === 'read';
    if (!delivered) { deleteMsg(m, cid); toast(tx('Unsent for everyone'), { icon: 'check' }); return; }
    tombstone(m, cid);
    const copy = Object.assign({}, m);
    delete copy.rxp;
    (unsendQ[cid] = unsendQ[cid] || []).push({ id: m.id, m: copy, at: Date.now() });
    saveUnsendQ();
    flushUnsend(cid);
    toast(tx('Unsent for everyone'), { icon: 'check' });
  }

  function flushUnsend(cid) {
    const q = unsendQ[cid];
    if (!q || !q.length) return;
    for (const item of q) {
      if (!item.at) item.at = Date.now();
      post(cid, { t: 'unsend', id: item.id, at: item.at });
    }
    saveUnsendQ();
  }

  function onUnsend(cid, d, from) {
    if (typeof d.id !== 'string') return;
    const back = (f) => (from ? post(from, Object.assign(f, { g: cid })) : post(cid, f));
    const m = findMsg(cid, d.id);
    if (!m) { back({ t: 'unsent', id: d.id }); return; }
    if (m.me || (from && m.from !== from)) return;
    if (m.del) { back({ t: 'unsent', id: d.id }); return; }
    const now = Date.now();
    const at = Number.isFinite(d.at) && d.at >= m.ts - 60000 && d.at <= now + 60000 ? d.at : now;
    if (m.seen && at - m.ts > UNSEND_WINDOW + 60000) { back({ t: 'unsend-no', id: d.id }); return; }
    if (voOpen && voOpen.m === m) closeVO();
    if (m.media && m.media.vo && Array.isArray(m.media.parts)) deleteBlobs(m.media.parts);
    tombstone(m, cid);
    back({ t: 'unsent', id: d.id });
  }

  function onUnsendReply(cid, d) {
    const q = unsendQ[cid];
    if (!q || typeof d.id !== 'string') return;
    const i = q.findIndex((x) => x.id === d.id);
    if (i < 0) return;
    const [item] = q.splice(i, 1);
    if (!q.length) delete unsendQ[cid];
    saveUnsendQ();
    if (d.t !== 'unsend-no' || !item.m) return;
    const list = msgsOf(cid);
    const j = list.findIndex((x) => x.id === item.id);
    if (j >= 0 && !list[j].del) return;
    item.m.st = 'read';
    if (j >= 0) list[j] = item.m;
    else {
      const at = list.findIndex((x) => x.ts > item.m.ts);
      if (at < 0) list.push(item.m); else list.splice(at, 0, item.m);
    }
    saveMsgs(cid);
    if (S.active === cid) renderMessages(null, true);
    toast(tx('Couldn’t unsend: more than 10 minutes after it was seen'), { icon: 'alert', ms: 3500 });
  }

  const ctx = $('#ctx');
  const ctxCard = $('#ctx-card');
  let ctxMsg = null;
  let heldRow = null;

  let ctxHold = false;
  function openCtx(m, row, byTouch) {
    if (!S.active || !m || m.sys) return;
    closeCtx(true);
    ctxHold = !!byTouch;
    holdUntil = 0;
    ctxScroll = scroller.scrollTop;
    ctxMsg = m;
    heldRow = row;
    const rr = $('#ctx-reacts');
    rr.textContent = '';
    REACTS.forEach((e, k) => {
      const b = el('button', 'react' + (m.rx && m.rx.me === e ? ' on' : ''), e);
      b.type = 'button';
      b.style.setProperty('--k', k);
      b.setAttribute('aria-label', tx('React {emoji}', { emoji: e }));
      b.addEventListener('click', () => { const msg = ctxMsg; closeCtx(); if (msg) react(msg, e); });
      rr.appendChild(b);
    });
    const plusB = el('button', 'react more');
    plusB.type = 'button';
    plusB.style.setProperty('--k', REACTS.length);
    plusB.setAttribute('aria-label', tx('More reactions'));
    plusB.innerHTML = svg('plus');
    plusB.addEventListener('click', () => { const msg = ctxMsg; closeCtx(); if (msg) openEmoji('react', msg); });
    rr.appendChild(plusB);
    $$('[data-act]', ctxCard).forEach((b) => { b.hidden = false; });
    $('[data-act="copy"]', ctxCard).hidden = !m.text;
    const isVo = !!(m.media && m.media.vo);
    const ready = !isVo && (!m.media || m.media.v || m.media.url);
    $('[data-act="edit"]', ctxCard).hidden = isVo || !(m.me && (m.text || m.media) && m.st !== 'uploading' && m.st !== 'failed' && !isBlocked(S.active));
    $('[data-act="star"]', ctxCard).hidden = isVo;
    $('[data-act="forward"]', ctxCard).hidden = !(ready && m.st !== 'uploading' && m.st !== 'failed');
    const pinned = (S.contacts[S.active] || {}).pin === m.id;
    $('#ctx-pin-label').textContent = pinned ? tx('Unpin') : tx('Pin');
    $('[data-act="pin"]', ctxCard).hidden = isGroupId(S.active);
    $('#ctx-star-label').textContent = m.star ? tx('Unstar') : tx('Star');
    $('[data-act="unsend"]', ctxCard).hidden = !canUnsend(m);
    rr.hidden = !!m.del;
    if (m.del) $$('[data-act]', ctxCard).forEach((b) => { b.hidden = b.dataset.act !== 'delete'; });
    ctx.hidden = false;
    row.classList.add('held');

    const bubble = $('.bubble', row).getBoundingClientRect();
    const cw = ctxCard.offsetWidth;
    const ch = ctxCard.offsetHeight;
    const vw = document.documentElement.clientWidth;
    const vh = $('#app').clientHeight;
    let top = bubble.bottom + 8;
    let originY = 'top';
    if (top + ch > vh - 12) { top = bubble.top - ch - 8; originY = 'bottom'; }
    if (top < 12) { top = Math.min(vh - ch - 12, Math.max(12, bubble.top)); originY = 'center'; }
    const onRight = bubble.left + bubble.width / 2 > vw / 2;
    let left = onRight ? bubble.right - cw : bubble.left;
    left = Math.max(12, Math.min(vw - cw - 12, left));
    ctxCard.style.top = top + 'px';
    ctxCard.style.left = left + 'px';
    ctxCard.style.transformOrigin = `${onRight ? 'right' : 'left'} ${originY}`;
    void ctx.offsetWidth;
    ctx.classList.add('open');
    if (isTouch && navigator.vibrate) { try { navigator.vibrate(8); } catch (_) {} }
    if (!isTouch) { const f = $('.react', ctxCard); if (f) f.focus({ preventScroll: true }); }
  }

  function closeCtx(instant) {
    if (ctx.hidden) return;
    ctx.classList.remove('open');
    if (heldRow) heldRow.classList.remove('held');
    heldRow = null;
    ctxMsg = null;
    if (instant) ctx.hidden = true;
    else setTimeout(() => { if (!ctx.classList.contains('open')) ctx.hidden = true; }, 260);
  }

  let holdUntil = 0;
  const releaseHold = () => { if (ctxHold && !holdUntil) holdUntil = Date.now() + 350; };
  window.addEventListener('touchend', releaseHold, true);
  window.addEventListener('pointerup', releaseHold, true);
  window.addEventListener('pointercancel', releaseHold, true);
  ctx.addEventListener('click', async (e) => {
    if (ctxHold) {
      const fromLift = !holdUntil || Date.now() <= holdUntil;
      ctxHold = false;
      holdUntil = 0;
      if (fromLift) { e.preventDefault(); e.stopPropagation(); return; }
    }
    if (e.target.closest('[data-ctx-close]')) { closeCtx(); return; }
    const act = e.target.closest('[data-act]');
    if (!act || !ctxMsg) return;
    const m = ctxMsg;
    closeCtx();
    if (act.dataset.act === 'reply') startReply(m);
    else if (act.dataset.act === 'copy') copyText(m.text, tx('Copied'));
    else if (act.dataset.act === 'edit') startEdit(m);
    else if (act.dataset.act === 'forward') openForward(m);
    else if (act.dataset.act === 'pin') setPin(S.active, (S.contacts[S.active] || {}).pin === m.id ? '' : m.id);
    else if (act.dataset.act === 'star') toggleStar(m);
    else if (act.dataset.act === 'unsend') {
      if (!canUnsend(m)) { toast(tx('Seen messages can only be unsent within 10 minutes'), { icon: 'alert', ms: 3500 }); return; }
      const ok = await confirmBox(tx('Unsend for everyone?'), m.st === 'read' ? tx('They’ve seen it, but it will be removed from their chat too.') : '', tx('Unsend'));
      if (ok) unsendMsg(m);
    }
    else if (act.dataset.act === 'delete') deleteWithUndo(m);
  });
  let ctxScroll = 0;

  const msgOfRow = (row) => (row && S.active ? findMsg(S.active, row.dataset.id) : null);

  let suppressClick = false;
  box.addEventListener('click', (e) => {
    if (suppressClick) {
      suppressClick = false;
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    const q = e.target.closest('.quote');
    if (q) { jumpTo(q.dataset.ref); return; }
    const retry = e.target.closest('[data-retry]');
    if (retry) { const m = msgOfRow(retry.closest('.msg')); if (m) retrySend(m); return; }
    const recall = e.target.closest('[data-recall]');
    if (recall) { startCall(recall.dataset.recall === 'video'); return; }
    const vp = e.target.closest('[data-voice-play]');
    if (vp) { const m = msgOfRow(vp.closest('.msg')); if (m) toggleVoice(m); return; }
    if (e.target.closest('[data-voice-speed]')) { cycleSpeed(); return; }
    const vw = e.target.closest('[data-voice-seek]');
    if (vw) {
      const m = msgOfRow(vw.closest('.msg'));
      if (m) { if (!playing || playing.id !== m.id) toggleVoice(m); else seekVoice(m, vw, e.clientX); }
      return;
    }
    const upBtn = e.target.closest('[data-up]');
    if (upBtn) {
      const m = msgOfRow(upBtn.closest('.msg'));
      if (!m) return;
      if (upBtn.dataset.up === 'cancel') deleteMsg(m);
      else retryUpload(m);
      return;
    }
    const voEl = e.target.closest('.media.vo[data-vo]');
    if (voEl) { const m = msgOfRow(voEl.closest('.msg')); if (m) openVO(m); return; }
    const view = e.target.closest('.media[data-view]');
    if (view) {
      const m = msgOfRow(view.closest('.msg'));
      if (m) openViewer(m);
      return;
    }
    const tool = e.target.closest('[data-tool]');
    if (!tool) return;
    const row = tool.closest('.msg');
    const m = msgOfRow(row);
    if (!m) return;
    if (tool.dataset.tool === 'reply') startReply(m);
    else openCtx(m, row);
  });

  let gesture = null;
  let pressedRow = null;
  function unpress() {
    if (pressedRow) pressedRow.classList.remove('pressing');
    pressedRow = null;
  }
  box.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    if (mqMobile.matches && (I18N.rtl ? e.clientX > document.documentElement.clientWidth - 24 : e.clientX < 24)) return;
    const row = e.target.closest('.msg');
    if (!row || e.target.closest('[data-tool]')) return;
    suppressClick = false;
    unpress();
    const g = { row, x: e.clientX, y: e.clientY, dx: 0, swiping: false, id: e.pointerId };
    g.pressTimer = setTimeout(() => { if (gesture === g && !g.swiping) { pressedRow = row; row.classList.add('pressing'); } }, 180);
    g.timer = setTimeout(() => {
      const m = msgOfRow(row);
      gesture = null;
      unpress();
      if (!m) return;
      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 800);
      openCtx(m, row, true);
    }, 430);
    gesture = g;
  });
  box.addEventListener('pointermove', (e) => {
    const g = gesture;
    if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (!g.swiping) {
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) { clearTimeout(g.timer); clearTimeout(g.pressTimer); unpress(); }
      if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        g.swiping = true;
        g.row.classList.add('swiping');
      } else if (Math.abs(dy) > 10) { gesture = null; return; }
    }
    if (g.swiping) {
      const d = Math.sign(dx) * Math.min(84, Math.abs(dx) * 0.7);
      g.dx = d;
      g.row.style.transform = `translateX(${d}px)`;
      g.row.style.setProperty('--sw', Math.min(1, Math.abs(d) / 56).toFixed(2));
      if (!g.armed && Math.abs(d) >= 56) {
        g.armed = true;
        if (navigator.vibrate) { try { navigator.vibrate(6); } catch (_) {} }
      }
    }
  });
  function endGesture() {
    unpress();
    const g = gesture;
    gesture = null;
    if (!g) return;
    clearTimeout(g.timer);
    clearTimeout(g.pressTimer);
    if (!g.swiping) return;
    const row = g.row;
    row.classList.remove('swiping');
    row.style.transform = '';
    row.style.removeProperty('--sw');
    if (Math.abs(g.dx) >= 56) {
      const m = msgOfRow(row);
      if (m) startReply(m);
    }
  }
  box.addEventListener('pointerup', endGesture);
  box.addEventListener('pointercancel', endGesture);
  window.addEventListener('pointerup', unpress);
  window.addEventListener('pointercancel', unpress);
  scroller.addEventListener('scroll', unpress, { passive: true });

  (() => {
    const chatEl = $('#chat');
    const side = $('.sidebar');
    let g = null;
    chatEl.addEventListener('touchstart', (e) => {
      if (!mqMobile.matches || !S.active || e.touches.length !== 1 || openM || !$('#profile').hidden) return;
      const t = e.touches[0];
      const vw = document.documentElement.clientWidth;
      if (I18N.rtl ? t.clientX < vw - 24 : t.clientX > 24) return;
      g = { x: t.clientX, y: t.clientY, dx: 0, vw, t: performance.now(), on: false };
    }, { passive: true });
    chatEl.addEventListener('touchmove', (e) => {
      if (!g) return;
      const t = e.touches[0];
      const dir = I18N.rtl ? -1 : 1;
      const mx = (t.clientX - g.x) * dir;
      const my = t.clientY - g.y;
      if (!g.on) {
        if (Math.abs(mx) < 6 && Math.abs(my) < 6) return;
        if (Math.abs(my) > Math.abs(mx) || mx < 0) { g = null; return; }
        g.on = true;
        chatEl.classList.add('dragging');
        side.classList.add('dragging');
      }
      g.dx = Math.max(0, mx);
      const p = g.dx / g.vw;
      chatEl.style.transform = `translate3d(${g.dx * dir}px, 0, 0)`;
      side.style.transform = `translate3d(${(-30 * dir * (1 - p)).toFixed(2)}%, 0, 0)`;
      side.style.opacity = String(0.3 + 0.7 * p);
    }, { passive: true });
    const end = () => {
      const cur = g;
      g = null;
      if (!cur || !cur.on) return;
      chatEl.classList.remove('dragging');
      side.classList.remove('dragging');
      const v = cur.dx / Math.max(1, performance.now() - cur.t);
      chatEl.style.transform = '';
      side.style.transform = '';
      side.style.opacity = '';
      if (cur.dx > cur.vw * 0.3 || (v > 0.45 && cur.dx > 40)) closeChat();
    };
    chatEl.addEventListener('touchend', end);
    chatEl.addEventListener('touchcancel', end);
  })();

  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    const handle = e.target.closest('.grabber, .sheet-head');
    if (!handle || e.target.closest('button, input, textarea, a')) return;
    const sheet = handle.closest('.sheet');
    const modal = sheet && sheet.closest('.modal');
    if (!modal || !modal.classList.contains('open')) return;
    const y0 = e.clientY;
    const t0 = performance.now();
    let dy = 0;
    sheet.classList.add('dragging');
    const move = (ev) => {
      dy = Math.max(0, ev.clientY - y0);
      sheet.style.transform = `translate3d(0, ${dy}px, 0)`;
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      sheet.classList.remove('dragging');
      sheet.style.transform = '';
      const v = dy / Math.max(1, performance.now() - t0);
      if (dy > 110 || (dy > 30 && v > 0.55)) closeModal();
    };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  });

  input.addEventListener('input', () => { autosize(); updateSend(); typingPing(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229 && !isTouch) {
      e.preventDefault();
      submit();
    }
  });
  $('#composer').addEventListener('submit', (e) => { e.preventDefault(); submit(); });
  $('#send').addEventListener('pointerdown', (e) => { if (document.activeElement === input) e.preventDefault(); });
  $('#send').addEventListener('animationend', (e) => e.currentTarget.classList.remove('fly'));

  const PHOTO_RE = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/;
  function hashStr(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return (h >>> 0).toString(36);
  }

  async function loadBitmap(file) {
    if ('createImageBitmap' in window) {
      try { return await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (_) {}
    }
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { resolve(img); setTimeout(() => URL.revokeObjectURL(url), 0); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('decode')); };
      img.src = url;
    });
  }
  const sizeOf = (b) => ({ w: b.width || b.naturalWidth || 0, h: b.height || b.naturalHeight || 0 });

  async function makeAvatar(file) {
    const bmp = await loadBitmap(file);
    const { w, h } = sizeOf(bmp);
    const side = Math.min(w, h);
    const cv = document.createElement('canvas');
    cv.width = cv.height = 256;
    const g = cv.getContext('2d');
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, 256, 256);
    g.imageSmoothingQuality = 'high';
    g.drawImage(bmp, (w - side) / 2, (h - side) / 2, side, side, 0, 0, 256, 256);
    if (bmp.close) bmp.close();
    return cv.toDataURL('image/jpeg', 0.85);
  }

  async function prepareImage(file) {
    const bmp = await loadBitmap(file);
    const { w, h } = sizeOf(bmp);
    const th = makeThumb(bmp, w, h);
    if (file.type === 'image/gif') { if (bmp.close) bmp.close(); return { blob: file, w, h, th }; }
    const k = Math.min(1, 2048 / Math.max(w, h));
    const W = Math.max(1, Math.round(w * k));
    const H = Math.max(1, Math.round(h * k));
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const g = cv.getContext('2d');
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, W, H);
    g.imageSmoothingQuality = 'high';
    g.drawImage(bmp, 0, 0, W, H);
    if (bmp.close) bmp.close();
    const blob = await new Promise((r) => cv.toBlob(r, 'image/jpeg', 0.86));
    return { blob: blob || file, w: W, h: H, th };
  }

  function probeVideo(file) {
    return new Promise((resolve) => {
      const v = document.createElement('video');
      const url = URL.createObjectURL(file);
      let info = { w: 0, h: 0, dur: 0 };
      let finished = false;
      const done = () => {
        if (finished) return;
        finished = true;
        clearTimeout(t);
        URL.revokeObjectURL(url);
        resolve(info);
      };
      const t = setTimeout(done, 6000);
      v.preload = 'auto';
      v.muted = true;
      v.playsInline = true;
      v.onloadedmetadata = () => {
        info = { w: v.videoWidth, h: v.videoHeight, dur: Number.isFinite(v.duration) ? v.duration : 0 };
        try { v.currentTime = Math.min(0.5, (info.dur || 1) / 3); } catch (_) { done(); }
      };
      v.onseeked = () => {
        try { info.th = makeThumb(v, info.w, info.h, 72, 0.6); } catch (_) {}
        done();
      };
      v.onerror = done;
      v.src = url;
    });
  }

  function probeAudio(file) {
    return new Promise((resolve) => {
      const a = document.createElement('audio');
      const url = URL.createObjectURL(file);
      const done = (dur) => { clearTimeout(t); URL.revokeObjectURL(url); resolve({ dur }); };
      const t = setTimeout(() => done(0), 4000);
      a.preload = 'metadata';
      a.onloadedmetadata = () => done(Number.isFinite(a.duration) ? a.duration : 0);
      a.onerror = () => done(0);
      a.src = url;
    });
  }

  const fmtDur = (sec) => {
    const s = Math.max(0, Math.round(sec || 0));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  };
  const fmtSize = (b) => (b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB');

  const uploads = new Map();
  const MAX_FILE = 50 * 1024 * 1024;
  const cloudReady = () => !!(CFG.cloud.uploadPreset && (CFG.cloud.cloudName || CFG.cloud.uploadUrl));
  const cloudUrl = (type) => CFG.cloud.uploadUrl ||
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(CFG.cloud.cloudName)}/${type}/upload`;
  const storageReady = () => !!CFG.files.upload;
  const uploadsReady = () => storageReady() || cloudReady();
  const hostOf = (u) => { try { return new URL(u).host.toLowerCase(); } catch (_) { return ''; } };

  const KINDS = ['image', 'video', 'audio', 'file'];
  const SAFE_INLINE = /^(image\/(jpeg|png|gif|webp|avif)|video\/(mp4|webm|quicktime|ogg)|audio\/(webm|ogg|mp4|mpeg|aac|wav|x-wav|x-m4a|mp3))(;[\w=. -]*)?$/i;
  const okUrl = (u) => {
    if (typeof u !== 'string' || u.length > 600 || /[\s"'<>\\]/.test(u) || !/^https:\/\//.test(u)) return false;
    const h = hostOf(u);
    if (!h) return false;
    if (CFG.files.host && /^[a-z0-9]+\.public\.blob\.vercel-storage\.com$/.test(h)) return true;
    return [...CFG.mediaHosts, CFG.files.host].filter(Boolean).some((x) => hostOf(x) === h);
  };
  const viaProxy = (u) => (CFG.files.host && hostOf(u) === hostOf(CFG.files.host) ? '/b' + new URL(u).pathname : '');
  const num = (v, max) => (Number.isFinite(v) && v > 0 && v <= max ? Math.round(v) : 0);
  const cleanFileName = (s) => String(s || '').replace(CTRL, '').replace(/[\\/:*?"<>|]+/g, '_').replace(/\s+/g, ' ').trim().slice(0, 120);

  function cleanMedia(x) {
    if (!x || typeof x !== 'object') return null;
    const kind = KINDS.includes(x.kind) ? x.kind : null;
    if (!kind) return null;
    const base = { kind, w: num(x.w, 20000), h: num(x.h, 20000), dur: num(x.dur, 36000) };
    if (x.v === 2) {
      if (!Array.isArray(x.parts) || !x.parts.length || x.parts.length > 16 || !x.parts.every(okUrl)) return null;
      if (typeof x.key !== 'string' || !/^[A-Za-z0-9+/]{43}=$/.test(x.key)) return null;
      if (typeof x.iv !== 'string' || !/^[A-Za-z0-9+/]{11}=$/.test(x.iv)) return null;
      const md = Object.assign(base, { v: 2, parts: x.parts.slice(), key: x.key, iv: x.iv, size: num(x.size, 2 * MAX_FILE) });
      md.mime = typeof x.mime === 'string' && /^[\w.+-]+\/[\w.+-]+(;[\w=. -]*)?$/.test(x.mime) ? x.mime.slice(0, 80) : 'application/octet-stream';
      const name = cleanFileName(x.name);
      if (name) md.name = name;
      if (typeof x.th === 'string' && x.th.length <= 6000 && /^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/]+=*$/.test(x.th)) md.th = x.th;
      if (typeof x.pk === 'string' && /^[0-9]{8,96}$/.test(x.pk)) md.pk = x.pk;
      if (x.vo === 1 && (kind === 'image' || kind === 'video')) { md.vo = 1; delete md.th; }
      if (kind !== 'file' && !SAFE_INLINE.test(md.mime)) md.kind = 'file';
      return md;
    }
    if (kind !== 'image' && kind !== 'video') return null;
    if (!okUrl(x.url)) return null;
    return Object.assign(base, { url: x.url });
  }

  const extOf = (name) => {
    const m = /\.([a-z0-9]{1,6})$/i.exec(name || '');
    return m ? m[1].toUpperCase() : '';
  };

  function mediaLabel(m) {
    if (m.sys === 'call') return (m.call && m.call.v ? '📹 ' : '📞 ') + callLabel(m);
    if (m.sys === 'dm') return dmLabel(m);
    if (m.sys === 'req') return noteLabel(m);
    if (m.sys === 'grp') return groupLabel(m);
    if (m.del) return m.me ? tx('You unsent a message') : tx('Message deleted');
    if (!m.media) return m.text;
    const md = m.media;
    const label = md.kind === 'video' ? tx('🎥 Video')
      : md.kind === 'image' ? tx('📷 Photo')
        : md.kind === 'audio' ? tx('🎤 Voice message') + (md.dur ? ' ' + fmtDur(md.dur) : '')
          : '📄 ' + (md.name || tx('File'));
    return m.text ? `${label} · ${m.text}` : label;
  }

  function cdn(url, t) {
    const i = url.indexOf('/upload/');
    if (i < 0 || !url.startsWith('https://res.cloudinary.com/')) return url;
    return url.slice(0, i + 8) + t + '/' + url.slice(i + 8);
  }
  function thumbUrl(md) {
    if (md.kind === 'image') return cdn(md.url, 'c_limit,w_900,q_auto,f_auto');
    if (!md.url.startsWith('https://res.cloudinary.com/')) return '';
    return cdn(md.url, 'so_0,c_limit,w_900,q_auto').replace(/\.[a-z0-9]+$/i, '.jpg');
  }

  const plain = new Map();
  const PLAIN_MAX = 40;
  async function fetchParts(md) {
    const n = md.parts.length;
    const chunks = [];
    for (let i = 0; i < n; i++) {
      const opts = { referrerPolicy: 'no-referrer', credentials: 'omit', cache: 'no-store' };
      const proxied = viaProxy(md.parts[i]);
      let res = null;
      if (proxied) { try { res = await fetch(proxied, opts); } catch (_) { res = null; } }
      if (!res || !res.ok) res = await fetch(md.parts[i], opts);
      if (!res.ok) throw new Error('fetch ' + res.status);
      chunks.push(await E.decryptPart(md.key, md.iv, i, n, new Uint8Array(await res.arrayBuffer())));
    }
    return chunks;
  }

  function mediaUrl(md) {
    if (!md) return Promise.reject(new Error('none'));
    if (!md.v) return Promise.resolve(md.kind === 'image' ? cdn(md.url, 'q_auto,f_auto') : md.url);
    const k = md.parts[0];
    if (plain.has(k)) {
      const hit = plain.get(k);
      plain.delete(k);
      plain.set(k, hit);
      return hit;
    }
    const p = (async () => {
      const chunks = await fetchParts(md);
      const type = md.kind === 'file' || !SAFE_INLINE.test(md.mime) ? 'application/octet-stream' : md.mime;
      return URL.createObjectURL(new Blob(chunks, { type }));
    })();
    p.catch(() => { if (plain.get(k) === p) plain.delete(k); });
    plain.set(k, p);
    while (plain.size > PLAIN_MAX) {
      const [old, op] = plain.entries().next().value;
      plain.delete(old);
      op.then((u) => setTimeout(() => URL.revokeObjectURL(u), 60000)).catch(() => {});
    }
    return p;
  }
  function primeMedia(md, url) {
    if (md && md.v && url) plain.set(md.parts[0], Promise.resolve(url));
  }

  const lazyIO = 'IntersectionObserver' in window ? new IntersectionObserver((ents) => {
    for (const ent of ents) {
      if (!ent.isIntersecting) continue;
      lazyIO.unobserve(ent.target);
      const fn = ent.target._load;
      ent.target._load = null;
      if (fn) fn();
    }
  }, { rootMargin: '600px 0px' }) : null;
  function whenVisible(node, fn) {
    if (!lazyIO) { fn(); return; }
    node._load = fn;
    lazyIO.observe(node);
  }

  const RING = 2 * Math.PI * 16;
  function uploadOverlay(fig, m, up) {
    if (m.st === 'uploading') {
      const o = el('div', 'up');
      const pct = up ? up.pct || 0 : 0;
      o.innerHTML = `<svg class="ring" viewBox="0 0 40 40" aria-hidden="true"><circle class="track" cx="20" cy="20" r="16"/>` +
        `<circle class="bar" cx="20" cy="20" r="16" stroke-dasharray="${RING}" stroke-dashoffset="${RING * (1 - pct)}"/></svg>`;
      const x = el('button', 'up-btn');
      x.type = 'button';
      x.dataset.up = 'cancel';
      x.setAttribute('aria-label', tx('Cancel upload'));
      x.innerHTML = '<svg class="i" viewBox="0 0 24 24"><path d="M7 7l10 10M17 7 7 17"/></svg>';
      o.appendChild(x);
      fig.appendChild(o);
      return true;
    }
    if (m.st === 'failed') {
      const o = el('div', 'up failed');
      const canRetry = !!(up && up.blob);
      const b = el('button', 'up-btn wide');
      b.type = 'button';
      b.dataset.up = canRetry ? 'retry' : 'cancel';
      b.innerHTML = svg(canRetry ? 'retry' : 'trash') + `<span>${canRetry ? tx('Retry') : tx('Upload failed')}</span>`;
      o.appendChild(b);
      fig.appendChild(o);
      return true;
    }
    return false;
  }

  const VO_VIEWS = 3;
  const VO_WINDOW = 30000;
  const voWindow = (md) => (md && md.kind === 'video' ? Math.max(VO_WINDOW, Math.round((md.dur || 0) * 1000) + 10000) : VO_WINDOW);
  function voNode(m) {
    const md = m.media;
    const up = uploads.get(m.id);
    const fig = el('div', 'media vo');
    const ring = el('span', 'vo-ring', '1');
    const label = el('span', 'vo-label');
    const noun = md.kind === 'video' ? tx('Video') : tx('Photo');
    let title = noun;
    let sub = '';
    let live = false;
    if (m.me) {
      if (m.voSt === 'gone') sub = tx('Opened');
      else if (m.voSt === 'opened') sub = tx('Opened');
      else sub = { uploading: tx('Uploading…'), pending: tx('Sending…'), sent: tx('Sent'), delivered: tx('Delivered'), read: tx('Delivered'), failed: tx('Upload failed'), error: tx('Couldn’t send') }[m.st] || tx('Sent');
      if (m.voSt === 'gone') fig.classList.add('dead');
    } else if (md.gone) {
      sub = tx('Opened');
      fig.classList.add('dead');
    } else {
      live = true;
      title = md.kind === 'video' ? tx('View video') : tx('View photo');
      sub = tx('View once');
      fig.dataset.vo = '1';
      fig.setAttribute('role', 'button');
      fig.tabIndex = 0;
      fig.setAttribute('aria-label', md.kind === 'video' ? tx('View once video') : tx('View once photo'));
    }
    fig.classList.toggle('live', live);
    label.appendChild(document.createTextNode(title));
    if (sub) label.appendChild(el('span', 'vo-sub', sub));
    fig.append(ring, label);
    uploadOverlay(fig, m, up);
    return fig;
  }

  function mediaNode(m) {
    const md = m.media;
    if (md.vo) return voNode(m);
    if (md.kind === 'file') return fileNode(m);
    if (md.kind === 'audio') return audioNode(m);
    const up = uploads.get(m.id);
    const fig = el('div', 'media ' + md.kind);
    const ratio = md.w && md.h ? Math.min(1.9, Math.max(0.6, md.w / md.h)) : md.kind === 'video' ? 16 / 9 : 4 / 3;
    fig.style.aspectRatio = String(ratio);
    const local = up && up.preview;
    const img = el('img');
    img.alt = md.kind === 'video' ? tx('Video') : tx('Photo');
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    img.draggable = false;
    if (md.kind === 'image') {
      img.onerror = () => fig.classList.add('broken');
      if (local) img.src = local;
      else if (md.v) {
        if (md.th) { img.src = md.th; fig.classList.add('blur'); }
        whenVisible(fig, () => mediaUrl(md).then((u) => { img.src = u; fig.classList.remove('blur'); }).catch(() => { if (!md.th) fig.classList.add('broken'); }));
      } else if (md.url) { img.loading = 'lazy'; img.src = thumbUrl(md); } else fig.classList.add('broken');
      fig.appendChild(img);
    } else if (local) {
      const v = el('video');
      v.muted = true;
      v.playsInline = true;
      v.preload = 'metadata';
      v.src = local + '#t=0.1';
      fig.appendChild(v);
    } else {
      const poster = md.v ? md.th : (md.url ? thumbUrl(md) : '');
      if (poster) {
        img.onerror = () => img.remove();
        if (md.v) fig.classList.add('blur');
        img.src = poster;
        fig.appendChild(img);
      }
    }
    if (md.kind === 'video') {
      const play = el('span', 'play');
      play.innerHTML = svg('play');
      fig.appendChild(play);
      if (md.dur) fig.appendChild(el('span', 'dur', fmtDur(md.dur)));
    }
    if (!uploadOverlay(fig, m, up) && (md.url || md.v)) {
      fig.dataset.view = '1';
      fig.setAttribute('role', 'button');
      fig.tabIndex = 0;
      fig.setAttribute('aria-label', md.kind === 'video' ? tx('Play video') : tx('View photo'));
    }
    if (md.kind === 'image' && !local && !md.th && !md.url && !md.v) fig.insertAdjacentHTML('beforeend', svg('image'));
    return fig;
  }

  function fileNode(m) {
    const md = m.media;
    const up = uploads.get(m.id);
    const card = el('div', 'media file-card');
    const ic = el('span', 'file-ic');
    ic.innerHTML = svg('file');
    const ext = extOf(md.name);
    if (ext) ic.appendChild(el('em', null, ext));
    const info = el('span', 'file-info');
    const nm = el('b', 'file-name', md.name || tx('File'));
    nm.dir = 'auto';
    info.append(nm, el('span', 'file-meta', [md.size ? fmtSize(md.size) : '', tx('Encrypted')].filter(Boolean).join(' · ')));
    card.append(ic, info);
    if (!uploadOverlay(card, m, up) && md.v) {
      card.dataset.view = '1';
      card.setAttribute('role', 'button');
      card.tabIndex = 0;
      card.setAttribute('aria-label', tx('Download {name}', { name: md.name || tx('File') }));
      const dl = el('span', 'file-dl');
      dl.innerHTML = svg('download');
      card.appendChild(dl);
    }
    return card;
  }

  const player = new Audio();
  player.preload = 'auto';
  let playing = null;
  let speed = Number(store.get('speed', 1)) || 1;
  const BARS = 40;
  function peaksOf(md) {
    const raw = md.pk || '';
    const out = [];
    for (let i = 0; i < BARS; i++) {
      const v = raw ? Number(raw[Math.floor(i * raw.length / BARS)]) : 3 + ((i * 7) % 5);
      out.push(Math.max(1, Math.min(9, v)));
    }
    return out;
  }
  function audioNode(m) {
    const md = m.media;
    const up = uploads.get(m.id);
    const card = el('div', 'media voice');
    card.dataset.voice = m.id;
    const btn = el('button', 'v-play');
    btn.type = 'button';
    btn.dataset.voicePlay = '1';
    btn.setAttribute('aria-label', tx('Play'));
    btn.innerHTML = svg('play') + svg('pause');
    const wave = el('span', 'v-wave');
    wave.dataset.voiceSeek = '1';
    for (const v of peaksOf(md)) {
      const bar = el('i');
      bar.style.setProperty('--h', String(v / 9));
      wave.appendChild(bar);
    }
    const meta = el('span', 'v-meta');
    const t = el('span', 'v-time', fmtDur(md.dur));
    const sp = el('button', 'v-speed', speed + '×');
    sp.type = 'button';
    sp.dataset.voiceSpeed = '1';
    sp.setAttribute('aria-label', tx('Playback speed'));
    meta.append(t, sp);
    card.append(btn, wave, meta);
    if (playing && playing.id === m.id) card.classList.add('playing');
    if (!uploadOverlay(card, m, up) && !md.v && !(up && up.preview)) card.classList.add('broken');
    return card;
  }
  function voiceRow(mid) {
    return box.querySelector(`.media.voice[data-voice="${CSS.escape(mid)}"]`);
  }
  function paintVoice() {
    if (!playing) return;
    const card = voiceRow(playing.id);
    if (!card) return;
    const bars = card.querySelectorAll('.v-wave i');
    const d0 = player.duration && Number.isFinite(player.duration) ? player.duration : playing.m.media.dur || 1;
    const on = Math.round(Math.min(1, (player.currentTime || 0) / d0) * bars.length);
    bars.forEach((b, i) => b.classList.toggle('on', i < on));
    const d = player.duration && Number.isFinite(player.duration) ? player.duration : playing.m.media.dur || 1;
    const p = Math.min(1, (player.currentTime || 0) / d);
    card.style.setProperty('--p', String(p));
    $('.v-time', card).textContent = fmtDur(player.currentTime || 0);
  }
  function stopVoice() {
    if (!playing) return;
    const card = voiceRow(playing.id);
    if (card) {
      card.classList.remove('playing', 'loading');
      card.style.removeProperty('--p');
      card.querySelectorAll('.v-wave i.on').forEach((b) => b.classList.remove('on'));
      $('.v-time', card).textContent = fmtDur(playing.m.media.dur);
    }
    player.pause();
    playing = null;
  }
  let playerReady = false;
  function unlockPlayer() {
    if (playerReady) return;
    playerReady = true;
    try {
      const u = URL.createObjectURL(new Blob([encodeWav([new Float32Array(800)], 800, 8000, 8000)], { type: 'audio/wav' }));
      player.src = u;
      const p = player.play();
      if (p && p.then) p.then(() => { if (player.src === u) player.pause(); }).catch(() => {});
    } catch (_) {}
  }
  async function toggleVoice(m) {
    unlockPlayer();
    if (playing && playing.id === m.id) {
      const card = voiceRow(m.id);
      if (player.paused) { player.play().catch(() => {}); if (card) card.classList.add('playing'); }
      else { player.pause(); if (card) card.classList.remove('playing'); }
      return;
    }
    stopVoice();
    playing = { id: m.id, m };
    const card = voiceRow(m.id);
    if (card) card.classList.add('loading', 'playing');
    try {
      const up = uploads.get(m.id);
      const url = up && up.preview ? up.preview : await mediaUrl(m.media);
      if (!playing || playing.id !== m.id) return;
      player.src = url;
      player.playbackRate = speed;
      await player.play();
      const c2 = voiceRow(m.id);
      if (c2) c2.classList.remove('loading');
    } catch (_) {
      stopVoice();
      toast(tx('Couldn’t play this voice message'), { icon: 'alert' });
    }
  }
  player.addEventListener('timeupdate', paintVoice);
  player.addEventListener('ended', () => {
    const cur = playing;
    stopVoice();
    if (!cur || !S.active) return;
    const list = msgsOf(S.active);
    const i = list.findIndex((x) => x.id === cur.id);
    const next = list.slice(i + 1).find((x) => x.media && x.media.kind === 'audio');
    if (next && list[i + 1] === next && next.me === cur.m.me) toggleVoice(next);
  });
  function cycleSpeed() {
    speed = speed === 1 ? 1.5 : speed === 1.5 ? 2 : 1;
    store.set('speed', speed);
    player.playbackRate = speed;
    $$('.v-speed', box).forEach((b) => { b.textContent = speed + '×'; });
  }
  function seekVoice(m, wave, x) {
    if (!playing || playing.id !== m.id) return;
    const r = wave.getBoundingClientRect();
    const frac = Math.min(1, Math.max(0, (x - r.left) / r.width));
    const d = player.duration && Number.isFinite(player.duration) ? player.duration : m.media.dur;
    if (d) { player.currentTime = frac * d; paintVoice(); }
  }

  function paintProgress(mid, pct) {
    const bar = box.querySelector(`.msg[data-id="${CSS.escape(mid)}"] .ring .bar`);
    if (bar) bar.setAttribute('stroke-dashoffset', String(RING * (1 - pct)));
  }

  function makeThumb(src, w, h, max = 56, q = 0.6) {
    if (!w || !h) return '';
    const k = Math.min(1, max / Math.max(w, h));
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(w * k));
    cv.height = Math.max(1, Math.round(h * k));
    const g = cv.getContext('2d');
    g.fillStyle = '#000';
    g.fillRect(0, 0, cv.width, cv.height);
    g.drawImage(src, 0, 0, cv.width, cv.height);
    let out = cv.toDataURL('image/jpeg', q);
    if (out.length > 6000) out = cv.toDataURL('image/jpeg', 0.3);
    return out.length <= 6000 ? out : '';
  }

  let pendingFile = null;
  async function pickMedia(file) {
    const id = S.active;
    if (!file || !id) return;
    if (!uploadsReady()) {
      toast(tx('Uploads aren’t available'), { icon: 'alert' });
      return;
    }
    if (file.size > MAX_FILE) { toast(tx('Files can be up to 50 MB'), { icon: 'alert' }); return; }
    if (!file.size) { toast(tx('This file is empty'), { icon: 'alert' }); return; }
    let kind = /^video\//.test(file.type) ? 'video'
      : /^image\/(jpeg|png|gif|webp|avif|bmp)$/i.test(file.type) ? 'image'
        : /^audio\//.test(file.type) && SAFE_INLINE.test(file.type) ? 'audio' : 'file';
    let prep = null;
    try {
      if (kind === 'image') prep = await prepareImage(file);
      else if (kind === 'video') {
        prep = Object.assign({ blob: file }, await probeVideo(file));
        if (!prep.w && !prep.dur) kind = 'file';
      } else if (kind === 'audio') prep = Object.assign({ blob: file }, await probeAudio(file));
    } catch (_) { prep = null; }
    if (!prep) { kind = 'file'; prep = { blob: file }; }
    if (kind === 'file') prep = { blob: file };
    if (S.active !== id) return;
    const mime = (kind === 'image' ? prep.blob.type : file.type) || 'application/octet-stream';
    pendingFile = Object.assign({ kind, chat: id, name: cleanFileName(file.name), mime, preview: kind === 'file' ? null : URL.createObjectURL(prep.blob) }, prep);

    const vt = $('#vo-toggle');
    vt.hidden = (kind !== 'image' && kind !== 'video') || !storageReady() || isGroupId(id);
    vt.setAttribute('aria-pressed', 'false');
    $('#vo-sub').textContent = tx('Off · stays in the chat');
    const pv = $('#media-preview');
    pv.textContent = '';
    if (kind === 'image') {
      const img = el('img');
      img.alt = '';
      img.src = pendingFile.preview;
      pv.appendChild(img);
    } else if (kind === 'video') {
      const v = el('video');
      v.src = pendingFile.preview;
      v.controls = true;
      v.playsInline = true;
      v.muted = true;
      pv.appendChild(v);
    } else if (kind === 'audio') {
      const a = el('audio');
      a.src = pendingFile.preview;
      a.controls = true;
      pv.appendChild(a);
    } else {
      pv.appendChild(fileNode({ id: '', st: 'pending', media: { kind: 'file', name: pendingFile.name, size: file.size } }));
    }
    const label = { image: tx('Photo'), video: tx('Video'), audio: tx('Audio'), file: extOf(pendingFile.name) || tx('File') }[kind];
    const bits = [label, fmtSize(prep.blob.size)];
    if (prep.w && prep.h) bits.push(`${prep.w}×${prep.h}`);
    if (prep.dur) bits.push(fmtDur(prep.dur));
    bits.push(tx('Encrypted before upload'));
    $('#media-info').textContent = bits.join(' · ');
    $('#in-caption').value = input.value.trim();
    openModal('m-media', isTouch ? null : '#in-caption');
    openM._onClose = () => {
      if (pendingFile) { if (pendingFile.preview) URL.revokeObjectURL(pendingFile.preview); pendingFile = null; }
      const vid = $('#media-preview video, #media-preview audio');
      if (vid) vid.pause();
    };
  }

  function sendMedia(pf, caption, extra) {
    const id = pf.chat;
    if (!S.contacts[id]) return;
    const c = ensureContact(id);
    const media = { kind: pf.kind, w: pf.w || 0, h: pf.h || 0, dur: Math.round(pf.dur || 0), mime: pf.mime, size: pf.blob.size };
    if (pf.name && pf.kind === 'file') media.name = pf.name;
    if (pf.vo && (pf.kind === 'image' || pf.kind === 'video')) { media.vo = 1; caption = ''; } else if (pf.th) media.th = pf.th;
    if (pf.pk) media.pk = pf.pk;
    const m = { id: msgId(), me: true, text: cleanText(caption).trim(), ts: Date.now(), st: 'uploading', media };
    stampTtl(id, m);
    if (S.reply && S.active === id) { m.re = S.reply; cancelReply(); }
    if (extra) Object.assign(m, extra);
    uploads.set(m.id, { blob: pf.blob, preview: pf.preview, kind: pf.kind, pct: 0 });
    const list = msgsOf(id);
    list.push(m);
    trim(list);
    saveMsgs(id);
    c.last = { text: mediaLabel(m).slice(0, 140), me: true, ts: m.ts };
    c.updated = Date.now();
    saveContacts();
    if (isHidden(id)) m.st = 'error';
    if (S.active === id) appendMessage(m, true);
    renderList();
    chime('out');
    if (m.st !== 'error') startUpload(id, m);
  }

  const randomName = () => rand(24, 'abcdefghijkmnopqrstuvwxyz23456789');
  const CLOUD_TRIES = [['raw', true], ['raw', false], ['auto', false]];
  function uploadPart(bytes, up, onProgress, attempt = 0) {
    return new Promise((resolve) => {
      const [type, withId] = CLOUD_TRIES[attempt];
      const fd = new FormData();
      const pid = randomName();
      fd.append('file', new Blob([bytes], { type: 'application/octet-stream' }), pid + '.bin');
      fd.append('upload_preset', CFG.cloud.uploadPreset);
      if (withId) fd.append('public_id', pid + '.bin');
      const xhr = new XMLHttpRequest();
      up.xhr = xhr;
      xhr.open('POST', cloudUrl(type));
      xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress((e.loaded / e.total) * bytes.length); };
      const next = (why) => {
        up.err = why;
        if (attempt + 1 < CLOUD_TRIES.length && uploads.has(up.mid)) { uploadPart(bytes, up, onProgress, attempt + 1).then(resolve); return; }
        resolve(null);
      };
      xhr.onerror = () => next(tx('Cloudinary: can’t connect'));
      xhr.onabort = () => resolve(null);
      xhr.onload = () => {
        let res = null;
        try { res = JSON.parse(xhr.responseText); } catch (_) {}
        if (xhr.status >= 200 && xhr.status < 300 && res && res.secure_url && res.existing !== true && okUrl(res.secure_url)) { resolve(res.secure_url); return; }
        const msg = res && res.error && res.error.message ? String(res.error.message) : 'HTTP ' + xhr.status;
        next('Cloudinary: ' + msg.slice(0, 100));
      };
      xhr.send(fd);
    });
  }

  function storagePart(bytes, up, onProgress) {
    return new Promise((resolve) => {
      const xhr = new XMLHttpRequest();
      up.xhr = xhr;
      xhr.open('POST', CFG.files.upload);
      xhr.setRequestHeader('Content-Type', 'application/octet-stream');
      xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress((e.loaded / e.total) * bytes.length); };
      xhr.onerror = () => { up.err = tx('Storage: can’t connect'); resolve(null); };
      xhr.onabort = () => resolve(null);
      xhr.onload = () => {
        let res = null;
        try { res = JSON.parse(xhr.responseText); } catch (_) {}
        if (xhr.status >= 200 && xhr.status < 300 && res && okUrl(res.url)) { resolve(res.url); return; }
        up.err = 'Storage: ' + String((res && res.error) || 'HTTP ' + xhr.status).slice(0, 100);
        resolve(null);
      };
      xhr.send(new Blob([bytes], { type: 'application/octet-stream' }));
    });
  }

  function uploadFailed(cid, m, up) {
    up.xhr = null;
    if (!uploads.has(m.id)) return;
    m.st = 'failed';
    saveMsgs(cid);
    if (S.active === cid) refreshRow(m);
    if (up.err) console.warn('hams: upload failed:', up.err);
    toast(up.err ? tx('Upload failed') + ': ' + up.err : tx('Upload failed'), { icon: 'alert', ms: 6000 });
  }

  async function sendParts(cid, m, up, buf, partSize, send) {
    let enc;
    try { enc = await E.encryptFile(buf, partSize); } catch (_) { up.err = tx('Encryption failed'); return null; }
    const total = enc.parts.reduce((n, p) => n + p.length, 0);
    let done = 0;
    const urls = [];
    up.pct = 0;
    if (S.active === cid) paintProgress(m.id, 0);
    for (const part of enc.parts) {
      if (!uploads.has(m.id)) return null;
      const url = await send(part, up, (loaded) => {
        up.pct = (done + loaded) / total;
        if (S.active === cid) paintProgress(m.id, up.pct);
      });
      if (!url || !uploads.has(m.id)) return null;
      urls.push(url);
      done += part.length;
    }
    return cleanMedia(Object.assign({}, m.media, { v: 2, parts: urls, key: enc.key, iv: enc.iv }));
  }

  async function startUpload(cid, m) {
    const up = uploads.get(m.id);
    if (!up || !up.blob) return;
    m.st = 'uploading';
    up.mid = m.id;
    up.err = '';
    let buf;
    try { buf = await up.blob.arrayBuffer(); } catch (_) { up.err = tx('Couldn’t read the file'); uploadFailed(cid, m, up); return; }
    let media = null;
    if (storageReady()) media = await sendParts(cid, m, up, buf, 4 * 1024 * 1024, storagePart);
    if (!media && uploads.has(m.id) && cloudReady() && !m.media.vo) media = await sendParts(cid, m, up, buf, E.PART, uploadPart);
    if (!uploads.has(m.id)) return;
    if (!media) { uploadFailed(cid, m, up); return; }
    if (media.vo) {
      if (up.preview) URL.revokeObjectURL(up.preview);
      up.preview = null;
    } else if (up.preview) primeMedia(media, up.preview);
    up.xhr = null;
    up.blob = null;
    up.err = '';
    m.media = media;
    m.st = 'pending';
    saveMsgs(cid);
    if (S.active === cid) { refreshRow(m); renderBanner(); }
    dispatch(cid, m);
  }

  function retryUpload(m) {
    const up = uploads.get(m.id);
    if (!up || !up.blob) return;
    m.st = 'uploading';
    refreshRow(m);
    startUpload(S.active, m);
  }


  let voOpen = null;
  async function openVO(m) {
    const cid = S.active;
    const md = m.media;
    if (!cid || !md || !md.vo || md.gone || m.me || voOpen) return;
    const now = Date.now();
    const win = voWindow(md);
    const st = m.vo || { n: 0, at: 0 };
    if ((st.at && now - st.at >= win) || st.n >= VO_VIEWS) { expireVO(cid, m); return; }
    st.w = win;
    st.n += 1;
    if (!st.at) st.at = now;
    m.vo = st;
    saveMsgs(cid);
    refreshRow(m);
    post(cid, { t: 'vo', id: m.id, n: st.n });
    const viewer = $('#vo-viewer');
    const cv = $('#vo-canvas');
    const vid = $('#vo-video');
    const run = { m, cid, raf: 0, timer: 0, url: '' };
    voOpen = run;
    const isVideo = md.kind === 'video';
    cv.hidden = isVideo;
    vid.hidden = !isVideo;
    $('#vo-note').textContent = isVideo ? tx('View once video') : tx('View once photo');
    viewer.hidden = false;
    run.timer = setTimeout(() => { if (voOpen === run) closeVO(); }, Math.max(0, st.at + win - Date.now()));
    try {
      const chunks = await fetchParts(md);
      if (voOpen !== run) return;
      const url = URL.createObjectURL(new Blob(chunks, { type: SAFE_INLINE.test(md.mime) ? md.mime : isVideo ? 'video/mp4' : 'image/jpeg' }));
      if (isVideo) {
        run.url = url;
        vid.onloadeddata = () => { if (voOpen === run) viewer.classList.add('ready'); };
        vid.onerror = () => { if (voOpen === run) { toast(tx('Couldn’t play the video'), { icon: 'alert' }); closeVO(); } };
        vid.src = url;
        vid.play().catch(() => {});
        return;
      }
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        if (voOpen !== run) return;
        const k = Math.min(1, 2048 / Math.max(img.naturalWidth, img.naturalHeight));
        cv.width = Math.max(1, Math.round(img.naturalWidth * k));
        cv.height = Math.max(1, Math.round(img.naturalHeight * k));
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        viewer.classList.add('ready');
      };
      img.onerror = () => { URL.revokeObjectURL(url); if (voOpen === run) { toast(tx('Couldn’t open the photo'), { icon: 'alert' }); closeVO(); } };
      img.src = url;
    } catch (_) {
      if (voOpen === run) { toast(tx('Couldn’t open the photo'), { icon: 'alert' }); closeVO(); }
    }
  }

  function closeVO() {
    const run = voOpen;
    if (!run) return;
    voOpen = null;
    clearTimeout(run.timer);
    cancelAnimationFrame(run.raf);
    const vid = $('#vo-video');
    try { vid.pause(); } catch (_) {}
    vid.removeAttribute('src');
    try { vid.load(); } catch (_) {}
    if (run.url) URL.revokeObjectURL(run.url);
    const cv = $('#vo-canvas');
    try { cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); } catch (_) {}
    cv.width = 1;
    cv.height = 1;
    const viewer = $('#vo-viewer');
    viewer.hidden = true;
    viewer.classList.remove('ready');
    const m = run.m;
    const st = m.vo;
    if (st && (st.n >= VO_VIEWS || Date.now() - st.at >= (st.w || VO_WINDOW) - 50)) expireVO(run.cid, m);
    else if (S.active === run.cid) refreshRow(m);
  }

  function expireVO(cid, m) {
    const md = m.media;
    if (!md || md.gone) return;
    if (voOpen && voOpen.m === m) { voOpen.m = { vo: null }; closeVO(); }
    const urls = Array.isArray(md.parts) ? md.parts.slice() : [];
    m.media = { kind: md.kind === 'video' ? 'video' : 'image', vo: 1, gone: 1, w: md.w || 0, h: md.h || 0 };
    m.vo = Object.assign(m.vo || {}, { done: Date.now() });
    saveMsgs(cid);
    if (S.active === cid) refreshRow(m);
    post(cid, { t: 'vo', id: m.id, n: (m.vo && m.vo.n) || 0, gone: 1 });
    if (urls.length) deleteBlobs(urls);
  }

  function onVoSignal(id, d) {
    if (typeof d.id !== 'string') return;
    const m = findMsg(id, d.id);
    if (!m || !m.me || !m.media || !m.media.vo) return;
    const next = d.gone ? 'gone' : 'opened';
    if (m.voSt === 'gone' || m.voSt === next) return;
    m.voSt = next;
    if (m.media.parts) m.media = { kind: m.media.kind, vo: 1, w: m.media.w, h: m.media.h };
    saveMsgs(id);
    if (S.active === id) refreshRow(m);
  }

  function deleteBlobs(urls) {
    const q = (store.get('delq', []) || []).filter((u) => typeof u === 'string');
    for (const u of urls) if (!q.includes(u)) q.push(u);
    store.set('delq', q.slice(-200));
    flushDeletes();
  }
  let deleting = false;
  async function flushDeletes() {
    if (deleting || !storageReady()) return;
    const q = (store.get('delq', []) || []).filter((u) => typeof u === 'string');
    if (!q.length) return;
    deleting = true;
    const batch = q.slice(0, 16);
    try {
      const r = await fetch(CFG.files.upload, { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ urls: batch }) });
      if (r.ok || r.status === 400) {
        store.set('delq', (store.get('delq', []) || []).filter((u) => !batch.includes(u)));
        deleting = false;
        if (q.length > batch.length) flushDeletes();
        return;
      }
    } catch (_) {}
    deleting = false;
  }


  const DM_TTLS = [0, 3600000, 43200000, 86400000, 172800000];
  const DM_NAMES = { 0: tx('Off'), 3600000: tx('1 hour'), 43200000: tx('12 hours'), 86400000: tx('1 day'), 172800000: tx('2 days') };
  const dmTtl = (id) => { const c = S.contacts[id]; return c && c.dm && DM_TTLS.includes(c.dm.ttl) ? c.dm.ttl : 0; };
  function stampTtl(id, m) {
    const ttl = dmTtl(id);
    if (ttl) { m.ttl = ttl; m.exp = m.ts + ttl; }
  }
  function dmLabel(m) {
    const name = nameOf(S.contacts[S.active]) || tx('They');
    if (m.me) return m.dm ? tx('You set disappearing messages to {time}', { time: DM_NAMES[m.dm] }) : tx('You turned off disappearing messages');
    return m.dm ? tx('{name} set disappearing messages to {time}', { name, time: DM_NAMES[m.dm] }) : tx('{name} turned off disappearing messages', { name });
  }
  function dmRow(m) {
    const row = el('div', 'msg sys-row dm-row');
    row.dataset.id = m.id;
    const t = el('span', 'dm-line');
    t.insertAdjacentHTML('beforeend', svg('timer'));
    t.appendChild(document.createTextNode(dmLabel(m)));
    row.appendChild(t);
    return row;
  }
  function addDmLine(id, ttl, mine, at) {
    const c = ensureContact(id);
    const m = { id: msgId(), me: mine, ts: at || Date.now(), text: '', sys: 'dm', dm: ttl, st: 'read', seen: true, rr: true };
    const list = msgsOf(id);
    list.push(m);
    trim(list);
    saveMsgs(id);
    c.last = { text: dmLabel(m).slice(0, 140), me: mine, ts: m.ts };
    c.updated = Date.now();
    saveContacts();
    if (S.active === id) appendMessage(m);
    renderList();
  }
  function setDisappear(id, ttl) {
    const c = S.contacts[id];
    if (!c || !DM_TTLS.includes(ttl)) return;
    if ((c.dm ? c.dm.ttl : 0) === ttl) return;
    const at = Date.now();
    c.dm = { ttl, at };
    c.dmp = true;
    saveContacts();
    addDmLine(id, ttl, true, at);
    renderDm();
    post(id, { t: 'dm', ttl, ts: at }).then((ok) => { if (ok) { delete c.dmp; saveContacts(); } });
  }
  function onDmSignal(id, d, sentAt) {
    const c = S.contacts[id];
    if (!c || !DM_TTLS.includes(d.ttl)) return;
    const ts = Number.isFinite(d.ts) ? Math.min(d.ts, Date.now() + 60000) : Number.isFinite(sentAt) ? sentAt : Date.now();
    if (c.dm && ts <= c.dm.at) return;
    const changed = (c.dm ? c.dm.ttl : 0) !== d.ttl;
    c.dm = { ttl: d.ttl, at: ts };
    delete c.dmp;
    saveContacts();
    if (changed) addDmLine(id, d.ttl, false, Math.min(ts, Date.now()));
    renderDm();
  }
  function renderDm() {
    const id = S.active;
    const st = $('#pf-dm-state');
    if (st) st.textContent = DM_NAMES[dmTtl(id)] || tx('Off');
    const row = $('#pf-dm');
    if (row) row.hidden = !id || isHidden(id);
    const opts = $('#dm-opts');
    if (opts) $$('[data-ttl]', opts).forEach((b) => b.setAttribute('aria-checked', String(Number(b.dataset.ttl) === dmTtl(id))));
    $('#c-timer').hidden = !dmTtl(id);
  }
  function openDm() {
    const id = S.active;
    if (!id || isHidden(id)) return;
    const box2 = $('#dm-opts');
    box2.textContent = '';
    for (const ttl of DM_TTLS) {
      const b = el('button', 'row-btn dm-opt');
      b.type = 'button';
      b.dataset.ttl = String(ttl);
      b.setAttribute('role', 'radio');
      b.appendChild(el('span', null, DM_NAMES[ttl]));
      b.appendChild(el('span', 'dm-radio'));
      b.addEventListener('click', () => { setDisappear(S.active, ttl); renderDm(); setTimeout(() => closeModal(), 180); });
      box2.appendChild(b);
    }
    renderDm();
    openModal('m-dm');
  }
  function sweepDisappearing() {
    const now = Date.now();
    for (const cid of Object.keys(S.contacts)) {
      const list = msgsOf(cid);
      for (let i = list.length - 1; i >= 0; i--) {
        const m = list[i];
        if (m.exp && m.exp <= now) {
          if (m.media && m.media.vo && Array.isArray(m.media.parts) && !m.me) deleteBlobs(m.media.parts);
          deleteMsg(m, cid);
        }
      }
    }
  }

  function sweepVO() {
    const now = Date.now();
    for (const cid of Object.keys(S.contacts)) {
      for (const m of msgsOf(cid)) {
        if (!m.me && m.media && m.media.vo && !m.media.gone && m.vo && m.vo.at && now - m.vo.at >= (m.vo.w || voWindow(m.media))) expireVO(cid, m);
      }
    }
    flushDeletes();
  }
  setInterval(() => {
    if (!S.me) return;
    sweepDisappearing();
    if (document.visibilityState === 'hidden') return;
    sweepVO();
  }, 1000);

  async function downloadFile(m) {
    const md = m.media;
    const card = box.querySelector(`.msg[data-id="${CSS.escape(m.id)}"] .file-card`);
    if (card) card.classList.add('loading');
    try {
      const url = await mediaUrl(md);
      const a = el('a');
      a.href = url;
      a.download = md.name || 'file';
      a.rel = 'noopener';
      a.hidden = true;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => a.remove(), 4000);
    } catch (_) {
      toast(tx('Couldn’t decrypt the file'), { icon: 'alert' });
    } finally {
      if (card) card.classList.remove('loading');
    }
  }

  const viewer = $('#viewer');
  let viewing = 0;
  function openViewer(m) {
    const md = m.media;
    if (!md) return;
    if (md.kind === 'file') { downloadFile(m); return; }
    if (md.kind === 'audio') { toggleVoice(m); return; }
    if (!md.url && !md.v) return;
    const run = ++viewing;
    const stage = $('#viewer-stage');
    stage.textContent = '';
    stage.classList.add('loading');
    const up = uploads.get(m.id);
    const src = up && up.preview ? Promise.resolve(up.preview) : mediaUrl(md);
    if (md.kind === 'image') {
      const img = el('img');
      img.alt = m.text || tx('Photo');
      img.referrerPolicy = 'no-referrer';
      img.draggable = false;
      if (md.th) img.src = md.th;
      stage.appendChild(img);
      src.then((u) => { if (run === viewing) { img.src = u; stage.classList.remove('loading'); } }).catch(() => { if (run === viewing) toast(tx('Couldn’t show the photo'), { icon: 'alert' }); });
    } else {
      const v = el('video');
      v.controls = true;
      v.autoplay = true;
      v.playsInline = true;
      v.setAttribute('controlsList', 'nodownload');
      if (md.th) v.poster = md.th;
      stage.appendChild(v);
      src.then((u) => { if (run === viewing) { v.src = u; stage.classList.remove('loading'); } }).catch(() => { if (run === viewing) toast(tx('Couldn’t play the video'), { icon: 'alert' }); });
    }
    $('#viewer-caption').textContent = m.text || '';
    viewer.hidden = false;
    void viewer.offsetWidth;
    viewer.classList.add('open');
    $('#viewer-close').focus({ preventScroll: true });
  }
  function closeViewer() {
    if (viewer.hidden) return;
    viewer.classList.remove('open');
    const v = $('#viewer-stage video');
    if (v) v.pause();
    setTimeout(() => { if (!viewer.classList.contains('open')) { viewer.hidden = true; $('#viewer-stage').textContent = ''; } }, 320);
  }
  $('#viewer-close').addEventListener('click', closeViewer);
  viewer.addEventListener('click', (e) => { if (e.target === viewer || e.target.id === 'viewer-stage') closeViewer(); });

  function dropPeer(id) {
    const d = dialing.get(id);
    if (d) { clearTimeout(d.timer); dialing.delete(id); try { d.conn.close(); } catch (_) {} }
    const set = conns.get(id);
    conns.delete(id);
    if (set) for (const c of set) { try { c.close(); } catch (_) {} }
    S.presence.delete(id);
  }

  function setBlocked(id, on) {
    const c = S.contacts[id];
    const at = Date.now();
    if (on) {
      S.blocked[id] = { at, name: realName(c) || heardNames.get(id) || '' };
      if (c && (c.photo || c.ph)) { delete c.photo; delete c.ph; saveContacts(); }
      setTyping(id, false);
      tellBlock(id, true, at);
      setTimeout(() => { if (isBlocked(id)) dropPeer(id); }, 1500);
    } else {
      delete S.blocked[id];
      tellBlock(id, false, at);
    }
    store.set('blocked', S.blocked);
    renderList();
    if (S.active === id) { renderComposer(); renderChatHead(true); renderBanner(); if (!profileEl.hidden) fillProfile(); }
    if (!on) dial(id);
  }

  function tellBlock(id, on, ts) {
    const frame = { t: on ? 'blk' : 'unblk', ts };
    if (isOpen(id) && sendTo(id, frame)) return;
    mailboxSend(id, frame, true);
  }
  const blkReplied = new Map();
  function replyBlocked(id) {
    const now = Date.now();
    if (now - (blkReplied.get(id) || 0) < 60000) return;
    blkReplied.set(id, now);
    mailboxSend(id, { t: 'blk', ts: (S.blocked[id] && S.blocked[id].at) || now }, true);
  }
  function onBlockSignal(id, d, sentAt) {
    const c = S.contacts[id];
    if (!c) return;
    const ts = Number.isFinite(d.ts) ? d.ts : Number.isFinite(sentAt) ? sentAt : Date.now();
    if (ts <= (c.goneAt || 0)) return;
    c.goneAt = ts;
    if (d.t === 'blk') {
      c.gone = true;
      delete c.photo;
      delete c.ph;
      for (const m of msgsOf(id)) if (m.me && (m.st === 'pending' || m.st === 'sent')) m.st = 'error';
      saveMsgs(id);
      setTyping(id, false);
      setPresence(id, 'offline');
    } else {
      delete c.gone;
      dial(id);
    }
    saveContacts();
    refreshContact(id);
    if (S.active === id) { renderChatHead(true); renderMessages(null, true); renderBanner(); if (!profileEl.hidden) fillProfile(); }
  }
  function sendFailed(id, m) {
    m.st = 'error';
    saveMsgs(id);
  }
  function retrySend(m) {
    const id = S.active;
    if (!id) return;
    if (isHidden(id)) { toast(NOT_FOUND, { icon: 'alert' }); return; }
    const up = uploads.get(m.id);
    if (m.media && !m.media.v && !m.media.url) {
      if (up && up.blob) { m.st = 'uploading'; refreshRow(m); startUpload(id, m); } else toast(tx('Can’t resend this file, please send it again'), { icon: 'alert' });
      return;
    }
    m.st = 'pending';
    saveMsgs(id);
    refreshRow(m);
    dispatch(id, m);
  }

  function renderComposer() {
    const id = S.active;
    const c = id && S.contacts[id];
    const grp = !!(c && c.group);
    const r = c && pendingOut(c) ? c.req : grp && c.group.left ? 'left' : '';
    $('#btn-voice').hidden = grp;
    $('#btn-video').hidden = grp;
    $('#composer').hidden = !!r;
    $('#blocked-bar').hidden = true;
    const bar = $('#req-bar');
    bar.hidden = !r;
    bar.dataset.state = r;
    $('#btn-voice').classList.toggle('locked', !!r);
    $('#btn-video').classList.toggle('locked', !!r);
    $('#btn-dm').hidden = !!r || grp;
    if (!r) return;
    cancelReply();
    closeEmoji();
    const who = realName(c);
    const T = {
      new: [tx('Send a chat request'), tx('Hush keeps chats private. {name} needs to accept before you can message or call.', { name: who }), tx('Request to Chat')],
      out: [tx('Request sent'), tx('You can chat once {name} accepts.', { name: who }), ''],
      no: [tx('Request declined'), tx('{name} declined your chat request.', { name: who }), tx('Request again')],
      left: [tx('You left this group'), tx('You can’t send messages to this group anymore.'), ''],
    }[r];
    $('#req-title').textContent = T[0];
    $('#req-sub').textContent = T[1];
    const send = $('#btn-req-send');
    send.hidden = !T[2];
    send.textContent = T[2];
    $('#btn-req-cancel').hidden = r !== 'out';
  }

  function renderBlocked() {
    const ids = Object.keys(S.blocked);
    $('#blocked-count').textContent = ids.length ? String(ids.length) : '';
    const ul = $('#blocked-list');
    ul.textContent = '';
    $('#blocked-empty').hidden = ids.length > 0;
    for (const id of ids) {
      const c = { id, name: S.blocked[id].name || realName(S.contacts[id]) || '' };
      const li = el('li', 'blocked-item');
      const av = el('span', 'avatar sm');
      setAvatar(av, c);
      const who = el('span', 'blocked-who');
      const nm = el('b', null, realName(c));
      nm.dir = 'auto';
      who.append(nm, el('small', 'mono', id));
      const btn = el('button', 'btn btn-soft', tx('Unblock'));
      btn.type = 'button';
      btn.addEventListener('click', () => {
        setBlocked(id, false);
        renderBlocked();
        toast(tx('Unblocked {name}', { name: realName(c) }), { icon: 'check' });
      });
      li.append(av, who, btn);
      ul.appendChild(li);
    }
  }

  const VERIFIED = new Set((CFG.verified || []).map(normalizeId).filter(isValidId));
  const isVerified = (id) => VERIFIED.has(id);

  function setBadge(slot, id) {
    if (!slot) return;
    const on = !!id && isVerified(id) && !isHidden(id);
    if (on && !slot.firstChild) {
      const b = el('span', 'vbadge');
      b.setAttribute('role', 'button');
      b.tabIndex = 0;
      b.dataset.vid = id;
      b.setAttribute('aria-label', tx('Verified account'));
      b.innerHTML = '<svg class="vbadge-svg" viewBox="0 0 24 24" aria-hidden="true"><use href="#vbadge"/></svg>';
      slot.appendChild(b);
    } else if (on) {
      slot.firstChild.dataset.vid = id;
    } else if (!on && slot.firstChild) {
      slot.textContent = '';
    }
  }

  const EASE = 'cubic-bezier(.22, 1, .36, 1)';
  const SPRING = 'cubic-bezier(.34, 1.56, .64, 1)';
  const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  const vpop = $('#vpop');
  const vcard = $('#vpop-card');
  let vAnchor = null;
  function showBadgePop(badge) {
    const id = badge.dataset.vid;
    const mine = S.me && id === S.me.id;
    const c = S.contacts[id];
    $('#vpop-text').textContent = mine
      ? tx('Your account is verified')
      : (nameOf(c) || id);
    vAnchor = badge;
    vpop.hidden = false;
    const a = badge.getBoundingClientRect();
    const w = vcard.offsetWidth;
    const h = vcard.offsetHeight;
    const vw = document.documentElement.clientWidth;
    const vh = $('#app').clientHeight;
    const ax = a.left + a.width / 2;
    let left = Math.max(12, Math.min(vw - w - 12, ax - w / 2));
    let top = a.top - h - 14;
    if (top < 12) top = Math.max(12, (vh - h) / 2);
    vcard.style.left = left + 'px';
    vcard.style.top = top + 'px';
    vcard.style.transformOrigin = `${ax - left}px 100%`;
    vpop.classList.remove('closing');
    void vpop.offsetWidth;
    vpop.classList.add('open');
    if (!reduceMotion()) {
      vcard.animate([
        { opacity: 0, transform: 'translateY(70px) scale(.55)' },
        { opacity: 1, offset: 0.4 },
        { opacity: 1, transform: 'none' },
      ], { duration: 680, easing: SPRING, fill: 'both' });
    }
    if (isTouch && navigator.vibrate) { try { navigator.vibrate(10); } catch (_) {} }
    setTimeout(() => { const f = $('[data-vpop-close].btn', vcard); if (f && !isTouch) f.focus({ preventScroll: true }); }, 80);
  }
  function closeBadgePop() {
    if (vpop.hidden) return;
    vpop.classList.remove('open');
    vpop.classList.add('closing');
    const done = () => { if (!vpop.classList.contains('open')) vpop.hidden = true; };
    if (reduceMotion()) { done(); return; }
    const anim = vcard.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(10px) scale(.9)' }],
      { duration: 200, easing: 'ease-in', fill: 'both' });
    anim.onfinish = done;
    if (vAnchor && !isTouch) vAnchor.focus({ preventScroll: true });
  }
  vpop.addEventListener('click', (e) => { if (e.target.closest('[data-vpop-close]')) closeBadgePop(); });
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('.vbadge');
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    showBadgePop(b);
  }, true);
  document.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('vbadge')) {
      e.preventDefault();
      e.stopPropagation();
      showBadgePop(e.target);
    }
  }, true);

  const profileEl = $('#profile');
  const pfAvatar = $('#pf-avatar');
  const pfName = $('#pf-name-line');

  function fillProfile() {
    const id = S.active;
    const c = S.contacts[id];
    if (!c) return;
    setAvatar(pfAvatar, c);
    pfAvatar.classList.toggle('online', S.presence.get(id) === 'online' && !isBlocked(id));
    $('#pf-name').textContent = nameOf(c);
    setBadge($('#pf-badge'), id);
    $('#pf-status').textContent = $('#c-status').textContent;
    $('#pf-id').textContent = id;
    renderDm();
    $('#pf-id').closest('.pf-row').hidden = isHidden(id);
    $('#pf-safety').hidden = isHidden(id) || !!c.req;
    $('#pf-dm').hidden = isHidden(id) || !!c.req;
    $('#pf-copy').hidden = isHidden(id);
    renderShield();
    $('#pf-verified').hidden = !isVerified(id);
    $('#pf-block-label').textContent = isBlocked(id) ? tx('Unblock') : tx('Block');
  }

  function flip(fromEl, toEl, back) {
    const a = fromEl.getBoundingClientRect();
    const b = toEl.getBoundingClientRect();
    if (!a.width || !b.width) return null;
    const dx = a.left + a.width / 2 - (b.left + b.width / 2);
    const dy = a.top + a.height / 2 - (b.top + b.height / 2);
    const sc = a.height / b.height;
    const start = `translate(${dx}px, ${dy}px) scale(${sc})`;
    const frames = back ? [{ transform: 'none' }, { transform: start }] : [{ transform: start }, { transform: 'none' }];
    return toEl.animate(frames, { duration: back ? 420 : 620, easing: EASE, fill: 'both' });
  }

  let profileAnim = null;
  function openProfile() {
    if (S.active && isGroupId(S.active)) { openGroupInfo(S.active); return; }
    if (!S.active || !profileEl.hidden) return;
    fillProfile();
    profileEl.hidden = false;
    $('.pf-scroll', profileEl).scrollTop = 0;
    void profileEl.offsetWidth;
    profileEl.classList.add('open');
    if (!reduceMotion()) {
      flip($('#c-avatar'), pfAvatar, false);
      profileAnim = flip($('#c-name'), pfName, false);
    }
    $('.chat-head').classList.add('under-profile');
    setTimeout(() => { if (!isTouch) $('#pf-close').focus({ preventScroll: true }); }, 50);
  }

  function closeProfile(instant) {
    if (profileEl.hidden) return;
    profileEl.classList.remove('open');
    $('.chat-head').classList.remove('under-profile');
    const finish = () => {
      if (profileEl.classList.contains('open')) return;
      profileEl.hidden = true;
      pfAvatar.getAnimations().forEach((a) => a.cancel());
      pfName.getAnimations().forEach((a) => a.cancel());
    };
    if (instant || reduceMotion()) { finish(); return; }
    flip($('#c-avatar'), pfAvatar, true);
    const anim = flip($('#c-name'), pfName, true);
    if (anim) anim.onfinish = finish; else setTimeout(finish, 420);
  }

  document.addEventListener('click', (e) => {
    if (e.target.closest('.head-open')) openProfile();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('head-open')) openProfile();
  });
  $('#pf-close').addEventListener('click', () => closeProfile());
  $('#pf-msg').addEventListener('click', () => {
    closeProfile();
    if (!isTouch && !isBlocked(S.active)) setTimeout(() => input.focus({ preventScroll: true }), 300);
  });
  $('#pf-copy').addEventListener('click', () => { if (S.active) copyText(S.active, tx('ID copied')); });
  $('#pf-block').addEventListener('click', () => $('#btn-block').click());

  function toast(text, opts = {}) {
    const wrap = $('#toasts');
    while (wrap.children.length >= 3) wrap.firstChild.remove();
    const t = el('div', 'toast');
    if (opts.icon) t.insertAdjacentHTML('beforeend', svg(opts.icon));
    if (opts.title) t.appendChild(el('b', null, opts.title));
    const s = el('span', null, text);
    s.dir = 'auto';
    t.appendChild(s);
    if (opts.mid) t.dataset.mid = opts.mid;
    if (opts.onClick) {
      t.classList.add('clickable');
      t.addEventListener('click', () => { opts.onClick(); hide(); });
    }
    if (opts.action) {
      t.classList.add('has-act');
      const a = el('button', 'toast-act', opts.action.label);
      a.type = 'button';
      a.addEventListener('click', (e) => { e.stopPropagation(); hide(); opts.action.onClick(); });
      t.appendChild(a);
    }
    if (opts.close) {
      const x = el('button', 'toast-x');
      x.type = 'button';
      x.setAttribute('aria-label', tx('Close'));
      x.innerHTML = svg('x');
      x.addEventListener('click', (e) => { e.stopPropagation(); hide(); });
      t.appendChild(x);
    }
    wrap.appendChild(t);
    let gone = false;
    function hide() {
      if (gone) return;
      gone = true;
      t.classList.add('out');
      t.addEventListener('animationend', () => t.remove(), { once: true });
      setTimeout(() => t.remove(), 600);
    }
    setTimeout(hide, opts.ms || 2600);
  }

  const noteFor = {};
  function unnotify(cid, mid) {
    $$('#toasts .toast').forEach((t) => { if (t.dataset.mid === mid) t.remove(); });
    if (noteFor[cid] !== mid) return;
    delete noteFor[cid];
    if (swReg && swReg.getNotifications) swReg.getNotifications({ tag: 'rawaq-' + cid }).then((ns) => ns.forEach((n) => n.close())).catch(() => {});
  }
  function notify(c, text, mid) {
    if (document.visibilityState === 'visible') {
      if (S.active !== c.id || !isViewing(c.id)) {
        toast(text.replace(/\s+/g, ' '), { icon: 'msg', title: nameOf(c) + ':', ms: 3600, mid, onClick: () => openChat(c.id) });
      }
      return;
    }
    if (mid) noteFor[c.id] = mid; else delete noteFor[c.id];
    if ('Notification' in window && Notification.permission === 'granted') {
      const opts = { body: text.slice(0, 160), tag: 'rawaq-' + c.id, lang: 'en', dir: 'ltr', icon: 'icons/icon-192.png', data: { id: c.id } };
      if (swReg && swReg.showNotification) {
        swReg.showNotification(nameOf(c), Object.assign({ renotify: true }, opts)).catch(() => {});
        return;
      }
      try {
        const n = new Notification(nameOf(c), opts);
        n.onclick = () => { window.focus(); openChat(c.id); n.close(); };
      } catch (_) {}
    }
  }

  let actx = null;
  function unlockAudio() {
    if (!S.sound) return;
    try {
      if (!actx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        actx = new AC();
      }
      if (actx.state === 'suspended') actx.resume();
    } catch (_) {}
  }
  function chime(kind) {
    if (!S.sound || !actx || actx.state !== 'running') return;
    const t = actx.currentTime;
    const notes = kind === 'in' ? [[880, 0, 0.08], [1318.5, 0.09, 0.07]] : [[740, 0, 0.035]];
    for (const [f, d, v] of notes) {
      const o = actx.createOscillator();
      const g = actx.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + d);
      g.gain.exponentialRampToValueAtTime(v, t + d + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.3);
      o.connect(g).connect(actx.destination);
      o.start(t + d);
      o.stop(t + d + 0.32);
    }
  }
  document.addEventListener('pointerdown', unlockAudio, { capture: true });
  document.addEventListener('keydown', unlockAudio, { capture: true });

  function renderSound() {
    $('#btn-sound').setAttribute('aria-checked', String(S.sound));
  }

  function renderQr() {
    const holder = $('#qr');
    holder.textContent = '';
    if (!window.qrcode || !S.me) return;
    const q = window.qrcode(0, 'M');
    q.addData(inviteLink());
    q.make();
    const n = q.getModuleCount();
    let d = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
    holder.innerHTML = `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges" aria-hidden="true"><path d="${d}"/></svg>`;
  }

  let swReg = null;
  let installEvt = null;
  const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function renderInstall() {
    const b = $('#btn-install');
    if (isStandalone()) { b.hidden = true; return; }
    if (installEvt) { b.hidden = false; $('#install-state').textContent = ''; }
    else if (isIOS) { b.hidden = false; $('#install-state').textContent = tx('Via Share'); }
    else b.hidden = true;
  }
  const isHandheld = isIOS || /android/i.test(navigator.userAgent);
  const mustInstall = () => isHandheld && !isStandalone();
  function showInstallGate(done) {
    $('#ig-ios').hidden = !!done || !isIOS;
    $('#ig-android').hidden = !!done || isIOS || !!installEvt;
    $('#ig-install').hidden = !!done || isIOS || !installEvt;
    $('#ig-done').hidden = !done;
    showView('install');
  }
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; renderInstall(); if (currentView() === 'install') showInstallGate(); });
  window.addEventListener('appinstalled', () => { installEvt = null; renderInstall(); if (currentView() === 'install') showInstallGate(true); else toast(tx('Hush installed'), { icon: 'check' }); });
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname))) {
    navigator.serviceWorker.register('sw.js').then((r) => { swReg = r; }).catch(() => {});
    if (window.caches) {
      const meta = JSON.stringify({ body: tx('You have a new message'), lang: I18N.lang, dir: I18N.rtl ? 'rtl' : 'ltr' });
      caches.open('hush-meta').then((c) => c.put('push-text', new Response(meta, { headers: { 'Content-Type': 'application/json' } }))).catch(() => {});
    }
    let hadCtl = !!navigator.serviceWorker.controller;
    let updateReady = false;
    const safeToReload = () => !call && !rec && !voOpen && !uploads.size && !input.value.trim() &&
      !document.querySelector('.modal.open, .sheet-wrap.open, #viewer.open');
    const tryReload = () => {
      if (!updateReady || (document.visibilityState === 'visible' && !safeToReload())) return;
      updateReady = false;
      try { history.replaceState(history.state, '', location.pathname + (S.active ? '#open=' + S.active : '')); } catch (_) {}
      location.reload();
    };
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadCtl) { hadCtl = true; return; }
      updateReady = true;
      tryReload();
    });
    const checkUpdate = () => { if (swReg && swReg.update) swReg.update().catch(() => {}); };
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkUpdate(); tryReload(); });
    setInterval(() => { if (updateReady) tryReload(); else if (document.visibilityState === 'visible') checkUpdate(); }, 30000);
    navigator.serviceWorker.addEventListener('message', (e) => {
      const d = e.data || {};
      if (d.t === 'open' && typeof d.id === 'string' && S.contacts[d.id] && owner) openChat(d.id);
    });
  }

  function shake(inputEl, errEl, msg) {
    errEl.textContent = msg;
    errEl.classList.add('show');
    inputEl.classList.remove('shake');
    void inputEl.offsetWidth;
    inputEl.classList.add('shake');
    inputEl.focus({ preventScroll: true });
  }
  function clearErr(errEl) { errEl.textContent = ''; errEl.classList.remove('show'); }

  async function copyText(text, msg) {
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (_) {
      const ta = el('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      try { ok = document.execCommand('copy'); } catch (__) { ok = false; }
      ta.remove();
    }
    toast(ok ? msg : tx('Couldn’t copy'), { icon: ok ? 'check' : 'alert' });
  }

  const inviteLink = () => location.origin + location.pathname + '#to=' + S.me.id;
  async function shareMe() {
    const text = tx('Message me on Hush 🤍\nMy ID: {id}', { id: S.me.id });
    const url = inviteLink();
    if (navigator.share) {
      try { await navigator.share({ title: 'Hush', text, url }); return; } catch (e) {
        if (e && e.name === 'AbortError') return;
      }
    }
    copyText(`${text}\n${url}`, tx('Invite link copied'));
  }

  let openM = null;
  let lastFocus = null;
  function openModal(id, focusSel) {
    if (openM) closeModal(true);
    const m = $('#' + id);
    lastFocus = document.activeElement;
    m.hidden = false;
    void m.offsetWidth;
    m.classList.add('open');
    openM = m;
    const f = focusSel && $(focusSel, m);
    if (f) f.focus({ preventScroll: true });
    else {
      const first = $('.sheet button, .sheet input', m);
      if (first && !isTouch) first.focus({ preventScroll: true });
    }
  }
  function closeModal(instant) {
    const m = openM;
    if (!m) return;
    openM = null;
    m.classList.remove('open');
    if (m._onClose) { const fn = m._onClose; m._onClose = null; fn(); }
    const done = () => { if (!m.classList.contains('open')) m.hidden = true; };
    if (instant) done(); else setTimeout(done, 420);
    if (lastFocus && lastFocus.focus && !isTouch) lastFocus.focus({ preventScroll: true });
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && currentView() === 'main') {
      e.preventDefault();
      if (S.active && mqMobile.matches) closeChat();
      const qi = $('#q');
      if (!$('#search-box').hidden) qi.focus();
      return;
    }
    if (e.key !== 'Escape') return;
    if (voOpen) { closeVO(); return; }
    if (!viewer.hidden) { closeViewer(); return; }
    if (!vpop.hidden) { closeBadgePop(); return; }
    if (!ctx.hidden) { closeCtx(); return; }
    if (openM) { closeModal(); return; }
    if (!$('#emoji-panel').hidden) { closeEmoji(); return; }
    if (S.find) { closeFind(); return; }
    if (S.editing) { cancelReply(); return; }
    if (!profileEl.hidden) { closeProfile(); return; }
    if (S.reply && document.activeElement === input) { cancelReply(); return; }
    if (S.active && mqMobile.matches) closeChat();
  });

  function confirmBox(title, text, okLabel) {
    return new Promise((resolve) => {
      $('#cf-title').textContent = title;
      $('#cf-text').textContent = text;
      $('#cf-text').hidden = !text;
      const ok = $('#cf-ok');
      ok.textContent = okLabel;
      let answered = false;
      const onOk = () => { answered = true; closeModal(); };
      ok.addEventListener('click', onOk, { once: true });
      openModal('m-confirm');
      openM._onClose = () => { ok.removeEventListener('click', onOk); resolve(answered); };
    });
  }

  let rec = null;
  const REC_MAX = 15 * 60;
  const REC_RATE = 16000;
  function showRecUI(on) {
    const bar = $('#rec-bar');
    bar.hidden = !on;
    bar.classList.remove('locked');
    bar.style.removeProperty('--dx');
    $('.composer-box').classList.toggle('recording', on);
    if (on) {
      $('#rec-time').textContent = '0:00';
      const w = $('#rec-wave');
      if (!w.childElementCount) for (let i = 0; i < 36; i++) w.appendChild(el('i'));
      $$('i', w).forEach((b) => b.style.setProperty('--h', '0'));
    }
  }
  function lockRecording() {
    if (!rec) return;
    rec.held = false;
    $('#rec-bar').classList.add('locked');
  }
  function recMode() {
    if (window.MediaRecorder && MediaRecorder.isTypeSupported) {
      for (const t of ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/aac']) {
        try { if (MediaRecorder.isTypeSupported(t)) return { type: 'mr', mime: t }; } catch (_) {}
      }
    }
    if (window.AudioContext || window.webkitAudioContext) return { type: 'wav' };
    return null;
  }
  function startRecording(held) {
    if (rec || !S.active) return;
    if (!uploadsReady()) { toast(tx('Uploads aren’t available'), { icon: 'alert' }); return; }
    if (call) { toast(tx('You can’t record during a call'), { icon: 'alert' }); return; }
    const mode = recMode();
    if (!mode || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { toast(tx('Recording isn’t supported in this browser'), { icon: 'alert' }); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    let ac = null;
    try { if (AC) { ac = new AC(); const p = ac.resume(); if (p && p.catch) p.catch(() => {}); } } catch (_) { ac = null; }
    if (mode.type === 'wav' && !ac) { toast(tx('Couldn’t start recording'), { icon: 'alert' }); return; }
    stopVoice();
    const r = { chat: S.active, held, starting: true, levels: [], bufs: [], len: 0, lvl: 0, ac, rate: ac ? ac.sampleRate : 48000, mode, chunks: [] };
    rec = r;
    showRecUI(true);
    if (!held) $('#rec-bar').classList.add('locked');
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }).then((stream) => {
      if (rec !== r || r.cancelled) { stream.getTracks().forEach((t) => t.stop()); try { if (ac) ac.close(); } catch (_) {} return; }
      r.stream = stream;
      try {
        if (ac) {
          if (ac.state !== 'running') { const p = ac.resume(); if (p && p.catch) p.catch(() => {}); }
          const src = ac.createMediaStreamSource(stream);
          r.src = src;
          r.an = ac.createAnalyser();
          r.an.fftSize = 512;
          r.buf = new Uint8Array(r.an.fftSize);
          src.connect(r.an);
          if (mode.type === 'wav') {
            const proc = ac.createScriptProcessor(4096, 1, 1);
            const mute = ac.createGain();
            mute.gain.value = 0;
            proc.onaudioprocess = (e) => {
              if (r.stopped) return;
              const d = e.inputBuffer.getChannelData(0);
              r.bufs.push(new Float32Array(d));
              r.len += d.length;
            };
            src.connect(proc);
            proc.connect(mute);
            mute.connect(ac.destination);
            Object.assign(r, { proc, mute });
          }
        }
        if (mode.type === 'mr') {
          const mr = new MediaRecorder(stream, { mimeType: mode.mime, audioBitsPerSecond: 64000 });
          r.mr = mr;
          r.mime = (mr.mimeType || mode.mime).split(';')[0];
          mr.ondataavailable = (e) => { if (e.data && e.data.size) r.chunks.push(e.data); };
          mr.onstop = () => { if (r.mrDone) r.mrDone(); };
          mr.start();
        }
      } catch (_) {
        stream.getTracks().forEach((t) => t.stop());
        try { if (ac) ac.close(); } catch (e2) {}
        rec = null;
        showRecUI(false);
        toast(tx('Couldn’t start recording'), { icon: 'alert' });
        return;
      }
      r.starting = false;
      r.start = performance.now();
      r.tick = setInterval(() => recTick(r), 100);
      if (navigator.vibrate) { try { navigator.vibrate(12); } catch (_) {} }
      if (r.stopAsked !== undefined) stopRecording(r.stopAsked);
    }).catch(() => {
      if (rec === r) { rec = null; showRecUI(false); }
      try { if (ac) ac.close(); } catch (_) {}
      toast(tx('Allow microphone access for Hush in your browser settings'), { icon: 'alert', ms: 4000 });
    });
  }
  function recTick(r) {
    let lvl = 0;
    if (r.an) {
      r.an.getByteTimeDomainData(r.buf);
      let sum = 0;
      for (let i = 0; i < r.buf.length; i++) { const v = (r.buf[i] - 128) / 128; sum += v * v; }
      lvl = Math.min(1, Math.sqrt(sum / r.buf.length) * 4);
    }
    r.levels.push(lvl);
    const sec = (performance.now() - r.start) / 1000;
    $('#rec-time').textContent = fmtDur(sec);
    const bars = $$('#rec-wave i');
    const last = r.levels.slice(-bars.length);
    const off = bars.length - last.length;
    bars.forEach((b, i) => b.style.setProperty('--h', String(i < off ? 0 : last[i - off])));
    if (sec >= REC_MAX) stopRecording(true);
  }
  function stopRecording(send) {
    const r = rec;
    if (!r) return;
    if (r.starting) {
      if (send) { r.stopAsked = true; return; }
      r.cancelled = true;
      rec = null;
      showRecUI(false);
      return;
    }
    r.stopped = true;
    r.end = performance.now();
    clearInterval(r.tick);
    rec = null;
    showRecUI(false);
    const cleanup = () => {
      try { if (r.src) r.src.disconnect(); if (r.proc) r.proc.disconnect(); if (r.mute) r.mute.disconnect(); } catch (_) {}
      if (r.stream) r.stream.getTracks().forEach((t) => t.stop());
      try { if (r.ac) r.ac.close(); } catch (_) {}
    };
    if (r.mr) {
      r.mrDone = () => { r.mrDone = null; cleanup(); if (send) finishRecording(r); };
      try { if (r.mr.state !== 'inactive') r.mr.stop(); else r.mrDone(); } catch (_) { if (r.mrDone) r.mrDone(); }
      return;
    }
    cleanup();
    if (send) finishRecording(r);
  }
  function peaksFrom(levels, n) {
    if (!levels.length) return '';
    let max = 0.05;
    for (const v of levels) if (v > max) max = v;
    const out = [];
    for (let i = 0; i < n; i++) {
      const a = Math.floor((i * levels.length) / n);
      const b = Math.max(a + 1, Math.floor(((i + 1) * levels.length) / n));
      let m = 0;
      for (let j = a; j < b && j < levels.length; j++) m = Math.max(m, levels[j]);
      out.push(Math.max(1, Math.min(9, Math.round((m / max) * 9))));
    }
    return out.join('');
  }
  function encodeWav(bufs, len, rate, outRate) {
    const ratio = rate / outRate;
    const n = Math.max(1, Math.floor(len / ratio));
    const data = new DataView(new ArrayBuffer(44 + n * 2));
    const str = (o, s) => { for (let i = 0; i < s.length; i++) data.setUint8(o + i, s.charCodeAt(i)); };
    str(0, 'RIFF');
    data.setUint32(4, 36 + n * 2, true);
    str(8, 'WAVE');
    str(12, 'fmt ');
    data.setUint32(16, 16, true);
    data.setUint16(20, 1, true);
    data.setUint16(22, 1, true);
    data.setUint32(24, outRate, true);
    data.setUint32(28, outRate * 2, true);
    data.setUint16(32, 2, true);
    data.setUint16(34, 16, true);
    str(36, 'data');
    data.setUint32(40, n * 2, true);
    let bi = 0;
    let bo = 0;
    let pos = 0;
    let peak = 0;
    for (const b of bufs) for (let i = 0; i < b.length; i++) peak = Math.max(peak, Math.abs(b[i]));
    const gain = peak > 0.02 && peak < 0.5 ? Math.min(3, 0.9 / peak) : 1;
    for (let i = 0; i < n; i++) {
      const end = Math.min(len, Math.floor((i + 1) * ratio));
      let sum = 0;
      let cnt = 0;
      while (pos < end) {
        while (bi < bufs.length && bo >= bufs[bi].length) { bi++; bo = 0; }
        if (bi >= bufs.length) { pos = end; break; }
        sum += bufs[bi][bo];
        cnt++;
        bo++;
        pos++;
      }
      const v = Math.max(-1, Math.min(1, (cnt ? sum / cnt : 0) * gain));
      data.setInt16(44 + i * 2, v < 0 ? v * 0x8000 : v * 0x7fff, true);
    }
    return data.buffer;
  }
  function finishRecording(r) {
    const dur = ((r.end || performance.now()) - r.start) / 1000;
    if (dur < 0.7) { toast(tx('Hold the mic to record'), { icon: 'alert' }); return; }
    let blob;
    let mime;
    if (r.mr) {
      mime = r.mime || 'audio/mp4';
      blob = new Blob(r.chunks, { type: mime });
    } else {
      if (!r.len) { toast(tx('No sound was recorded. Check your microphone.'), { icon: 'alert' }); return; }
      mime = 'audio/wav';
      blob = new Blob([encodeWav(r.bufs, r.len, r.rate, REC_RATE)], { type: mime });
    }
    if (!blob.size) { toast(tx('No sound was recorded. Check your microphone.'), { icon: 'alert' }); return; }
    sendMedia({ kind: 'audio', chat: r.chat, blob, mime, dur, pk: peaksFrom(r.levels, 48), preview: URL.createObjectURL(blob) }, '');
  }

  let call = null;
  const CALL_RING = 45000;
  const fpsOf = (sdp) => [...String(sdp || '').matchAll(/a=fingerprint:(\S+) ([0-9A-Fa-f:]+)/g)].map((x) => (x[1] + ' ' + x[2]).toLowerCase()).sort().join('|');
  let ringTimer = 0;
  function ensureActx() {
    try {
      if (!actx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        actx = new AC();
      }
      if (actx.state === 'suspended') actx.resume();
    } catch (_) {}
    return actx;
  }
  function tone(notes) {
    const a = ensureActx();
    if (!a || a.state !== 'running') return;
    const t = a.currentTime;
    for (const [f, d, len, v] of notes) {
      const o = a.createOscillator();
      const g = a.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + d);
      g.gain.exponentialRampToValueAtTime(v, t + d + 0.02);
      g.gain.setValueAtTime(v, t + d + len - 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + len);
      o.connect(g).connect(a.destination);
      o.start(t + d);
      o.stop(t + d + len + 0.02);
    }
  }
  function ringtone(on) {
    clearInterval(ringTimer);
    ringTimer = 0;
    if (!on) return;
    const play = () => {
      tone([[784, 0, 0.18, 0.12], [988, 0.2, 0.18, 0.12], [784, 0.6, 0.18, 0.12], [988, 0.8, 0.18, 0.12]]);
      if (navigator.vibrate) { try { navigator.vibrate([250, 150, 250]); } catch (_) {} }
    };
    play();
    ringTimer = setInterval(play, 2800);
  }
  function ringback(on) {
    clearInterval(ringTimer);
    ringTimer = 0;
    if (!on) return;
    const play = () => tone([[440, 0, 1.1, 0.05], [480, 0, 1.1, 0.04]]);
    play();
    ringTimer = setInterval(play, 3600);
  }

  function getMedia(video) {
    return navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      video: video ? { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } } : false,
    });
  }
  function setTracks(on) {
    if (!call || !call.local) return;
    for (const t of call.local.getAudioTracks()) t.enabled = on && !call.muted;
    for (const t of call.local.getVideoTracks()) t.enabled = on && !call.camOff;
  }
  async function canFlip() {
    try { return (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'videoinput').length > 1; } catch (_) { return false; }
  }

  async function startCall(video) {
    const id = S.active;
    if (!id) return;
    if (S.contacts[id] && S.contacts[id].req) { toast(tx('You can call once your request is accepted'), { icon: 'lock' }); return; }
    if (isHidden(id)) { toast(NOT_FOUND, { icon: 'alert' }); return; }
    if (call) { toast(tx('You’re already in a call'), { icon: 'alert' }); return; }
    if (keyChange.has(id)) { toast(tx('Verify their security code first'), { icon: 'alert' }); return; }
    if (!isOpen(id)) { dial(id); toast(tx('They’re offline right now. Try again later.'), { icon: 'alert' }); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { toast(tx('Calls aren’t supported in this browser'), { icon: 'alert' }); return; }
    if (rec) stopRecording(false);
    stopVoice();
    ensureActx();
    let local;
    try { local = await getMedia(video); } catch (_) {
      toast(video ? tx('Allow camera and microphone access for Hush') : tx('Allow microphone access for Hush'), { icon: 'alert' });
      return;
    }
    if (call || !isOpen(id)) { local.getTracks().forEach((t) => t.stop()); if (!call) toast(tx('Lost connection'), { icon: 'alert' }); return; }
    call = { id, cid: rand(16, ALPHABET), video, dir: 'out', state: 'ringing', local, muted: false, camOff: false, facing: 'user' };
    call.canFlip = video && await canFlip();
    setTracks(false);
    sendTo(id, { t: 'call', cid: call.cid, video: !!video });
    const cur = call;
    cur.timer = setTimeout(() => { if (call === cur && cur.state === 'ringing') endCall('noanswer', true); }, CALL_RING);
    showCall();
    ringback(true);
  }

  function onCallSignal(id, d) {
    const mine = call && call.id === id && call.cid === d.cid;
    switch (d.t) {
      case 'call': incomingCall(id, d); break;
      case 'call-ok': if (mine && call.dir === 'out' && call.state === 'ringing') connectCall(); break;
      case 'call-no': if (mine) endCall(d.busy ? 'busy' : 'declined', false); break;
      case 'call-end': if (mine) endCall('ended', false); break;
      case 'call-fp': if (mine && typeof d.fp === 'string') { call.theirFp = d.fp.slice(0, 2000); verifyCall(); } break;
      case 'call-st': if (mine) { call.remoteCam = d.cam !== false; renderCall(); } break;
      default: break;
    }
  }

  function incomingCall(id, d) {
    if (typeof d.cid !== 'string' || !/^[A-Z2-9]{16}$/.test(d.cid)) return;
    if (call) {
      if (call.id === id && call.dir === 'out' && call.state === 'ringing' && S.me.id > id) {
        const mine = call;
        call = null;
        clearTimeout(mine.timer);
        ringback(false);
        if (mine.local) mine.local.getTracks().forEach((t) => t.stop());
      } else if (call.id === id && call.dir === 'out' && call.state === 'ringing') {
        return;
      } else {
        sendTo(id, { t: 'call-no', cid: d.cid, busy: 1 });
        addCallMsg(id, { video: !!d.video, dir: 'in', missed: true });
        return;
      }
    }
    ensureContact(id);
    call = { id, cid: d.cid, video: !!d.video, dir: 'in', state: 'incoming', muted: false, camOff: false, facing: 'user' };
    const cur = call;
    cur.timer = setTimeout(() => {
      if (call !== cur || cur.state !== 'incoming') return;
      sendTo(id, { t: 'call-no', cid: cur.cid });
      endCall('missed', false);
    }, CALL_RING);
    showCall();
    ringtone(true);
    if (document.visibilityState !== 'visible') notify(S.contacts[id], d.video ? tx('Incoming video call') : tx('Incoming voice call'));
  }

  async function acceptCall() {
    const cur = call;
    if (!cur || cur.state !== 'incoming') return;
    ringtone(false);
    clearTimeout(cur.timer);
    cur.state = 'connecting';
    renderCall();
    try { cur.local = await getMedia(cur.video); } catch (_) {
      if (call !== cur) return;
      sendTo(cur.id, { t: 'call-no', cid: cur.cid });
      endCall('nomedia', false);
      toast(cur.video ? tx('Allow camera and microphone access for Hush') : tx('Allow microphone access for Hush'), { icon: 'alert' });
      return;
    }
    if (call !== cur) { cur.local.getTracks().forEach((t) => t.stop()); return; }
    cur.canFlip = cur.video && await canFlip();
    setTracks(false);
    attachLocal();
    renderCall();
    cur.timer = setTimeout(() => { if (call === cur && cur.state !== 'active') endCall('failed', true); }, 30000);
    sendTo(cur.id, { t: 'call-ok', cid: cur.cid });
  }

  function declineCall() {
    if (!call || call.state !== 'incoming') return;
    sendTo(call.id, { t: 'call-no', cid: call.cid });
    endCall('declined-me', false);
  }

  function connectCall() {
    const cur = call;
    clearTimeout(cur.timer);
    ringback(false);
    cur.state = 'connecting';
    renderCall();
    let mc = null;
    try { mc = peer && peer.call(CFG.prefix + cur.id, cur.local, { metadata: { cid: cur.cid } }); } catch (_) { mc = null; }
    if (!mc) { endCall('failed', true); return; }
    wireMc(mc);
    cur.timer = setTimeout(() => { if (call === cur && cur.state !== 'active') endCall('failed', true); }, 30000);
  }

  function onIncomingMedia(mc) {
    const id = idFromPeer(mc.peer);
    const cid = mc.metadata && mc.metadata.cid;
    if (!call || call.id !== id || call.dir !== 'in' || call.state !== 'connecting' || cid !== call.cid || call.mc || !call.local) {
      try { mc.close(); } catch (_) {}
      return;
    }
    wireMc(mc);
    mc.answer(call.local);
  }

  function wireMc(mc) {
    const cur = call;
    cur.mc = mc;
    mc.on('stream', (remote) => {
      if (call !== cur || cur.remote) return;
      cur.remote = remote;
      attachRemote();
      sendFp();
    });
    mc.on('close', () => { if (call === cur) endCall('ended', true); });
    mc.on('error', () => { if (call === cur) endCall('failed', true); });
    const pc = mc.peerConnection;
    if (pc) pc.addEventListener('connectionstatechange', () => { if (call === cur && pc.connectionState === 'failed') endCall('failed', true); });
  }

  function sendFp() {
    const cur = call;
    if (!cur || cur.fpSent) return;
    const pc = cur.mc && cur.mc.peerConnection;
    const fp = pc && pc.localDescription ? fpsOf(pc.localDescription.sdp) : '';
    if (!fp) { setTimeout(() => { if (call === cur) sendFp(); }, 200); return; }
    cur.fpSent = true;
    sendTo(cur.id, { t: 'call-fp', cid: cur.cid, fp });
    verifyCall();
  }

  function verifyCall() {
    const cur = call;
    if (!cur || !cur.theirFp || !cur.fpSent || cur.state === 'active') return;
    const pc = cur.mc && cur.mc.peerConnection;
    const remoteFp = pc && pc.remoteDescription ? fpsOf(pc.remoteDescription.sdp) : '';
    if (!remoteFp) { setTimeout(() => { if (call === cur) verifyCall(); }, 200); return; }
    if (remoteFp !== cur.theirFp) {
      toast(tx('Call stopped: we couldn’t confirm it was end-to-end encrypted'), { icon: 'alert', ms: 6000 });
      endCall('insecure', true);
      return;
    }
    clearTimeout(cur.timer);
    cur.state = 'active';
    cur.startAt = Date.now();
    setTracks(true);
    $('#call-remote').muted = false;
    $('#call-audio').muted = false;
    cur.tick = setInterval(renderCallTime, 1000);
    renderCall();
    if (cur.video && cur.camOff) sendTo(cur.id, { t: 'call-st', cid: cur.cid, cam: false });
  }

  function endCall(why, tell) {
    const cur = call;
    if (!cur) return;
    call = null;
    clearTimeout(cur.timer);
    clearInterval(cur.tick);
    ringtone(false);
    if (tell && isOpen(cur.id)) sendTo(cur.id, { t: 'call-end', cid: cur.cid });
    if (cur.mc) { try { cur.mc.close(); } catch (_) {} }
    if (cur.local) cur.local.getTracks().forEach((t) => t.stop());
    const dur = cur.startAt ? Math.round((Date.now() - cur.startAt) / 1000) : 0;
    const missed = !cur.startAt && cur.dir === 'in' && (why === 'missed' || why === 'ended');
    const reason = why === 'ended' && !cur.startAt && cur.dir === 'out' ? 'cancel' : why;
    addCallMsg(cur.id, { video: cur.video, dir: cur.dir, dur, answered: !!cur.startAt, missed, why: reason });
    hideCall(cur, why);
  }

  function callLabel(m) {
    const k = m.call || {};
    const kind = k.v ? tx('Video call') : tx('Voice call');
    if (k.x) return k.v ? tx('Missed video call') : tx('Missed voice call');
    if (k.d || k.a) return kind + ' · ' + fmtDur(k.d);
    const why = { declined: tx('Declined'), 'declined-me': tx('You declined'), busy: tx('Busy'), noanswer: tx('No answer'), insecure: tx('Stopped for security'), failed: tx('Couldn’t connect'), nomedia: tx('No microphone'), cancel: tx('Cancelled') }[k.w] || tx('Not completed');
    return kind + ' · ' + why;
  }

  function addCallMsg(id, info) {
    const c = ensureContact(id);
    const m = { id: msgId(), me: info.dir === 'out', ts: Date.now(), text: '', sys: 'call', st: 'read', seen: true, rr: true, call: { v: info.video ? 1 : 0, d: info.dur || 0, a: info.answered ? 1 : 0, x: info.missed ? 1 : 0, w: info.why || '' } };
    if (info.missed && !isViewing(id)) {
      c.unread = (c.unread || 0) + 1;
      notify(c, callLabel(m));
    }
    const list = msgsOf(id);
    list.push(m);
    trim(list);
    saveMsgs(id);
    c.last = { text: (m.call.v ? '📹 ' : '📞 ') + callLabel(m), me: m.me, ts: m.ts };
    c.updated = Date.now();
    saveContacts();
    if (S.active === id) appendMessage(m);
    renderList();
    updateTitle();
  }

  function callRow(m) {
    const row = el('div', 'msg sys-row' + (m.call && m.call.x ? ' missed' : ''));
    row.dataset.id = m.id;
    const k = m.call || {};
    const res = k.x ? '' : (k.a || k.d) ? ' answered' : (k.w === 'declined' || k.w === 'declined-me') ? ' declined' : '';
    const pill = el('button', 'call-pill' + res);
    pill.type = 'button';
    pill.dataset.recall = m.call && m.call.v ? 'video' : 'voice';
    pill.setAttribute('aria-label', callLabel(m) + ', ' + tx('tap to call back'));
    pill.innerHTML = svg(m.call && m.call.v ? 'video' : 'phone');
    pill.appendChild(el('span', null, (m.me ? '↗ ' : '↙ ') + callLabel(m)));
    pill.appendChild(el('time', null, fTime.format(m.ts)));
    row.appendChild(pill);
    return row;
  }

  const callEl = $('#call');
  function showCall() {
    callEl.hidden = false;
    callEl.classList.remove('ending');
    callEl.classList.toggle('video', !!call.video);
    renderCall();
    attachLocal();
    void callEl.offsetWidth;
    callEl.classList.add('open');
  }
  function hideCall(cur, why) {
    $('#call-state').textContent = why === 'insecure' ? tx('Stopped for security') : why === 'busy' ? tx('Busy') : why === 'declined' ? tx('Declined') : tx('Call ended');
    callEl.classList.add('ending');
    $('#call-incoming').hidden = true;
    $('#call-actions').hidden = true;
    setTimeout(() => {
      if (call) return;
      callEl.classList.remove('open');
      setTimeout(() => {
        if (call) return;
        callEl.hidden = true;
        for (const v of [$('#call-remote'), $('#call-local'), $('#call-audio')]) { v.srcObject = null; }
      }, 420);
    }, 1100);
  }
  function renderCall() {
    if (!call) return;
    const c = S.contacts[call.id];
    setAvatar($('#call-avatar'), c);
    $('#call-name').textContent = nameOf(c);
    const st = {
      ringing: tx('Ringing…'),
      incoming: call.video ? tx('Incoming video call') : tx('Incoming voice call'),
      connecting: tx('Connecting securely…'),
      active: fmtDur((Date.now() - (call.startAt || Date.now())) / 1000),
    }[call.state];
    $('#call-state').textContent = st || '';
    callEl.dataset.state = call.state;
    callEl.classList.toggle('remote-on', !!(call.video && call.state === 'active' && call.remoteCam !== false));
    const mute = $('#call-mute');
    mute.classList.toggle('off', !!call.muted);
    mute.setAttribute('aria-pressed', String(!!call.muted));
    const cam = $('#call-cam');
    cam.hidden = !call.video;
    cam.classList.toggle('off', !!call.camOff);
    cam.setAttribute('aria-pressed', String(!!call.camOff));
    $('#call-flip').hidden = !call.video || !call.canFlip;
    $('#call-incoming').hidden = call.state !== 'incoming';
    $('#call-actions').hidden = call.state === 'incoming';
    $('#call-accept').innerHTML = svg(call.video ? 'video' : 'phone');
  }
  function renderCallTime() {
    if (call && call.state === 'active') $('#call-state').textContent = fmtDur((Date.now() - call.startAt) / 1000);
  }
  function attachLocal() {
    const v = $('#call-local');
    if (call && call.video && call.local) { v.srcObject = call.local; v.hidden = false; v.play().catch(() => {}); } else { v.srcObject = null; v.hidden = true; }
  }
  function attachRemote() {
    if (!call || !call.remote) return;
    const target = call.video ? $('#call-remote') : $('#call-audio');
    target.muted = true;
    target.srcObject = call.remote;
    target.play().catch(() => {});
  }
  function toggleMute() {
    if (!call) return;
    call.muted = !call.muted;
    setTracks(call.state === 'active');
    renderCall();
  }
  function toggleCam() {
    if (!call || !call.video) return;
    call.camOff = !call.camOff;
    setTracks(call.state === 'active');
    if (call.state === 'active') sendTo(call.id, { t: 'call-st', cid: call.cid, cam: !call.camOff });
    renderCall();
  }
  async function flipCam() {
    const cur = call;
    if (!cur || !cur.video || !cur.local) return;
    const facing = cur.facing === 'user' ? 'environment' : 'user';
    let s = null;
    try { s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { exact: facing } } }); } catch (_) {
      try { s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing } }); } catch (e) { toast(tx('Couldn’t switch camera'), { icon: 'alert' }); return; }
    }
    const nt = s.getVideoTracks()[0];
    if (!nt || call !== cur) { s.getTracks().forEach((t) => t.stop()); return; }
    const old = cur.local.getVideoTracks()[0];
    const pc = cur.mc && cur.mc.peerConnection;
    const sender = pc && pc.getSenders().find((x) => x.track && x.track.kind === 'video');
    try { if (sender) await sender.replaceTrack(nt); } catch (_) {}
    if (old) { cur.local.removeTrack(old); old.stop(); }
    cur.local.addTrack(nt);
    nt.enabled = cur.state === 'active' && !cur.camOff;
    cur.facing = facing;
    attachLocal();
  }
  linkHooks.lost.push((id) => {
    if (call && call.id === id && (call.state === 'ringing' || call.state === 'incoming')) endCall('failed', false);
  });

  function applyTheme() {
    document.documentElement.dataset.theme = 'dark';
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = '#000000';
  }

  const pushConfigured = () => !!(CFG.push && CFG.push.publicKey && CFG.push.worker && DB);
  const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const needsInstall = () => isIOS && !isStandalone();

  function renderNotify() {
    const st = $('#notify-state');
    if (needsInstall()) { st.textContent = tx('Install the app first'); return; }
    if (!('Notification' in window)) { st.textContent = tx('Not supported'); return; }
    st.textContent = Notification.permission === 'granted' ? tx('On')
      : Notification.permission === 'denied' ? tx('Blocked in browser') : tx('Turn on');
  }

  function renderNotifCard() {
    const card = $('#notif-card');
    const show = !!S.me && pushConfigured() && pushSupported() && Notification.permission === 'default' &&
      !needsInstall() && !store.get('notifDismissed', false) && Object.keys(S.contacts).length > 0;
    card.hidden = !show;
  }

  const b64urlToU8 = (s2) => {
    const pad = '='.repeat((4 - (s2.length % 4)) % 4);
    return Uint8Array.from(atob((s2 + pad).replace(/-/g, '+').replace(/_/g, '/')), (ch) => ch.charCodeAt(0));
  };

  async function ensurePush() {
    if (!pushConfigured() || !pushSupported() || !S.me || !owner) return false;
    if (Notification.permission !== 'granted') return false;
    try {
      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64urlToU8(CFG.push.publicKey) });
      }
      const json = sub.toJSON();
      const sig = hashStr(S.me.id + json.endpoint);
      if (store.get('pushSaved', '') === sig) return true;
      await db('PUT', `push/${S.me.id}`, { endpoint: json.endpoint, keys: json.keys, t: Date.now() });
      store.set('pushSaved', sig);
      return true;
    } catch (e) {
      console.warn('rawaq: push subscription failed', e);
      return false;
    }
  }

  async function enableNotifications() {
    if (needsInstall()) {
      toast(tx('Add Hush to your Home Screen first'), { icon: 'alert', ms: 4000 });
      return;
    }
    if (!('Notification' in window)) { toast(tx('Your browser doesn’t support notifications'), { icon: 'alert' }); return; }
    if (Notification.permission === 'default') {
      try { await Notification.requestPermission(); } catch (_) {}
    } else if (Notification.permission === 'denied') {
      toast(tx('Notifications are blocked in your browser'), { icon: 'alert' });
    }
    if (Notification.permission === 'granted') {
      const ok = await ensurePush();
      toast(tx('Notifications on'), { icon: 'check' });
    }
    renderNotify();
    renderNotifCard();
  }

  function fitViewport() {
    const vv = window.visualViewport;
    const root = document.documentElement;
    const phone = /iphone|ipod/i.test(navigator.userAgent);
    let raf = 0;
    let lastH = 0;
    let fullH = 0;
    let fullW = 0;
    let kbOpen = false;
    let mode = 'idle';
    let until = 0;
    let animT = 0;
    let preTap = false;
    const isField = (a) => !!a && (a.tagName === 'TEXTAREA' || a.isContentEditable || (a.tagName === 'INPUT' && !/^(checkbox|radio|button|submit|reset|file|range|color|image|hidden)$/i.test(a.type)));
    const typing = () => isField(document.activeElement);
    const kbKey = () => 'rawaq.kb.' + Math.round(window.innerWidth);
    const kbGet = () => { try { return Number(localStorage.getItem(kbKey())) || 0; } catch (_) { return 0; } };
    const kbPut = (k) => { try { if (Math.abs(kbGet() - k) > 2) localStorage.setItem(kbKey(), String(k)); } catch (_) {} };
    const setH = (h, ms) => {
      if (h === lastH) return;
      lastH = h;
      const sc = document.getElementById('scroller');
      const keep = !!(sc && sc.clientHeight && sc.scrollHeight - sc.scrollTop - sc.clientHeight < 140);
      clearTimeout(animT);
      if (ms) {
        root.style.setProperty('--kb-ms', ms + 'ms');
        root.classList.add('kb-anim');
        animT = setTimeout(() => root.classList.remove('kb-anim'), ms + 80);
      } else root.classList.remove('kb-anim');
      root.style.setProperty('--app-h', h + 'px');
      if (keep) {
        sc.scrollTop = sc.scrollHeight;
        requestAnimationFrame(() => { sc.scrollTop = sc.scrollHeight; });
        if (ms) setTimeout(() => { sc.scrollTop = sc.scrollHeight; }, ms + 40);
      }
    };
    let lockY = 0;
    const lockStart = (e) => { if (e.touches[0]) lockY = e.touches[0].clientY; };
    const lockMove = (e) => {
      if (!e.cancelable || e.touches.length !== 1) return;
      const y = e.touches[0].clientY;
      const dy = y - lockY;
      lockY = y;
      for (let n = e.target instanceof Element ? e.target : null; n && n !== document.body; n = n.parentElement) {
        if (n.scrollHeight <= n.clientHeight + 1) continue;
        const oy = getComputedStyle(n).overflowY;
        if (oy !== 'auto' && oy !== 'scroll') continue;
        if ((dy > 0 && n.scrollTop <= 0) || (dy < 0 && n.scrollTop + n.clientHeight >= n.scrollHeight - 1)) e.preventDefault();
        return;
      }
      e.preventDefault();
    };
    const setKb = (on) => {
      if (on === kbOpen) return;
      kbOpen = on;
      root.classList.toggle('kb', on);
      if (!isIOS) return;
      if (on) {
        document.addEventListener('touchstart', lockStart, { passive: true, capture: true });
        document.addEventListener('touchmove', lockMove, { passive: false, capture: true });
      } else {
        document.removeEventListener('touchstart', lockStart, { capture: true });
        document.removeEventListener('touchmove', lockMove, { capture: true });
      }
    };
    const apply = () => {
      raf = 0;
      const now = performance.now();
      const w = Math.round(window.innerWidth);
      const h = Math.round(vv ? vv.height : window.innerHeight);
      const t = typing();
      if (w !== fullW) { fullW = w; fullH = h; if (mode !== 'pre') mode = 'idle'; }
      const shrunk = fullH - h > 120;
      if (shrunk && t) {
        const smooth = mode === 'pre' && Math.abs(h - lastH) < 200;
        mode = 'open';
        kbPut(fullH - h);
        setKb(true);
        setH(h, smooth ? 180 : 0);
      } else if (shrunk) {
        if (!(mode === 'closing' && now < until)) { mode = 'idle'; setKb(false); setH(h, 0); }
      } else if (mode === 'pre' && now < until) {
        if (h > fullH) fullH = h;
      } else {
        if (mode === 'pre' && t && preTap) kbPut(1);
        fullH = t ? Math.max(fullH, h) : h;
        mode = 'idle';
        setKb(false);
        setH(h, 0);
      }
      if (vv && vv.offsetTop > 0) window.scrollTo(0, 0);
    };
    const set = () => { if (!raf) raf = requestAnimationFrame(apply); };
    apply();
    (vv || window).addEventListener('resize', set);
    if (vv) vv.addEventListener('scroll', set);
    if (!isIOS) return;
    let tapAt = 0;
    document.addEventListener('touchend', (e) => { if (e.target && e.target.id === 'input') tapAt = performance.now(); }, { passive: true, capture: true });
    document.addEventListener('focusin', (e) => {
      const el = e.target;
      if (!el || el.id !== 'input' || kbOpen || mode === 'open') return;
      if (window.innerWidth > window.innerHeight) return;
      let k = kbGet();
      if (k === 1) return;
      if (!k && phone) k = Math.round((window.screen && screen.height ? screen.height : fullH) * 0.43);
      if (!k || fullH - k < 200) return;
      mode = 'pre';
      until = performance.now() + 1000;
      preTap = performance.now() - tapAt < 800;
      setKb(true);
      setH(fullH - k, 0);
      void document.body.offsetHeight;
      setTimeout(set, 1050);
    }, true);
    document.addEventListener('focusout', () => setTimeout(() => {
      if (typing() || !kbOpen) return;
      mode = 'closing';
      until = performance.now() + 900;
      setKb(false);
      setH(fullH, 300);
      setTimeout(set, 950);
    }, 0));
  }

  function privacyShield() {
    const root = document.documentElement;
    let outT = 0;
    const away = () => {
      clearTimeout(outT);
      root.classList.remove('away-out');
      root.classList.add('away');
    };
    const back = () => {
      if (!root.classList.contains('away') || document.visibilityState === 'hidden') return;
      root.classList.remove('away');
      root.classList.add('away-out');
      clearTimeout(outT);
      outT = setTimeout(() => root.classList.remove('away-out'), 220);
    };
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') away(); else back(); });
    window.addEventListener('pagehide', away);
    window.addEventListener('pageshow', back);
    window.addEventListener('focus', back);
    if (isTouch) window.addEventListener('blur', away);
    document.addEventListener('pointerdown', back, true);
    if (!isTouch) return;
    let edge = null;
    document.addEventListener('touchstart', (e) => {
      const t = e.touches[0];
      edge = null;
      if (!t || e.touches.length > 1) return;
      const H = window.visualViewport ? window.visualViewport.height : window.innerHeight;
      if (t.clientY < 28) edge = { y: t.clientY, dir: 1 };
      else if (t.clientY > H - 36 && !root.classList.contains('kb')) edge = { y: t.clientY, dir: -1 };
      else back();
    }, { passive: true, capture: true });
    document.addEventListener('touchmove', (e) => {
      const t = e.touches[0];
      if (edge && t && (t.clientY - edge.y) * edge.dir > 16) away();
    }, { passive: true, capture: true });
    document.addEventListener('touchcancel', () => { if (edge) away(); edge = null; }, { passive: true, capture: true });
    document.addEventListener('touchend', () => { edge = null; }, { passive: true, capture: true });
  }

  let intent = null;
  let openIntent = null;
  function readIntent() {
    const all = location.hash + '&' + location.search;
    const m = /(?:^|[#&?])to=([A-Za-z0-9-]{4,40})/.exec(all);
    const o = /(?:^|[#&?])open=([A-Za-z0-9]{4,12})/.exec(all);
    if (!m && !o) return;
    if (m) intent = normalizeId(m[1]);
    if (o) openIntent = normalizeId(o[1]);
    history.replaceState(history.state, '', location.pathname);
  }
  function consumeIntent() {
    if (!S.me || !owner || currentView() !== 'main') return;
    if (openIntent) {
      const oid = openIntent;
      openIntent = null;
      if (S.contacts[oid]) openChat(oid);
    }
    if (!intent) return;
    const id = intent;
    intent = null;
    const err = startChatWith(id);
    if (err) toast(err, { icon: 'alert' });
  }

  function startChatWith(raw) {
    const id = normalizeId(raw);
    if (!id) return tx('Enter your friend’s ID');
    if (!isValidId(id)) return tx('That ID isn’t valid. It’s {n} letters and numbers.', { n: ID_LEN });
    if (id === S.me.id) return tx('That’s your own ID');
    const ex = S.contacts[id];
    if (ex && ex.req === 'in') { acceptReq(id); openChat(id); return null; }
    if (!ex) {
      S.contacts[id] = { id, name: '', unread: 0, last: null, updated: Date.now(), seen: 0, req: 'new' };
      saveContacts();
      renderList();
    }
    openChat(id);
    return null;
  }

  function bind() {
    $('#in-name').addEventListener('input', () => clearErr($('#welcome-err')));
    $('#f-welcome').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = cleanName($('#in-name').value);
      if (!name) { shake($('#in-name'), $('#welcome-err'), tx('Enter your name first')); return; }
      S.me = { id: genId(), name, created: Date.now() };
      store.set('profile', S.me);
      $('#in-name').blur();
      renderMe();
      renderIdCode();
      showView('id');
      netStart();
    });
    $('#btn-enter').addEventListener('click', () => {
      renderList();
      showView('main');
      consumeIntent();
    });

    document.addEventListener('click', (e) => {
      if (!S.me) return;
      if (e.target.closest('[data-copy-id]')) copyText(S.me.id, tx('Your ID was copied'));
      else if (e.target.closest('[data-share]')) shareMe();
      else if (e.target.closest('[data-qr]')) { renderQr(); openModal('m-qr'); }
    });

    $('#banner-act').addEventListener('click', () => { if (S.active) openSafety(S.active); });
    $('#btn-find').addEventListener('click', () => { closeModal(true); openFind(); });
    $('#btn-voice').addEventListener('click', () => startCall(false));
    $('#btn-video').addEventListener('click', () => startCall(true));
    $('#call-accept').addEventListener('click', acceptCall);
    $('#call-decline').addEventListener('click', declineCall);
    $('#call-end').addEventListener('click', () => { if (call) endCall(call.state === 'active' ? 'ended' : 'cancel', true); });
    $('#call-mute').addEventListener('click', toggleMute);
    $('#call-cam').addEventListener('click', toggleCam);
    $('#call-flip').addEventListener('click', flipCam);
    const mic = $('#btn-mic');
    let micDown = null;
    mic.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || rec) return;
      e.preventDefault();
      micDown = { x: e.clientX, t: Date.now() };
      try { mic.setPointerCapture(e.pointerId); } catch (_) {}
      startRecording(true);
    });
    const micMove = (x) => {
      if (!micDown || !rec) return;
      const dx = Math.abs(x - micDown.x);
      $('#rec-bar').style.setProperty('--dx', Math.min(120, dx) + 'px');
      if (dx > 110) { micDown = null; stopRecording(false); toast(tx('Recording cancelled'), { icon: 'trash' }); }
    };
    const micUp = () => {
      if (!micDown) return;
      const quick = Date.now() - micDown.t < 450;
      micDown = null;
      if (!rec) return;
      if (quick || rec.starting) { lockRecording(); return; }
      stopRecording(true);
    };
    window.addEventListener('pointermove', (e) => micMove(e.clientX), { passive: true });
    window.addEventListener('touchmove', (e) => { if (micDown && e.touches[0]) micMove(e.touches[0].clientX); }, { passive: true });
    window.addEventListener('pointerup', micUp, true);
    window.addEventListener('touchend', micUp, true);
    window.addEventListener('pointercancel', () => { if (micDown) { micDown = null; lockRecording(); } }, true);
    window.addEventListener('blur', () => { if (micDown) { micDown = null; lockRecording(); } });
    mic.addEventListener('contextmenu', (e) => e.preventDefault());
    mic.addEventListener('click', (e) => { if (e.detail === 0 && !rec) startRecording(false); });
    $('#rec-cancel').addEventListener('click', () => stopRecording(false));
    $('#rec-send').addEventListener('click', () => stopRecording(true));
    $('#find-q').addEventListener('input', () => runFind(false));
    $('#find-q').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); stepFind(e.shiftKey ? 1 : -1); }
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeFind(); }
    });
    $('#find-up').addEventListener('click', () => stepFind(-1));
    $('#find-down').addEventListener('click', () => stepFind(1));
    $('#find-x').addEventListener('click', closeFind);
    $('#pin-open').addEventListener('click', () => { const c = S.contacts[S.active]; if (c && c.pin) jumpTo(c.pin); });
    $('#pin-x').addEventListener('click', () => { if (S.active) setPin(S.active, ''); });
    $('#btn-starred').addEventListener('click', openStarred);
    $('#fw-list').addEventListener('change', () => {
      const n = $$('#fw-list input:checked').length;
      $('#fw-send').disabled = !n;
      $('#fw-send').textContent = n > 1 ? tx('Send to {n}', { n }) : tx('Send');
    });
    $('#f-forward').addEventListener('submit', (e) => {
      e.preventDefault();
      const ids = $$('#fw-list input:checked').map((x) => x.value);
      if (!ids.length) return;
      closeModal();
      forwardTo(ids);
    });
    $('#pf-safety').addEventListener('click', () => { if (S.active) openSafety(S.active); });
    $('#pf-dm').addEventListener('click', openDm);
    $('#btn-dm').addEventListener('click', () => { closeModal(true); openDm(); });
    $('#btn-requests').addEventListener('click', openRequests);
    $('#btn-new-group').addEventListener('click', () => openGroupPicker('create'));
    $('#in-gsearch').addEventListener('input', renderGroupPicker);
    $('#in-gtitle').addEventListener('input', updateGroupPicker);
    $('#f-gnew').addEventListener('submit', (e) => {
      e.preventDefault();
      const ids = [...gpSel];
      if (gpMode === 'add') {
        if (!ids.length || !gpFor) return;
        const gid = gpFor;
        closeModal(true);
        addMembers(gid, ids);
        toast(tx('Added to the group'), { icon: 'check' });
        return;
      }
      if (ids.length < 2) return;
      const gid = createGroup($('#in-gtitle').value, ids);
      closeModal(true);
      openChat(gid);
    });
    $('#f-gname').addEventListener('submit', (e) => {
      e.preventDefault();
      if (giFor && renameGroup(giFor, $('#in-gname').value)) toast(tx('Group name saved'), { icon: 'check' });
      $('#in-gname').blur();
    });
    $('#gi-add').addEventListener('click', () => { const gid = giFor; closeModal(true); openGroupPicker('add', gid); });
    $('#gi-leave').addEventListener('click', async () => {
      const gid = giFor;
      const ok = await confirmBox(tx('Leave this group?'), tx('You won’t get new messages from this group.'), tx('Leave'));
      if (!ok || !gid) return;
      await leaveGroup(gid);
      toast(tx('You left the group'), { icon: 'check' });
    });
    $('#gi-delete').addEventListener('click', async () => {
      const gid = giFor;
      const ok = await confirmBox(tx('Delete this chat?'), '', tx('Delete'));
      if (!ok || !gid) return;
      dropContact(gid);
      toast(tx('Chat deleted'), { icon: 'check' });
    });
    $('#btn-lang').addEventListener('click', () => { closeModal(true); openLang(); });
    $('#btn-lang-welcome').addEventListener('click', openLang);
    renderLang();
    $('#btn-req-send').addEventListener('click', () => { if (S.active) sendReq(S.active); });
    $('#btn-req-cancel').addEventListener('click', () => { if (S.active) cancelReq(S.active); });
    $('#sf-verify').addEventListener('click', () => {
      const id = safetyFor;
      if (!id) return;
      if (keyChange.has(id)) {
        acceptNewKey(id).then(() => { renderSafety(); renderShield(); });
        toast(tx('New security code accepted'), { icon: 'check' });
        return;
      }
      if (pins[id]) {
        pins[id].ok = !pins[id].ok;
        savePins();
        if (pins[id].ok) toast(tx('Security code verified'), { icon: 'check' });
      }
      renderSafety();
      renderShield();
    });
    $('#btn-me').addEventListener('click', () => {
      renderStarCount();
      $('#in-rename').value = S.me.name;
      renderBlocked();
      renderNotify();
      renderSound();
      renderInstall();
      openModal('m-me');
    });
    $('#net').addEventListener('click', () => {
      if (S.net === 'online') return;
      stopped = false;
      reconnectNow(true);
    });
    $('#btn-new').addEventListener('click', () => {
      $('#in-peer').value = '';
      clearErr($('#new-err'));
      openModal('m-new', '#in-peer');
    });

    const peerIn = $('#in-peer');
    peerIn.addEventListener('input', () => {
      clearErr($('#new-err'));
      const raw = peerIn.value;
      if (/to=|rawaq/i.test(raw)) peerIn.value = normalizeId(raw);
      else peerIn.value = raw.toUpperCase().replace(/[^A-Z0-9\u0660-\u0669]/g, '');
    });
    $('#f-new').addEventListener('submit', (e) => {
      e.preventDefault();
      const err = startChatWith(peerIn.value);
      if (err) { shake(peerIn, $('#new-err'), err); return; }
      closeModal();
    });
    const pasteBtn = $('#btn-paste');
    if (!(navigator.clipboard && navigator.clipboard.readText)) pasteBtn.hidden = true;
    pasteBtn.addEventListener('click', async () => {
      try {
        const t = await navigator.clipboard.readText();
        peerIn.value = normalizeId(t).slice(0, 12);
        clearErr($('#new-err'));
        peerIn.focus({ preventScroll: true });
      } catch (_) {
        toast(tx('Couldn’t paste'), { icon: 'alert' });
      }
    });

    $('#f-rename').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = cleanName($('#in-rename').value);
      if (!name) { $('#in-rename').classList.add('shake'); setTimeout(() => $('#in-rename').classList.remove('shake'), 500); return; }
      if (name === S.me.name) { closeModal(); return; }
      S.me.name = name;
      store.set('profile', S.me);
      renderMe();
      broadcastHello();
      toast(tx('Name saved'), { icon: 'check' });
      closeModal();
    });
    $('#btn-sound').addEventListener('click', () => {
      S.sound = !S.sound;
      store.set('sound', S.sound);
      renderSound();
      if (S.sound) { unlockAudio(); setTimeout(() => chime('in'), 60); }
    });
    $('#ig-install').addEventListener('click', async () => {
      const evt = installEvt;
      if (!evt) return;
      installEvt = null;
      try { evt.prompt(); const r = await evt.userChoice; if (r && r.outcome === 'accepted') { showInstallGate(true); return; } } catch (_) {}
      showInstallGate();
    });
    $('#btn-lang-gate').addEventListener('click', openLang);
    $('#btn-empty-new').addEventListener('click', () => $('#btn-new').click());
    $('#btn-install').addEventListener('click', async () => {
      if (installEvt) {
        const evt = installEvt;
        installEvt = null;
        try { evt.prompt(); await evt.userChoice; } catch (_) {}
        renderInstall();
      } else if (isIOS) {
        toast(tx('Share → Add to Home Screen'), { icon: 'alert', ms: 4000 });
      }
    });

    $('#btn-photo').addEventListener('click', () => $('#in-photo').click());
    $('#in-photo').addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      if (!/^image\//.test(file.type)) { toast(tx('Choose a photo'), { icon: 'alert' }); return; }
      try {
        const data = await makeAvatar(file);
        if (!PHOTO_RE.test(data) || data.length > 300000) throw new Error('bad');
        S.me.photo = data;
        store.set('profile', S.me);
        renderMe();
        broadcastHello();
        toast(tx('Photo updated'), { icon: 'check' });
      } catch (_) {
        toast(tx('Couldn’t read the photo'), { icon: 'alert' });
      }
    });
    $('#btn-photo-remove').addEventListener('click', () => {
      delete S.me.photo;
      store.set('profile', S.me);
      renderMe();
      broadcastHello();
      toast(tx('Photo removed'), { icon: 'check' });
    });

    $('#btn-blocked').addEventListener('click', () => { renderBlocked(); openModal('m-blocked'); });
    $('#btn-block').addEventListener('click', async () => {
      const id = S.active;
      if (!id) return;
      const c = S.contacts[id];
      if (isBlocked(id)) {
        closeModal();
        setBlocked(id, false);
        toast(tx('Unblocked {name}', { name: realName(c) }), { icon: 'check' });
        return;
      }
      const ok = await confirmBox(tx('Block {name}?', { name: realName(c) }), tx('Their photo, name and ID disappear for you, and their messages won’t reach you.'), tx('Block'));
      if (!ok) return;
      setBlocked(id, true);
      toast(tx('Blocked {name}', { name: realName(c) }), { icon: 'check' });
    });
    $('#btn-unblock-inline').addEventListener('click', () => {
      const id = S.active;
      if (!id) return;
      setBlocked(id, false);
      toast(tx('Unblocked {name}', { name: nameOf(S.contacts[id]) }), { icon: 'check' });
    });

    $('#btn-attach').addEventListener('click', () => {
      if (!uploadsReady()) {
        toast(tx('Uploads aren’t available'), { icon: 'alert' });
        return;
      }
      $('#in-media').click();
    });
    $('#in-media').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      pickMedia(file);
    });
    $('#f-media').addEventListener('submit', (e) => {
      e.preventDefault();
      const pf = pendingFile;
      if (!pf) return;
      pendingFile = null;
      const caption = $('#in-caption').value;
      pf.vo = !$('#vo-toggle').hidden && $('#vo-toggle').getAttribute('aria-pressed') === 'true';
      if (caption.trim() && caption.trim() === input.value.trim()) {
        input.value = '';
        if (S.active) S.drafts[S.active] = '';
        autosize();
        updateSend();
      }
      closeModal();
      sendMedia(pf, caption);
      if (pf.vo && caption.trim()) sendMessage(cleanText(caption).trim());
    });
    $('#vo-toggle').addEventListener('click', () => {
      const t = $('#vo-toggle');
      const on = t.getAttribute('aria-pressed') !== 'true';
      t.setAttribute('aria-pressed', String(on));
      $('#vo-sub').textContent = on ? tx('On · disappears after it’s viewed') : tx('Off · stays in the chat');
    });
    $('#vo-close').addEventListener('click', () => closeVO());
    $('#vo-viewer').addEventListener('contextmenu', (e) => e.preventDefault());
    input.addEventListener('paste', (e) => {
      const items = e.clipboardData ? Array.from(e.clipboardData.items) : [];
      const item = items.find((it) => it.kind === 'file');
      if (!item) return;
      e.preventDefault();
      pickMedia(item.getAsFile());
    });
    const pane = $('#chat-pane');
    const hasFiles = (e) => e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files');
    let dragDepth = 0;
    pane.addEventListener('dragenter', (e) => {
      if (!hasFiles(e) || !S.active || isBlocked(S.active)) return;
      e.preventDefault();
      dragDepth++;
      $('#drop-zone').classList.add('show');
    });
    pane.addEventListener('dragover', (e) => { if (hasFiles(e)) e.preventDefault(); });
    pane.addEventListener('dragleave', () => {
      dragDepth = Math.max(0, dragDepth - 1);
      if (!dragDepth) $('#drop-zone').classList.remove('show');
    });
    pane.addEventListener('drop', (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      dragDepth = 0;
      $('#drop-zone').classList.remove('show');
      const file = e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) pickMedia(file);
    });
    window.addEventListener('dragover', (e) => { if (hasFiles(e)) e.preventDefault(); });
    window.addEventListener('drop', (e) => { if (hasFiles(e)) e.preventDefault(); });

    const q = $('#q');
    q.addEventListener('input', () => {
      S.query = q.value.trim().toLowerCase();
      $('#q-x').hidden = !q.value;
      drawList();
    });
    $('#q-x').addEventListener('click', () => {
      q.value = '';
      S.query = '';
      $('#q-x').hidden = true;
      drawList();
      q.focus({ preventScroll: true });
    });

    document.addEventListener('contextmenu', (e) => {
      if (e.target.closest('input, textarea')) return;
      e.preventDefault();
      if (!ctx.hidden) return;
      const row = e.target.closest('.msg');
      const m = row && box.contains(row) ? msgOfRow(row) : null;
      if (m) openCtx(m, row);
    });
    document.addEventListener('dragstart', (e) => {
      if (!e.target.closest || !e.target.closest('input, textarea')) e.preventDefault();
    });
    $('#btn-notify').addEventListener('click', enableNotifications);
    $('#notif-on').addEventListener('click', enableNotifications);
    $('#notif-x').addEventListener('click', () => { store.set('notifDismissed', true); renderNotifCard(); });
    $('#btn-reset').addEventListener('click', async () => {
      const ok = await confirmBox(tx('Delete all your data?'), tx('This can’t be undone.'), tx('Delete'));
      if (!ok) return;
      netStop();
      clearTimeout(saveTimer);
      dirty.clear();
      store.clear();
      if (bc) bc.close();
      location.replace(location.pathname);
    });

    $('#btn-back').addEventListener('click', () => closeChat());
    $('#btn-chat-menu').addEventListener('click', () => {
      const c = S.contacts[S.active];
      if (!c) return;
      if (c.group) { openGroupInfo(c.id); return; }
      $('#m-chat-title').textContent = nameOf(c);
      $('#m-chat-id').textContent = c.id;
      $('#btn-block-label').textContent = isBlocked(c.id) ? tx('Unblock') : tx('Block');
      $('#btn-copy-peer').hidden = isHidden(c.id);
      openModal('m-chat');
    });
    $('#btn-copy-peer').addEventListener('click', () => {
      if (S.active) copyText(S.active, tx('ID copied'));
      closeModal();
    });
    $('#btn-delete-chat').addEventListener('click', async () => {
      const id = S.active;
      const c = S.contacts[id];
      if (!c) return;
      const ok = await confirmBox(tx('Delete this chat?'), '', tx('Delete'));
      if (!ok) return;
      if (c.req === 'out') queueReqFrame(id, 'req-cancel');
      if (c.group && !c.group.left) await leaveGroup(id);
      closeChat();
      delete S.contacts[id];
      delete S.msgs[id];
      delete S.drafts[id];
      dirty.delete(id);
      store.del('m.' + id);
      saveContacts();
      renderList();
      updateTitle();
      toast(tx('Chat deleted'), { icon: 'check' });
    });

    $('#btn-takeover').addEventListener('click', () => {
      if (bc) bc.postMessage({ t: 'takeover', tab: TAB });
      setTimeout(() => location.reload(), 450);
    });

    window.addEventListener('hashchange', () => { readIntent(); consumeIntent(); });
    window.addEventListener('online', () => reconnectNow(true));
    window.addEventListener('offline', () => setNet('offline'));
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        reconnectNow(true);
        if (S.active) markSeen(S.active);
      } else {
        flushSave();
      }
    });
    window.addEventListener('pagehide', () => {
      if (call) endCall('ended', true);
      flushSave();
      for (const set of conns.values()) for (const c of set) if (c._ready) send(c, { t: 'bye' });
      if (peer) { try { peer.destroy(); } catch (_) {} }
    });
    window.addEventListener('pageshow', (e) => { if (e.persisted && owner && S.me) netStart(); });
    mqMobile.addEventListener('change', () => {
      if (!mqMobile.matches && history.state && history.state.chat) history.replaceState(null, '');
    });
    setInterval(() => { renderList(); if (S.active) renderChatHead(); }, 60000);
  }


  function refreshPreviews() {
    let changed = false;
    for (const id of Object.keys(S.contacts)) {
      const c = S.contacts[id];
      const list = msgsOf(id);
      const last = list[list.length - 1];
      if (!last) continue;
      const text = mediaLabel(last).slice(0, 140);
      if (!c.last || c.last.text !== text) { c.last = { text, me: last.me, ts: last.ts }; changed = true; }
    }
    if (changed) saveContacts();
  }

  async function init() {
    $('#net-text').textContent = NET_TEXT.idle;
    applyTheme();
    fitViewport();
    privacyShield();
    bind();
    readIntent();
    if (mustInstall()) { showInstallGate(); return; }

    if (S.me) {
      refreshPreviews();
      renderMe();
      renderList();
      updateTitle();
      showView('main');
    } else {
      showView('welcome');
      if (!isTouch) setTimeout(() => $('#in-name').focus({ preventScroll: true }), 700);
    }

    const ok = await claimTab();
    if (!ok) { showView('blocked'); return; }
    if (S.me) {
      netStart();
      consumeIntent();
      sweepVO();
    }
  }

  init();
})();
