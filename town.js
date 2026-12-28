// 農園クラフトライフ：町づくりのしくみ（町の様子の点、住人の希望、屋台の売上、散歩する住人の行き先）
(() => {
  'use strict';
  const N = typeof module !== 'undefined', D = N ? require('./data.js') : window.D, C = N ? require('./craft.js') : window.C;
  const { I, PLACE, TREES, FOLK } = D, { rnd, pick, base, have, give, log, def } = C, near4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  // ---------- 町の様子 ----------  置き方が変わったときだけ数え直す
  const CATS = [['road', '道', '歩きやすさ', [6, 25, 60, 110, 180]], ['fence', '囲い', '柵と門', [5, 15, 35, 65, 100]], ['green', '緑', '木と花', [6, 14, 26, 42, 60]], ['water', '水辺', '池・水路・橋', [4, 12, 24, 40, 60]], ['light', '灯り', '街灯や灯籠', [2, 5, 9, 14, 20]], ['rest', '憩い', '腰掛けられる場所', [2, 4, 7, 11, 16]], ['lively', '賑わい', '屋台・掲示板・見所', [1, 3, 5, 8, 12]]];
  const RANK = ['空き地', '野道のある庭', '小さな集落', '静かな集落', '農園の村', 'にぎわう村', '小さな町', '緑の町', '水と花の町', '島の町', '島の都'];
  const LIVE = new Set(['funsui', 'yubin', 'kane', 'buranko']);
  let ver = -1, of = null, T = null;
  function town(S) {
    const v = C.gridVer(S); if (v === ver && of === S) return T; ver = v; of = S; const g = C.grid(S), at = (m, x, z) => m.get(z * C.N + x), n = { road: 0, fence: 0, green: 0, water: 0, light: 0, rest: 0, lively: 0 }, c = { gate: 0, bridge: 0, tree: 0, flower: 0, stall: 0 }, ids = {}, spots = [], roads = [];
    for (const o of S.isl) {
      const b = base(o.k), p = PLACE[b]; if (TREES[b]) { n.green++; c.tree++; continue; } if (!p) continue; ids[b] = (ids[b] || 0) + 1; const s = p.w * p.d;
      if (p.g === 'road') { n.road += s; roads.push(o); } else if (p.fence) { n.fence += p.gate ? 3 : 1; if (p.gate) c.gate++; } else if (p.water) n.water++; else if (p.over === 1) { n.water += 3; c.bridge++; } else if (b === 'y_suisha') n.water += 8;
      if (p.flower != null || ['kadan', 'hachiue', 't_ueki', 't_tokei', 't_pergola', 'f_hana', 'f_ikegaki', 'hana_arch', 'y_hasu'].includes(b)) { n.green++; c.flower++; }
      if (p.light) n.light++; if (p.sit) { n.rest++; spots.push(o); } if (p.use || LIVE.has(b)) { n.lively += p.g === 'build' ? 3 : p.use === 'shop' ? 2 : 1; spots.push(o); if (p.use === 'shop') c.stall++; }
    }
    const isRoad = (x, z) => { const f = at(g.f, x, z); return !!(f && PLACE[f.k.split('|')[0]].g === 'road'); }, isWater = (x, z) => { const f = at(g.f, x, z); return !!(f && def(f.k).water); };
    const around = (o, r, fn) => { const [w, d] = C.size(o); for (let x = o.x - r; x < o.x + w + r; x++) for (let z = o.z - r; z < o.z + d + r; z++) if (fn(x, z)) return true; return false; }, thing = (fn) => (x, z) => { const q = at(g.o, x, z); return !!q && fn(base(q.k)); };
    const sits = spots.filter((o) => PLACE[base(o.k)].sit); c.sitRoad = sits.filter((o) => around(o, 1, isRoad)).length; c.sitTree = sits.filter((o) => around(o, 2, thing((b) => !!TREES[b]))).length; c.sitLight = sits.filter((o) => around(o, 2, thing((b) => PLACE[b] && PLACE[b].light))).length; c.sitWater = sits.filter((o) => around(o, 2, isWater)).length;
    c.bridgeRoad = S.isl.filter((o) => PLACE[base(o.k)] && PLACE[base(o.k)].over === 1 && ((isRoad(o.x - 1, o.z) && isRoad(o.x + 1, o.z)) || (isRoad(o.x, o.z - 1) && isRoad(o.x, o.z + 1)))).length;
    c.kinds = Object.keys(ids).filter((b) => PLACE[b].g === 'road').length; c.link = link(S, isRoad) ? 1 : 0;
    const star = {}; let sum = 0; for (const [k, , , L] of CATS) sum += star[k] = L.filter((x) => n[k] >= x).length;
    return (T = { n, c, ids, spots, roads, star, sum, rank: Math.min(10, Math.floor(sum / 3)) });
  }
  // 自宅の前から広場まで、道がつながっているか（橋と、もとからある石畳も道とみなす）
  function link(S, isRoad) {
    const h = S.isl.find((o) => o.k === 'home'), q = [], seen = new Set(); if (!h) return false; for (let x = h.x - 1; x < h.x + 5; x++) for (const z of [h.z + 4, h.z + 5]) if (isRoad(x, z)) q.push([x, z]);
    while (q.length) { const [x, z] = q.pop(), i = z * C.N + x; if (seen.has(i)) continue; seen.add(i); if (z <= 25 && x > 33 && x < 46) return true; for (const [a, b] of near4) { const X = x + a, Z = z + b, o = C.grid(S).o.get(Z * C.N + X); if (isRoad(X, Z) || C.tile(X, Z) === 3 || (o && def(o.k).over === 1)) q.push([X, Z]); } } return false;
  }

  // ---------- 住人の希望 ----------  いまの町に足りない物から選ぶので、毎回ちがう。3つ（集会所があれば4つ）まで
  const own = (k) => (S, t) => t.ids[k] || 0, kindOf = (S, g, f = () => 1) => Object.values(PLACE).filter((p) => p.g === g && p.lv <= S.lv && f(p)), cnt = (k) => (S, t) => t.c[k], num = (k) => (S, t) => t.n[k];
  const WISH = {
    road: { lv: 3, arg: (S) => pick(kindOf(S, 'road', (p) => p.w === 1)).id, n: 8, now: (S, t, k) => own(k)(S, t), txt: (k) => `「${I[k].n}」を敷いてほしい`, u: 'マス' }, fence: { lv: 3, arg: (S) => pick(kindOf(S, 'fence', (p) => !p.gate)).id, n: 6, now: (S, t, k) => own(k)(S, t), txt: (k) => `「${I[k].n}」で囲った場所がほしい`, u: '本' },
    gate: { lv: 4, n: 1, now: cnt('gate'), txt: () => '柵の切れ目に、門を付けてほしい', u: '基' }, kinds: { lv: 4, n: 1, max: 9, now: cnt('kinds'), txt: () => '場所ごとに、違う種類の道を歩きたい', u: '種類' }, link: { lv: 5, n: 1, max: 1, now: cnt('link'), txt: () => '自宅の前から広場まで、道をつないでほしい', u: 'か所', x: 3 },
    light: { lv: 4, n: 2, now: num('light'), txt: () => '夜も歩けるように、灯りを増やしてほしい', u: '基' }, sitRoad: { lv: 4, n: 1, now: cnt('sitRoad'), txt: () => '道に面した腰掛けがほしい', u: 'か所' }, sitTree: { lv: 4, n: 1, now: cnt('sitTree'), txt: () => '木のそばで休める場所がほしい', u: 'か所' }, sitLight: { lv: 6, n: 1, now: cnt('sitLight'), txt: () => '灯りのそばに腰掛けがほしい', u: 'か所' },
    sitWater: { lv: 8, n: 1, now: cnt('sitWater'), txt: () => '水辺を眺めて休みたい', u: 'か所' }, water: { lv: 8, n: 6, now: num('water'), txt: () => '池や水路を広げてほしい', u: 'マス' }, bridge: { lv: 8, n: 1, now: cnt('bridgeRoad'), txt: () => '橋を渡って、両側の道を行き来したい', u: '本', x: 1.5 },
    flower: { lv: 3, n: 3, now: cnt('flower'), txt: () => '花の見える場所を増やしてほしい', u: 'か所' }, tree: { lv: 3, n: 2, now: cnt('tree'), txt: () => '木陰がもう少しほしい', u: '本' }, stall: { lv: 10, n: 1, max: 4, now: cnt('stall'), txt: () => '歩いて行ける屋台がほしい', u: '軒', x: 2 }, bld: { lv: 8, arg: (S) => { const L = kindOf(S, 'build').filter((p) => !town(S).ids[p.id]); return L.length ? pick(L).id : ''; }, n: 1, max: 1, now: (S, t, k) => own(k)(S, t), txt: (k) => `町に「${I[k].n}」がほしい`, u: '棟', x: 4 }, spot: { lv: 5, arg: (S) => { const L = kindOf(S, 'plaza').filter((p) => !town(S).ids[p.id]); return L.length ? pick(L).id : ''; }, n: 1, max: 1, now: (S, t, k) => own(k)(S, t), txt: (k) => `「${I[k].n}」を置いてほしい`, u: '基', x: 2 }
  };
  const st = (S) => S.town, wishNow = (S, w) => WISH[w.id].now(S, town(S), w.k), wishTxt = (w) => WISH[w.id].txt(w.k), wishLeft = (S, w) => [Math.max(0, wishNow(S, w) - w.b), w.n];
  function newWish(S) {
    const t = town(S), L = Object.keys(WISH).filter((id) => WISH[id].lv <= S.lv && !st(S).w.some((w) => w.id === id) && st(S).last !== id); for (let q = 0; q < 12 && L.length; q++) {
      const id = L.splice(rnd(0, L.length - 1), 1)[0], W = WISH[id], k = W.arg ? W.arg(S) : ''; if (W.arg && !k) continue; const b = W.now(S, t, k); if (W.max && b >= W.max) continue; return { id, k, b, n: W.n, who: pick(C.folkHere(S)).id };
    } return null;
  }
  const PACK = [['ishi', 8], ['ita', 5], ['kusa', 10], ['nendo', 6], ['suna', 6], ['renga', 4], ['nobana', 6]];
  const hall = (S) => !!town(S).ids.b_shukai;
  function wishGain(S, w) { const x = (WISH[w.id].x || 1) * (hall(S) ? 1.25 : 1), L = PACK.filter(([k]) => S.lv >= 6 || !['renga', 'nendo', 'suna'].includes(k)), [k, n] = L[(w.b + w.who.length * 3 + w.id.length) % L.length]; return { coin: Math.round((50 + S.lv * 14) * x), [k]: Math.round(n * x) }; }
  function claimWish(S, i) {
    const w = st(S).w[i]; if (!w) return null; const [a, n] = wishLeft(S, w); if (a < n) return null; const g = wishGain(S, w); for (const k in g) if (k === 'coin') S.coin += g[k]; else give(S, k, g[k], 1); st(S).w.splice(i, 1); st(S).last = w.id; st(S).n++; C.gainXp(S, Math.round((16 + S.lv * 4) * (WISH[w.id].x || 1))); C.friend(S, w.who, 4); log(S, 'town'); fill(S); return g;
  }
  function skipWish(S, i) { const s = st(S); if (s.sk === S.day || !s.w[i]) return false; s.sk = S.day; s.last = s.w[i].id; s.w.splice(i, 1); fill(S); return true; }
  function fill(S) { while (st(S).w.length < (hall(S) ? 4 : 3)) { const w = newWish(S); if (!w) break; st(S).w.push(w); } }

  // ---------- 屋台と貸本の棚 ----------  日ごとに売上や本がたまり、3日分まで貯めておける
  const income = (S, o) => Math.round((30 + town(S).rank * 22 + S.lv * 3) * (base(o.k) === 't_pan' ? 1.4 : 1)), cap = (S, o) => income(S, o) * 3, HON = [['kami', 4], ['kami', 6], ['s_himawari', 3], ['botan', 3], ['wata', 4]];
  function takeSpot(S, o) { if (!o.m) return null; const g = PLACE[base(o.k)].use === 'shop' ? { coin: Math.round(o.m) } : (() => { const [k, n] = pick(HON.filter(([k]) => I[k])); return { [k]: n }; })(); o.m = 0; for (const k in g) if (k === 'coin') S.coin += g[k]; else give(S, k, g[k], 1); return g; }
  const spotReady = (S, o) => { const u = PLACE[base(o.k)] && PLACE[base(o.k)].use; return u === 'shop' ? o.m >= income(S, o) * 0.5 : o.k === 't_hon' ? o.m > 0 : false; };
  const useSpot = (S, o) => { if (PLACE[base(o.k)].use !== 'shop') return 0; const n = 2 + town(S).rank; o.m = Math.min(cap(S, o), (o.m || 0) + n); return n; };   // 住人が立ち寄った

  // ---------- 散歩 ----------  腰掛ける場所 [x, z, 向き]（島の座標）と、物の前に立つ場所
  const rot = (o, x, z, a = 0) => { const [w, d] = C.size(o), q = -(o.r || 0) * Math.PI / 2, s = Math.sin(q), c = Math.cos(q); return [o.x + w / 2 + x * c + z * s, o.z + d / 2 - x * s + z * c, q + a]; };
  const seats = (o) => { const p = PLACE[base(o.k)]; return (p.seat || (p.w > 1 ? [[-0.42, 0, 0], [0.42, 0, 0]] : [[0, 0, 0]])).map(([x, z, a]) => rot(o, x, z, a)); }, front = (o) => { const p = PLACE[base(o.k)]; return rot(o, 0, p.d / 2 + 0.55, Math.PI); };
  function walkers(S) { const t = town(S); if (t.rank < 1 || !t.spots.length || C.festival(S) || S.clock < 420 || S.clock > 1260) return []; const v = C.visitor(S), L = C.folkHere(S).filter((f) => f.id !== v), n = Math.min(8, L.length, 1 + Math.ceil(t.rank / 2) + (t.ids.b_ie || 0)); return Array.from({ length: n }, (_, i) => L[(S.day * 3 + i) % L.length].id); }

  C.hook.day.push((S) => { fill(S); let n = 0; for (const o of S.isl) { const p = PLACE[base(o.k)]; if (!p || !p.use) continue; if (p.use === 'shop' && ++n <= 4) o.m = Math.min(cap(S, o), (o.m || 0) + income(S, o)); else if (o.k === 't_hon') o.m = 1; } });
  C.hook.tick.push((S) => { if (S.lv >= 3 && !st(S).on) { st(S).on = 1; fill(S); C.emit('town'); } });
  C.hook.fix.push((S) => { if (!S.town || !Array.isArray(S.town.w)) S.town = { w: [], n: 0 }; S.town.w = S.town.w.filter((w) => w && WISH[w.id] && (!w.k || PLACE[w.k]) && FOLK.some((f) => f.id === w.who)); });
  Object.assign(C, { town, CATS, TRANK: RANK, wishLeft, wishTxt, wishUnit: (w) => WISH[w.id].u, wishGain, claimWish, skipWish, spotReady, takeSpot, useSpot, income, seats, front, walkers });
  if (N) module.exports = C;
})();
