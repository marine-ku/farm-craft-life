// 農園クラフトライフ：長く遊ぶしくみ（工房への注文・花の育種・品評会・連絡船・島の再建・親交の物語・記録）
(() => {
  'use strict';
  const N = typeof module !== 'undefined', D = N ? require('./data.js') : window.D, C = N ? require('./core.js') : window.C;
  const { I, WEAR, PLACE, CROPS, RMAP, COLORS, PATTERNS, FLOWERS, FCOL, FFORM, FOLK, QUESTS, EP, CLIENTS, PROJECTS, SKILLS, RECORDS, FISH, BUGS, REGIONS } = D, { rnd, pick, base, have, take, give, log, prj, skLv, skUp, FKEY, fam, FAM } = C;
  const PJ = {}; for (const p of PROJECTS) PJ[p.id] = p;

  // ---------- 工房の評判 ----------
  const REPT = [0]; for (let r = 1; r < 20; r++) REPT.push(Math.round(11 * Math.pow(r, 2.05)));
  const rank = (S) => { let r = 0; while (r < 19 && S.rep >= REPT[r + 1]) r++; return r; };
  function addRep(S, n) { const a = rank(S); S.rep += Math.round(n * (1 + 0.2 * prj(S, 'stage'))); const b = rank(S); if (b > a) C.emit('rank', b); }
  const patOk = (S, p) => !p.hata && S.lv >= p.lv && rank(S) >= p.rank;

  // ---------- 工房への注文 ----------  w:服 a:主の色の系統 c:主の色 b:添え色 p:柄 due:期限の日
  const QCOM = QUESTS.findIndex((q) => q.id === 'n1'), comOpen = (S) => S.qi >= QCOM || S.qi >= QUESTS.length, comMax = (S) => (comOpen(S) ? 2 + (prj(S, 'pier') > 1) + (prj(S, 'pier') > 2) + Math.floor(rank(S) / 6) : 0);
  const COMX = new Set(['w_kumodress', 'w_kumobou', 'w_kumohane', 'w_kanmuri', 'w_megane', 'w_mugi', 'w_shizuku', 'w_wa', 'w_hanamimi', 'w_tama', 'w_marumegane', 'w_iromegane', 'w_kago']);
  function addCom(S) {
    if (S.com.length >= comMax(S)) return false; const r = rank(S), L = Object.values(WEAR).filter((w) => w.lv <= S.lv && RMAP[w.id] && !COMX.has(w.id)); if (!L.length) return false; L.sort((a, b) => b.lv - a.lv);
    const w = Math.random() < 0.6 ? pick(L.slice(0, 12)) : pick(L), o = { i: ++S.comN, cl: rnd(0, CLIENTS.length - 1), t: rnd(0, 1), w: w.id, due: S.day + rnd(7, 14) }; let k = 2.1;
    const known = Object.keys(S.col).map(Number), exact = r >= 2 && Math.random() < 0.3 + r * 0.03; if (exact) { const far = r >= 5 && Math.random() < 0.35; o.c = far || !known.length ? rnd(0, COLORS.length - 1) : pick(known); k += far ? 1.1 : 0.6; } else o.a = pick([0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 1]);
    if (r >= 3 && Math.random() < 0.25 + r * 0.03) { const P = PATTERNS.filter((p) => p.i && patOk(S, p)); if (P.length) { o.p = pick(P).i; k += 0.45; if (r >= 7 && known.length && Math.random() < 0.5) { o.b = pick(known); k += 0.5; } } }
    o.coin = Math.round((I[w.id].p * k + 80 + S.lv * 12) * (1 + r * 0.07)); o.rep = 4 + (o.c != null ? 3 : 0) + (o.p ? 3 : 0) + (o.b != null ? 3 : 0) + Math.floor(w.lv / 9); S.com.push(o); return true;
  }
  const comFit = (o, k) => { const a = k.split('|'); return a[0] === o.w && (o.c != null ? +a[1] === o.c : fam(+a[1]) === o.a) && (!o.p || +a[3] === o.p) && (o.b == null || +a[2] === o.b); };
  const comKeys = (S, o) => Object.keys(S.bag).filter((k) => comFit(o, k) && S.bag[k] > (Object.values(S.wear).includes(k) ? 1 : 0));
  function doCom(S, o, key) { if (!key || !comFit(o, key) || !take(S, key)) return null; S.com.splice(S.com.indexOf(o), 1); const coin = Math.round(o.coin * (1 + 0.006 * skLv(S, 'sew'))), gem = Math.random() < 0.08 + o.rep * 0.01 ? 1 : 0; give(S, 'coin', coin, 1); if (gem) give(S, 'hoseki', 1, 1); addRep(S, o.rep); skUp(S, 'sew', 70 + o.rep * 14); C.gainXp(S, 20 + o.rep * 8 + S.lv); log(S, 'com'); S.comT = 45; return { coin, gem, rep: o.rep }; }
  function skipCom(S, o) { S.com.splice(S.com.indexOf(o), 1); S.comT = 60; }

  // ---------- 花の育種 ----------  遺伝子 g:[赤,黄,青,八重,覆輪]（0～2）
  const SPLV = [0, 0, 0, 5, 10, 16, 22, 30];
  const START = { bara: [[1, 0, 0, 0, 0], [0, 0, 0, 1, 0]], kiku: [[0, 1, 0, 0, 0], [0, 0, 0, 0, 1]], asagao: [[0, 0, 1, 0, 0], [0, 0, 0, 1, 0]] };
  const breedOpen = (S) => S.lv >= 12 || S.qi > QUESTS.findIndex((q) => q.id === 'n3');
  const colorKey = (g) => { const k = '' + g[0] + g[1] + g[2]; return FCOL[k] ? k : 'x'; };
  const cultKey = (sp, g) => `fl_${sp}|${FKEY.indexOf(colorKey(g))}|${(g[3] > 1 ? 1 : 0) + (g[4] > 1 ? 2 : 0)}`;
  const cultName = (k) => { const a = k.split('|'); return `${I[a[0]].n}「${FCOL[FKEY[a[1]]][0]}」${+a[2] ? '（' + FFORM[a[2]] + '）' : ''}`; };
  function addCult(S, sp, g) { const k = cultKey(sp, g), o = S.cult[k]; if (!o) { S.cult[k] = { g: g.slice(), n: 1 }; return true; } o.n++; const sum = (q) => q[3] + q[4] + (colorKey(q) === 'x' ? q[0] + q[1] + q[2] : 0); if (sum(g) > sum(o.g)) o.g = g.slice(); return false; }
  function seedCult(S) { if (!breedOpen(S)) return; const l = skLv(S, 'breed'); FLOWERS.forEach((f, i) => { if (['bara', 'kiku', 'asagao'].includes(f.id) || l >= SPLV[i]) if (!Object.keys(S.cult).some((k) => k.startsWith('fl_' + f.id + '|'))) { for (const g of START[f.id] || [[1, 0, 0, 1, 0], [0, 0, 0, 0, 0], [0, 1, 0, 0, 1]]) addCult(S, f.id, g); C.emit('species', f); } }); }
  const bedMax = (S) => 2 + prj(S, 'nursery') * 2, bedT = (S) => 260 * (prj(S, 'nursery') > 1 ? 0.7 : 1) * (1 - 0.006 * skLv(S, 'breed'));
  const FZ = [['', 'なし'], ['akane', '茜（赤みへの変異）'], ['marigold', 'マリーゴールド（黄みへの変異）'], ['ai', '藍（青みへの変異）'], ['hoseki', '星晶（花形への変異）']], FZN = { akane: 6, marigold: 6, ai: 6, hoseki: 1 };
  function breed(S, a, b, fz) {
    if (S.beds.length >= bedMax(S)) return '苗床がいっぱいです'; const A = S.cult[a], B = S.cult[b]; if (!A || !B) return '親の花を2つ選んでください'; if (base(a) !== base(b)) return '同じ種類の花どうしを選んでください'; if (fz && !take(S, fz, FZN[fz])) return `${I[fz].n}が${FZN[fz]}つ必要です`;
    const g = A.g.map((x, i) => (Math.random() < x / 2 ? 1 : 0) + (Math.random() < B.g[i] / 2 ? 1 : 0)), sk = skLv(S, 'breed'), up = (i) => { if (g[i] < 2) g[i]++; }; if (Math.random() < 0.05 + sk * 0.003 + (prj(S, 'nursery') > 2 ? 0.08 : 0)) up(rnd(0, 4)); if (fz && Math.random() < 0.3 + sk * 0.006) up({ akane: 0, marigold: 1, ai: 2, hoseki: rnd(3, 4) }[fz]);
    S.beds.push({ a, b, g, t: bedT(S), T: bedT(S) }); return '';
  }
  function bloom(S, o) { if (o.t > 0) return null; S.beds.splice(S.beds.indexOf(o), 1); const sp = base(o.a).slice(3), k = cultKey(sp, o.g), isNew = addCult(S, sp, o.g), p = C.flowerP(k); S.bag[k] = have(S, k) + 1; log(S, 'breed'); log(S, 'get:fl_' + sp); skUp(S, 'breed', isNew ? 160 + p * 0.2 : 60); C.gainXp(S, isNew ? 60 : 15); if (isNew) { addRep(S, 1 + Math.floor(p / 260)); give(S, 'coin', p, 1); } seedCult(S); return { k, isNew, coin: isNew ? p : 0 }; }
  const cloneCost = (k) => Math.round(C.flowerP(k) * 1.6);
  function clone(S, k) { const c = cloneCost(k); if (!S.cult[k] || S.coin < c) return false; S.coin -= c; S.bag[k] = have(S, k) + 1; return true; }

  // ---------- 品評会 ----------  春:花 夏:染織 秋:農産 冬:料理
  const FAIR = [['花卉の部', '花の育種で咲かせた花を、一鉢'], ['染織の部', '仕立てて染めた服を、一着'], ['農産の部', '作物か果実を、一点'], ['料理の部', '料理を、一皿']], MED = ['金賞', '銀賞', '銅賞', '選外'];
  const fairFit = (S, k) => { const b = base(k), c = I[b].c, s = C.season(S); return s === 0 ? !!(PLACE[b] && PLACE[b].flower != null) : s === 1 ? c === 'wear' : s === 2 ? c === 'crop' || c === 'fruit' : c === 'food'; };
  const fairKey = (S) => (C.real(S) ? C.dstr() : '' + S.day), fairOpen = (S) => C.festival(S) && S.fair.d !== fairKey(S) && S.qi >= 7;
  const PM = [1400, 1100, 260, 900], SQ = [['breed'], ['sew', 'dye'], ['farm', 'tree'], ['cook']];
  function fairScore(S, k) { const s = C.season(S), b = base(k), p = s === 0 ? C.flowerP(k) : I[b].p, a = k.split('|'); let v = 58 * Math.min(1, Math.log(1 + p) / Math.log(1 + PM[s])) + 0.5 * Math.max(...SQ[s].map((q) => skLv(S, q))); if (s === 1) v += (C.patN(a[3]) ? 5 : 0) + (C.patN(a[3]) > 7 ? 4 : 0) + (fam(+a[1]) === C.hot(S).f ? 5 : 0); if (s === 2 && CROPS[b]) v += (CROPS[b].se === 2 ? 6 : 0) + 9 * (+a[1] || 0); if (S.fair['u' + s] === b) v -= 14; return v; }
  function enter(S, k) { if (!fairOpen(S) || !fairFit(S, k) || !take(S, k)) return null; const s = C.season(S), won = S.med.filter((m) => m.s === s && m.r === 0).length, v = Math.min(100, Math.max(5, fairScore(S, k) + rnd(-6, 8))), bar = 58 + Math.min(26, won * 3); const r = v >= bar ? 0 : v >= bar - 11 ? 1 : v >= bar - 22 ? 2 : 3; S.fair.d = fairKey(S); S.fair['u' + s] = base(k); S.med.push({ s, r, k, d: S.day, v: Math.round(v) }); const coin = Math.round([6000, 3000, 1500, 300][r] * (1 + S.lv * 0.12)); give(S, 'coin', coin, 1); addRep(S, [25, 14, 8, 2][r]); log(S, 'contest'); for (const q of SQ[s]) skUp(S, q, 80); if (r < 3) S.bag['hai_' + ['kin', 'gin', 'dou'][r]] = have(S, 'hai_' + ['kin', 'gin', 'dou'][r]) + 1; return { r, v: Math.round(v), bar, coin, s }; }

  // ---------- 連絡船 ----------
  const shipIn = (S) => prj(S, 'pier') > 0 && S.day % 3 === 0;
  function ship(S) {
    if (!shipIn(S)) return null; if (S.ship && S.ship.d === S.day) return S.ship; const l = prj(S, 'pier'), L = [], P = Object.values(PLACE).filter((p) => p.ship).sort(() => Math.random() - 0.5); for (const p of P.slice(0, l > 1 ? 3 : 2)) L.push([p.id, p.buy, 1]);
    L.push(['hoseki', 2200, 1 + l]); const W = Object.values(WEAR).filter((w) => w.lv <= S.lv + 8 && !/kumo/.test(w.id)); for (let i = 0; i < l; i++) { const w = pick(W); L.push([`${w.id}|${rnd(0, COLORS.length - 1)}|${rnd(0, COLORS.length - 1)}|${rnd(1, 14)}`, Math.round(I[w.id].p * 4 + 300), 1]); }
    if (l > 1) { const M = ['kinita', 'tetsuita', 'glass', 'renga', 'nuno_kinu', 'mayu', 'coffee', 'cacao'].filter((k) => I[k]); for (let i = 0; i < 2; i++) { const k = M.splice(rnd(0, M.length - 1), 1)[0]; L.push([k, Math.round(I[k].p * 2.4), 6]); } }
    if (l > 2 && breedOpen(S)) { const sp = pick(FLOWERS.filter((f, i) => i < 3 || skLv(S, 'breed') >= SPLV[i])), g = [rnd(0, 2), rnd(0, 2), rnd(0, 2), rnd(0, 2), rnd(0, 2)], k = cultKey(sp.id, g); L.push([k, C.flowerP(k) * 6, 1, g]); } S.ship = { d: S.day, l: L }; return S.ship;
  }
  function shipBuy(S, i) { const s = ship(S), r = s && s.l[i]; if (!r || r[2] < 1) return '売り切れです'; if (S.coin < r[1]) return 'コインが足りません'; S.coin -= r[1]; r[2]--; if (I[base(r[0])].c === 'place') S.bag[r[0]] = have(S, r[0]) + 1; else give(S, PLACE[r[0]] ? r[0] : r[0], 1, 1); if (r[3]) addCult(S, base(r[0]).slice(3), r[3]); return ''; }

  // ---------- 島の再建 ----------
  const prjOpen = (S, p) => S.lv >= p.lv && (!p.rg || S.reg[p.rg]);
  const prjCost = (S, p) => p.cost[prj(S, p.id)] || null;
  function putIn(S, id, k, n) {
    const p = PJ[id], c = prjCost(S, p); if (!c || !prjOpen(S, p)) return 0; const o = (S.prj[id] = S.prj[id] || { l: 0, p: {} }); n = Math.min(n, c[k] - (o.p[k] || 0), k === 'coin' ? S.coin : have(S, k)); if (n < 1) return 0; if (k === 'coin') S.coin -= n; else take(S, k, n); o.p[k] = (o.p[k] || 0) + n;
    if (Object.keys(c).every((q) => (o.p[q] || 0) >= c[q])) { o.l++; o.p = {}; if (o.l === 1 && p.at) clearLot(S, p); C.gainXp(S, 200 * o.l + p.lv * 20); addRep(S, 6 + o.l * 6); C.emit('built', { p, l: o.l }); } return n;
  }
  function clearLot(S, p) { const [x, z, w, d] = p.at; for (const o of S.isl.slice()) { const [a, b] = C.size(o); if (o.x < x + w && o.x + a > x && o.z < z + d && o.z + b > z) { if (I[o.k]) { if (o.q) o.q = []; if (o.done && o.done.length) C.collect(S, o); S.bag[o.k] = have(S, o.k) + 1; } S.isl.splice(S.isl.indexOf(o), 1); } } C.dirty(); if (S.px > x - 0.3 && S.px < x + w + 0.3 && S.pz > z - 0.3 && S.pz < z + d + 0.3) S.pz = z + d + 0.6; }

  // ---------- 親交の物語 ----------
  const epRead = (S, id) => S.ep[id] || 0, epNext = (S, id) => { const n = epRead(S, id); return n < 5 && C.frLv(S, id) >= (n + 1) * 2 ? n : -1; };
  function epDone(S, id) { const n = epNext(S, id); if (n < 0) return null; S.ep[id] = n + 1; const c = 600 * (n + 1) * (n + 1); give(S, 'coin', c, 1); addRep(S, 2 + n); C.gainXp(S, 60 + n * 60); return c; }

  // ---------- 記録 ----------
  const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0), regN = (S) => REGIONS.filter((r) => S.reg[r.id]).length;
  const REC = { dexfish: (S) => Object.keys(FISH).filter((k) => S.dex[k]).length, dexbug: (S) => Object.keys(BUGS).filter((k) => S.dex[k]).length, color: (S) => Object.keys(S.col).length, dex: (S) => C.dexCount(S), cult: (S) => Object.keys(S.cult).length, black: (S) => (Object.keys(S.cult).some((k) => FKEY[k.split('|')[1]] === '222') ? 1 : 0), medal: (S) => S.med.filter((m) => m.r < 3).length, gold: (S) => S.med.filter((m) => m.r === 0).length, gold4: (S) => new Set(S.med.filter((m) => m.r === 0).map((m) => m.s)).size, nakayoshi: (S) => FOLK.filter((f) => C.frLv(S, f.id) >= 5).length, oyako10: (S) => FOLK.filter((f) => C.frLv(S, f.id) >= 10).length, ep: (S) => sum(S.ep), regions: regN, prjs: (S) => PROJECTS.reduce((a, p) => a + prj(S, p.id), 0), days: (S) => S.day, meisho: (S) => SKILLS.filter((k) => skLv(S, k.id) >= 50).length };
  const recNow = (S, r) => (REC[r.key] ? REC[r.key](S) : S.st[r.key] || 0);
  function claimRec(S, id) { const r = RECORDS.find((x) => x.id === id); if (!r || S.rec[id] || recNow(S, r) < r.need) return null; S.rec[id] = 1; give(S, 'coin', r.coin, 1); addRep(S, r.rep); if (!S.title) S.title = r.n; return r; }
  const skTitle = (l) => { let t = ''; for (const [a, n] of D.SKR) if (l >= a) t = n; return t; };

  // ---------- 時間の処理に足す ----------
  C.hook.grow.push((S, dt) => { for (const b of S.beds) if (b.t > 0) { b.t -= dt; if (b.t <= 0) { b.t = 0; C.emit('bloom', b); } } });
  C.hook.tick.push((S, dt) => { if (!Object.keys(S.cult).length) seedCult(S); if (S.com.length < comMax(S)) { S.comT = (S.comT == null ? 5 : S.comT) - dt; if (S.comT <= 0) { S.comT = 90; if (addCom(S)) C.emit('com'); } } });
  C.hook.day.push((S, skip) => { const n = S.com.length; S.com = S.com.filter((o) => o.due >= S.day); if (n > S.com.length && !skip) C.emit('comout', n - S.com.length); if (!skip && shipIn(S)) C.emit('ship'); });
  C.hook.fix.push((S) => { for (const k of ['sk', 'mk', 'prj', 'cult', 'fair', 'ep', 'rec']) if (!S[k] || typeof S[k] !== 'object') S[k] = {}; for (const k of ['com', 'beds', 'med']) if (!Array.isArray(S[k])) S[k] = []; S.com = S.com.filter((o) => WEAR[o.w]); seedCult(S); });

  Object.assign(C, { PJ, REPT, rank, addRep, patOk, comOpen, comMax, addCom, comFit, comKeys, doCom, skipCom, SPLV, breedOpen, cultKey, cultName, seedCult, bedMax, bedT, FZ, FZN, breed, bloom, cloneCost, clone, FAIR, MED, fairFit, fairOpen, fairScore, enter, shipIn, ship, shipBuy, prjOpen, prjCost, putIn, epRead, epNext, epDone, recNow, claimRec, skTitle, REC });
  if (N) module.exports = C;
})();
