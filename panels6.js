// 農園クラフトライフ：持ち物の整理（並べ替え・検索・お気に入り・まとめ売り）と、家・部屋の画面
(() => {
  'use strict';
  const { I, PATTERNS } = D, G = window.G, A = G.A, V = G.V, $ = G.$, base = C.base, { esc, num, ic, nm, btn, cell, coin, cost, tb, worn, swatch } = G;

  // ---------- 持ち物 ----------
  const SORT = [['kind', '種類順'], ['new', '新しい順'], ['many', '多い順'], ['dear', '高い順'], ['name', '名前順']], BT = [['all', 'すべて'], ['fav', 'お気に入り'], ...G.BAGT];
  let word = ''; const fold = (t) => t.toLowerCase().replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96)), hit = (n) => !word || fold(n).includes(fold(word));
  const arrange = (l) => { const S = G.S, s = S.set.sort || 'kind', by = { many: (k) => -S.bag[k], dear: (k) => -C.sellP(S, k) }[s]; if (s === 'new') { const at = new Map(Object.keys(S.bag).map((k, i) => [k, -i])); l.sort((a, b) => at.get(a) - at.get(b)); } else if (s === 'name') { const n = new Map(l.map((k) => [k, nm(k)])); l.sort((a, b) => n.get(a).localeCompare(n.get(b), 'ja')); } else if (by) { const v = new Map(l.map((k) => [k, by(k)])); l.sort((a, b) => v.get(a) - v.get(b)); } return l.sort((a, b) => !!S.fav[b] - !!S.fav[a]); };
  const find = () => `<input type="text" id="word" value="${esc(word)}" placeholder="名前で探す" aria-label="名前で探す" autocomplete="off" enterkeyhint="search">`;
  // 打つたびに画面を作り直さず、合わない品を隠すだけにする
  const seek = () => { const e = $('word'); if (!e) return; const run = () => { word = e.value.trim(); let n = 0; for (const c of $('sheet').querySelectorAll('.grid .cell')) { c.hidden = !hit(c.lastElementChild.textContent); n += !c.hidden; } $('none').hidden = n > 0; }; e.addEventListener('input', run); run(); };
  const NONE = '<p class="note" id="none" hidden>当てはまる品がありません。</p>';
  V.bag = () => {
    const S = G.S, t = tb('bag', 'all'), l = arrange(t === 'fav' ? G.bagKeys('all').filter((k) => S.fav[k]) : G.bagKeys(t));
    return { t: '持ち物', tabs: BT, r: coin(S.coin), b: `<div class="find">${find()}${btn(SORT.find(([k]) => k === (S.set.sort || 'kind'))[1], 'bagsort', {}, 'alt')}${btn('まとめて売る', 'open', { s: 'bulk' }, 'alt')}</div>${l.length ? `<div class="grid">${l.map((k) => cell(k, 'open', { s: 'item' }, `<span class="n">${num(S.bag[k])}</span>${worn(k) ? '<span class="worn">着用中</span>' : S.fav[k] ? '<span class="worn fav">★</span>' : ''}`)).join('')}</div>${NONE}` : `<p class="note">${t === 'fav' ? 'まだありません。品物の画面で「お気に入りにする」を押すと、先頭に並び、売られなくなります。' : 'まだ何もありません。畑や島の各所で手に入ります。'}</p>`}`, after: seek };
  };
  A.bagsort = () => { const S = G.S, i = SORT.findIndex(([k]) => k === (S.set.sort || 'kind')); S.set.sort = SORT[(i + 1) % SORT.length][0]; Snd.play('tap'); G.refresh(); };
  A.fav = (d) => { const on = C.fav(G.S, d.k); Snd.play('tap'); G.toast(on ? 'お気に入りに入れました。売られなくなります' : 'お気に入りから外しました'); G.refresh(); };

  // ---------- まとめ売り ----------
  let pickd = new Set(), keep = 0; const KEEP = [0, 1, 5, 10, 30];
  V.bulk = () => {
    const S = G.S, t = tb('bulk', 'crop'), l = arrange(G.bagKeys(t)).filter((k) => !C.kept(S, k)); for (const k of pickd) if (!C.have(S, k)) pickd.delete(k); const all = l.length && l.every((k) => pickd.has(k)), [c, n] = C.quoteAll(S, [...pickd], keep);
    return { t: 'まとめて売る', back: 'bag', tabs: G.BAGT, r: coin(S.coin), b: `<div class="find"><span class="note">手元に残す数</span>${KEEP.map((q) => btn(q, 'bulkkeep', { v: q }, keep === q ? '' : 'alt')).join('')}</div>${l.length ? `<div class="btns fill">${btn(all ? 'この分類の選択を外す' : 'この分類をすべて選ぶ', 'bulkall', {}, 'alt')}</div><div class="grid">${l.map((k) => cell(k, 'bulkpick', {}, `<span class="n">${num(S.bag[k])}</span>${coin(C.sellP(S, k))}`).replace('class="cell"', `class="cell${pickd.has(k) ? ' on' : ''}" aria-pressed="${pickd.has(k)}"`)).join('')}</div>` : '<p class="note">この分類に、売れる品はありません。</p>'}<p class="note">お気に入りと着用中の品は出ません。同じ品をたくさん売ると、しばらく値が下がります。</p><div class="btns fill stick">${btn(n ? `${num(n)}点を売る　${coin(c)}` : '売る品を選んでください', 'bulksell', {}, 'red big', !n)}</div>` };
  };
  A.bulkpick = (d) => { if (!pickd.delete(d.k)) pickd.add(d.k); Snd.play('tap'); G.refresh(); }; A.bulkkeep = (d) => { keep = +d.v; Snd.play('tap'); G.refresh(); };
  A.bulkall = () => { const l = G.bagKeys(tb('bulk', 'crop')).filter((k) => !C.kept(G.S, k)), all = l.every((k) => pickd.has(k)); for (const k of l) if (all) pickd.delete(k); else pickd.add(k); Snd.play('tap'); G.refresh(); };
  A.bulksell = () => { const S = G.S, L = [...pickd], [c, n] = C.quoteAll(S, L, keep); if (n) G.ask(`<h2>${num(n)}点を売りますか？</h2><p>${num(c)}コインになります。${[...new Set(L.map((k) => D.CATS[I[base(k)].c]))].join('・')}が含まれます。</p>`, '売る', () => { const g = C.sellAll(S, L, keep); pickd.clear(); Snd.play('coin'); G.toast(`${num(g)}コインで売りました`); G.hud(); G.refresh(); }); };

  // ---------- 家と部屋 ----------
  const HT = [['room', '部屋'], ['wall', '壁・床'], ['cur', 'カーテン'], ['out', '外観']], now = () => (W3.inRoom ? G.S.rm : 0), mine = (...c) => (i) => G.S.col[i] != null || c.includes(i);
  const rooms = () => C.ROOMS.map((r, i) => i).filter((i) => C.hasRoom(G.S, i));
  function roomRow(i) {
    const S = G.S, r = C.ROOMS[i], own = C.hasRoom(S, i), n = own ? C.roomSize(S, i) : 6, c = own ? (i ? C.WIDE[S.rooms[i].lv] : C.HOUSE[S.house.lv]) : r.cost, no = own ? '' : C.roomNo(S, i); if (!own && r.need && !C.hasRoom(S, r.need)) return '';
    return `<div class="row ${no ? 'lock' : ''}">${ic('home')}<div class="t"><b>${esc(C.roomName(S, i))}${own && W3.inRoom && i === S.rm ? '<small>いま居る部屋</small>' : ''}</b><small>${own ? `広さ ${n}×${n}マス・家具${S.room.filter((o) => (o.f || 0) === i).length}点${c ? `。${n + 2}×${n + 2}マスに広げられます` : ''}` : no || r.d}</small>${c && !no ? cost(c) : ''}</div>${c && !no ? btn(own ? '広げる' : '増やす', own ? 'widen' : 'addroom', { v: i }, own ? 'alt' : 'red', !C.canPay(S, c)) : ''}</div>`;
  }
  const own = (h, w) => { const f = h[w === 'cur' ? 'cf' : 'wf'], n = C.CLOTHN[w]; return `<p class="note">${f ? '自分の布を使っています。上の色や柄を選ぶと、元に戻ります。' : `織った布や継ぎ合わせた布を${n}枚使います。`}</p><div class="btns">${btn(f ? '別の布に替える' : '布を選ぶ', 'open', { s: 'cover', w }, 'blue')}</div>`; };
  V.house = () => {
    const S = G.S, t = tb('house', 'room'), i = now(), h = C.decor(S, i), where = `<p class="note">${esc(C.roomName(S, i))}の内装です。${rooms().length > 1 ? 'ほかの部屋は、その部屋に入ってから変えます。' : ''}</p>`; let b;
    if (t === 'room') b = `<div class="btns fill">${W3.inRoom ? '' : btn('家に入る', 'enter', {}, 'red')}${rooms().length > 1 && W3.inRoom ? btn('ほかの部屋へ移る', 'open', { s: 'rooms' }, 'blue') : ''}</div>${rooms().map(roomRow).join('')}${rooms().length < C.ROOMS.length ? '<h3>部屋を増やす</h3>' : ''}${C.ROOMS.map((r, q) => (C.hasRoom(S, q) ? '' : roomRow(q))).join('')}`;
    else if (t === 'wall') b = `${where}<h3>壁の色</h3>${swatch(mine(1, 2, 13, 24, h.wall), 'wallc', h.wall)}<h3>壁の柄</h3><div class="btns">${PATTERNS.filter((p) => !p.hata).map((p) => btn(p.n, 'wallp', { v: p.i }, (h.wp || 0) === p.i ? '' : 'alt', !C.patOk(S, p))).join('')}</div>${h.wp ? `<h3>柄の色</h3>${swatch(mine(0, 1, 12, 23), 'wall2', h.wall2 || 0)}` : ''}<h3>自分の布を張る</h3>${own(h, 'wall')}<h3>床</h3><div class="btns">${W3.FLOORS.map(([n], q) => btn(n, 'floorc', { v: q }, (h.floor || 0) === q ? '' : 'alt')).join('')}</div>`;
    else if (t === 'cur') b = `${where}<div class="btns">${C.CURTAIN.map((n, q) => btn(n, 'curt', { v: q }, (h.cur || 0) === q ? '' : 'alt')).join('')}</div>${h.cur ? `<h3>色</h3>${swatch(mine(0, 1, 2, 13, 24, 36), 'curc', h.cc || 0)}` : ''}<h3>自分の布で作る</h3>${own(h, 'cur')}<p class="note">窓の所に物を掛けると、その窓とカーテンは隠れます。</p>`;
    else b = `<h3>屋根の色</h3>${swatch(mine(7, 9, 21, 26, 29, 36, 43, 1, S.house.roof), 'roof', S.house.roof)}<p class="note">見本帳にある色を使えます。</p>`;
    return { t: '家', back: 'menu', tabs: HT, b };
  };
  const paint = (k, out) => (d) => { const h = out ? G.S.house : C.decor(G.S, now()); h[k] = +(d.c != null ? d.c : d.v); if (k[0] === 'w') delete h.wf; else if (k === 'cc' || (k === 'cur' && !(h.cur > 0 && h.cur < 4))) delete h.cf; Snd.play('put'); W3.sync(); G.refresh(); }; A.roof = paint('roof', 1); A.wallc = paint('wall'); A.wall2 = paint('wall2'); A.wallp = paint('wp'); A.floorc = paint('floor'); A.curt = paint('cur'); A.curc = paint('cc');
  A.enter = () => { G.close(); G.enterRoom(true); };
  A.widen = (d) => { if (!C.widen(G.S, +d.v)) return; Snd.play('quest'); W3.sync(); G.toast(`${C.roomName(G.S, +d.v)}が広くなりました`); G.refresh(); G.hud(); };
  A.addroom = (d) => { const S = G.S, i = +d.v, n = C.addRoom(S, i); if (n == null) return Snd.play('no'); Snd.play('quest'); W3.sync(); G.close(); G.pop(`<h2>${C.ROOMS[i].n}ができました</h2><p>${C.ROOMS[i].d.replace(/に増やします|に階段を付け.*/, '')}の戸口から入れます。${n ? `戸口にかかる家具${n}点は、持ち物に戻しました。` : ''}</p>${btn('続ける', 'popok', {}, 'red')}`, 'home'); G.hud(); };
  // 部屋の一覧：移る・名前を付ける
  V.rooms = () => { const S = G.S; return { t: '部屋', back: 'house', b: rooms().map((i) => `<div class="row">${ic('home')}<div class="t"><b>${esc(C.roomName(S, i))}</b><small>${i > 2 ? '2階' : '1階'}・家具${S.room.filter((o) => (o.f || 0) === i).length}点</small></div>${i ? btn('名前', 'roomname', { v: i }, 'alt') : ''}${i === S.rm && W3.inRoom ? btn('居ます', '', {}, 'alt', 1) : btn('移る', 'toroom', { v: i }, 'blue')}</div>`).join('') + `<div class="btns fill">${W3.inRoom ? btn('外へ出る', 'leave', {}, 'alt') : ''}${btn('内装を変える', 'open', { s: 'house', t: 'wall' }, 'alt')}</div>` }; };
  A.toroom = (d) => { G.close(); if (W3.inRoom) G.toRoom(+d.v); else G.enterRoom(true, () => G.toRoom(+d.v)); }; A.leave = () => { G.close(); G.enterRoom(false); };
  A.roomname = (d) => { const i = +d.v; let named = C.roomName(G.S, i); G.ask(`<h2>部屋の名前</h2><input type="text" id="rname" maxlength="10" value="${esc(C.roomName(G.S, i))}" aria-label="部屋の名前">`, '決める', () => { G.S.rooms[i].n = named; G.refresh(); }, null, (el) => el.querySelector('input').addEventListener('input', (e) => { named = e.target.value.trim().slice(0, 10); })); };
})();
