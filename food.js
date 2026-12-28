// 農園クラフトライフ：食べ物と釣りのしくみ（手での調理と加工、食べたときの効き目、魚の大きさと記録、餌、水槽）
(() => {
  'use strict';
  const N = typeof module !== 'undefined', D = N ? require('./data.js') : window.D, C = N ? require('./town.js') : window.C;
  const { I, RMAP, FISH, RECIPES } = D, { have, give, take, log, base } = C;

  // ---------- 調理 ----------  料理の形ごとの手順  cut:切る mix:混ぜる fry:炒める boil:煮る bake:焼く grill:炙る rice:炊く pour:注ぐ
  const STEP = { plate: ['cut', 'fry'], egg_fry: ['fry'], soup: ['cut', 'boil'], bread: ['mix', 'bake'], jar: ['cut', 'boil'], cookie: ['mix', 'bake'], fishplate: ['cut', 'grill'], pancake: ['mix', 'fry'], tart: ['mix', 'bake'], bowl: ['cut', 'boil'], pie: ['mix', 'bake'], cake: ['mix', 'bake'], cup: ['cut', 'pour'], onigiri: ['rice', 'mix'], drink: ['mix', 'pour'], pizza: ['mix', 'bake'], sashimi: ['cut'], rainbow: ['mix', 'bake'] };
  const SP = { yukidaifuku: ['mix', 'pour'], yokan: ['boil', 'pour'], tiramisu: ['mix', 'pour'], yagisalad: ['cut', 'mix'], kunseisalad: ['cut', 'mix'], cheeseplate: ['cut'], kakinamasu: ['cut', 'mix'], shibukawa: ['boil', 'pour'], marmatoast: ['bake'], ochazuke: ['rice', 'pour'] };
  const steps = (id) => SP[id] || STEP[I[id].m[0]] || ['mix'];
  const starOf = (q) => (q >= 0.84 ? 3 : q >= 0.55 ? 2 : 1);
  function done(S, r, n) { const sk = C.STSK[r.st]; give(S, r.id, n); C.gainXp(S, r.xp); C.skUp(S, sk, 8 + r.xp * 2.4); log(S, 'c:' + r.id, n); log(S, 'craft'); }
  function cook(S, id, q) {   // 自分で調理する。q は出来ばえ 0〜1
    const r = RMAP[id]; if (S.lv < r.lv || !C.canMake(S, r)) return null; C.useIng(S, r); const s = starOf(q), n = r.q + (s === 3 ? 1 : 0), first = s === 3 && (S.ck[id] || 0) < 3; done(S, r, n); S.ck[id] = Math.max(S.ck[id] || 0, s); log(S, 'cook'); if (first) C.gainXp(S, 10 + r.lv * 2); return { k: id, n, star: s, first };
  }
  function byHand(S, id, n) { const r = RMAP[id]; let m = 0; while (m < n && S.lv >= r.lv && C.canMake(S, r)) { C.useIng(S, r); m++; } if (!m) return null; const g = m * r.q + (m >= 5 ? r.q : 0); for (let i = 1; i < m; i++) C.gainXp(S, r.xp); done(S, r, g); return { k: id, n: g, bonus: m >= 5 ? r.q : 0 }; }

  // ---------- 食べたときの効き目 ----------  材料をたどって決める
  const FX = { fish: '珍しい魚がかかりやすくなります', animal: '畜産物が多くとれます', tree: '果実が多くとれます', farm: '作物が多くとれます', dye: '染料が多くとれます' }, ANI = new Set(['milk', 'tamago', 'yagimilk', 'cheese', 'yagicheese', 'butter', 'cream', 'truffle', 'hachimitsu']), memo = {};
  function eatKind(id) {
    if (memo[id]) return memo[id]; if (I[id].m[0] === 'drink') return (memo[id] = 'dye'); const all = new Set(), go = (k) => { if (all.has(k)) return; all.add(k); const r = RMAP[k]; if (r) Object.keys(r.ing).forEach(go); }; go(id); const L = [...all];
    return (memo[id] = L.some((k) => k === '_fish' || FISH[k]) ? 'fish' : L.some((k) => I[k] && I[k].c === 'fruit') ? 'tree' : L.some((k) => ANI.has(k)) ? 'animal' : 'farm');
  }
  const eatSec = (id) => Math.min(600, 150 + I[id].p);
  function eat(S, id) { if (!take(S, id)) return null; S.eat = { k: eatKind(id), t: eatSec(id), n: id }; log(S, 'eat'); C.gainXp(S, 3 + Math.round(I[id].p / 20)); return S.eat; }

  // ---------- 釣り ----------  ふつうの全長（cm）
  const LEN = { funa: 25, medaka: 3.5, kingyo: 10, koi: 65, dojo: 14, zarigani: 10, ayu: 22, yamame: 25, ugui: 28, sake: 72, kajika: 13, nijimasu: 45, wakasagi: 11, blackbass: 42, unagi: 70, itou: 100, nushi: 160, aji: 28, iwashi: 19, tai: 58, karei: 38, fugu: 48, tako: 55, ika: 38, kani: 14, kumanomi: 10, kurage: 24, maguro: 210, mambo: 230, ryugu: 480, hoshizame: 320, iwana: 30, oikawa: 14, sakuramasu: 55, tenaga: 16, tanago: 7, namazu: 58, himemasu: 32, chouzame: 130, saba: 36, sanma: 32, tobiuo: 32, ruri: 6, katsuo: 62, hirame: 60, buri: 85, kinmedai: 42, ankou: 85, iseebi: 30, coelacanth: 165 };
  const BAIT = { nerie: { t: 0.5, r: 1, d: '早くかかる' }, jouesa: { t: 0.7, r: 1.8, d: '珍しい魚がかかりやすい' } };
  const lenOf = (f) => { const v = LEN[f.id] * (0.72 + (Math.random() + Math.random() + Math.random()) / 3 * 0.5 + (Math.random() < 0.08 ? 0.22 : 0)); return Math.round(v * 10) / 10; };
  const easy = (f) => f.rare < 2 && f.size <= 1.1;   // 小さくてありふれた魚は、引けばすぐ上がる
  function land(S, f, cm) { const old = S.fr[f.id] || 0, big = cm >= LEN[f.id] * 1.12; C.caught(S, 'fish', f.id); if (big) C.gainXp(S, 5 + f.rare * 5); if (cm > old) S.fr[f.id] = cm; return { rec: old > 0 && cm > old, first: !old, big, old }; }
  function useBait(S) { const b = BAIT[S.bait]; if (!b) return null; if (!take(S, S.bait)) { S.bait = ''; return null; } return b; }

  // ---------- 水槽 ----------
  const TANKMAX = 6;
  const tankIn = (S, o, k) => { o.fi = o.fi || []; if (o.fi.length >= TANKMAX || !take(S, k)) return false; o.fi.push(k); C.dirty(); return true; }, tankOut = (S, o, i) => { const k = o.fi && o.fi[i]; if (!k) return false; o.fi.splice(i, 1); give(S, k, 1, 1); C.dirty(); return true; };

  C.hook.tick.push((S, dt) => { if (S.eat && (S.eat.t -= dt) <= 0) S.eat = null; });
  C.hook.fix.push((S) => { for (const k of ['ck', 'fr']) if (!S[k] || typeof S[k] !== 'object') S[k] = {}; if (S.eat && !FX[S.eat.k]) S.eat = null; for (const o of S.room) if (o.fi) o.fi = o.fi.filter((k) => FISH[k]).slice(0, TANKMAX); });
  Object.assign(C, { steps, starOf, cook, byHand, eatKind, eatSec, eat, EATFX: FX, LEN, BAIT, lenOf, easy, land, useBait, TANKMAX, tankIn, tankOut, dishes: () => RECIPES.filter((r) => r.st === 's_kama') });
  if (N) module.exports = C;
})();
