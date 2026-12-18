/* Shared bracket model: runs in the browser and in Node (server validation). No dependencies. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Model = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const emptySt = () => ({ res: {}, ll: {}, by: {}, sc: {}, fb: [], live: {}, pp: {} });
  const clone = o => JSON.parse(JSON.stringify(o));

  /* ---------- deterministic "random" so every phone sees the same automatic pick ---------- */
  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function pickSeeded(arr, key) {
    if (!arr.length) return null;
    return arr[Math.floor(rng(hash(key))() * arr.length)];
  }

  /* ---------- pools ---------- */
  const pName = i => 'Pool ' + (i < 26 ? String.fromCharCode(65 + i) : (i + 1));
  function splitPools(names, size, pattern) {
    if (pattern && String(pattern).trim()) {
      const nums = String(pattern).split(/[\s,;+]+/).map(x => parseInt(x, 10)).filter(n => n >= 2);
      if (nums.length) {
        const pools = []; let i = 0;
        for (const n of nums) { if (i >= names.length) break; pools.push(names.slice(i, i + n)); i += n; }
        if (i < names.length) {
          const rem = names.slice(i);
          if (rem.length === 1 && pools.length) pools[pools.length - 1] = pools[pools.length - 1].concat(rem);
          else pools.push(rem);
        }
        return pools;
      }
    }
    if (!size || names.length <= size) return [names];
    const pools = [], minTail = Math.max(2, Math.floor(size / 2)); let i = 0;
    while (i < names.length) {
      const rem = names.length - i;
      if (rem > size && rem < size + minTail) { const h = Math.ceil(rem / 2); pools.push(names.slice(i, i + h), names.slice(i + h)); break; }
      pools.push(names.slice(i, i + size)); i += size;
    }
    return pools;
  }

  /*
    Bracket. Settings on the game:
      odd0  : 'bye' | 'three'          what to do when round 1 has an odd number of entries
      oddN  : 'll' | 'bye' | 'three'   what to do when a later round has an odd number of winners
      pick  : 'random' | 'manual'      how a bye / lucky loser is chosen (head can always override by tapping)
    st = { res:{'r-m':k, bronze:i}, ll:{round:name}, by:{round:name}, sc:{'r-m':'score text'} }
  */
  function build(c) {
    const st = Object.assign(emptySt(), c.st || {});
    ['res', 'll', 'by', 'sc'].forEach(k => { if (!st[k]) st[k] = {}; });
    const per = c.per > 2 ? Math.min(6, c.per | 0) : 2;
    const odd0 = c.odd0 === 'three' ? 'three' : 'bye';
    const oddN = ['ll', 'bye', 'three'].includes(c.oddN) ? c.oddN : 'll';
    const id = c.id || 'g';
    let slots = c.names.map(n => typeof n === 'string' ? { name: n } : { name: (n && n.name) || null, ph: (n && n.ph) || '' });
    let r = 0, no = 1;
    const R = [], pend = [];
    while (slots.length > 1) {
      const L = slots.length;
      const mode = r === 0 ? odd0 : (oddN === 'll' ? 'bye' : oddN);
      let grs = [], bye = null, forced = [];
      if (per > 2) {
        const ng = Math.ceil(L / per), base = Math.floor(L / ng), ex = L % ng; let i = 0;
        for (let k = 0; k < ng; k++) { const sz = base + (k < ex ? 1 : 0); grs.push(Array.from({ length: sz }, (_, j) => i + j)); i += sz; }
      } else {
        if (r === 0 && Array.isArray(st.fb) && st.fb.length) {
          const set = new Set(st.fb), f = [];
          slots.forEach((s, i) => { if (s.name && set.has(s.name)) f.push(i); });
          if (L - f.length >= 2) forced = f;
        } else if (r === 0 && Array.isArray(c.forcedIdx) && c.forcedIdx.length) {
          const f = c.forcedIdx.filter(i => i >= 0 && i < L);
          if (L - f.length >= 2) forced = f;
        }
        const idxs = [];
        for (let i = 0; i < L; i++) if (!forced.includes(i)) idxs.push(i);
        const Lr = idxs.length;
        if (Lr % 2 === 0) {
          for (let i = 0; i < Lr; i += 2) grs.push([idxs[i], idxs[i + 1]]);
        } else if (mode === 'three') {
          for (let i = 0; i < Lr - 3; i += 2) grs.push([idxs[i], idxs[i + 1]]);
          grs.push([idxs[Lr - 3], idxs[Lr - 2], idxs[Lr - 1]]);
        } else {
          const known = idxs.every(i => slots[i].name);
          let bi = idxs[Lr - 1], resolved = false;
          if (known) {
            const names = idxs.map(i => slots[i].name), sv = st.by[r];
            let n = null;
            if (sv && names.includes(sv)) n = sv;
            else if (c.pick !== 'manual') n = pickSeeded(names, [id, 'bye', r, names.join('|')].join('#'));
            if (n) { bi = idxs[names.indexOf(n)]; resolved = true; }
          }
          bye = { idx: bi, resolved, r, known, cands: known ? idxs.map(i => slots[i].name) : [] };
          const rest = idxs.filter(i => i !== bi);
          for (let i = 0; i < rest.length; i += 2) grs.push([rest[i], rest[i + 1]]);
          grs.push([bi]);
          if (!resolved) pend.push(r);
        }
        forced.forEach(i => grs.push([i]));
        grs.sort((a, b) => a[0] - b[0]);
      }
      const mt = grs.map((gr, m) => {
        const named = gr.every(x => slots[x].name);
        const ready = named && !(bye && !bye.resolved);
        const isBye = gr.length === 1;
        let w = null;
        if (isBye) w = ready ? 0 : null;
        else {
          w = st.res[r + '-' + m];
          if (!(ready && Number.isInteger(w) && w >= 0 && w < gr.length)) w = null;
        }
        const span = isBye ? 0 : (per > 2 ? 1 : gr.length - 1);
        const o = { gr, w, no: isBye ? 0 : no, ready, bye: isBye, span, forced: isBye && forced.includes(gr[0]), auto: isBye && !!bye && gr[0] === bye.idx };
        no += span;
        return o;
      });
      const next = mt.map(x => x.w != null
        ? { name: slots[x.gr[x.w]].name }
        : { name: null, ph: x.bye ? 'Bye' : 'Winner M' + x.no + (x.span > 1 ? '–' + (x.no + x.span - 1) : '') });
      const losers = [];
      mt.forEach(x => { if (x.w != null && !x.bye) x.gr.forEach((s, k) => { if (k !== x.w) losers.push(slots[s].name); }); });
      const done = mt.every(x => x.w != null);
      let llSlot = false;
      if (per === 2 && next.length > 1 && next.length % 2 && oddN === 'll') {
        const nr = r + 1;
        let ch = st.ll[nr];
        if (!(ch && losers.includes(ch))) {
          ch = null;
          if (c.pick !== 'manual' && done && losers.length) ch = pickSeeded(losers, [id, 'll', nr, losers.join('|')].join('#'));
        }
        next.push({ name: ch, ph: 'Lucky loser', ll: true });
        llSlot = true;
      }
      R.push({ slots, mt, losers, bye, llSlot });
      slots = next; r++;
    }
    R.push({ slots, mt: [], losers: [] });
    const F = R.length - 2;
    const out = { R, per, matches: no - 1, champ: R[R.length - 1].slots[0] ? R[R.length - 1].slots[0].name || null : null, ru: null, third: null, semi: null, pend };
    if (F >= 0 && R[F].slots.length === 2) {
      const m = R[F].mt[0];
      if (m && m.w != null) out.ru = R[F].slots[m.gr[1 - m.w]].name;
    }
    const Sf = F - 1;
    if (per === 2 && c.prizes === 3 && Sf >= 0 && R[Sf].mt.length === 2 && R[Sf].mt.every(m => m.gr.length === 2)) {
      const lo = R[Sf].mt.map(m => m.w != null ? R[Sf].slots[m.gr[1 - m.w]].name : null);
      const b = st.res.bronze;
      out.semi = { lo, no, w: (Number.isInteger(b) && b >= 0 && b < 2 && lo[0] && lo[1]) ? b : null };
      if (out.semi.w != null) out.third = lo[out.semi.w];
      out.matches++;
    }
    return out;
  }

  const cfg = (g, over) => Object.assign({ id: g.id, per: g.format === 'multi' ? int(g.per, 3, 6, 4) : 2, prizes: g.format === 'multi' ? 1 : g.prizes, odd0: g.odd0, oddN: g.oddN, pick: g.pick, st: g.main, names: g.names }, over || {});

  /* ---- Format 2: winner pools (16-slot brackets with byes) + loser pools + finals ---- */
  const PSZ = 16;
  /* empty slots of a power-of-two bracket become byes (only for small brackets, up to PSZ) */
  function bracketByes(n) { if (n < 3 || n > PSZ) return 0; let s = 2; while (s < n) s *= 2; return s - n; }
  function balancedPools(names, courts) {
    const n = names.length;
    if (n < 6) return [names];
    const k = Math.max(2, Math.min(Math.max(1, courts | 0), Math.floor(n / 3))), base = Math.floor(n / k), ex = n % k, out = [];
    let i = 0;
    for (let j = 0; j < k; j++) { const sz = base + (j < ex ? 1 : 0); out.push(names.slice(i, i + sz)); i += sz; }
    return out;
  }
  /* everyone who has lost so far, in the order they lost (first loss only) — the loser of the final (runner-up) is NOT included */
  function loserList(B) {
    const seen = new Set(), out = [];
    B.R.forEach(rd => (rd.losers || []).forEach(n => { if (n && n !== B.ru && !seen.has(n)) { seen.add(n); out.push(n); } }));
    return out;
  }
  function buildPools(g) {
    if (g.format === 'multi' || g.format === 'time') return null;
    const f2 = !!g.fmt2;
    let list = f2 ? balancedPools(g.names, g.courts) : splitPools(g.names, g.poolSize, g.poolPattern);
    if (g.pmap && list.length > 1) {   // admin moved some players to another pool
      const L = list.map(a => a.slice());
      Object.keys(g.pmap).forEach(n => {
        const t = g.pmap[n], from = L.findIndex(a => a.includes(n));
        if (from < 0 || !(t >= 0 && t < L.length) || from === t || L[from].length <= (f2 ? 3 : 2)) return;
        L[from].splice(L[from].indexOf(n), 1); L[t].push(n);
      });
      list = L;
    }
    if (list.length <= 1) return null;
    const courts = Math.max(1, g.courts || 4), counts = {}, nW = list.length;
    const place = (i, title, names, B, extra) => {
      const raw = +((g.poolCourts && g.poolCourts[i]) || 0);
      const court = (raw >= 1 && raw <= courts) ? raw : ((i % courts) + 1);
      counts[court] = (counts[court] || 0) + 1;
      return Object.assign({ i, title, court, wave: counts[court], names, B, count: names.length }, extra || {});
    };
    const pools = list.map((names, i) => {
      let st = (g.pools && g.pools[i]) || emptySt();
      const by = f2 ? bracketByes(names.length) : 0;
      if (by > 0 && !(st.fb && st.fb.length)) st = Object.assign({}, st, { fb: names.slice(0, by) });
      const B = build({ id: g.id + '-p' + i, names, prizes: 1, odd0: g.odd0, oddN: g.oddN, pick: g.pick, st });
      return place(i, f2 ? 'W' + (i + 1) : pName(i), names, B, { kind: 'W', byes: by });
    });
    if (f2) {
      for (let k = 0; k < nW; k++) {
        const W = pools[k], total = Math.max(1, W.names.length - 2), got = loserList(W.B).slice(0, total);
        const slots = got.concat(Array.from({ length: total - got.length }, () => ({ name: null, ph: 'Loser of W' + (k + 1) })));
        const i = nW + k, st = (g.pools && g.pools[i]) || emptySt();
        const nb = bracketByes(total), fi = nb > 0 ? Array.from({ length: nb }, (_, j) => j) : undefined;
        const B = build({ id: g.id + '-l' + k, names: slots, prizes: 1, odd0: g.odd0, oddN: g.oddN, pick: g.pick, st, forcedIdx: fi });
        const p = place(i, 'L' + (k + 1), got, B, { kind: 'L', from: k });
        p.count = total;
        pools.push(p);
      }
    }
    const waveCount = Math.max.apply(null, Object.values(counts));
    pools.forEach(p => p.waveCount = waveCount);
    let fNames;
    if (f2) {
      fNames = [];
      for (let k = 0; k < nW; k++) {
        const j = k % 2 === 0 ? (k + 1 < nW ? k + 1 : k) : k - 1;   // a winner meets a loser-pool winner from a DIFFERENT pool
        fNames.push({ name: pools[k].B.champ, ph: pools[k].title + ' winner' }, { name: pools[nW + j].B.champ, ph: pools[nW + j].title + ' winner' });
      }
    } else fNames = pools.map(p => ({ name: p.B.champ, ph: p.title + ' winner' }));
    const fB = build(cfg(g, { id: g.id + '-f', names: fNames }));
    return { pools, fB, fNames, courts, nW, f2, poolMatches: pools.reduce((a, p) => a + p.B.matches, 0) };
  }

  /* overall bracket info for a game, whatever the format */
  /* time / score ranking (NFS etc.): low time wins unless tdir = 'high' */
  function parseTime(t) {
    t = String(t == null ? '' : t).trim().replace(',', '.');
    if (!t) return null;
    const p = t.split(':');
    if (p.length > 3 || p.some(x => !/^\d+(\.\d+)?$/.test(x.trim()))) return null;
    return p.reduce((a, x) => a * 60 + parseFloat(x), 0);
  }
  function timeRank(g) {
    const hi = g.tdir === 'high', T = g.times || {};
    const rows = g.names.map((name, i) => ({ name, txt: T[name] || '', t: parseTime(T[name]), i }));
    rows.sort((a, b) => (a.t == null) - (b.t == null) || (a.t == null ? a.i - b.i : (hi ? b.t - a.t : a.t - b.t) || a.i - b.i));
    let rk = 0, last = null;
    rows.forEach((r, k) => { if (r.t == null) { r.rank = null; return; } if (r.t !== last) { rk = k + 1; last = r.t; } r.rank = rk; });
    return rows;
  }
  function timeOverall(g) {
    const rows = timeRank(g), n = rows.length, done = rows.filter(r => r.t != null).length, all = done === n;
    const pick = k => all && rows[k] ? rows[k].name : null;
    return { rows, done, n, B: { R: [], matches: n, per: 0, champ: pick(0), ru: pick(1), third: pick(2), semi: null, pend: [] } };
  }
  function overall(g) {
    if (g.format === 'time') { const T = timeOverall(g); return { P: null, B: T.B, champ: T.B.champ, ru: T.B.ru, third: T.B.third, T }; }
    const P = buildPools(g);
    const B = P ? P.fB : build(cfg(g));
    return { P, B, champ: B.champ, ru: B.ru, third: B.third };
  }

  function podium(g, B) {
    const L = g.prizes === 3 ? ['Gold', 'Silver', 'Bronze'] : ['Winner', 'Runner-up'];
    const v = [B.champ, B.ru, B.third];
    return v.slice(0, g.prizes).map((x, i) => [g.prizes === 1 ? 'Winner' : L[i], x]);
  }

  function played(B) {
    let n = 0;
    B.R.forEach(rd => rd.mt.forEach(m => { if (!m.bye && m.w != null) n += m.span; }));
    if (B.semi && B.semi.w != null) n++;
    return n;
  }
  function progress(g) {
    const o = overall(g);
    if (o.T) return { done: o.T.done, total: o.T.n, champ: o.champ };
    let done = played(o.B), total = o.B.matches;
    if (o.P) { o.P.pools.forEach(p => { done += played(p.B); total += p.B.matches; }); }
    return { done, total, champ: o.champ };
  }

  /* clear everything that depends on round q (its entrants changed) */
  function clearFrom(st, q) {
    for (const k of Object.keys(st.res)) if (k === 'bronze' || +k.split('-')[0] >= q) delete st.res[k];
    for (const k of Object.keys(st.sc)) if (+k.split('-')[0] >= q) delete st.sc[k];
    for (const k of Object.keys(st.live || {})) if (+k.split('-')[0] >= q) delete st.live[k];
    for (const k of Object.keys(st.pp || {})) if (+k.split('-')[0] >= q) delete st.pp[k];
    for (const k of Object.keys(st.ll)) if (+k > q) delete st.ll[k];
    for (const k of Object.keys(st.by)) if (+k >= q) delete st.by[k];
  }
  const hasResults = g => {
    if (g.format === 'time') return Object.keys(g.times || {}).length > 0;
    const some = st => st && Object.keys(st.res || {}).length > 0;
    return some(g.main) || Object.values(g.pools || {}).some(some);
  };
  const resetAll = g => { g.main = emptySt(); g.pools = {}; g.times = {}; };

  /* ---------- validation (used by the server for every write) ---------- */
  const str = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
  const int = (v, lo, hi, d) => { v = Math.trunc(+v); return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d; };

  function normNames(list, max) {
    const seen = new Set(), out = [];
    for (let raw of list || []) {
      let s = str(raw, 60);
      if (!s) continue;
      let t = s, n = 2;
      while (seen.has(t.toLowerCase())) t = s + ' (' + (n++) + ')';
      seen.add(t.toLowerCase()); out.push(t);
      if (out.length >= (max || 256)) break;
    }
    return out;
  }
  function cleanSt(s) {
    const o = emptySt();
    if (!s || typeof s !== 'object') return o;
    const rm = /^(\d{1,2}-\d{1,3}|bronze)$/, n2 = /^\d{1,2}$/;
    for (const [k, v] of Object.entries(s.res || {})) if (rm.test(k) && Number.isInteger(v) && v >= 0 && v <= 2) o.res[k] = v;
    for (const [k, v] of Object.entries(s.ll || {})) if (n2.test(k) && typeof v === 'string') o.ll[k] = str(v, 60);
    for (const [k, v] of Object.entries(s.by || {})) if (n2.test(k) && typeof v === 'string') o.by[k] = str(v, 60);
    for (const [k, v] of Object.entries(s.sc || {})) if (/^\d{1,2}-\d{1,3}$/.test(k) && typeof v === 'string' && v.trim()) o.sc[k] = str(v, 30);
    for (const k of Object.keys(s.live || {})) if (/^\d{1,2}-\d{1,3}$/.test(k) && Number.isFinite(+s.live[k])) o.live[k] = Math.trunc(+s.live[k]);
    for (const k of Object.keys(s.pp || {})) if (/^\d{1,2}-\d{1,3}$/.test(k) && s.pp[k]) o.pp[k] = 1;
    if (Array.isArray(s.fb)) o.fb = s.fb.filter(x => typeof x === 'string').map(x => str(x, 60)).filter(Boolean).slice(0, 256);
    return o;
  }
  /* the real people behind an entry (a team / pair lists its members) — used to spot a person in two games at once */
  const normP = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
  function persons(g, name) {
    const mem = g && g.members && g.members[name];
    const list = (g && g.kind !== 'solo' && mem) ? String(mem).split(/[,&]/).map(x => x.trim()).filter(Boolean) : [name];
    return list.map(d => ({ k: normP(d), d })).filter(p => p.k);
  }
  const KINDS = ['solo', 'pair', 'team'];
  const unitOf = k => k === 'solo' ? 'Player' : k === 'pair' ? 'Pair' : 'Team';
  const kindDefault = g => g && g.unit === 'Player' ? 'solo' : g && g.unit === 'Pair' ? 'pair' : 'team';
  function cleanMembers(mem, names) {
    const o = {}, set = new Set(names);
    for (const [k, v] of Object.entries(mem || {})) if (set.has(k) && typeof v === 'string') { const t = str(v, 200); if (t) o[k] = t; }
    return o;
  }
  function cleanTimes(t, names) {
    const o = {}, set = new Set(names);
    for (const [k, v] of Object.entries(t || {})) if (set.has(k) && typeof v === 'string') { const x = str(v, 12); if (x) o[k] = x; }
    return o;
  }
  /* returns a clean game (editable fields only) or {error} */
  function cleanPmap(p, names) {
    const o = {}, set = new Set(names);
    if (p && typeof p === 'object') for (const [k, v] of Object.entries(p)) if (set.has(k) && Number.isInteger(v) && v >= 0 && v < 32) o[k] = v;
    return o;
  }
  function sanitizeGame(g) {
    if (!g || typeof g !== 'object') return { error: 'Bad game' };
    const names = normNames(Array.isArray(g.names) ? g.names : [], 256);
    if (names.length < 2) return { error: 'At least 2 names are needed' };
    const awards = (Array.isArray(g.awards) ? g.awards : []).map(a => str(a, 40)).filter(Boolean).slice(0, 8);
    const aw = {};
    awards.forEach(a => { const v = g.aw && g.aw[a]; if (v) aw[a] = str(v, 60); });
    const pools = {};
    for (const [k, v] of Object.entries(g.pools || {})) if (/^\d{1,3}$/.test(k)) pools[k] = cleanSt(v);
    const poolCourts = {};
    for (const [k, v] of Object.entries(g.poolCourts || {})) if (/^\d{1,3}$/.test(k)) poolCourts[k] = int(v, 1, 32, 1);
    return {
      name: str(g.name, 40) || 'Game',
      unit: str(g.unit, 20) || 'Team',
      kind: KINDS.includes(g.kind) ? g.kind : kindDefault(g),
      members: cleanMembers(g.members, names),
      day: int(g.day, 0, 2, 0),
      roster: normNames(Array.isArray(g.roster) ? g.roster : [], 400),
      format: ['knockout', 'multi', 'time'].includes(g.format) ? g.format : 'knockout',
      per: int(g.per, 3, 6, 4),
      tdir: g.tdir === 'high' ? 'high' : 'low',
      times: cleanTimes(g.times, names),
      prizes: int(g.prizes, 1, 3, 1),
      awards, aw,
      poolSize: int(g.poolSize, 0, 128, 0),
      courts: int(g.courts, 1, 32, 4),
      poolPattern: str(g.poolPattern, 80).replace(/[^\d,;+ ]/g, ''),
      poolCourts,
      fmt2: !!g.fmt2,
      pmap: cleanPmap(g.pmap, names),
      names,
      odd0: g.odd0 === 'three' ? 'three' : 'bye',
      oddN: ['ll', 'bye', 'three'].includes(g.oddN) ? g.oddN : 'll',
      pick: g.pick === 'manual' ? 'manual' : 'random',
      main: cleanSt(g.main),
      pools,
      head: str(g.head, 40),
    };
  }
  const newGame = (id, name, unit, count, prizes, extra) => Object.assign({
    id, name, unit, kind: unit === 'Player' ? 'solo' : unit === 'Pair' ? 'pair' : 'team', members: {}, day: 0, roster: [], format: 'knockout', per: 4, tdir: 'low', times: {}, prizes: prizes || 1, awards: [], aw: {}, poolSize: 0, courts: 4, poolPattern: '', poolCourts: {},
    names: Array.from({ length: count }, (_, i) => unit + ' ' + (i + 1)),
    odd0: 'bye', oddN: 'll', pick: 'random', main: emptySt(), pools: {}, head: ''
  }, extra || {});

  return { emptySt, clone, hash, pickSeeded, pName, splitPools, build, cfg, buildPools, loserList, bracketByes, PSZ, overall, podium, played, progress,
    persons, normP, parseTime, timeRank, clearFrom, hasResults, resetAll, normNames, cleanSt, sanitizeGame, newGame, str, KINDS, unitOf, kindDefault, cleanMembers };
});
