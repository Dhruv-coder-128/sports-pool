'use strict';
(() => {
const M = window.Model;
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const IC = {
  star: '<path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/>',
  printer: '<path d="M6 9V3h12v6M6 18H4a1 1 0 0 1-1-1v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1h-2"/><rect width="12" height="8" x="6" y="14"/>',
  download: '<path d="M12 3v12m0 0-4-4m4 4 4-4M4 20h16"/>',
  qr: '<rect width="6" height="6" x="3" y="3"/><rect width="6" height="6" x="15" y="3"/><rect width="6" height="6" x="3" y="15"/><path d="M15 15h2v2h-2zM19 15h2v2h-2zM15 19h2v2h-2zM19 19h2v2h-2z"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
  sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  plus: '<path d="M5 12h14M12 5v14"/>', minus: '<path d="M5 12h14"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  trash: '<path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  shuffle: '<path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22M18 2l4 4-4 4M2 6h1.9c1.5 0 2.9.9 3.6 2.2M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8M18 14l4 4-4 4"/>',
  file: '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',
  reset: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  scale: '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1ZM2 16l3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1ZM7 21h10M12 3v18M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
  trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  play: '<polygon points="6 3 20 12 6 21 6 3"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>',
  image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
  dice: '<rect width="18" height="18" x="3" y="3" rx="3"/><circle cx="8.5" cy="8.5" r="1"/><circle cx="15.5" cy="8.5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="8.5" cy="15.5" r="1"/><circle cx="15.5" cy="15.5" r="1"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>',
  crown: '<path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zM5 20h14"/>',
  music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  cards: '<rect width="12" height="16" x="3" y="5" rx="2"/><path d="m16 7.5 4.5 1.2-3.4 12.6"/>',
  chess: '<circle cx="12" cy="6" r="3"/><path d="M9 21h6M10 21c0-4 .5-6 2-8M14 21c0-4-.5-6-2-8M8.5 13h7"/>',
  bat: '<path d="m14 4 6 6-9.5 9.5-3.2-.6L4 22l-2-2 3.1-3.3-.6-3.2z"/><circle cx="19" cy="19" r="2"/>',
  shuttle: '<path d="M12 21v-5M8.5 16h7l2.5-11h-12z"/><path d="M8.7 10h6.6"/>',
  paddle: '<circle cx="14" cy="9" r="6"/><path d="m10 13-6 6 2 2 6-6"/>',
  tug: '<path d="M2 12h20M12 7v10M6 9v6M18 9v6"/>',
  carrom: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="12" cy="12" r="3.5"/><circle cx="6.5" cy="6.5" r="1"/><circle cx="17.5" cy="6.5" r="1"/><circle cx="6.5" cy="17.5" r="1"/><circle cx="17.5" cy="17.5" r="1"/>',
  bolt: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
  tv: '<rect width="20" height="15" x="2" y="7" rx="2"/><path d="m17 2-5 5-5-5"/>',
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>'
};
const gameKind = g => {
  const n = String(g.name || '').toLowerCase();
  return /cricket/.test(n) ? 'bat' : /badminton/.test(n) ? 'shuttle' : /chess/.test(n) ? 'chess' : /ludo/.test(n) ? 'dice' : /carrom/.test(n) ? 'carrom' : /tug/.test(n) ? 'tug' : /nfs|racing|need for|speed/.test(n) ? 'flag' : /bgmi|free ?fire|pubg|shoot/.test(n) ? 'target' : /uno|card/.test(n) ? 'cards' : /musical|antakshari|dance|sing/.test(n) ? 'music' : /king|queen/.test(n) ? 'crown' : /shadow|fight|box/.test(n) ? 'bolt' : /table tennis|pickle|tennis|ping/.test(n) ? 'paddle' : 'trophy';
};
const hueOf = g => { let h = 0; for (const ch of String(g.id || g.name)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h % 7; };
const gicon = (g, big) => '<span class="gic h' + hueOf(g) + (big ? ' big' : '') + '">' + ic(gameKind(g), big ? 26 : 22) + '</span>';
const ic = (n, sz = 18) => '<svg class="ic" width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[n] + '</svg>';
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
};
const rawGet = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
const rawSet = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) { } };

/* ---------------- state ---------------- */
let S = { rev: 0, ev: 'Sports Day', me: { role: 'viewer', actor: 'viewer' }, games: [], trash: [], feed: [], hist: [], ann: null };
let KEY = rawGet('sd_key');
let CUR = LS.get('sd_cur', '__home');
let VIEW = LS.get('sd_view', innerWidth < 700 ? 'list' : 'tree'); if (VIEW !== 'tree') VIEW = 'list';
let Z = +LS.get('sd_zoom', 0) || (innerWidth < 600 ? .8 : 1);
let FOLLOW = LS.get('sd_follow', []); if (!Array.isArray(FOLLOW)) FOLLOW = [];
let PREFS = Object.assign({ sound: true, sys: false }, LS.get('sd_prefs', {}));
let THEME = LS.get('sd_theme', (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light');
document.documentElement.dataset.theme = THEME;
let SEEN = LS.get('sd_seen', null);
let READ = LS.get('sd_read', null);
let toasted = null, loaded = false, connected = false;
const vOf = {};
let pending = 0, needRefresh = false, dirtyRender = false;
const openSecs = new Set(LS.get('sd_open', []));

const isAdmin = () => S.me.role === 'admin';
const canEdit = g => !!g && (isAdmin() || (S.me.role === 'head' && S.me.gid === g.id));
const game = id => S.games.find(g => g.id === id);
const curGame = () => game(CUR);
const plural = (g, n) => { const u = (g.unit || 'Team').toLowerCase(); return n === 1 ? u : u + 's'; };
const rname = (c, r) => c === 1 ? 'Winner' : c === 2 ? 'Final' : c === 4 ? 'Semi final' : c === 8 ? 'Quarter final' : 'Round ' + (r + 1);
const cut = (s, n) => s.length > n ? s.slice(0, n - 1) + '…' : s;

/* ---------------- api ---------------- */
async function api(method, path, body) {
  const opt = { method, headers: { 'x-key': KEY }, cache: 'no-store' };
  if (body !== undefined) { opt.headers['Content-Type'] = 'application/json'; opt.body = JSON.stringify(body); }
  let r;
  try { r = await fetch(path, opt); } catch (e) { throw Object.assign(new Error('No connection'), { status: 0 }); }
  let data = null;
  try { data = await r.json(); } catch (e) { }
  if (!r.ok) throw Object.assign(new Error((data && data.error) || 'Request failed'), { status: r.status, data });
  return data;
}

/* ---------------- toasts, sound, system notifications ---------------- */
const EV = {
  result: { ic: 'check', t: 'Result' }, score: { ic: 'check', t: 'Score' },
  champ: { ic: 'trophy', t: 'Champion' }, award: { ic: 'trophy', t: 'Award' }, pool: { ic: 'trophy', t: 'Pool winner' },
  live: { ic: 'play', t: 'Now playing' }, draw: { ic: 'shuffle', t: 'New draw' },
  names: { ic: 'users', t: 'Players' }, created: { ic: 'plus', t: 'New game' }, restored: { ic: 'reset', t: 'Restored' },
  settings: { ic: 'sliders', t: 'Settings' }, reset: { ic: 'reset', t: 'Reset' }, deleted: { ic: 'trash', t: 'Removed' },
  announce: { ic: 'bell', t: 'Announcement' }, multi: { ic: 'bell', t: 'Updates' }, err: { ic: 'alert', t: 'Problem' }, info: { ic: 'bell', t: 'Update' }
};
const evOf = k => EV[k] ? k : 'info';
const evIcon = k => '<span class="kic k-' + evOf(k) + '">' + ic(EV[evOf(k)].ic, 17) + '</span>';
function toast(text, opt = {}) {
  const el = document.createElement('div');
  const k = opt.err ? 'err' : opt.kind ? evOf(opt.kind) : '';
  el.className = 'toast' + (k ? ' k-' + k : '');
  el.innerHTML = (k ? evIcon(k) : '') + '<div class="kbd">' + (opt.title ? '<b>' + esc(opt.title) + '</b>' : '') + '<small>' + esc(text) + '</small>' + (opt.by ? '<i>' + esc(opt.by) + '</i>' : '') + '</div>';
  const x = document.createElement('button'); x.className = 'tx'; x.setAttribute('aria-label', 'Close'); x.innerHTML = '&times;';
  x.onclick = ev => { ev.stopPropagation(); el.remove(); };
  el.appendChild(x);
  el.onclick = () => { el.remove(); if (opt.gid) goGame(opt.gid); };
  $('toasts').appendChild(el);
  while ($('toasts').children.length > 2) $('toasts').firstChild.remove();
  setTimeout(() => el.remove(), opt.err ? 8000 : opt.kind === 'champ' ? 9000 : 4500);
}
let actx = null;
function beep(kind) {
  if (!PREFS.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = 'sine'; o.frequency.value = kind === 'champ' ? 1175 : kind === 'live' ? 660 : 880; g.gain.value = .08;
    o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + (kind === 'champ' ? .45 : .18));
  } catch (e) { }
}
async function sysNotify(title, body, gid) {
  if (!PREFS.sys || !('Notification' in window) || Notification.permission !== 'granted' || !document.hidden) return;
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) reg.showNotification(title, { body, tag: 'sd-' + gid, data: { gid }, icon: 'icon.svg', badge: 'icon.svg' });
    else new Notification(title, { body });
  } catch (e) { }
}
let evBuf = [], evTimer = null;
function onEvent(e) {
  evBuf.push(e);
  if (evTimer) return;
  evTimer = setTimeout(() => {   // several updates in a burst show as ONE alert
    const b = evBuf; evBuf = []; evTimer = null;
    const last = b.find(x => x.kind === 'champ') || b[b.length - 1], one = b.length === 1;
    const kinds = new Set(b.map(x => evOf(x.kind))), kind = one ? evOf(last.kind) : kinds.size === 1 ? [...kinds][0] : (kinds.has('champ') ? 'champ' : 'multi');
    const title = (one || kind === 'champ') ? EV[kind].t + (last.g ? ' · ' + last.g : '') : b.length + ' new updates';
    const text = one ? last.text : last.text + ' (+' + (b.length - 1) + ' more, see the bell)';
    toast(text, { title, kind, by: one ? 'by ' + last.by : '', gid: one ? last.gid : null });
    beep(kind);
    try { navigator.vibrate && navigator.vibrate(kind === 'champ' ? [200, 100, 200] : 150); } catch (x) { }
    sysNotify(title, text, one ? last.gid : 'multi');
  }, 1500);
}

/* ---------------- state loading ---------------- */
function setConn(on) {
  connected = on;
  const c = $('conn'); c.className = 'conn ' + (on ? 'on' : 'off'); c.title = on ? 'Live' : 'Offline — reconnecting…';
}
async function refresh() {
  if (pending) { needRefresh = true; return; }
  try {
    const s = await api('GET', '/api/state');
    if (pending) { needRefresh = true; return; }
    setConn(true);
    if (loaded && s.rev === S.rev && s.me.role === S.me.role && s.me.gid === S.me.gid) return;
    applyState(s);
  } catch (e) { setConn(false); if (!loaded) $('main').innerHTML = '<p class="note">Cannot reach the server. Check your internet and reload.</p>'; }
}
function applyState(s) {
  const wasKey = KEY;
  S = s;
  if (wasKey && s.me.role === 'viewer' && !loaded) toast('Your access link is not valid (any more), so you are in view-only mode. Ask the organiser for a new link.', { err: true });
  S.games.forEach(g => vOf[g.id] = g.v);
  // feed
  const mx = S.feed.reduce((a, e) => Math.max(a, e.id), 0);
  if (toasted == null) { toasted = mx; if (READ == null) { READ = mx; LS.set('sd_read', READ); } }
  else { const fresh = S.feed.filter(e => e.id > toasted && e.actor !== S.me.actor && (!FOLLOW.length || !e.gid || FOLLOW.includes(e.gid))); toasted = Math.max(toasted, mx); fresh.slice(-4).forEach(onEvent); }
  // seen markers
  if (!SEEN) SEEN = {};
  let ch = false;
  S.games.forEach(g => { if (SEEN[g.id] == null) { SEEN[g.id] = g.v; ch = true; } });
  if (ch) LS.set('sd_seen', SEEN);
  // current tab
  if (!loaded) {
    loaded = true;
    if (S.me.role === 'head' && game(S.me.gid) && !new URLSearchParams(location.search).has('keep')) CUR = S.me.gid;
  }
  if (!(CUR === '__home' || CUR === '__live' || CUR === '__me' || ((CUR === '__admin' || CUR === '__fame') && isAdmin()) || game(CUR))) CUR = '__home';
  safeRender();
}
function connect() {
  let es;
  try { es = new EventSource('/api/stream'); } catch (e) { return; }
  es.addEventListener('rev', () => { setConn(true); refresh(); });
  es.onopen = () => { setConn(true); refresh(); };
  es.onerror = () => setConn(false);
}

/* ---------------- optimistic writes (serialised) ---------------- */
let chain = Promise.resolve();
function enqueue(g, notes) {
  pending++;
  chain = chain.then(async () => {
    try {
      const base = vOf[g.id] != null ? vOf[g.id] : g.v;
      const r = await api('PUT', '/api/game/' + g.id, { v: base, game: g, notes });
      vOf[g.id] = r.game.v;
      if (SEEN) { SEEN[g.id] = r.game.v; LS.set('sd_seen', SEEN); }
      const lg = game(g.id); if (lg) lg.v = r.game.v;
    } catch (e) {
      needRefresh = true;
      toast(e.status === 409 ? 'Not saved: someone else updated this game at the same moment. It has been refreshed — please try again.'
        : e.status === 0 ? 'No connection — your last change was NOT saved.' : 'Not saved: ' + e.message, { err: true });
    } finally {
      pending--;
      if (!pending && needRefresh) { needRefresh = false; refresh(); }
    }
  });
}
function mutateG(gid, fn, silent) {
  const i = S.games.findIndex(x => x.id === gid);
  if (i < 0) return;
  const g0 = S.games[i];
  if (!canEdit(g0)) { toast('View only — you are not the head of this game.', { err: true }); return; }
  const g = M.clone(g0);
  const notes = fn(g, g0);
  if (notes === false) return;
  S.games[i] = g;
  silent ? renderHead() : renderAll();
  enqueue(g, notes || []);
}
const mutate = (fn, silent) => mutateG(CUR, fn, silent);

/* ---------------- bracket helpers ---------------- */
const ctxKey = c => (c === '' || c == null) ? null : +c;
const stOf = (g, c) => ctxKey(c) == null ? g.main : (g.pools[ctxKey(c)] = g.pools[ctxKey(c)] || M.emptySt());
function bracketOf(g, c) { const O = M.overall(g); return ctxKey(c) == null ? O.B : O.P.pools[ctxKey(c)].B; }
const ctxLabel = (g, c) => { if (ctxKey(c) == null) return M.overall(g).P ? 'Finals' : g.name; const P = M.overall(g).P; return P && P.pools[ctxKey(c)] ? P.pools[ctxKey(c)].title : M.pName(ctxKey(c)); };

/* if a pool winner changes, the finals built on it are no longer valid */
/* After any change: keep every result that is still valid and drop only the ones whose players changed
   (a result stays if the same players still meet in the same match; everything else on that path is cleared). */
function ctxList(g) {
  const O = M.overall(g), out = [];
  if (O.P) { O.P.pools.forEach(p => { if (g.pools[p.i]) out.push({ st: g.pools[p.i], B: p.B, id: 'p' + p.i }); }); if (g.main) out.push({ st: g.main, B: O.P.fB, id: 'f' }); }
  else if (g.main) out.push({ st: g.main, B: O.B, id: 'm' });
  return out;
}
const partOf = (B, r, m) => { const rd = B.R[r], mt = rd && rd.mt[m]; return mt ? mt.gr.map(i => rd.slots[i].name || '').sort().join('|') : null; };
function prune(g, g0) {
  const old = {}; ctxList(g0).forEach(c => { old[c.id] = c.B; });
  for (let it = 0; it < 12; it++) {
    let ch = false;
    ctxList(g).forEach(c => {
      const Bo = old[c.id], st = c.st;
      const keys = new Set([...Object.keys(st.res || {}), ...Object.keys(st.sc || {}), ...Object.keys(st.live || {}), ...Object.keys(st.pp || {})]);
      keys.forEach(k => {
        let bad = false;
        if (k === 'bronze') { const lo = x => x && x.semi ? x.semi.lo.slice().sort().join('|') : null; bad = !c.B.semi || (Bo && lo(Bo) !== lo(c.B)); }
        else {
          const [r, m] = k.split('-').map(Number), mn = c.B.R[r] && c.B.R[r].mt[m];
          if (!mn || (!mn.ready && !mn.bye)) bad = true;
          else if (Bo && Bo.R[r] && Bo.R[r].mt[m] && partOf(Bo, r, m) !== partOf(c.B, r, m)) bad = true;
        }
        if (bad) { ['res', 'sc', 'live', 'pp'].forEach(t => { if (st[t] && k in st[t]) { delete st[t][k]; ch = true; } }); }
      });
    });
    if (!ch) break;
  }
}
function poolFix(g, g0) { prune(g, g0); }
function champNotes(g, g0, c) {
  const notes = [], a = M.overall(g0), b = M.overall(g);
  if (ctxKey(c) != null && a.P && b.P) {
    const pa = a.P.pools[ctxKey(c)].B.champ, pb = b.P.pools[ctxKey(c)].B.champ;
    if (pb && pb !== pa) notes.push({ kind: 'pool', text: b.P.pools[ctxKey(c)].title + ' winner: ' + pb });
  }
  if (b.champ && b.champ !== a.champ) notes.push({ kind: 'champ', text: b.champ + ' won ' + g.name + '!' + (b.ru ? ' Runner-up: ' + b.ru + '.' : '') });
  return notes;
}

function actWin(c, r, m, k) {
  mutate((g, g0) => {
    const B0 = bracketOf(g0, c), rd = B0.R[r], mm = rd && rd.mt[m];
    if (!mm || !mm.ready || mm.bye || k < 0 || k >= mm.gr.length) return false;
    const st = stOf(g, c), key = r + '-' + m, was = st.res[key];
    if (was === k) delete st.res[key]; else st.res[key] = k;
    delete st.live[key]; delete st.pp[key];
    poolFix(g, g0, c);
    const win = rd.slots[mm.gr[k]].name, others = mm.gr.filter((x, i) => i !== k).map(x => rd.slots[x].name);
    const where = ctxLabel(g, c) + ' · ' + rname(rd.slots.length, r) + ' · M' + mm.no + (mm.span > 1 ? '–' + (mm.no + mm.span - 1) : '');
    const sc = st.sc[key] ? ' (' + st.sc[key] + ')' : '';
    const notes = [{ kind: 'result', text: was === k ? where + ': result removed (' + win + ' vs ' + others.join(' & ') + ')' : where + ': ' + win + ' beat ' + others.join(' & ') + sc }];
    return notes.concat(champNotes(g, g0, c));
  });
}
function actBronze(i) {
  mutate((g, g0) => {
    const B0 = M.overall(g0).B;
    if (!B0.semi || !B0.semi.lo[0] || !B0.semi.lo[1]) return false;
    const was = g.main.res.bronze;
    if (was === i) delete g.main.res.bronze; else g.main.res.bronze = i;
    return was === i ? [{ kind: 'result', text: '3rd place match: result removed' }] : [{ kind: 'result', text: '3rd place: ' + B0.semi.lo[i] + ' beat ' + B0.semi.lo[1 - i] }];
  });
}
function actScore(c, r, m, val) {
  mutate((g, g0) => {
    const B0 = bracketOf(g0, c), mm = B0.R[r] && B0.R[r].mt[m];
    if (!mm || mm.bye) return false;
    const st = stOf(g, c), key = r + '-' + m, v = M.str(val, 30);
    if ((st.sc[key] || '') === v) return false;
    if (v) st.sc[key] = v; else delete st.sc[key];
    return v ? [{ kind: 'score', text: ctxLabel(g, c) + ' · M' + mm.no + ' score: ' + v }] : [];
  }, true);
}
function setPick(kind, c, r, name) {
  mutate((g, g0) => {
    const B0 = bracketOf(g0, c), st = stOf(g, c);
    if (kind === 'by') st.by[r] = name; else st.ll[r] = name;
    poolFix(g, g0, c);
    return [{ kind: kind, text: ctxLabel(g, c) + ' · ' + rname(B0.R[r].slots.length, r) + ': ' + name + (kind === 'by' ? ' gets a bye' : ' is the lucky loser') }];
  });
}
function openPick(kind, c, r) {
  const g = curGame(); if (!g || !canEdit(g)) return;
  const B = bracketOf(g, c), rd = B.R[r];
  let items = [];
  if (kind === 'by') items = rd && rd.bye ? rd.bye.cands : [];
  else items = B.R[r - 1] ? B.R[r - 1].losers : [];
  const title = kind === 'by' ? 'Who gets the bye?' : 'Choose the lucky loser';
  const note = kind === 'by'
    ? 'A bye means this ' + (g.unit || 'team').toLowerCase() + ' goes straight to the next round without playing.'
    : 'This round has an odd number of winners, so one beaten ' + (g.unit || 'team').toLowerCase() + ' from the previous round gets a second chance.';
  if (!items.length) {
    openDlg('<h3>' + title + '</h3><p class="note">' + (kind === 'by' ? 'The bye can be chosen when all entrants of this round are known — finish the previous round first.' : 'Finish at least one match of the previous round first.') + '</p><button class="btn alt" data-d="close">Close</button>', () => { });
    return;
  }
  openDlg('<h3>' + title + '</h3><p class="note">' + esc(note) + '</p><div class="list">' + items.map((n, i) => '<button data-d="pick" data-i="' + i + '">' + esc(n) + '</button>').join('') + '</div><div class="row"><button class="btn gold" data-d="rnd">' + ic('shuffle', 16) + 'Random draw</button><button class="btn alt" data-d="close">Cancel</button></div>', e => {
    const b = e.target.closest('[data-d]'); if (!b) return;
    if (b.dataset.d === 'pick') { $('dlg').close(); setPick(kind, c, r, items[+b.dataset.i]); }
    if (b.dataset.d === 'rnd') { $('dlg').close(); setPick(kind, c, r, items[Math.floor(Math.random() * items.length)]); }
    if (b.dataset.d === 'close') $('dlg').close();
  });
}

/* ---------------- dialogs ---------------- */
let dlgHandler = null, dlgInput = null;
function openDlg(html, handler) {
  const d = $('dlg'); d.innerHTML = html; dlgHandler = handler; dlgInput = null;
  try { if (!d.open) d.showModal(); } catch (e) { d.setAttribute('open', ''); }
}
$('dlg').addEventListener('click', e => {
  if (e.target.closest('[data-d="close"]')) { $('dlg').close(); return; }
  if (dlgHandler) dlgHandler(e);
});
$('dlg').addEventListener('input', e => { if (dlgInput) dlgInput(e); });
$('dlg').addEventListener('change', e => { if (dlgInput) dlgInput(e); });
$('dlg').addEventListener('close', () => { dlgHandler = null; dlgInput = null; if (dirtyRender) renderAll(); });

/* ---------------- layout (shared by SVG tree and vector PDF) ---------------- */
const PAL = { line: '#2a3830', box: '#ffffff', ink: '#13201a', mute: '#5b6a62', win: '#fff1bf', gold: '#f5b700', faint: '#b9c2bd', champ: '#1b1500', green: '#0e6b3a', white: '#ffffff' };
const VAR = { line: 'var(--line2)', box: 'var(--surface)', ink: 'var(--ink)', mute: 'var(--mute)', win: 'var(--tint)', gold: 'var(--accent)', faint: 'var(--faint)', champ: 'var(--on-accent)', green: 'var(--accent)', white: 'var(--box)' };
function layout(g, B, exp, ed) {
  const U = 44, W = 176, G = 40, BH = 34, R = B.R;
  const pod = M.podium(g, B);
  const HEAD = exp === 'sub' ? 58 : (exp ? 118 : 0), TOP = HEAD + 28;
  const pos = {}; let leaf = 0;
  const lay = (r, i) => {
    let y; const s = R[r].slots[i];
    if (r === 0 || s.ll) y = leaf++ * U;
    else { const gr = R[r - 1].mt[i].gr; y = gr.reduce((a, x) => a + lay(r - 1, x), 0) / gr.length; }
    pos[r + '-' + i] = y; return y;
  };
  lay(R.length - 1, 0);
  const cols = R.length, w = Math.max(cols * (W + G) - G + 2, exp ? 760 : 0), h0 = TOP + leaf * U;
  const it = [], seg = [];
  const T = (x, y, str, o = {}) => it.push({ t: 'text', x, y, str, size: o.size || 13, color: o.color || 'mute', bold: o.bold !== false, anchor: o.anchor || 'start' });
  if (exp) {
    const sub = g._sub || (g.names.length + ' ' + plural(g, g.names.length) + ' · ' + B.matches + ' matches');
    const py = exp === 'sub' ? 4 : 58;
    if (exp === 'sub') { T(0, 22, g.name, { size: 20, color: 'green' }); T(0, 44, sub, { size: 13, bold: false }); }
    else { T(0, 34, S.ev, { size: 30, color: 'ink' }); T(0, 70, g.name, { size: 24, color: 'green' }); T(0, 96, sub, { size: 14, bold: false }); }
    let px = w;
    pod.slice().reverse().forEach(([l, v]) => {
      const bw = 170; px -= bw + (px < w ? 10 : 0);
      it.push({ t: 'box', x: px, y: py, w: bw, h: 46, fill: l === 'Winner' || l === 'Gold' ? 'win' : 'white', stroke: l === 'Winner' || l === 'Gold' ? 'gold' : 'line', txt: '', tc: 'ink' });
      T(px + 10, py + 16, l, { size: 11 }); if (v) T(px + 10, py + 38, cut(v, 20), { size: 15, color: 'ink' });
    });
  }
  R.forEach((rd, r) => T(r * (W + G), HEAD + 14, rname(rd.slots.length, r)));
  R.forEach((rd, r) => rd.slots.forEach((s, i) => {
    const x = r * (W + G), y = pos[r + '-' + i] + TOP;
    if (r > 0 && !s.ll) {
      const m = R[r - 1].mt[i], ys = m.gr.map(k => pos[(r - 1) + '-' + k] + TOP + BH / 2), mx = x - G / 2;
      ys.forEach(yy => seg.push([x - G, yy, mx, yy]));
      seg.push([mx, Math.min(...ys), mx, Math.max(...ys)], [mx, y + BH / 2, x, y + BH / 2]);
      T(x - G + 3, Math.min(...ys) - 5, m.bye ? 'BYE' : 'M' + m.no + (m.span > 1 ? '–' + (m.no + m.span - 1) : ''), { size: 11 });
    }
    const last = r === R.length - 1, mi = last ? -1 : rd.mt.findIndex(m => m.gr.includes(i)), m = mi >= 0 ? rd.mt[mi] : null, k = m ? m.gr.indexOf(i) : -1;
    const b = { t: 'box', x: x + 1, y, w: W, h: BH, fill: 'box', stroke: 'line', tc: 'ink', fw: 600, txt: s.name || '', italic: false, dash: false };
    if (!s.name) { if (exp) b.txt = ''; else { b.txt = s.ph || ''; b.tc = 'mute'; b.dash = true; b.fw = 400; b.italic = true; } }
    if (m && m.bye) {
      b.tag = 'BYE';
      if (rd.bye && !rd.bye.resolved) { b.dash = true; b.tc = 'mute'; b.tag = 'BYE?'; } else if (m.w != null) { b.fill = 'win'; b.stroke = 'gold'; b.fw = 700; }
      if (!exp && ed && rd.bye && rd.bye.known && m.auto) b.hit = { act: 'by', r };
    } else {
      if (m && m.w != null) { if (m.w === k) { b.fill = 'win'; b.stroke = 'gold'; b.fw = 700; } else { b.tc = 'faint'; b.stroke = 'faint'; b.strike = true; } }
      if (s.ll) b.tag = 'Lucky loser';
      if (!exp && ed) {
        if (m && m.ready && s.name) { b.hit = { act: 'win', r, m: mi, k }; if (s.ll) b.llEdit = r; }
        else if (s.ll) b.hit = { act: 'll', r };
      }
    }
    if (last) { b.stroke = 'gold'; if (s.name) { b.fill = 'gold'; b.tc = 'champ'; b.fw = 800; } }
    it.push(b);
  }));
  let h = h0;
  if (B.semi) {
    const y0 = h0 + 24; T(0, y0, '3rd place match · M' + B.semi.no, { size: 14, color: 'ink' });
    B.semi.lo.forEach((nm, i) => {
      const y = y0 + 12 + i * (BH + 10), won = B.semi.w === i, lost = B.semi.w != null && !won;
      const b = { t: 'box', x: 1, y, w: W, h: BH, fill: won ? 'win' : 'box', stroke: won ? 'gold' : lost ? 'faint' : 'line', tc: nm ? (lost ? 'faint' : 'ink') : 'mute', fw: won ? 700 : 600, txt: nm || (exp ? '' : 'Semi final loser'), italic: !nm, dash: !nm && !exp, strike: lost };
      if (!exp && ed && B.semi.lo[0] && B.semi.lo[1]) b.hit = { act: 'bz', i };
      it.push(b);
    });
    h = y0 + 12 + 2 * (BH + 10);
  }
  if (exp && g.awards && g.awards.length) { h += 30; T(0, h, g.awards.map(a => a + ': ' + ((g.aw && g.aw[a]) || '________________')).join('      '), { size: 14, color: 'ink', bold: false }); }
  return { w, h: h + 12, it, seg };
}
function toSvg(L, c) {
  const C = VAR; let o = '';
  for (const b of L.it) {
    if (b.t === 'text') { o += `<text x="${b.x}" y="${b.y}" font-size="${b.size}" font-weight="${b.bold ? 700 : 400}" fill="${C[b.color]}" text-anchor="${b.anchor}">${esc(b.str)}</text>`; continue; }
    const attrs = b.hit ? ' class="hit" tabindex="0" role="button" data-c="' + esc(c == null ? '' : c) + '" ' + Object.entries(b.hit).map(([k, v]) => 'data-' + (k === 'act' ? 'act' : k) + '="' + esc(v) + '"').join(' ') + ' aria-label="' + esc(b.txt || b.tag || '') + '"' : '';
    o += `<g${attrs}><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="8" fill="${C[b.fill]}" stroke="${C[b.stroke]}" stroke-width="1.5"${b.dash ? ' stroke-dasharray="4 3"' : ''}/>`;
    if (b.txt) o += `<text x="${b.x + 11}" y="${b.y + 22}" font-size="13" font-weight="${b.fw >= 700 ? 650 : b.fw >= 600 ? 550 : 450}" fill="${C[b.tc]}"${b.italic ? ' font-style="italic"' : ''}${b.strike ? ' text-decoration="line-through"' : ''}>${esc(cut(b.txt, b.tag ? 14 : 21))}</text>`;
    if (b.tag && b.llEdit == null && b.txt && b.tag !== b.txt) o += `<text x="${b.x + b.w - 8}" y="${b.y + 21}" font-size="10" font-weight="700" fill="${C.mute}" text-anchor="end">${b.tag === 'Lucky loser' ? 'LL' : esc(b.tag)}</text>`;
    o += '</g>';
    if (b.llEdit != null) o += `<g class="hit" tabindex="0" role="button" aria-label="Change lucky loser" data-act="ll" data-c="${esc(c == null ? '' : c)}" data-r="${b.llEdit}"><rect x="${b.x + b.w - 46}" y="${b.y + 6}" width="40" height="22" rx="5" fill="${C.faint}" fill-opacity=".35" stroke="${C.line}" stroke-width="1"/><text x="${b.x + b.w - 26}" y="${b.y + 21}" font-size="10" font-weight="700" fill="${C.ink}" text-anchor="middle">LL</text></g>`;
  }
  const p = L.seg.map(s => `M${s[0]} ${s[1]}L${s[2]} ${s[3]}`).join('');
  return `<svg class="tree" role="img" aria-label="Bracket" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L.w} ${L.h}" width="${L.w * Z}" height="${L.h * Z}"><path d="${p}" fill="none" stroke="${C.line}" stroke-width="1.5"/>${o}</svg>`;
}
function toPdf(doc, L, ox, oy, s) {
  const C = PAL, pt = px => px * s * 72 / 25.4, X = v => ox + v * s, Y = v => oy + v * s;
  doc.setLineWidth(1.2 * s); doc.setDrawColor(C.line); doc.setLineDashPattern([], 0);
  for (const g of L.seg) doc.line(X(g[0]), Y(g[1]), X(g[2]), Y(g[3]));
  for (const b of L.it) {
    if (b.t === 'text') { doc.setFont('helvetica', b.bold ? 'bold' : 'normal'); doc.setFontSize(pt(b.size)); doc.setTextColor(C[b.color]); doc.text(String(b.str), X(b.x), Y(b.y), { align: b.anchor === 'end' ? 'right' : 'left' }); continue; }
    doc.setFillColor(C[b.fill]); doc.setDrawColor(C[b.stroke]); doc.setLineWidth(1.4 * s);
    doc.roundedRect(X(b.x), Y(b.y), b.w * s, b.h * s, 6 * s, 6 * s, 'FD');
    if (b.txt) {
      doc.setFont('helvetica', b.fw >= 700 ? 'bold' : 'normal'); doc.setFontSize(pt(14)); doc.setTextColor(C[b.tc]);
      const t = cut(b.txt, b.tag ? 17 : 22); doc.text(t, X(b.x + 11), Y(b.y + 22));
      if (b.strike) { const tw = doc.getTextWidth(t); doc.setDrawColor(C.faint); doc.setLineWidth(1 * s); doc.line(X(b.x + 11), Y(b.y + 17), X(b.x + 11) + tw, Y(b.y + 17)); }
    }
    if (b.tag) { doc.setFont('helvetica', 'bold'); doc.setFontSize(pt(9)); doc.setTextColor(C.mute); doc.text(b.tag === 'Lucky loser' ? (b.txt ? 'LL' : 'Lucky loser') : (b.txt ? b.tag : ''), X(b.x + b.w - 7), Y(b.y + (b.txt ? 21 : 13)), { align: 'right' }); }
  }
}

/* ---------------- rendering ---------------- */
function safeRender() {
  const a = document.activeElement;
  if (a && a.closest && a.closest('#main') && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || ($('dlg').open && dlgHandler)) { dirtyRender = true; renderHead(); return; }
  renderAll();
}
document.addEventListener('focusout', () => setTimeout(() => {
  const a = document.activeElement;
  if (dirtyRender && !(a && a.closest && a.closest('#main') && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) && !$('dlg').open) renderAll();
}, 120));

function renderAll() {
  dirtyRender = false;
  const scr = [...document.querySelectorAll('.board')].map(b => b.scrollLeft);
  const tabsL = $('tabs').scrollLeft;
  renderHead();
  document.body.classList.toggle('tv', TV);
  if (TV) { $('main').innerHTML = tvHtml(); return; }
  const g = curGame();
  if (CUR === '__home') $('main').innerHTML = homeHtml();
  else if (CUR === '__live') $('main').innerHTML = liveHtmlPage();
  else if (CUR === '__me') $('main').innerHTML = meHtml();
  else if (CUR === '__admin' && isAdmin()) $('main').innerHTML = adminHtml();
  else if (CUR === '__fame' && isAdmin()) $('main').innerHTML = fameHtml();
  else if (g) { $('main').innerHTML = gameHtml(g); SEEN[g.id] = g.v; LS.set('sd_seen', SEEN); }
  else $('main').innerHTML = '<div class="card"><h3>No games yet</h3><p class="note">' + (isAdmin() ? 'Tap “+ New game” above to create the first one.' : 'The organiser has not added any games yet. This page updates by itself.') + '</p></div>';
  document.querySelectorAll('.board').forEach((b, i) => { if (scr[i]) b.scrollLeft = scr[i]; });
  $('tabs').scrollLeft = tabsL;
}
function renderHead() {
  const admin = isAdmin();
  if (!(document.activeElement && document.activeElement.id === 'ev' && admin)) $('evwrap').innerHTML = admin ? '<input id="ev" aria-label="Event name" value="' + esc(S.ev) + '">' : '<h1>' + esc(S.ev) + '</h1>';
  document.title = (unreadCount() ? '(' + unreadCount() + ') ' : '') + S.ev;
  const n = unreadCount(); $('bdg').hidden = !n; $('bdg').textContent = n > 99 ? '99+' : n;
  $('bellic').innerHTML = ic('bell', 20);
  $('theme').innerHTML = ic(THEME === 'dark' ? 'sun' : 'moon', 20);
  $('role').innerHTML = ic('user', 20) + (S.me.role !== 'viewer' ? '<span class="pip"></span>' : '');
  $('role').title = S.me.role === 'admin' ? 'Signed in as admin' : S.me.role === 'head' ? 'Signed in as game head' : 'Sign in';
  const bn = $('bnav');
  if (bn) {
    const it = (act, icon, label, id, on, extra) => '<button class="bn' + (on ? ' on' : '') + '" data-act="' + act + '"' + (id ? ' data-id="' + id + '"' : '') + '>' + ic(icon, 22) + (extra || '') + '<span>' + label + '</span></button>';
    const nl = liveMatches().length;
    bn.innerHTML = it('tab', 'home', 'Home', '__home', CUR === '__home') + it('tab', 'play', 'Live', '__live', CUR === '__live', nl ? '<i class="bnb live">' + nl + '</i>' : '') + it('tab', 'user', 'Me', '__me', CUR === '__me') + it('bell', 'bell', 'Updates', '', false, n ? '<i class="bnb">' + (n > 99 ? '99+' : n) + '</i>' : '');
    bn.hidden = !!TV;
  }
  $('tabs').innerHTML = CUR === '__home' ? '' : '<button class="back" data-act="tab" data-id="__home">' + ic('back', 18) + 'All games</button>';
}
const unreadCount = () => READ == null ? 0 : S.feed.filter(e => e.id > READ && e.actor !== S.me.actor).length;

function oddExplain(g) {
  const n = g.names.length, u = plural(g, 2), odd = n % 2;
  const bits = [];
  const o0 = g.odd0 === 'three' ? 'one match with 3 ' + u + ' (the winner goes through)' : 'one ' + (g.unit || 'team').toLowerCase() + ' gets a bye (skips round 1)';
  bits.push(odd ? n + ' ' + u + ' is an odd number, so in round 1: ' + o0 + '.' : n + ' ' + u + ' is even, so no bye is needed in round 1.');
  const oN = { ll: 'an extra beaten ' + (g.unit || 'team').toLowerCase() + ' comes back as the lucky loser', bye: 'one ' + (g.unit || 'team').toLowerCase() + ' gets a bye', three: 'one match is played with 3 ' + u }[g.oddN];
  bits.push('Later rounds with an odd number of winners: ' + oN + '.');
  bits.push(g.pick === 'manual' ? 'Bye / lucky loser: the head picks.' : 'Bye / lucky loser: drawn automatically (the head can still change it by tapping).');
  return bits.join(' ');
}

const POOLV = {};
const kindOf = g => g.kind || M.kindDefault(g);
let viewNow = 'list';
function fmtBar(g) {
  const f2 = !!g.fmt2;
  return '<div class="fmtbar"><div class="seg" role="group" aria-label="Format"><button data-act="fmt" data-v="1" aria-pressed="' + !f2 + '">Format 1</button><button data-act="fmt" data-v="2" aria-pressed="' + f2 + '">Format 2</button></div><span class="note">' + (f2 ? 'Winner pools W, loser pools L, then finals' : 'Normal format') + '</span></div>';
}
function fmtDialog(v) {
  const g = curGame(); if (!g || !canEdit(g)) return;
  if ((v === 1 && !g.fmt2) || (v === 2 && g.fmt2)) return;
  if (v === 1) {
    if (!okReset(g)) return;
    mutate(x => { x.fmt2 = false; M.resetAll(x); delete POOLV[x.id]; return [{ kind: 'settings', text: 'Back to Format 1 (normal format)' }]; });
    return;
  }
  const t = M.clone(g); t.fmt2 = true; t.pools = {}; t.main = M.emptySt();
  const P = M.buildPools(t);
  if (!P) { toast('Format 2 needs at least 6 ' + plural(g, 6) + '.', { err: true }); return; }
  const W = P.pools.filter(p => p.kind === 'W'), nW = W.length;
  const byes = W.map(p => M.bracketByes(p.count));
  openDlg('<h3>Format 2</h3><ol class="steps">' +
    '<li><b>Winner pools.</b> ' + g.names.length + ' ' + plural(g, g.names.length) + ' go into ' + nW + ' pools (one per court): ' + W.map(p => p.title + ' ' + p.count).join(', ') + '.' + (byes.some(Boolean) ? ' The empty slots of each bracket become byes: ' + byes.join(', ') + '.' : '') + '</li>' +
    '<li><b>Loser pools.</b> Everyone who loses goes by themselves into the loser pools (L1 = losers of W1, and so on), except the loser of the pool’s final. The first ones to lose get the byes there.</li>' +
    '<li><b>Finals.</b> The ' + nW + ' winners (W) and the ' + nW + ' loser-pool winners (L) play the finals.</li></ol>' +
    '<p class="note">Courts: ' + P.courts + ' (change it in “How it’s played”). ' + (hasRes(g) ? 'This clears the results entered so far.' : '') + '</p>' +
    '<div class="row" style="margin-top:12px"><button class="btn" data-d="apply">Use Format 2</button><button class="btn alt" data-d="close">Cancel</button></div>', e => {
    if (!e.target.closest('[data-d="apply"]')) return;
    if (!okReset(g)) return;
    $('dlg').close();
    mutate(x => { x.fmt2 = true; M.resetAll(x); delete POOLV[x.id]; return [{ kind: 'settings', text: 'Format 2 set: ' + nW + ' winner pools, ' + nW + ' loser pools, then finals' }]; });
  });
}
const CONF = {};
function confetti(g) {
  if (CONF[g.id]) return ''; CONF[g.id] = 1;
  let o = '<span class="cf" aria-hidden="true">'; for (let i = 0; i < 18; i++) o += '<i></i>'; return o + '</span>';
}
function gameHtml(g) {
  const ed = canEdit(g);
  viewNow = VIEW === 'tree' ? 'tree' : 'list';
  const  O = M.overall(g), pr = M.progress(g), n = g.names.length;
  const stTxt = pr.champ ? '<span class="chip done">' + ic('check', 14) + 'Completed</span>' : pr.done ? '<span class="chip live">Live</span>' : '<span class="chip">Not started</span>';
  let h = '<div class="top"><div class="tl">' + gicon(g, true) + '<div style="flex:1 1 220px">' +
    (ed ? '<input id="gname" data-f="name" aria-label="Game name" value="' + esc(g.name) + '" maxlength="40">' : '<h2 class="gtitle">' + esc(g.name) + '</h2>') +
    '<div class="sub">' + n + ' ' + plural(g, n) + ' · ' + pr.done + ' of ' + pr.total + (g.format === 'time' ? (g.tdir === 'high' ? ' scores entered' : ' times entered') : ' matches played') + (O.P ? ' · ' + O.P.pools.length + ' pools' : '') + '</div>' +
    '<div class="meta">' + stTxt + '<button class="chip star' + (FOLLOW.includes(g.id) ? ' on' : '') + '" data-act="follow" data-id="' + esc(g.id) + '" aria-pressed="' + FOLLOW.includes(g.id) + '">' + ic('star', 14) + (FOLLOW.includes(g.id) ? 'Following' : 'Follow') + '</button>' + (g.head ? '<span>Head: ' + esc(g.head) + '</span>' : '') + '</div></div></div>' +
    (pr.champ ? '<div class="pod">' + confetti(g) + M.podium(g, O.B).map(([l, x], i) => '<div class="' + (i ? '' : 'g1') + '"><small><em>' + (i + 1) + '</em>' + esc(l) + '</small><b>' + (x ? esc(x) : '—') + '</b></div>').join('') + '</div>' : '') + '</div>';
  const awardsH = g.awards.length ? '<div class="card"><h3>' + ic('trophy', 18) + 'Awards</h3><div class="aw" style="margin-top:0">' + g.awards.map((a, i) => '<div><label class="f" for="aw' + i + '">' + esc(a) + '</label>' + (ed ? '<input class="t" id="aw' + i + '" data-f="aw" data-a="' + esc(a) + '" value="' + esc(g.aw[a] || '') + '" placeholder="Enter name" maxlength="60">' : '<b>' + (g.aw[a] ? esc(g.aw[a]) : '—') + '</b>') + '</div>').join('') + '</div></div>' : '';
  if (ed && !M.hasResults(g)) h += readyCard(g);
  if (g.format === 'time') { h += '<div class="toolbar"><span></span><div class="row">' + (ed ? '<button class="btn sm" data-act="manage">' + ic('sliders', 15) + 'Manage</button>' : '') + '<button class="btn alt sm" data-act="print1">' + ic('printer', 15) + 'Print</button><button class="btn alt sm" data-act="pdf1">' + ic('file', 15) + 'PDF</button></div></div>' + timeHtml(g, O.T, ed) + awardsH; return h; }
  if (ed && g.format !== 'multi' && n >= 6) h += fmtBar(g);
  h += '<div class="toolbar"><div class="seg" role="group" aria-label="View"><button data-act="view" data-v="list" aria-pressed="' + (viewNow === 'list') + '">Matches</button><button data-act="view" data-v="tree" aria-pressed="' + (viewNow === 'tree') + '">Bracket</button></div><div class="row">' + (ed ? '<button class="btn sm" data-act="manage">' + ic('sliders', 15) + 'Manage</button>' : '') + '<button class="btn alt sm" data-act="print1">' + ic('printer', 15) + 'Print</button><button class="btn alt sm" data-act="pdf1">' + ic('file', 15) + 'PDF</button></div></div>';
  if (ed) h += undoBar(g);
  if (viewNow === 'tree') h += '<div class="zoom"><button class="btn alt" data-act="zoom" data-d="-1" aria-label="Zoom out">' + ic('minus', 18) + '</button><button class="btn alt" data-act="zoom" data-d="1" aria-label="Zoom in">' + ic('plus', 18) + '</button></div>';
  // pending bye warnings
  const pend = [];
  if (O.P) { O.P.pools.forEach(p => p.B.pend.forEach(r => pend.push({ c: p.i, r, B: p.B, t: p.title }))); O.P.fB.pend.forEach(r => pend.push({ c: '', r, B: O.P.fB, t: 'Finals' })); }
  else O.B.pend.forEach(r => pend.push({ c: '', r, B: O.B, t: '' }));
  pend.filter(x => x.B.R[x.r].bye.known).forEach(x => {
    h += '<div class="warn"><span>' + (x.t ? esc(x.t) + ' · ' : '') + esc(rname(x.B.R[x.r].slots.length, x.r)) + ': the bye has not been chosen yet.</span>' + (ed ? '<button class="btn sm gold" data-act="by" data-c="' + x.c + '" data-r="' + x.r + '">Choose bye</button>' : '<span class="note" style="margin:0">Waiting for the game head</span>') + '</div>';
  });
  // lucky loser still to be chosen (manual mode) once the previous round is finished
  const llp = [];
  const scanLL = (B, c, t) => B.R.forEach((rd, r) => { if (r > 0 && B.R[r - 1].llSlot && !rd.slots.find(s => s.ll).name && B.R[r - 1].mt.every(m => m.w != null)) llp.push({ c, r, t, B }); });
  if (O.P) { O.P.pools.forEach(p => scanLL(p.B, p.i, p.title)); scanLL(O.P.fB, '', 'Finals'); } else scanLL(O.B, '', '');
  llp.forEach(x => { h += '<div class="warn"><span>' + (x.t ? esc(x.t) + ' · ' : '') + esc(rname(x.B.R[x.r].slots.length, x.r)) + ': the lucky loser has not been chosen yet.</span>' + (ed ? '<button class="btn sm gold" data-act="ll" data-c="' + x.c + '" data-r="' + x.r + '">Choose lucky loser</button>' : '<span class="note" style="margin:0">Waiting for the game head</span>') + '</div>'; });
  if (O.P) {
    let pv = POOLV[g.id];
    if (pv == null || (pv !== 'all' && pv !== 'f' && !O.P.pools[pv])) { const first = O.P.pools.find(p => !p.B.champ); pv = first ? first.i : 'f'; POOLV[g.id] = pv; }
    const chip = (v, label, done) => '<button data-act="pool" data-v="' + v + '" aria-pressed="' + (String(pv) === String(v)) + '">' + esc(label) + (done ? ic('check', 14) : '') + '</button>';
    h += '<div class="chips2" role="group" aria-label="Pools">' + chip('all', 'All', false) + O.P.pools.map(p => chip(p.i, p.title, !!p.B.champ)).join('') + chip('f', 'Finals', !!O.P.fB.champ) + '</div>';
    h += O.P.pools.filter(p => pv === 'all' || pv === p.i).map(p => {
      const meta = { name: p.title, unit: g.unit, prizes: 1, awards: [], aw: {}, names: p.names, members: g.members };
      const cOpts = c => Array.from({ length: O.P.courts }, (_, i) => '<option value="' + (i + 1) + '"' + (i + 1 === c ? ' selected' : '') + '>Court ' + (i + 1) + '</option>').join('');
      return '<section class="pcard"><div class="phead"><div><h3>' + esc(p.title) + (false ? ' <select class="pcourt" data-f="pcourt" data-p="' + p.i + '" aria-label="Court for ' + esc(p.title) + '">' + cOpts(p.court) + '</select>' : ' <span class="pbadge">Court ' + p.court + '</span>') + (p.waveCount > 1 ? '<span class="pbadge">Wave ' + p.wave + '</span>' : '') + '</h3><small class="note">' + p.count + ' ' + plural(g, p.count) + (p.kind === 'W' && O.P.f2 && M.bracketByes(p.count) ? ' · ' + M.bracketByes(p.count) + ' byes' : '') + ' · ' + p.B.matches + ' matches' + (p.kind === 'L' && p.names.length < p.count ? ' · ' + p.names.length + ' of ' + p.count + ' players known' : '') + '</small></div><div class="pwin">Winner: <b>' + (p.B.champ ? esc(p.B.champ) : '—') + '</b></div></div>' + boardHtml(meta, p.B, p.i, ed) + '</section>';
    }).join('');
    if (pv === 'all' || pv === 'f')     h += '<section class="pcard finals" id="finals-card"><div class="phead"><div><h3>Championship Finals</h3><small class="note">' + O.P.fNames.length + ' qualifiers · ' + O.P.fB.matches + ' matches</small></div><div class="pwin">Champion: <b>' + (O.P.fB.champ ? esc(O.P.fB.champ) : '—') + '</b></div></div>' + boardHtml(Object.assign({}, g, { names: O.P.fNames }), O.P.fB, '', ed) + '</section>';
  } else h += boardHtml(g, O.B, '', ed);
  h += awardsH;
  return h;
}
const lastHist = g => (S.hist || []).filter(h => h.gid === g.id).slice(-1)[0];
function undoBar(g) {
  const h = lastHist(g); if (!h) return '';
  return '<div class="undobar"><span>' + ic('reset', 15) + '<b>Last change:</b> ' + esc(h.text) + '</span><button class="btn sm alt" data-act="undo" data-id="' + h.id + '">Undo</button></div>';
}
async function undoChange(id) {
  const h = (S.hist || []).find(x => x.id === +id); if (!h) return;
  if (!confirm('Undo this change?\n\n' + h.text + '\n\nThis also undoes any later changes to this game.')) return;
  try { await api('POST', '/api/undo', { id: +id }); toast('Change undone.'); await refresh(); } catch (e) { toast(e.message, { err: true }); }
}
function boardHtml(meta, B, c, ed) {
  if (viewNow === 'tree') return '<div class="board">' + toSvg(layout(meta, B, false, ed), c) + '</div>';
  return listHtml(meta, B, c, ed);
}
function timeHtml(g, T, ed) {
  const hi = g.tdir === 'high', rk = {};
  T.rows.forEach(r => { rk[r.name] = r; });
  let o = '<div class="lst"><div class="rnd"><div class="rh"><h4>' + (hi ? 'Scores' : 'Times') + '</h4><span>' + T.done + '/' + T.n + ' entered · ' + (hi ? 'highest score wins' : 'fastest time wins') + '</span></div>';
  g.names.forEach(n => {
    const r = rk[n];
    o += '<div class="m" style="display:flex;align-items:center;gap:12px"><b style="min-width:28px;text-align:center;font-variant-numeric:tabular-nums">' + (r.rank || '–') + '</b><span style="flex:1;min-width:0;font-weight:600">' + esc(n) + ((g.members && g.members[n]) ? '<small class="mem">' + esc(g.members[n]) + '</small>' : '') + '</span>' +
      (ed ? '<input class="score" style="max-width:130px;margin:0" data-f="time" data-n="' + esc(n) + '" inputmode="decimal" placeholder="' + (hi ? 'Score' : 'm:ss.00') + '" maxlength="12" value="' + esc(r.txt) + '">' : '<b>' + (r.txt ? esc(r.txt) : '—') + '</b>') + '</div>';
  });
  return o + '</div></div>' + (T.done < T.n ? '<p class="note">The winner is decided once everyone has a ' + (hi ? 'score' : 'time') + '. Enter times like 1:02.5 or 58.3.</p>' : '');
}
function byeDialog(c) {
  const g = curGame(); if (!g || !canEdit(g)) return;
  const B = bracketOf(g, c), rd = B.R[0], st = stOf(g, c);
  const names = rd.slots.map(s => s.name);
  if (names.some(n => !n)) { openDlg('<h3>Give a bye</h3><p class="note">Finish the earlier matches first, so everyone in this round is known.</p><button class="btn alt" data-d="close">Close</button>', () => $('dlg').close()); return; }
  const cur = new Set(st.fb || []);
  openDlg('<h3>Give a bye</h3><p class="note">Tick anyone who should skip round 1 and go straight through. Everyone else is paired up.</p><div class="list">' + names.map((n, i) => '<label class="chkrow" style="display:flex;gap:10px;align-items:center;padding:10px 4px;min-height:44px"><input type="checkbox" data-i="' + i + '"' + (cur.has(n) ? ' checked' : '') + ' style="width:20px;height:20px"><span>' + esc(n) + '</span></label>').join('') + '</div><div class="row" style="margin-top:12px"><button class="btn" data-d="ok">Save</button><button class="btn alt" data-d="close">Cancel</button></div>', e => {
    const b = e.target.closest('[data-d]'); if (!b) return;
    if (b.dataset.d === 'close') return $('dlg').close();
    if (b.dataset.d !== 'ok') return;
    const sel = [...document.querySelectorAll('#dlg input[type=checkbox]')].filter(x => x.checked).map(x => names[+x.dataset.i]);
    if (sel.length > names.length - 2) { toast('At least 2 must play.', { err: true }); return; }
    if (sel.length === cur.size && sel.every(x => cur.has(x))) return $('dlg').close();
    $('dlg').close();
    mutate((x, x0) => { const s2 = stOf(x, c); s2.fb = sel; poolFix(x, x0, c); return [{ kind: 'settings', text: ctxLabel(x, c) + ': ' + (sel.length ? sel.join(', ') + (sel.length > 1 ? ' get byes' : ' gets a bye') : 'no assigned byes') }]; });
  });
}
/* who is playing right now, across ALL games (a head taps "Call to play") */
function liveIndex() {
  const ix = {};
  S.games.forEach(g => {
    if (g.format === 'time') return;
    const O = M.overall(g);
    const scan = (st, B) => {
      if (!st || !st.live) return;
      Object.keys(st.live).forEach(k => {
        const [r, mi] = k.split('-').map(Number), rd = B.R[r], mm = rd && rd.mt[mi];
        if (!mm || mm.w != null || mm.bye) return;
        mm.gr.forEach(i => { const nm = rd.slots[i].name; if (nm) M.persons(g, nm).forEach(p => { ix[p.k] = { gid: g.id, key: k, g: g.name, d: p.d }; }); });
      });
    };
    if (O.P) { O.P.pools.forEach(p => scan(g.pools[p.i], p.B)); scan(g.main, O.P.fB); } else scan(g.main, O.B);
  });
  return ix;
}
function busyOf(g, rd, m, key) {
  const ix = liveIndex(), out = [];
  m.gr.forEach(i => { const nm = rd.slots[i].name; if (nm) M.persons(g, nm).forEach(p => { const b = ix[p.k]; if (b && !(b.gid === g.id && b.key === key)) out.push({ p: p.d, g: b.g }); }); });
  return out;
}
function matchCtl(g, rd, m, mi, r, c, ed, st) {
  if (m.bye || m.w != null || !m.ready) return '';
  const key = r + '-' + mi, live = st && st.live && st.live[key], pp = st && st.pp && st.pp[key];
  const busy = live ? [] : busyOf(g, rd, m, key);
  const at = 'data-c="' + c + '" data-r="' + r + '" data-m="' + mi + '"';
  let o = '';
  if (live) o += '<span class="tg live">Playing now</span>';
  if (pp) o += '<span class="tg">Postponed</span>';
  busy.slice(0, 3).forEach(b => { o += '<span class="tg warn">' + esc(b.p) + ' is playing in ' + esc(b.g) + '</span>'; });
  return o ? '<div class="mctl">' + o + '</div>' : '';
}
function actCall(c, r, mi) {
  mutate((g, g0) => {
    const B0 = bracketOf(g0, c), rd = B0.R[r], mm = rd && rd.mt[mi];
    if (!mm || !mm.ready || mm.bye || mm.w != null) return false;
    const st = stOf(g, c), key = r + '-' + mi;
    const names = mm.gr.map(x => rd.slots[x].name).join(' vs ');
    if (st.live[key]) { delete st.live[key]; return []; }
    const busy = busyOf(g0, rd, mm, key);
    if (busy.length && !confirm(busy.map(b => b.p + ' is playing in ' + b.g).join('\n') + '\n\nCall this match anyway?')) return false;
    st.live[key] = Date.now(); delete st.pp[key];
    return [{ kind: 'live', text: ctxLabel(g, c) + ' · ' + rname(rd.slots.length, r) + ' · now playing: ' + names }];
  });
}
function actPostpone(c, r, mi) {
  mutate(g => { const st = stOf(g, c), key = r + '-' + mi; if (st.pp[key]) delete st.pp[key]; else st.pp[key] = 1; return []; });
}
function listHtml(meta, B, c, ed) {
  const G = curGame(), st0 = ctxSt(c);
  let o = '<div class="lst">';
  B.R.forEach((rd, r) => {
    if (!rd.mt.length) return;
    const real = rd.mt.filter(m => !m.bye), done = real.filter(m => m.w != null).length;
    o += '<div class="rnd"><div class="rh"><h4>' + esc(rname(rd.slots.length, r)) + '</h4><span>' + done + '/' + real.length + ' done' + (r === 0 && ed && B.per === 2 && rd.slots.length > 2 ? ' <button class="btn sm alt" data-act="fb" data-c="' + c + '" style="margin-left:8px">Give a bye</button>' : '') + '</span></div>';
    const ll = rd.slots.find(s => s.ll);
    if (ll) o += '<div class="llrow"><span class="tag ll">Lucky loser</span> ' + (ll.name ? '<b>' + esc(ll.name) + '</b>' : '<i class="note">not chosen yet</i>') + (ed ? ' <button class="btn sm alt" data-act="ll" data-c="' + c + '" data-r="' + r + '">' + (ll.name ? 'Change' : 'Choose') + '</button>' : '') + '</div>';
    rd.mt.map((m, mi) => [m, mi]).sort((x, y) => !!(st0 && st0.pp && st0.pp[r + '-' + x[1]]) - !!(st0 && st0.pp && st0.pp[r + '-' + y[1]])).forEach(([m, mi]) => {
      if (m.bye) {
        const s = rd.slots[m.gr[0]], ok = m.forced || rd.bye.resolved;
        o += '<div class="m byeM"><span class="tag">BYE</span>' + (ok ? '<b>' + esc(s.name) + '</b>' + (m.forced ? ' has a bye (assigned)' : ' goes straight through') : '<i class="note">The bye has not been chosen yet</i>') + (ed && m.auto && rd.bye.known ? ' <button class="btn sm alt" data-act="by" data-c="' + c + '" data-r="' + r + '">' + (ok ? 'Change' : 'Choose') + '</button>' : '') + '</div>';
        return;
      }
      const key = r + '-' + mi, st = ctxSt(c), sc = st && st.sc ? st.sc[key] : '';
      o += '<div class="m' + (m.ready ? '' : ' wait') + '"><div class="mt"><span>M' + m.no + (m.span > 1 ? '–' + (m.no + m.span - 1) : '') + (m.gr.length > 2 ? ' · ' + m.gr.length + '-way' : '') + '</span>' + (m.w != null ? '<span class="done">' + ic('check', 14) + 'Done</span>' : '') + '</div><div class="sides">' +
        m.gr.map((si, k) => {
          const s = rd.slots[si], label = s.name || s.ph || 'TBD', cls = m.w != null ? (m.w === k ? ' w' : ' l') : (s.name ? '' : ' ph');
          return (k ? '<span class="vs">vs</span>' : '') + '<button class="side' + cls + '" ' + (ed && m.ready ? '' : 'disabled ') + 'data-act="win" data-c="' + c + '" data-r="' + r + '" data-m="' + mi + '" data-k="' + k + '"><span>' + esc(label) + ((meta.members && s.name && meta.members[s.name]) ? '<small class="mem">' + esc(meta.members[s.name]) + '</small>' : '') + '</span>' + (s.ll ? '<i>LL</i>' : '') + (m.w === k ? ic('check', 18) : '') + '</button>';
        }).join('') + '</div>' + matchCtl(G, rd, m, mi, r, c, ed, st0) +
        (ed && m.ready ? '<details class="mmore"><summary>More</summary><button class="btn sm alt" data-act="call" data-c="' + c + '" data-r="' + r + '" data-m="' + mi + '">' + ((st0 && st0.live && st0.live[r + '-' + mi]) ? 'Stop (not playing now)' : 'Call to play now') + '</button><button class="btn sm alt" data-act="pp" data-c="' + c + '" data-r="' + r + '" data-m="' + mi + '">' + ((st0 && st0.pp && st0.pp[r + '-' + mi]) ? 'Un-postpone this match' : 'Postpone this match') + '</button><input class="score" data-f="score" data-c="' + c + '" data-r="' + r + '" data-m="' + mi + '" placeholder="Score (optional), e.g. 21-15" maxlength="30" value="' + esc(sc || '') + '"></details>' : (sc ? '<div class="scr">Score: ' + esc(sc) + '</div>' : '')) + '</div>';
    });
    o += '</div>';
  });
  if (B.semi) {
    o += '<div class="rnd"><div class="rh"><h4>3rd place match</h4><span>' + (B.semi.w != null ? '1/1 done' : '0/1 done') + '</span></div><div class="m' + (B.semi.lo[0] && B.semi.lo[1] ? '' : ' wait') + '"><div class="mt"><span>M' + B.semi.no + '</span></div><div class="sides">' +
      B.semi.lo.map((nm, i) => (i ? '<span class="vs">vs</span>' : '') + '<button class="side' + (B.semi.w != null ? (B.semi.w === i ? ' w' : ' l') : (nm ? '' : ' ph')) + '" ' + (ed && B.semi.lo[0] && B.semi.lo[1] ? '' : 'disabled ') + 'data-act="bz" data-i="' + i + '"><span>' + esc(nm || 'Semi final loser') + '</span>' + (B.semi.w === i ? ic('check', 18) : '') + '</button>').join('') + '</div></div></div>';
  }
  return o + '</div>';
}
function ctxSt(c) { const g = curGame(); if (!g) return null; return ctxKey(c) == null ? g.main : g.pools[ctxKey(c)]; }

let DAYV = 'all';
function findPlayer(q) {
  q = M.normP(q); if (q.length < 2) return '';
  const rows = [];
  S.games.forEach(g => g.names.forEach(n => { const hit = M.persons(g, n).some(p => p.k.includes(q)) || (g.kind === 'solo' && M.normP(n).includes(q)); if (hit) { const pr = M.progress(g); rows.push('<button class="pf" data-act="tab" data-id="' + esc(g.id) + '"><b>' + esc(n) + '</b><span>' + esc(g.name) + (g.day ? ' · Day ' + g.day : '') + (pr.champ ? ' · finished' : pr.done ? ' · live' : '') + '</span></button>'); } }));
  return rows.length ? rows.slice(0, 40).join('') : '<p class="note">No player found.</p>';
}
/* ---- live matches, standings, ticker, TV mode ---- */
let TV = new URLSearchParams(location.search).has('tv');
const clock = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
function liveMatches() {
  const out = [];
  S.games.forEach(g => {
    if (g.format === 'time') return;
    const O = M.overall(g);
    const scan = (st, B) => {
      if (!st || !st.live) return;
      Object.keys(st.live).forEach(k => {
        const [r, mi] = k.split('-').map(Number), rd = B.R[r], mm = rd && rd.mt[mi];
        if (!mm || mm.w != null || mm.bye) return;
        out.push({ g, t: st.live[k], round: rname(rd.slots.length, r), names: mm.gr.map(i => rd.slots[i].name || 'To be decided') });
      });
    };
    if (O.P) { O.P.pools.forEach(p => scan(g.pools[p.i], p.B)); scan(g.main, O.P.fB); } else scan(g.main, O.B);
  });
  return out.sort((a, b) => b.t - a.t);
}
/* ---- announcements, Live page, My page ---- */
function annHtml() {
  const a = S.ann; if (!a || !a.text || LS.get('sd_annx', 0) === a.t) return '';
  return '<div class="annc">' + evIcon('announce') + '<div><b>Announcement</b><span>' + esc(a.text) + '</span></div><button class="tx2" data-act="annx" aria-label="Close">&times;</button></div>';
}
function announceDialog() {
  if (!isAdmin()) return;
  openDlg('<h3>Announcement</h3><p class="note">Everyone sees this on the home page and gets an alert. For example: “Lunch at 1 pm” or “Badminton finals at 4 pm”.</p><textarea id="an-t" maxlength="200" style="min-height:110px" placeholder="Type your message">' + esc((S.ann && S.ann.text) || '') + '</textarea><div class="row" style="margin-top:12px"><button class="btn" data-d="send">Send</button>' + (S.ann ? '<button class="btn alt" data-d="clr">Remove current</button>' : '') + '<button class="btn alt" data-d="close">Cancel</button></div>', async e => {
    const b = e.target.closest('[data-d]'); if (!b) return;
    if (b.dataset.d === 'send' || b.dataset.d === 'clr') {
      const text = b.dataset.d === 'clr' ? '' : $('an-t').value.trim();
      if (b.dataset.d === 'send' && !text) { toast('Type a message first.', { err: true }); return; }
      $('dlg').close();
      try { await api('POST', '/api/announce', { text }); toast(text ? 'Announcement sent.' : 'Announcement removed.'); await refresh(); } catch (x) { toast(x.message, { err: true }); }
    }
  });
}
function allMatches(g) {
  const out = [];
  if (g.format === 'time') return out;
  const O = M.overall(g);
  const scan = (st, B, label) => B.R.forEach((rd, r) => rd.mt.forEach((mm, mi) => {
    if (mm.bye) return;
    const names = mm.gr.map(i => rd.slots[i].name), key = r + '-' + mi;
    out.push({ g, label, round: rname(rd.slots.length, r), names: names.map(n => n || 'To be decided'), raw: names, w: mm.w, ready: mm.ready, live: !!(st && st.live && st.live[key] && mm.w == null), no: mm.no });
  }));
  if (O.P) { O.P.pools.forEach(p => scan(g.pools[p.i], p.B, p.title)); scan(g.main, O.P.fB, 'Finals'); } else scan(g.main, O.B, '');
  return out;
}
function liveHtmlPage() {
  const lm = liveMatches();
  let h = '<div class="pagehead"><h2>Live</h2></div>';
  h += lm.length ? liveHtml() : '<div class="card"><p class="note" style="margin:0">No match is being played right now. When a game head taps “Call to play”, it shows here.</p></div>';
  const rows = [];
  S.games.forEach(g => {
    const pr = M.progress(g); if (pr.champ) return;
    const nx = allMatches(g).filter(m => m.ready && m.w == null && !m.live).slice(0, 3);
    if (nx.length) rows.push('<button class="gcard h' + hueOf(g) + ' upn" data-act="tab" data-id="' + esc(g.id) + '"><div class="gc-row">' + gicon(g) + '<div class="gc-main"><div class="gc-top"><h4>' + esc(g.name) + '</h4></div>' + nx.map(m => '<div class="upm"><span>' + esc(m.label ? m.label + ' · ' : '') + esc(m.round) + '</span><b>' + m.names.map(esc).join(' <em>vs</em> ') + '</b></div>').join('') + '</div></div></button>');
  });
  h += '<div class="sec">Up next</div>' + (rows.length ? '<div class="gcards">' + rows.join('') + '</div>' : '<div class="card"><p class="note" style="margin:0">Nothing is waiting to be played.</p></div>');
  return h;
}
const ME = () => LS.get('sd_me', null);
const isMine = (g, n, k) => M.persons(g, n).some(p => p.k === k) || (g.kind === 'solo' && M.normP(n) === k);
function meSuggest(q) {
  q = M.normP(q); if (q.length < 2) return '';
  const seen = new Map();
  S.games.forEach(g => g.names.forEach(n => M.persons(g, n).forEach(p => { if (p.k.includes(q) && !seen.has(p.k)) seen.set(p.k, p.d); })));
  const arr = [...seen.entries()].slice(0, 12);
  return arr.length ? arr.map(([k, d]) => '<button class="pf" data-act="setme" data-k="' + esc(k) + '" data-n="' + esc(d) + '"><b>' + esc(d) + '</b></button>').join('') : '<p class="note">No player found. Try another spelling.</p>';
}
function myMatches(k) {
  const res = [];
  S.games.forEach(g => {
    const mine = g.names.filter(n => isMine(g, n, k)); if (!mine.length) return;
    const pr = M.progress(g), O = M.overall(g);
    const ms = allMatches(g).filter(m => m.raw.some(n => n && mine.includes(n)));
    res.push({ g, mine, ms, pr, champ: O.champ && mine.includes(O.champ) });
  });
  return res;
}
function myNext(k) {
  let live = null, next = null;
  myMatches(k).forEach(r => r.ms.forEach(m => { if (m.live && !live) live = m; else if (m.ready && m.w == null && !m.live && !next) next = m; }));
  return live ? { m: live, live: true } : next ? { m: next } : null;
}
function myCard() {
  const me = ME(); if (!me) return '<button class="mycard" data-act="tab" data-id="__me">' + ic('user', 20) + '<div><b>Find your matches</b><span>Tell us your name once and see your next match here</span></div></button>';
  const nx = myNext(me.k);
  return '<button class="mycard' + (nx && nx.live ? ' live' : '') + '" data-act="tab" data-id="__me">' + ic('user', 20) + '<div><b>' + (nx ? (nx.live ? 'You are playing now' : 'Your next match') : 'Hi ' + esc(me.d.split(' ')[0])) + '</b><span>' + (nx ? esc(nx.m.g.name) + ' · ' + nx.m.names.map(esc).join(' vs ') : 'No match waiting for you right now') + '</span></div></button>';
}
function meHtml() {
  const me = ME();
  let h = '<div class="pagehead"><h2>My matches</h2>' + (me ? '<button class="btn alt sm" data-act="clrme">Not me</button>' : '') + '</div>';
  if (!me) return h + '<div class="card"><h3>Who are you?</h3><p class="note">Type your name. We will show only your games, your next match, and alert you about your games.</p><input class="t" id="meq" placeholder="Your name" autocomplete="off"><div id="meres" class="pfl"></div></div>';
  const rows = myMatches(me.k);
  h += '<div class="hero2"><b>' + esc(me.d) + '</b><span>' + (rows.length ? rows.length + (rows.length > 1 ? ' games' : ' game') : 'Not in any game yet') + '</span></div>';
  const nx = myNext(me.k);
  if (nx) h += '<div class="card nxt' + (nx.live ? ' live' : '') + '"><h3>' + (nx.live ? 'Playing now' : 'Next match') + '</h3><div class="upm"><span>' + esc(nx.m.g.name) + (nx.m.label ? ' · ' + esc(nx.m.label) : '') + ' · ' + esc(nx.m.round) + '</span><b>' + nx.m.names.map(esc).join(' <em>vs</em> ') + '</b></div></div>';
  if (!rows.length) return h + '<p class="note">We could not find this name in any game. Tap “Not me” and search again.</p>';
  h += rows.map(r => {
    const g = r.g;
    const list = r.ms.map(m => {
      const mi = m.raw.findIndex(n => n && r.mine.includes(n)), others = m.names.filter((x, i) => i !== mi);
      let st, cls;
      if (m.w != null) { const won = m.w === mi; st = won ? 'Won' : 'Lost'; cls = won ? 'w' : 'l'; }
      else if (m.live) { st = 'Playing now'; cls = 'p'; } else if (m.ready) { st = 'Next'; cls = 'n'; } else { st = 'Waiting'; cls = 'x'; }
      return '<div class="mrow2 ' + cls + '"><i></i><span>' + esc(m.round) + '</span><b>vs ' + (others.map(esc).join(', ') || '—') + '</b><em>' + st + '</em></div>';
    }).join('');
    return '<button class="gcard h' + hueOf(g) + '" data-act="tab" data-id="' + esc(g.id) + '"><div class="gc-row">' + gicon(g) + '<div class="gc-main"><div class="gc-top"><h4>' + esc(g.name) + '</h4>' + (r.champ ? '<span class="st done">' + ic('trophy', 14) + 'Winner</span>' : r.pr.champ ? '<span class="st done">Finished</span>' : '') + '</div><div class="gc-meta">' + esc(r.mine.join(', ')) + '</div></div></div><div class="mlist2">' + (list || '<span class="note">Matches appear once the draw is ready.</span>') + '</div></button>';
  }).join('');
  return h;
}
function vsHtml(m) {
  const mem = n => (m.g.members && m.g.members[n]) ? '<small>' + esc(m.g.members[n]) + '</small>' : '';
  return '<div class="lv-vs">' + m.names.map(n => '<div><b>' + esc(n) + '</b>' + mem(n) + '</div>').join(m.names.length === 2 ? '<em>VS</em>' : '') + '</div>';
}
function liveHtml() {
  const lm = liveMatches(); if (!lm.length) return '';
  return '<div class="sec">Playing right now</div><div class="lvs">' + lm.map(m => '<button class="lv h' + hueOf(m.g) + '" data-act="tab" data-id="' + esc(m.g.id) + '"><div class="lv-top"><span class="lvd">LIVE</span><span class="lv-g">' + esc(m.g.name) + ' · ' + esc(m.round) + '</span>' + gicon(m.g) + '</div>' + vsHtml(m) + '</button>').join('') + '</div>';
}
function standings() {
  const T = {}, pts = [5, 3, 1];
  S.games.forEach(g => {
    if (kindOf(g) !== 'solo') return;
    const w = winnersOf(g); if (!w) return;
    w.forEach((p, i) => { const k = (p.m || '').trim(); if (!k || k.length > 24) return; const t = T[k] || (T[k] = { k, pts: 0, m: [0, 0, 0] }); t.pts += pts[i]; t.m[i]++; });
  });
  return Object.values(T).sort((a, b) => b.pts - a.pts || b.m[0] - a.m[0]);
}
function standRows(R, n) {
  const mx = R[0].pts || 1;
  return '<div class="stand">' + R.slice(0, n).map((t, i) => '<div class="sr r' + (i + 1) + '"><span class="sn">' + (i + 1) + '</span><div class="sm"><div class="sl"><b>' + esc(t.k) + '</b><span>' + t.pts + ' pts</span></div><div class="sb"><i style="width:' + Math.round(t.pts * 100 / mx) + '%"></i></div><small>' + t.m[0] + ' gold · ' + t.m[1] + ' silver · ' + t.m[2] + ' bronze</small></div></div>').join('') + '</div>';
}
function standHtml() {
  const R = standings(); if (!R.length) return '';
  return '<div class="sec">Stream standings <small>gold 5 · silver 3 · bronze 1</small></div>' + standRows(R, 8);
}
function tickerHtml() {
  const ev = S.feed.filter(e => e.kind === 'result' || e.kind === 'champ').slice(-10).reverse();
  if (!ev.length) return '';
  const it = ev.map(e => '<span class="tki k-' + evOf(e.kind) + '">' + ic(EV[evOf(e.kind)].ic, 14) + esc(e.text) + '</span>').join('');
  return '<div class="tick" aria-label="Latest results"><div class="tk-in">' + it + it + '</div></div>';
}
function tvHtml() {
  const lm = liveMatches(), R = standings(), ev = S.feed.filter(e => e.kind === 'result' || e.kind === 'champ').slice(-8).reverse();
  const tile = m => '<div class="tvtile h' + hueOf(m.g) + '"><div class="lv-top"><span class="lvd">LIVE</span><span class="lv-g">' + esc(m.g.name) + ' · ' + esc(m.round) + '</span>' + gicon(m.g) + '</div>' + vsHtml(m) + '</div>';
  return '<div class="tvwrap"><div class="tvh"><div class="tvt1">' + esc(S.ev) + '</div><div class="tvclk" id="tvclock">' + clock() + '</div><button class="tvx" data-act="tvx" aria-label="Exit TV mode">&times;</button></div><div class="tvg"><section><h3>Playing now</h3>' +
    (lm.length ? '<div class="tvm">' + lm.slice(0, 6).map(tile).join('') + '</div>' : '<p class="tvnone">No match is being played right now.</p>') +
    '</section><section>' + (R.length ? '<h3>Stream standings</h3>' + standRows(R, 6) : '') + '<h3>Latest results</h3>' +
    (ev.length ? '<ul class="tvf">' + ev.map(e => '<li>' + evIcon(e.kind) + '<div><b>' + esc(e.text) + '</b><small>' + esc(e.g ? e.g + ' · ' : '') + ago(e.t) + '</small></div></li>').join('') + '</ul>' : '<p class="tvnone">Results will appear here.</p>') + '</section></div></div>';
}
function heroHtml(info) {
  const live = info.filter(x => x.on).length, fin = info.filter(x => x.pr.champ).length, rest = info.length - live - fin;
  const players = info.reduce((a, x) => a + x.g.names.length, 0);
  const head = !info.length ? 'Welcome' : fin === info.length ? 'That’s a wrap!' : live ? (live + (live === 1 ? ' game is' : ' games are') + ' on right now') : fin ? 'Next round coming up' : 'Ready when you are';
  return '<section class="hero' + (live ? ' on' : '') + '"><div><h2>' + head + '</h2><p>' + fin + ' finished · ' + rest + ' yet to start · ' + players + ' players</p></div><div class="hero-n"><b>' + live + '</b><span>live now</span></div><span class="wm">' + ic('trophy', 150) + '</span></section>';
}
function homeHtml() {
  const lids = new Set(liveMatches().map(m => m.g.id));
  const info = S.games.map(g => { const pr = M.progress(g); return { g, pr, o: M.overall(g), on: !pr.champ && (pr.done > 0 || lids.has(g.id)) }; });
  let h = annHtml() + tickerHtml() + heroHtml(info) + liveHtml() + standHtml() + '<div class="pagehead"><h2>Games</h2></div>' + (isAdmin() ? '<div class="qa"><button data-act="newgame">' + ic('plus', 22) + '<span>New game</span></button><button data-act="tv">' + ic('tv', 22) + '<span>TV mode</span></button><button data-act="tab" data-id="__fame">' + ic('trophy', 22) + '<span>Winners</span></button><button data-act="tab" data-id="__admin">' + ic('send', 22) + '<span>Share</span></button><button data-act="announce">' + ic('bell', 22) + '<span>Announce</span></button></div>' : '');
  if (!S.games.length) return h + '<div class="card"><h3>No games yet</h3><p class="note">' + (isAdmin() ? 'Tap “Share links” and add your games with “Import games from file”, or tap “New game”.' : 'The organiser has not added any games yet. This page updates by itself.') + '</p></div>';
  h += myCard() + '<input class="t" id="pq" placeholder="Search a player to see their games" autocomplete="off" aria-label="Search a player"><div id="pres" class="pfl"></div>';
  const card = ({ g, pr, o, on }) => {
    const pct = pr.total ? Math.round(pr.done * 100 / pr.total) : 0;
    const st = pr.champ ? '<span class="st done">' + ic('check', 14) + 'Finished</span>' : on ? '<span class="st live">Playing</span>' : '';
    const dot = SEEN && SEEN[g.id] != null && g.v > SEEN[g.id];
    return '<button class="gcard h' + hueOf(g) + (on ? ' on' : '') + '" data-act="tab" data-id="' + esc(g.id) + '">' + (dot ? '<i class="nd2"></i>' : '') + '<div class="gc-row">' + gicon(g) + '<div class="gc-main"><div class="gc-top"><h4>' + esc(g.name) + '</h4>' + st + '</div><div class="gc-meta">' + (g.day ? 'Day ' + g.day + ' · ' : '') + g.names.length + ' ' + plural(g, g.names.length) + (pr.total ? ' · ' + pr.done + ' of ' + pr.total + (g.format === 'time' ? ' entered' : ' matches') : '') + '</div></div></div>' + (pr.done && !pr.champ ? '<div class="bar"><i style="width:' + pct + '%"></i></div>' : '') + (pr.champ ? '<div class="gc-pod"><div class="rk r1"><em>1</em>' + esc(o.champ || '') + '</div></div>' : '') + '</button>';
  };
  const grp = (t, a) => a.length ? '<div class="sec">' + t + '</div><div class="gcards">' + a.map(card).join('') + '</div>' : '';
  const fol = info.filter(x => FOLLOW.includes(x.g.id));
  if (fol.length) h += '<div class="sec">' + ic('star', 14) + ' Following</div><div class="gcards">' + fol.map(card).join('') + '</div><p class="note" style="margin:4px 0 0">You get alerts only for the games you follow.</p>';
  h += grp('Playing now', info.filter(x => x.on)) + grp('Not started', info.filter(x => !x.pr.champ && !x.on)) + grp('Finished', info.filter(x => x.pr.champ));
  return h;
}

function adminHtml() {
  const base = location.origin;
  const wa = (t, l) => 'https://wa.me/?text=' + encodeURIComponent(t + l);
  const lrow = (title, sub, link, msg, extra) => '<div class="hrow"><b>' + esc(title) + '</b>' + (sub ? '<span class="note" style="margin:0">' + sub + '</span>' : '') + '<div class="row"><button class="btn sm" data-act="copy" data-t="' + esc(link) + '">' + ic('copy', 15) + 'Copy link</button><a class="btn sm alt" style="text-decoration:none;display:inline-flex;align-items:center" href="' + esc(wa(msg, link)) + '" target="_blank" rel="noopener">' + ic('send', 15) + 'WhatsApp</a>' + (extra || '') + '</div></div>';
  let h = '<div class="pagehead"><h2>Share links</h2></div>';
  h += '<div class="card"><h3>Add games</h3><div class="row"><button class="btn" data-act="import">' + ic('upload', 16) + 'Import games from file</button><button class="btn alt" data-act="newgame">' + ic('plus', 16) + 'New game</button><button class="btn alt" data-act="pdfall">' + ic('file', 16) + 'PDF of all games</button><button class="btn alt" data-act="printall">' + ic('printer', 16) + 'Print all games</button></div><input type="file" id="imp-file" accept=".json" hidden></div>';
  h += '<div class="card"><h3>Backup</h3><p class="note">Save all games and results in one file. Do this before the event and during lunch. If anything goes wrong, restore it here.</p><div class="row"><button class="btn" data-act="backup">' + ic('download', 16) + 'Download backup</button><button class="btn alt" data-act="restore0">' + ic('upload', 16) + 'Restore from backup</button></div><input type="file" id="res-file" accept=".json" hidden></div>';
  h += '<div class="card"><h3>1. Everyone (view only)</h3>' + lrow('Scoreboard link', 'Anyone with this link can watch. No one can change anything.', base + '/', 'Live scores for ' + S.ev + ': ', '<button class="btn sm alt" data-act="qr" data-t="' + esc(base + '/') + '" data-n="Live scoreboard">' + ic('qr', 15) + 'QR</button>') + '</div>';
  h += '<div class="card"><h3>2. Game heads</h3><p class="note">Send each head their own link. They can change only their own game.</p>' + S.games.map(g => lrow(g.name, g.head ? esc(g.head) : '', base + '/?k=' + g.key, 'You are the head of ' + g.name + ' for ' + S.ev + '. Open this link to update scores: ', '<button class="btn sm alt" data-act="qr" data-t="' + esc(base + '/?k=' + g.key) + '" data-n="' + esc(g.name) + '">' + ic('qr', 15) + 'QR</button><button class="btn sm alt" data-act="newkey" data-id="' + esc(g.id) + '">Reset link</button>')).join('') + '</div>';
  h += '<div class="card"><h3>3. Your admin link</h3><p class="note">Private. It lets you edit everything. Open it on your other devices.</p><div class="row"><button class="btn sm" data-act="copy" data-t="' + esc(base + '/?k=' + KEY) + '">' + ic('copy', 15) + 'Copy admin link</button></div></div>';
  if ((S.hist || []).length) h += '<div class="card"><h3>Recent changes</h3><p class="note">Made a mistake? Undo it here. Everything is also backed up automatically.</p>' + S.hist.slice().reverse().slice(0, 12).map(x => '<div class="hrow"><b>' + esc(x.g) + '</b><span class="note" style="margin:0">' + esc(x.text) + ' · ' + esc(x.by) + ' · ' + ago(x.t) + '</span><div class="row"><button class="btn sm alt" data-act="undo" data-id="' + x.id + '">' + ic('reset', 15) + 'Undo</button></div></div>').join('') + '</div>';
  if (S.trash.length) h += '<div class="card"><h3>Removed games</h3>' + S.trash.map(g => '<div class="hrow"><b>' + esc(g.name) + '</b><div class="row"><button class="btn sm" data-act="restore" data-id="' + esc(g.id) + '">Restore</button><button class="btn sm red" data-act="purge" data-id="' + esc(g.id) + '">Delete forever</button></div></div>').join('') + '</div>';
  return h;
}

/* ---------------- notifications panel ---------------- */
function ago(t) {
  const s = Math.max(0, (Date.now() - t) / 1000);
  if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + ' min ago'; if (s < 86400) return Math.floor(s / 3600) + ' h ago';
  return new Date(t).toLocaleDateString();
}
function openBell() {
  const prev = READ;
  const list = S.feed.slice().reverse().slice(0, 60);
  const supports = 'Notification' in window;
  openDlg('<h3>Updates</h3>' +
    '<div class="row"><label class="row" style="gap:6px"><input type="checkbox" id="psound"' + (PREFS.sound ? ' checked' : '') + '> Sound</label>' +
    (supports ? '<label class="row" style="gap:6px"><input type="checkbox" id="psys"' + (PREFS.sys && Notification.permission === 'granted' ? ' checked' : '') + '> Phone alerts</label>' : '') + '</div>' +
    '<p class="note">Phone alerts show a notification while this page is open in the background. Keep the tab or installed app open to get them.</p>' +
    (list.length ? '<ul class="feed">' + list.map(e => '<li data-gid="' + esc(e.gid || '') + '" class="fe ' + (prev != null && e.id > prev && e.actor !== S.me.actor ? 'new' : '') + '">' + evIcon(e.kind) + '<div><b>' + esc(e.text) + '</b><small>' + esc((EV[evOf(e.kind)].t) + ' · ' + (e.g ? e.g + ' · ' : '')) + esc(e.by) + ' · ' + ago(e.t) + '</small></div></li>').join('') + '</ul>' : '<p class="note">No updates yet.</p>') +
    '<button class="btn alt" data-d="close">Close</button>', e => {
    const li = e.target.closest('li[data-gid]');
    if (li) { $('dlg').close(); if (li.dataset.gid) goGame(li.dataset.gid); }
  });
  READ = S.feed.reduce((a, e) => Math.max(a, e.id), 0); LS.set('sd_read', READ); renderHead();
  $('psound').onchange = e => { PREFS.sound = e.target.checked; LS.set('sd_prefs', PREFS); if (PREFS.sound) beep(); };
  const ps = $('psys');
  if (ps) ps.onchange = async e => {
    if (!e.target.checked) { PREFS.sys = false; LS.set('sd_prefs', PREFS); return; }
    try {
      const p = await Notification.requestPermission();
      PREFS.sys = p === 'granted';
      if (PREFS.sys && 'serviceWorker' in navigator) await navigator.serviceWorker.register('sw.js');
      if (!PREFS.sys) { e.target.checked = false; toast('Notifications are blocked in your browser settings.', { err: true }); }
    } catch (x) { PREFS.sys = false; e.target.checked = false; }
    LS.set('sd_prefs', PREFS);
  };
}
function goGame(id) { if (id !== CUR && (id === '__home' || id === '__live' || id === '__me' || game(id) || ((id === '__admin' || id === '__fame') && isAdmin()))) { CUR = id; LS.set('sd_cur', CUR); renderAll(); scrollTo(0, 0); } }

/* ---------------- actions ---------------- */
const hasRes = g => M.hasResults(g);
const okReset = g => !hasRes(g) || confirm('This clears all the results of this game. Continue?');
function copyText(t) {
  const done = () => toast('Copied');
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(done, () => fb());
  else fb();
  function fb() {
    const ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = 0; document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e) { } ta.remove();
    ok ? done() : prompt('Copy this link:', t);
  }
}
const entriesText = g => g.names.map(n => (g.members && g.members[n]) ? n + ': ' + g.members[n] : n).join('\n');
function parseEntries(text, kind) {
  const rows = text.split('\n').map(l => l.trim()).filter(Boolean).map(l => {
    const i = kind === 'team' ? l.indexOf(':') : -1;
    return i > 0 ? { n: l.slice(0, i).trim(), m: l.slice(i + 1).trim() } : { n: l, m: '' };
  }).filter(r => M.str(r.n, 60)).slice(0, 256);
  const names = M.normNames(rows.map(r => r.n)), members = {};
  rows.forEach((r, i) => { if (r.m) members[names[i]] = M.str(r.m, 200); });
  return { names, members };
}
function saveEntries(ent, note) {
  const g = curGame(); if (!g) return false;
  if (ent.names.length < 2) { toast('At least 2 names are needed.', { err: true }); return false; }
  if (!okReset(g)) return false;
  mutate(x => { x.names = ent.names; x.members = M.cleanMembers(ent.members, ent.names); M.resetAll(x); delete POOLV[x.id]; return [{ kind: 'names', text: 'List updated: ' + ent.names.length + ' ' + plural(x, ent.names.length) + (note ? ' (' + note + ')' : '') + '. Results cleared.' }]; });
  toast(ent.names.length + ' ' + plural(g, ent.names.length) + ' saved.');
  return true;
}
function shuffle() {
  const g = curGame(); if (!g || !okReset(g)) return;
  mutate(x => {
    const a = x.names;
    for (let i = a.length - 1; i > 0; i--) { const r = Math.floor(Math.random() * (i + 1)); [a[i], a[r]] = [a[r], a[i]]; }
    M.resetAll(x); delete POOLV[x.id];
    return [{ kind: 'draw', text: 'Lottery draw done — the new bracket is ready (' + a.length + ' ' + plural(x, a.length) + ').' }];
  });
}
/* ---- spreadsheet / csv: first text cell = name, other text cells = members (teams) ---- */
function pickRows(rows, kind) {
  const hdr = /^(s\.?\s*no|sr|no|#|name|naam|player|team|players|teams|participant)/i;
  const out = [];
  rows.forEach((row, i) => {
    const cells = (row || []).map(v => String(v == null ? '' : v).trim()).filter(v => v && !/^\d+(\.0+)?$/.test(v));
    if (!cells.length) return;
    if (i === 0 && hdr.test(cells[0])) return;
    out.push(kind === 'team' && cells.length > 1 ? cells[0] + ': ' + cells.slice(1).join(', ') : cells[0]);
  });
  return out;
}
async function readFile(f, kind) {
  if (/\.(xlsx|xls)$/i.test(f.name)) {
    if (!window.XLSX) throw new Error('The Excel reader did not load. Check your internet or use a CSV file.');
    const wb = XLSX.read(await f.arrayBuffer(), { type: 'array' }), ws = wb.Sheets[wb.SheetNames[0]];
    return pickRows(XLSX.utils.sheet_to_json(ws, { header: 1, blankrows: false }), kind);
  }
  const tx = await f.text(), first = tx.split('\n')[0];
  const sep = /\t/.test(tx) ? '\t' : /;/.test(first) && !/,/.test(first) ? ';' : ',';
  return pickRows(tx.split(/\r?\n/).map(l => l.split(sep).map(c => c.replace(/^"|"$/g, ''))), kind);
}
function setField(el) {
  const f = el.dataset.f, v = el.value;
  if (f === 'name') return mutate(x => { const nv = M.str(v, 40) || 'Game'; if (nv === x.name) return false; const old = x.name; x.name = nv; return [{ kind: 'settings', text: 'Game renamed: ' + old + ' → ' + nv }]; }, true);
  if (f === 'aw') return mutate(x => { const a = el.dataset.a, nv = M.str(v, 60); if ((x.aw[a] || '') === nv) return false; if (nv) x.aw[a] = nv; else delete x.aw[a]; return nv ? [{ kind: 'award', text: a + ': ' + nv }] : []; }, true);
  if (f === 'pcourt') return mutate(x => { x.poolCourts[el.dataset.p] = +v; return []; });
  if (f === 'headof') return mutateG(el.dataset.id, x => { x.head = M.str(v, 40); return []; }, true);
  if (f === 'time') return mutate((x, x0) => { x.times = x.times || {}; const n = el.dataset.n, nv = M.str(v, 12); if ((x.times[n] || '') === nv) return false; if (nv && M.parseTime(nv) == null) { toast('Enter a time like 1:02.5 or 58.3', { err: true }); el.value = x.times[n] || ''; return false; } if (nv) x.times[n] = nv; else delete x.times[n]; const notes = [{ kind: 'result', text: x.name + ': ' + n + (nv ? ' → ' + nv : ': entry removed') }]; const c0 = M.overall(x0).champ, c1 = M.overall(x).champ; if (c1 && c1 !== c0) notes.push({ kind: 'champ', text: c1 + ' won ' + x.name + '!' }); return notes; }, true);
  if (f === 'score') return actScore(el.dataset.c, +el.dataset.r, +el.dataset.m, v);
}

/* ---------------- quick-action dialogs (no settings page, no scrolling) ---------------- */
const abtn = (act, icon, label) => '<button class="abtn" data-act="' + act + '">' + ic(icon, 20) + '<span>' + label + '</span></button>';
const actionsHtml = g => '';
function manageDialog() {
  const g = curGame(); if (!g || !canEdit(g)) return;
  const row = (a, t, d) => '<button class="mrow" data-act="' + a + '"><b>' + t + '</b><span>' + d + '</span></button>';
  openDlg('<h3>Manage ' + esc(g.name) + '</h3><div class="mlist">' + row('dPlayers', 'Players', 'Add, remove or rename. Upload a list. Make teams.') + (g.format === 'time' ? '' : row('shuffle', 'Shuffle the draw', 'Mix who plays whom.')) + row('dFormat', 'How it’s played', 'Knockout, groups, time ranking, pools, byes.') + (M.overall(g).P ? row('dMove', 'Move a player to another pool', 'Change someone’s pool. Other results stay.') : '') + row('dMore', 'Other settings', 'Day, prizes, awards, head, clear results, delete.') + '</div><button class="btn alt" data-d="close">Close</button>', () => {});
}
const selOpts = (cur, opts) => opts.map(([v, t]) => '<option value="' + v + '"' + (String(cur) === String(v) ? ' selected' : '') + '>' + esc(t) + '</option>').join('');

function moveDialog() {
  const g = curGame(); if (!g || !canEdit(g)) return;
  const P = M.overall(g).P; if (!P) { toast('This game has no pools.', { err: true }); return; }
  const W = P.pools.filter(p => p.kind !== 'L');
  const where = {}; W.forEach(p => p.names.forEach(n => { where[n] = p; }));
  const names = Object.keys(where);
  openDlg('<h3>Move a player</h3><p class="note">Pick a player and the pool where they should play. Results that are not affected stay as they are.</p><label class="f" for="mv-p">Player</label><select id="mv-p">' + names.map((n, i) => '<option value="' + i + '">' + esc(n) + ' · now in ' + esc(where[n].title) + '</option>').join('') + '</select><label class="f" for="mv-t" style="margin-top:10px">Move to</label><select id="mv-t">' + W.map(p => '<option value="' + p.i + '">' + esc(p.title) + ' (' + p.names.length + ')</option>').join('') + '</select><div class="row" style="margin-top:14px"><button class="btn" data-d="go">Move</button>' + (g.pmap && Object.keys(g.pmap).length ? '<button class="btn alt" data-d="undo">Undo all moves</button>' : '') + '<button class="btn alt" data-d="close">Cancel</button></div>', e => {
    const b = e.target.closest('[data-d]'); if (!b) return;
    if (b.dataset.d === 'go') {
      const n = names[+$('mv-p').value], t = +$('mv-t').value;
      if (where[n].i === t) { toast('Already in that pool.', { err: true }); return; }
      if (where[n].names.length <= (P.f2 ? 3 : 2)) { toast('That pool would become too small.', { err: true }); return; }
      $('dlg').close();
      mutate((x, x0) => { x.pmap = Object.assign({}, x.pmap || {}); x.pmap[n] = t; prune(x, x0); return [{ kind: 'settings', text: n + ' moved from ' + where[n].title + ' to ' + W.find(p => p.i === t).title }]; });
    }
    if (b.dataset.d === 'undo') { $('dlg').close(); mutate((x, x0) => { x.pmap = {}; prune(x, x0); return [{ kind: 'settings', text: 'Player moves undone' }]; }); }
  });
}
function playersDialog() {
  const g = curGame(); if (!g || !canEdit(g)) return;
  const kind = kindOf(g);
  const hint = kind === 'team' ? 'One team per line. Add the members after a colon, for example “Thunder: Ravi, Amit, Neel”.' : kind === 'pair' ? 'One pair per line, for example “Ravi & Amit”. Or list single players and tap “Pair up randomly”.' : 'One player per line.';
  const count = () => { const n = parseEntries($('pl-text').value, kind).names.length; $('pl-count').textContent = n + ' ' + plural(g, n); };
  openDlg('<h3>Players</h3><p class="note">' + hint + '</p><textarea id="pl-text" style="min-height:230px">' + esc(entriesText(g)) + '</textarea><p class="note" id="pl-count"></p>' +
    '<div class="row"><button class="btn" data-d="save">Save list</button><button class="btn alt" data-d="upload">' + ic('upload', 16) + 'Upload Excel / CSV</button>' + (kind === 'pair' ? '<button class="btn alt" data-d="pair">' + ic('shuffle', 16) + 'Pair up randomly</button>' : '') + '<button class="btn alt" data-d="close">Cancel</button></div>' +
    '<input type="file" id="pl-file" accept=".csv,.txt,.xlsx,.xls" hidden><p class="note">Saving a new list clears the results of this game.</p>' + ((g.roster && g.roster.length) ? '<details class="mmore" open><summary>' + g.roster.length + ' students signed up for this game</summary><p class="note">Students make their own teams: type “Team name: member, member”. Or let the app make random teams.</p><div class="row"><input class="t" id="pl-size" type="number" min="2" max="30" value="11" style="max-width:90px" aria-label="Team size"><button class="btn alt" data-d="rteams">Make random teams of this size</button></div><textarea readonly style="min-height:110px">' + esc(g.roster.join(', ')) + '</textarea></details>' : ''), e => {
    const b = e.target.closest('[data-d]'); if (!b) return;
    if (b.dataset.d === 'save') { if (saveEntries(parseEntries($('pl-text').value, kind))) $('dlg').close(); }
    if (b.dataset.d === 'upload') $('pl-file').click();
    if (b.dataset.d === 'rteams') {
      const sz = Math.max(2, Math.min(30, +$('pl-size').value || 11)), p = g.roster.slice();
      for (let i = p.length - 1; i > 0; i--) { const r = Math.floor(Math.random() * (i + 1)); [p[i], p[r]] = [p[r], p[i]]; }
      const nt = Math.max(2, Math.round(p.length / sz)), out = Array.from({ length: nt }, () => []);
      p.forEach((x, i) => out[i % nt].push(x));
      $('pl-text').value = out.map((l, i) => 'Team ' + (i + 1) + ': ' + l.join(', ')).join('\n'); count();
    }
    if (b.dataset.d === 'pair') {
      const players = $('pl-text').value.split('\n').flatMap(l => l.split(/\s*&\s*/)).map(x => x.trim()).filter(Boolean);
      for (let i = players.length - 1; i > 0; i--) { const r = Math.floor(Math.random() * (i + 1)); [players[i], players[r]] = [players[r], players[i]]; }
      const out = []; for (let i = 0; i < players.length; i += 2) out.push(i + 1 < players.length ? players[i] + ' & ' + players[i + 1] : players[i] + ' (needs a partner)');
      $('pl-text').value = out.join('\n'); count();
    }
  });
  dlgInput = async e => {
    if (e.target.id === 'pl-file') {
      const f = e.target.files[0]; if (!f) return;
      try { const rows = await readFile(f, kind); if (rows.length < 2) throw new Error('Could not find at least 2 names. Put the names in the first column.'); $('pl-text').value = rows.join('\n'); count(); toast(rows.length + ' names loaded. Check them, then tap Save list.'); }
      catch (err) { toast(err.message || 'Could not read the file.', { err: true }); }
      e.target.value = '';
    } else if (e.target.id === 'pl-text') count();
  };
  count();
}

function formatDialog() {
  const g = curGame(); if (!g || !canEdit(g)) return;
  const pools = !!(g.poolSize || g.poolPattern);
  const odd = [['bye', 'Give one a bye'], ['three', 'Play one 3-way match']];
  openDlg('<h3>Format &amp; rules</h3>' + (g.fmt2 ? '<div class="expl">Format 2 is on: the pools follow the number of courts. Use the Format 1 / Format 2 switch on the game page to go back.</div>' : '') +
    '<label class="f">How is this game played?</label><select class="t" id="fm-mode">' + selOpts(g.format || 'knockout', [['knockout', 'Knockout — head-to-head matches'], ['multi', 'Groups — 3 to 6 play together, winner advances (Ludo)'], ['time', 'Time / score ranking — everyone plays alone (NFS)']]) + '</select>' +
    '<div id="fm-per" hidden><label class="f">Players per table</label><select class="t" id="fm-perv">' + selOpts(g.per || 4, [[3, '3'], [4, '4'], [5, '5'], [6, '6']]) + '</select></div>' +
    '<div id="fm-tdir" hidden><label class="f">Who wins?</label><select class="t" id="fm-tdirv">' + selOpts(g.tdir || 'low', [['low', 'Lowest time (fastest)'], ['high', 'Highest score']]) + '</select></div>' +
    '<div id="fm-ko"><label class="f">Format</label><select class="t" id="fm-fmt"><option value="0"' + (pools ? '' : ' selected') + '>Straight bracket (one knockout)</option><option value="1"' + (pools ? ' selected' : '') + '>Pools, then a finals</option></select>' +
    '<div id="fm-pools"' + (pools ? '' : ' hidden') + '><div class="grid2 two"><div><label class="f">Pool size</label><input class="t" type="number" id="fm-size" min="2" max="128" value="' + (g.poolSize || 8) + '"></div><div><label class="f">Courts</label><input class="t" type="number" id="fm-courts" min="1" max="32" value="' + g.courts + '"></div></div>' +
    '<label class="f">Custom pool sizes (optional)</label><input class="t" id="fm-pat" placeholder="e.g. 10,10,11" value="' + esc(g.poolPattern) + '"></div>' +
    '<div class="expl" id="fm-prev"></div>' +
    '<label class="f">If round 1 has an odd number</label><select class="t" id="fm-odd0">' + selOpts(g.odd0, odd) + '</select>' +
    '<label class="f">If a later round has an odd number</label><select class="t" id="fm-oddN">' + selOpts(g.oddN, [['ll', 'Add a lucky loser']].concat(odd)) + '</select>' +
    '<label class="f">Who gets the bye / lucky loser</label><select class="t" id="fm-pick">' + selOpts(g.pick, [['random', 'Automatic random draw'], ['manual', 'The head picks']]) + '</select>' +
    '<div class="expl" id="fm-odd"></div></div>' +
    '<div class="row" style="margin-top:14px"><button class="btn" data-d="apply">Apply</button><button class="btn alt" data-d="close">Cancel</button></div>', e => {
    if (!e.target.closest('[data-d="apply"]')) return;
    const fmt = $('fm-fmt').value === '1', size = Math.max(2, Math.min(128, +$('fm-size').value || 8));
    const mode = $('fm-mode').value, nw = { format: mode, per: +$('fm-perv').value || 4, tdir: $('fm-tdirv').value, poolSize: fmt && mode === 'knockout' ? size : 0, poolPattern: fmt && mode === 'knockout' ? $('fm-pat').value.replace(/[^\d,;+ ]/g, '').trim() : '', courts: Math.max(1, Math.min(32, +$('fm-courts').value || 1)), odd0: $('fm-odd0').value, oddN: $('fm-oddN').value, pick: $('fm-pick').value };
    if (g.fmt2) nw.fmt2 = nw.format === 'knockout';
    const structural = nw.format !== (g.format || 'knockout') || (nw.format === 'multi' && nw.per !== (g.per || 4)) || (nw.format === 'time' && nw.tdir !== (g.tdir || 'low')) || nw.poolSize !== (g.poolSize || 0) || nw.poolPattern !== (g.poolPattern || '') || nw.odd0 !== g.odd0 || nw.oddN !== g.oddN || (g.fmt2 && (nw.courts !== g.courts || !nw.fmt2));
    if (structural && !okReset(g)) return;
    $('dlg').close();
    mutate(x => {
      Object.assign(x, nw);
      if (nw.format !== 'knockout') { x.poolSize = 0; x.poolPattern = ''; }
      if (structural) { M.resetAll(x); delete POOLV[x.id]; }
      return [{ kind: 'settings', text: 'Format updated: ' + (nw.format === 'multi' ? 'groups of ' + nw.per : nw.format === 'time' ? (nw.tdir === 'high' ? 'score' : 'time') + ' ranking' : nw.poolSize ? 'pools of ' + nw.poolSize + (nw.poolPattern ? ' (custom ' + nw.poolPattern + ')' : '') + ' on ' + nw.courts + ' court' + (nw.courts > 1 ? 's' : '') : 'straight bracket') + '.' + (structural ? ' Results cleared.' : '') }];
    });
  });
  const update = () => {
    const mode = $('fm-mode').value; $('fm-ko').hidden = mode !== 'knockout'; $('fm-per').hidden = mode !== 'multi'; $('fm-tdir').hidden = mode !== 'time';
    const fmt = $('fm-fmt').value === '1'; $('fm-pools').hidden = !fmt;
    const n = g.names.length, u = plural(g, n);
    let t;
    if (g.fmt2 && mode === 'knockout') { const tt = M.clone(g); tt.fmt2 = true; tt.pools = {}; tt.courts = Math.max(1, +$('fm-courts').value || 1); const PP = M.buildPools(tt); t = PP ? n + ' ' + u + ' → ' + PP.nW + ' winner pools (' + PP.pools.filter(x => x.kind === 'W').map(x => x.count).join(', ') + ') + ' + PP.nW + ' loser pools, then a finals of ' + PP.fNames.length + '.' : 'Too few ' + u + ' for pools.'; }
    else if (!fmt) t = 'One knockout bracket with ' + n + ' ' + u + '.';
    else {
      const list = M.splitPools(g.names, Math.max(2, +$('fm-size').value || 8), $('fm-pat').value.replace(/[^\d,;+ ]/g, '').trim()), c = Math.max(1, +$('fm-courts').value || 1);
      t = list.length > 1 ? n + ' ' + u + ' → ' + list.length + ' pools (' + list.map(a => a.length).join(', ') + ') on ' + c + ' court' + (c > 1 ? 's' : '') + ', then a finals of the pool winners.' : 'Everyone fits in one pool, so this is the same as a straight bracket.';
    }
    $('fm-prev').textContent = t;
    $('fm-odd').textContent = oddExplain(Object.assign({}, g, { odd0: $('fm-odd0').value, oddN: $('fm-oddN').value, pick: $('fm-pick').value }));
  };
  dlgInput = update; update();
}

function moreDialog() {
  const g = curGame(); if (!g || !canEdit(g)) return;
  const admin = isAdmin(), link = location.origin + '/?k=' + g.key;
  openDlg('<h3>Game settings</h3>' +
    '<div class="grid2"><div><label class="f">Game type</label><select class="t" id="mo-kind">' + selOpts(kindOf(g), [['solo', 'Solo (individual players)'], ['pair', 'Pairs (doubles)'], ['team', 'Teams']]) + '</select></div>' +
    '<div><label class="f">Entries are called</label><input class="t" id="mo-unit" value="' + esc(g.unit) + '" maxlength="20"></div>' +
    '<div><label class="f">Prizes</label><select class="t" id="mo-prz">' + selOpts(g.prizes, [[1, 'Winner'], [2, 'Winner + runner-up'], [3, 'Gold, silver, bronze']]) + '</select></div>' +
    '<div><label class="f">Day</label><select class="t" id="mo-day">' + selOpts(g.day || 0, [[0, 'Not set'], [1, 'Day 1'], [2, 'Day 2']]) + '</select></div>' +
    '<div><label class="f">Extra awards (comma separated)</label><input class="t" id="mo-aw" value="' + esc(g.awards.join(', ')) + '" placeholder="Best Batsman, Best Bowler"></div></div>' +
    (admin ? '<label class="f">Head of this game</label><input class="t" id="mo-head" value="' + esc(g.head || '') + '" maxlength="40" placeholder="Name"><label class="f">Head link</label><div class="linkbox"><input readonly value="' + esc(link) + '" aria-label="Head link"><button class="btn sm" data-act="copy" data-t="' + esc(link) + '">' + ic('copy', 15) + 'Copy</button></div>' : '') +
    '<div class="row" style="margin-top:14px"><button class="btn" data-d="apply">Save</button><button class="btn alt" data-d="close">Cancel</button></div>' +
    '<div class="row" style="margin-top:14px;padding-top:14px;border-top:1px solid var(--line)"><button class="btn alt" data-d="reset">' + ic('reset', 16) + 'Clear all results</button>' + (admin ? '<button class="btn red" data-d="del">' + ic('trash', 16) + 'Delete game</button>' : '') + '</div>', e => {
    const b = e.target.closest('[data-d]'); if (!b) return;
    if (b.dataset.d === 'apply') {
      const kind = $('mo-kind').value, unit = M.str($('mo-unit').value, 20) || M.unitOf(kind), prz = +$('mo-prz').value;
      const aws = $('mo-aw').value.split(',').map(a => M.str(a, 40)).filter(Boolean).slice(0, 8), head = admin ? M.str($('mo-head').value, 40) : null;
      $('dlg').close();
      const day = +$('mo-day').value || 0;
      mutate(x => { x.day = day; x.kind = kind; x.unit = unit; if (x.prizes !== prz) { x.prizes = prz; delete x.main.res.bronze; } x.awards = aws; if (head != null) x.head = head; return [{ kind: 'settings', text: 'Game settings updated.' }]; });
    }
    if (b.dataset.d === 'reset') { if (confirm('Clear all results (and award winners) of this game?')) { $('dlg').close(); mutate(x => { M.resetAll(x); x.aw = {}; delete POOLV[x.id]; return [{ kind: 'reset', text: 'All results were cleared.' }]; }); } }
    if (b.dataset.d === 'del') { $('dlg').close(); deleteGame(); }
  });
  dlgInput = e => { if (e.target.id === 'mo-kind') { const cur = $('mo-unit').value.trim(); if (!cur || ['Player', 'Pair', 'Team'].includes(cur)) $('mo-unit').value = M.unitOf(e.target.value); } };
}
async function deleteGame() {
  const g = curGame(); if (!g) return;
  if (confirm('Delete “' + g.name + '”? It moves to Admin → Removed games and can be restored.')) { if (await adminCall('/api/game/' + g.id + '/delete', {}, 'Game removed. You can restore it from the Admin tab.')) { CUR = '__home'; LS.set('sd_cur', CUR); renderAll(); } }
}

/* ---------------- PDF ---------------- */
async function pdf(list, print) {
  if (!window.jspdf) { toast('The PDF tool did not load. Check your internet and reload.', { err: true }); return; }
  toast('Making the PDF…');
  try {
    const { jsPDF } = window.jspdf; let doc = null;
    for (const g of list) {
      const O = M.overall(g), P = O.P;
      if (O.T) {
        if (!doc) doc = new jsPDF({ unit: 'mm', format: 'a4' }); else doc.addPage('a4', 'portrait');
        doc.setFontSize(18); doc.text(String(g.name), 14, 20); doc.setFontSize(10);
        let y = 30; O.T.rows.forEach(r => { if (y > 280) { doc.addPage('a4', 'portrait'); y = 20; } doc.text((r.rank || '-') + '.  ' + r.name + (r.txt ? '   ' + r.txt : ''), 14, y); y += 7; });
        continue;
      }
      if (P) {
        const per = Math.max(...P.pools.map(p => p.names.length)) <= 8 ? 2 : 1;
        for (let i = 0; i < P.pools.length; i += per) {
          const grp = P.pools.slice(i, i + per);
          const ls = grp.map((p, j) => {
            const wv = p.waveCount > 1 ? ' · Wave ' + p.wave : '';
            const sg = { name: j === 0 ? g.name + ' — ' + p.title : p.title, unit: g.unit, prizes: 1, awards: [], aw: {}, names: p.names, _sub: 'Court ' + p.court + wv + ' · ' + p.names.length + ' ' + plural(g, p.names.length) + ' · ' + p.B.matches + ' matches' };
            return layout(sg, p.B, j === 0 ? true : 'sub', false);
          });
          const maxW = Math.max(...ls.map(l => l.w)), totH = ls.reduce((a, l, j) => a + l.h + (j ? 26 : 0), 0), ori = maxW >= totH * .9 ? 'landscape' : 'portrait';
          if (!doc) doc = new jsPDF({ orientation: ori, unit: 'mm', format: 'a4' }); else doc.addPage('a4', ori);
          const pw = doc.internal.pageSize.getWidth(), ph = doc.internal.pageSize.getHeight(), mg = 12, s = Math.min((pw - 2 * mg) / maxW, (ph - 2 * mg) / totH);
          let oy = mg; ls.forEach(L => { toPdf(doc, L, (pw - maxW * s) / 2, oy, s); oy += (L.h + 26) * s; });
        }
        const fL = layout(Object.assign({}, g, { name: g.name + ' — Finals', names: P.fNames, _sub: P.fNames.length + ' qualifiers · ' + P.fB.matches + ' matches' }), P.fB, true, false);
        const fOri = fL.w >= fL.h * .9 ? 'landscape' : 'portrait';
        if (!doc) doc = new jsPDF({ orientation: fOri, unit: 'mm', format: 'a4' }); else doc.addPage('a4', fOri);
        const pw = doc.internal.pageSize.getWidth(), ph = doc.internal.pageSize.getHeight(), mg = 12, s = Math.min((pw - 2 * mg) / fL.w, (ph - 2 * mg) / fL.h);
        toPdf(doc, fL, (pw - fL.w * s) / 2, mg, s);
        continue;
      }
      const L = layout(g, O.B, true, false), fmt = g.names.length > 24 ? 'a3' : 'a4', ori = L.w >= L.h * .9 ? 'landscape' : 'portrait';
      if (!doc) doc = new jsPDF({ orientation: ori, unit: 'mm', format: fmt }); else doc.addPage(fmt, ori);
      const pw = doc.internal.pageSize.getWidth(), ph = doc.internal.pageSize.getHeight(), mg = 12, s = Math.min((pw - 2 * mg) / L.w, (ph - 2 * mg) / L.h);
      toPdf(doc, L, (pw - L.w * s) / 2, mg, s);
    }
    const name = ((list.length === 1 ? list[0].name : S.ev + ' brackets').replace(/[^\w\- ]+/g, '').trim() || 'brackets') + '.pdf';
    if (print) {
      doc.autoPrint();
      const u = doc.output('bloburl'), w = window.open(u, '_blank');
      if (!w) doc.save(name);
      toast(w ? 'Print page opened.' : 'PDF saved. Open it to print.');
    } else { doc.save(name); toast('PDF ready.'); }
  } catch (err) { toast('Could not save the PDF: ' + (err && err.message || 'please try again'), { err: true }); }
}

/* ---------------- admin actions ---------------- */
const INK = '#13201a', GRN = '#0a7a52', PAPER = '#f7f6f2', MUTE = '#5b6a62';
function winnersOf(g) {
  const pr = M.progress(g); if (!pr.champ) return null;
  const O = M.overall(g), nm = n => (n ? { n, m: (g.members && g.members[n]) || '' } : null);
  return [nm(O.champ), g.prizes >= 2 ? nm(O.ru) : null, g.prizes >= 3 ? nm(O.third) : null].filter(Boolean);
}
function fitText(x, t, maxW, size, wt) {
  const F = 'Inter, system-ui, -apple-system, "Segoe UI", sans-serif';
  while (size > 18) { x.font = wt + ' ' + size + 'px ' + F; if (x.measureText(t).width <= maxW) break; size -= 2; }
  return size;
}
function logoMark(x, px, py, sz) {
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(px, py, sz, sz, sz / 4); x.fill();
  x.strokeStyle = INK; x.lineWidth = sz / 14; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath();
  x.moveTo(px + sz * .25, py + sz * .31); x.lineTo(px + sz * .44, py + sz * .31); x.lineTo(px + sz * .44, py + sz * .69); x.lineTo(px + sz * .25, py + sz * .69);
  x.moveTo(px + sz * .44, py + sz * .5); x.lineTo(px + sz * .66, py + sz * .5); x.stroke();
  x.fillStyle = GRN; x.beginPath(); x.arc(px + sz * .75, py + sz * .5, sz * .08, 0, 7); x.fill();
}
function cardHead(x, W, label) {
  x.fillStyle = PAPER; x.fillRect(0, 0, W, 4000);
  x.fillStyle = INK; x.fillRect(0, 0, W, 200); logoMark(x, 80, 68, 64);
  x.textAlign = 'left'; x.fillStyle = '#fff'; fitText(x, S.ev, 760, 38, 700); x.fillText(S.ev, 168, 108);
  x.fillStyle = '#9fb3a8'; x.font = '500 24px Inter, system-ui, sans-serif'; x.fillText(label, 168, 148);
}
async function cardCanvas(g) {
  try { await document.fonts.ready; } catch (e) { }
  const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d'), w = winnersOf(g) || []; cardHead(x, W, 'Winners');
  x.textAlign = 'center'; x.fillStyle = INK; let sz = fitText(x, g.name, 900, 104, 700); x.fillText(g.name, W / 2, 400);
  x.fillStyle = GRN; x.fillRect(W / 2 - 40, 440, 80, 6);
  x.fillStyle = GRN; x.font = '650 28px Inter, system-ui, sans-serif'; x.letterSpacing = '8px'; x.fillText('WINNER', W / 2, 540); x.letterSpacing = '0px';
  if (w[0]) {
    x.fillStyle = INK; fitText(x, w[0].n, 900, 132, 700); x.fillText(w[0].n, W / 2, 680);
    if (w[0].m) { x.fillStyle = MUTE; fitText(x, w[0].m, 860, 32, 500); x.fillText(w[0].m, W / 2, 740); }
  }
  [1, 2].forEach(i => {
    if (!w[i]) return; const y = 880 + (i - 1) * 140;
    x.strokeStyle = '#d9ded9'; x.lineWidth = 2; x.beginPath(); x.moveTo(140, y - 70); x.lineTo(W - 140, y - 70); x.stroke();
    x.fillStyle = MUTE; x.font = '600 26px Inter, system-ui, sans-serif'; x.letterSpacing = '6px'; x.fillText(i === 1 ? 'RUNNER-UP' : 'THIRD PLACE', W / 2, y - 18); x.letterSpacing = '0px';
    x.fillStyle = INK; fitText(x, w[i].n, 860, 58, 650); x.fillText(w[i].n, W / 2, y + 44);
  });
  x.fillStyle = MUTE; x.font = '500 30px Inter, system-ui, sans-serif'; x.fillText('Congratulations to all the players', W / 2, 1250);
  x.fillStyle = GRN; x.fillRect(0, H - 22, W, 22);
  return cv;
}
async function hallCanvas() {
  try { await document.fonts.ready; } catch (e) { }
  const rows = S.games.map(g => ({ g, w: winnersOf(g) })).filter(r => r.w && r.w.length);
  const W = 1080, RH = 118, H = 300 + rows.length * RH + 110, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d'); cardHead(x, W, 'Hall of fame');
  x.fillStyle = PAPER; x.fillRect(0, 200, W, H - 200);
  rows.forEach(({ g, w }, i) => {
    const y = 290 + i * RH;
    x.strokeStyle = '#d9ded9'; x.lineWidth = 2; x.beginPath(); x.moveTo(80, y + 36); x.lineTo(W - 80, y + 36); x.stroke();
    x.textAlign = 'left'; x.fillStyle = MUTE; fitText(x, g.name, 330, 30, 650); x.fillText(g.name, 80, y + 4);
    x.fillStyle = INK; fitText(x, w[0].n, 560, 40, 700); x.fillText(w[0].n, 440, y + 4);
    const sub = w.slice(1).map((p, k) => (k ? '3rd ' : '2nd ') + p.n).join('   ·   ');
    if (sub) { x.fillStyle = MUTE; fitText(x, sub, 560, 24, 500); x.fillText(sub, 440, y + 34); }
  });
  x.fillStyle = GRN; x.fillRect(0, H - 22, W, 22);
  return cv;
}
async function shareCanvas(cv, name, save) {
  const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
  const file = new File([blob], name.replace(/[^\w -]+/g, '') + '.png', { type: 'image/png' });
  if (!save && navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: name }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
async function cardDialog(kind, id) {
  if (!isAdmin()) return;
  let cv, name;
  if (kind === 'hall') { cv = await hallCanvas(); name = 'Hall of fame'; } else { const g = game(id); if (!g || !winnersOf(g)) return; cv = await cardCanvas(g); name = g.name + ' winners'; }
  openDlg('<h3>' + esc(name) + '</h3><img class="cardimg" alt="' + esc(name) + '" src="' + cv.toDataURL('image/png') + '"><div class="row" style="margin-top:12px"><button class="btn" data-d="share">' + ic('send', 16) + 'Share</button><button class="btn alt" data-d="save">Save image</button><button class="btn alt" data-d="close">Close</button></div>', async e => {
    const b = e.target.closest('[data-d]'); if (!b) return;
    if (b.dataset.d === 'share') await shareCanvas(cv, name, false);
    if (b.dataset.d === 'save') await shareCanvas(cv, name, true);
  });
}
function fameHtml() {
  const rows = S.games.map(g => ({ g, w: winnersOf(g) })).filter(r => r.w);
  let h = '<div class="pagehead"><h2>Winners</h2>' + (rows.length ? '<button class="btn sm" data-act="wcard" data-k="hall">' + ic('image', 15) + 'Share all winners</button>' : '') + '</div><p class="note">Only you (admin) can see this page. Make a picture of the winners and share it on WhatsApp.</p>';
  if (!rows.length) return h + '<div class="card"><p class="note" style="margin:0">No game has finished yet. Winners will appear here as games end.</p></div>';
  return h + '<div class="gcards">' + rows.map(({ g, w }) => '<div class="gcard"><div class="gc-top"><h4>' + esc(g.name) + '</h4></div><div class="gc-pod">' + w.map((p, i) => '<div class="rk' + (i ? '' : ' r1') + '"><em>' + (i + 1) + '</em>' + esc(p.n) + (p.m ? ' <small class="mem">' + esc(p.m) + '</small>' : '') + '</div>').join('') + '</div><div class="row"><button class="btn sm" data-act="wcard" data-k="game" data-id="' + esc(g.id) + '">' + ic('image', 15) + 'Winner card</button></div></div>').join('') + '</div>';
}
async function adminCall(path, body, okMsg) {
  try { await api('POST', path, body || {}); if (okMsg) toast(okMsg); await refresh(); return true; }
  catch (e) { toast(e.message, { err: true }); return false; }
}
function helpDialog() {
  const role = S.me.role;
  const items = role === 'admin' ? [
    ['Add games', 'Open the “Admin” tab. Tap “Import games from file”, or “New game”.'],
    ['Invite heads', 'In “Admin”, copy each game’s link and send it on WhatsApp. That head can change only that game.'],
    ['Everyone else', 'Share the plain link (view-only). They see live results and get alerts.'],
    ['Change a game', 'Open the game’s tab. The buttons at the top (Players, Shuffle, How it’s played, Other) are for setup.'],
  ] : role === 'head' ? [
    ['Set up', 'On your game, use “Players” to add the names. Tap “Shuffle” to mix the draw.'],
    ['Play', 'Tap “Call to play” when a match starts (others get an alert). When it ends, tap the winner’s name.'],
    ['Mistake?', 'Tap the same winner again to undo.'],
    ['Player not here?', 'Under a match, open “Score / postpone” and tap Postpone. Other matches can go first.'],
  ] : [
    ['Watch', 'Tap a game to see its matches. Everything updates by itself.'],
    ['Find someone', 'On Overview, type a name in “Find a player” to see all their games.'],
    ['Alerts', 'Tap the bell to see updates and switch sound or phone alerts on.'],
  ];
  openDlg('<h3>How to use this app</h3><ol class="steps">' + items.map(([t, d]) => '<li><b>' + esc(t) + '.</b> ' + esc(d) + '</li>').join('') + '</ol><div class="row" style="margin-top:12px"><button class="btn" data-d="close">Got it</button></div>', e => { if (e.target.closest('[data-d="close"]')) $('dlg').close(); });
}
function qrDialog(t, n) {
  let svg = '';
  try { const q = window.qrcode(0, 'M'); q.addData(t); q.make(); svg = q.createSvgTag(6, 2); } catch (e) { }
  if (!svg) { toast('The QR tool did not load. Check your internet and reload.', { err: true }); return; }
  openDlg('<h3>' + esc(n) + '</h3><div class="qrbox">' + svg + '</div><p class="note" style="text-align:center">Scan with the phone camera. ' + (/[?]k=/.test(t) ? 'This link lets the person edit the game, so share it only with the head.' : 'Anyone can watch live.') + '</p><button class="btn alt" data-d="close">Close</button>', () => { });
}
function backupDownload() {
  const all = S.games.concat(S.trash || []).map(g => Object.assign({}, g, S.trash && S.trash.includes(g) ? { deleted: g.deleted || Date.now() } : {}));
  const blob = new Blob([JSON.stringify({ app: 'sports-day', ev: S.ev, at: new Date().toISOString(), games: all })], { type: 'application/json' });
  const a = document.createElement('a'), d = new Date(), p2 = x => String(x).padStart(2, '0');
  a.href = URL.createObjectURL(blob); a.download = 'sports-day-backup-' + d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + '-' + p2(d.getHours()) + p2(d.getMinutes()) + '.json';
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast('Backup saved (' + all.length + ' games).');
}
async function restoreBackup(file) {
  try {
    const j = JSON.parse(await file.text());
    if (!j || !Array.isArray(j.games)) throw new Error('This is not a backup file.');
    if (!confirm('Restore ' + j.games.length + ' games from this backup? Games with the same name/id are replaced by the backup.')) return;
    const r = await api('POST', '/api/restore', { games: j.games });
    toast(r.restored + ' games restored.');
    await refresh();
  } catch (e) { toast(e.message || 'Could not restore.', { err: true }); }
}
async function importGames(file) {
  try {
    const j = JSON.parse(await file.text());
    if (!j || !Array.isArray(j.games)) throw new Error('This is not a games file.');
    const r = await api('POST', '/api/import', { games: j.games });
    toast(r.made.length + ' games added' + (r.skipped.length ? ', ' + r.skipped.length + ' skipped (already there)' : '') + '.');
    await refresh();
  } catch (e) { toast(e.message || 'Could not import.', { err: true }); }
}
function readyCard(g) {
  const kind = kindOf(g), n = g.names.length, f = g.format || 'knockout';
  const how = f === 'time' ? (g.tdir === 'high' ? 'Everyone gets a score; the highest wins' : 'Everyone gets a time; the fastest wins') : f === 'multi' ? 'Groups of ' + (g.per || 4) + '; the winner of each group moves on' : g.fmt2 ? 'Format 2: winner pools, loser pools, then finals' : (g.poolSize || g.poolPattern) ? 'Pools, then a finals' : 'Knockout (two play, one moves on)';
  const roster = (g.roster && g.roster.length) ? ' <span class="note" style="margin:0">(' + g.roster.length + ' students signed up)</span>' : '';
  return '<div class="card ready"><h3>Set up this game</h3><ol class="steps">' +
    '<li><b>1. Who plays?</b> ' + n + ' ' + plural(g, n) + roster + ' <button class="btn sm" data-act="dPlayers">' + (kind === 'team' ? 'Make teams' : 'Edit list') + '</button></li>' +
    '<li><b>2. How is it played?</b> ' + esc(how) + ' <button class="btn sm alt" data-act="dFormat">Change</button></li>' +
    (f === 'time' ? '' : '<li><b>3. Mix the draw</b> (optional) <button class="btn sm alt" data-act="shuffle">Shuffle</button></li>') +
    '<li><b>' + (f === 'time' ? '3' : '4') + '. Play.</b> ' + (f === 'time' ? 'Type each time below.' : 'Tap “Call to play”, then tap the winner of each match.') + '</li></ol></div>';
}
function newGameDialog() {
  openDlg('<h3>New game</h3><label class="f" for="ng-name">Game name</label><input class="t" id="ng-name" maxlength="40" placeholder="e.g. Table Tennis">' +
    '<div class="grid2"><div><label class="f" for="ng-kind">Game type</label><select class="t" id="ng-kind"><option value="solo">Solo (individual players)</option><option value="pair">Pairs (doubles)</option><option value="team" selected>Teams</option></select></div><div><label class="f" for="ng-unit">Entries are called</label><input class="t" id="ng-unit" value="Team" maxlength="20"></div><div><label class="f" for="ng-prz">Prizes</label><select class="t" id="ng-prz"><option value="1">1 · Winner</option><option value="2">2 · Winner + Runner-up</option><option value="3">3 · Gold, Silver, Bronze</option></select></div></div>' +
    '<label class="f" for="ng-mode">How is it played?</label><select class="t" id="ng-mode"><option value="knockout">Knockout (head-to-head)</option><option value="multi">Groups of 4 (e.g. Ludo)</option><option value="time">Time ranking (e.g. NFS)</option></select>' +
    '<label class="f" for="ng-names">Names, one per line (teams: “Name: member, member”). Or leave empty and give a number.</label><textarea id="ng-names" style="min-height:110px"></textarea>' +
    '<label class="f" for="ng-count">…or number of entries</label><input class="t" id="ng-count" type="number" min="2" max="256" value="8">' +
    '<label class="f" for="ng-head">Head of the game (optional)</label><input class="t" id="ng-head" maxlength="40">' +
    '<div class="row" style="margin-top:14px"><button class="btn" data-d="create">Create game</button><button class="btn alt" data-d="close">Cancel</button></div>', async e => {
    if (!e.target.closest('[data-d="create"]')) return;
    const kind = $('ng-kind').value, ent = parseEntries($('ng-names').value, kind);
    try {
      const r = await api('POST', '/api/games', { name: $('ng-name').value, kind, format: $('ng-mode').value, per: 4, unit: $('ng-unit').value, prizes: +$('ng-prz').value, names: ent.names, members: ent.members, count: +$('ng-count').value, head: $('ng-head').value });
      $('dlg').close(); await refresh(); CUR = r.game.id; LS.set('sd_cur', CUR); renderAll();
      toast('Game created. Send its head link from the Admin tab.');
    } catch (err) { toast(err.message, { err: true }); }
  });
  dlgInput = e => { if (e.target.id === 'ng-kind') { const cur = $('ng-unit').value.trim(); if (!cur || ['Player', 'Pair', 'Team'].includes(cur)) $('ng-unit').value = M.unitOf(e.target.value); } };
}
function accountDialog() {
  const r = S.me.role;
  if (r === 'viewer') return codeDialog();
  const gm = game(S.me.gid);
  openDlg('<h3>' + (r === 'admin' ? 'Signed in as admin' : 'Signed in as game head') + '</h3><p class="note">' + (r === 'admin' ? 'You can edit every game, create games and manage head links.' : 'You can update only ' + esc(gm ? gm.name : 'your game') + '. Everyone else is notified when you save a result.') + '</p><div class="row" style="margin-top:12px"><button class="btn alt" data-d="out">Sign out</button><button class="btn" data-d="close">Close</button></div>', e => {
    if (!e.target.closest('[data-d="out"]')) return;
    $('dlg').close(); KEY = ''; rawSet('sd_key', ''); toasted = null; loaded = false; CUR = '__home'; LS.set('sd_cur', CUR); refresh();
  });
}
function codeDialog() {
  openDlg('<h3>Sign in</h3><p class="note">You are viewing the scoreboard. If you are a game head or the admin, paste the link or code you were sent.</p><input class="t" id="codein" autocapitalize="off" autocomplete="off" placeholder="Link or code"><div class="row" style="margin-top:12px"><button class="btn" data-d="go">Continue</button><button class="btn alt" data-d="close">Cancel</button></div>', async e => {
    if (!e.target.closest('[data-d="go"]')) return;
    let v = $('codein').value.trim();
    const m = v.match(/[?&]k=([^&#\s]+)/); if (m) v = decodeURIComponent(m[1]);
    if (!v) return;
    const old = KEY; KEY = v;
    try {
      const s = await api('GET', '/api/state');
      if (s.me.role === 'viewer') { KEY = old; toast('That code is not valid.', { err: true }); return; }
      rawSet('sd_key', KEY); $('dlg').close(); toasted = null; loaded = false; applyState(s); toast('Signed in as ' + (s.me.role === 'admin' ? 'admin' : 'game head') + '.');
    } catch (err) { KEY = old; toast(err.message, { err: true }); }
  });
}

/* ---------------- events ---------------- */
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const d = el.dataset, a = d.act, g = curGame();
  if (el.tagName === 'A') return;
  if (a === 'tab') { goGame(d.id); return; }
  if (a === 'bell') return openBell();
  if (a === 'theme') { THEME = THEME === 'dark' ? 'light' : 'dark'; LS.set('sd_theme', THEME); document.documentElement.dataset.theme = THEME; renderHead(); return; }
  if (a === 'newgame') return newGameDialog();
  if (a === 'account') return accountDialog();
  if (a === 'signout') { if (confirm('Sign out on this device?')) { KEY = ''; rawSet('sd_key', ''); toasted = null; loaded = false; CUR = ''; await refresh(); } return; }
  if (a === 'view') { VIEW = d.v; LS.set('sd_view', VIEW); renderAll(); return; }
  if (a === 'zoom') { Z = Math.max(.5, Math.min(1.6, Math.round((Z + (+d.d) * .1) * 10) / 10)); LS.set('sd_zoom', Z); renderAll(); return; }
  if (a === 'win') return actWin(d.c, +d.r, +d.m, +d.k);
  if (a === 'bz') return actBronze(+d.i);
  if (a === 'help') return helpDialog();
  if (a === 'manage') return manageDialog();
  if (a === 'fmt') return fmtDialog(+d.v);
  if (a === 'tv') { TV = true; try { document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); } catch (x) { } renderAll(); return; }
  if (a === 'tvx') { TV = false; try { document.fullscreenElement && document.exitFullscreen(); } catch (x) { } const u = new URL(location.href); u.searchParams.delete('tv'); history.replaceState(null, '', u.pathname + u.search + u.hash); renderAll(); return; }
  if (a === 'wcard') return cardDialog(d.k, d.id);
  if (a === 'import') { const f = $('imp-file'); if (f) f.click(); return; }
  if (a === 'call') return actCall(d.c, +d.r, +d.m);
  if (a === 'pp') return actPostpone(d.c, +d.r, +d.m);
  if (a === 'dayf') { DAYV = d.v; renderAll(); return; }
  if (a === 'fb') return byeDialog(d.c);
  if (a === 'by') return openPick('by', d.c, +d.r);
  if (a === 'll') return openPick('ll', d.c, +d.r);
  if (a === 'copy') return copyText(d.t);
  if (a === 'dPlayers') return playersDialog();
  if (a === 'dFormat') return formatDialog();
  if (a === 'dMove') return moveDialog();
  if (a === 'dMore') return moreDialog();
  if (a === 'pool') { const gg = curGame(); if (gg) { POOLV[gg.id] = (d.v === 'all' || d.v === 'f') ? d.v : +d.v; renderAll(); } return; }
  if (a === 'shuffle') { if ($('dlg').open) $('dlg').close(); return shuffle(); }
  if (a === 'undo') return undoChange(d.id);
  if (a === 'announce') return announceDialog();
  if (a === 'annx') { LS.set('sd_annx', S.ann ? S.ann.t : 0); renderAll(); return; }
  if (a === 'setme') { LS.set('sd_me', { k: d.k, d: d.n }); const gs = myMatches(d.k).map(r => r.g.id); gs.forEach(id => { if (!FOLLOW.includes(id)) FOLLOW.push(id); }); LS.set('sd_follow', FOLLOW); toast(gs.length ? 'Saved. You will get alerts for your ' + gs.length + (gs.length > 1 ? ' games.' : ' game.') : 'Saved.'); renderAll(); return; }
  if (a === 'clrme') { LS.set('sd_me', null); renderAll(); return; }
  if (a === 'follow') { const i = FOLLOW.indexOf(d.id); if (i < 0) FOLLOW.push(d.id); else FOLLOW.splice(i, 1); LS.set('sd_follow', FOLLOW); toast(i < 0 ? 'You will get alerts for this game only (and other games you follow).' : FOLLOW.length ? 'Unfollowed.' : 'Unfollowed. You get alerts for all games again.'); renderAll(); return; }
  if (a === 'print1') return pdf([g], true);
  if (a === 'printall') return pdf(S.games, true);
  if (a === 'qr') return qrDialog(d.t, d.n);
  if (a === 'backup') return backupDownload();
  if (a === 'restore0') { const f = $('res-file'); if (f) f.click(); return; }
  if (a === 'pdf1') return pdf([g]);
  if (a === 'pdfall') return pdf(S.games);
  if (a === 'delgame') return deleteGame();
  if (a === 'restore') return adminCall('/api/game/' + d.id + '/restore', {}, 'Game restored.');
  if (a === 'purge') { if (confirm('Delete this game forever? This cannot be undone.')) adminCall('/api/game/' + d.id + '/purge', {}, 'Deleted forever.'); return; }
  if (a === 'newkey') { if (confirm('Make a new link for this game? The old link will stop working.')) adminCall('/api/game/' + d.id + '/newkey', {}, 'New link created.'); return; }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && TV) { const x = document.querySelector('[data-act=tvx]'); if (x) x.click(); } });
setInterval(() => { const c = document.getElementById('tvclock'); if (c) c.textContent = clock(); }, 15000);
document.addEventListener('keydown', e => {
  const h = e.target.closest && e.target.closest('.tree .hit');
  if (h && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); h.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
});
document.addEventListener('change', e => { if (e.target && e.target.id === 'res-file' && e.target.files[0]) { restoreBackup(e.target.files[0]); e.target.value = ''; } });
document.addEventListener('change', e => { if (e.target && e.target.id === 'imp-file' && e.target.files[0]) { importGames(e.target.files[0]); e.target.value = ''; } });
document.addEventListener('input', e => { if (e.target && e.target.id === 'meq') $('meres').innerHTML = meSuggest(e.target.value); });
document.addEventListener('input', e => { if (e.target && e.target.id === 'pq') $('pres').innerHTML = findPlayer(e.target.value); });
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'ev') { api('POST', '/api/meta', { ev: t.value }).then(refresh, err => toast(err.message, { err: true })); return; }
  if (t.dataset && t.dataset.f) setField(t);
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches && e.target.matches('input.score,#gname,#ev,input[data-f]')) e.target.blur(); });
document.addEventListener('toggle', e => {
  const t = e.target; if (!t.matches || !t.matches('details[data-k]')) return;
  t.open ? openSecs.add(t.dataset.k) : openSecs.delete(t.dataset.k); LS.set('sd_open', [...openSecs]);
}, true);
document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
window.addEventListener('online', refresh);
setInterval(() => { if (!connected) refresh(); }, 15000);
setInterval(() => { if (!document.hidden) refresh(); }, 60000);
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.type === 'open' && e.data.gid) goGame(e.data.gid); });
  if (PREFS.sys) navigator.serviceWorker.register('sw.js').catch(() => { });
}

/* ---------------- boot ---------------- */
(() => {
  const u = new URL(location.href), k = u.searchParams.get('k');
  if (k) { KEY = k; rawSet('sd_key', k); u.searchParams.delete('k'); history.replaceState(null, '', u.pathname + (u.search || '') + u.hash); }
})();
refresh().then(connect);
})();
