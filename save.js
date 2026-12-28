// 農園クラフトライフ：保存。いつもこのブラウザに保存し、ログインしているときはアカウントにも保存する（画面には触らない）
//
// 別の端末で進めた続きを、古い保存で上書きしないように、この端末が最後にアカウントとそろえた時刻を LINK に覚えておく。
// ・アカウントの保存が、この端末が最後に送ったもののまま → この端末の続きで遊ぶ
// ・別の端末で進んでいて、この端末では進めていない → アカウントの続きで遊ぶ
// ・両方で進んでいる、または初めてつなぐ → どちらで続けるかを選んでもらう（'ask'）
window.Keep = (() => {
  'use strict';
  const KEY = 'watagumo-island-v1', LINK = KEY + '-link', NAME = 'farm-craft-life', WAIT = 10000, EVERY = 45000, RUSH = 6000, SMALL = 180000;
  let cloud = null, st = 'off', busy = false, hold = false, sentAt = 0, seen = 0, turn = 0, ahead = null;
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const write = (k, t) => { try { localStorage.setItem(k, t); } catch (e) { /* 使えない場合もある */ } };
  const link = (o) => write(LINK, JSON.stringify(Object.assign(read(LINK) || {}, o)));
  const lim = (p) => { let t; return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => no(new Error('timeout')), WAIT); })]).finally(() => clearTimeout(t)); };
  const local = () => { const s = read(KEY); return s && s.isl ? s : null; };

  // 保存先：公開サイトでは Google でログインしたアカウント（cloud.js）、Claude で開いたときは Claude のアカウント
  async function open() {
    const c = window.SiteCloud;
    if (c) { const ref = await c.open(NAME); return ref && { ref, id: 'g:' + c.id() }; }
    if (!window.claude || !window.claude.use) return null;
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]), id = db && user && await user.id();
    return id ? { ref: db.doc('data/users/' + id + '/watagumo'), id: 'c:' + id } : null;
  }
  function decide(lo, far, at, id) {
    if (!far) return 'local'; if (!lo) return 'far';
    const l = read(LINK);
    if (at === lo.at || (l && l.id === id && (at === l.at || at === l.sent))) return 'local';
    if (l && l.id === id) return lo.at - l.at > SMALL ? 'ask' : 'far';
    return id[0] === 'c' ? (at > (lo.at || 0) ? 'far' : 'local') : 'ask';
  }
  // アカウントの保存を調べる。{ how: 'local'|'far'|'ask', s: アカウントの保存, done() } を返す。done() を呼ぶまで、アカウントには書き込まない
  async function connect(lo) {
    const my = ++turn; hold = true; st = 'wait';
    try {
      const c = cloud || await lim(open()); if (my !== turn) return null; if (!c) { st = 'off'; hold = false; return null; }
      const sn = await lim(c.ref.get()); if (my !== turn) return null;
      if (!sn.exists && sn.metadata && sn.metadata.fromCache) throw new Error('unknown');
      const d = sn.exists ? sn.data() : null, s = d ? JSON.parse(d.save) : null; if (d && !(s && s.isl)) throw new Error('broken');
      cloud = c; st = 'on';
      return { how: decide(lo, s, d ? d.at : 0, c.id), s, done() { if (my !== turn) return; link({ id: c.id, at: d ? d.at : 0, sent: 0 }); sentAt = 0; seen = Date.now(); hold = false; } };
    } catch (e) { if (my === turn) { st = 'bad'; hold = false; cloud = null; } return null; }
  }
  function close() { turn++; cloud = null; st = 'off'; hold = false; sentAt = 0; }

  // 書き込む前に、別の端末で進んでいないかを確かめる（開いたままの端末が、進んだ続きを上書きしないように）。
  // 画面を閉じるときは時間がないので、1分以内に確かめてあればそのまま書く
  async function push(t, at, rush) {
    const c = cloud; busy = true; sentAt = at;
    try {
      if (!rush || at - seen > 60000) { const sn = await lim(c.ref.get()), l = read(LINK) || {}, d = sn.exists ? sn.data() : null; if (c !== cloud || hold) return; if (d && d.at !== l.at && d.at !== l.sent) { if (ahead) setTimeout(ahead, 0); return; } }
      seen = at; link({ sent: at }); await c.ref.set({ save: t, at }); if (c === cloud) { link({ at }); st = 'on'; }
    } catch (e) { if (c === cloud) st = 'bad'; } finally { busy = false; }
  }
  // rush：画面を閉じるときなど。アカウントへの保存は、ふだんは45秒に1回まで（無料の範囲で長く使えるように）
  function put(S, rush) {
    S.at = Date.now(); const t = JSON.stringify(S); write(KEY, t);
    if (cloud && !hold && !busy && S.at - sentAt > (rush ? RUSH : EVERY)) push(t, S.at, rush);
  }
  const flush = (S) => { if (!cloud || hold) return Promise.resolve(); S.at = Date.now(); const t = JSON.stringify(S); write(KEY, t); return lim(push(t, S.at, true)).catch(() => {}); };
  // アカウントの保存に入れかえて、開き直す前に呼ぶ
  const replace = (s) => write(KEY, JSON.stringify(s));

  const msg = () => { const c = window.SiteCloud, w = c ? 'Googleアカウント' : 'Claudeアカウント'; return { off: '保存先：このブラウザ' + (c ? '。ログインすると、別の端末でも続きから遊べます。' : ''), wait: '保存先を確かめています', on: `保存先：このブラウザと、あなたの${w}。別の端末でも続きから遊べます。`, bad: `${w}に保存できませんでした。このブラウザには保存しています。` }[st]; };
  return { local, connect, close, put, flush, replace, msg, off: () => !cloud, onAhead: (f) => { ahead = f; } };
})();
