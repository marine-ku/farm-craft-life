// 農園クラフトライフ：家の部屋（増築・部屋ごとの内装・部屋から部屋への戸口）と、持ち物のまとめ売り
(() => {
  'use strict';
  const N = typeof module !== 'undefined', C = N ? require('./farm.js') : window.C, { base, log, gainXp, size } = C;

  // ---------- 部屋 ----------  0 は居間。家具はどの部屋の物も S.room に入り、f が部屋の番号（居間は無し）。S.rm は、いま居る部屋
  const ROOMS = [
    { n: '居間', nb: [3, 1] },
    { n: '隣の部屋', nb: [0, 2], d: '居間の右側に増やします', lv: 5, cost: { coin: 6000, ita: 16, renga: 8 } },
    { n: '奥の部屋', nb: [1, -1], d: '隣の部屋の、さらに右側に増やします', need: 1, lv: 11, cost: { coin: 24000, ita: 30, renga: 20, glass: 4 } },
    { n: '2階の部屋', nb: [0, 4], d: '居間の左側に階段を付け、2階を建て増します', lv: 8, cost: { coin: 14000, ita: 26, renga: 14 } },
    { n: '2階の隣の部屋', nb: [3, 5], d: '2階の部屋の右側に増やします', need: 3, lv: 13, cost: { coin: 32000, ita: 36, renga: 24, glass: 6 } },
    { n: '2階の奥の部屋', nb: [4, -1], d: '2階の隣の部屋の、さらに右側に増やします', need: 4, lv: 16, cost: { coin: 45000, ita: 44, renga: 30, glass: 8 } }
  ], WIDE = [{ coin: 8000, ita: 14, renga: 6 }, { coin: 26000, ita: 28, renga: 18, glass: 6 }], CURTAIN = ['なし', 'レース', '布', '丈の長い布', '簾'];
  const has = (S, i) => i === 0 || !!S.rooms[i], decor = (S, i = S.rm) => (i ? S.rooms[i] : S.house), roomName = (S, i) => (i && S.rooms[i] && S.rooms[i].n) || ROOMS[i].n;
  // 戸口 -> [{ to 行き先, x 奥の壁ぎわの、左か右の端のマス, left, stair }]
  function doors(S, i = S.rm) { const L = []; ROOMS[i].nb.forEach((to, k) => { if (to >= 0 && has(S, to)) L.push({ to, x: k ? C.roomSize(S, i) - 1 : 0, left: !k, stair: !k && (i === 0 || i === 3) }); }); return L; }
  const atDoor = (S, x, z, w, i = S.rm) => z < 2 && doors(S, i).some((d) => d.x >= x && d.x < x + w);
  // 戸口をふさぐ物は、いちばん近い空いた所へずらす。場所がなければ持ち物に戻す -> 戻した数
  function clearDoor(S, i) { const rm = S.rm; let n = 0; S.rm = i; for (const o of C.here(S)) { const d = C.def(o.k); if (d.floor || !atDoor(S, o.x, o.z, size(o)[0]) || (d.a === 'wall' && o.r)) continue; const m = C.roomSize(S), L = []; for (let x = 0; x < m; x++) for (let z = 0; z < (d.a === 'wall' ? 1 : m); z++) L.push([x, z, Math.hypot(x - o.x, z - o.z)]); L.sort((a, b) => a[2] - b[2]); if (!L.some(([x, z]) => !C.move(S, 'room', o, x, z, o.r || 0)) && !C.store(S, 'room', o)) n++; } S.rm = rm; return n; }
  const roomNo = (S, i) => (has(S, i) ? 'もうあります' : ROOMS[i].need && !has(S, ROOMS[i].need) ? `先に「${ROOMS[ROOMS[i].need].n}」が要ります` : S.lv < ROOMS[i].lv ? `レベル${ROOMS[i].lv}で増やせます` : '');
  function addRoom(S, i) {
    if (roomNo(S, i) || !C.pay(S, ROOMS[i].cost)) return null; const h = S.house; S.rooms[i] = { lv: 0, wall: h.wall, wall2: h.wall2 || 0, wp: h.wp || 0, floor: h.floor || 0, cur: 0, cc: h.cc || 0 }; const n = ROOMS[i].nb.reduce((a, j) => a + (j >= 0 && has(S, j) ? clearDoor(S, j) : 0), 0); log(S, 'house'); gainXp(S, 150); return n;
  }
  // 広げると右の壁が動くので、右の壁に掛けた物もいっしょに動かす
  function widen(S, i) { if (i && !S.rooms[i]) return false; const c = i ? WIDE[S.rooms[i].lv] : C.HOUSE[S.house.lv]; if (!c || !C.pay(S, c)) return false; decor(S, i).lv++; for (const o of S.room) if ((o.f || 0) === i && o.r === 1 && C.def(o.k).a === 'wall') o.x += 2; clearDoor(S, i); log(S, 'house'); gainXp(S, i ? 80 : 100 * S.house.lv); return true; }

  // ---------- まとめ売り ----------  お気に入りと着用中の品は売らない
  const kept = (S, k) => !!S.fav[k] || Object.values(S.wear).includes(k), sellable = (S, k, keep) => (kept(S, k) ? 0 : Math.max(0, C.raw(S, k) - keep));
  // 同じ品の色違いは、いっしょに値が下がる。実際に売るときと同じ順で見積もる
  function quoteAll(S, L, keep) { const mk = S.mk; S.mk = Object.assign({}, mk); let c = 0, n = 0; for (const k of L) { const q = sellable(S, k, keep); if (!q) continue; c += C.quote(S, k, q); n += q; const b = base(k); S.mk[b] = Math.min(0.65, (S.mk[b] || 0) + C.press(S, k) * q); } S.mk = mk; return [c, n]; }
  function sellAll(S, L, keep) { let c = 0; for (const k of L) { const q = sellable(S, k, keep); if (q) c += C.sell(S, k, q); } return c; }
  function fav(S, k) { if (S.fav[k]) delete S.fav[k]; else S.fav[k] = 1; return !!S.fav[k]; }

  C.hook.fix.push((S) => {
    for (const k of ['rooms', 'fav']) if (!S[k] || typeof S[k] !== 'object') S[k] = {}; S.rm = 0; for (const i in S.rooms) { const r = S.rooms[i]; if (!ROOMS[i] || !+i || !r) { delete S.rooms[i]; continue; } r.lv = Math.max(0, Math.min(WIDE.length, r.lv | 0)); } for (const k in S.fav) if (!C.item(k)) delete S.fav[k];
    for (const o of S.room) if (o.f && !S.rooms[o.f]) { S.bag[o.k] = (S.bag[o.k] || 0) + 1; o.gone = 1; } S.room = S.room.filter((o) => !o.gone); for (const o of S.room) if (o.r === 1 && C.def(o.k).a === 'wall') o.x = C.roomSize(S, o.f || 0) - 1;   // 右の壁の品は、いつも右の壁ぎわに
  });
  Object.assign(C, { ROOMS, WIDE, CURTAIN, decor, roomName, hasRoom: has, doors, atDoor, roomNo, addRoom, widen, kept, quoteAll, sellAll, fav });
  if (N) module.exports = C;
})();
