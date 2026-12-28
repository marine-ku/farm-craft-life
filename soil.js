// 農園クラフトライフ：畑の土と作物の出来（肥料・続けて同じ物を作らない工夫）と、置いた物の塗り替え
(() => {
  'use strict';
  const N = typeof module !== 'undefined', C = N ? require('./house.js') : window.C, D = N ? require('./data.js') : window.D, { PLACE } = D, { take, log } = C;

  // ---------- 土 ----------  so：土の力 0〜100、lc：前に採った作物。力が付くほど、出来のよい作物が採れる。力がなくても、普通の出来にはなる
  const FERT = { taihi: 30, gyofun: 55 }, GRADE = ['', '良', '極上'], soil = (o) => o.so || 0;
  const chance = (S, o) => { const s = soil(o) / 100, k = C.skLv(S, 'farm') * 0.002; return s ? [Math.min(0.8, s * 0.75 + k), Math.max(0, Math.min(0.45, (s - 0.45) * 0.7 + k))] : [0, 0]; };   // [良以上, そのうち極上]
  C.hook.grade = (S, f) => { const [a, b] = chance(S, f), g = Math.random() < a ? (Math.random() < b / a ? 2 : 1) : 0; f.so = Math.max(0, soil(f) - (f.lc === f.c ? 18 : 8)); if (!f.so) delete f.so; f.lc = f.c; return D.I[f.c].c === 'crop' ? g : 0; };
  // つながった畑に、力の足りない所からまく -> まいた数
  function fertilize(S, o, k) { let n = 0; for (const f of C.connected(S, o, 25, (a) => soil(a) <= 100 - FERT[k] * 0.6)) { if (!take(S, k)) break; f.so = Math.min(100, soil(f) + FERT[k]); n++; } if (n) { log(S, 'fert', n); C.skUp(S, 'farm', n); C.gainXp(S, n); } return n; }

  // ---------- 塗り替え ----------  tn：木の部分の色。片づけても、同じ物を置き直すと色が戻る
  const PAINT = 20, stock = (S, k) => (S.tint || {})[k] || [];
  function tint(S, o, c) { if (c === (o.tn == null ? -1 : o.tn)) return 'same'; if (c >= 0) { if (S.coin < PAINT) return 'コインが足りません'; S.coin -= PAINT; o.tn = c; } else delete o.tn; C.dirty(); return ''; }
  // 布や塗りの部分：柄と2色目はそのままに、地の色だけを変える
  function recolor(S, o, c) { const a = o.k.split('|'); if (!PLACE[a[0]] || !PLACE[a[0]].fab) return '布や塗りの部分がありません'; if (C.patN(a[3]) === 98) return 'パッチワークの布は、色を塗れません'; if (+a[1] === c) return 'same'; if (S.coin < PAINT) return 'コインが足りません'; S.coin -= PAINT; a[1] = c; o.k = a.join('|'); C.dirty(); return ''; }
  C.hook.store.push((S, o) => { if (o.tn == null) return; const t = (S.tint = S.tint || {}); (t[o.k] = t[o.k] || []).push(o.tn); });
  C.hook.place.push((S, o) => { const L = stock(S, o.k); if (!L.length) return; while (L.length > C.raw(S, o.k) + 1) L.shift(); const c = L.pop(); if (!L.length) delete S.tint[o.k]; o.tn = c; });

  C.hook.fix.push((S) => { if (S.tint) for (const k in S.tint) if (!C.item(k) || !Array.isArray(S.tint[k])) delete S.tint[k]; for (const o of [...S.isl, ...S.room]) if (o.tn != null && !D.COLORS[o.tn]) delete o.tn; });
  Object.assign(C, { FERT, GRADE, soil, chance, fertilize, PAINT, tint, recolor });
  if (N) module.exports = C;
})();
