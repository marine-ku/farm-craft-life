// 農園クラフトライフ：画面（工房の注文・花の育種・島の再建・品評会・連絡船・熟練・記録）
(() => {
  'use strict';
  const { I, PLACE, COLORS, PATTERNS, FCOL, FFORM, FLOWERS, SEASON, FES } = D, base = C.base, G = window.G, A = G.A, V = G.V, { esc, num, ic, coin, nm, btn, rw } = G;
  const bar = (n, m) => `<div class="bar"><i style="width:${Math.min(100, n / m * 100)}%"></i></div>`;
  const no = (t) => { Snd.play('no'); G.toast(t); };
  const pat = (p) => PATTERNS[p].n + '柄';

  // ---------- メニューの通知 ----------
  G.dots = () => { const S = G.S; return { town: S.town.w.some((w) => { const [a, n] = C.wishLeft(S, w); return a >= n; }), market: !!S.ev && S.ev.t.some((k) => !S.ev.d[k] && C.taskNow(S, k) >= C.task(k)[1]),
    com: S.com.some((o) => C.comKeys(S, o).length), breed: S.beds.some((b) => b.t <= 0), fair: C.fairOpen(S), ship: C.shipIn(S) && !(S.ship && S.ship.d === S.day && S.ship.seen),
    rec: D.RECORDS.some((r) => !S.rec[r.id] && C.recNow(S, r) >= r.need), dex: C.dexRewards(S).some((r) => r.ok && !r.got), folk: C.folkHere(S).some((f) => C.epNext(S, f.id) >= 0)
  }; };

  // ---------- まちづくり ----------
  V.town = () => {
    const S = G.S, t = C.town(S), nx = C.TRANK[t.rank + 1]; if (!S.town.on) return { t: 'まちづくり', back: 'menu', b: '<p>レベル3になると始められます。</p>' }; const w = C.walkers(S).length;
    return { t: 'まちづくり', back: 'menu', b: `<div class="prof"><b>${esc(S.land)}</b><span class="ttl">${C.TRANK[t.rank]}</span>${nx ? bar(t.sum - t.rank * 3, 3) : ''}<p class="note">${nx ? `次は「${nx}」。` : ''}${w ? `今日は${w}人が散歩しています。` : '道や腰掛けが増えると、住人が散歩に来ます。'}</p></div><div class="btns fill">${btn('模様替えで置く', 'edit', {}, 'red')}</div>
<h3>住人の希望</h3>${S.town.w.map((x, i) => { const [a, n] = C.wishLeft(S, x), ok = a >= n, g = C.wishGain(S, x), f = D.FOLK.find((q) => q.id === x.who); return `<div class="req"><div class="top"><canvas class="face" width="116" height="116" data-face="${f.id}"></canvas><div style="flex:1"><b>${f.n}</b><p>${C.wishTxt(x)}</p>${bar(a, n)}<small class="note">${Math.min(a, n)}／${n}${C.wishUnit(x)}</small></div></div><div class="foot"><span class="coin">${Object.entries(g).map(([k, v]) => `${ic(k)}${num(v)}`).join('　')}</span><span class="btns" style="margin:0">${ok ? '' : btn('別の希望', 'wskip', { i }, 'alt', S.town.sk === S.day)}${btn('お礼を受け取る', 'wclaim', { i }, 'red', !ok)}</span></div></div>`; }).join('')}<p class="note">これから置いた分だけを数えます。「別の希望」に替えられるのは、1日に1度です。</p>
<h3>町の様子</h3>${C.CATS.map(([k, n, d, L]) => { const s = t.star[k]; return `<div class="goal"><span><b>${n}</b>　<small class="note">${d}</small></span><span class="stars" aria-label="5段階の${s}">${'●'.repeat(s)}<i>${'●'.repeat(5 - s)}</i>${s < 5 ? `<small>${t.n[k]}／${L[s]}</small>` : ''}</span></div>`; }).join('')}<p class="note">決まった完成形はありません。好きなところから作れます。段階が上がると、散歩に来る人と屋台の売上が増えます。</p>`, after: G.faces };
  };
  A.wclaim = (d) => { const g = C.claimWish(G.S, +d.i); if (!g) return; Snd.play('quest'); for (const k in g) G.gain(k, g[k]); G.refresh(); G.hud(); }; A.wskip = (d) => { if (C.skipWish(G.S, +d.i)) { Snd.play('tap'); G.refresh(); } };

  // ---------- 工房の注文 ----------
  const famIdx = (f) => { const c = G.famCol(f); return COLORS.findIndex((x) => x.c === c); };
  const comKey = (o) => `${o.w}|${o.c != null ? o.c : famIdx(o.a)}|${o.b != null ? o.b : 1}|${o.p || 0}`;
  const chip = (c, t) => `<span class="tag"><i style="background:${c}"></i>${t}</span>`;
  V.com = () => {
    const S = G.S, r = C.rank(S), nx = C.REPT[r + 1], head = `<div class="prof"><b>工房の評判 ${r}</b><span class="ttl">${D.RANKN[r]}</span>${nx ? bar(S.rep - C.REPT[r], nx - C.REPT[r]) + `<p class="note">次の段階まで ${num(nx - S.rep)}</p>` : ''}</div>`;
    if (!C.comOpen(S)) return { t: '工房の注文', back: 'menu', b: '<p>服の仕立てと染色を覚え、目標を少し進めると、島の外から注文が届くようになります。</p>' };
    return { t: '工房の注文', back: 'menu', b: head + (S.com.length ? '' : '<p class="note">今は注文がありません。しばらくすると届きます。</p>') + S.com.map((o) => {
      const c = D.CLIENTS[o.cl], ks = C.comKeys(S, o), d = o.due - S.day;
      return `<div class="req"><div class="top">${ic(comKey(o))}<div style="flex:1"><b>${c.n}</b><p>${c.t[o.t]}</p></div></div><div class="tags"><span class="tag"><b>${I[o.w].n}</b></span>${o.c != null ? chip(COLORS[o.c].c, `${COLORS[o.c].n}（この色のみ）`) : chip(G.famCol(o.a), `${C.FAM[o.a]}系の色`)}${o.p ? `<span class="tag">${pat(o.p)}</span>` : ''}${o.b != null ? chip(COLORS[o.b].c, `差し色は${COLORS[o.b].n}`) : ''}</div><div class="foot"><span class="coin">${ic('coin')}${num(o.coin)}　評判 +${o.rep}<small class="note">　${d > 0 ? `あと${d}日` : '今日まで'}</small></span><span class="btns" style="margin:0">${btn('断る', 'comno', { i: o.i }, 'alt')}${btn(ks.length ? '納品する' : '未完成', 'comok', { i: o.i }, 'red', !ks.length)}</span></div></div>`;
    }).join('') + '<p class="note">評判が上がると、市松・麻の葉などの柄が使えるようになり、注文の枠と報酬も増えます。評判は、再建・育種・品評会でも上がります。</p>' };
  };
  const doCom = (o, k) => { const S = G.S, r = C.doCom(S, o, k); if (!r) return; Snd.play('coin'); G.toast(`納品しました。評判 +${r.rep}${r.gem ? '。お礼に星晶が1つ付いてきました' : ''}`); G.hud(); };
  A.comok = (d) => { const S = G.S, o = S.com.find((x) => x.i == d.i), ks = o ? C.comKeys(S, o) : []; if (!ks.length) return; if (ks.length > 1) return G.open('comsel', { i: o.i }); doCom(o, ks[0]); G.refresh(); };
  V.comsel = ({ i }) => { const o = G.S.com.find((x) => x.i == i); if (!o) return V.com(); return { t: '納品する品を選ぶ', back: 'com', b: `<div class="grid">${C.comKeys(G.S, o).map((k) => `<button type="button" class="cell" data-a="comput" data-i="${i}" data-k="${esc(k)}">${ic(k)}<span class="n">${G.S.bag[k]}</span><span>${esc(nm(k))}</span></button>`).join('')}</div>` }; };
  A.comput = (d) => { const o = G.S.com.find((x) => x.i == d.i); if (o) doCom(o, d.k); G.open('com'); };
  A.comno = (d) => { const o = G.S.com.find((x) => x.i == d.i); if (o) C.skipCom(G.S, o); Snd.play('close'); G.refresh(); G.hud(); };

  // ---------- 花の育種 ----------
  const bs = { sp: 'bara', a: null, b: null, fz: '' };
  const cults = (S, sp) => Object.keys(S.cult).filter((k) => k.startsWith('fl_' + sp + '|')).sort((a, b) => C.flowerP(b) - C.flowerP(a));
  const allele = (g) => ['赤', '黄', '青', '八重', '覆輪'].map((n, i) => `${n}${g[i]}`).join(' ');
  V.breed = () => {
    const S = G.S; if (!C.breedOpen(S)) return { t: '花の育種', back: 'menu', b: '<p>レベル12になると始められます。花を掛け合わせて、新しい色や花形を作ります。</p>' };
    const have = FLOWERS.filter((f) => cults(S, f.id).length), l = cults(S, bs.sp); if (!S.cult[bs.a] || !bs.a.startsWith('fl_' + bs.sp + '|')) bs.a = null; if (!S.cult[bs.b] || !bs.b.startsWith('fl_' + bs.sp + '|')) bs.b = null;
    const pr = (k, n) => `<div class="slot big">${k ? ic(k) : ''}<em>${k ? '' : n}</em></div>`;
    return { t: '花の育種', back: 'menu', r: `<span class="note">${Object.keys(S.cult).length}/672種</span>`, b: `<h3>苗床　${S.beds.length}/${C.bedMax(S)}</h3><div class="queue">${S.beds.map((b, i) => (b.t <= 0 ? `<button type="button" class="slot done" data-a="bloom" data-i="${i}">${ic('fl_' + base(b.a).slice(3))}<em>咲かせる</em></button>` : `<div class="slot">${ic('s_' + (D.CROPS[base(b.a).slice(3)] ? base(b.a).slice(3) : 'marigold'))}<em>${G.time(b.t)}</em></div>`)).join('') || '<p class="note">空いています。下で親を2つ選んでください。</p>'}</div>
      <h3>掛け合わせる</h3><div class="queue">${pr(bs.a, '親1')}<span class="x2">×</span>${pr(bs.b, '親2')}</div><p class="note">肥料（好みで使えます）</p><div class="btns">${C.FZ.map(([k, n]) => btn(k ? `${n} ${C.FZN[k]}つ` : n, 'bfz', { k }, bs.fz === k ? '' : 'alt', k && C.have(S, k) < C.FZN[k])).join('')}</div><div class="btns fill">${btn('掛け合わせる', 'breed', {}, 'red', !bs.a || !bs.b || S.beds.length >= C.bedMax(S))}</div>
      <h3>品種を選ぶ</h3><div class="btns">${have.map((f) => btn(f.n, 'bsp', { k: f.id }, bs.sp === f.id ? '' : 'alt')).join('')}</div><div class="grid">${l.map((k) => `<button type="button" class="cell ${k === bs.a || k === bs.b ? 'on' : ''}" data-a="bpick" data-k="${k}">${ic(k)}<span>${FCOL[C.FKEY[k.split('|')[1]]][0]}<br>${FFORM[k.split('|')[2]]}</span></button>`).join('')}</div>
      ${bs.a ? `<h3>選んだ花</h3>${[bs.a, bs.b].filter((k, i, q) => k && q.indexOf(k) === i).map((k) => `<div class="row">${ic(k)}<div class="t"><b>${C.cultName(k)}</b><small>性質 ${allele(S.cult[k].g)}・売値 ${num(C.flowerP(k))}・所持 ${C.have(S, k)}</small></div>${btn(`株分け ${coin(C.cloneCost(k))}`, 'clone', { k }, 'alt', S.coin < C.cloneCost(k))}</div>`).join('')}` : ''}
      <h3>しくみ</h3><p class="note">赤・黄・青の性質は、それぞれ0〜2で親から1つずつ受け継ぎます。3つの組み合わせで花の色が決まり、八重と覆輪は2になると形に表れます。親と同じ見た目でも、隠れた性質を持つことがあります。咲いた花は庭や部屋に飾れ、売ることもできます。</p>` };
  };
  A.bsp = (d) => { bs.sp = d.k; bs.a = bs.b = null; Snd.play('tap'); G.refresh(); }; A.bfz = (d) => { bs.fz = d.k; Snd.play('tap'); G.refresh(); };
  A.bpick = (d) => { const k = d.k; if (bs.a === k && !bs.b) bs.b = k; else if (bs.a === k && bs.b === k) bs.a = bs.b = null; else if (bs.b === k) bs.b = null; else if (bs.a === k) { bs.a = bs.b; bs.b = null; } else if (!bs.a) bs.a = k; else bs.b = k; Snd.play('tap'); G.refresh(); };
  A.breed = () => { const e = C.breed(G.S, bs.a, bs.b, bs.fz); if (e) return no(e); if (bs.fz && C.have(G.S, bs.fz) < C.FZN[bs.fz]) bs.fz = ''; Snd.play('sow'); G.toast('種を蒔きました。しばらくすると咲きます'); G.refresh(); };
  A.bloom = (d) => { const S = G.S, b = S.beds[d.i], r = b && C.bloom(S, b); if (!r) return; Snd.play(r.isNew ? 'quest' : 'get'); G.hud(); G.refresh(); if (r.isNew) G.pop(`<h2>新しい品種</h2><p><b>${C.cultName(r.k)}</b></p><p class="note">育種の報酬 ${num(r.coin)}コイン</p>${btn('続ける', 'popok', {}, 'red')}`, r.k); else G.toast(`${C.cultName(r.k)}が咲きました`); };
  A.clone = (d) => { if (!C.clone(G.S, d.k)) return no('コインが足りません'); Snd.play('coin'); G.toast(`${C.cultName(d.k)}を1鉢増やしました`); G.refresh(); G.hud(); };

  // ---------- 島の再建 ----------
  V.build = () => {
    const S = G.S; return { t: '島の再建', back: 'menu', r: coin(S.coin), b: `<p class="note">資金と材料を少しずつ納めて、島の設備を直します。直した設備には、ずっと続く効果があります。</p>` + D.PROJECTS.map((p) => {
      const l = C.prj(S, p.id), n = p.cost.length, c = C.prjCost(S, p), op = C.prjOpen(S, p), q = (S.prj[p.id] || {}).p || {};
      if (!op) return `<div class="row lock"><div class="t"><b>${p.n}</b><small>レベル${p.lv}${p.rg && !S.reg[p.rg] ? `・${D.REGIONS.find((r) => r.id === p.rg).n}` : ''}で始められます</small></div></div>`;
      const any = c && Object.keys(c).some((k) => k !== 'coin' && (q[k] || 0) < c[k] && C.have(S, k)), left = c && c.coin ? c.coin - (q.coin || 0) : 0;
      return `<div class="req"><div class="top"><div style="flex:1"><b>${p.n}</b><small class="note">　${l}/${n}段階</small><p>${p.d}</p></div></div>${l ? `<p class="fx ok">今の効果：${p.fx[l - 1]}</p>` : ''}${c ? `<p class="fx">次の効果：${p.fx[l]}</p>${Object.keys(c).map((k) => `<div class="put">${ic(k)}<span>${esc(nm(k))}</span>${bar(q[k] || 0, c[k])}<span>${num(q[k] || 0)}/${num(c[k])}</span></div>`).join('')}<div class="btns">${btn('材料をまとめて納める', 'putm', { p: p.id }, 'blue', !any)}${left ? btn(`コインを納める ${coin(Math.min(left, Math.ceil(c.coin / 10)))}`, 'putc', { p: p.id, n: Math.ceil(c.coin / 10) }, 'alt', S.coin < 1) : ''}${left > c.coin / 10 ? btn('残りすべて', 'putc', { p: p.id, n: left }, 'alt', S.coin < left) : ''}</div>` : '<p class="note">すべて完成しました。</p>'}</div>`;
    }).join('') };
  };
  A.putm = (d) => { const S = G.S, c = C.prjCost(S, C.PJ[d.p]); let n = 0; for (const k in c || {}) if (k !== 'coin') n += C.putIn(S, d.p, k, 1e9); if (n) { Snd.play('put'); G.toast(`材料を${num(n)}個納めました`); } W3.sync(); G.refresh(); G.hud(); };
  A.putc = (d) => { const n = C.putIn(G.S, d.p, 'coin', +d.n); if (n) { Snd.play('coin'); G.toast(`${num(n)}コインを納めました`); } W3.sync(); G.refresh(); G.hud(); };

  // ---------- 品評会 ----------
  V.fair = () => {
    const S = G.S, se = C.season(S), f = C.FAIR[se], op = C.fairOpen(S), L = op ? Object.keys(S.bag).filter((k) => C.fairFit(S, k) && !Object.values(S.wear).includes(k)).sort((a, b) => C.fairScore(S, b) - C.fairScore(S, a)).slice(0, 24) : [];
    const cnt = [0, 1, 2].map((r) => S.med.filter((m) => m.r === r).length), wait = 7 - C.dayIn(S);
    return { t: '品評会', back: 'menu', b: `<div class="prof"><b>今の季節は「${f[0]}」</b><p class="note">${f[1]}出品できます。${op ? '今日が開催日です。' : C.festival(S) ? 'この季節の審査は終わりました。' : `開催まで、あと${wait}日です。`}</p><p>金賞 ${cnt[0]}　銀賞 ${cnt[1]}　銅賞 ${cnt[2]}</p></div>${op ? `<h3>出品する品を選ぶ</h3>${L.length ? `<div class="grid">${L.map((k) => `<button type="button" class="cell" data-a="fairin" data-k="${esc(k)}">${ic(k)}<span>${esc(nm(k))}</span></button>`).join('')}</div><p class="note">高く評価されそうな順に並んでいます。</p>` : '<p class="note">出品できる品がありません。</p>'}` : ''}<h3>評価のしくみ</h3><p class="note">品の価値と、関係する仕事の熟練で決まります。夏は柄と流行色、秋は旬の作物が有利です。前の年と同じ品は、評価が下がります。金賞を重ねるほど、基準も上がります。</p>${S.med.length ? `<h3>これまでの結果</h3>${S.med.slice(-12).reverse().map((m) => `<div class="goal"><span style="display:flex;align-items:center;gap:6px">${ic(m.k)}${esc(nm(m.k))}</span><span>${C.MED[m.r]}　${m.v}点</span></div>`).join('')}` : ''}` };
  };
  A.fairin = (d) => G.ask(`<h2>この品を出品しますか？</h2><p>${esc(nm(d.k))}は、審査のために1つ預けます。</p>`, '出品する', () => { const r = C.enter(G.S, d.k); if (!r) return; Snd.play(r.r < 3 ? 'lv' : 'get'); G.hud(); G.refresh(); G.pop(`<h2>${C.MED[r.r]}</h2><p>${esc(nm(d.k))}　${r.v}点</p><p class="note">${r.r ? `金賞の基準は${r.bar}点でした。` : '最高の評価です。'}賞金 ${num(r.coin)}コイン</p>${btn('続ける', 'popok', {}, 'red')}`, r.r < 3 ? ['hai_kin', 'hai_gin', 'hai_dou'][r.r] : d.k); }, d.k);

  // ---------- 連絡船 ----------
  V.ship = () => {
    const S = G.S, s = C.ship(S); if (!C.prj(S, 'pier')) return { t: '連絡船', back: 'menu', b: `<p>「島の再建」で桟橋を直すと、3日に1度、連絡船が来て珍しい品を売ってくれます。</p>${btn('島の再建を見る', 'open', { s: 'build' }, 'blue')}` };
    if (!s) return { t: '連絡船', back: 'menu', b: `<p>次の船は、あと${3 - S.day % 3}日で着きます。</p>` }; s.seen = 1;
    return { t: '連絡船', back: 'menu', r: coin(S.coin), b: '<p class="note">今日いっぱい、桟橋に停まっています。</p>' + s.l.map(([k, p, n], i) => { const b = base(k), pl = PLACE[b], w = I[b].c === 'wear'; return `<div class="row">${ic(k)}<div class="t"><b>${esc(nm(k))}</b><small>${w ? `${PATTERNS[k.split('|')[3]].n}・` : pl && pl.ship ? `家具 ${pl.w}×${pl.d}マス・店では買えない品・` : ''}残り${n}</small></div>${btn(n ? coin(p) : '売り切れ', 'shipbuy', { i }, 'blue', !n || S.coin < p)}</div>`; }).join('') };
  };
  A.shipbuy = (d) => { const e = C.shipBuy(G.S, d.i); if (e) return no(e); Snd.play('coin'); G.toast('買いました'); G.refresh(); G.hud(); };

  // ---------- 熟練 ----------
  V.skill = () => { const S = G.S; return { t: '熟練', back: 'menu', b: '<p class="note">同じ仕事を続けるほど上がり、量・質・速さがよくなります。最高は50です。</p>' + D.SKILLS.map((k) => { const l = C.skLv(S, k.id), x = S.sk[k.id] || 0, a = C.SKN[l], b = C.SKN[l + 1]; return `<div class="req"><div class="top"><div style="flex:1"><b>${k.n}　${l}</b><small class="note">　${C.skTitle(l)}</small>${b ? bar(x - a, b - a) : ''}<p class="note">${k.d}</p></div></div></div>`; }).join('') }; };

  // ---------- 記録 ----------
  V.rec = () => { const S = G.S, L = D.RECORDS.map((r) => ({ r, n: Math.min(r.need, C.recNow(S, r)), got: S.rec[r.id] })).sort((a, b) => (a.got ? 1 : 0) - (b.got ? 1 : 0) || b.n / b.r.need - a.n / a.r.need); return { t: '記録', back: 'menu', r: `<span class="note">${L.filter((x) => x.got).length}/${L.length}</span>`, b: '<p class="note">長い目標です。達成すると、コインと評判、名乗れる称号がもらえます。</p>' + L.map(({ r, n, got }) => `<div class="row"><div class="t"><b>${r.n}</b><small>${r.d}</small>${got ? '' : `${bar(n, r.need)}<small>${num(n)}/${num(r.need)}・${num(r.coin)}コイン・評判 +${r.rep}</small>`}</div>${got ? btn(S.title === r.n ? '名乗り中' : '名乗る', 'recttl', { k: r.id }, S.title === r.n ? '' : 'alt') : n >= r.need ? btn('受け取る', 'recget', { k: r.id }, 'red') : ''}</div>`).join('') }; };
  A.recget = (d) => { const r = C.claimRec(G.S, d.k); if (!r) return; Snd.play('quest'); G.toast(`称号「${r.n}」を得ました`); G.refresh(); G.hud(); }; A.recttl = (d) => { const r = D.RECORDS.find((x) => x.id === d.k); G.S.title = G.S.title === r.n ? '' : r.n; Snd.play('tap'); G.refresh(); };
})();
