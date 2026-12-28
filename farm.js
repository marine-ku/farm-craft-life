// 農園クラフトライフ：牧場（毛色と仔の誕生・柵で囲った牧場・餌箱などの設備）と、着る服の組み合わせ
(() => {
  'use strict';
  const N = typeof module !== 'undefined', D = N ? require('./data.js') : window.D, C = N ? require('./build.js') : window.C;
  const { I, PLACE, ANIMALS, WEAR, COAT } = D, { base, have, raw, give, take, log, pick, skUp, gainXp } = C, SIZE = C.N;
  const TROUGH = 60, PEN = 260, FOND = 30, FITS = 12, animal = (o) => ANIMALS[base(o.k)], coatOf = (k) => +k.split('|')[1] || 0, keyOf = (id, c) => (c ? `${id}|${c}` : id), hasCoat = (id) => !!COAT.sp[id], hatch = (id) => id === 'a_niwatori' || id === 'a_ahiru';

  // ---------- 毛色 ----------  親から1つずつ受け継ぐ 0白 1黒 2茶 6銀 の組で決まる。銀とまだらは、両親から受け継いだときだけ出る
  const MIX = { '0,0': 0, '1,1': 1, '2,2': 2, '1,2': 3, '0,1': 4, '0,2': 5, '6,6': 6 }, SPLIT = [[0, 0], [1, 1], [2, 2], [1, 2], [0, 1], [0, 2], [6, 6]];
  const colorOf = (g) => { const a = g.slice().sort((x, y) => x - y); return a[1] === 6 && a[0] !== 6 ? a[0] : MIX[a.join()]; }, coat = (g, m) => colorOf(g) + (m[0] && m[1] ? 8 : 0);
  const mark = (S, k) => { if (hasCoat(base(k))) (S.coat = S.coat || {})[k] = 1; };
  function born(o) { if (!hasCoat(base(o.k)) || o.g) return; const c = coatOf(o.k); o.g = SPLIT[c % 8].slice(); if (o.g[0] === o.g[1] && o.g[0] !== 6 && Math.random() < 0.3) o.g[1] = 6; o.m = c > 7 ? [1, 1] : [0, Math.random() < 0.3 ? 1 : 0]; }
  function odds(o, q) { const r = {}; for (const a of o.g) for (const b of q.g) for (const c of o.m) for (const d of q.m) { const k = coat([a, b], [c, d]); r[k] = (r[k] || 0) + 1 / 16; } return Object.entries(r).map(([k, p]) => [+k, p]).sort((a, b) => b[1] - a[1]); }
  const shopCoat = (S, id) => { if (!hasCoat(id)) return id; const i = Object.keys(COAT.sp).indexOf(id), L = ANIMALS[id].pet ? [0, 1, 5, 3, 2] : [0, 1, 0, 2]; return keyOf(id, L[(S.day * 3 + i * 5 + Math.floor(S.day / 4)) % L.length]); };   // 店に来る色は日替わり
  const woolC = {}, wool = (k) => { const a = ANIMALS[base(k)], c = coatOf(k) % 8; if (!c || !C.WOOL.has(a.out)) return a.out; const q = base(k) + c; if (woolC[q] == null) woolC[q] = C.near(C.hexLin(COAT.color(base(k), c))); return `${a.out}|${woolC[q]}`; };

  // ---------- 牧場 ----------  柵・門・水・段差で囲まれた範囲を、置き方が変わったときだけ調べる
  let ver = -1, of = null, cells = new Map(), yards = new Map(); const DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const walk = (S, x, z) => { if (C.blocked(S, x, z) || C.fieldAt(S, x, z)) return false; const o = C.grid(S).o.get(z * SIZE + x), p = o && PLACE[base(o.k)]; return !(p && (p.fence || p.gate)); };
  function pen(S, x, z) {
    const s = z * SIZE + x; if (cells.has(s)) return cells.get(s); const p = { list: [s], open: false, tools: new Set(), n: 0 }, l = C.lvl(S, x, z), g = C.grid(S).o; cells.set(s, p);
    for (let i = 0; i < p.list.length && !p.open; i++) { const q = p.list[i], X = q % SIZE, Z = (q - X) / SIZE; for (const [a, b] of DIR) { const x2 = X + a, z2 = Z + b, k = z2 * SIZE + x2, o = g.get(k); if (o && PLACE[base(o.k)] && PLACE[base(o.k)].g === 'farm') p.tools.add(o); if (cells.has(k)) { if (cells.get(k) !== p) p.open = cells.get(k).open; continue; } if (!walk(S, x2, z2) || C.lvl(S, x2, z2) !== l) continue; cells.set(k, p); p.list.push(k); if (p.list.length > PEN) p.open = true; } }
    return p;
  }
  function yard(S, o) {   // その動物のいる牧場。囲いがなければ、3マス以内の設備だけが働く
    const v = C.gridVer(S); if (v !== ver || of !== S) { ver = v; of = S; cells = new Map(); yards = new Map(); for (const q of S.isl) if (animal(q) && !animal(q).still) { const p = pen(S, q.x, q.z); p.n++; } } let y = yards.get(o.i); if (y) return y;
    const p = pen(S, o.x, o.z), tools = p.open ? S.isl.filter((q) => PLACE[base(q.k)] && PLACE[base(q.k)].g === 'farm' && Math.abs(q.x - o.x) <= 3 && Math.abs(q.z - o.z) <= 3) : [...p.tools]; y = { pen: p.open ? null : p, tools, has: new Set(tools.map((q) => base(q.k))), wide: !p.open && p.list.length >= p.n * 6 }; yards.set(o.i, y); return y;
  }
  const FARM = { m_esa: '餌を入れておくと、空腹の動物が自分で食べます。', m_mizu: '毛や卵などが採れるまでの時間が、1割5分短くなります。', m_shio: '一度に採れる数が、増えやすくなります。', m_koya: '動物の仔が、1.5倍の速さで育ちます。どの種類も、飼える数が1頭ずつ増えます（3棟まで）。', m_brush: '羊・兎・アルパカ・雲羊の毛と、アヒルの羽が、増えやすくなります。', m_wara: '仔が生まれるまでの時間が、3分の2になります。', m_dai: '動物が遊び、毎日少しずつ懐きます。' };
  const feeds = [...new Set(Object.values(ANIMALS).filter((a) => a.feed).map((a) => Object.keys(a.feed)[0]))], total = (o) => Object.values(o.st || {}).reduce((a, n) => a + n, 0);
  function fill(S, o, k, n) { n = Math.min(n, have(S, k), TROUGH - total(o)); if (n < 1 || !feeds.includes(k) || !take(S, k, n)) return 0; if (!total(o)) C.dirty(); o.st = o.st || {}; o.st[k] = (o.st[k] || 0) + n; return n; }
  function eatFrom(S, y, o, a) { const k = Object.keys(a.feed)[0], n = a.feed[k]; for (const q of y.tools) if (q.k === 'm_esa' && q.st && q.st[k] >= n) { q.st[k] -= n; if (!q.st[k]) delete q.st[k]; if (!total(q)) C.dirty(); o.fed = 1; log(S, 'feed'); return; } }

  // ---------- 仔 ----------
  const kids = (S, id) => S.isl.filter((o) => o.pr && base(o.k) === id).length, mateT = (a) => 300 + a.t, growT = (a) => 600 + a.t * 2, near = (S, o, q) => { const p = yard(S, o).pen; return p ? p === yard(S, q).pen : Math.hypot(o.x - q.x, o.z - q.z) <= 6; };
  const busy = (S, o) => (o.y ? 'まだ仔です' : o.pr ? (hatch(base(o.k)) ? '卵を温めています' : '仔を宿しています') : (o.love || 0) < FOND ? '懐き度が足りません' : o.cd > S.day ? '明日まで休んでいます' : '');
  const full = (S, id) => C.owned(S, id) + kids(S, id) >= C.LIMIT(S, id), mates = (S, o) => S.isl.filter((q) => q !== o && base(q.k) === base(o.k) && !busy(S, q) && near(S, o, q));
  function pair(S, o, q) {
    if (busy(S, o) || busy(S, q) || q === o || base(q.k) !== base(o.k) || !near(S, o, q) || full(S, base(o.k)) || !hasCoat(base(o.k)) || animal(o).pet) return null; const g = [pick(o.g), pick(q.g)], m = [pick(o.m), pick(q.m)];
    for (let i = 0; i < 2; i++) { if (Math.random() < 0.04) g[i] = pick([1, 2, 6]); if (Math.random() < 0.04) m[i] = 1; } o.pr = { g, m, t: mateT(animal(o)) }; o.cd = q.cd = S.day + 1; skUp(S, 'animal', 30); gainXp(S, 8); return o.pr;
  }
  function birth(S, o) {   // 近くの空いた所に生まれる。場所がなければ、空くまで待つ
    const id = base(o.k), k = keyOf(id, coat(o.pr.g, o.pr.m)), p = yard(S, o).pen; let at = null; for (let r = 1; r < 6 && !at; r++) for (let a = -r; a <= r && !at; a++) for (let b = -r; b <= r && !at; b++) { if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue; const x = o.x + a, z = o.z + b; if ((!p || cells.get(z * SIZE + x) === p) && walk(S, x, z) && !C.canPut(S, 'isl', k, x, z, 0)) at = [x, z]; }
    if (!at) { o.pr.t = 0; o.pr.w = 1; return; } const isNew = !(S.coat || {})[k], c = { i: S.uid++, k, x: at[0], z: at[1], r: 0, love: 10, g: o.pr.g, m: o.pr.m, y: growT(animal(o)) }; delete o.pr; S.isl.push(c); C.dirty(); mark(S, k); log(S, 'born'); skUp(S, 'animal', isNew ? 120 : 40); gainXp(S, 15 + ANIMALS[id].xp); C.emit('born', { o: c, isNew });
  }
  const worth = (S, o) => Math.round(C.baseP(S, o.k) * (1 + (o.love || 0) / 100) * (o.y ? 0.6 : 1));
  function rehome(S, o) { const i = S.isl.indexOf(o); if (i < 0 || animal(o).still || !animal(o).out) return 0; const c = worth(S, o); S.isl.splice(i, 1); C.dirty(); S.coin += c; log(S, 'coin', c); return c; }

  // ---------- 動物の1日 ----------
  C.hook.ani = (S, o, dt) => {
    const a = animal(o), y = yard(S, o); if (o.pr) { o.pr.t -= dt * (y.has.has('m_wara') ? 1.5 : 1); if (o.pr.t <= 0) birth(S, o); }
    if (o.y) { o.y -= dt * (y.has.has('m_koya') ? 1.5 : 1); if (o.y > 0) return; delete o.y; C.emit('grown', { o }); return; }
    if (a.feed && !o.fed && (o.p || 0) < a.t) eatFrom(S, y, o, a); if (a.t && (o.fed || !a.feed)) o.p = Math.min(a.t, (o.p || 0) + dt * (1 + Math.min(10, (o.love || 0) / 10) * 0.05) * (y.has.has('m_mizu') ? 1.18 : 1) * (y.wide ? 1.1 : 1));
  };
  C.hook.coat = shopCoat; C.hook.limit = (S) => { let n = 0; for (const o of S.isl) if (o.k === 'm_koya') n++; return Math.min(3, n) + (S.isl.some((o) => o.k === 'b_bokusha') ? 1 : 0); };
  C.hook.day.push((S) => { for (const o of S.isl) { const a = animal(o); if (a && !a.still && yard(S, o).has.has('m_dai')) o.love = Math.min(100, (o.love || 0) + 2); } });
  const love = (o, n) => { o.love = Math.min(100, (o.love || 0) + n); };
  function care(S, o) {   // 動物の世話。返り値は起きたこと
    const a = animal(o), y = yard(S, o).has; if (o.y) { if (o.pd === S.day) return 'young'; o.pd = S.day; love(o, 5); log(S, 'pet'); gainXp(S, 1); return 'pet'; }
    if ((o.p || 0) >= a.t) {
      o.p = 0; o.fed = 0; let k = wool(o.k), n = 1 + (Math.random() < 0.3 + (o.love || 0) / 250 + (y.has('m_shio') ? 0.25 : 0) ? 1 : 0); if (a.pet) { k = pick(['donguri', 'eda', 'kinomi', 'nobana', 'kaigara', 'ishi', 'kinoko']); if (Math.random() < 0.05) k = 'hoseki'; n = k === 'hoseki' ? 1 : 2; } else { n += C.extra(S, 'animal', 2); if (y.has('m_brush') && (C.WOOL.has(a.out) || a.out === 'hane') && Math.random() < 0.4) n++; }
      skUp(S, 'animal', 2 + a.xp * 0.8); give(S, k, n); gainXp(S, a.xp); log(S, 'animal'); love(o, 1); return 'get';
    }
    if (a.feed && !o.fed) { const k = Object.keys(a.feed)[0]; if (!take(S, k, a.feed[k])) return 'nofeed'; o.fed = 1; o.p = o.p || 0; love(o, 1); log(S, 'feed'); gainXp(S, 1); return 'fed'; }
    if (o.pd !== S.day && !a.still) { o.pd = S.day; love(o, 3); log(S, 'pet'); gainXp(S, 1); return 'pet'; }
    return a.still ? 'wait' : 'pet2';
  }
  // 片づけても、名前・懐き度・血筋を忘れない
  const KEEP = ['n', 'love', 'g', 'm', 'y', 'pr', 'cd', 'pd', 'p', 'fed'];
  C.hook.store.push((S, o) => { if (!animal(o)) return; const L = ((S.stall = S.stall || {})[o.k] = S.stall[o.k] || []), q = {}; for (const f of KEEP) if (o[f] != null) q[f] = o[f]; L.push(q); });
  C.hook.place.push((S, o, back) => { if (!animal(o)) return; const L = (S.stall || {})[o.k]; if (L) { while (L.length > raw(S, o.k) + 1) L.shift(); const q = L.pop(); if (!L.length) delete S.stall[o.k]; if (q && !back) Object.assign(o, q); } if (o.love == null) o.love = 0; born(o); mark(S, o.k); });

  // ---------- 着る服の組み合わせ ----------
  const slotOf = (k) => { const s = WEAR[base(k)].slot; return s === 'one' ? 'top' : s; };
  const saveFit = (S, i, n) => { const f = { n: (n || `組み合わせ${(i == null ? S.fits.length : i) + 1}`).slice(0, 10), w: Object.assign({}, S.wear) }; if (i != null && S.fits[i]) S.fits[i] = f; else if (S.fits.length >= FITS) return false; else S.fits.push(f); return true; };
  function putFit(S, i) { const f = S.fits[i], miss = []; if (!f) return miss; S.wear = {}; for (const s in f.w) if (have(S, f.w[s])) S.wear[s] = f.w[s]; else miss.push(f.w[s]); log(S, 'wear'); return miss; }
  const sortWear = (w) => { const r = {}; for (const s in w) if (w[s] && WEAR[base(w[s])]) r[slotOf(w[s])] = w[s]; return r; };   // 前の版は、眼鏡や鞄も「小物」1つだった

  C.hook.fix.push((S) => {
    S.wear = sortWear(S.wear); for (const f in S.folk) S.folk[f] = sortWear(S.folk[f]); S.fits = (S.fits || []).filter((f) => f && f.w); for (const f of S.fits) f.w = sortWear(f.w); for (const o of S.isl) { if (animal(o)) { born(o); mark(S, o.k); } if (o.k === 'm_esa' && o.st) for (const k in o.st) if (!I[k] || !(o.st[k] > 0)) delete o.st[k]; }
  });
  C.REC.coat = (S) => Object.keys(S.coat || {}).length;
  Object.assign(C, { FARM, FOND, FITS, TROUGH, feeds, total, fill, yard, care, coatOf, hatch, odds, busy, full, mates, pair, worth, rehome, wool, saveFit, putFit, hasCoat });
  if (N) module.exports = C;
})();
