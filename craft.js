// 農園クラフトライフ：手仕事（紡ぐ・染める・織る・仕立てる・図案）と、四季の市・来客のしくみ
(() => {
  'use strict';
  const N = typeof module !== 'undefined', D = N ? require('./data.js') : window.D, C = N ? require('./life.js') : window.C;
  const { I, WEAR, PLACE, RECIPES, RMAP, COLORS, PATTERNS, FOLK, MARKET, TASKS } = D, { rnd, pick, base, have, take, give, log, skLv, skUp, patN } = C;

  // ---------- 糸・布の色 ----------  色のついた糸は「ito_ke|色」、布は「nuno_ke|経糸の色|緯糸の色|柄」。何もつかなければ生成りのまま
  const NAT = {}, nat = (b) => (NAT[b] == null ? (NAT[b] = C.near(C.hexLin(I[b].m[1]))) : NAT[b]);
  const colOf = (k, part = 1) => { const a = k.split('|'); return a[part] != null ? +a[part] : ['yarn', 'cloth'].includes(I[a[0]].c) ? nat(a[0]) : 1; };
  const isYarn = (k) => I[base(k)].c === 'yarn', isCloth = (k) => I[base(k)].c === 'cloth' && base(k) !== 'felt';
  const anyKeys = (S, b) => Object.keys(S.bag).filter((k) => base(k) === b), anyHave = (S, b) => anyKeys(S, b).reduce((a, k) => a + S.bag[k], 0);
  function takeAny(S, b, n) { for (const k of [b, ...anyKeys(S, b).filter((x) => x !== b)]) { const q = Math.min(n, have(S, k)); if (q && take(S, k, q)) n -= q; if (!n) return true; } return false; }
  const worked = (S, r, n, key) => { const sk = C.STSK[r.st] || 'craft'; C.gainXp(S, r.xp * n); skUp(S, sk, (8 + r.xp * 2.4) * n); log(S, 'c:' + r.id, r.q * n); log(S, 'craft', n); log(S, key, n); };

  // ---------- 紡ぐ ----------
  const spinList = () => RECIPES.filter((r) => r.st === 's_ito'), spinMat = (r) => Object.keys(r.ing)[0], spinMax = (S, r, m = spinMat(r)) => Math.min(10, Math.floor(C.raw(S, m) / r.ing[spinMat(r)]));
  function spin(S, id, n, m) { const r = RMAP[id]; if (!r) return null; m = m || spinMat(r); if (S.lv < r.lv || n < 1 || spinMax(S, r, m) < n) return null; take(S, m, r.ing[spinMat(r)] * n); const c = m.split('|')[1], k = c ? `${id}|${c}` : id, q = r.q * n + Math.floor(n / 3); give(S, k, q); worked(S, r, n, 'spin'); return { k, n: q, bonus: Math.floor(n / 3) }; }   // 色のついた毛は、そのままの色の糸になる

  // ---------- 染める ----------  同じ染液に重ねて漬けるほど濃くなる（4回まで）。色のついた物を染めると、下の色と重なる
  const DEP = [0, 0.28, 0.54, 0.79, 1], dyeable = (k) => { const b = base(k), c = I[b].c; return isYarn(k) || (isCloth(k) && patN(k.split('|')[3]) !== 98) || (k.includes('|') && patN(k.split('|')[3]) !== 98 && (c === 'wear' || !!(PLACE[b] && PLACE[b].fab))); };
  const dipMax = (S, k) => (isYarn(k) || isCloth(k) ? Math.min(6, have(S, k)) : 1), bathQ = (n) => (n > 3 ? 2 : 1);   // 4つからは、染料が2回分いる
  function dipCol(c0, dyes, dep) { const m = C.mix(dyes), t = DEP[dep], a = C.hexLin(COLORS[c0].c), b = C.hexLin(COLORS[m].c); if (t === 1) return m; const v = a.map((x, i) => Math.exp((1 - t) * Math.log(Math.max(0.012, x)) + t * Math.log(Math.max(0.012, b[i])))), l = 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2], q = C.lab(c0)[0] > 88 ? 1 : 1.5; return C.near(v.map((x) => Math.max(0.004, Math.min(1, l + (x - l) * q)))); }
  function setCol(k, part, c) { const a = k.split('|'); if (isYarn(k)) return `${a[0]}|${c}`; if (isCloth(k)) { if (!patN(a[3])) return `${a[0]}|${c}|${c}|0`; a[part] = c; return a.join('|'); } a[part] = c; return a.join('|'); }
  function useDyes(S, dyes, q) { const nd = {}; for (const d of dyes) nd[d] = (nd[d] || 0) + q; for (const d in nd) if (have(S, d) < nd[d]) return false; for (const d in nd) take(S, d, nd[d]); return true; }
  function step(S, b) {
    if (have(S, b.key) < b.n) return null; b.dep++; const c = dipCol(b.c0, b.dyes, b.dep), nk = setCol(b.key0, b.part, c); take(S, b.key, b.n); S.bag[nk] = have(S, nk) + b.n;
    for (const s in S.wear) if (S.wear[s] === b.key && !have(S, b.key)) S.wear[s] = nk; const isNew = S.col[c] == null; if (isNew) { const L = C.lab(b.c0)[0]; S.col[c] = L > 84 ? b.dyes.join(',') + (b.dep < 4 ? '@' + b.dep : '') : ''; C.emit('color', c); skUp(S, 'dye', 120); C.gainXp(S, 20); }
    b.key = nk; b.c = c; b.isNew = isNew; (S.dyeto = S.dyeto || {})[base(nk) + ':' + c] = 1; return b;
  }
  function dip(S, key, part, dyes, n) { if (!dyes.length || !dyeable(key) || have(S, key) < n || !useDyes(S, dyes, bathQ(n))) return null; const b = { key0: key, key, part, dyes: dyes.slice(), n, dep: 0, c0: colOf(key, part) }; log(S, 'dye'); if (isYarn(key)) log(S, 'dyeyarn', n); skUp(S, 'dye', 40 + n * 6); C.gainXp(S, 5 + n); return step(S, b); }
  const dipMore = (S, b) => (b.dep >= 4 ? null : step(S, b));

  // ---------- 織る ----------  経糸と緯糸を1玉ずつで、布1枚
  const NUNO = {}; for (const r of RECIPES) if (r.st === 's_hata') { const k = Object.keys(r.ing); if (k.length === 1 && I[k[0]].c === 'yarn') NUNO[k[0]] = r.id; }
  const WOVEN = [19, 1, 15, 16, 3, 17, 18, 8, 21, 20], DESLV = 6, wvOk = (S, p) => (patN(p) === 99 ? S.lv >= DESLV : S.lv >= Math.min(PATTERNS[p].lv, 10));
  const weaveMax = (S, a, b) => (a === b ? Math.floor(have(S, a) / 2) : Math.min(have(S, a), have(S, b)));
  function cloth(a, b, p) { const n = NUNO[base(a)], c1 = colOf(a), c2 = colOf(b); if (c1 === c2) return a.includes('|') ? `${n}|${c1}|${c1}|0` : n; return `${n}|${c1}|${c2}|${patN(p) ? p : 19}`; }
  function weave(S, a, b, p, n) { const id = NUNO[base(a)], r = RMAP[id]; if (!r || base(a) !== base(b) || S.lv < r.lv || n < 1 || weaveMax(S, a, b) < n || (patN(p) && !wvOk(S, p))) return null; const k = cloth(a, b, p); take(S, a, n); take(S, b, n); give(S, k, n); worked(S, r, n, 'weave'); return { k, n }; }

  // ---------- 仕立てる・編む ----------
  const mainOf = (r) => { let b = null; for (const k in r.ing) if ((k.startsWith('nuno_') || k.startsWith('ito_')) && (!b || r.ing[k] > r.ing[b])) b = k; return b; };
  const sewList = () => RECIPES.filter((r) => r.st === 's_mishin' && mainOf(r) && (WEAR[r.id] || (PLACE[r.id] && PLACE[r.id].fab)));
  const knit = (r) => mainOf(r).startsWith('ito_');
  function sewKey(r, a, b, p) { const d = C.newCol(r.id).split('|'), id = r.id; if (knit(r)) { const c1 = colOf(a); return b && colOf(b) !== c1 ? `${id}|${c1}|${colOf(b)}|${patN(p) ? p : 1}` : `${id}|${c1}|${d[1] || 0}|0`; } const q = a.split('|'); return patN(q[3]) ? `${id}|${q[1]}|${q[2]}|${q[3]}` : `${id}|${colOf(a)}|${d[1] || 0}|0`; }
  function sewNo(S, r, a, b) {   // 足りない物の名前（足りていれば空）
    const m = mainOf(r), n = r.ing[m]; if (S.lv < r.lv) return `レベル${r.lv}`; if (b && b !== a) { if (have(S, a) < n - 1 || have(S, b) < 1) return I[m].n; } else if (!a || have(S, a) < n) return I[m].n;
    for (const k in r.ing) if (k !== m && (['yarn', 'cloth'].includes(I[k].c) ? anyHave(S, k) : have(S, k)) < r.ing[k]) return I[k].n; return '';
  }
  function sew(S, id, a, b, p) { const r = RMAP[id]; if (!r || sewNo(S, r, a, b)) return null; const m = mainOf(r), k = sewKey(r, a, b, p); if (b && b !== a) { take(S, a, r.ing[m] - 1); take(S, b, 1); } else take(S, a, r.ing[m]); for (const j in r.ing) if (j !== m) { if (['yarn', 'cloth'].includes(I[j].c)) takeAny(S, j, r.ing[j]); else take(S, j, r.ing[j]); } give(S, k, 1); worked(S, r, 1, 'sew'); if (r.wear) log(S, 'wearmake'); return { k, n: 1 }; }

  // ---------- 図案（16×16の2色の柄） ----------  z＋43文字に詰めて、品の名前そのものに持たせる
  const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  function zenc(bits) { let s = 'z'; for (let i = 0; i < 258; i += 6) { let v = 0; for (let j = 0; j < 6; j++) v = v * 2 + (bits[i + j] ? 1 : 0); s += A64[v]; } return s; }
  function zdec(z) { const b = []; for (const ch of z.slice(1)) { const v = Math.max(0, A64.indexOf(ch)); for (let j = 5; j >= 0; j--) b.push((v >> j) & 1); } b.length = 256; for (let i = 0; i < 256; i++) b[i] = b[i] || 0; return b; }
  const fromRows = (t) => zenc([...t.replace(/\|/g, '')].map((c) => c === '#'));
  const DESMAX = 24; function saveDes(S, n, z, i) { const o = { n: (n || '自作の図案').slice(0, 10), z }; if (i != null && S.des[i]) S.des[i] = o; else if (S.des.length >= DESMAX) return false; else S.des.push(o); return true; }
  const patName = (S, p) => { if (patN(p) === 98) return 'パッチワーク'; if (patN(p) !== 99) return PATTERNS[+p || 0].n; const d = S.des.find((x) => x.z === p); return d ? d.n : '図案'; };

  // ---------- 四季の市 ----------
  const evId = (S) => (C.real(S) ? `${new Date().getFullYear()}-${C.season(S)}` : `${Math.floor(S.day / 28)}-${C.season(S)}`), evOpen = (S) => S.lv >= 3;
  function market(S) {
    if (!evOpen(S)) return null; const id = evId(S); if (S.ev && S.ev.id === id) return S.ev; const old = S.ev, L = TASKS.filter((t) => t[3] <= S.lv), t = []; while (t.length < 3 && L.length) t.push(L.splice(rnd(0, L.length - 1), 1)[0][0]);
    const b = {}; for (const k of t) b[k] = S.st[k] || 0; S.ev = { id, s: C.season(S), n: 10, t, b, d: {}, x: 0 }; let coin = 0; if (old && old.n) { coin = old.n * 20; S.coin += coin; } C.emit('market', { s: S.ev.s, coin }); return S.ev;
  }
  const EVK = { harvest: 0.07, tree: 0.3, animal: 0.2, fish: 0.45, bug: 0.45, craft: 0.12, req: 1, dye: 0.35, weave: 0.35, spin: 0.12, sew: 0.6, breed: 0.6, gift: 0.5, wearmake: 0.3 };
  C.hook.log.push((S, k, n) => { if (!S.ev || !EVK[k]) return; const m = k === 'harvest' ? Math.min(n, 12) : Math.min(n, 5); let g = 0; for (let i = 0; i < m; i++) if (Math.random() < EVK[k]) g++; if (g) { S.ev.n += g; C.emit('fuda', { s: S.ev.s, n: g }); } });
  const taskNow = (S, k) => (S.st[k] || 0) - (S.ev.b[k] || 0), task = (k) => TASKS.find((t) => t[0] === k);
  function claimTask(S, k) { const e = S.ev, t = task(k); if (!e || !t || !e.t.includes(k) || e.d[k] || taskNow(S, k) < t[1]) return 0; e.d[k] = 1; let n = 25; if (e.t.every((x) => e.d[x])) n += 25; e.n += n; C.gainXp(S, 30 + S.lv * 6); return n; }
  const marketList = (S) => [...Object.values(PLACE).filter((p) => p.ev === S.ev.s).map((p) => ({ k: p.id, pt: p.pt })), ...MARKET[S.ev.s].des.map(([n, pt, t]) => ({ des: n, z: fromRows(t), pt }))];
  function marketBuy(S, i) { const e = market(S), o = e && marketList(S)[i]; if (!o) return 'いまは買えません'; if (e.n < o.pt) return '市札が足りません'; if (o.des) { if (S.des.some((d) => d.z === o.z)) return 'もう持っている図案です'; if (!saveDes(S, o.des, o.z)) return `図案は${DESMAX}枚までです`; } else { const k = C.newKey(o.k); S.bag[k] = have(S, k) + 1; } e.n -= o.pt; log(S, 'market'); return ''; }

  // ---------- 来客 ----------  1日にひとり、9時から17時まで庭に来る
  const ROUGH = new Set(['donga', 'kohaku', 'yakumo']), visitor = (S) => (S.vis && S.vis.d === S.day && S.clock >= 540 && S.clock < 1020 ? S.vis.id : null);
  function newVisit(S) { const L = C.folkHere(S).filter((f) => !S.vis || S.vis.id !== f.id); S.vis = L.length && S.lv >= 3 && !C.festival(S) ? { d: S.day, id: pick(L).id, g: 0, said: 0 } : null; }
  function visitTalk(S) {
    const v = S.vis; if (!v || v.g) return null; v.g = 1; const h = S.isl.find((o) => o.k === 'home'), L = S.isl.filter((o) => PLACE[base(o.k)] && !['floor'].includes(PLACE[base(o.k)].a) && !PLACE[base(o.k)].fence && Math.hypot(o.x - h.x, o.z - h.z) < 16), r = ROUGH.has(v.id), T = r ? D.VISIT.b : D.VISIT.a, o = L.length ? I[base(pick(L).k)].n : '畑';
    const P = Object.values(D.CROPS).filter((c) => c.lv <= S.lv + 2).map((c) => ['s_' + c.id, 4]).concat(Object.keys(D.DYES).filter((d) => RMAP[d].lv <= S.lv + 2).map((d) => [d, 3]), [['ita', 5], ['botan', 4], ['rope', 3]].filter(([k]) => I[k])), [k, n] = pick(P); give(S, k, n); C.friend(S, v.id, 6); C.gainXp(S, 10 + S.lv * 2); log(S, 'visit');
    return { txt: pick(T).replace('{o}', o) + '<br>' + pick(r ? D.VISIT.gb : D.VISIT.g), k, n };
  }

  C.hook.tick.push((S) => { market(S); const v = visitor(S); if (v && !S.vis.said) { S.vis.said = 1; C.emit('visit', v); } });
  C.hook.day.push((S) => newVisit(S));
  C.hook.fix.push((S) => { if (!Array.isArray(S.des)) S.des = []; S.des = S.des.filter((d) => d && /^z[\w-]{43}$/.test(d.z)); if (S.ev && !MARKET[S.ev.s]) S.ev = null; if (S.vis && !FOLK.some((f) => f.id === S.vis.id)) S.vis = null; });

  Object.assign(C, { spinMat, nat, colOf, isYarn, isCloth, anyKeys, anyHave, spinList, spinMax, spin, dyeable, dipMax, bathQ, dipCol, setCol, dip, dipMore, NUNO, WOVEN, DESLV, wvOk, weaveMax, cloth, weave, mainOf, sewList, knit, sewKey, sewNo, sew, zenc, zdec, fromRows, DESMAX, saveDes, patName, evOpen, market, taskNow, task, claimTask, marketList, marketBuy, visitor, newVisit, visitTalk });
  if (N) module.exports = C;
})();
