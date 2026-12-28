// 農園クラフトライフ：針仕事（刺繍・パッチワーク）と、自分の布で家具を張り替える・カーテンや壁を作るしくみ
(() => {
  'use strict';
  const N = typeof module !== 'undefined', C = N ? require('./soil.js') : window.C, D = N ? require('./data.js') : window.D, { WEAR, PLACE, RMAP, I, COLORS } = D, { base, have, take, log, patN } = C;
  const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', tail = (k) => k.split('|').slice(1, 4).join('|');

  // ---------- パッチワーク ----------  q＋並べ方1文字＋布ごとに5文字（地の色2・差し色2・柄1）。柄の番号の代わりに、品の名前に持たせる
  const LAYOUT = [['市松', (x, y, n) => [(x + y) % n]], ['斜め', (x, y, n) => [(x + y * 3) % n]], ['額縁', (x, y, n) => [(x % 3 === 0 && y % 3 === 0 ? 2 : x % 3 === 0 || y % 3 === 0 ? 1 : 0) % n]], ['三角つなぎ', (x, y, n) => [(x + y) % n, (x + y + 1) % n, 0]], ['風車', (x, y, n) => [((x >> 1) + (y >> 1)) % 2 && n > 2 ? 2 : 0, n > 3 && ((x >> 1) + (y >> 1)) % 2 ? 3 : 1, (x + y) % 2]], ['横並び', (x, y, n) => [y % n]]];
  const n2 = (v) => A64[v >> 6] + A64[v & 63], r2 = (s, i) => A64.indexOf(s[i]) * 64 + A64.indexOf(s[i + 1]);
  function quiltKey(l, ks) { return 'q' + A64[l] + ks.map((k) => { const p = k.split('|')[3], c = C.colOf(k), n = patN(p) > 21 ? 0 : patN(p); return n2(c) + n2(n ? C.colOf(k, 2) : c) + A64[n]; }).join(''); }
  function quilt(q) { const n = Math.floor((q.length - 2) / 5), L = []; for (let i = 0; i < n; i++) L.push([r2(q, 2 + i * 5), r2(q, 4 + i * 5), A64.indexOf(q[6 + i * 5])]); return { f: LAYOUT[A64.indexOf(q[1])][1], L }; }   // -> 並べ方と [地の色, 差し色, 柄]
  const quiltOk = (q) => /^q[A-F](.{5}){2,4}$/.test(q) && quilt(q).L.every(([a, b, p]) => COLORS[a] && COLORS[b] && p >= 0 && p < 22);
  const patchable = (S) => Object.keys(S.bag).filter((k) => C.isCloth(k) && patN(k.split('|')[3]) !== 98 && S.bag[k] > 0);
  function patchNo(S, ks) { const nd = {}; for (const k of ks) nd[k] = (nd[k] || 0) + 1; return ks.length < 2 ? '布を2枚以上選んでください' : Object.keys(nd).some((k) => have(S, k) < nd[k]) ? '布が足りません' : ''; }
  const patchKey = (l, ks) => `${base(ks[0])}|${C.colOf(ks[0])}|${C.colOf(ks[1])}|${quiltKey(l, ks)}`;
  function patch(S, l, ks) { if (patchNo(S, ks)) return null; const k = patchKey(l, ks); for (const x of ks) take(S, x, 1); S.bag[k] = have(S, k) + ks.length; done(S, ks.length); log(S, 'patch', ks.length); return { k, n: ks.length }; }
  const done = (S, n) => { C.gainXp(S, 6 * n + S.lv); C.skUp(S, 'sew', 26 * n); log(S, 'craft'); };

  // ---------- 刺繍 ----------  品の名前の5つめに「糸の色.場所.図柄」を持たせる
  const pic = (f) => { const b = []; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) b.push(f(x - 7.5, 7.5 - y, Math.hypot(x - 7.5, 7.5 - y), Math.atan2(7.5 - y, x - 7.5))); return C.zenc(b); }, rows = (t, m) => { const L = t.split('/'); return C.zenc(L.concat(Array(16).fill('')).slice(0, 16).flatMap((r) => { const q = r.padEnd(m ? 8 : 16, '.').slice(0, m ? 8 : 16); return [...(m ? q + [...q].reverse().join('') : q)].map((c) => c === '#'); })); };
  const { sin, cos, abs, hypot, PI } = Math;
  const MOTIF = [
    ['花', pic((x, y, r, a) => r > 1.7 && r < 4.9 + 2.9 * cos(5 * (a - PI / 2)))], ['小花', pic((x, y) => [[-3.5, 3.5], [4, 1], [-2, -4.5]].some(([u, v]) => { const d = hypot(x - u, y - v), t = Math.atan2(y - v, x - u); return d > 0.8 && d < 2.7 + 0.9 * cos(5 * t); }))],
    ['葉', rows('............###./.........######./.......#######../.....########.../....####.###..../...####.####..../..####.####...../..###.#####...../.###.#####....../.##.#####......./.#.####........./.#.#............/.#............../#.............../................')],
    ['三つ葉', pic((x, y) => [[0, 3.6], [-3.4, -0.6], [3.4, -0.6]].some(([u, v]) => hypot(x - u, y - v) < 3) || (abs(x - (y + 2) * -0.15) < 0.8 && y < -0.5))], ['花輪', pic((x, y, r, a) => abs(r - 5.4) < 0.7 || [0, 1, 2, 3, 4, 5].some((i) => { const t = i * PI / 3 + PI / 6, d = hypot(x - 5.4 * cos(t), y - 5.4 * sin(t)); return d < 1.9 && d > 0.6; }))],
    ['星', pic((x, y, r, a) => { const w = PI / 5, t = ((a - PI / 2) % (2 * w) + 2 * w) % (2 * w), u = Math.min(t, 2 * w - t); return r < 8.2 * 3.7 * sin(w) / (8.2 * sin(u) + 3.7 * sin(w - u)); })], ['月', pic((x, y, r) => r < 6.8 && hypot(x - 3.2, y - 1.6) > 5.6)], ['雪', pic((x, y, r) => r < 7.6 && [0, 1, 2].some((i) => { const t = i * PI / 3 + PI / 2, u = x * cos(t) + y * sin(t), v = -x * sin(t) + y * cos(t); return abs(v) < 0.62 || (abs(u) > 2.6 && abs(abs(v) - (abs(u) - 3.4)) < 0.6 && abs(v) < 2.6); }))],
    ['波', pic((x, y) => [4, 0, -4].some((v) => abs(y - v - 1.5 * sin(x * 0.8)) < 0.85))], ['林檎', pic((x, y) => (hypot((x - 2.2) * 1.05, y + 1.4) < 4.7 || hypot((x + 2.2) * 1.05, y + 1.4) < 4.7) && !(abs(x) < 1 && y > 2) || (abs(x - 0.5) < 0.6 && y > 1.6 && y < 6) || hypot((x - 3.2) * 0.6, y - 5.6) < 1.3)],
    ['茸', rows('......../.....###/...#####/..###..#/.####..#/.#######/#######./##..####/##..####/......##/......##/......##/......##/.....###/......../........', 1)], ['家', rows('.......#/......##/.....###/....####/...#####/..######/.#######/..######/..#..###/..#..###/..######/..#####./..#####./..#####./..#####./........', 1)],
    ['小鳥', rows('................/.....####......./....######....../...##.####....../.#########....../...########...../...##########.../...############./....########.####/....#######...##./.....#####....../......#.#......./......#.#......./.....##.##....../................')],
    ['兎', rows('..##..../..###.../..####../..####../...###../...#####/..######/..##.###/..##.###/..######/..#####./...#####/....####/......../........', 1)], ['熊', rows('..##..../.####.../.#######/..######/..######/..##.###/..##.###/.#####../.####..#/..###.../..####../...#####/.....###/......../........', 1)], ['羊', rows('................/......#####...../....#########.../...###########../.##############./#..############./###############./###############./#.############../...##########.../....##....##..../....##....##..../....##....##..../................')],
    ['魚', rows('................/................/.....######...../...##########..#/..############.##/.##.############./.#############.../.##############../..###########.##./...#########...##/.....#####....../................')], ['帆船', rows('........#......./.......##......./......###.#...../.....####.##..../....#####.###.../...######.####../..#######.#####./.########.######/.........#....../################/.##############./..############../...##########.../................')], ['唐草', pic((x, y, r, a) => { const t = (a + PI) / (2 * PI); return [0, 1, 2].some((n) => abs(r - (t + n) * 2.7) < 0.75) && r < 7; })], ['縁飾り', pic((x, y) => (abs(abs(y) - 5.6) < 0.6) || abs(y - 2.6 * (2 / PI) * Math.asin(sin(x * PI / 4))) < 0.8)]
  ];
  const bitsOf = new Map(), emBits = (m) => { if (!bitsOf.has(m)) bitsOf.set(m, C.zdec(m[0] === 'z' ? m : MOTIF[+m][1])); return bitsOf.get(m); };
  const EMLV = 4, POS = [['胸の中央', 0], ['左胸に小さく', 1], ['背中', 2]], main = (k) => { const r = RMAP[base(k)]; return r ? C.mainOf(r) : null; };
  // 刺繍できる場所の番号。できない品は空
  const EMAT = { w_cardigan: [2], w_vest: [2], w_jacket: [2], w_apron: [2], w_yukata: [], w_kimono: [], w_overall: [1], w_tsunagi: [2], w_samue: [2], w_jumper: [1], w_parka: [0, 1] };   // 前の開いた服や帯のある服は、縫える場所を絞る
  function emPos(k) { const b = base(k), w = WEAR[b]; if (PLACE[b]) return PLACE[b].emb ? [0] : []; if (!w || !main(k) || /ribbon|usamimi|band$|mimiate|muffler|hane$/.test(b)) return []; return EMAT[b] || w.slot === 'top' || w.slot === 'one' ? EMAT[b] || [0, 1, 2] : w.slot === 'acc' ? [2] : w.slot === 'hat' ? [0] : []; }
  const emOf = (k) => k.split('|')[4] || '', bare = (k) => k.split('|').slice(0, 4).join('|');
  const emName = (S, e) => { const m = e.split('.')[2]; if (m[0] !== 'z') return MOTIF[m][0]; const d = S.des.find((x) => x.z === m); return d ? d.n : '図案'; };
  const emKey = (k, y, pos, m) => { const a = (k.includes('|') ? k : C.newKey(base(k))).split('|'); while (a.length < 4) a.push('0'); return `${a.slice(0, 4).join('|')}|${C.colOf(y)}.${pos}.${m}`; };
  function swap(S, k, nk) { if (!take(S, k)) return false; S.bag[nk] = have(S, nk) + 1; if (!have(S, k)) { for (const s in S.wear) if (S.wear[s] === k) S.wear[s] = nk; for (const f of S.fits || []) for (const s in f.w) if (f.w[s] === k) f.w[s] = nk; } return true; }
  function embroider(S, k, y, pos, m) { if (S.lv < EMLV || !have(S, k) || !have(S, y) || !C.isYarn(y) || !emPos(k).includes(pos)) return null; const nk = emKey(k, y, pos, m); take(S, y, 1); swap(S, k, nk); done(S, 2); log(S, 'embr'); return { k: nk, n: 1 }; }
  const unpick = (S, k) => (emOf(k) && swap(S, k, bare(k)) ? bare(k) : null);

  // ---------- 布で部屋を作る ----------
  const upN = (k) => (PLACE[base(k)] || {}).up || 0, CLOTHN = { cur: 2, wall: 4 };
  function reup(S, o, ck) { const n = upN(o.k); if (!n) return 'この品は、布を張れません'; const a = o.k.split('|'), t = `${C.colOf(ck)}|${C.colOf(ck, 2)}|${ck.split('|')[3] || 0}`; if (a.slice(1, 4).join('|') === t) return 'same'; if (!take(S, ck, n)) return `布が足りません（${n}枚使います）`; o.k = [a[0], t, ...(a[4] ? [a[4]] : [])].join('|'); done(S, 1); log(S, 'reup'); C.dirty(); return ''; }
  // カーテン（cf）と布張りの壁（wf）。色や柄を選び直すと、布はなくなる
  function hangCloth(S, h, w, ck) { if (!take(S, ck, CLOTHN[w])) return false; h[w === 'cur' ? 'cf' : 'wf'] = `${C.colOf(ck)}|${C.colOf(ck, 2)}|${ck.split('|')[3] || 0}`; if (w === 'cur' && !(h.cur > 0 && h.cur < 4)) h.cur = 2; done(S, 1); log(S, 'reup'); return true; }

  // 形の合わない柄や刺繍の入った保存は、柄なしに直す
  C.hook.fix.push((S) => {
    const ok = (k) => { const a = k.split('|'); if (a.length < 4 || !(C.isCloth(k) || WEAR[a[0]] || PLACE[a[0]])) return k; if (a[3][0] === 'q' && !quiltOk(a[3])) a[3] = '0'; if (a[4]) { const [c, p, m] = a[4].split('.'); if (!COLORS[c] || !(+p >= 0 && +p < 3) || !m || !(MOTIF[m] || /^z[\w-]{43}$/.test(m))) a.length = 4; } return a.join('|'); };
    for (const k of Object.keys(S.bag)) if (I[base(k)] && ok(k) !== k) { S.bag[ok(k)] = have(S, ok(k)) + S.bag[k]; delete S.bag[k]; } for (const o of [...S.isl, ...S.room]) if (PLACE[base(o.k)]) o.k = ok(o.k); for (const s in S.wear) S.wear[s] = ok(S.wear[s]); for (const h of [S.house, ...Object.values(S.rooms || {})]) if (h) for (const q of ['cf', 'wf']) if (h[q]) { const [a, b, p] = h[q].split('|'); if (!COLORS[a] || !COLORS[b] || (p && p[0] === 'q' && !quiltOk(p))) delete h[q]; }
  });
  Object.assign(C, { LAYOUT, quiltKey, quilt, patchable, patchNo, patchKey, patch, MOTIF, EMLV, POS, emBits, emPos, emOf, emName, emKey, embroider, unpick, upN, CLOTHN, reup, hangCloth, tail });
  if (N) module.exports = C;
})();
