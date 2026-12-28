// 農園クラフトライフ：町に建てる建物の働き（店に並べて売る、餌やり、旬のない畑、宿の置き土産など）
(() => {
  'use strict';
  const N = typeof module !== 'undefined', D = N ? require('./data.js') : window.D, C = N ? require('./food.js') : window.C;
  const { I, PLACE, ANIMALS, CROPS, RMAP } = D, { base, have, give, take, log, pick, rnd } = C;

  // 建物 -> 働きの説明
  const BLD = {
    b_ie: '1軒につき、散歩に来る住人が1人増えます。毎朝、おすそわけが届きます。', b_choku: '作物・果実・畜産物・魚・加工品を並べると、相場より高く、値崩れせずに少しずつ売れます。', b_bokusha: '餌を持っていれば、島じゅうの動物に自動で餌をやります。どの種類も、飼える数が1頭増えます。', b_cafe: '料理を並べると、住人が注文します。相場の1.4倍で売れます。',
    b_onshitsu: 'まわり8マスほどの畑では、どの季節の作物も旬と同じ速さで育ちます。', b_shukai: '住人の希望が4つまで届き、お礼が2割5分増えます。', b_yado: '毎日、旅人が泊まります。宿代と、珍しい置き土産が残ります。', b_manabi: 'すべての仕事の熟練が、1割5分速く上がります。'
  };
  const SHOP = { b_choku: { r: 1.2, ok: (k) => ['crop', 'fruit', 'animalp', 'fish'].includes(I[k].c) || (RMAP[k] && C.STSK[RMAP[k].st] === 'cook' && I[k].c === 'mat') }, b_cafe: { r: 1.4, ok: (k) => I[k].c === 'food' } }, STMAX = 40;
  const isBld = (o) => !!BLD[o.k.split('|')[0]], stock = (o) => Object.values(o.st || {}).reduce((a, n) => a + n, 0), pace = (S) => 26 / (1 + 0.12 * C.town(S).rank);   // 1つ売れるまでの秒
  const wares = (S, o) => Object.keys(S.bag).filter((k) => !k.includes('|') && SHOP[base(o.k)].ok(k)).sort((a, b) => I[b].p - I[a].p);
  function putStock(S, o, k, n) { n = Math.min(n, have(S, k), STMAX - stock(o)); if (n < 1 || !take(S, k, n)) return 0; o.st = o.st || {}; o.st[k] = (o.st[k] || 0) + n; return n; }
  function backStock(S, o, k) { const n = o.st && o.st[k]; if (!n) return 0; delete o.st[k]; give(S, k, n, 1); return n; }
  function sellTick(S, o, dt) { if (!stock(o)) { o.w = 0; return; } o.w = (o.w || 0) + dt; const p = pace(S), r = SHOP[base(o.k)].r; while (o.w >= p) { o.w -= p; const L = Object.keys(o.st || {}); if (!L.length) { o.w = 0; break; } const k = pick(L); if (!--o.st[k]) delete o.st[k]; o.m = (o.m || 0) + Math.round(C.baseP(S, k) * r); o.n = (o.n || 0) + 1; } }
  const takeBld = (S, o) => { const g = {}; if (o.m) { g.coin = Math.round(o.m); S.coin += g.coin; log(S, 'coin', g.coin); o.m = 0; } for (const k in o.gf || {}) { g[k] = o.gf[k]; give(S, k, g[k], 1); } o.gf = null; return g; };
  const bldReady = (o) => (o.m || 0) > 0 || (!!o.gf && Object.keys(o.gf).length > 0);

  // 牧舎：餌の要る動物に、持ち物から餌をやる
  function feedAll(S) { for (const o of S.isl) { const a = ANIMALS[base(o.k)]; if (!a || !a.feed || o.fed || o.y || (o.p || 0) >= a.t) continue; const k = Object.keys(a.feed)[0]; if (take(S, k, a.feed[k])) { o.fed = 1; o.p = o.p || 0; log(S, 'feed'); } } }
  C.hook.grow.push((S, dt) => { for (const o of S.isl) { const b = o.k; if (b === 'b_bokusha') feedAll(S); else if (SHOP[base(b)]) sellTick(S, o, dt); } });
  const RARE = [['tetsuita', 1], ['hoseki', 1], ['kinita', 1], ['mayu', 3], ['glass', 3], ['truffle', 1], ['sango', 2], ['yunohana', 3]], add = (o, k, n) => { o.gf = o.gf || {}; if (Object.keys(o.gf).length < 4 || o.gf[k]) o.gf[k] = Math.min(20, (o.gf[k] || 0) + n); };
  C.hook.day.push((S) => { for (const o of S.isl) { const b = base(o.k); if (b === 'b_ie') { const L = Object.values(CROPS).filter((c) => c.lv <= S.lv); add(o, pick(L).id, rnd(1, 3)); } else if (b === 'b_yado') { o.m = Math.min(3 * (150 + 60 * C.town(S).rank), (o.m || 0) + 150 + 60 * C.town(S).rank); add(o, ...pick(RARE)); } } });
  C.hook.fix.push((S) => { for (const o of S.isl) if (PLACE[base(o.k)] && PLACE[base(o.k)].g === 'build') { for (const f of ['st', 'gf']) if (o[f]) for (const k in o[f]) if (!I[k] || !(o[f][k] > 0)) delete o[f][k]; } });
  Object.assign(C, { BLD, isBld, bldShop: (o) => SHOP[base(o.k)] || null, STMAX, stock, pace, wares, putStock, backStock, takeBld, bldReady });
  if (N) module.exports = C;
})();
