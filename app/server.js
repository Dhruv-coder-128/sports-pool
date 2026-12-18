'use strict';
/* Sports Day server: zero dependencies. Stores everything in one JSON file, pushes live updates with SSE. */
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto'), os = require('os');
const M = require('./public/model.js');

const PORT = +process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const PUB = path.join(__dirname, 'public');
const ALPHA = 'abcdefghjkmnpqrstuvwxyz23456789';
const rand = n => Array.from({ length: n }, () => ALPHA[crypto.randomInt(ALPHA.length)]).join('');

/* ---------------- storage ---------------- */
function seed() {
  const D = [
    ['cricket', 'Box Cricket', 10, 'Team', 2, ['Best Batsman', 'Best Bowler', 'Man of the Series']],
    ['tug', 'Tug of War', 7, 'Team', 1], ['badminton', 'Badminton', 42, 'Player', 3, null, { poolSize: 8, courts: 4 }],
    ['pickleball', 'Pickleball', 26, 'Player', 3], ['shadow', 'Shadow Fight', 11, 'Player', 1],
    ['carrom', 'Carrom', 20, 'Team', 1], ['carrom-girls', 'Carrom (Girls)', 8, 'Player', 1, null, { kind: 'solo' }],
    ['ff', 'Free Fire', 17, 'Team', 2], ['chess', 'Chess', 12, 'Player', 1]
  ];
  return D.map(([id, name, n, unit, prizes, awards, extra]) => Object.assign(
    M.newGame(id, name, unit, n, prizes, Object.assign({ awards: awards || [] }, extra || {})),
    { key: rand(12), v: 1, createdAt: Date.now(), updatedAt: Date.now(), deleted: null }));
}
function ensureDefaults() {
  if (!db || !Array.isArray(db.games)) return false;
  if (db.games.some(g => g.id === 'carrom-girls' || String(g.name || '').toLowerCase() === 'carrom (girls)')) return false;
  const g = Object.assign(
    M.newGame('carrom-girls', 'Carrom (Girls)', 'Player', 8, 1, { awards: [], kind: 'solo' }),
    { key: rand(12), v: 1, createdAt: Date.now(), updatedAt: Date.now(), deleted: null }
  );
  const idx = db.games.findIndex(x => x.id === 'carrom' || /^carrom\b/i.test(x.name || ''));
  if (idx >= 0) db.games.splice(idx + 1, 0, g);
  else db.games.push(g);
  return true;
}
let db;
function load() {
  try { db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); } catch (e) { db = null; }
  if (!db || !Array.isArray(db.games)) db = { ev: 'Sports Day 2026', adminKey: rand(10), rev: 1, seq: 0, games: seed(), feed: [] };
  if (process.env.ADMIN_KEY) db.adminKey = process.env.ADMIN_KEY;
  if (!Array.isArray(db.hist)) db.hist = [];
  ensureDefaults();
  save();
}
let saveTimer = null;
function save() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = DB_FILE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(db));
    fs.renameSync(tmp, DB_FILE);
  } catch (e) { console.error('local save failed', e.message); }
  if (remoteReady) pushRemote();
}
let remoteReady = false; // never write to cloud storage before the stored data has been loaded
/* Optional free cloud storage (Upstash Redis REST). Needed on hosts whose disk is wiped on restart (Render free). */
const R_URL = process.env.UPSTASH_REDIS_REST_URL, R_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN, R_KEY = 'sportsday:db';
async function remote(cmd) {
  const r = await fetch(R_URL, { method: 'POST', headers: { Authorization: 'Bearer ' + R_TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(cmd) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(j.error || ('HTTP ' + r.status));
  return j.result;
}
let rBusy = false, rDirty = false, lastSnap = 0;
async function pushRemote() {
  if (!R_URL || !R_TOKEN || !remoteReady) return;
  if (rBusy) { rDirty = true; return; }
  rBusy = true;
  try {
    do {
      rDirty = false; const v = JSON.stringify(db);
      await remote(['SET', R_KEY, v]);
      if (Date.now() - lastSnap > 10 * 60 * 1000) { lastSnap = Date.now(); try { await remote(['SET', R_KEY + ':snap:' + (Math.floor(Date.now() / 600000) % 6), v]); } catch (e) { } }   // rolling backups: the last ~hour, every 10 minutes
    } while (rDirty);
  }
  catch (e) { console.error('remote save failed:', e.message); setTimeout(pushRemote, 5000); }
  finally { rBusy = false; }
}
load();

/* ---------------- helpers ---------------- */
const sha = s => crypto.createHash('sha256').update(String(s)).digest();
const safeEq = (a, b) => !!a && !!b && crypto.timingSafeEqual(sha(a), sha(b));
function who(req, url) {
  const key = req.headers['x-key'] || url.searchParams.get('k') || '';
  if (key && safeEq(key, db.adminKey)) return { role: 'admin', actor: 'admin', label: 'Admin' };
  if (key) for (const g of db.games) if (!g.deleted && safeEq(key, g.key)) return { role: 'head', gid: g.id, actor: g.id, label: g.head || ('Head of ' + g.name) };
  return { role: 'viewer', actor: 'viewer', label: 'Viewer' };
}
const pubGame = (g, admin) => { const o = Object.assign({}, g); if (!admin) delete o.key; return o; };
function addEvent(me, g, kind, text) {
  db.feed.push({ id: ++db.seq, t: Date.now(), kind: M.str(kind, 12) || 'info', gid: g ? g.id : null, g: g ? g.name : '', by: me.label, actor: me.actor, text: M.str(text, 200) });
  if (db.feed.length > 300) db.feed = db.feed.slice(-300);
}
const clients = new Set();
function commit() {
  db.rev++; save();
  const msg = 'event: rev\ndata: ' + JSON.stringify({ rev: db.rev }) + '\n\n';
  for (const c of clients) { try { c.write(msg); } catch (e) { clients.delete(c); } }
}
function stateFor(me) {
  const admin = me.role === 'admin';
  return {
    rev: db.rev, ev: db.ev, me, now: Date.now(),
    games: db.games.filter(g => !g.deleted).map(g => pubGame(g, admin)),
    trash: admin ? db.games.filter(g => g.deleted).map(g => pubGame(g, true)) : [],
    feed: db.feed.slice(-120),
    ann: db.ann || null,
    hist: admin ? db.hist.map(h => ({ id: h.id, t: h.t, gid: h.gid, g: h.g, by: h.by, text: h.text })).slice(-25) : me.role === 'head' ? db.hist.filter(h => h.gid === me.gid).map(h => ({ id: h.id, t: h.t, gid: h.gid, g: h.g, by: h.by, text: h.text })).slice(-10) : []
  };
}
function send(res, code, obj) {
  const b = JSON.stringify(obj);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(b);
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let n = 0; const chunks = [];
    req.on('data', c => { n += c.length; if (n > 1.5e6) { reject(Object.assign(new Error('Too large'), { code: 413 })); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); } catch (e) { reject(Object.assign(new Error('Bad JSON'), { code: 400 })); } });
    req.on('error', reject);
  });
}
const noteList = notes => (Array.isArray(notes) ? notes : []).slice(0, 6)
  .map(n => ({ kind: M.str(n && n.kind, 12), text: M.str(n && n.text, 200) })).filter(n => n.text);

/* ---------------- routes ---------------- */
async function api(req, res, url) {
  const me = who(req, url), p = url.pathname, method = req.method;
  if (method === 'GET' && p === '/api/state') return send(res, 200, stateFor(me));

  if (method === 'GET' && p === '/api/stream') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store, no-transform', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
    res.write('retry: 3000\n\nevent: rev\ndata: ' + JSON.stringify({ rev: db.rev }) + '\n\n');
    clients.add(res);
    const hb = setInterval(() => { try { res.write(':hb\n\n'); } catch (e) { } }, 20000);
    req.on('close', () => { clearInterval(hb); clients.delete(res); });
    return;
  }

  const body = (method === 'POST' || method === 'PUT') ? await readBody(req) : {};
  let m;

  if (method === 'PUT' && (m = p.match(/^\/api\/game\/([\w-]+)$/))) {
    const g = db.games.find(x => x.id === m[1] && !x.deleted);
    if (!g) return send(res, 404, { error: 'Game not found (it may have been removed)' });
    if (!(me.role === 'admin' || (me.role === 'head' && me.gid === g.id))) return send(res, 403, { error: 'You can only edit your own game' });
    if (+body.v !== g.v) return send(res, 409, { error: 'stale', game: pubGame(g, me.role === 'admin') });
    const c = M.sanitizeGame(body.game);
    if (c.error) return send(res, 400, { error: c.error });
    if (me.role !== 'admin') c.head = g.head;
    const prev = M.sanitizeGame(g), notes0 = noteList(body.notes);
    if (JSON.stringify(prev) !== JSON.stringify(c)) {   // remember the state before this change so it can be undone
      db.hist.push({ id: ++db.seq, t: Date.now(), gid: g.id, g: g.name, by: me.label, text: (notes0[0] && notes0[0].text) || 'Game updated', prev });
      if (db.hist.length > 40) db.hist = db.hist.slice(-40);
    }
    Object.assign(g, c);
    g.v++; g.updatedAt = Date.now();
    notes0.forEach(n => addEvent(me, g, n.kind, n.text));
    commit();
    return send(res, 200, { game: pubGame(g, me.role === 'admin'), rev: db.rev });
  }

  if (method === 'POST' && p === '/api/undo') {
    const i = db.hist.findIndex(h => h.id === +body.id);
    if (i < 0) return send(res, 404, { error: 'This change can no longer be undone' });
    const h = db.hist[i], g = db.games.find(x => x.id === h.gid && !x.deleted);
    if (!g) return send(res, 404, { error: 'Game not found' });
    if (!(me.role === 'admin' || (me.role === 'head' && me.gid === g.id))) return send(res, 403, { error: 'Not allowed' });
    const keepHead = me.role !== 'admin' ? g.head : null;
    Object.assign(g, h.prev); if (keepHead != null) g.head = keepHead;
    db.hist = db.hist.filter(x => !(x.gid === h.gid && x.id >= h.id));   // this and any later changes of the game are undone
    g.v++; g.updatedAt = Date.now();
    addEvent(me, g, 'settings', g.name + ': last change undone (' + h.text + ')');
    commit();
    return send(res, 200, { game: pubGame(g, me.role === 'admin') });
  }

  /* everything below is admin only */
  if (me.role !== 'admin') return send(res, 403, { error: 'Admin code needed' });
  if (method === 'POST' && p === '/api/games') {
    const kind = M.KINDS.includes(body.kind) ? body.kind : 'team';
    const name = M.str(body.name, 40) || 'New game', unit = M.str(body.unit, 20) || M.unitOf(kind);
    let names = Array.isArray(body.names) ? M.normNames(body.names) : [];
    if (names.length < 2) { const n = Math.max(2, Math.min(256, Math.trunc(+body.count) || 8)); names = Array.from({ length: n }, (_, i) => unit + ' ' + (i + 1)); }
    const id = 'g' + Date.now().toString(36) + rand(3);
    const g = Object.assign(M.newGame(id, name, unit, 2, Math.max(1, Math.min(3, Math.trunc(+body.prizes) || 1)), { names, head: M.str(body.head, 40), kind, members: M.cleanMembers(body.members, names), format: ['knockout', 'multi', 'time'].includes(body.format) ? body.format : 'knockout', per: Math.max(3, Math.min(6, Math.trunc(+body.per) || 4)), tdir: body.tdir === 'high' ? 'high' : 'low' }),
      { key: rand(12), v: 1, createdAt: Date.now(), updatedAt: Date.now(), deleted: null });
    db.games.push(g);
    addEvent(me, g, 'created', 'New game added: ' + name + ' (' + names.length + ' ' + unit.toLowerCase() + 's)');
    commit();
    return send(res, 200, { game: pubGame(g, true) });
  }
  if (method === 'POST' && p === '/api/import') {
    const list = Array.isArray(body.games) ? body.games.slice(0, 60) : [], made = [], skipped = [];
    for (const it of list) {
      if (!it || typeof it !== 'object') continue;
      const name = M.str(it.name, 40) || 'Game';
      const old = db.games.find(x => !x.deleted && x.name.toLowerCase() === name.toLowerCase());
      if (old) { if (M.hasResults(old)) { skipped.push(name); continue; } old.deleted = Date.now(); }   // an untouched game with the same name is replaced
      const kind = M.KINDS.includes(it.kind) ? it.kind : 'solo';
      const names = M.normNames(Array.isArray(it.names) ? it.names : []);
      if (names.length < 2) { skipped.push(name); continue; }
      const id = 'g' + Date.now().toString(36) + rand(3);
      const base = M.newGame(id, name, M.unitOf(kind), 2, 1, { names, kind });
      const clean = M.sanitizeGame(Object.assign({}, base, { format: it.format, per: it.per, tdir: it.tdir, day: it.day, members: it.members, roster: it.roster, head: it.head }));
      if (clean.error) { skipped.push(name); continue; }
      const g = Object.assign(base, clean, { key: rand(12), v: 1, createdAt: Date.now(), updatedAt: Date.now(), deleted: null });
      db.games.push(g); made.push(name);
    }
    if (made.length) { addEvent(me, null, 'created', made.length + ' games added'); commit(); }
    return send(res, 200, { made, skipped });
  }
  if (method === 'POST' && p === '/api/restore') {
    const list = Array.isArray(body.games) ? body.games.slice(0, 80) : [];
    let n = 0;
    for (const it of list) {
      if (!it || typeof it !== 'object') continue;
      const id = M.str(it.id, 40).replace(/[^\w-]/g, '');
      const clean = M.sanitizeGame(it);
      if (!id || clean.error) continue;
      const old = db.games.find(x => x.id === id);
      const gone = it.deleted ? (+it.deleted || Date.now()) : null;
      if (old) { Object.assign(old, clean); old.v++; old.updatedAt = Date.now(); old.deleted = gone; }
      else {
        const key = /^[\w]{6,40}$/.test(String(it.key || '')) ? String(it.key) : rand(12);
        db.games.push(Object.assign(M.newGame(id, clean.name, M.unitOf(clean.kind), 2, 1, { names: clean.names, kind: clean.kind }), clean, { id, key, v: 1, createdAt: Date.now(), updatedAt: Date.now(), deleted: gone }));
      }
      n++;
    }
    if (n) { addEvent(me, null, 'created', n + ' games restored from a backup'); commit(); }
    return send(res, 200, { restored: n });
  }
  if (method === 'POST' && p === '/api/announce') {
    const text = M.str(body.text, 200);
    db.ann = text ? { text, t: Date.now(), by: me.label } : null;
    if (text) addEvent(me, null, 'announce', text);
    commit();
    return send(res, 200, { ok: true });
  }
  if (method === 'POST' && p === '/api/meta') {
    db.ev = M.str(body.ev, 60) || db.ev; commit();
    return send(res, 200, { ok: true });
  }
  if (method === 'POST' && (m = p.match(/^\/api\/game\/([\w-]+)\/(delete|restore|purge|newkey)$/))) {
    const g = db.games.find(x => x.id === m[1]);
    if (!g) return send(res, 404, { error: 'Game not found' });
    const act = m[2];
    if (act === 'delete') { if (g.deleted) return send(res, 409, { error: 'Already removed' }); g.deleted = Date.now(); addEvent(me, g, 'deleted', g.name + ' was removed by the admin (it can be restored)'); }
    else if (act === 'restore') { if (!g.deleted) return send(res, 409, { error: 'Not removed' }); g.deleted = null; g.v++; addEvent(me, g, 'restored', g.name + ' was restored'); }
    else if (act === 'purge') { if (!g.deleted) return send(res, 409, { error: 'Remove the game first' }); db.games = db.games.filter(x => x !== g); }
    else if (act === 'newkey') { g.key = rand(12); g.v++; }
    commit();
    return send(res, 200, { ok: true });
  }
  return send(res, 404, { error: 'Not found' });
}

/* ---------------- static files ---------------- */
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
function serveStatic(req, res, url) {
  let rel = decodeURIComponent(url.pathname);
  if (rel === '/') rel = '/index.html';
  const file = path.normalize(path.join(PUB, rel));
  if (!file.startsWith(PUB + path.sep) || !MIME[path.extname(file)]) { res.writeHead(404); return res.end('Not found'); }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)], 'Cache-Control': 'no-cache' });
    res.end(req.method === 'HEAD' ? undefined : buf);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/healthz') { res.writeHead(200); return res.end('ok'); }
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
    serveStatic(req, res, url);
  } catch (e) {
    if (!res.headersSent) send(res, e.code === 413 || e.code === 400 ? e.code : 500, { error: e.code ? e.message : 'Server error' });
    else try { res.end(); } catch (x) { }
    if (!e.code) console.error(e);
  }
});
async function boot() {
  if (R_URL && R_TOKEN) {
    try {
      const v = await remote(['GET', R_KEY]);
      if (v) { db = JSON.parse(v); if (!Array.isArray(db.hist)) db.hist = []; if (process.env.ADMIN_KEY) db.adminKey = process.env.ADMIN_KEY; console.log('Loaded data from cloud storage.'); try { await remote(['SET', R_KEY + ':backup', v]); } catch (e) { } if (ensureDefaults()) { await remote(['SET', R_KEY, JSON.stringify(db)]); } }
      else { console.log('Cloud storage is empty, starting fresh.'); await remote(['SET', R_KEY, JSON.stringify(db)]); }
      remoteReady = true;
    } catch (e) { console.error('Cannot reach cloud storage, refusing to start so no data is overwritten:', e.message); process.exit(1); }
  }
  server.listen(PORT, '0.0.0.0', () => {
  const ips = Object.values(os.networkInterfaces()).flat().filter(i => i && i.family === 'IPv4' && !i.internal).map(i => i.address);
  const bases = ['http://localhost:' + PORT].concat(ips.map(ip => 'http://' + ip + ':' + PORT));
  console.log('\nSports Day is running.\n');
  console.log('Admin link  : ' + bases[0] + '/?k=' + db.adminKey + '   (admin code: ' + db.adminKey + ')');
  if (ips.length) console.log('Same Wi-Fi  : ' + bases[1] + '/?k=' + db.adminKey);
  console.log('Everyone else can open ' + (ips.length ? bases[1] : bases[0]) + ' (view only). Head links are in the Admin tab.\n');
  });
}
boot();
const bye = async () => { save(); for (let i = 0; i < 40 && rBusy; i++) await new Promise(r => setTimeout(r, 100)); process.exit(0); };
process.on('SIGINT', bye);
process.on('SIGTERM', bye);
