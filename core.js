// 農園クラフトライフ：ゲームのしくみ（画面に依存しない。Node.js でも動く）
(() => {
  'use strict';
  const D = typeof module !== 'undefined' ? require('./data.js') : window.D; if (typeof module !== 'undefined') require('./story.js');
  const { I, CROPS, TREES, ANIMALS, STATIONS, PLACE, WEAR, RECIPES, RMAP, FISH, BUGS, WILD, REGIONS, COLORS, FOLK, QUESTS, TOOLS, PROJECTS, SKILLS } = D;
  const N = 78, WET = 240, DAYLEN = 900, MIN = 1440 / DAYLEN;     // 島の大きさ・水の効く秒数・1日の秒数・1秒で進むゲーム内の分
  const base = (k) => k.split('|')[0];
  const item = (k) => I[base(k)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  let emit = () => {};
  const hook = { log: [], day: [], tick: [], fix: [], place: [], store: [], goal: {}, ani: null, limit: null, coat: (S, id) => id };   // life.js（長く遊ぶしくみ）が足す処理
  let now = () => new Date();
  const real = (S) => !!S.set.time;                         // 時の流れ 0:島の時間 1:現実の時間

  // ---------- 島の再建の段階・技の熟練 ----------
  const prj = (S, id) => (S.prj && S.prj[id] ? S.prj[id].l : 0);
  const SKN = [0]; for (let l = 1; l <= 50; l++) SKN.push(Math.round(14 * Math.pow(l, 2.35)));   // その熟練になるのに要る合計
  const skLv = (S, id) => { const x = S.sk[id] || 0; let l = 0; while (l < 50 && x >= SKN[l + 1]) l++; return l; };
  function skUp(S, id, n) { const a = skLv(S, id); S.sk[id] = (S.sk[id] || 0) + n * (1 + 0.1 * prj(S, 'library') + (S.isl.some((o) => o.k === 'b_manabi') ? 0.15 : 0)); const b = skLv(S, id); if (b > a) emit('skill', { id, l: b }); }
  const extra = (S, id, n = 1) => { let m = 0; const p = skLv(S, id) * 0.01 + (S.eat && S.eat.k === id ? 0.25 : 0); for (let i = 0; i < n; i++) if (Math.random() < p) m++; return m; };
  const STSK = { s_kama: 'cook', s_usu: 'cook', s_taru: 'cook', s_milk: 'cook', s_hoshi: 'cook', s_bin: 'cook', s_kun: 'cook', s_some: 'dye', s_mishin: 'sew', s_sagyo: 'craft', s_ro: 'craft', s_kaiko: 'weave', s_ito: 'weave', s_hata: 'weave' };
  const SKC = { crop: 'farm', fruit: 'tree', animalp: 'animal', yarn: 'weave', cloth: 'weave', dye: 'dye', wear: 'sew', food: 'cook', fish: 'fish', bug: 'fish', mat: 'craft' };

  // ---------- 地形 ----------
  const riverX = (z) => 28 + 1.3 * Math.sin(z * 0.28);
  const POOLS = [[17, 17, 6, 'l'], [44.5, 45, 2.7, 'p'], [16.5, 62, 2.6, 'o']];
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // 水の深さのもと：正なら水の中（単位はマス）
  function wet(x, z) {
    let best = -9, kind = '';
    const nx = (x - 39) / 34, nz = (z - 39) / 34, th = Math.atan2(nz, nx), r = Math.pow(Math.pow(Math.abs(nx), 4) + Math.pow(Math.abs(nz), 4), 0.25) + 0.022 * Math.sin(th * 5 + 1) + 0.014 * Math.sin(th * 11);
    const sea = (r - 1) * 34; if (sea > best) { best = sea; kind = 's'; }
    if (z > 19) { const d = 1.35 - Math.abs(x - riverX(z)); if (d > best) { best = d; kind = 'r'; } }
    if (x > 20 && x < 29.5) { const d = 1.2 - Math.abs(z - (19 + (x - 20) * 0.12)); if (d > best) { best = d; kind = 'r'; } }
    for (const [px, pz, pr, k] of POOLS) { const a = Math.atan2(z - pz, x - px), d = pr * (1 + 0.09 * Math.sin(a * 3 + px)) - Math.hypot(x - px, z - pz); if (d > best) { best = d; kind = k; } }
    return [best, kind, sea];
  }
  const height = (x, z) => { const w = wet(x, z)[0]; return w < -0.55 ? 0 : -0.75 * smooth(-0.55, 1.1, w); };
  const BRIDGES = [[25, 38, 6, 2, 0], [25, 60, 6, 2, 0], [22, 17, 2, 5, 1]];
  const FIXED = [
    { k: 'x_shop', x: 32, z: 11, w: 5, d: 4 }, { k: 'x_board', x: 40, z: 13, w: 2, d: 1 }, { k: 'x_fountain', x: 37, z: 16, w: 3, d: 3 }, { k: 'x_house1', x: 43, z: 10, w: 3, d: 3, c: 0 }, { k: 'x_house1', x: 29.0 + 1, z: 21, w: 3, d: 3, c: 1 }, { k: 'x_house1', x: 45, z: 22, w: 3, d: 3, c: 2 }, { k: 'x_clock', x: 41, z: 20, w: 1, d: 1 },
    { k: 'x_lighthouse', x: 45, z: 65, w: 3, d: 3 }, { k: 'x_hut', x: 33, z: 61, w: 3, d: 3 }, { k: 'x_windmill', x: 63, z: 32, w: 3, d: 3 }, { k: 'x_cave', x: 63, z: 9, w: 5, d: 3 }, { k: 'x_bigtree', x: 14, z: 34, w: 3, d: 3 }, { k: 'x_torii', x: 20, z: 59, w: 2, d: 1 }, { k: 'x_kumosama', x: 60, z: 59, w: 4, d: 4 },
    ...PROJECTS.filter((p) => p.at).map((p) => ({ k: 'x_pj_' + p.id, x: p.at[0], z: p.at[1], w: p.at[2], d: p.at[3], pj: p.id }))
  ];
  const tileT = new Uint8Array(N * N), tileK = [];   // 0:草 1:砂 2:水 3:橋
  for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) {
    const [w, k, sea] = wet(x + 0.5, z + 0.5), i = z * N + x;
    tileT[i] = w > -0.12 ? 2 : sea > (z > 54 && x > 28 && x < 51 ? -10 : -2.2) ? 1 : 0; tileK[i] = w > -0.12 ? k : '';
  }
  for (const [x, z, w, d] of BRIDGES) for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) { const i = (z + b) * N + x + a; if (tileT[i] === 2) tileT[i] = 3; }
  const inMap = (x, z) => x >= 0 && z >= 0 && x < N && z < N;
  const tile = (x, z) => (inMap(x, z) ? tileT[z * N + x] : 2);
  const regionAt = (x, z) => REGIONS.find((r) => r.gx === (x < 28 ? 0 : x < 50 ? 1 : 2) && r.gz === (z < 28 ? 0 : z < 50 ? 1 : 2));

  // ---------- 置けるものの大きさなど ----------
  const DEF = {};
  function def(k) {
    const b = base(k); if (DEF[b]) return DEF[b];
    let d;
    if (PLACE[b]) d = { w: PLACE[b].w, d: PLACE[b].d, kind: PLACE[b].kind || 'deco', floor: PLACE[b].a === 'floor' || PLACE[b].a === 'rug', pass: PLACE[b].pass, a: PLACE[b].a, water: PLACE[b].water, over: PLACE[b].over, top: PLACE[b].top, small: PLACE[b].small, road: PLACE[b].g === 'road', base: PLACE[b].a === 'base', hi: PLACE[b].hi, stair: PLACE[b].stair };
    else if (TREES[b]) d = { w: 1, d: 1, kind: 'tree', a: 'out' };
    else if (ANIMALS[b]) d = { w: 1, d: 1, kind: 'animal', a: 'out', pass: !ANIMALS[b].still };
    else if (STATIONS[b]) d = { w: STATIONS[b].w, d: STATIONS[b].d, kind: 'station', a: 'both' };
    else if (WILD[b]) d = { w: 1, d: 1, kind: 'wild', a: 'out', pass: !WILD[b].solid };
    else if (b === 'home') d = { w: 4, d: 4, kind: 'home', a: 'out' };
    else return null;
    return (DEF[b] = d);
  }
  const size = (o) => { const d = def(o.k); return (o.r || 0) % 2 ? [d.d, d.w] : [d.w, d.d]; };

  // ---------- はじめの状態 ----------
  function fresh() {
    const S = {
      v: 1, at: 0, coin: 200, lv: 1, xp: 0, bag: { s_kabu: 4, s_bokuso: 4, 'w_shirt|1|46|0': 1, 'w_zubon|25|1|0': 1, 'w_kutsu|37|1|0': 1 }, isl: [], room: [], rooms: {}, rm: 0, fav: {}, uid: 1, px: 39.5, pz: 37, clock: 480, day: 0, wea: 'sun', tools: { jouro: 0, kama: 0, ono: 0, tsuru: 0, sao: 0, ami: 0 },
      look: { skin: 1, hair: 0, hc: 0, eye: 0, ec: 0, mouth: 0, cheek: 0 }, wear: { top: 'w_shirt|1|46|0', bottom: 'w_zubon|25|1|0', shoes: 'w_kutsu|37|1|0' }, name: 'あなた', land: '雲居島',
      fr: {}, fd: {}, req: [], reqT: 0, reqN: 0, qi: 0, qb: {}, st: {}, dex: {}, col: {}, reg: { home: 1, plaza: 1 }, house: { lv: 0, roof: 26, wall: 1, floor: 0, wp: 0 }, tut: {}, shopDay: -1, shopW: [], dexR: {}, set: { sound: 1, music: 1, q: 2, time: 0 }, folk: {}, slots: {}, fits: [],
      v2: 1, v3: 1, v4: 1, ck: {}, fr: {}, eat: null, bait: '', des: [], town: { w: [], n: 0 }, ev: null, vis: null, sk: {}, mk: {}, hot: null, prj: {}, com: [], comN: 0, rep: 0, cult: {}, beds: [], fair: {}, med: [], ship: null, ep: {}, rec: {}, title: '', rd: ''
    };
    const put = (k, x, z, x2) => { const o = Object.assign({ i: S.uid++, k, x, z, r: 0 }, x2); S.isl.push(o); return o; };
    put('home', 37, 30);
    for (let a = 0; a < 4; a++) for (let b = 0; b < 2; b++) put('hatake', 38 + a, 39 + b, b === 0 ? { c: 'kabu', g: a < 4 ? 40 : 10, w: 0 } : {});
    for (let i = 0; i < 4; i++) put('p_tsuchi', 39, 34 + i);
    put('t_ringo', 34, 36, { g: 90, f: 100 }); put('hachiue', 36, 34); put('hachiue', 41, 34);
    S.room.push({ i: S.uid++, k: 'bed', x: 0, z: 0, r: 0 }, { i: S.uid++, k: 'kinotable', x: 3, z: 1, r: 0 }, { i: S.uid++, k: 'kinoisu', x: 3, z: 2, r: 2 });
    occDirty = true; spawnNature(S, 1); return S;
  }
  const OLDQ = 'q1 q2 q3 q4 q5 q6 q7 q8 q9 q10 q11 q12 q13 q14 q15 q16 q17 q18 q19 q21 q22 q23 q20 q24 q25 q26 q27 q28 q29 q30 q31 q32 q33 q34'.split(' ');   // 前の版の物語の並び（保存データを引き継ぐため）
  const OLDT = { ringo: [90, 150], sakuranbo: [120, 170], mikan: [140, 200], momo: [160, 240], kuwanoha: [160, 160], lemon: [180, 260], kuri: [180, 270], yashi: [200, 280], olive: [200, 260], kaki: [220, 300], banana: [220, 320], cacao: [240, 360], coffee: [240, 380] };   // 前の版での木の時間（v4 で読み替える）
  function fix(s) { const f = fresh(); const o = Object.assign({}, f, s); if (!s.v2) { o.v2 = 1; if (s.land === 'わたぐも島') o.land = '雲居島'; const old = OLDQ[s.qi || 0] || 'q35', i = QUESTS.findIndex((q) => q.id === old); o.qi = i < 0 ? QUESTS.length : i; if (i >= 0) for (const [k] of QUESTS[i].goals) if (o.qb[k] == null && (s.qi || 0) !== o.qi) o.qb[k] = 0; o.sk = { farm: (o.st.harvest || 0) * 3, tree: (o.st.tree || 0) * 12, animal: (o.st.animal || 0) * 12, sew: (o.st.wearmake || 0) * 30, dye: (o.st.dye || 0) * 15, fish: ((o.st.fish || 0) + (o.st.bug || 0)) * 25 }; }
    if (s.v2 && !s.v3) { const old = QUESTS.filter((q) => q.id !== 'h1')[s.qi || 0], i = old ? QUESTS.indexOf(old) : QUESTS.length; if (i !== s.qi) o.qi = i; } if (!s.v3) { o.v3 = 1; if (o.qi > QUESTS.findIndex((q) => q.id === 'h1')) { o.bag.s_oke = (o.bag.s_oke || 0) + 1; o.news = 1; } }
    if (!s.v4) { o.v4 = 1; for (const q of o.isl) { const t = TREES[q.k], w = t && t.col && OLDT[t.out]; if (w) { q.f = (q.f || 0) >= w[1] ? t.t : (q.f || 0) / w[1] * t.t; q.g = Math.min(1, (q.g || 0) / w[0]) * t.grow; } } }
    for (const k of ['tools', 'look', 'house', 'set', 'reg']) o[k] = Object.assign({}, f[k], s[k]); for (const k in o.bag) if (!item(k) || !(o.bag[k] > 0)) delete o.bag[k]; o.isl = o.isl.filter((q) => def(q.k)); o.room = o.room.filter((q) => def(q.k)); if (!o.col) o.col = {}; for (const h of hook.fix) h(o); occDirty = true; return o; }

  // ---------- 地面の使われ方 ----------
  const occ = { o: new Map(), f: new Map(), e: new Map() };   // o:物 f:敷物・道・畑 e:高台と階段
  let occDirty = true, occOf = null, occVer = 0;
  const fixedAt = new Map(); for (const f of FIXED) for (let a = 0; a < f.w; a++) for (let b = 0; b < f.d; b++) fixedAt.set((f.z + b) * N + f.x + a, f); const fxOn = (S, i) => { const f = fixedAt.get(i); return !!f && (!f.pj || prj(S, f.pj) > 0); };
  function grid(S) { if (occDirty || occOf !== S) { occ.o.clear(); occ.f.clear(); occ.e.clear(); for (const o of S.isl) { const d = def(o.k), [w, h] = size(o); for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) (d.base ? occ.e : d.floor ? occ.f : occ.o).set((o.z + b) * N + o.x + a, o); } occDirty = false; occOf = S; occVer++; } return occ; }
  const gridVer = (S) => (grid(S), occVer);   // 庭の物の置き方が変わるたびに増える番号
  const dirty = () => { occDirty = true; };
  const openAt = (S, x, z) => { const r = regionAt(x, z); return !!(r && S.reg[r.id]); };
  function blocked(S, x, z) { if (!inMap(x, z) || tile(x, z) === 2 || !openAt(S, x, z)) return true; const i = z * N + x; if (fxOn(S, i)) return true; const g = grid(S), o = g.o.get(i), f = g.f.get(i); if (o && !def(o.k).pass) return true; return !!(f && def(f.k).water && !(o && def(o.k).over)); }
  // 高さ：高台は hi 段、階段は手前の段から奥の段まで斜めに上がる
  const HI = 0.62, UPD = [[0, -1], [1, 0], [0, 1], [-1, 0]], lvl = (S, x, z) => { const e = grid(S).e.get(z * N + x); return e ? def(e.k).hi || 0 : 0; };
  const stairBase = (S, o) => { const [a, b] = UPD[o.r || 0]; return Math.max(0, (lvl(S, o.x + a, o.z + b) || 1) - 1); };
  function rise(S, x, z, X = Math.floor(x), Z = Math.floor(z)) { const m = grid(S).e; if (!m.size) return 0; const e = m.get(Z * N + X); if (!e) return 0; const d = def(e.k); if (!d.stair) return d.hi * HI; const [a, b] = UPD[e.r || 0]; return (stairBase(S, e) + Math.max(0, Math.min(1, (x - X - 0.5) * a + (z - Z - 0.5) * b + 0.5))) * HI; }
  const canStep = (S, x, z, X, Z) => { if (!grid(S).e.size) return true; const mx = (x + X + 1) / 2, mz = (z + Z + 1) / 2; return Math.abs(rise(S, mx, mz, x, z) - rise(S, mx, mz, X, Z)) < 0.2; };   // となりのマスへ、段差なしで移れるか
  const deck = (S, x, z) => { const g = grid(S), i = Math.floor(z) * N + Math.floor(x), o = g.o.get(i); return rise(S, x, z) + (o && def(o.k).over === 1 ? 0.13 : tile(Math.floor(x), Math.floor(z)) === 3 ? 0.08 : 0); };   // 足もとの高さ（橋と高台）
  const onRoad = (S, x, z) => { const f = grid(S).f.get(Math.floor(z) * N + Math.floor(x)); return !!f && !!def(f.k).road; };
  const roomSize = (S, i = S.rm) => (i ? 6 + 2 * S.rooms[i].lv : [6, 8, 10, 12][S.house.lv]), here = (S) => S.room.filter((o) => (o.f || 0) === (S.rm || 0));   // here：いま居る部屋の物
  function roomBlocked(S, x, z) { const n = roomSize(S); if (x < 0 || z < 0 || x >= n || z >= n) return true; for (const o of S.room) { if ((o.f || 0) !== (S.rm || 0)) continue; const d = def(o.k); if (d.pass || d.floor || d.a === 'wall') continue; const [w, h] = size(o); if (x >= o.x && x < o.x + w && z >= o.z && z < o.z + h) return true; } return false; }
  // 置けるか（self は動かしている物）
  function canPut(S, where, k, x, z, r, self) {
    const d = def(k); if (!d) return '置けない物です'; const [w, h] = r % 2 ? [d.d, d.w] : [d.w, d.d];
    if (where === 'room') {
      if (d.a === 'out' || d.base || (d.floor && d.a === 'floor')) return '部屋には置けません'; const n = roomSize(S); if (d.a === 'wall' && !(r === 0 ? z === 0 : r === 3 ? x === 0 : r === 1 && x + w === n)) return '壁ぎわに置いてください'; if (x < 0 || z < 0 || x + w > n || z + h > n) return '部屋からはみ出します'; if (!d.floor && (d.a !== 'wall' || !r) && C.atDoor(S, x, z, w)) return '戸口の前はふさげません';
      for (const o of here(S)) { if (o === self) continue; const e = def(o.k); if (!!e.floor !== !!d.floor || (e.a === 'wall') !== (d.a === 'wall')) continue; if ((d.small && e.top) || (d.top && e.small)) continue; const [ow, oh] = size(o); if (x < o.x + ow && x + w > o.x && z < o.z + oh && z + h > o.z) return 'ほかの物と重なります'; } return '';
    }
    if (d.a === 'in' || d.a === 'rug' || d.a === 'wall') return 'これは部屋に置く物です';
    const g = grid(S), L0 = lvl(S, x, z);
    for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) {
      const X = x + a, Z = z + b, i = Z * N + X; if (!inMap(X, Z) || tile(X, Z) === 2) return '水の上には置けません'; if (tile(X, Z) === 3) return '橋の上には置けません'; if (!openAt(S, X, Z)) return '雲に覆われています'; if (fxOn(S, i)) return '建物があります';
      const o = g.o.get(i), f = g.f.get(i), e = g.e.get(i), t = e && def(e.k);
      if (d.base) { if (e && e !== self) return 'もう盛り土があります'; if (o && def(o.k).kind === 'wild') return '先に片づけてください'; if (o && Math.max(...size(o)) > 1) return '大きな物の下は、盛り上げられません'; if (d.stair && (o || f)) return '階段は、何もない場所に置いてください'; continue; }
      if (t && t.stair) return '階段の上には置けません'; if (lvl(S, X, Z) !== L0) return '高さのそろった場所に置いてください';
      if (d.floor) { if (f && f !== self) return 'もう敷いてあります'; if (d.kind === 'field' && o && o !== self) return 'ほかの物と重なります'; if (o && def(o.k).kind === 'wild') return '先に片づけてください'; if (d.water && o && o !== self && !def(o.k).over) return 'ほかの物と重なります'; }
      else { if (o && o !== self) return def(o.k).kind === 'wild' ? '先に片づけてください' : 'ほかの物と重なります'; if (f && def(f.k).kind === 'field') return '畑の上には置けません'; if (f && def(f.k).water && !d.over) return '水の上には置けません'; if (d.over === 2 && !(f && def(f.k).water)) return '水路や池の上に置く物です'; }
    }
    return '';
  }

  // 壁の品を、いちばん近い壁に合わせる -> [x, z, 向き]
  function wallAt(S, k, X, Z) { const n = roomSize(S), w = def(k).w, c = (v) => Math.max(0, Math.min(n - w, v - Math.floor((w - 1) / 2))), dl = X, dr = n - 1 - X; return Z <= dl && Z <= dr ? [c(X), 0, 0] : dl <= dr ? [0, c(Z), 3] : [n - 1, c(Z), 1]; }
  const under = (S, o) => S.room.find((e) => { if (e === o || (e.f || 0) !== (o.f || 0) || !def(e.k).top) return false; const [w, h] = size(e); return o.x >= e.x && o.x < e.x + w && o.z >= e.z && o.z < e.z + h; });   // 小物の下にある台
  const topAt = (S, o) => { if (!def(o.k).small || !S.room.includes(o)) return 0; const e = under(S, o); return e ? def(e.k).top : 0; };

  // ---------- 持ちもの・記録 ----------
  // 色のついた毛は「wool|色」。色を問わず使える所では、無地から先に使う
  const raw = (S, k) => S.bag[k] || 0, WOOL = new Set(['wool', 'angora', 'alpacake', 'kumoke']), wools = (S, k) => (WOOL.has(k) ? Object.keys(S.bag).filter((x) => x.startsWith(k + '|')) : CROPS[k] ? [k + '|1', k + '|2'].filter((x) => S.bag[x]) : []);   // 色のついた毛と、出来のよい作物も、同じ材料として数える
  const have = (S, k) => wools(S, k).reduce((a, x) => a + S.bag[x], raw(S, k));
  function log(S, key, n = 1) { S.st[key] = (S.st[key] || 0) + n; for (const h of hook.log) h(S, key, n); }
  function discover(S, k) { const b = base(k); if (!S.dex[b]) { S.dex[b] = 1; const c = I[b].c; if (DEXC.includes(c)) emit('new', b); } }
  const DEXC = ['crop', 'fruit', 'animalp', 'mat', 'yarn', 'cloth', 'dye', 'food', 'fish', 'bug', 'wear'];
  function give(S, k, n = 1, quiet) { if (k === 'coin') { S.coin += n; log(S, 'coin', n); } else { S.bag[k] = raw(S, k) + n; discover(S, k); log(S, 'get:' + base(k), n); } if (!quiet) emit('get', { k, n }); }
  function take(S, k, n = 1) { if (have(S, k) < n) return false; for (const x of [k, ...wools(S, k)]) { const q = Math.min(n, raw(S, x)); if (q) { S.bag[x] -= q; n -= q; } if (!S.bag[x]) delete S.bag[x]; } return true; }
  const need = (l) => Math.round(26 * Math.pow(l, 1.72));
  const LVMAX = 100;
  function gainXp(S, n) { S.xp += Math.round(n * (1 + 0.1 * prj(S, 'library'))); while (S.lv < LVMAX && S.xp >= need(S.lv)) { S.xp -= need(S.lv); S.lv++; S.coin += 50 + S.lv * 20; if (S.lv > 50 && S.lv % 5 === 0) S.bag.hoseki = (S.bag.hoseki || 0) + 2; emit('lv', S.lv); } }
  function unlocks(l) { const a = []; for (const c of Object.values(CROPS)) if (c.lv === l) a.push('s_' + c.id); for (const set of [TREES, ANIMALS, STATIONS]) for (const c of Object.values(set)) if (c.lv === l) a.push(c.id); for (const p of Object.values(PLACE)) if (p.lv === l && p.buy) a.push(p.id); for (const r of RECIPES) if (r.lv === l) a.push(r.id); return [...new Set(a)]; }

  // ---------- 時間 ----------
  const season = (S) => (real(S) ? [3, 3, 0, 0, 0, 1, 1, 1, 2, 2, 2, 3][now().getMonth()] : Math.floor(S.day / 7) % 4);
  const dayIn = (S) => (real(S) ? now().getDay() || 7 : (S.day % 7) + 1);
  const dstr = () => { const d = now(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-'); };
  const festival = (S) => dayIn(S) === 7;
  const FMAX = 3, isNight = (S) => S.clock >= 1110 || S.clock < 300;
  function grow(S, dt) {
    const se = season(S), sp = S.isl.filter((o) => o.k === 'sprinkler'), cn = 1 + 0.1 * prj(S, 'canal'), gh = prj(S, 'green'), gl = S.isl.find((o) => o.k === 'b_onshitsu'), inGlass = (o) => !!gl && Math.abs(gl.x + 1.5 - o.x) < 8 && Math.abs(gl.z + 1 - o.z) < 8;   // 温室のまわり
    for (const o of S.isl) {
      const kind = def(o.k).kind;
      if (kind === 'field') {
        if (sp.length && sp.some((p) => Math.abs(p.x - o.x) <= 2 && Math.abs(p.z - o.z) <= 2)) o.w = Math.max(o.w || 0, dt + 5);
        const w = Math.min(o.w || 0, dt);
        if (o.c) { const c = CROPS[o.c]; if (o.g < c.t) o.g = Math.min(c.t, o.g + (dt + w + dt * (c.se === se || gh > 1 || inGlass(o) ? 0.4 : gh ? 0.2 : 0)) * cn); }
        if (o.w) o.w = Math.max(0, o.w - dt);
      } else if (kind === 'tree') { const t = TREES[o.k]; let d = dt; if ((o.g || 0) < t.grow) { const a = Math.min(d, t.grow - (o.g || 0)); o.g = (o.g || 0) + a; d -= a; if (o.g >= t.grow && t.out) o.f = t.t; } if (d > 0 && t.out && o.g >= t.grow) o.f = Math.min(t.t * FMAX, (o.f || 0) + d); }
      else if (kind === 'animal' && hook.ani) hook.ani(S, o, dt);   // farm.js
    }
    for (const arr of [S.isl, S.room]) for (const o of arr) if (o.q && o.q.length) { let d = dt; while (d > 0 && o.q.length) { const j = o.q[0], u = Math.min(d, j.t); j.t -= u; d -= u; if (j.t <= 0.001) { o.q.shift(); (o.done = o.done || []).push(j.r); emit('done', { o, r: j.r }); } } }
    for (const h of hook.grow) h(S, dt);
  }
  for (const k of ['grow']) hook[k] = [];
  function tick(S, dt) {   // 遊んでいる間の進み
    if (S.wea === 'rain') for (const o of S.isl) if (o.k === 'hatake') o.w = Math.max(o.w || 0, 60);
    grow(S, dt);
    if (real(S)) realTime(S, dt); else { S.clock += dt * MIN; while (S.clock >= 1440) { S.clock -= 1440; newDay(S); } }
    for (const h of hook.tick) h(S, dt);
    if (S.req.length < reqMax(S)) { S.reqT -= dt; if (S.reqT <= 0) { addReq(S); S.reqT = 25; } }
    checkQuest(S);
  }
  // 現実の時計に合わせる。日付が変わった分だけ日を進め、素材は15分ごとに少しずつ戻す
  function realTime(S, dt) {
    const d = now(), k = dstr(); S.clock = d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
    if (S.rd !== k) { const a = S.rd ? new Date(...S.rd.split('-').map((v, i) => (i === 1 ? v - 1 : +v))) : null; let n = a ? Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - a) / 864e5) : 1; S.rd = k; for (n = Math.max(1, Math.min(14, n)); n > 0; n--) newDay(S, n > 1); }
    S.spT = (S.spT || 0) + dt; if (S.spT > DAYLEN) { S.spT = 0; spawnNature(S, 0); if (S.req.length < reqMax(S)) addReq(S); }
  }
  function setTime(S, v) { S.set.time = v; if (v) { S.rd = dstr(); realTime(S, 0); } else S.rd = ''; }
  const reqMax = (S) => (S.qi < 7 ? 0 : S.lv < 8 ? 4 : S.lv < 18 ? 5 : S.lv < 35 ? 6 : 8);
  function newDay(S, skip) {
    S.day++; for (const k in S.mk) { S.mk[k] *= prj(S, 'market') > 1 ? 0.45 : 0.6; if (S.mk[k] < 0.02) delete S.mk[k]; } S.fd = {}; const se = season(S), r = Math.random(); S.wea = festival(S) ? 'sun' : r < 0.24 ? (se === 3 ? 'snow' : 'rain') : r < 0.4 ? 'cloud' : 'sun';
    if (!skip) spawnNature(S, 0); for (const h of hook.day) h(S, skip); if (!skip) emit('day', S.day);
  }
  function sleep(S) { if (real(S)) return 0; const left = ((360 - S.clock + 1440) % 1440) / MIN; grow(S, left); if (S.clock > 360) newDay(S); S.clock = 360; log(S, 'sleep'); return left; }
  const canSleep = (S) => !real(S) && (S.clock >= 1080 || S.clock < 300);
  function away(S, sec) { const s = Math.min(sec, 7 * 86400); if (s < 5) return 0; const old = emit; emit = () => {}; grow(S, s); while (S.req.length < reqMax(S)) if (!addReq(S)) break; emit = old; return s; }

  function spawnNature(S, first) {
    const cnt = {}; for (const o of S.isl) if (WILD[o.k]) { const r = regionAt(o.x, o.z).id + o.k; cnt[r] = (cnt[r] || 0) + 1; }
    const g = grid(S), se = season(S);
    for (const R of REGIONS) {
      if (!S.reg[R.id]) continue;
      for (const k in R.spawn) {
        let want = R.spawn[k]; if (k === 'n_hanabira' && se !== 0) want = Math.ceil(want / 3); if (k === 'n_kinoko' && se === 2) want += 3;
        let n = want - (cnt[R.id + k] || 0); if (!first && R.id === 'home') n = Math.min(n, WILD[k].solid ? 1 : 3);
        for (let q = 0; q < n; q++) for (let tr = 0; tr < 24; tr++) {
          const x = [6, 28, 50][R.gx] + rnd(0, 21), z = [6, 28, 50][R.gz] + rnd(0, 21), i = z * N + x, t = tile(x, z), sandy = R.id === 'beach';
          if (t !== (sandy ? 1 : 0) || fixedAt.has(i) || g.o.has(i) || g.f.has(i) || g.e.has(i)) continue;
          if (R.id === 'home' && (Math.hypot(x - 39, z - 36) < (WILD[k].solid ? 6.5 : 3.2))) continue; if (R.id === 'plaza' && Math.hypot(x - 39, z - 17) < 5) continue;
          let near = false; for (let a = -1; a < 2 && !near; a++) for (let b = -1; b < 2; b++) if (fixedAt.has((z + b) * N + x + a) || (WILD[k].solid && tile(x + a, z + b) === 3)) { near = true; break; } if (near) continue;
          if (S.isl.length && Math.abs(S.px - x - 0.5) < 1 && Math.abs(S.pz - z - 0.5) < 1) continue;
          const o = { i: S.uid++, k, x, z, r: rnd(0, 3) }; S.isl.push(o); g.o.set(i, o); break;
        }
      }
    }
  }

  // ---------- 畑・木・動物・自然 ----------
  const fieldAt = (S, x, z) => { const o = grid(S).f.get(z * N + x); return o && o.k === 'hatake' ? o : null; };
  const REACH = [1, 3, 9, 25];
  function connected(S, o, n, ok) { const out = [], seen = new Set([o.i]), q = [o]; while (q.length && out.length < n) { const a = q.shift(); if (ok(a)) out.push(a); for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const b = fieldAt(S, a.x + x, a.z + z); if (b && !seen.has(b.i)) { seen.add(b.i); q.push(b); } } } return out; }
  const ripe = (o) => o.c && o.g >= CROPS[o.c].t;
  function sow(S, o, crop) { const c = CROPS[crop], sk = 's_' + crop; let n = 0; for (const f of connected(S, o, REACH[S.tools.kama], (a) => !a.c)) { if (!take(S, sk)) break; f.c = crop; f.g = 0; n++; log(S, 'plant'); } if (n) gainXp(S, n); return n; }
  function water(S, o) { let n = 0; for (const f of connected(S, o, REACH[S.tools.jouro], (a) => a.c && !ripe(a) && !(a.w > WET * 0.5))) { f.w = WET; n++; log(S, 'water'); } if (n) gainXp(S, n); return n; }
  function harvest(S, o) { const got = {}; let n = 0; const kind = o.c; for (const f of connected(S, o, REACH[S.tools.kama], (a) => ripe(a) && a.c === kind)) { const c = CROPS[f.c], q = 2 + (Math.random() < 0.15 ? 1 : 0); const q0 = q + extra(S, 'farm', 2); const g = hook.grade ? hook.grade(S, f) : 0, gk = g ? `${f.c}|${g}` : f.c; got[gk] = (got[gk] || 0) + q0; if (g) log(S, 'good', q0); f.c = null; f.g = 0; n++; log(S, 'h:' + c.id, q0); log(S, 'harvest', q0); gainXp(S, c.xp); skUp(S, 'farm', 1 + c.xp * 0.35); } for (const k in got) give(S, k, got[k]); return n && (got[kind + '|2'] ? 3 : got[kind + '|1'] ? 2 : 1); }
  function uproot(S, o) { if (!o.c) return false; o.c = null; o.g = 0; return true; }
  const fruitReady = (o) => TREES[o.k].out && (o.f || 0) >= TREES[o.k].t;
  // 初めて実るまで grow 秒、そのあとは t 秒ごとに実り、FMAX 回分まで木に残る。収穫を重ねると大木になり、取れる数が増える
  const treeAge = (o) => ((o.n || 0) >= 40 ? 2 : (o.n || 0) >= 12 ? 1 : 0), treeQ = (o) => TREES[o.k].q + treeAge(o);
  function pickTree(S, o) { const t = TREES[o.k]; if (!fruitReady(o)) return 0; const m = Math.floor(o.f / t.t); o.f -= m * t.t; let n = treeQ(o) * m; for (let i = 0; i < m; i++) n += (Math.random() < 0.2 ? 1 : 0) + extra(S, 'tree', 2); o.n = (o.n || 0) + m; give(S, t.out, n); log(S, 'tree', m); skUp(S, 'tree', (2 + t.xp * 0.9) * m); gainXp(S, t.xp * m); return n; }
  function gather(S, o) {
    const w = WILD[o.k], lvT = w.tool ? S.tools[w.tool] : 0;
    if (w.hp) { o.h = (o.h == null ? w.hp : o.h) - 1 - (lvT === 3 ? 99 : lvT); if (o.h > 0) return 'hit'; }
    S.isl.splice(S.isl.indexOf(o), 1); dirty();
    for (const k in w.out) { const [a, b] = w.out[k]; let n = rnd(a, b); if (n && w.tool && (k === 'mokuzai' || k === 'ishi' || k === 'tetsu')) n += Math.max(0, lvT - 1); if (n) give(S, k, n + extra(S, 'forage')); }
    log(S, 'g:' + o.k); skUp(S, 'forage', 3 + w.xp * 3); gainXp(S, w.xp); return 'got';
  }

  // ---------- 設備 ----------
  const slots = (S, k) => 2 + (S.slots[k] || 0);
  const slotCost = (S, k) => { const l = S.slots[k] || 0; return l >= 6 ? 0 : [300, 900, 2000, 4500, 9000, 16000][l]; };
  const stR = (st) => (st === 's_oke' ? 's_some' : st);   // 染め桶でも、染料をとれる（時間は1.5倍）
  const recipesOf = (S, st) => RECIPES.filter((r) => r.st === stR(st)).sort((a, b) => a.lv - b.lv);
  const fishes = (S) => Object.keys(S.bag).filter((k) => I[base(k)].c === 'fish').sort((a, b) => I[a].p - I[b].p);
  const ingHave = (S, k) => (k === '_fish' ? fishes(S).reduce((a, f) => a + S.bag[f], 0) : have(S, k));
  const canMake = (S, r) => Object.keys(r.ing).every((k) => ingHave(S, k) >= r.ing[k]);
  const makeT = (S, r, st) => r.t * (1 - 0.008 * skLv(S, STSK[r.st] || 'craft')) * (1 - 0.1 * prj(S, 'works')) * (st === 's_oke' ? 1.5 : 1);   // 熟練と共同工房で速くなる
  function useIng(S, r) { for (const k in r.ing) if (k === '_fish') { let n = r.ing[k]; for (const f of fishes(S)) while (n > 0 && take(S, f)) n--; } else take(S, k, r.ing[k]); }
  function make(S, o, id) {
    const r = RMAP[id]; if (S.lv < r.lv) return 'レベルが足りません'; o.q = o.q || []; if (o.q.length + (o.done ? o.done.length : 0) >= slots(S, o.k)) return o.done && o.done.length ? '先に、完成品を受け取ってください' : '空きがありません。仕上がりをお待ちください'; if (!canMake(S, r)) return '材料が足りません';
    useIng(S, r);
    const T = makeT(S, r, o.k); o.q.push({ r: id, t: T, T }); return '';
  }
  const NEWCOL = { w_mugi: '2|9|0', w_sandal: '38|36|0', w_geta: '36|9|0', w_overall: '21|0|0', w_oukan: '4|9|0', w_hane: '0|24|0', w_kumohane: '24|0|0', w_kumodress: '24|0|0', w_kanmuri: '3|12|0', w_boots: '36|1|0', w_kutsu: '37|0|0', w_kago: '39|36|0', w_wa: '59|0|0', w_mimiate: '1|36|0', w_shizuku: '94|0|0', w_hanamimi: '71|58|0', w_tama: '105|1|0', w_kawagutsu: '66|36|0', w_nagagutsu: '43|59|0', w_silk: '43|36|0', w_marumegane: '36|36|0', w_iromegane: '43|36|0' };
  function newKey(id) { if (WEAR[id]) return id + '|' + (NEWCOL[id] || '1|0|0'); if (PLACE[id] && PLACE[id].fab) return id + '|' + (PLACE[id].dc || '1|0|0'); return id; }
  function collect(S, o) { if (!o.done || !o.done.length) return 0; const l = o.done; o.done = []; const sum = {}; for (const id of l) { const r = RMAP[id]; const sk = STSK[r.st] || 'craft', q = r.q + (r.wear ? 0 : extra(S, sk)); sum[id] = (sum[id] || 0) + q; gainXp(S, r.xp); skUp(S, sk, 8 + r.xp * 2.4); log(S, 'c:' + id, q); log(S, 'craft'); if (r.wear) log(S, 'wearmake'); } for (const id in sum) give(S, newKey(id), sum[id]); return l.length; }

  // 柄の番号。自作の柄（z で始まる文字列）は 99 とみなす
  const patN = (p) => (p && p[0] === 'z' ? 99 : p && p[0] === 'q' ? 98 : +p || 0), patKey = (p) => (patN(p) > 21 ? p : +p || 0);   // 99 自作の図案 98 パッチワーク

  // ---------- 色をまぜる ----------
  const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  const hexLin = (h) => [1, 3, 5].map((i) => lin(parseInt(h.slice(i, i + 2), 16)));
  const lab = ([r, g, b]) => { const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116), X = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505), Y = f(0.2126 * r + 0.7152 * g + 0.0722 * b), Z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089); return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)]; };
  const CLAB = COLORS.map((c) => lab(hexLin(c.c)));
  function mix(dyes) {
    const s = [0, 0, 0]; let W = 0; for (const d of dyes) { const c = hexLin(D.DYES[d]), w = d === 'd_shiro' ? 1.15 : d === 'd_kuro' ? 0.8 : 1; W += w; for (let i = 0; i < 3; i++) s[i] += w * (0.55 * Math.log(Math.max(0.012, c[i])) + 0.45 * c[i] * 2); }
    // 対数と平均の間で混ぜる（絵の具に近い、すこし明るめの混ざり方）
    const out = [0, 1, 2].map((i) => { let lo = 0, hi = 1; const t = s[i] / W; for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2; if (0.55 * Math.log(Math.max(0.012, m)) + 0.9 * m < t) lo = m; else hi = m; } return lo; });
    return near(out);
  }
  const near = (rgb) => { const L = lab(rgb); let b = 0, bd = 1e9; CLAB.forEach((c, i) => { const d = (c[0] - L[0]) ** 2 + (c[1] - L[1]) ** 2 + (c[2] - L[2]) ** 2; if (d < bd) { bd = d; b = i; } }); return b; };
  function dyeItem(S, key, part, dyes) {   // part 1:おもな色 2:そえる色
    const nd = {}; for (const d of dyes) nd[d] = (nd[d] || 0) + 1; for (const d in nd) if (have(S, d) < nd[d]) return null; if (!have(S, key)) return null;
    for (const d in nd) take(S, d, nd[d]); const c = mix(dyes), a = key.split('|'); a[part] = c; const nk = a.join('|'); take(S, key); S.bag[nk] = have(S, nk) + 1; const isNew = S.col[c] == null; if (isNew) { S.col[c] = dyes.join(','); emit('color', c); } log(S, 'dye'); skUp(S, 'dye', 40 + (isNew ? 160 : 0)); if (!S.dyeto) S.dyeto = {}; S.dyeto[a[0] + ':' + c] = 1; gainXp(S, 6 + (isNew ? 20 : 0)); return { key: nk, c, isNew };
  }
  function patItem(S, key, p) { if (!have(S, key)) return null; const a = key.split('|'); a[3] = p; const nk = a.join('|'); take(S, key); S.bag[nk] = have(S, nk) + 1; return nk; }

  // ---------- 依頼 ----------
  function obtainable(S) {
    const ok = new Set(), own = new Set([...S.isl, ...S.room].map((o) => stR(o.k))); for (const c of Object.values(CROPS)) if (c.lv <= S.lv) ok.add(c.id); for (const k of own) { const t = TREES[k] || ANIMALS[base(k)]; if (t && t.out) ok.add(t.out); }
    for (const R of REGIONS) if (S.reg[R.id]) for (const k in R.spawn) for (const j in WILD[k].out) if (WILD[k].out[j][0]) ok.add(j); ok.add('_fish');
    for (let k = 0; k < 6; k++) for (const r of RECIPES) if (!ok.has(r.id) && r.lv <= S.lv && own.has(r.st) && Object.keys(r.ing).every((j) => ok.has(j))) ok.add(r.id); ok.delete('_fish'); return ok;
  }
  const NOREQ = new Set(['taihi', 'gyofun', 'hoseki', 'kin', 'nijiso', 'kumoke', 'rope', 'botan']);
  function folkHere(S) { return FOLK.filter((f) => S.lv >= f.lv && S.reg[regionAt(f.x, f.z).id]); }
  function addReq(S) {
    const who = folkHere(S).filter((f) => !S.req.some((r) => r.who === f.id)); if (!who.length) return false; const f = pick(who), pool = [...obtainable(S)].filter((k) => { const c = I[k].c; return !NOREQ.has(k) && ['crop', 'fruit', 'animalp', 'mat', 'food', 'yarn', 'cloth', 'dye'].includes(c) && !S.req.some((r) => r.it[k]); }); if (!pool.length) return false;
    const W = (k) => { const it = I[k]; let w = { food: 5, crop: 3, fruit: 3, animalp: 2.5, cloth: 1.6, yarn: 1, dye: 1, mat: 0.7 }[it.c]; if (it.c === f.like) w *= 2.5; const L = RMAP[k] ? RMAP[k].lv : CROPS[k] ? CROPS[k].lv : 1; return w * (L >= S.lv - 6 ? 2 : 1); };
    const draw = () => { let t = 0; const ws = pool.map((k) => (t += W(k))); const r = Math.random() * t; return pool[ws.findIndex((w) => w >= r)]; };
    const goal = (50 + S.lv * 30) * (0.6 + Math.random() * 1), kinds = S.lv < 4 ? 1 : rnd(1, S.lv < 10 ? 2 : 3), it = {}; let val = 0;
    for (let i = 0; i < kinds; i++) { const k = draw(); if (it[k]) continue; const n = Math.max(1, Math.min(RMAP[k] ? (I[k].c === 'food' ? 3 : 4) : 8 + Math.floor(S.lv / 3), Math.round(goal / kinds / I[k].p))); it[k] = n; val += n * I[k].p; }
    S.req.push({ i: ++S.reqN, who: f.id, it, coin: Math.round(val * 1.5 + 10 + S.lv * 2), xp: Math.round(val / 6 + 5 + S.lv), m: rnd(0, 1) }); emit('req'); return true;
  }
  const reqOk = (S, r) => Object.keys(r.it).every((k) => have(S, k) >= r.it[k]);
  function doReq(S, r) { if (!reqOk(S, r)) return false; for (const k in r.it) take(S, k, r.it[k]); S.req.splice(S.req.indexOf(r), 1); S.reqT = Math.max(S.reqT, 12); give(S, 'coin', r.coin); friend(S, r.who, 8); gainXp(S, r.xp); log(S, 'req'); return true; }
  function skipReq(S, r) { S.req.splice(S.req.indexOf(r), 1); S.reqT = 15; }

  // ---------- 親しさ ----------
  const FRL = [0, 12, 35, 70, 120, 180, 260, 360, 480, 640, 850];
  const frLv = (S, id) => { const p = S.fr[id] || 0; let l = 0; while (l < 10 && p >= FRL[l + 1]) l++; return l; };
  const FRG = { 1: () => ({ coin: 100 }), 2: (f) => ({ coin: 200, [f.wear.top.split('|')[0] + '|' + f.wear.top.split('|').slice(1).join('|')]: 1 }), 3: () => ({ coin: 300, hoseki: 1 }), 5: () => ({ coin: 1000, hoseki: 1 }), 7: () => ({ coin: 2500, hoseki: 2 }), 10: () => ({ coin: 8000, hoseki: 5 }) };
  function friend(S, id, n) { n = Math.round(n * (1 + 0.2 * prj(S, 'bath'))); const a = frLv(S, id); S.fr[id] = (S.fr[id] || 0) + n; const b = frLv(S, id); for (let l = a + 1; l <= b; l++) { const f = FOLK.find((x) => x.id === id), g = FRG[l] && f ? FRG[l](f) : { coin: l * 100 }; for (const k in g) give(S, k, g[k], 1); emit('friend', { id, l, g }); } }
  function talk(S, id) { log(S, 'talk:' + id); const d = (S.fd[id] = S.fd[id] || {}); if (!d.t) { d.t = 1; friend(S, id, 3); return true; } return false; }
  function gift(S, id, key) {
    const f = FOLK.find((x) => x.id === id), it = item(key), d = (S.fd[id] = S.fd[id] || {}); if (d.g) return { no: 1 }; if (!take(S, key)) return null; d.g = 1; const love = it.c === f.like || (f.like === 'flower' && CROPS[it.id] && CROPS[it.id].form === 'flower'); let pt = 5 + Math.min(12, Math.floor(it.p / 25)); if (love) pt = Math.round(pt * 1.8);
    if (it.c === 'wear') { const w = WEAR[it.id], cur = Object.assign({}, S.folk[id] || f.wear); if (w.slot === 'one' || w.slot === 'top') { cur.top = key; if (w.slot === 'one') delete cur.bottom; else if (!cur.bottom) cur.bottom = 'w_zubon|36|1|0'; } else if (w.slot === 'bottom') { if (cur.top && WEAR[base(cur.top)].slot === 'one') cur.top = 'w_tshirt|0|0|0'; cur.bottom = key; } else cur[w.slot] = key; S.folk[id] = cur; pt += 8; log(S, 'giftwear'); }
    log(S, 'gift'); friend(S, id, pt); return { love, pt, wear: it.c === 'wear' };
  }

  // ---------- お店 ----------
  const shopCat = (p) => (p.a === 'wall' || p.g === 'small' ? 'wall' : p.a === 'in' || p.a === 'rug' ? 'in' : ['road', 'fence', 'land', 'build', 'farm'].includes(p.g) ? p.g : p.g ? 'plaza' : 'out');
  function buyable(S, cat) {
    const L = []; if (cat === 'seed') for (const c of Object.values(CROPS)) L.push(['s_' + c.id, c.cost, c.lv]); if (cat === 'tree') for (const t of Object.values(TREES)) L.push([t.id, t.cost, t.lv]); if (cat === 'animal') for (const a of Object.values(ANIMALS)) if (a.id !== 'a_kumohitsuji' || S.reg.cloud) L.push([hook.coat(S, a.id), a.cost, a.lv]); if (cat === 'station') for (const s of Object.values(STATIONS)) L.push([s.id, s.cost, s.lv]);
    for (const p of Object.values(PLACE)) if (p.buy && shopCat(p) === cat) L.push([p.id, p.buy, p.lv]);
    return L.sort((a, b) => a[2] - b[2]);
  }
  const LIMIT = (S, k) => { const b = base(k); if (b === 'hatake') return Math.min(96, 10 + S.lv * 2); if (ANIMALS[b]) return ANIMALS[b].pet ? 2 : 3 + Math.floor(S.lv / 6) + (hook.limit ? hook.limit(S) : 0); if (STATIONS[b]) return S.lv < 15 ? 1 : 2; if (PLACE[b] && PLACE[b].use === 'shop') return 2; if (PLACE[b] && PLACE[b].g === 'build') return b === 'b_ie' ? 4 : 1; if (b === 'sprinkler') return 2 + Math.floor(S.lv / 6); return 0; };
  const owned = (S, k) => Object.keys(S.bag).reduce((a, x) => a + (base(x) === k ? S.bag[x] : 0), 0) + S.isl.filter((o) => base(o.k) === k).length + S.room.filter((o) => base(o.k) === k).length;
  function buy(S, k, cost, n = 1) { if (S.coin < cost * n) return 'コインが足りません'; const l = LIMIT(S, k); if (l && owned(S, base(k)) + n > l) return `今のレベルでは、${l}つまでです`; S.coin -= cost * n; const key = PLACE[k] ? newKey(k) : k; S.bag[key] = have(S, key) + n; discover(S, k); log(S, 'buy', n); return ''; }
  // 売値＝もとの値 × 技 × 相場（週の需要・流行）× 売りすぎによる値下がり
  const famOf = [];   // 色の系統（0白 1黒 2鼠 3赤 4橙 5黄 6緑 7青 8紫 9桃 10茶）
  const FAM = ['白', '黒', '鼠', '赤', '橙', '黄', '緑', '青', '紫', '桃', '茶'];
  function fam(i) { if (famOf[i] != null) return famOf[i]; const [L, a, b] = CLAB[i], c = Math.hypot(a, b), h = (Math.atan2(b, a) * 180 / Math.PI + 360) % 360; let f; if (c < 11) f = L > 82 ? 0 : L < 32 ? 1 : 2; else if ((h > 318 || h < 48) && L > 66 && c < 48) f = 9; else if (h > 25 && h < 92 && L < 62 && c < 48) f = 10; else if (h < 40 || h > 345) f = 3; else if (h < 74) f = L > 80 && c < 40 ? 5 : 4; else if (h < 108) f = 5; else if (h < 205) f = 6; else if (h < 302) f = 7; else f = 8; return (famOf[i] = f); }
  function hot(S) {   // その週の相場
    const w = Math.floor(S.day / 7); if (S.hot && S.hot.w === w && S.hot.v === prj(S, 'market')) return S.hot;
    const L = Object.values(I).filter((i) => ['crop', 'fruit', 'animalp', 'food', 'cloth', 'yarn'].includes(i.c) && S.dex[i.id] && i.id !== 'bokuso').map((i) => i.id), l = []; while (l.length < (prj(S, 'market') > 2 ? 4 : 3) && L.length) l.push(L.splice(Math.floor(Math.random() * L.length), 1)[0]);
    S.hot = { w, v: prj(S, 'market'), l, f: S.hot && S.hot.w === w ? S.hot.f : rnd(0, 10), p: S.hot && S.hot.w === w ? S.hot.p : rnd(1, 7) }; return S.hot;
  }
  const FKEY = Object.keys(D.FCOL);
  const flowerP = (k) => { const a = k.split('|'), g = FKEY[a[1]] || '000', d = g === 'x' ? 3 : [...g].reduce((s, c) => s + +c, 0); return Math.round(90 * (1 + d * 0.5) * [1, 1.7, 1.9, 3][+a[2] || 0] * (1 + (PLACE[a[0]].flower || 0) * 0.12)); };
  function baseP(S, k) {
    const it = item(k), c = it.c; let p = PLACE[it.id] && PLACE[it.id].flower != null ? flowerP(k) : it.p; if (SKC[c]) p *= 1 + 0.006 * skLv(S, SKC[c]); p *= 1 + [0, 0.03, 0.06, 0.09, 0.12, 0.2][prj(S, 'tower')]; if (prj(S, 'green') > 2 && (c === 'crop' || c === 'fruit')) p *= 1.15;
    const h = hot(S); if (h.l.includes(it.id)) p *= 1.6; if ((c === 'yarn' || c === 'animalp') && k.includes('|')) p *= 1.2; if (c === 'crop') p *= [1, 1.5, 2.5][+k.split('|')[1] || 0]; if (c === 'animal') { const n = +k.split('|')[1] || 0; p *= [1, 1.3, 1.2, 1.3, 1.4, 1.4, 3][n % 8] * (n > 7 ? 1.3 : 1); } if (c === 'food' && S.ck && S.ck[it.id] > 2) p *= 1.1; if (c === 'cloth' && k.includes('|')) p *= patN(k.split('|')[3]) ? 1.45 : 1.2; if (k.split('|')[4]) p *= 1.15; if (c === 'wear') { const a = k.split('|'); if (patN(a[3])) p *= 1.15 + (patN(a[3]) > 7 ? 0.15 : 0); if (fam(+a[1]) === h.f) p *= 1.4; if (+a[3] && +a[3] === h.p) p *= 1.2; } return p;
  }
  const press = (S, k) => { const it = item(k); return 0.75 / ((it.c === 'wear' ? 9 : 34 + 900 / it.p) * [1, 1.6, 2.4, 2.4][prj(S, 'market')]); };   // 1つ売るごとの値下がり
  const cut = (m) => Math.max(0.35, 1 - m);
  function quote(S, k, n) { const b = base(k), p = baseP(S, k), d = press(S, k); let m = S.mk[b] || 0, s = 0; if (['seed', 'place', 'station', 'animal', 'tree'].includes(I[b].c) && PLACE[b] && PLACE[b].flower == null) return Math.round(p) * n; for (let i = 0; i < n; i++) { s += p * cut(m); if (m < 0.65) m += d; else return Math.max(n, Math.round(s + p * 0.35 * (n - i - 1))); } return Math.max(n, Math.round(s)); }
  const sellP = (S, k) => quote(S, k, 1);
  function sell(S, k, n) { const c = quote(S, k, n); if (!take(S, k, n)) return 0; const b = base(k); S.mk[b] = Math.min(0.65, (S.mk[b] || 0) + press(S, k) * n); S.coin += c; log(S, 'coin', c); log(S, 'sell', n); return c; }
  function dailyWear(S) { if (S.shopDay !== S.day || !S.shopW.length) { S.shopDay = S.day; const l = Object.values(WEAR).filter((w) => w.lv <= S.lv + 4 && !/kumo|oukan|shizuku|_wa$|hanamimi|tama$|kago/.test(w.id)); S.shopW = []; for (let i = 0; i < 6; i++) { const w = pick(l); S.shopW.push([w.id + '|' + rnd(0, COLORS.length - 1) + '|' + rnd(0, COLORS.length - 1) + '|' + (Math.random() < 0.4 ? rnd(1, 6) : 0), Math.round(I[w.id].p * 2.6 + 80)]); } } return S.shopW; }

  // ---------- 庭づくり ----------
  function place(S, where, k, x, z, r) { const e = canPut(S, where, k, x, z, r); if (e) return e; if (!take(S, k)) return 'もう持っていません'; const o = { i: S.uid++, k, x, z, r }; if (where === 'room' && S.rm) o.f = S.rm; S[where].push(o); for (const h of hook.place) h(S, o); dirty(); log(S, 'put:' + base(k)); if (where === 'room') log(S, 'furnput'); return o; }
  const pinned = (S, o) => { if (!def(o.k).base) return ''; const q = grid(S).o.get(o.z * N + o.x); return q && Math.max(...size(q)) > 1 ? '上にある大きな物を、先に動かしてください' : ''; };
  function move(S, where, o, x, z, r) { const e = (x === o.x && z === o.z ? '' : pinned(S, o)) || canPut(S, where, o.k, x, z, r, o); if (e) return e; if (where === 'room' && def(o.k).top && r === o.r) for (const q of S.room.filter((a) => def(a.k).small && under(S, a) === o)) { q.x += x - o.x; q.z += z - o.z; } o.x = x; o.z = z; o.r = r; dirty(); return ''; }
  function store(S, where, o) { if (o.k === 'home') return '家は片づけられません'; if (def(o.k).kind === 'wild') return '自然の物は、しまえません'; if (o.q && o.q.length) return 'まだ作業中です'; const pin = where === 'isl' && pinned(S, o); if (pin) return pin; if (o.done && o.done.length) collect(S, o); if (o.fi) { for (const k of o.fi) give(S, k, 1, 1); delete o.fi; } delete o.ph; if (o.st) { for (const k in o.st) give(S, k, o.st[k], 1); delete o.st; } S[where].splice(S[where].indexOf(o), 1); S.bag[o.k] = have(S, o.k) + 1; for (const h of hook.store) h(S, o); dirty(); return ''; }
  function putBack(S, where, o) { if (!take(S, o.k)) return 'もう持っていません'; S[where].push(o); for (const h of hook.place) h(S, o, 1); dirty(); return ''; }   // 片づけを取り消す
  const HOUSE = [{ coin: 1500, ita: 10 }, { coin: 8000, ita: 20, renga: 12 }, { coin: 30000, ita: 40, renga: 30, glass: 10, kinita: 2 }];
  const canPay = (S, c) => Object.keys(c).every((k) => (k === 'coin' ? S.coin >= c[k] : have(S, k) >= c[k]));
  function pay(S, c) { if (!canPay(S, c)) return false; for (const k in c) if (k === 'coin') S.coin -= c[k]; else take(S, k, c[k]); return true; }
  function upTool(S, t) { const c = TOOLS[t].up[S.tools[t]]; if (!c || !pay(S, c)) return false; S.tools[t]++; gainXp(S, 40 * S.tools[t]); return true; }
  function upSlot(S, k) { const c = slotCost(S, k); if (!c || S.coin < c) return false; S.coin -= c; S.slots[k] = (S.slots[k] || 0) + 1; return true; }
  function openRegion(S, id) { const r = REGIONS.find((x) => x.id === id); if (S.reg[id]) return ''; if (S.lv < r.lv) return `レベル${r.lv}になると道を開けます`; if (S.coin < r.cost) return 'コインが足りません'; S.coin -= r.cost; S.reg[id] = 1; log(S, 'region:' + id); dirty(); spawnNature(S, 1); gainXp(S, 60 + r.lv * 20); emit('region', id); return ''; }

  // ---------- 魚・虫 ----------
  const luck = (S, r) => (r < 3 ? 1 : 1 + skLv(S, 'fish') * 0.02 + prj(S, 'museum') * (r > 4 ? 0.7 : 0.35));
  function pickFish(S, where, bait = 1) { const se = String(season(S)), l = Object.values(FISH).filter((f) => f.where.includes(where) && f.se.includes(se)); const lv = S.tools.sao, W = (f) => [0, 40, 16 + lv * 3, 6 + lv * 3, 1.6 + lv * 1.4, 0.5 + lv * 0.7][f.rare] * (f.rare > 2 ? bait * (S.eat && S.eat.k === 'fish' ? 1.5 : 1) : 1) * luck(S, f.rare) * (S.wea === 'rain' && f.rare > 2 ? 1.6 : 1); let t = l.reduce((a, f) => a + W(f), 0) * Math.random(); for (const f of l) if ((t -= W(f)) <= 0) return f; return l[0]; }
  function pickBug(S) { const se = String(season(S)), nt = isNight(S), l = Object.values(BUGS).filter((b) => b.se.includes(se) && (b.tm === 'all' || (b.tm === 'night') === nt)); if (!l.length) return null; const W = (b) => [0, 30, 14, 6, 2, 0.6][b.rare] * luck(S, b.rare); let t = l.reduce((a, f) => a + W(f), 0) * Math.random(); for (const f of l) if ((t -= W(f)) <= 0) return f; return l[0]; }
  function caught(S, kind, id) { give(S, id, 1); log(S, kind); const it = kind === 'fish' ? FISH[id] : BUGS[id]; if (kind === 'fish' && it.where.includes('s')) log(S, 'fishs'); gainXp(S, 4 + it.rare * 5); skUp(S, 'fish', 22 + it.rare * 20); }

  // ---------- クエスト ----------
  const count = (S, key) => S.st[key] || 0;
  function goalNow(S, g) {
    const [k] = g, [a, b] = k.split(':'); if (a === 'region') return S.reg[b] ? 1 : 0; if (a === 'have' || (a === 'put' && b !== 'hatake')) return S.isl.concat(S.room).filter((o) => base(o.k) === b || (a === 'have' && stR(o.k) === b)).length;
    if (a === 'prj') return prj(S, b); if (a === 'dyeto') return (S.dyeto || {})[k.slice(6)] ? 1 : 0; if (hook.goal[k]) return hook.goal[k](S);
    if (k === 'color') return Object.keys(S.col).length; if (k === 'dex') return dexCount(S); if (k === 'dexbug') return Object.keys(BUGS).filter((x) => S.dex[x]).length; if (k === 'furn') return S.room.length; if (k === 'house') return S.house.lv; if (k === 'nakayoshi') return FOLK.filter((f) => frLv(S, f.id) >= 5).length;
    return count(S, k) - (S.qb[k] || 0);
  }
  const dexCount = (S) => Object.keys(S.dex).filter((k) => I[k] && DEXC.includes(I[k].c)).length;
  const quest = (S) => QUESTS[S.qi] || null;
  const questDone = (S) => { const q = quest(S); return q && q.goals.every((g) => goalNow(S, g) >= g[1]); };
  let qSaid = -1;
  function checkQuest(S) { if (questDone(S) && qSaid !== S.qi) { qSaid = S.qi; emit('questok', quest(S)); } }
  function claimQuest(S) { if (!questDone(S)) return null; const q = quest(S), out = []; for (const k in q.rw) { const key = k === 'coin' ? k : newKey(k); give(S, key, q.rw[k], 1); out.push([key, q.rw[k]]); } gainXp(S, Math.round(20 + S.qi * 14)); friend(S, q.who, 6); S.qi++; S.qb = {}; const n = quest(S); if (n) for (const [k] of n.goals) S.qb[k] = count(S, k); if (S.qi === 7) for (let i = 0; i < 3; i++) addReq(S); return out; }

  // ---------- 図鑑の報酬 ----------
  function dexRewards(S) { const out = []; for (const c of DEXC) { const all = Object.values(I).filter((i) => i.c === c), n = all.filter((i) => S.dex[i.id]).length; [0.25, 0.5, 0.75, 1].forEach((p, i) => { const needN = Math.ceil(all.length * p), key = c + i; out.push({ key, c, i, n, needN, all: all.length, ok: n >= needN, got: !!S.dexR[key], coin: [300, 800, 2000, 6000][i], gem: i }); }); } return out; }
  function claimDex(S, key) { const r = dexRewards(S).find((x) => x.key === key); if (!r || !r.ok || r.got) return null; S.dexR[key] = 1; give(S, 'coin', Math.round(r.coin * (prj(S, 'museum') > 1 ? 1.5 : 1)), 1); if (r.gem) give(S, 'hoseki', r.gem, 1); return r; }

  // ---------- 道さがし ----------
  // near: 目的地に入れなくても、となりまで行く  road: 道を選んで歩き、畑をよける（住人の散歩）
  function path(S, room, sx, sz, tx, tz, near, road) {
    const n = room ? roomSize(S) : N, gf = grid(S).f, hill = !room && grid(S).e.size, bl = room ? (x, z) => roomBlocked(S, x, z) : (x, z) => blocked(S, x, z), id = (x, z) => z * n + x, from = new Map([[id(sx, sz), -1]]), cost = new Map([[id(sx, sz), 0]]), goal = near || ((x, z) => x === tx && z === tz), H = [];
    const step = (x, z) => { const f = gf.get(z * N + x); return !f ? 1 : f.k === 'hatake' ? 8 : def(f.k).road ? 0.45 : 1; }, k0 = road ? 0.45 : 1;
    // 二分ヒープ：いちばん近そうな所から調べる
    const push = (q) => { let i = H.length; H.push(q); while (i) { const p = (i - 1) >> 1; if (H[p][0] <= q[0]) break; H[i] = H[p]; i = p; } H[i] = q; }, pop = () => { const top = H[0], q = H.pop(); if (H.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[c][0] >= q[0]) break; H[i] = H[c]; i = c; } H[i] = q; } return top; };
    let best = null, bd = 1e9, it = 0; push([0, sx, sz, 0]);
    while (H.length && it++ < 5000) {
      const [, x, z, c] = pop(), h = Math.hypot(x - tx, z - tz); if (c > cost.get(id(x, z)) + 1e-6) continue; if (h < bd) { bd = h; best = [x, z]; } if (goal(x, z)) { best = [x, z]; bd = -1; break; }
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { if (!a && !b) continue; const X = x + a, Z = z + b; if (bl(X, Z)) continue; if (a && b && (bl(X, z) || bl(x, Z))) continue; if (hill && !(a && b ? canStep(S, x, z, X, z) && canStep(S, X, z, X, Z) && canStep(S, x, z, x, Z) && canStep(S, x, Z, X, Z) : canStep(S, x, z, X, Z))) continue; const nc = c + (a && b ? 1.414 : 1) * (road ? step(X, Z) : 1), k = id(X, Z); if (cost.has(k) && cost.get(k) <= nc) continue; cost.set(k, nc); from.set(k, id(x, z)); push([nc + Math.hypot(X - tx, Z - tz) * k0, X, Z, nc]); }
    }
    if (!best) return null; const out = []; let k = id(best[0], best[1]); while (k !== -1 && k != null) { out.push([(k % n) + 0.5, Math.floor(k / n) + 0.5]); k = from.get(k); } out.reverse(); out.reached = bd === -1; return out;
  }

  const C = { hexLin, near, patN, patKey, stR, newCol: (id) => NEWCOL[id] || '1|0|0', hook, rnd, pick, emit: (a, b) => emit(a, b), prj, skLv, skUp, SKN, STSK, SKC, real, setTime, setNow: (f) => { now = f; }, fxOn, fam, FAM, hot, quote, press, baseP, flowerP, FKEY, makeT, useIng, friend, LVMAX, dstr, lab: (i) => CLAB[i], N, WET, MIN, FIXED, BRIDGES, POOLS, wet, height, tile, tileK, regionAt, riverX, inMap, base, item, def, size, fresh, fix, grid, gridVer, HI, lvl, stairBase, rise, canStep, deck, onRoad, dirty, openAt, blocked, roomSize, here, roomBlocked, canPut, wallAt, topAt, have, raw, WOOL, give, take, log, need, gainXp, unlocks, season, dayIn, festival, isNight, tick, grow, sleep, canSleep, away, newDay, fieldAt, connected, ripe, sow, water, harvest, uproot, fruitReady, FMAX, treeAge, treeQ, pickTree, extra, gather, slots, slotCost, recipesOf, ingHave, canMake, make, collect, newKey, mix, dyeItem, patItem, obtainable, addReq, reqOk, doReq, skipReq, reqMax, folkHere, frLv, FRL, talk, gift, buyable, shopCat, LIMIT, owned, buy, sell, sellP, dailyWear, place, move, store, putBack, HOUSE, canPay, pay, upTool, upSlot, openRegion, pickFish, pickBug, caught, goalNow, quest, questDone, claimQuest, dexRewards, claimDex, dexCount, DEXC, path, connected, REACH, on: (f) => { emit = f; } };
  if (typeof module !== 'undefined') module.exports = C; else window.C = C;
})();
