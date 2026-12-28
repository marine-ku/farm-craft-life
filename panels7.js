// 農園クラフトライフ：写真のアルバムと、額に入れて飾る画面。アルバムはこの端末だけに置き、額に入れた写真は小さくして島の保存に含める
(() => {
  'use strict';
  const { PLACE } = D, G = window.G, A = G.A, V = G.V, base = C.base, { esc, btn, ic, nm } = G, MAX = 60, FRAMES = 10;

  // ---------- しまう所 ----------  使えない所（保存を許さない画面など）では、開いている間だけ覚える
  let db = null, tried = null; const mem = new Map();
  const open = () => tried || (tried = new Promise((ok) => { try { const r = indexedDB.open('farm-craft-life-album', 1); r.onupgradeneeded = () => r.result.createObjectStore('p', { keyPath: 'id' }); r.onsuccess = () => { db = r.result; ok(); }; r.onerror = r.onblocked = () => ok(); } catch (e) { ok(); } }));
  const run = async (mode, f) => { await open(); if (!db) return null; return new Promise((ok) => { try { const t = db.transaction('p', mode), r = f(t.objectStore('p')); t.oncomplete = () => ok(r.result === undefined ? true : r.result); t.onerror = t.onabort = () => ok(null); } catch (e) { ok(null); } }); };
  const list = async () => ((await run('readonly', (s) => s.getAll())) || []).concat([...mem.values()]).sort((a, b) => b.id - a.id);
  const put = async (p) => { if (!(await run('readwrite', (s) => s.put(p)))) mem.set(p.id, p); }, del = async (id) => { mem.delete(id); await run('readwrite', (s) => s.delete(id)); };
  // 縦横の比に合わせて真ん中を切り出し、縮める
  const shrink = (src, w, h, q) => new Promise((ok, no) => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'), a = im.width / im.height, W = w || Math.round(Math.min(900, im.width, 900 * a)), H = h || Math.round(W / a), k = Math.max(W / im.width, H / im.height); c.width = W; c.height = H; c.getContext('2d').drawImage(im, (W - im.width * k) / 2, (H - im.height * k) / 2, im.width * k, im.height * k); ok(c.toDataURL('image/jpeg', q)); }; im.onerror = no; im.src = src; });

  // ---------- アルバム ----------
  let L = [], sel = null, frame = null, ready = false; const load = async () => { L = await list(); ready = true; if (['album', 'frame'].includes(G.sheet())) G.refresh(); };
  const day = (p) => { const d = new Date(p.id); return `${d.getMonth() + 1}月${d.getDate()}日`; }, grid = (a) => (L.length ? `<div class="grid ph">${L.map((p) => `<button type="button" class="cell" data-a="${a}" data-i="${p.id}"><img src="${p.u}" alt="${day(p)}の写真"><span>${day(p)}</span></button>`).join('')}</div>` : `<p class="note">${ready ? 'まだ写真がありません。' : '読み込んでいます。'}</p>`), at = (d) => L.find((p) => p.id === +d.i);
  V.album = () => { if (!ready) load(); return { t: '写真', back: 'menu', b: `<div class="btns fill">${btn('写真を撮る', 'photo', {}, 'red')}</div>${grid('phview')}<p class="note">${MAX}枚まで、この端末に残ります（${L.length}枚）。「写真の額」「大きな額」「写真立て」を部屋に置いてタップすると、写真を飾れます。</p>` }; };
  G.keepPhoto = async (u) => { const p = { id: Date.now(), u: await shrink(u, 0, 0, 0.82) }; await put(p); await list().then(async (l) => { for (const q of l.slice(MAX)) await del(q.id); }); await load(); return !mem.has(p.id); };
  A.phview = (d) => { sel = at(d); if (sel) G.open('photo1'); };
  V.photo1 = () => { if (!sel) return V.album(); return { t: day(sel), back: 'album', b: `<img class="big" src="${sel.u}" alt="${day(sel)}の写真"><div class="btns fill"><a class="btn blue" href="${sel.u}" download="farm-${sel.id}.jpg">端末に保存</a>${btn('消す', 'phdel', {}, 'alt')}</div><p class="note">保存できないときは、画像を長押し（パソコンでは右クリック）してください。</p>` }; };
  A.phdel = () => G.ask('<h2>この写真を消しますか？</h2><p>アルバムから消えます。額に入れた分は残ります。</p>', '消す', async () => { await del(sel.id); sel = null; await load(); G.open('album'); });

  // ---------- 額 ----------
  G.frameUp = (o) => { frame = o; load(); G.open('frame'); };
  V.frame = () => { const o = frame; if (!o || !G.S.room.concat(G.S.isl).includes(o)) return V.album(); return { t: esc(nm(o.k)), b: `${o.ph ? `<img class="big" src="${o.ph}" alt="飾っている写真"><div class="btns fill">${btn('写真を外す', 'phout', {}, 'alt')}</div>` : `<div class="bigic">${ic(o.k)}</div>`}<h3>飾る写真を選ぶ</h3>${grid('phin')}${L.length ? '' : `<div class="btns fill">${btn('写真を撮る', 'photo', {}, 'red')}</div>`}<p class="note">写真は、額の形に合わせて真ん中が切り出されます。片づけると、額から外れます。</p>` }; };
  A.phin = async (d) => {
    const p = at(d), o = frame, S = G.S; if (!p || !o) return; if (!o.ph && S.room.concat(S.isl).filter((q) => q.ph).length >= FRAMES) { Snd.play('no'); return G.toast(`写真を飾れる額は、${FRAMES}個までです`); }
    const [w, h] = PLACE[base(o.k)].pic, H = w > 1 ? 160 : 132; o.ph = await shrink(p.u, Math.round(H * w / h), H, 0.74); Snd.play('put'); W3.sync(); G.save(1); G.refresh();
  };
  A.phout = () => { delete frame.ph; Snd.play('close'); W3.sync(); G.refresh(); };
})();
