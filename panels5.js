// 農園クラフトライフ：牧場の画面（動物・仔を迎える・餌箱・毛色の図録）と、着替え・組み合わせの画面
(() => {
  'use strict';
  const { I, ANIMALS, WEAR, COAT, SLOTS, PLACE } = D, G = window.G, A = G.A, V = G.V, $ = G.$, base = C.base, { esc, num, ic, nm, btn, cell, time, tb, worn, hearts } = G;
  const kind = (o) => ANIMALS[base(o.k)], cname = (o) => (C.hasCoat(base(o.k)) ? COAT.name(base(o.k), C.coatOf(o.k)) : ''), called = (o) => o.n || kind(o).n, coatK = (id, c) => (c ? `${id}|${c}` : id), find = (i) => G.S.isl.find((o) => o.i === +i);
  const state = (o) => { const a = kind(o); return o.y ? `仔・あと${time(Math.ceil(o.y))}で大人` : (o.p || 0) >= a.t ? '受け取れます' : a.feed && !o.fed ? '空腹です' : `${a.out ? I[a.out].n : '拾い物'}まで${time(Math.ceil(a.t - (o.p || 0)))}`; }, carry = (o) => (o.pr ? (o.pr.t > 0 ? `${C.hatch(base(o.k)) ? '卵が孵る' : '仔が生まれる'}まで${time(Math.ceil(o.pr.t))}` : '生まれる場所がありません。まわりを空けてください') : '');

  // ---------- 動物1頭 ----------
  let an = null;
  V.animal = ({ o, i }) => {
    if (o || i) an = o || find(i); if (!an || !G.S.isl.includes(an)) return V.ranch(); o = an; const S = G.S, a = kind(o), id = base(o.k), fk = a.feed && Object.keys(a.feed)[0], y = C.yard(S, o), can = !a.still && !a.pet && a.out; let h = `<canvas class="stagec" id="an" width="640" height="360"></canvas><p>${hearts(Math.floor((o.love || 0) / 10))}${cname(o) ? `　${cname(o)}` : ''}</p><div class="goal"><span>${state(o)}</span>${o.pr ? `<span>${carry(o)}</span>` : ''}</div>`;
    if (a.feed && !o.y) h += `<div class="goal"><span>餌：${I[fk].n}×${a.feed[fk]}</span><span>所持 ${C.have(S, fk)}</span></div>`;
    if (!a.still && !a.pet) h += `<div class="goal"><span>${y.pen ? `牧場：${y.pen.list.length}マスに${y.pen.n}頭${y.wide ? '・広々' : ''}` : '囲いのない所にいます'}</span><span class="tools">${[...y.has].map((k) => ic(k)).join('')}</span></div>`;
    if (a.pet) h += `<div class="goal"><span>${o.stay ? '家で待っています' : 'そばに行くと、ついて来ます'}</span>${btn(o.stay ? '一緒に行く' : '留守番を頼む', 'anstay', {}, 'alt')}</div>`;
    const no = can && (C.busy(S, o) || (C.full(S, id) ? `飼える数（${C.LIMIT(S, id)}頭）に達しています` : '')); h += can ? `<div class="btns fill">${btn(C.hatch(id) ? '雛を迎える' : '仔を迎える', 'open', { s: 'mate' }, 'red', !!no)}</div>${no ? `<p class="note">${no}${no.startsWith('懐き') ? `。◆${C.FOND / 10}つから、仔を迎えられます` : ''}。</p>` : ''}` : '';
    h += `<p class="note">${o.y ? '仔は餌が要りません。毎日撫でると、早く懐きます。' : `1日1回、撫でると懐きます。懐くほど、採れる量が増え、間隔も短くなります。${y.wide ? '広い牧場なので、さらに1割早くなっています。' : ''}`}</p><label class="f">名前<input type="text" id="anName" maxlength="8" value="${esc(o.n || '')}" placeholder="${a.n}"></label><div class="btns">${btn('名前をつける', 'anname', {}, 'alt')}${can ? btn('譲る', 'rehome', {}, 'alt') : ''}</div>`;
    return { t: esc(called(o)), back: 'ranch', b: h, after: () => G.spinUp('an', (c, t) => W3.showItem(c, o.k, 0.5 + Math.sin(t) * 0.6)) };
  };
  A.anstay = () => { if (an.stay) delete an.stay; else an.stay = 1; Snd.play('tap'); G.toast(an.stay ? `${called(an)}は、家のまわりで待ちます` : `${called(an)}がついて来ます`); G.refresh(); };
  A.anname = () => { const v = $('anName').value.trim().slice(0, 8); if (v) an.n = v; else delete an.n; G.toast(v ? `「${v}」と名づけました` : '名前を外しました'); G.refresh(); };
  A.rehome = () => { const o = an; G.ask(`<h2>${esc(called(o))}を譲りますか？</h2><p>大切に飼ってくれる牧場へ譲り、${num(C.worth(G.S, o))}コインを受け取ります。元には戻せません。</p>`, '譲る', () => { const c = C.rehome(G.S, o); if (!c) return; Snd.play('coin'); G.toast(`${num(c)}コインを受け取りました`); W3.sync(); G.hud(); G.open('ranch'); }, o.k); };

  // ---------- 仔を迎える ----------
  V.mate = () => {
    const S = G.S, o = an, id = base(o.k), L = C.mates(S, o), w = C.hatch(id) ? '雛' : '仔'; return { t: `${w}を迎える`, back: 'animal', b: `<p class="note">相手を選ぶと、${w}の毛色の見込みが分かります。毛色は両親から半分ずつ受け継ぎ、まれに思いがけない色も出ます。</p>${L.length ? '' : `<p>相手がいません。同じ牧場（囲いがなければ6マス以内）に、◆${C.FOND / 10}つ以上懐いた大人の${kind(o).n}が、もう1頭必要です。</p>`}` + L.map((q) => `<div class="req"><div class="top">${ic(q.k)}<div style="flex:1"><b>${esc(called(q))}</b><p>${cname(q)}・${hearts(Math.floor(q.love / 10))}</p></div>${btn('選ぶ', 'mate', { i: q.i }, 'red')}</div><div class="odds">${C.odds(o, q).slice(0, 6).map(([c, p]) => `<span>${ic(coatK(id, c))}${COAT.name(id, c)}<b>${Math.round(p * 100)}%</b></span>`).join('')}</div></div>`).join('') };
  };
  A.mate = (d) => { const o = an, r = C.pair(G.S, o, find(d.i)); if (!r) { Snd.play('no'); return G.refresh(); } Snd.play('animal'); W3.joy(o); G.toast(`${C.hatch(base(o.k)) ? '卵を温め始めました。孵る' : '仔を宿しました。生まれる'}まで${time(Math.ceil(r.t))}ほどです`); G.open('animal', { o }); };
  G.bornNews = (x) => { const o = x.o, id = base(o.k); Snd.play('get'); W3.sync(); G.toast(`${kind(o).n}の${C.hatch(id) ? '雛が孵りました' : '仔が生まれました'}。毛色は${cname(o)}です${x.isNew ? '（初めての毛色）' : ''}`); };

  // ---------- 牧場 ----------
  const RT = [['list', '動物'], ['coat', '毛色の図録'], ['tool', '設備']];
  V.ranch = () => {
    const S = G.S, t = tb('ranch', 'list'), L = S.isl.filter((o) => ANIMALS[base(o.k)]); let b = '';
    if (t === 'list') b = (L.length ? '' : '<p>まだ動物がいません。店の「動物」で迎えられます。</p>') + Object.values(ANIMALS).filter((a) => L.some((o) => base(o.k) === a.id)).map((a) => `<h3>${a.n}　${C.owned(S, a.id)}/${C.LIMIT(S, a.id)}</h3>` + L.filter((o) => base(o.k) === a.id).map((o) => `<button type="button" class="row tap" data-a="open" data-s="animal" data-i="${o.i}">${ic(o.k)}<div class="t"><b>${esc(called(o))}${cname(o) ? `<span class="note">　${cname(o)}</span>` : ''}</b><small>${state(o)}${o.pr ? `・${carry(o)}` : ''}</small></div><span class="hearts">◆${Math.floor((o.love || 0) / 10)}</span></button>`).join('')).join('');
    else if (t === 'coat') { const s = S.coat || {}, ids = Object.keys(COAT.sp).filter((id) => S.lv >= ANIMALS[id].lv || Object.keys(s).some((k) => base(k) === id)); b = `<p class="note">見つけた毛色：${Object.keys(s).length}種。白・黒・茶を掛け合わせると、間の色が出ます。銀とまだらは、両親がともに持っているときだけ現れます。</p>` + ids.map((id) => `<h3>${ANIMALS[id].n}</h3><div class="coats">${[...Array(14)].map((x, i) => (i < 7 ? i : i + 1)).map((c) => (s[coatK(id, c)] ? `<span>${ic(coatK(id, c))}<small>${COAT.name(id, c)}</small></span>` : '<span class="un">？</span>')).join('')}</div>`).join(''); }
    else b = '<p class="note">柵と門で囲むと、動物は囲いの中を広く歩きます。囲いの中か、すぐ隣に置いた設備が、その牧場の動物みんなに働きます。1頭あたり6マス以上あれば、毛や卵が1割早く採れます。</p>' + Object.entries(C.FARM).map(([k, n]) => { const p = PLACE[k], c = S.isl.filter((o) => o.k === k).length; return `<div class="row ${S.lv >= p.lv ? '' : 'lock'}">${ic(k)}<div class="t"><b>${p.n}${c ? `　×${c}` : ''}</b><small>${S.lv >= p.lv ? n : `レベル${p.lv}から、店と作業台で手に入ります`}</small></div></div>`; }).join('');
    return { t: '牧場', back: 'menu', tabs: RT, b };
  };

  // ---------- 餌箱 ----------
  let tr = null;
  V.trough = ({ o }) => { if (o) tr = o; const S = G.S, n = C.total(tr), L = C.feeds.filter((k) => C.have(S, k) || (tr.st && tr.st[k])), eat = (k) => Object.values(ANIMALS).filter((a) => a.feed && a.feed[k] && S.isl.some((q) => base(q.k) === a.id)).map((a) => a.n).join('・'); return { t: `餌箱（${n}/${C.TROUGH}）`, b: `<p class="note">同じ牧場の動物が、空腹になると自分で食べます。閉じている間も働きます。</p>${L.length ? '' : '<p>餌になる物がありません。牧草や小麦などを育てましょう。</p>'}` + L.map((k) => `<div class="row">${ic(k)}<div class="t"><b>${I[k].n}　${(tr.st && tr.st[k]) || 0}</b><small>所持 ${num(C.have(S, k))}${eat(k) ? `・${eat(k)}が食べます` : ''}</small></div><div class="btns" style="margin:0">${btn('10', 'fill', { k, n: 10 }, 'alt', !C.have(S, k) || n >= C.TROUGH)}${btn('いっぱい', 'fill', { k, n: 99 }, '', !C.have(S, k) || n >= C.TROUGH)}</div></div>`).join('') }; };
  A.fill = (d) => { const n = C.fill(G.S, tr, d.k, +d.n); Snd.play(n ? 'put' : 'no'); W3.sync(); G.refresh(); };

  // ---------- 着替え ----------
  const DT = [['fit', '組み合わせ'], ...SLOTS, ['face', '容姿']], half = () => { const n = Object.keys(G.S.wear).length; return n ? `${n}点を着用中` : '下着のままです'; };
  V.dress = () => {
    const S = G.S, t = tb('dress', 'top'), l = t === 'fit' || t === 'face' ? [] : Object.keys(S.bag).filter((k) => WEAR[base(k)] && WEAR[base(k)].slot === t); let b;
    if (t === 'face') b = G.lookUI(); else if (t === 'fit') b = `<p class="note">${half()}。今の服装に名前をつけて、${C.FITS}組まで残せます。</p>${S.fits.map((f, i) => `<div class="fit"><canvas width="150" height="230" data-fit="${i}"></canvas><div><b>${esc(f.n)}</b><div class="btns">${btn('着る', 'fitput', { i }, 'red')}${btn('上書き', 'fitset', { i }, 'alt')}${btn('消す', 'fitdel', { i }, 'alt')}</div></div></div>`).join('')}${S.fits.length < C.FITS ? `<label class="f">名前<input type="text" id="fitName" maxlength="10" placeholder="組み合わせ${S.fits.length + 1}"></label><div class="btns fill">${btn('今の服装を残す', 'fitadd', {}, 'blue')}</div>` : ''}`;
    else b = l.length ? `<div class="grid">${l.map((k) => cell(k, 'wear', {}, worn(k) ? '<span class="worn">着用中</span>' : '')).join('')}</div>` : '<p class="note">この種類の品は、まだ持っていません。ミシンで仕立てるか、店で買えます。</p>';
    return { t: '着替え', tabs: DT, b: `<div class="dress"><canvas class="stagec" id="dr" width="384" height="660"></canvas><div>${b}</div></div>`, after: () => { document.querySelectorAll('[data-fit]').forEach((c) => W3.portrait(c, S.look, S.fits[c.dataset.fit].w, null, 'full', 0.35)); G.spinUp('dr', (c, tm) => W3.portrait(c, S.look, S.wear, null, t === 'face' ? 'bust' : 'full', Math.sin(tm * 0.7) * (t === 'face' ? 0.5 : 0.8) + (t === 'bag' || t === 'acc' ? 0.7 : 0))); } };
  };
  A.fitadd = () => { const S = G.S; if (!Object.keys(S.wear).length) { Snd.play('no'); return G.toast('何も着ていません'); } C.saveFit(S, null, $('fitName').value.trim()); Snd.play('get'); G.toast('今の服装を残しました'); G.refresh(); };
  A.fitset = (d) => { const f = G.S.fits[d.i]; G.ask(`<h2>「${esc(f.n)}」を、今の服装で上書きしますか？</h2>`, '上書き', () => { C.saveFit(G.S, +d.i, f.n); Snd.play('get'); G.refresh(); }); }; A.fitdel = (d) => { const f = G.S.fits[d.i]; G.ask(`<h2>「${esc(f.n)}」を消しますか？</h2><p>服そのものは、なくなりません。</p>`, '消す', () => { G.S.fits.splice(+d.i, 1); G.refresh(); }); };
  A.fitput = (d) => { const miss = C.putFit(G.S, +d.i); Snd.play('get'); W3.sync(); if (miss.length) G.toast(`手元にない品は除きました（${miss.map(nm).join('、')}）`); G.refresh(); };
})();
