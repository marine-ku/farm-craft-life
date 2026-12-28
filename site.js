// 公開サイトだけで使う：ホーム画面のアプリ（sw.js の登録・追加の案内）と、新しい版の確かめ・更新の記録
window.Site = (() => {
  'use strict';
  const app = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const day = (at) => { const m = at.match(/^(\d+)-(\d+)-(\d+)T(\d+:\d+)/); return `${m[1]}年${+m[2]}月${+m[3]}日 ${m[4]}`; }, log = window.GAME_UPDATES || [];
  let ask = null, fresh = false, shown = null, hid = 0;
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ask = e; });
  addEventListener('appinstalled', () => { ask = null; });
  // しばらく裏にいたあと戻ってきたら、サーバーのページが新しくなっているかを小さな問い合わせ（HEAD）で確かめる。
  // 最初の画面なら読み込み直し、遊んでいる途中なら知らせるだけにする（onUpdate。ui.js が決める）
  const version = () => fetch('./', { method: 'HEAD', cache: 'no-cache' }).then((r) => (r.ok ? r.headers.get('last-modified') || r.headers.get('etag') : null)).catch(() => null);
  addEventListener('load', () => { version().then((v) => { shown = shown || v; }); });
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden) { hid = Date.now(); return; }
    if (fresh || !hid || Date.now() - hid < 60000 || navigator.onLine === false) return;
    hid = 0; const v = await version(); if (!v) return;
    if (shown && v !== shown) { fresh = true; if (me.onUpdate) me.onUpdate(); } else shown = v;
  });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => { document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); }); }).catch(() => {});
  const me = {
    onUpdate: null,
    version: () => (log[0] ? `最終更新 ${day(log[0].at)}` : ''),
    async install() { if (!ask) return; const p = ask; ask = null; p.prompt(); await p.userChoice.catch(() => {}); },
    // 設定の画面に出す部分
    html: (btn) => `<h3>更新</h3>${fresh ? `<p class="note">新しい版があります。今の状態を保存してから、読み込み直します。</p>${btn('新しい版に更新する', 'siteup', {}, 'red')}` : ''}${log.slice(0, 3).map((x) => `<p class="note">${day(x.at)}<br>${x.note}</p>`).join('')}` + (app ? '' : `<h3>アプリとして使う</h3><p class="note">ホーム画面に追加すると、画面いっぱいで開けます。一度開いておけば、電波がない所でも遊べます。</p>${ask ? btn('ホーム画面に追加する', 'install') : ''}<p class="note">iPhone・iPad：Safari で開き、共有ボタン（四角から上向きの矢印）→「ホーム画面に追加」→「追加」。Safari とは保存が別々になるので、続きから遊ぶにはログインしてください。</p><p class="note">Android：Chrome で開き、右上の「︙」→「ホーム画面に追加」</p>`)
  };
  return me;
})();
