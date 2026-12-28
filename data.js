// 農園クラフトライフ：品物のデータ（作物・木・動物・設備・家具・服・作り方・魚・虫・土地・色・もよう・道具）
(() => {
  'use strict';
  const I = {};            // すべての持ちもの  id -> {id,n,c,p,m}   c:種類 p:売値 m:絵の作り方
  const add = (id, n, c, p, m, x) => (I[id] = Object.assign({ id, n, c, p, m }, x));

  // ---------- 作物：[id, 名前, レベル, 種の値段, 育つ秒数, 売値, 旬(0春1夏2秋3冬), 形, 色, 葉の色] ----------
  const CROPS = {};
  [
    ['kabu', 'カブ', 1, 8, 40, 12, 3, 'root', '#fbf6f2', '#6fbf4e'],
    ['bokuso', '牧草', 1, 4, 30, 5, 0, 'grass', '#8fd05a', '#8fd05a'],
    ['ninjin', '人参', 2, 12, 60, 17, 2, 'root', '#ff8a34', '#5fb04a'],
    ['komugi', '小麦', 2, 10, 75, 15, 0, 'grain', '#ecc35a', '#d9b454'],
    ['ichigo', '苺', 3, 18, 100, 24, 0, 'bush', '#f0384f', '#5cae4c'],
    ['marigold', 'マリーゴールド', 4, 16, 90, 20, 1, 'flower', '#ffb21e', '#5da04a'],
    ['jaga', 'じゃがいも', 4, 18, 130, 26, 0, 'root', '#d8b078', '#57a045'],
    ['wata', '綿', 5, 20, 150, 28, 2, 'bush', '#ffffff', '#7a9c4c'],
    ['tomato', 'トマト', 5, 22, 150, 30, 1, 'stake', '#ee3b2c', '#4f9c40'],
    ['akane', '茜', 6, 18, 140, 26, 2, 'flower', '#d63a3a', '#6d9a48'],
    ['satokibi', 'さとうきび', 6, 20, 170, 28, 1, 'tall', '#b8d977', '#7dbb55'],
    ['corn', 'とうもろこし', 7, 26, 200, 36, 1, 'tall', '#ffd84a', '#63aa48'],
    ['tulip', 'チューリップ', 7, 24, 160, 32, 0, 'flower', '#ff7aa8', '#5aa84c'],
    ['ai', '藍', 8, 24, 180, 34, 1, 'flower', '#3d62c4', '#4d8f58'],
    ['kyabetsu', 'キャベツ', 9, 28, 220, 40, 0, 'ball', '#a9dc7a', '#79bf56'],
    ['cosmos', 'コスモス', 9, 26, 190, 36, 2, 'flower', '#f6a0d2', '#69aa58'],
    ['tamanegi', '玉ねぎ', 10, 28, 230, 40, 1, 'root', '#e3a85c', '#6cb254'],
    ['lavender', 'ラベンダー', 10, 30, 220, 42, 1, 'flower', '#9a6fd6', '#7ea56e'],
    ['kabocha', '南瓜', 11, 34, 280, 50, 2, 'ball', '#f08a24', '#5a9a42'],
    ['himawari', '向日葵', 12, 34, 260, 48, 1, 'sun', '#ffc928', '#5fa648'],
    ['ine', '稲', 13, 32, 300, 46, 2, 'grain', '#e8d27a', '#a9c65a'],
    ['nasu', '茄子', 14, 36, 300, 54, 1, 'stake', '#5a3a8c', '#5c9a4c'],
    ['daizu', '大豆', 15, 34, 320, 50, 2, 'bush', '#d8d080', '#6fae4e'],
    ['ama', '亜麻', 16, 38, 330, 56, 0, 'flower', '#8fb4f2', '#8aaa62'],
    ['budou', '葡萄', 17, 44, 380, 66, 2, 'stake', '#7b46b4', '#6aa84a'],
    ['bara', '薔薇', 18, 48, 380, 72, 0, 'flower', '#e8315b', '#3f8a44'],
    ['togarashi', '唐辛子', 19, 44, 360, 66, 1, 'stake', '#e5281f', '#4d9a40'],
    ['suika', '西瓜', 20, 56, 460, 84, 1, 'ball', '#3f9c48', '#67ac4c'],
    ['cha', '茶葉', 21, 50, 420, 74, 0, 'grass', '#4f9a4a', '#4f9a4a'],
    ['hakusai', '白菜', 23, 54, 460, 82, 3, 'ball', '#e4f0b0', '#a5d46e'],
    ['melon', 'メロン', 26, 72, 600, 112, 1, 'ball', '#b9dd9a', '#6cae52'],
    ['yukibana', '雪花草', 28, 76, 600, 118, 3, 'flower', '#dff2ff', '#9cc9c0'],
    ['nijiso', '彩雲草', 32, 100, 780, 160, 0, 'flower', '#ff9ad0', '#7cc4b0']
  ].forEach(([id, n, lv, cost, t, p, se, form, col, leaf]) => {
    CROPS[id] = { id, n, lv, cost, t, p, se, form, col, leaf, xp: Math.round(2 + t / 32) };
    add(id, n, 'crop', p, ['crop', form, col, leaf]);
    add('s_' + id, n + 'の種', 'seed', Math.floor(cost / 3), ['seed', id], { crop: id, buy: cost, lv });
  });

  // ---------- 木：[id, 名前, レベル, 苗の値段, 植えてから初めて実る前までの秒, そのあと実る間隔の秒, とれる物, 名前, 売値, 個数, 形, 実の色, 葉の色(春夏秋冬)] ----------
  const TREES = {};
  const G = ['#7ccb5c', '#5fb548', '#d98f3a', '#cfe0e6'], EV = ['#5aa650', '#4c9a48', '#4a9148', '#7fa892'];
  [
    ['ringo', '林檎の木', 3, 90, 300, 240, 'ringo', '林檎', 22, 3, 'round', '#ee3a3a', G],
    ['sakuranbo', 'さくらんぼの木', 6, 140, 480, 300, 'sakuranbo', 'さくらんぼ', 28, 4, 'round', '#e8264a', ['#ffd0de', '#64b850', '#e0913e', '#d6e2e8']],
    ['mikan', '蜜柑の木', 8, 180, 600, 360, 'mikan', '蜜柑', 32, 4, 'round', '#ff9a24', EV],
    ['momo', '桃の木', 11, 260, 720, 480, 'momo', '桃', 42, 4, 'round', '#ffa3a8', ['#ffb7cf', '#74bf58', '#e09a48', '#d6e2e8']],
    ['kuwa', '桑の木', 12, 260, 600, 300, 'kuwanoha', '桑の葉', 20, 5, 'round', '#5b2a6e', ['#8fd66a', '#6fc052', '#c9b04a', '#cfdcd6']],
    ['lemon', 'レモンの木', 13, 300, 900, 600, 'lemon', 'レモン', 46, 5, 'round', '#ffe03a', EV],
    ['kuri', '栗の木', 14, 320, 1200, 900, 'kuri', '栗', 48, 7, 'round', '#8a5228', G],
    ['yashi', 'ココヤシ', 15, 340, 1200, 900, 'yashi', '椰子の実', 52, 6, 'palm', '#7a4c28', ['#6cbf50', '#5cb548', '#6ab04c', '#7ab070']],
    ['olive', 'オリーブの木', 16, 360, 1200, 900, 'olive', 'オリーブ', 46, 8, 'round', '#5d6b2c', ['#a5bf7c', '#98b470', '#98ae70', '#a9b9a0']],
    ['kaki', '柿の木', 18, 420, 1500, 1200, 'kaki', '柿', 58, 8, 'round', '#f27a22', ['#86c95e', '#64b04a', '#e06a34', '#d6e0e4']],
    ['banana', 'バナナの木', 20, 480, 1500, 1200, 'banana', 'バナナ', 62, 8, 'palm', '#ffdf3e', ['#7ccc54', '#6cc04c', '#76bc50', '#82b878']],
    ['cacao', 'カカオの木', 22, 560, 1800, 1800, 'cacao', 'カカオ', 74, 12, 'round', '#8c4a26', EV],
    ['ume', '梅の木', 5, 120, 420, 300, 'ume', '梅', 20, 5, 'round', '#b8c94a', ['#ffe3ec', '#74bf58', '#d9a048', '#d6e2e8']],
    ['nashi', '梨の木', 9, 200, 600, 420, 'nashi', '梨', 34, 4, 'round', '#dcc46a', ['#f4faf0', '#6cbc50', '#dc9a3c', '#cfe0e6']],
    ['ichijiku', '無花果の木', 15, 340, 900, 720, 'ichijiku', '無花果', 44, 6, 'round', '#7d4a6e', G],
    ['biwa', '枇杷の木', 17, 400, 1200, 900, 'biwa', '枇杷', 48, 7, 'round', '#ffb84a', EV],
    ['coffee', 'コーヒーの木', 25, 640, 1800, 1800, 'coffee', 'コーヒー豆', 82, 12, 'round', '#c22a2a', EV]
  ].forEach(([id, n, lv, cost, grow, t, out, on, p, q, form, col, leaf]) => {
    TREES['t_' + id] = { id: 't_' + id, n, lv, cost, grow, t, out, q, form, col, leaf, xp: Math.round(3 + p * q / 24) };
    add(out, on, 'fruit', p, ['fruit', out, col]);
    add('t_' + id, n, 'tree', Math.floor(cost / 3), ['place'], { buy: cost, lv });
  });
  [ // 実のならない木（花びらや葉が落ちる）
    ['sakura', '桜', 7, 160, 'hanabira', 'round', ['#ffbcd4', '#7cc45c', '#d9804a', '#e6dfe6']],
    ['momiji', '楓', 10, 190, null, 'round', ['#a4d468', '#74bc50', '#e0452e', '#d8dce0']],
    ['icho', '銀杏', 13, 220, null, 'tallr', ['#b4d968', '#8cc850', '#ffd036', '#dce0d8']],
    ['matsu', '松', 9, 170, null, 'pine', ['#4c9858', '#44904f', '#478f50', '#6c9f86']],
    ['momi', '樅', 12, 210, null, 'cone', ['#3f8f60', '#3a8858', '#3c8658', '#8fc0b8']],
    ['yanagi', '柳', 19, 300, null, 'weep', ['#a9d86a', '#8fc858', '#c9c050', '#b9ccb4']]
  ].forEach(([id, n, lv, cost, out, form, leaf]) => {
    TREES['t_' + id] = { id: 't_' + id, n, lv, cost, grow: 120, t: 200, out, q: 3, form, col: null, leaf, xp: 6 };
    add('t_' + id, n, 'tree', Math.floor(cost / 3), ['place'], { buy: cost, lv });
  });

  // ---------- 動物：[id, 名前, レベル, 値段, 秒, とれる物, 名前, 売値, 絵, えさ] ----------
  const ANIMALS = {};
  [
    ['niwatori', '鶏', 2, 120, 90, 'tamago', '卵', 22, ['egg', '#fff3e0'], { bokuso: 1 }],
    ['hitsuji', '羊', 3, 260, 130, 'wool', '羊毛', 34, ['puff', '#fff8ec'], { bokuso: 2 }],
    ['ushi', '牛', 7, 480, 180, 'milk', '牛乳', 44, ['milk', '牛乳'], { bokuso: 3 }],
    ['ahiru', 'アヒル', 9, 420, 190, 'hane', '羽毛', 40, ['feather', '#ffffff'], { komugi: 1 }],
    ['usagi', 'アンゴラ兎', 11, 560, 220, 'angora', 'アンゴラ', 58, ['puff', '#ffe9ee'], { ninjin: 1 }],
    ['yagi', '山羊', 14, 700, 260, 'yagimilk', '山羊乳', 66, ['milk', '#fff2d8'], { bokuso: 3 }],
    ['alpaca', 'アルパカ', 17, 980, 300, 'alpacake', 'アルパカ毛', 84, ['puff', '#e8c49a'], { bokuso: 4 }],
    ['buta', '豚', 20, 1100, 330, 'truffle', 'トリュフ', 96, ['truffle', '#4a382e'], { jaga: 1 }],
    ['kumohitsuji', '雲羊', 30, 3600, 480, 'kumoke', '雲毛', 170, ['puff', '#dcefff'], { nijiso: 1 }]
  ].forEach(([id, n, lv, cost, t, out, on, p, m, feed]) => {
    ANIMALS['a_' + id] = { id: 'a_' + id, n, lv, cost, t, out, feed, xp: Math.round(5 + t / 22) };
    add(out, on, 'animalp', p, m);
    add('a_' + id, n, 'animal', Math.floor(cost / 3), ['place'], { buy: cost, lv });
  });
  ANIMALS.a_inu = { id: 'a_inu', n: '犬', lv: 5, cost: 400, t: 240, out: null, feed: null, xp: 8, pet: true };
  add('a_inu', '犬', 'animal', 130, ['place'], { buy: 400, lv: 5 });
  ANIMALS.a_hachi = { id: 'a_hachi', n: '蜜蜂の巣箱', lv: 8, cost: 380, t: 200, out: 'hachimitsu', feed: null, xp: 14, still: true };
  add('hachimitsu', '蜂蜜', 'animalp', 48, ['jar', '#ffb52a']);
  add('a_hachi', '蜜蜂の巣箱', 'animal', 126, ['place'], { buy: 380, lv: 8 });

  // 毛色：0は種ごとのふつうの色、1黒 2茶 3焦茶 4灰 5亜麻 6銀。番号に8を足すと、まだら
  const COAT = { N: ['白', '黒', '茶', '焦茶', '灰', '亜麻色', '銀'], C: ['#fffaf0', '#4d484c', '#a8714a', '#6e4c3b', '#aaa8a8', '#dfc79e', '#d3dbe6'], sp: {
    a_hitsuji: {}, a_niwatori: {}, a_ahiru: {}, a_usagi: { c: ['#fff0ee'] }, a_yagi: { n: ['生成り'], c: ['#f8efe0'] }, a_ushi: { n: ['白黒'], c: ['#fffdf8'], z: '白茶' }, a_alpaca: { n: ['淡茶'], c: ['#eccda2'] }, a_buta: { n: ['桃色'], c: ['#ffc2bd'] },
    a_inu: { n: ['薄茶'], c: ['#e8b06a'] }, a_kumohitsuji: { n: ['白雲', '夜雲', '茜雲', '宵雲', '雨雲', '朝雲', '彩雲'], c: ['#e2f1ff', '#6f7fae', '#f0b795', '#a78bbd', '#b4bfcc', '#f5e3ae', '#b5e6d6'] }
  } };
  const coatN = (id, c) => { const s = COAT.sp[id] || {}, i = c % 8; return c === 8 && s.z ? s.z : ((s.n && s.n[i]) || COAT.N[i]) + (c > 7 ? 'まだら' : ''); }, coatC = (id, c) => { const s = COAT.sp[id] || {}, i = c % 8; return (s.c && s.c[i]) || COAT.C[i]; };
  Object.assign(COAT, { name: coatN, color: coatC });

  // ---------- 拾いもの・材料 ----------
  [
    ['eda', '枝', 3, ['stick', '#9a6b42']], ['mokuzai', '木材', 8, ['log', '#a87345']], ['ishi', '石', 6, ['rock', '#a7adb5']],
    ['nendo', '粘土', 8, ['rock', '#c58a64']], ['kusa', '草', 2, ['tuft', '#7cc450']], ['suna', '砂', 4, ['heap', '#f0dca2']],
    ['tetsu', '鉄鉱石', 18, ['ore', '#c98a5c']], ['kin', '金鉱石', 60, ['ore', '#ffce3a']], ['hoseki', '星晶', 120, ['gem', '#ffe98a']],
    ['yomogi', 'よもぎ', 8, ['tuft', '#5f9c58']], ['donguri', 'どんぐり', 6, ['nut', '#a86a34']], ['hanabira', '花びら', 10, ['petal', '#ffb3cd']],
    ['kinoko', 'きのこ', 16, ['shroom', '#d9623c']], ['kinomi', '木の実', 12, ['berry', '#5a58c4']], ['takenoko', '筍', 22, ['cone', '#c49a5c']],
    ['kaigara', '貝殻', 10, ['shell', '#ffd6c8']], ['sakuragai', '桜貝', 24, ['shell', '#ff9fb8']], ['kaiso', '海藻', 12, ['tuft', '#3f7d5a']], ['sango', '珊瑚', 34, ['coral', '#ff7a6c']],
    ['nobana', '野の花', 7, ['petal', '#fff2a8']], ['yunohana', '湯の花', 26, ['heap', '#f4f0d0']], ['shio', '塩', 14, ['heap', '#ffffff']]
  ].forEach(([id, n, p, m]) => add(id, n, 'mat', p, m));

  // ---------- 染料 ----------
  const DYES = { d_aka: '#d2323a', d_ki: '#f7c325', d_ao: '#2d62c0', d_murasaki: '#8650c0', d_momo: '#f77fae', d_midori: '#4f9c4a', d_cha: '#7d4d2b', d_kuro: '#2b2a30', d_shiro: '#ffffff' };

  // ---------- 加工する設備：[id, 名前, レベル, 値段, 幅, 奥行き, 説明] ----------
  const STATIONS = {};
  [
    ['s_sagyo', '作業台', 1, 60, 2, 1, '木や石を加工し、道具と家具を作ります'],
    ['s_ito', '糸車', 3, 180, 1, 1, '羊毛や綿を紡いで糸にします'],
    ['s_hata', '織機', 4, 280, 2, 1, '糸を織って布にします'],
    ['s_mishin', 'ミシン', 4, 320, 2, 1, '布を仕立てて、服や小物にします'],
    ['s_oke', '染め桶', 4, 220, 1, 1, '糸・布・服を、染液に漬けて染めます。家の中に置ける大きさです'],
    ['s_some', '染め釜', 5, 300, 2, 2, '草木から染料をとり、服や家具を染めます'],
    ['s_kama', 'かまど', 2, 150, 2, 1, '火を使う料理全般を作ります'],
    ['s_usu', '石臼', 3, 200, 1, 1, '粉を挽き、油や砂糖を搾ります'],
    ['s_hoshi', '干し台', 4, 220, 2, 1, '魚・果物・きのこを天日に干して、保存のきく食材にします'],
    ['s_bin', '瓶詰め台', 6, 360, 2, 1, '果物を搾り、漬物・シロップ・ソースを瓶に詰めます'],
    ['s_kun', '燻製小屋', 11, 640, 1, 1, '木の煙で、魚・卵・チーズを燻します'],
    ['s_milk', '乳工房', 8, 520, 2, 1, '乳からバターやチーズを作ります'],
    ['s_ro', '焼き窯', 9, 560, 2, 2, '炭・煉瓦・硝子・鉄を焼きます'],
    ['s_kaiko', '蚕棚', 12, 700, 1, 1, '桑の葉で蚕を育て、繭をとります'],
    ['s_taru', '仕込み樽', 15, 760, 1, 1, '味噌・醤油・酒を仕込みます']
  ].forEach(([id, n, lv, cost, w, d, desc]) => { STATIONS[id] = { id, n, lv, cost, w, d, desc }; add(id, n, 'station', Math.floor(cost / 3), ['place'], { buy: cost, lv }); });

  // ---------- 置けるもの（家具・かざり）：[id, 名前, 分類, レベル, 値段(0は作るだけ), 幅, 奥行き, 色を変えられるか] ----------
  // 分類 out:庭 in:部屋 both:どちらも floor:地面に敷く  通れるものは pass
  const PLACE = {};
  const pl = (id, n, a, lv, buy, w, d, fab, x) => { PLACE[id] = Object.assign({ id, n, a, lv, buy, w, d, fab: !!fab, pass: a === 'floor' || a === 'rug' }, x); add(id, n, 'place', buy ? Math.floor(buy / 3) : 40, ['place'], { lv, buy }); };
  pl('hatake', '畑', 'floor', 1, 20, 1, 1, 0, { kind: 'field' });
  pl('f_ki', '木の柵', 'out', 1, 8, 1, 1, 0, { fence: 1 });
  pl('f_shiro', '白い柵', 'out', 4, 14, 1, 1, 0, { fence: 1 });
  pl('f_ishi', '石垣', 'out', 9, 20, 1, 1, 0, { fence: 1 });
  pl('f_ikegaki', '生垣', 'out', 6, 18, 1, 1, 0, { fence: 1 });
  pl('p_tsuchi', '土の道', 'floor', 1, 4, 1, 1); pl('p_ishi', '石畳', 'floor', 3, 8, 1, 1); pl('p_renga', '煉瓦の道', 'floor', 6, 12, 1, 1); pl('p_ki', '木道', 'floor', 5, 10, 1, 1); pl('p_shiro', '白タイル', 'floor', 12, 16, 1, 1); pl('p_hana', '花の小径', 'floor', 8, 18, 1, 1); pl('p_clover', 'クローバー', 'floor', 4, 10, 1, 1);
  pl('kadan', '花壇', 'out', 2, 40, 1, 1, 1); pl('hachiue', '鉢植え', 'both', 1, 24, 1, 1, 1); pl('bench', 'ベンチ', 'out', 3, 90, 2, 1, 1, { sit: 1 }); pl('gtable', 'ガーデンテーブル', 'out', 4, 110, 1, 1); pl('gchair', 'ガーデンチェア', 'out', 4, 60, 1, 1, 1, { sit: 1 }); pl('parasol', 'パラソル', 'out', 6, 160, 2, 2, 1);
  pl('gaito', '街灯', 'out', 5, 130, 1, 1, 0, { light: 1 }); pl('lantern', 'ランタン', 'both', 3, 60, 1, 1, 0, { light: 1 }); pl('takibi', '焚き火', 'out', 4, 0, 1, 1, 0, { light: 1 }); pl('toro', '石灯籠', 'out', 13, 220, 1, 1, 0, { light: 1 });
  pl('kakashi', '案山子', 'out', 2, 0, 1, 1, 1); pl('sprinkler', '散水器', 'out', 9, 0, 1, 1); pl('ido', '井戸', 'out', 7, 280, 2, 2); pl('fusha', '風車', 'out', 14, 900, 2, 2, 1); pl('funsui', '噴水', 'out', 18, 1200, 3, 3); pl('taru', '樽', 'both', 2, 30, 1, 1); pl('kibako', '木箱', 'both', 1, 20, 1, 1); pl('teguruma', '花の手押し車', 'out', 6, 0, 2, 1, 1);
  pl('arch', '花のアーチ', 'out', 10, 0, 3, 1, 1, { pass: true }); pl('buranko', 'ブランコ', 'out', 8, 0, 2, 1, 1, { sit: 1 }); pl('suberidai', '薪棚', 'out', 11, 480, 2, 3, 1); pl('tent', 'テント', 'out', 5, 240, 2, 2, 1); pl('hammock', 'ハンモック', 'out', 9, 0, 3, 1, 1); pl('subako', '鳥の巣箱', 'out', 4, 0, 1, 1); pl('kanban', '木の看板', 'out', 1, 20, 1, 1); pl('yubin', '郵便受け', 'out', 3, 80, 1, 1, 1);
  pl('azumaya', '東屋', 'out', 21, 1500, 3, 3, 1, { pass: true }); pl('kikyu', '観測気球', 'out', 24, 2400, 2, 2, 1); pl('kane', '時の鐘', 'out', 26, 2000, 1, 1); pl('ike', '庭池', 'out', 12, 520, 3, 3); pl('zou_hitsuji', '羊の石像', 'out', 16, 0, 2, 2); pl('yukidaruma', '雪だるま', 'out', 7, 0, 1, 1, 1); pl('kumo_isu', '雲毛のソファ', 'both', 31, 0, 2, 1, 1, { sit: 1 });
  pl('bed', 'ベッド', 'in', 1, 120, 2, 3, 1, { bed: 1 }); pl('kinoisu', '木の椅子', 'both', 1, 24, 1, 1, 1, { sit: 1 }); pl('kinotable', '木の卓', 'both', 1, 40, 2, 1); pl('sofa', 'ソファ', 'in', 6, 0, 2, 1, 1, { sit: 1 }); pl('tansu', '箪笥', 'in', 3, 90, 2, 1); pl('hondana', '本棚', 'in', 4, 110, 2, 1); pl('lamp', 'フロアランプ', 'in', 5, 100, 1, 1, 1, { light: 1 });
  pl('rug_maru', '丸い敷物', 'rug', 4, 0, 3, 3, 1); pl('rug_shikaku', '四角い敷物', 'rug', 5, 0, 4, 3, 1); pl('rug_hitsuji', '羊毛の敷物', 'rug', 10, 0, 2, 2); pl('danro', '暖炉', 'in', 13, 700, 2, 1, 0, { light: 1 }); pl('kagami', '姿見', 'in', 5, 120, 1, 1, 0, { mirror: 1 }); pl('kusabana', '観葉植物', 'both', 3, 50, 1, 1); pl('tokei', '古時計', 'in', 10, 320, 1, 1);
  pl('piano', 'ピアノ', 'in', 19, 1600, 2, 2, 0, { piano: 1 }); pl('kotatsu', '炬燵', 'in', 11, 0, 2, 2, 1); pl('cushion', 'クッション', 'both', 5, 0, 1, 1, 1, { sit: 1 }); pl('nui_hitsuji', '羊毛の置物', 'both', 6, 0, 1, 1, 1); pl('nui_kuma', '木彫りの熊', 'both', 8, 0, 1, 1, 1); pl('suiso', '水槽', 'in', 9, 360, 2, 1); pl('tsukue', '書き物机', 'in', 7, 160, 2, 1); pl('tana', '飾り棚', 'in', 8, 170, 2, 1); pl('chabudai', 'ちゃぶ台', 'in', 9, 110, 2, 2); pl('kitchen', '台所', 'in', 12, 420, 3, 1); pl('ofuro', '檜風呂', 'in', 15, 620, 2, 2); pl('tentsuki', '天蓋ベッド', 'in', 22, 0, 3, 3, 1, { bed: 1 }); pl('glass_lamp', '硝子のランプ', 'both', 17, 0, 1, 1, 1, { light: 1 }); pl('byobu', '屏風', 'in', 20, 0, 2, 1, 1); pl('kadomatsu', '樅の飾り木', 'both', 15, 0, 1, 1, 1, { light: 1 });

  // 連絡船でだけ買える古道具・舶来品と、品評会の杯
  const sh = (id, n, a, buy, w, d, fab, x) => pl(id, n, a, 15, buy, w, d, fab, Object.assign({ ship: 1 }, x));
  sh('chikuonki', '蓄音機', 'both', 6800, 1, 1); sh('chikyugi', '地球儀', 'in', 4200, 1, 1); sh('tenkyugi', '天球儀', 'both', 9800, 1, 1); sh('kakejiku', '掛け軸', 'in', 3600, 1, 1, 1); sh('tsubo', '染付の壺', 'both', 5200, 1, 1); sh('andon', '行灯', 'both', 2400, 1, 1, 0, { light: 1 }); sh('tanmono', '反物棚', 'in', 7600, 2, 1, 1); sh('kusuri', '薬箪笥', 'in', 8400, 2, 1); sh('karesansui', '枯山水', 'out', 12800, 3, 3); sh('bonsai', '盆栽', 'both', 5800, 1, 1); sh('irori', '囲炉裏', 'in', 11200, 2, 2, 0, { light: 1 }); sh('sakadana', '酒棚', 'in', 9200, 2, 1); sh('boenkyo', '望遠鏡', 'both', 14800, 1, 1);
  for (const [k, n] of [['kin', '金'], ['gin', '銀'], ['dou', '銅']]) pl('hai_' + k, `品評会の${n}杯`, 'both', 1, 0, 1, 1, 0, { hai: 1 });

  // ---------- 服：[id, 名前, 部位, レベル, 色の数, 店の値段] 部位 hat top bottom one shoes acc ----------
  // 四季の市でだけ手に入る品（ev: 季節  pt: 必要な市札）
  const ev = (se, pt, id, n, a, w, d, fab, x) => pl('ev_' + id, n, a, 1, 0, w, d, fab, Object.assign({ ev: se, pt }, x));
  ev(0, 60, 'nodate', '野点傘と縁台', 'out', 2, 2, 1, { sit: 1 }); ev(0, 45, 'sakura', '桜の大鉢', 'both', 1, 1); ev(0, 35, 'jubako', '花見の重箱', 'both', 1, 1); ev(0, 50, 'hina', '雛飾り', 'in', 2, 1, 1);
  ev(1, 60, 'yatai', 'かき氷の屋台', 'out', 2, 2, 1); ev(1, 45, 'furin', '風鈴の棚', 'both', 2, 1); ev(1, 35, 'suika', '西瓜の盥', 'both', 1, 1); ev(1, 50, 'kingyo', '金魚の甕', 'both', 1, 1);
  ev(2, 60, 'tsukimi', '月見台', 'both', 2, 1); ev(2, 45, 'momiji', '紅葉の大鉢', 'both', 1, 1); ev(2, 35, 'kabocha', '南瓜の灯り', 'both', 1, 1, 0, { light: 1 }); ev(2, 50, 'hasa', '稲架', 'out', 3, 1);
  ev(3, 60, 'kamakura', 'かまくら', 'out', 3, 3, 0, { sit: 1, light: 1 }); ev(3, 45, 'momi', '灯りの樅の木', 'both', 1, 1, 0, { light: 1 }); ev(3, 35, 'mochi', '鏡餅', 'both', 1, 1); ev(3, 50, 'sori', '木のそり', 'both', 2, 1, 1);

  const WEAR = {}, SLOTS = [['top', '上衣'], ['one', '一続き'], ['bottom', '下衣'], ['acc', '羽織り・襟巻'], ['hat', '帽子・髪飾り'], ['socks', '靴下'], ['shoes', '履物'], ['hand', '手袋'], ['ear', '耳飾り'], ['neck', '首飾り'], ['eye', '眼鏡'], ['bag', '鞄']];   // 着ける場所
  [
    ['w_tshirt', 'Tシャツ', 'top', 1], ['w_shirt', 'シャツ', 'top', 6], ['w_sweater', 'セーター', 'top', 5], ['w_cardigan', 'カーディガン', 'top', 11], ['w_vest', 'ベスト', 'top', 8], ['w_parka', 'パーカー', 'top', 14], ['w_blouse', 'ブラウス', 'top', 17],
    ['w_zubon', 'ズボン', 'bottom', 1], ['w_hanzubon', 'ハーフパンツ', 'bottom', 4], ['w_skirt', 'スカート', 'bottom', 4], ['w_longskirt', 'ロングスカート', 'bottom', 9], ['w_pleats', 'フレアスカート', 'bottom', 15],
    ['w_overall', 'オーバーオール', 'one', 7], ['w_onepiece', 'ワンピース', 'one', 6], ['w_apron', 'エプロンワンピース', 'one', 12], ['w_yukata', '浴衣', 'one', 13], ['w_kimono', '着物', 'one', 20], ['w_dress', '絹のドレス', 'one', 21], ['w_coat', 'コート', 'one', 16], ['w_rain', 'レインコート', 'one', 10], ['w_kumodress', '雲絹のドレス', 'one', 31],
    ['w_mugi', '麦わら帽子', 'hat', 2], ['w_nit', 'ニット帽', 'hat', 5], ['w_beret', 'ベレー帽', 'hat', 7], ['w_cap', 'キャップ', 'hat', 9], ['w_ribbon', 'リボン', 'hat', 5], ['w_kanmuri', '花冠', 'hat', 4], ['w_tongari', '中折れ帽', 'hat', 18], ['w_zukin', '頭巾', 'hat', 12], ['w_usamimi', 'かんざし', 'hat', 13], ['w_oukan', '銀の髪飾り', 'hat', 27], ['w_kumobou', '雲毛の帽子', 'hat', 30],
    ['w_kutsu', '靴', 'shoes', 1], ['w_boots', 'ブーツ', 'shoes', 8], ['w_sandal', 'サンダル', 'shoes', 10], ['w_geta', '下駄', 'shoes', 13],
    ['w_muffler', 'マフラー', 'acc', 5], ['w_megane', '眼鏡', 'eye', 9], ['w_ryukku', '背負い鞄', 'bag', 10], ['w_kaban', '肩掛け鞄', 'bag', 7], ['w_mantle', 'マント', 'acc', 18], ['w_hane', '羽根のショール', 'acc', 23], ['w_kumohane', '雲絹のショール', 'acc', 33],
    ['w_polo', 'ポロシャツ', 'top', 6], ['w_turtle', 'タートルネック', 'top', 9], ['w_tunic', 'チュニック', 'top', 12], ['w_jacket', 'ジャケット', 'top', 16], ['w_wide', '幅広のズボン', 'bottom', 8], ['w_jogger', '裾を絞ったズボン', 'bottom', 11], ['w_maki', '巻きスカート', 'bottom', 13], ['w_hakama', '袴', 'bottom', 18],
    ['w_jumper', 'ジャンパースカート', 'one', 8], ['w_tsunagi', 'つなぎ', 'one', 10], ['w_samue', '作務衣', 'one', 16], ['w_poncho', 'ポンチョ', 'acc', 10], ['w_haori', '羽織', 'acc', 15], ['w_bandana', '三角巾', 'hat', 5], ['w_band', 'ヘアバンド', 'hat', 7], ['w_mimiate', '耳当て', 'hat', 9], ['w_silk', '山高帽', 'hat', 20],
    ['w_kutsushita', '靴下', 'socks', 5], ['w_tabi', '足袋', 'socks', 10], ['w_high', '長靴下', 'socks', 7], ['w_tights', 'タイツ', 'socks', 13], ['w_kawagutsu', '革風の靴', 'shoes', 11], ['w_nagagutsu', '長靴', 'shoes', 6], ['w_pumps', 'パンプス', 'shoes', 14],
    ['w_tebukuro', '手袋', 'hand', 6], ['w_miton', 'ミトン', 'hand', 5], ['w_nagate', '長手袋', 'hand', 15], ['w_shizuku', '雫の耳飾り', 'ear', 9], ['w_wa', '輪の耳飾り', 'ear', 12], ['w_hanamimi', '花の耳飾り', 'ear', 7],
    ['w_tama', '玉の首飾り', 'neck', 10], ['w_scarf', 'スカーフ', 'neck', 6], ['w_tie', 'ネクタイ', 'neck', 13], ['w_marumegane', '丸眼鏡', 'eye', 11], ['w_iromegane', '色眼鏡', 'eye', 15], ['w_kago', '籠の鞄', 'bag', 5], ['w_kinchaku', '巾着', 'bag', 8]
  ].forEach(([id, n, slot, lv]) => { WEAR[id] = { id, n, slot, lv }; add(id, n, 'wear', 30, ['wear']); });

  // ---------- 作り方：[できる物, 個数, 設備, レベル, 秒, 材料, {名前,種類,絵,…}] ----------
  const RECIPES = [];
  const rc = (out, q, st, lv, t, ing, def, x) => { if (def) add(out, def[0], def[1], 0, def[2]); RECIPES.push(Object.assign({ id: out, out, q, st, lv, t, ing }, x)); };
  // 糸
  rc('ito_ke', 2, 's_ito', 3, 15, { wool: 2 }, ['毛糸', 'yarn', ['yarn', '#fff4e2']]);
  rc('ito_men', 2, 's_ito', 5, 15, { wata: 2 }, ['木綿糸', 'yarn', ['yarn', '#ffffff']]);
  rc('ito_angora', 2, 's_ito', 11, 25, { angora: 2 }, ['アンゴラ糸', 'yarn', ['yarn', '#ffdfe8']]);
  rc('ito_asa', 2, 's_ito', 16, 25, { ama: 2 }, ['麻糸', 'yarn', ['yarn', '#e0d2ac']]);
  rc('ito_kinu', 2, 's_ito', 12, 30, { mayu: 2 }, ['絹糸', 'yarn', ['yarn', '#fdfbff']]);
  rc('ito_alpaca', 2, 's_ito', 17, 30, { alpacake: 2 }, ['アルパカ糸', 'yarn', ['yarn', '#e3bd92']]);
  rc('ito_kumo', 2, 's_ito', 30, 45, { kumoke: 2 }, ['雲糸', 'yarn', ['yarn', '#d2e8ff']]);
  rc('rope', 2, 's_ito', 3, 10, { kusa: 4 }, ['縄', 'mat', ['yarn', '#c8a468']]);
  rc('mayu', 2, 's_kaiko', 12, 60, { kuwanoha: 3 }, ['繭', 'animalp', ['egg', '#ffffff']]);
  // 布
  rc('nuno_ke', 1, 's_hata', 4, 20, { ito_ke: 2 }, ['毛織物', 'cloth', ['cloth', '#fbeed6']]);
  rc('nuno_men', 1, 's_hata', 5, 20, { ito_men: 2 }, ['木綿布', 'cloth', ['cloth', '#ffffff']]);
  rc('felt', 1, 's_hata', 6, 20, { wool: 3 }, ['フェルト', 'cloth', ['cloth', '#f4e4c8']]);
  rc('nuno_angora', 1, 's_hata', 11, 35, { ito_angora: 2 }, ['アンゴラ織', 'cloth', ['cloth', '#ffe3ea']]);
  rc('nuno_kinu', 1, 's_hata', 13, 40, { ito_kinu: 2 }, ['絹布', 'cloth', ['cloth', '#f7f2ff']]);
  rc('nuno_asa', 1, 's_hata', 16, 35, { ito_asa: 2 }, ['麻布', 'cloth', ['cloth', '#e6dab6']]);
  rc('nuno_alpaca', 1, 's_hata', 17, 40, { ito_alpaca: 2 }, ['アルパカ織', 'cloth', ['cloth', '#ecca9f']]);
  rc('nuno_kumo', 1, 's_hata', 30, 60, { ito_kumo: 2 }, ['雲絹', 'cloth', ['cloth', '#d9ecff']]);
  // 染料
  const dye = (id, n, lv, ing) => rc(id, 2, 's_some', lv, 15, ing, [n, 'dye', ['dye', DYES[id]]]);
  dye('d_ki', '黄の染料', 5, { marigold: 2 }); dye('d_midori', '緑の染料', 5, { yomogi: 2 }); dye('d_cha', '茶の染料', 5, { donguri: 3 }); dye('d_aka', '赤の染料', 6, { akane: 2 }); dye('d_momo', '桃の染料', 7, { hanabira: 2 }); dye('d_ao', '青の染料', 8, { ai: 2 }); dye('d_shiro', '白の染料', 8, { kaigara: 2 }); dye('d_kuro', '黒の染料', 9, { sumi: 1 }); dye('d_murasaki', '紫の染料', 10, { lavender: 2 });
  // 粉・油・砂糖
  rc('komugiko', 1, 's_usu', 3, 15, { komugi: 2 }, ['小麦粉', 'mat', ['sack', '#f7ecd4']]);
  rc('sato', 1, 's_usu', 6, 20, { satokibi: 2 }, ['砂糖', 'mat', ['sack', '#ffffff']]);
  rc('abura', 1, 's_usu', 12, 25, { himawari: 2 }, ['向日葵油', 'mat', ['bottle', '#f6cf4a']]);
  rc('oliveoil', 1, 's_usu', 16, 25, { olive: 3 }, ['オリーブ油', 'mat', ['bottle', '#b9bf3e']]);
  rc('kome', 2, 's_usu', 13, 20, { ine: 2 }, ['米', 'mat', ['sack', '#fffdf2']]);
  rc('matcha', 1, 's_usu', 21, 30, { cha: 2 }, ['抹茶', 'mat', ['heap', '#9cc24e']]);
  rc('choco', 1, 's_usu', 22, 35, { cacao: 2, sato: 1 }, ['チョコレート', 'mat', ['bar', '#6e3f24']]);
  // ミルク工房
  rc('butter', 1, 's_milk', 8, 25, { milk: 1 }, ['バター', 'mat', ['bar', '#ffe07a']]);
  rc('cream', 1, 's_milk', 8, 20, { milk: 1 }, ['生クリーム', 'mat', ['jar', '#fffaf0']]);
  rc('cheese', 1, 's_milk', 9, 35, { milk: 2 }, ['チーズ', 'mat', ['cheese', '#ffcf4e']]);
  rc('yagicheese', 1, 's_milk', 14, 40, { yagimilk: 2 }, ['山羊のチーズ', 'mat', ['cheese', '#fff3d6']]);
  rc('yogurt', 1, 's_milk', 10, 30, { milk: 1, hachimitsu: 1 }, ['蜂蜜ヨーグルト', 'food', ['cup', '#ffffff', '#ffb52a']]);
  // 焼きがま
  rc('sumi', 2, 's_ro', 9, 25, { mokuzai: 2 }, ['木炭', 'mat', ['log', '#3a3836']]);
  rc('renga', 3, 's_ro', 9, 25, { nendo: 2 }, ['煉瓦', 'mat', ['bar', '#c9694a']]);
  rc('glass', 1, 's_ro', 10, 35, { suna: 3 }, ['硝子', 'mat', ['gem', '#b9e8f2']]);
  rc('tetsuita', 1, 's_ro', 11, 40, { tetsu: 2, sumi: 1 }, ['鉄材', 'mat', ['bar', '#b8c0ca']]);
  rc('kinita', 1, 's_ro', 20, 60, { kin: 2, sumi: 1 }, ['金材', 'mat', ['bar', '#ffcf3c']]);
  // たる
  rc('miso', 2, 's_taru', 15, 60, { daizu: 2, shio: 1 }, ['味噌', 'mat', ['jar', '#b5713a']]);
  rc('shoyu', 2, 's_taru', 15, 60, { daizu: 2, komugi: 1 }, ['醤油', 'mat', ['bottle', '#5a2c18']]);
  rc('budoujuice', 1, 's_taru', 17, 50, { budou: 3 }, ['葡萄酒', 'food', ['drink', '#7b2f9c']]);
  rc('ringojuice', 1, 's_taru', 15, 40, { ringo: 3 }, ['シードル', 'food', ['drink', '#f5b94a']]);
  // 作業台：材料
  rc('ita', 2, 's_sagyo', 1, 8, { mokuzai: 2 }, ['木の板', 'mat', ['planks', '#d3a066']]);
  rc('botan', 3, 's_sagyo', 4, 10, { mokuzai: 1 }, ['木のボタン', 'mat', ['button', '#c08850']]);
  rc('taihi', 3, 's_sagyo', 3, 10, { kusa: 5, bokuso: 1 }, ['堆肥', 'mat', ['sack', '#7a5a3c']]);
  rc('gyofun', 2, 's_sagyo', 9, 14, { _fish: 1, kusa: 3 }, ['魚粉の肥料', 'mat', ['sack', '#8fa3a8']]);
  rc('kami', 2, 's_sagyo', 5, 12, { kusa: 5 }, ['紙', 'mat', ['cloth', '#fbf7ea']]);
  // 料理
  const f = (id, n, lv, t, ing, m, x) => rc(id, 1, 's_kama', lv, t, ing, [n, 'food', m], x);
  f('yakikabu', '焼きカブ', 2, 10, { kabu: 2 }, ['plate', '#f3e3bd', '#d9a860']);
  f('medama', '目玉焼き', 2, 10, { tamago: 1 }, ['egg_fry', '#ffffff', '#ffb52a']);
  f('yasaisoup', '野菜のスープ', 3, 15, { kabu: 1, ninjin: 2 }, ['soup', '#f5b95e', '#ff8a34']);
  f('pan', '丸パン', 3, 18, { komugiko: 1 }, ['bread', '#d99a4c']);
  f('kinokoyaki', 'きのこのソテー', 3, 12, { kinoko: 2 }, ['plate', '#d9a06a', '#a85f34']);
  f('ichigojam', '苺のジャム', 4, 18, { ichigo: 3 }, ['jar', '#e0304a']);
  f('yakiringo', '焼き林檎', 4, 15, { ringo: 2 }, ['plate', '#e8794a', '#c23a2c']);
  f('jagayaki', 'ローストポテト', 4, 15, { jaga: 2 }, ['plate', '#ecca84', '#ffe07a']);
  f('omelet', 'オムレツ', 5, 18, { tamago: 2, tomato: 1 }, ['plate', '#ffd64c', '#ee3b2c']);
  f('tomatosoup', 'トマトスープ', 5, 18, { tomato: 2, jaga: 1 }, ['soup', '#ea4c33', '#ffe9c0']);
  f('cookie', 'サブレ', 6, 20, { komugiko: 1, sato: 1 }, ['cookie', '#dba55c']);
  f('jampan', 'ジャムパン', 6, 20, { pan: 1, ichigojam: 1 }, ['bread', '#e0a050', '#e0304a']);
  f('corns', 'とうもろこしのスープ', 7, 20, { corn: 2, milk: 1 }, ['soup', '#ffe27a', '#ffc928']);
  f('yakizakana', '焼き魚', 4, 14, { _fish: 1 }, ['fishplate', '#c98a4c']);
  f('hotcake', 'パンケーキ', 8, 24, { komugiko: 1, tamago: 1, milk: 1 }, ['pancake', '#e8b060', '#ffb52a']);
  f('sakuramochi', 'さくらんぼのタルト', 8, 28, { sakuranbo: 2, komugiko: 1, sato: 1 }, ['tart', '#d98f4c', '#e8264a']);
  f('gratin', 'ポテトグラタン', 9, 30, { jaga: 2, cheese: 1, milk: 1 }, ['bowl', '#ffd36a', '#c98a3c']);
  f('rollcabbage', 'ロールキャベツ', 10, 30, { kyabetsu: 2, tomato: 1 }, ['soup', '#e8583a', '#a9dc7a']);
  f('pumpkinpie', '南瓜のパイ', 11, 34, { kabocha: 2, komugiko: 1, butter: 1 }, ['pie', '#d98f3c', '#f08a24']);
  f('shortcake', '苺のショートケーキ', 10, 36, { ichigo: 3, komugiko: 1, cream: 1, tamago: 1 }, ['cake', '#fffaf2', '#f0384f']);
  f('mikanjelly', '蜜柑のゼリー', 9, 22, { mikan: 2, sato: 1 }, ['cup', '#ffa63a', '#fff']);
  f('momoparfait', '桃のパフェ', 12, 30, { momo: 2, cream: 1 }, ['cup', '#ffc0c0', '#ffffff']);
  f('croquette', 'コロッケ', 12, 28, { jaga: 2, komugiko: 1, abura: 1 }, ['plate', '#c9822e', '#79bf56']);
  f('onigiri', '塩むすび', 13, 16, { kome: 1, shio: 1, kaiso: 1 }, ['onigiri', '#ffffff']);
  f('lemonade', 'レモネード', 13, 16, { lemon: 2, hachimitsu: 1 }, ['drink', '#fff08a']);
  f('kurigohan', '栗ごはん', 14, 28, { kome: 1, kuri: 2 }, ['bowl', '#fff6e0', '#e8b84a']);
  f('nasudengaku', '茄子の味噌田楽', 15, 26, { nasu: 2, miso: 1 }, ['plate', '#5a3a8c', '#b5713a']);
  f('misoshiru', '味噌汁', 15, 18, { miso: 1, kaiso: 1, tamanegi: 1 }, ['soup', '#c48a4c', '#5a8f5a']);
  f('udon', 'うどん', 16, 24, { komugiko: 1, shoyu: 1, shio: 1 }, ['soup', '#b8793c', '#fff6e4']);
  f('coconutcurry', 'ココナッツカレー', 16, 34, { yashi: 1, tamanegi: 2, kome: 1 }, ['bowl', '#d99a34', '#ffffff']);
  f('pizza', 'マルゲリータ', 17, 34, { komugiko: 1, tomato: 2, cheese: 1, oliveoil: 1 }, ['pizza', '#ffce5a', '#e8402c']);
  f('kakikuri', '柿のコンポート', 18, 26, { kaki: 2, sato: 1 }, ['cup', '#f58a2c', '#fff2d8']);
  f('sashimi', '刺身', 18, 18, { _fish: 2, shoyu: 1 }, ['sashimi', '#ff7a5c']);
  f('ebichili', '麻婆豆腐', 19, 28, { daizu: 2, togarashi: 1 }, ['bowl', '#d63a20', '#fff6e4']);
  f('suikapunch', '西瓜のポンチ', 20, 26, { suika: 1, sakuranbo: 2, sato: 1 }, ['cup', '#ff5a5a', '#e8264a']);
  f('bananacake', 'バナナケーキ', 20, 34, { banana: 2, komugiko: 1, butter: 1 }, ['cake', '#e8c07a', '#ffdf3e']);
  f('trufflepasta', 'トリュフのパスタ', 21, 38, { truffle: 1, komugiko: 2, butter: 1 }, ['plate', '#f2dba0', '#4a382e']);
  f('matchalatte', '抹茶ラテ', 21, 20, { matcha: 1, milk: 1 }, ['drink', '#a5c968']);
  f('chococake', 'チョコレートケーキ', 22, 40, { choco: 2, komugiko: 1, cream: 1 }, ['cake', '#6e3f24', '#ffffff']);
  f('nabe', '白菜の鍋', 23, 34, { hakusai: 2, kinoko: 1, _fish: 1 }, ['bowl', '#e8e0b0', '#a5d46e']);
  f('coffeecup', 'コーヒー', 25, 20, { coffee: 2 }, ['drink', '#5a3420']);
  f('melonparfait', 'メロンのパフェ', 26, 36, { melon: 1, cream: 1, sato: 1 }, ['cup', '#b9e88a', '#ffffff']);
  f('yukidaifuku', '雪花のムース', 28, 40, { yukibana: 2, cream: 1, sato: 1 }, ['cake', '#eaf6ff', '#bfe0ff']);
  f('nijicake', '彩雲のケーキ', 32, 60, { nijiso: 2, komugiko: 2, cream: 2, tamago: 2 }, ['rainbow']);
  f('dashimaki', '出汁巻き卵', 16, 20, { tamago: 2, shoyu: 1 }, ['plate', '#f4d264', '#79bf56']);
  f('takenokogohan', '筍ごはん', 17, 28, { takenoko: 2, kome: 1, shoyu: 1 }, ['bowl', '#f4e6c0', '#d8b870']);
  f('risotto', 'きのこのリゾット', 17, 32, { kinoko: 2, kome: 1, cheese: 1 }, ['bowl', '#e8d8b0', '#a07a4c']);
  f('tempura', '天ぷら', 18, 30, { _fish: 1, nasu: 1, komugiko: 1, abura: 1 }, ['plate', '#e0b050', '#6a4a8c']);
  f('ratatouille', 'ラタトゥイユ', 19, 32, { nasu: 1, tomato: 2, tamanegi: 1, oliveoil: 1 }, ['bowl', '#c84a30', '#5a3a8c']);
  f('yagisalad', '山羊チーズのサラダ', 18, 18, { yagicheese: 1, olive: 2, tomato: 1 }, ['plate', '#8cb060', '#fff3d6']);
  f('ayushio', '鮎の塩焼き', 15, 18, { ayu: 1, shio: 1 }, ['fishplate', '#b8a060']);
  f('unaju', 'うな重', 21, 40, { unagi: 1, kome: 2, shoyu: 1 }, ['bowl', '#8a4a20', '#fff6e0']);
  f('carpaccio', '真鯛のカルパッチョ', 20, 24, { tai: 1, oliveoil: 1, lemon: 1 }, ['sashimi', '#f4c0b0']);
  f('bouillabaisse', 'ブイヤベース', 24, 42, { _fish: 3, tomato: 2, oliveoil: 1 }, ['soup', '#d86030', '#f0c060']);
  f('shibukawa', '栗の渋皮煮', 19, 36, { kuri: 4, sato: 2 }, ['cup', '#7a4a24', '#f0dca8']);
  f('budoutart', '葡萄のタルト', 21, 34, { budou: 2, komugiko: 1, cream: 1 }, ['tart', '#d98f4c', '#6b3aa0']);
  f('yokan', '抹茶の羊羹', 22, 30, { matcha: 1, sato: 2, kaiso: 1 }, ['cake', '#7a9444', '#5c7430']);
  f('rosejam', '薔薇のジャム', 20, 24, { bara: 2, sato: 1 }, ['jar', '#c83a5a']);
  f('herbtea', 'ラベンダーティー', 14, 16, { lavender: 2, yomogi: 1 }, ['drink', '#c8b0a0']);
  f('cheeseplate', 'チーズの盛り合わせ', 23, 22, { cheese: 1, yagicheese: 1, budou: 1 }, ['plate', '#ffcf4e', '#6b3aa0']);
  f('tiramisu', 'ティラミス', 27, 38, { coffee: 1, cream: 1, tamago: 1, choco: 1 }, ['cake', '#6a4024', '#f8ecd8']);
  rc('whisky', 1, 's_taru', 27, 300, { komugi: 6, sumi: 1 }, ['ウイスキー', 'food', ['drink', '#b8702c']]);
  rc('roseoil', 1, 's_usu', 24, 60, { bara: 4, oliveoil: 1 }, ['薔薇の香油', 'mat', ['bottle', '#d87890']]);
  // ---------- 食材の加工 ----------  干す・瓶に詰める・燻す。そのまま食べても、料理の材料にしてもよい
  const pr = (st) => (id, n, lv, q, t, ing, m, c = 'mat') => rc(id, q, st, lv, t, ing, [n, c, m]), dry = pr('s_hoshi'), bin = pr('s_bin'), smk = pr('s_kun');
  dry('hoshikinoko', '干しきのこ', 4, 2, 60, { kinoko: 3 }, ['heap', '#8a5c38']); dry('himono', '魚の干物', 4, 1, 80, { _fish: 1, shio: 1 }, ['fishplate', '#c9a070'], 'food'); dry('hoshiringo', '干し林檎', 5, 2, 70, { ringo: 3 }, ['heap', '#e8c08a'], 'food'); dry('kiriboshi', '切り干しカブ', 5, 2, 70, { kabu: 4 }, ['heap', '#f0e2bc']);
  dry('nori', '海苔', 7, 2, 60, { kaiso: 3 }, ['bar', '#2c4a38']); dry('drytomato', '干しトマト', 8, 2, 90, { tomato: 3, shio: 1 }, ['heap', '#b8382a']); dry('hoshiichijiku', '干し無花果', 15, 2, 120, { ichijiku: 3 }, ['heap', '#8a5a5c'], 'food'); dry('raisin', '干し葡萄', 17, 2, 120, { budou: 3 }, ['heap', '#5a3048']); dry('hoshigaki', '干し柿', 18, 2, 150, { kaki: 3 }, ['heap', '#d8803a'], 'food'); dry('ichimi', '一味唐辛子', 19, 2, 90, { togarashi: 2 }, ['jar', '#c8321f']);
  bin('ringoj', '林檎ジュース', 6, 1, 45, { ringo: 3 }, ['drink', '#f0cc6a'], 'food'); bin('umeshiro', '梅シロップ', 6, 1, 70, { ume: 4, sato: 1 }, ['bottle', '#cdd06a']); bin('umeboshi', '梅干し', 7, 2, 90, { ume: 4, shio: 1 }, ['jar', '#c8404a']); bin('pickles', '野菜のピクルス', 6, 1, 60, { ninjin: 2, kabu: 1, shio: 1 }, ['jar', '#e8a050'], 'food'); bin('ketchup', 'トマトソース', 7, 2, 60, { tomato: 4, shio: 1 }, ['bottle', '#d8382a']);
  bin('marmalade', 'マーマレード', 9, 1, 60, { mikan: 3, sato: 1 }, ['jar', '#ffa030']); bin('mikanj', '蜜柑ジュース', 8, 1, 45, { mikan: 3 }, ['drink', '#ffb03a'], 'food'); bin('nashicomp', '梨の瓶詰', 10, 1, 70, { nashi: 3, sato: 1 }, ['jar', '#f2e6b4'], 'food'); bin('momocomp', '桃の瓶詰', 11, 1, 70, { momo: 3, sato: 1 }, ['jar', '#ffc4b4'], 'food'); bin('ichijikujam', '無花果のジャム', 15, 1, 70, { ichijiku: 3, sato: 1 }, ['jar', '#8a3c50']);
  bin('budouj', '葡萄ジュース', 17, 1, 50, { budou: 3 }, ['drink', '#6b3aa0'], 'food'); bin('biwacomp', '枇杷の瓶詰', 17, 1, 80, { biwa: 3, sato: 1 }, ['jar', '#ffc868'], 'food'); bin('hakusaizuke', '白菜漬け', 23, 2, 90, { hakusai: 2, shio: 1, togarashi: 1 }, ['bowl', '#eef4d0', '#c8321f'], 'food');
  smk('kunsei', '魚の燻製', 11, 1, 110, { _fish: 1, shio: 1, eda: 2 }, ['fishplate', '#a8683a'], 'food'); smk('kuntama', '燻製卵', 11, 2, 70, { tamago: 2, eda: 1 }, ['plate', '#c98a4a', '#ffb52a'], 'food'); smk('kunchee', '燻製チーズ', 12, 1, 100, { cheese: 1, eda: 2 }, ['cheese', '#c9853a']); smk('katsuobushi', '削り節', 13, 2, 150, { _fish: 2, mokuzai: 1 }, ['heap', '#d8a888']);
  // 加工した食材を使う料理
  f('ringokan', '干し林檎のスコーン', 6, 22, { komugiko: 1, hoshiringo: 1 }, ['bread', '#e6b468', '#d8944a']); f('kiriboshini', '切り干しの煮物', 6, 22, { kiriboshi: 1, ninjin: 1, hoshikinoko: 1 }, ['bowl', '#d8a868', '#ff8a34']); f('umesoda', '梅の炭酸水', 7, 14, { umeshiro: 1 }, ['drink', '#e4e89a']); f('napolitan', 'ナポリタン', 8, 26, { komugiko: 2, ketchup: 1, tamago: 1 }, ['plate', '#f08a3a', '#d8382a']);
  f('omurice', 'オムライス', 13, 30, { kome: 1, ketchup: 1, tamago: 2 }, ['plate', '#ffd64c', '#d8382a']); f('marmatoast', 'マーマレードトースト', 9, 18, { pan: 1, marmalade: 1, butter: 1 }, ['bread', '#e0a050', '#ffa030']); f('drytomapasta', '干しトマトのパスタ', 16, 28, { komugiko: 1, drytomato: 1, oliveoil: 1 }, ['plate', '#f0d08a', '#b8382a']); f('norimaki', '海苔巻き', 13, 22, { kome: 1, nori: 1, _fish: 1 }, ['onigiri', '#fffdf2']);
  f('umeonigiri', '梅のおむすび', 13, 16, { kome: 1, umeboshi: 1, nori: 1 }, ['onigiri', '#fff6f2']); f('ochazuke', 'お茶漬け', 21, 18, { kome: 1, cha: 1, nori: 1, umeboshi: 1 }, ['bowl', '#d8e0a8', '#c8404a']); f('okonomi', 'お好み焼き', 14, 28, { komugiko: 1, kyabetsu: 1, tamago: 1, katsuobushi: 1 }, ['pancake', '#c98a48', '#d8a888']); f('dashisoup', '魚と出汁の椀', 15, 24, { katsuobushi: 1, _fish: 1, shoyu: 1 }, ['soup', '#d8b070', '#f4ecd8']);
  f('nashitart', '梨のタルト', 11, 30, { nashi: 2, komugiko: 1, butter: 1 }, ['tart', '#d98f4c', '#f2e6b4']); f('biwajelly', '枇杷のゼリー', 18, 24, { biwacomp: 1, kaiso: 1 }, ['cup', '#ffc868', '#fff4d8']); f('ichijikupan', '無花果とくるみのパン', 16, 26, { komugiko: 2, hoshiichijiku: 1, kinomi: 1 }, ['bread', '#b8804a', '#7d4a6e']); f('raisinpan', '葡萄パン', 18, 24, { komugiko: 2, raisin: 1, butter: 1 }, ['bread', '#d99a4c', '#5a3048']);
  f('kunseisalad', '燻製魚のサラダ', 14, 20, { kunsei: 1, kyabetsu: 1, abura: 1 }, ['plate', '#a9dc7a', '#c98a5a']); f('kunpizza', '燻製チーズのピザ', 18, 32, { komugiko: 2, ketchup: 1, kunchee: 1 }, ['pizza', '#f0b04a', '#d8382a']); f('kimchinabe', '辛い鍋', 24, 36, { hakusaizuke: 1, daizu: 1, _fish: 1, ichimi: 1 }, ['soup', '#d8442a', '#eef4d0']); f('kakinamasu', '柿なます', 19, 20, { hoshigaki: 1, kiriboshi: 1, ninjin: 1 }, ['bowl', '#f6eedc', '#ff8a34']);
  // 釣りの餌
  rc('nerie', 5, 's_usu', 3, 15, { komugi: 1 }, ['練り餌', 'mat', ['heap', '#e0c48c']]); rc('jouesa', 5, 's_hoshi', 9, 60, { himono: 1, komugiko: 1 }, ['上等な餌', 'mat', ['heap', '#b86a48']]);
  // 服
  const w = (id, t, ing) => rc(id, 1, 's_mishin', WEAR[id].lv, t, ing, null, { wear: 1 });
  w('w_tshirt', 20, { nuno_men: 1 }); WEAR.w_tshirt.rl = 5; w('w_shirt', 25, { nuno_men: 2, botan: 2 }); w('w_sweater', 25, { ito_ke: 4 }); w('w_cardigan', 30, { ito_angora: 3, botan: 3 }); w('w_vest', 25, { nuno_ke: 1, botan: 2 }); w('w_parka', 35, { nuno_men: 2, rope: 1 }); w('w_blouse', 40, { nuno_kinu: 1, nuno_men: 1, botan: 3 });
  w('w_zubon', 20, { nuno_ke: 2 }); WEAR.w_zubon.rl = 5; w('w_hanzubon', 18, { nuno_ke: 1 }); w('w_skirt', 18, { nuno_ke: 1 }); w('w_longskirt', 25, { nuno_men: 2 }); w('w_pleats', 35, { nuno_kinu: 1, nuno_men: 1 });
  w('w_overall', 30, { nuno_men: 2, botan: 2 }); w('w_onepiece', 30, { nuno_men: 2 }); w('w_apron', 35, { nuno_men: 3, botan: 1 }); w('w_yukata', 35, { nuno_men: 3 }); w('w_kimono', 60, { nuno_kinu: 3 }); w('w_dress', 60, { nuno_kinu: 3, sakuragai: 2 }); w('w_coat', 45, { nuno_ke: 3, hane: 2, botan: 3 }); w('w_rain', 30, { nuno_men: 2, hachimitsu: 1 }); w('w_kumodress', 90, { nuno_kumo: 3, hoseki: 1 });
  w('w_mugi', 15, { komugi: 4 }); WEAR.w_mugi.rl = 4; w('w_nit', 20, { ito_ke: 3 }); w('w_beret', 20, { felt: 1 }); w('w_cap', 22, { nuno_men: 1 }); w('w_ribbon', 15, { nuno_men: 1 }); w('w_kanmuri', 12, { nobana: 4 }); w('w_tongari', 35, { felt: 2, hoseki: 1 }); w('w_zukin', 25, { nuno_angora: 1 }); w('w_usamimi', 25, { nuno_angora: 1 }); w('w_oukan', 60, { kinita: 2, hoseki: 2 }); w('w_kumobou', 45, { kumoke: 3 });
  w('w_kutsu', 18, { felt: 1 }); WEAR.w_kutsu.rl = 6; w('w_boots', 25, { felt: 2 }); w('w_sandal', 18, { rope: 2, ita: 1 }); w('w_geta', 18, { ita: 2, rope: 1 });
  w('w_muffler', 20, { ito_ke: 3 }); w('w_megane', 25, { glass: 1 }); WEAR.w_megane.rl = 10; w('w_ryukku', 30, { nuno_men: 2, rope: 2, botan: 1 }); w('w_kaban', 22, { felt: 1, botan: 1 }); w('w_mantle', 40, { nuno_alpaca: 2 }); w('w_hane', 50, { hane: 8, nuno_kinu: 1 }); w('w_kumohane', 80, { kumoke: 5, hoseki: 2 });
  w('w_polo', 22, { nuno_men: 1, botan: 2 }); w('w_turtle', 25, { ito_ke: 4 }); w('w_tunic', 28, { nuno_men: 2 }); w('w_jacket', 40, { nuno_ke: 3, botan: 3 }); w('w_wide', 24, { nuno_men: 2 }); w('w_jogger', 24, { nuno_men: 2, rope: 1 }); w('w_maki', 22, { nuno_ke: 2 }); w('w_hakama', 40, { nuno_men: 3 });
  w('w_jumper', 30, { nuno_ke: 2, botan: 2 }); w('w_tsunagi', 32, { nuno_men: 3, botan: 3 }); w('w_samue', 35, { nuno_asa: 2, rope: 1 }); w('w_poncho', 30, { nuno_ke: 2 }); w('w_haori', 45, { nuno_kinu: 2 }); w('w_bandana', 10, { nuno_men: 1 }); w('w_band', 12, { nuno_men: 1 }); w('w_mimiate', 20, { ito_ke: 2, wata: 2 }); w('w_silk', 40, { felt: 3 });
  w('w_kutsushita', 12, { ito_men: 2 }); w('w_tabi', 16, { nuno_men: 1 }); w('w_high', 16, { ito_men: 3 }); w('w_tights', 22, { ito_kinu: 2 }); w('w_kawagutsu', 28, { felt: 2, hachimitsu: 1 }); w('w_nagagutsu', 24, { felt: 1, hachimitsu: 1 }); w('w_pumps', 28, { nuno_kinu: 1, ita: 1 }); WEAR.w_nagagutsu.rl = 8;
  w('w_tebukuro', 16, { ito_ke: 2 }); w('w_miton', 16, { ito_ke: 2 }); w('w_nagate', 30, { nuno_kinu: 1 }); w('w_shizuku', 24, { glass: 1 }); w('w_wa', 28, { tetsuita: 1 }); w('w_hanamimi', 14, { nobana: 3 }); w('w_tama', 26, { glass: 1, rope: 1 }); w('w_scarf', 14, { nuno_men: 1 }); w('w_tie', 20, { nuno_kinu: 1 });
  w('w_marumegane', 26, { glass: 1 }); w('w_iromegane', 28, { glass: 2 }); w('w_kago', 16, { kusa: 8, rope: 1 }); w('w_kinchaku', 16, { nuno_men: 1, rope: 1 }); WEAR.w_shizuku.rl = WEAR.w_tama.rl = 10;
  for (const r of RECIPES) if (r.wear) r.lv = WEAR[r.out].rl || r.lv;
  // 家具
  const k = (id, st, t, ing) => rc(id, 1, st, PLACE[id].lv, t, ing, null, { place: 1 });
  k('takibi', 's_sagyo', 12, { eda: 5, ishi: 3 }); k('kakashi', 's_sagyo', 15, { eda: 4, kusa: 6 }); k('sprinkler', 's_sagyo', 30, { tetsu: 2, ishi: 4 }); k('teguruma', 's_sagyo', 25, { ita: 4, nobana: 3 }); k('arch', 's_sagyo', 35, { ita: 4, tulip: 4 }); k('buranko', 's_sagyo', 30, { ita: 4, rope: 3 }); k('hammock', 's_sagyo', 30, { rope: 4, nuno_men: 2 }); k('subako', 's_sagyo', 15, { ita: 3 }); k('zou_hitsuji', 's_sagyo', 50, { ishi: 20, wool: 2 }); k('yukidaruma', 's_sagyo', 15, { wool: 3, eda: 2 }); k('kumo_isu', 's_sagyo', 60, { kumoke: 4, ita: 2 });
  k('kinoisu', 's_sagyo', 10, { ita: 2 }); k('kinotable', 's_sagyo', 12, { ita: 3 }); k('sofa', 's_sagyo', 30, { ita: 3, nuno_ke: 2 }); k('rug_maru', 's_mishin', 25, { nuno_ke: 2 }); k('rug_shikaku', 's_mishin', 28, { nuno_ke: 3 }); k('rug_hitsuji', 's_mishin', 30, { wool: 8 }); k('kotatsu', 's_sagyo', 35, { ita: 4, nuno_ke: 2, sumi: 1 }); k('cushion', 's_mishin', 18, { nuno_men: 1, wata: 2 }); k('nui_hitsuji', 's_mishin', 22, { felt: 1, wool: 3 }); k('nui_kuma', 's_sagyo', 30, { ita: 4, sumi: 1 }); k('tentsuki', 's_sagyo', 60, { ita: 6, nuno_kinu: 3, hane: 4 }); k('glass_lamp', 's_ro', 45, { glass: 3, tetsuita: 1 }); k('byobu', 's_sagyo', 45, { kami: 6, ita: 3, kinita: 1 }); k('kadomatsu', 's_sagyo', 35, { eda: 6, glass: 1, nuno_ke: 1 }); k('lantern', 's_sagyo', 15, { ita: 1, eda: 3 }); k('kibako', 's_sagyo', 8, { ita: 2 }); k('taru', 's_sagyo', 10, { ita: 2 });

  // ---------- まちづくりの品と、追加の家具 ----------  店でも買えるが、作るほうが安い。店の値段は材料の値段から決める
  // g: 店と模様替えの分類  road 道 / fence 柵・門 / water 水辺 / plaza 広場 / wall 壁掛け / small 小物
  const AUTO = [], mk = (g, a, st) => (id, n, lv, w, d, q, t, ing, x) => { pl(id, n, a, lv, 1, w, d, 0, Object.assign({ g, town: 1 }, x)); rc(id, q, st, lv, t, ing, null, { place: 1 }); AUTO.push(id); };
  // edge:となりが別の地面なら縁がつく  turn:向きを変えて敷き、くり返しを目立たせない
  const road = mk('road', 'floor', 's_sagyo'), fence = mk('fence', 'out', 's_sagyo'), water = mk('water', 'out', 's_sagyo'), plaza = mk('plaza', 'out', 's_sagyo'), F1 = { fence: 1 }, G1 = { fence: 1, gate: 1, pass: true };
  for (const k of ['p_tsuchi', 'p_ishi', 'p_renga', 'p_ki', 'p_shiro', 'p_hana', 'p_clover']) Object.assign(PLACE[k], { g: 'road', town: 1 }); for (const k of ['f_ki', 'f_shiro', 'f_ishi', 'f_ikegaki']) Object.assign(PLACE[k], { g: 'fence', town: 1 }); Object.assign(PLACE.p_tsuchi, { turn: 1, edge: 1 }); Object.assign(PLACE.p_hana, { turn: 1 }); Object.assign(PLACE.p_clover, { turn: 1 });
  road('p_jari', '砂利道', 1, 1, 1, 6, 10, { ishi: 2 }, { edge: 1, turn: 1 }); road('p_tobi', '飛び石', 2, 1, 1, 4, 10, { ishi: 3 }, { turn: 1 }); road('p_shiba', '刈り込んだ芝', 3, 1, 1, 6, 8, { kusa: 5 }); road('p_maruta', '輪切り丸太の道', 4, 1, 1, 4, 12, { mokuzai: 3 }, { turn: 1 }); road('p_makura', '枕木の道', 5, 1, 1, 4, 14, { mokuzai: 3, ishi: 1 });
  road('p_deck', '板張りの床', 6, 1, 1, 4, 14, { ita: 4 }); road('p_ran', '乱張りの石畳', 7, 1, 1, 4, 16, { ishi: 5 }, { turn: 1 }); road('p_koishi', '玉石敷き', 8, 1, 1, 4, 16, { ishi: 4, suna: 1 }, { edge: 1, turn: 1 }); road('p_ochiba', '落ち葉の小道', 8, 1, 1, 6, 8, { eda: 3, kusa: 3 }, { turn: 1 });
  road('p_ajiro', '煉瓦の網代敷き', 9, 1, 1, 4, 18, { renga: 4 }); road('p_kiren', '黄煉瓦の道', 10, 1, 1, 4, 18, { renga: 3, suna: 3 }); road('p_kuro', '黒煉瓦の道', 11, 1, 1, 4, 18, { renga: 3, sumi: 1 }); road('p_kiri', '切石の歩道', 12, 1, 1, 4, 20, { ishi: 8 }, { edge: 1 });
  road('p_terra', '素焼きタイル', 13, 1, 1, 4, 20, { nendo: 6 }); road('p_suna', '白砂敷き', 14, 1, 1, 4, 14, { suna: 6 }, { edge: 1 }); road('p_ichi', '市松タイル', 15, 1, 1, 4, 22, { nendo: 5, sumi: 1 }); road('p_iro', '塗りの床板', 16, 1, 1, 4, 20, { ita: 4 }, { fab: true }); road('p_ao', '絵付けタイル', 18, 1, 1, 4, 26, { nendo: 6, glass: 1 }); road('p_maru', '円形の石畳', 17, 3, 3, 1, 40, { ishi: 16 }); road('p_kaza', '風配図の敷石', 21, 3, 3, 1, 60, { ishi: 14, renga: 6, glass: 1 });
  fence('f_nawa', '縄の柵', 3, 1, 1, 4, 10, { eda: 4, rope: 1 }, F1); fence('f_maruta', '丸太の柵', 3, 1, 1, 3, 12, { mokuzai: 3 }, F1); fence('f_yotsume', '四つ目垣', 5, 1, 1, 3, 14, { takenoko: 1, rope: 1 }, F1); fence('f_ita', '板塀', 6, 1, 1, 3, 14, { ita: 4 }, F1); fence('f_iro', '塗りの柵', 7, 1, 1, 3, 14, { ita: 3 }, { fence: 1, fab: true }); fence('f_kenni', '建仁寺垣', 8, 1, 1, 3, 18, { takenoko: 2, rope: 1 }, F1);
  fence('f_koushi', '花の格子垣', 9, 1, 1, 3, 18, { ita: 3, nobana: 4 }, { fence: 1, fab: true }); fence('f_renga', '煉瓦塀', 10, 1, 1, 3, 20, { renga: 5 }, F1); fence('f_hana', '花の生垣', 11, 1, 1, 3, 16, { kusa: 8, nobana: 5 }, { fence: 1, fab: true }); fence('f_tetsu', '鉄柵', 13, 1, 1, 3, 24, { tetsuita: 1 }, F1); fence('f_shikkui', '瓦屋根の漆喰塀', 16, 1, 1, 3, 28, { suna: 8, nendo: 8 }, F1); fence('f_hata', '旗飾り', 12, 1, 1, 3, 16, { eda: 3, nuno_men: 1 }, { fence: 1, fab: true, pass: true });
  fence('g_ki', '木戸', 3, 1, 1, 1, 14, { ita: 3, rope: 1 }, G1); fence('g_shiro', '白い門扉', 6, 1, 1, 1, 16, { ita: 4 }, G1); fence('g_take', '枝折戸', 8, 1, 1, 1, 18, { takenoko: 2, rope: 1 }, G1); fence('g_renga', '煉瓦の門柱', 11, 1, 1, 1, 24, { renga: 8 }, G1); fence('g_bara', '薔薇の門', 18, 1, 1, 1, 24, { ita: 3, bara: 3 }, Object.assign({ fab: true }, G1)); fence('g_tetsu', '鉄の門', 15, 1, 1, 1, 30, { tetsuita: 2 }, G1); fence('g_yakui', '薬医門', 18, 1, 1, 1, 40, { ita: 8, nendo: 8 }, G1);
  const wf = mk('water', 'floor', 's_sagyo'); wf('y_ike', '池・小川', 7, 1, 1, 4, 16, { ishi: 3, nendo: 2 }, { water: 1, edge: 1, pass: false }); wf('y_suiro', '石組みの水路', 9, 1, 1, 4, 18, { ishi: 6 }, { water: 1, edge: 1, pass: false });
  water('b_ki', '木の小橋', 7, 1, 1, 2, 16, { ita: 4 }, { over: 1, rail: 1, pass: true }); water('b_ishi', '石の小橋', 10, 1, 1, 2, 20, { ishi: 8 }, { over: 1, rail: 1, pass: true }); water('b_shu', '朱塗りの小橋', 15, 1, 1, 2, 26, { ita: 5, d_aka: 1 }, { over: 1, rail: 1, pass: true }); water('b_tobi', '沢飛び石', 8, 1, 1, 3, 12, { ishi: 4 }, { over: 2, pass: true }); water('y_hasu', '蓮', 9, 1, 1, 2, 14, { nobana: 4, kusa: 4 }, { over: 2, fab: true }); water('y_ashi', '葦の茂み', 8, 1, 1, 2, 10, { kusa: 8 }, { over: 2 }); water('y_suisha', '水車小屋', 19, 2, 2, 1, 60, { ita: 14, mokuzai: 8, tetsuita: 1 });
  plaza('t_michi', '道しるべ', 2, 1, 1, 1, 12, { ita: 2 }); plaza('t_keiji', '町の掲示板', 5, 2, 1, 1, 18, { ita: 4, kami: 2 }, { use: 'read' }); plaza('t_ishi', '石のベンチ', 5, 2, 1, 1, 18, { ishi: 8 }, { sit: 1 }); plaza('t_hon', '貸本の棚', 7, 1, 1, 1, 24, { ita: 4, kami: 6 }, { use: 'read' }); plaza('t_chochin', '提灯の柱', 8, 1, 1, 1, 20, { ita: 2, kami: 4 }, { light: 1, fab: true }); plaza('t_mizu', '水飲み場', 9, 1, 1, 1, 22, { ishi: 8, renga: 2 }, { use: 'look' });
  plaza('t_ueki', '刈り込みの植木', 9, 1, 1, 1, 14, { kusa: 10, ishi: 2 }); plaza('t_yaoya', '青果の屋台', 10, 2, 2, 1, 40, { ita: 8, nuno_men: 1 }, { fab: true, use: 'shop' }); plaza('t_cafe', '茶店の席', 11, 2, 2, 1, 36, { ita: 6, nuno_men: 1 }, { fab: true, sit: 1 }); plaza('t_maru', '木を囲むベンチ', 12, 3, 3, 1, 40, { ita: 10, mokuzai: 4 }, { sit: 1 }); plaza('t_gas', '二灯の街灯', 13, 1, 1, 1, 30, { tetsuita: 1, glass: 2 }, { light: 1 }); plaza('t_pan', '焼き菓子の屋台', 14, 2, 2, 1, 44, { ita: 8, renga: 6, nuno_men: 1 }, { fab: true, use: 'shop' });
  plaza('t_tokei', '花時計', 16, 3, 3, 1, 60, { ishi: 12, nobana: 12, tetsuita: 1 }, { fab: true, use: 'look' }); plaza('t_pergola', '藤棚', 17, 3, 2, 1, 46, { ita: 10, nobana: 10 }, { pass: true, fab: true }); plaza('t_yagura', '火の見櫓', 20, 2, 2, 1, 70, { mokuzai: 24, tetsuita: 2 }, { use: 'look' }); plaza('t_butai', '野外の舞台', 23, 4, 3, 1, 90, { ita: 20, nuno_men: 3 }, { fab: true, use: 'look' });
  // 地形  hi: 高さの段  stair: 低い側から高い側へ上る（向きは高い側）
  const terra = mk('land', 'base', 's_sagyo'); terra('e_tsuchi', '草の高台', 4, 1, 1, 4, 14, { kusa: 6, nendo: 2 }, { hi: 1 }); terra('e_ishi', '石垣の高台', 6, 1, 1, 4, 18, { ishi: 8, kusa: 3 }, { hi: 1 }); terra('e_renga', '煉瓦積みの高台', 10, 1, 1, 4, 20, { renga: 5, kusa: 3 }, { hi: 1 }); terra('e_tsuchi2', '草の高台・二段', 8, 1, 1, 4, 24, { kusa: 8, nendo: 5 }, { hi: 2 }); terra('e_ishi2', '石垣の高台・二段', 11, 1, 1, 4, 30, { ishi: 16, kusa: 3 }, { hi: 2 }); terra('e_renga2', '煉瓦積みの高台・二段', 14, 1, 1, 4, 32, { renga: 10, kusa: 3 }, { hi: 2 });
  terra('e_saka', '坂道', 4, 1, 1, 2, 12, { kusa: 4, nendo: 2 }, { stair: 1 }); terra('e_kaidan', '丸太の階段', 5, 1, 1, 2, 16, { mokuzai: 4 }, { stair: 1 }); terra('e_dan', '石段', 7, 1, 1, 2, 18, { ishi: 8 }, { stair: 1 });
  // 牧場の設備：柵の中に置くと、その牧場の動物に働く
  const farm = mk('farm', 'out', 's_sagyo'); farm('m_esa', '餌箱', 4, 2, 1, 1, 16, { ita: 5 }); farm('m_mizu', '水桶', 5, 1, 1, 1, 16, { mokuzai: 6 }); farm('m_shio', '塩なめ台', 7, 1, 1, 1, 18, { mokuzai: 3, ishi: 4 }); farm('m_koya', '家畜小屋', 9, 3, 2, 1, 50, { mokuzai: 16, ita: 10 }); farm('m_brush', 'ブラシの柱', 11, 1, 1, 1, 24, { ita: 3, wool: 3 }); farm('m_wara', '干し草の山', 6, 1, 1, 1, 14, { bokuso: 8 }); farm('m_dai', '丸太の遊び台', 8, 2, 1, 1, 22, { mokuzai: 8 });
  // 建物  use:'bld' は build.js で働きを決める
  const bld = mk('build', 'out', 's_sagyo'), BL = { use: 'bld' }; bld('b_ie', '民家', 8, 3, 3, 1, 90, { mokuzai: 24, ita: 16, nendo: 8 }, Object.assign({ fab: true, light: 1 }, BL)); bld('b_choku', '直売所', 10, 4, 3, 1, 110, { mokuzai: 20, ita: 18, nuno_men: 2 }, Object.assign({ fab: true }, BL)); bld('b_bokusha', '牧舎', 11, 4, 3, 1, 120, { mokuzai: 34, ita: 20, tetsuita: 1 }, BL); bld('b_cafe', '喫茶店', 12, 4, 3, 1, 130, { ita: 24, renga: 16, glass: 4, nuno_men: 2 }, Object.assign({ fab: true, light: 1 }, BL));
  bld('b_onshitsu', '温室', 14, 4, 3, 1, 150, { glass: 14, tetsuita: 4, renga: 10 }, BL); bld('b_shukai', '集会所', 15, 4, 3, 1, 150, { mokuzai: 40, ita: 30, nendo: 20 }, Object.assign({ light: 1 }, BL)); bld('b_yado', '宿屋', 18, 4, 4, 1, 180, { mokuzai: 50, ita: 40, glass: 6, nuno_men: 4 }, Object.assign({ fab: true, light: 1 }, BL)); bld('b_manabi', '学び舎', 20, 4, 3, 1, 180, { mokuzai: 40, ita: 40, renga: 20, kami: 12 }, Object.assign({ light: 1 }, BL));
  // 家具  top: 上に小物を置ける高さ
  const room = (a, st) => (id, n, lv, w, d, t, ing, x) => mk(x && x.g, a, st)(id, n, lv, w, d, 1, t, ing, x), rin = room('in', 's_sagyo'), rbo = room('both', 's_sagyo'), rwa = room('wall', 's_sagyo'), rmi = room('in', 's_mishin'), WG = { g: 'wall' }, SG = { g: 'small', small: 1 };
  rin('r_zataku', '座卓', 2, 2, 1, 14, { ita: 4 }, { top: 0.36 }); rin('r_zaisu', '座椅子', 5, 1, 1, 18, { ita: 2, wata: 2 }, { sit: 1, fab: true }); rmi('r_futon', '布団', 5, 2, 3, 30, { nuno_men: 2, wata: 6 }, { bed: 1, fab: true }); rin('r_tsuitate', '衝立', 6, 2, 1, 20, { ita: 3, kami: 3 }, { fab: true }); rbo('r_hibachi', '火鉢', 9, 1, 1, 26, { nendo: 6, sumi: 2 }, { light: 1 }); rin('r_kaidan', '階段箪笥', 12, 2, 1, 36, { ita: 12 });
  rin('r_shokutaku', '食卓', 5, 3, 2, 24, { ita: 7 }, { top: 0.6 }); rin('r_isu', '食卓の椅子', 5, 1, 1, 16, { ita: 3 }, { sit: 1, fab: true }); rin('r_low', '低い卓', 6, 2, 1, 16, { ita: 4 }, { top: 0.36, fab: true }); rin('r_arm', '肘掛け椅子', 8, 1, 1, 28, { ita: 3, nuno_ke: 1, wata: 2 }, { sit: 1, fab: true }); rin('r_shokki', '食器棚', 10, 2, 1, 34, { ita: 9, glass: 1 }); rin('r_kyodai', '鏡台', 10, 2, 1, 32, { ita: 6, glass: 1 }, { mirror: 1 }); rin('r_counter', '長台', 11, 2, 1, 26, { ita: 8 }, { top: 0.86 }); rin('r_stool', '背の高い椅子', 11, 1, 1, 18, { ita: 3 }, { sit: 1, fab: true }); rin('r_nagaisu', '寝椅子', 17, 3, 1, 44, { ita: 5, nuno_ke: 2, wata: 6 }, { sit: 1, fab: true }); rin('r_shosai', '書斎の机', 16, 3, 1, 46, { ita: 12, tetsuita: 1 }, { top: 0.64 });
  rbo('c_kabin', '花瓶の花', 3, 1, 1, 12, { nendo: 2, nobana: 3 }, Object.assign({ fab: true }, SG)); rbo('c_hon', '積んだ本', 5, 1, 1, 12, { kami: 4 }, SG); rbo('c_chaki', '急須と湯呑み', 6, 1, 1, 18, { nendo: 4 }, SG); rbo('c_kudamono', '果物の籠', 7, 1, 1, 14, { eda: 4, ringo: 2 }, SG); rbo('c_shokudai', '燭台', 11, 1, 1, 20, { hachimitsu: 1, tetsu: 1 }, Object.assign({ light: 1 }, SG)); rbo('c_ito', '裁縫籠', 6, 1, 1, 16, { eda: 4, ito_ke: 2 }, Object.assign({ fab: true }, SG)); rbo('c_radio', 'ラジオ', 13, 1, 1, 36, { ita: 3, tetsuita: 1 }, SG); rbo('c_shashin', '写真立て', 5, 1, 1, 14, { ita: 2, glass: 1 }, Object.assign({ pic: [0.4, 0.3, 0.24, 0.03, -0.22] }, SG)); rbo('c_tokei', '置き時計', 14, 1, 1, 34, { ita: 2, tetsuita: 1 }, SG); rbo('c_kago', '虫籠', 5, 1, 1, 14, { eda: 6 }, SG); rbo('c_bonsan', '苔の盆景', 10, 1, 1, 18, { kusa: 6, ishi: 2, nendo: 1 }, SG);
  rin('r_tank', '大きな水槽', 10, 3, 1, 50, { ita: 6, glass: 4, suna: 6 });
  rwa('k_e', '風景画', 5, 1, 1, 18, { ita: 2, kami: 1 }, WG); rwa('k_shashin', '写真の額', 4, 1, 1, 14, { ita: 2 }, Object.assign({ pic: [0.7, 0.525, 1.52, -0.435, 0] }, WG)); rwa('k_gaku', '大きな額', 9, 2, 1, 24, { ita: 4, glass: 1 }, Object.assign({ pic: [1.42, 0.8, 1.52, -0.43, 0] }, WG)); rwa('k_hana', '花輪', 5, 1, 1, 14, { eda: 4, nobana: 4 }, Object.assign({ fab: true }, WG)); rwa('k_tana', '壁の棚', 6, 2, 1, 18, { ita: 3 }, WG); rwa('k_nuno', '壁掛けの布', 7, 2, 1, 26, { nuno_men: 1, eda: 1 }, Object.assign({ fab: true }, WG)); rwa('k_tokei', '掛け時計', 11, 1, 1, 30, { ita: 3, tetsu: 2 }, WG); rwa('k_boushi', '帽子掛け', 7, 2, 1, 18, { ita: 2, komugi: 4 }, WG); rwa('k_tomoshi', '壁の灯り', 11, 1, 1, 28, { glass: 1, tetsu: 2 }, Object.assign({ light: 1 }, WG)); rwa('k_kagami', '丸い壁鏡', 10, 1, 1, 24, { ita: 1, glass: 1 }, Object.assign({ mirror: 1 }, WG)); rwa('k_sensu', '飾り扇', 13, 1, 1, 22, { kami: 4, ita: 1 }, Object.assign({ fab: true }, WG)); rwa('k_chizu', '島の絵図', 14, 2, 1, 30, { kami: 6, ita: 2 }, WG); rwa('k_kane', '干し花の束', 6, 2, 1, 14, { nobana: 6, rope: 1 }, WG);
  // 布と毛糸の品：仕立てる・編む画面で、選んだ布や糸の色と柄がそのまま出る
  const rbm = room('both', 's_mishin'), rwm = room('wall', 's_mishin'), rum = room('rug', 's_mishin'), FB = (x, g) => Object.assign({ fab: true }, x, g);
  for (const [id, n, lv, m] of [['n_usagi', '兎', 4, 'men'], ['n_kuma', '熊', 5, 'ke'], ['n_hitsuji', '羊', 6, 'ke'], ['n_tori', '小鳥', 4, 'men'], ['n_kitsune', '狐', 9, 'ke'], ['n_zou', '象', 10, 'men'], ['n_fukurou', '梟', 12, 'ke'], ['n_kujira', '鯨', 14, 'men']]) rbm(id, `${n}のぬいぐるみ`, lv, 1, 1, 24, { ['nuno_' + m]: 1, wata: 2 }, FB({}, SG));
  rbm('n_hiyoko', '雛の編みぐるみ', 4, 1, 1, 18, { ito_ke: 2, wata: 1 }, FB({}, SG)); rbm('r_zabuton', '座布団', 3, 1, 1, 14, { nuno_men: 1, wata: 1 }, FB({ sit: 1, lift: 0.06 })); rmi('r_beads', '大きなクッション', 9, 1, 1, 30, { nuno_men: 3, wata: 6 }, FB({ sit: 1, lift: 0.2 })); rmi('r_marukuro', '布を掛けた丸卓', 7, 2, 2, 28, { nuno_men: 3, ita: 2 }, FB({ top: 0.6 })); rmi('r_pouf', '編んだ丸椅子', 8, 1, 1, 26, { ito_ke: 5, wata: 4 }, FB({ sit: 1, lift: 0.24 }));
  rwm('k_noren', '暖簾', 6, 2, 1, 22, { nuno_men: 2, eda: 1 }, FB({}, WG)); rwm('k_garland', '三角旗の飾り', 4, 2, 1, 16, { nuno_men: 1, ito_men: 1 }, FB({}, WG)); rwm('k_ami', '編んだ壁飾り', 7, 1, 1, 20, { ito_men: 4, eda: 1 }, FB({}, WG)); rum('u_nagai', '細長い敷物', 6, 2, 4, 26, { nuno_ke: 2 }, FB({})); rum('u_ami', '編んだ丸い敷物', 5, 2, 2, 24, { ito_ke: 4 }, FB({}));
  for (const [k, c] of Object.entries({ n_usagi: 13, n_kuma: 38, n_hitsuji: 1, n_tori: 24, n_kitsune: 62, n_zou: 46, n_fukurou: 130, n_kujira: 90, n_hiyoko: 3, r_zabuton: 26, r_beads: 102, r_marukuro: 31, r_pouf: 40, k_noren: 92, k_garland: 9, k_ami: 1, u_nagai: 50, u_ami: 96 })) PLACE[k].dc = `${c}|0|0`;   // 店で買うときの色
  // up: 張り替えに使う布の枚数  emb: 刺繍の位置（d 向き、x・y・z 中心、w 大きさ）
  for (const [n, l] of [[1, 'gchair kinoisu cushion lamp r_zaisu r_isu r_stool r_arm r_zabuton buranko n_usagi n_kuma n_hitsuji n_tori n_kitsune n_zou n_fukurou n_kujira c_ito f_hata k_garland'], [2, 'bench parasol sofa kumo_isu hammock rug_maru rug_shikaku kotatsu r_beads r_futon r_tsuitate r_nagaisu r_marukuro k_nuno k_noren u_nagai kakejiku byobu'], [3, 'bed tentsuki tent t_yaoya t_pan t_cafe azumaya']]) for (const k of l.split(' ')) PLACE[k].up = n;
  for (const [k, v] of Object.entries({ cushion: ['y', 0, 0, 0, 0.42], r_zabuton: ['y', 0, 0, 0, 0.5], r_futon: ['y', 0, 0, 0.55, 0.95], bed: ['y', 0, 0, 0.45, 1.1], k_nuno: ['z', 0, 1.5, 0, 0.85], k_noren: ['z', 0, 1.56, 0, 0.8], rug_maru: ['y', 0, 0, 0, 1.5], rug_shikaku: ['y', 0, 0, 0, 1.7], u_nagai: ['y', 0, 0, 0, 1.1], r_marukuro: ['y', 0, 0, 0, 0.8] })) PLACE[k].emb = v;
  // 腰掛けの高さ（lift）と、複数あるときの位置 [x, z, 向き]
  const PI = Math.PI; for (const [k, v] of Object.entries({ r_zaisu: 0.08, r_isu: 0.24, r_arm: 0.27, r_stool: 0.5, r_nagaisu: 0.22, t_ishi: 0.24, t_cafe: 0.19, t_maru: 0.18 })) PLACE[k].lift = v;
  PLACE.t_cafe.seat = [[0.68, 0.1, -PI / 2], [-0.68, 0.1, PI / 2]]; PLACE.t_maru.seat = [0, 1, 2, 3, 4].map((i) => { const a = i / 5 * PI * 2; return [Math.sin(a), Math.cos(a), a]; });
  Object.assign(PLACE.kinotable, { top: 0.52 }); Object.assign(PLACE.tsukue, { top: 0.62 }); Object.assign(PLACE.tansu, { top: 1.05 }); Object.assign(PLACE.chabudai, { top: 0.34 }); Object.assign(PLACE.kotatsu, { top: 0.48 }); for (const k of ['taru']) PLACE[k].g = 'plaza'; for (const k of ['bench', 'gtable', 'gchair', 'parasol', 'gaito', 'toro', 'ido', 'fusha', 'funsui', 'kanban', 'yubin', 'azumaya', 'kane', 'zou_hitsuji', 'arch', 'teguruma']) PLACE[k].g = 'plaza'; PLACE.ike.g = 'water'; PLACE.funsui.use = PLACE.ike.use = PLACE.kane.use = 'look'; PLACE.arch.pass = true;

  // ---------- 魚：[id, 名前, 売値, 場所, 季節, 大きさ, 色, おなか, 形, めずらしさ] 場所 p:池 r:川 l:みずうみ s:海 ----------
  const FISH = {};
  [
    ['funa', 'フナ', 14, 'pr', '0123', 1, '#8a8a62', '#e6dfb8', 'n', 1], ['medaka', 'メダカ', 10, 'p', '012', .5, '#d9a860', '#fff', 'n', 1], ['kingyo', '金魚', 30, 'p', '01', .7, '#ff5a2c', '#ffd0a0', 'fan', 2], ['koi', '錦鯉', 44, 'pl', '0123', 1.4, '#f4f0e8', '#ff6a3c', 'n', 3], ['dojo', 'ドジョウ', 20, 'p', '123', .9, '#a07a4c', '#e6cfa0', 'long', 1], ['zarigani', 'ザリガニ', 24, 'p', '01', .8, '#d2402c', '#ff8a6c', 'crab', 2],
    ['ayu', '鮎', 34, 'r', '01', 1, '#a8b46c', '#f6f2d8', 'n', 2], ['yamame', 'ヤマメ', 40, 'r', '03', 1, '#c9a48c', '#fff0e0', 'n', 2], ['ugui', 'ウグイ', 18, 'r', '0123', 1, '#98a4b0', '#f0f0f0', 'n', 1], ['sake', '鮭', 70, 'r', '2', 1.6, '#9c7a80', '#ffd8c8', 'n', 3], ['kajika', 'カジカ', 26, 'r', '23', .8, '#8a7a62', '#d8c8a8', 'fat', 1],
    ['nijimasu', 'ニジマス', 48, 'l', '0123', 1.2, '#8fb0a0', '#ffb0b8', 'n', 2], ['wakasagi', 'ワカサギ', 26, 'l', '3', .7, '#c8d4dc', '#fff', 'n', 1], ['blackbass', 'ブラックバス', 36, 'l', '012', 1.3, '#5f7a52', '#e0e4c0', 'n', 1], ['unagi', 'ウナギ', 80, 'rl', '1', 1.3, '#4c4640', '#d8d0b8', 'long', 3], ['itou', 'イトウ', 160, 'l', '23', 1.9, '#8c9490', '#f0e8d8', 'n', 4], ['nushi', '湖の主', 400, 'l', '0123', 2.2, '#3f6f8c', '#ffe08a', 'fat', 5],
    ['aji', 'アジ', 18, 's', '012', 1, '#7fa0b8', '#f4f8fa', 'n', 1], ['iwashi', 'イワシ', 14, 's', '23', .8, '#5a86b0', '#eef4f8', 'n', 1], ['tai', '真鯛', 90, 's', '03', 1.4, '#f2685c', '#ffd8cc', 'fat', 3], ['karei', 'カレイ', 44, 's', '23', 1.2, '#a88a5c', '#e6d8b8', 'flat', 2], ['fugu', 'トラフグ', 70, 's', '3', 1, '#d8c878', '#ffffff', 'ball', 3], ['tako', 'マダコ', 60, 's', '01', 1.1, '#e0584a', '#ffb0a0', 'tako', 2], ['ika', 'アオリイカ', 48, 's', '13', 1.1, '#fbe8e4', '#ffd0d0', 'ika', 2], ['kani', 'ズワイガニ', 50, 's', '23', 1, '#e8472c', '#ff9a78', 'crab', 2], ['kumanomi', 'クマノミ', 56, 's', '1', .7, '#ff8a24', '#ffffff', 'n', 2], ['kurage', 'ミズクラゲ', 24, 's', '12', .9, '#d8ecff', '#b8d8ff', 'jelly', 1], ['maguro', 'クロマグロ', 220, 's', '3', 2.2, '#34507c', '#e6ecf2', 'n', 4], ['mambo', 'マンボウ', 260, 's', '1', 2.1, '#8ca0b4', '#d8e2ea', 'moon', 4], ['ryugu', 'リュウグウノツカイ', 420, 's', '3', 2.4, '#d6e2f0', '#ff5a5a', 'long', 5], ['hoshizame', 'ホシゾラザメ', 360, 's', '12', 2.3, '#34407c', '#cfe0ff', 'n', 5],
    ['iwana', 'イワナ', 46, 'r', '012', 1.1, '#6f7a68', '#f0e2c0', 'n', 2], ['oikawa', 'オイカワ', 22, 'r', '01', .8, '#8fb4b8', '#f2b8a0', 'n', 1], ['sakuramasu', 'サクラマス', 120, 'r', '0', 1.5, '#b8a4b4', '#ffe0e0', 'n', 4], ['tenaga', 'テナガエビ', 32, 'r', '1', .7, '#7a8a70', '#b8c8a0', 'crab', 2], ['tanago', 'タナゴ', 28, 'p', '03', .6, '#8aa4c8', '#e8c0d0', 'n', 2], ['namazu', 'ナマズ', 58, 'pl', '01', 1.5, '#56524a', '#d0c8b0', 'long', 3], ['himemasu', 'ヒメマス', 64, 'l', '02', 1.1, '#7f98a8', '#f0c0b0', 'n', 3], ['chouzame', 'チョウザメ', 240, 'l', '13', 2.1, '#5c6468', '#d8d8d0', 'long', 4],
    ['saba', 'サバ', 24, 's', '23', 1.1, '#4a7a88', '#eef2ee', 'n', 1], ['sanma', 'サンマ', 30, 's', '2', 1.1, '#4a5f80', '#eef2f4', 'long', 2], ['tobiuo', 'トビウオ', 36, 's', '1', 1, '#4f78a8', '#e8f0f4', 'fan', 2], ['ruri', 'ルリスズメダイ', 44, 's', '1', .5, '#2f5fd0', '#8fb0f0', 'n', 2], ['katsuo', 'カツオ', 96, 's', '01', 1.6, '#3f5276', '#dfe6ec', 'n', 3], ['hirame', 'ヒラメ', 110, 's', '3', 1.5, '#8a7450', '#e8dcc0', 'flat', 3], ['buri', 'ブリ', 130, 's', '3', 1.9, '#4f7080', '#f0ead0', 'n', 3], ['kinmedai', 'キンメダイ', 140, 's', '03', 1.2, '#d83a30', '#ffb0a0', 'fat', 4], ['ankou', 'アンコウ', 150, 's', '3', 1.6, '#5a4a40', '#c8b8a0', 'fat', 4], ['iseebi', 'イセエビ', 170, 's', '23', 1.2, '#a83428', '#e07858', 'crab', 4], ['coelacanth', 'シーラカンス', 680, 's', '3', 2.4, '#3c4c68', '#8898b0', 'fat', 5]
  ].forEach(([id, n, p, where, se, size, col, col2, form, rare]) => { FISH[id] = { id, n, p, where, se, size, rare }; add(id, n, 'fish', p, ['fish', form, col, col2, size]); });
  // ---------- 虫 ----------
  const BUGS = {};
  [
    ['monshiro', 'モンシロチョウ', 12, '0', 'day', '#ffffff', 'butter', 1], ['kiageha', 'アゲハチョウ', 26, '01', 'day', '#ffd84a', 'butter', 2], ['aoageha', 'アオスジアゲハ', 44, '1', 'day', '#3fc0e8', 'butter', 3], ['oomurasaki', 'オオムラサキ', 90, '1', 'day', '#7a4cd0', 'butter', 4], ['akiakane', 'アキアカネ', 20, '2', 'day', '#e8402c', 'dragon', 1], ['oniyanma', 'オニヤンマ', 56, '12', 'day', '#3a3a30', 'dragon', 3], ['itotonbo', 'イトトンボ', 18, '01', 'day', '#5ab4e8', 'dragon', 1],
    ['tento', 'テントウムシ', 14, '02', 'day', '#e8301f', 'beetle', 1], ['kanabun', 'カナブン', 16, '1', 'all', '#4f9c5a', 'beetle', 1], ['kabuto', 'カブトムシ', 70, '1', 'night', '#5a3018', 'horn', 3], ['kuwagata', 'ミヤマクワガタ', 76, '1', 'night', '#33241c', 'horn', 3], ['tamamushi', 'タマムシ', 100, '1', 'day', '#3fcf7a', 'beetle', 4], ['hotaru', 'ゲンジボタル', 48, '1', 'night', '#e8ff7a', 'glow', 2],
    ['semi', 'ヒグラシ', 14, '1', 'day', '#7a6a48', 'beetle', 1], ['suzumushi', 'スズムシ', 30, '2', 'night', '#4a4038', 'hop', 2], ['kirigirisu', 'キリギリス', 22, '12', 'day', '#6cb44a', 'hop', 1], ['batta', 'トノサマバッタ', 12, '012', 'day', '#7cc450', 'hop', 1], ['kamakiri', 'カマキリ', 38, '2', 'day', '#6fbf4a', 'hop', 2], ['minomushi', 'ミノムシ', 26, '23', 'all', '#8a6a44', 'cocoon', 1], ['yukimushi', 'ユキムシ', 32, '3', 'day', '#f4faff', 'glow', 2], ['fuyushaku', 'フユシャク', 28, '3', 'night', '#d8c8b0', 'butter', 1], ['hoshicho', 'ホシクズチョウ', 260, '0123', 'night', '#ffe98a', 'butter', 5],
    ['ruritateha', 'ルリタテハ', 40, '02', 'day', '#2c3a6a', 'butter', 2], ['asagimadara', 'アサギマダラ', 72, '02', 'day', '#8fd0c8', 'butter', 3], ['kuroageha', 'クロアゲハ', 34, '01', 'day', '#26242c', 'butter', 2], ['karasuageha', 'ミヤマカラスアゲハ', 130, '01', 'day', '#1f6a78', 'butter', 4], ['usubashiro', 'ウスバシロチョウ', 46, '0', 'day', '#eef0e8', 'butter', 2], ['oomizuao', 'オオミズアオ', 110, '01', 'night', '#bfe4cc', 'butter', 4], ['kareha', 'カレハガ', 24, '2', 'night', '#b0703a', 'butter', 1],
    ['shiokara', 'シオカラトンボ', 20, '12', 'day', '#7a9ab8', 'dragon', 1], ['haguro', 'ハグロトンボ', 42, '1', 'day', '#1f3a34', 'dragon', 2], ['hanmyou', 'ハンミョウ', 58, '01', 'day', '#2f8a5a', 'beetle', 3], ['ruriboshi', 'ルリボシカミキリ', 120, '1', 'day', '#4a9ac8', 'beetle', 4], ['nokogiri', 'ノコギリクワガタ', 64, '1', 'night', '#5a2a1c', 'horn', 3], ['ookuwa', 'オオクワガタ', 320, '1', 'night', '#1c1a1c', 'horn', 5], ['enma', 'エンマコオロギ', 20, '2', 'night', '#33261e', 'hop', 1], ['matsumushi', 'マツムシ', 46, '2', 'night', '#a8804a', 'hop', 3], ['heike', 'ヘイケボタル', 40, '1', 'night', '#d8f06a', 'glow', 2], ['fuyuko', 'ウスタビガ', 60, '3', 'night', '#d8a83a', 'butter', 3], ['himebotaru', 'ヒメボタル', 90, '0', 'night', '#f4e07a', 'glow', 4]
  ].forEach(([id, n, p, se, tm, col, form, rare]) => { BUGS[id] = { id, n, p, se, tm, col, form, rare }; add(id, n, 'bug', p, ['bug', form, col]); });

  // 作った物の値段と経験値は、材料と時間から決める
  const RMAP = {}; for (const r of RECIPES) RMAP[r.id] = r;
  const FISHP = 30;
  const priceOf = (id, seen) => { const it = I[id]; if (!it) throw new Error('no item ' + id); const r = RMAP[id]; if (!r || it._d) return it.p; if (seen && seen.includes(id)) throw new Error('loop ' + id); let s = 0; for (const j in r.ing) s += (j === '_fish' ? FISHP : priceOf(j, (seen || []).concat(id))) * r.ing[j]; it.p = Math.max(1, Math.round((s * 1.22 + r.t * 0.5) / r.q)); it._d = 1; return it.p; };
  for (const r of RECIPES) { priceOf(r.id); r.xp = Math.round(2 + r.t / 5 + I[r.id].p * r.q / 40); }
  for (const q of Object.values(PLACE)) if (q.buy > 1 && I[q.id].p > q.buy / 2) I[q.id].p = Math.floor(q.buy / 2);   // 店で買って売り戻しても、もうからないように
  for (const id of AUTO) { const v = I[id].p * 2.4 + 2; I[id].buy = PLACE[id].buy = v < 40 ? Math.ceil(v) : v < 400 ? Math.ceil(v / 5) * 5 : Math.ceil(v / 50) * 50; }

  // ---------- 自然の物：[名前, とれる物, 高さ, 通れるか, 道具] ----------
  const WILD = {
    n_kusa: { n: '草むら', out: { kusa: [2, 3] }, act: '刈る', xp: 1 }, n_eda: { n: '枝', out: { eda: [1, 2] }, act: '拾う', xp: 1 },
    n_ki: { n: '雑木', out: { mokuzai: [2, 3], eda: [0, 2] }, act: '伐る', xp: 4, hp: 3, solid: 1, tool: 'ono' }, n_ooki: { n: '大木', out: { mokuzai: [4, 6], donguri: [1, 3] }, act: '伐る', xp: 8, hp: 5, solid: 1, tool: 'ono' },
    n_iwa: { n: '岩', out: { ishi: [2, 4], nendo: [0, 2] }, act: '砕く', xp: 5, hp: 3, solid: 1, tool: 'tsuru' }, n_koseki: { n: '鉱石を含む岩', out: { ishi: [1, 2], tetsu: [2, 3], kin: [0, 1] }, act: '砕く', xp: 12, hp: 5, solid: 1, tool: 'tsuru' }, n_hoshi: { n: '星晶の岩', out: { hoseki: [1, 1], kin: [1, 2] }, act: '砕く', xp: 30, hp: 7, solid: 1, tool: 'tsuru' },
    n_yomogi: { n: 'よもぎ', out: { yomogi: [2, 3] }, act: '摘む', xp: 2 }, n_donguri: { n: 'どんぐり', out: { donguri: [2, 3] }, act: '拾う', xp: 2 }, n_kinoko: { n: 'きのこ', out: { kinoko: [1, 2] }, act: '採る', xp: 3 }, n_kinomi: { n: '木の実の茂み', out: { kinomi: [2, 3] }, act: '摘む', xp: 3 }, n_takenoko: { n: '筍', out: { takenoko: [1, 1] }, act: '掘る', xp: 4 },
    n_nobana: { n: '野の花', out: { nobana: [2, 3] }, act: '摘む', xp: 2 }, n_hanabira: { n: '花びら溜まり', out: { hanabira: [2, 3] }, act: '拾う', xp: 2 },
    n_kai: { n: '貝殻', out: { kaigara: [1, 2] }, act: '拾う', xp: 2 }, n_sakuragai: { n: '桜貝', out: { sakuragai: [1, 1] }, act: '拾う', xp: 4 }, n_kaiso: { n: '海藻', out: { kaiso: [1, 2], shio: [0, 1] }, act: '拾う', xp: 2 }, n_sango: { n: '珊瑚', out: { sango: [1, 1] }, act: '拾う', xp: 5 }, n_suna: { n: '砂の山', out: { suna: [2, 4], shio: [0, 1] }, act: '掘る', xp: 2 }, n_yunohana: { n: '湯の花', out: { yunohana: [1, 2] }, act: '採る', xp: 5 }
  };

  // ---------- 土地 ----------
  const REGIONS = [
    { id: 'home', n: '里の庭', gx: 1, gz: 1, lv: 0, cost: 0, spawn: { n_kusa: 9, n_eda: 7, n_ki: 5, n_iwa: 3, n_nobana: 4, n_donguri: 2, n_yomogi: 2 } },
    { id: 'plaza', n: '石畳の広場', gx: 1, gz: 0, lv: 0, cost: 0, spawn: { n_nobana: 5, n_kusa: 4, n_hanabira: 3, n_eda: 3 } },
    { id: 'forest', n: '西の森', gx: 0, gz: 1, lv: 4, cost: 400, d: '大木が多く、木材・きのこ・よもぎ・どんぐりが採れます', spawn: { n_ooki: 14, n_ki: 12, n_kinoko: 7, n_kinomi: 6, n_yomogi: 7, n_donguri: 6, n_takenoko: 4, n_eda: 6, n_kusa: 6 } },
    { id: 'beach', n: '桜貝の浜', gx: 1, gz: 2, lv: 6, cost: 1200, d: '海釣りができ、貝殻・砂・塩が手に入ります', spawn: { n_kai: 9, n_sakuragai: 3, n_kaiso: 7, n_suna: 7, n_sango: 2 } },
    { id: 'flower', n: '風待ちの花野', gx: 2, gz: 1, lv: 9, cost: 3000, d: '野の花が一面に咲き、蝶が集まります', spawn: { n_nobana: 16, n_hanabira: 12, n_yomogi: 6, n_kusa: 6, n_kinomi: 5 } },
    { id: 'rock', n: '採石の丘', gx: 2, gz: 0, lv: 11, cost: 5500, d: '石・粘土・鉄・金が採れます。まれに星晶も見つかります', spawn: { n_iwa: 14, n_koseki: 10, n_hoshi: 2, n_eda: 4 } },
    { id: 'lake', n: '奥の湖', gx: 0, gz: 0, lv: 16, cost: 10000, d: '大型の淡水魚が棲んでいます。鉱石も少し採れます', spawn: { n_ooki: 6, n_takenoko: 6, n_kinoko: 5, n_kusa: 8, n_nobana: 6, n_koseki: 3 } },
    { id: 'onsen', n: '湯煙の谷', gx: 0, gz: 2, lv: 22, cost: 20000, d: '温泉が湧いています。湯の花が採れます', spawn: { n_yunohana: 8, n_iwa: 6, n_koseki: 5, n_takenoko: 6, n_kinoko: 4 } },
    { id: 'cloud', n: '雲居の丘', gx: 2, gz: 2, lv: 28, cost: 45000, d: '島でいちばん高い丘です。言い伝えでは、雲の主が眠っています', spawn: { n_hoshi: 5, n_hanabira: 8, n_nobana: 10, n_kinomi: 5 } }
  ];

  // ---------- 色：名前つきの色。染料をまぜた色にいちばん近い物になる ----------
  const COLORS = [   // 並び順は保存データで使うので、足すときは最後に足す
    ['白', '#ffffff'], ['生成り', '#f3e6cc'], ['象牙色', '#fff0b8'], ['檸檬色', '#ffe75a'], ['山吹', '#f9bf28'], ['橙', '#f28c28'], ['杏色', '#f7b27a'], ['珊瑚色', '#f47c6a'], ['朱', '#e2512f'], ['紅', '#cf2e38'], ['臙脂', '#8f2433'], ['薔薇色', '#e0466e'], ['桃色', '#f58db2'], ['桜色', '#fcc6d6'], ['薄紅', '#f2a7a8'], ['躑躅', '#d04a9c'], ['牡丹色', '#a6337c'], ['藤色', '#b89ae0'], ['淡藤', '#d4c2ee'], ['菫色', '#7d50c0'], ['茄子紺', '#432a63'], ['瑠璃', '#2c56b4'], ['青', '#4a80d8'], ['空色', '#8cc0f0'], ['水色', '#c4e2f6'], ['紺', '#22315f'], ['藍鼠', '#55708c'], ['浅葱', '#3fa0a8'], ['水浅葱', '#8fd0cc'], ['深緑', '#2f6242'], ['緑', '#4c9a50'], ['若葉色', '#8cc85a'], ['若草色', '#c2e08a'], ['抹茶色', '#a3ab56'], ['鶯色', '#74783a'], ['海松', '#565a2c'], ['茶', '#7a4c2c'], ['栗色', '#573020'], ['飴色', '#b9793e'], ['亜麻色', '#d9b48c'], ['芥子', '#c99a2a'], ['煉瓦色', '#ac5138'], ['小豆色', '#74404a'], ['黒', '#2c2b31'], ['墨', '#53525a'], ['鼠', '#8f9098'], ['銀鼠', '#c8cad0'], ['桜鼠', '#c7a6ac'], ['藤鼠', '#8d84a8'], ['松葉色', '#5f7d5c'], ['茜', '#b7282e'], ['蘇芳', '#973c3f'], ['深緋', '#7b3a32'], ['柿渋', '#9f563a'], ['黄丹', '#ee7948'], ['洗朱', '#d0826c'], ['柑子', '#f6ad49'], ['承和', '#fddea5'], ['支子', '#fbca4d'], ['菜種', '#c9a13b'], ['黄土', '#c39143'], ['金茶', '#c7802d'], ['狐色', '#bf783e'], ['朽葉色', '#917347'], ['煤竹', '#6f514c'], ['憲法', '#543f32'], ['檜皮', '#965036'], ['焦茶', '#6f4b3e'], ['鳶', '#95483f'], ['桑の実色', '#55295b'], ['紅梅', '#f2a0a1'], ['鴇', '#f4b3c2'], ['石竹', '#e5abbe'], ['撫子', '#eebbcb'], ['灰桜', '#e8d3d1'], ['虹色', '#f6bfbc'], ['甚三紅', '#ee827c'], ['梅鼠', '#c099a0'], ['江戸紫', '#745399'], ['京紫', '#9d5b8b'], ['古代紫', '#895b8a'], ['若紫', '#bc64a4'], ['紅藤', '#cca6bf'], ['桔梗色', '#5654a2'], ['藤納戸', '#706caa'], ['二藍', '#915c8b'], ['滅紫', '#594255'], ['紫苑', '#867ba9'], ['竜胆', '#9079ad'], ['瓶覗', '#a2d7dd'], ['浅縹', '#84b9cb'], ['縹', '#2792c3'], ['藍', '#165e83'], ['群青', '#4c6cb3'], ['露草色', '#38a1db'], ['納戸', '#008899'], ['鉄', '#005243'], ['勝', '#4d5a77'], ['藍白', '#ebf6f7'], ['花浅葱', '#2a83a2'], ['舛花', '#5b7e91'], ['紺青', '#192f60'], ['青磁', '#7ebea5'], ['若竹', '#68be8d'], ['常磐', '#007b43'], ['木賊', '#3b7960'], ['千歳緑', '#316745'], ['青竹', '#7ebeab'], ['白緑', '#d6e9ca'], ['柳色', '#a8c97f'], ['苗色', '#b0ca71'], ['萌黄', '#aacf53'], ['裏葉', '#c1d8ac'], ['山葵', '#a8bf93'], ['老竹', '#769164'], ['利休鼠', '#888e7e'], ['柳茶', '#a1a46d'], ['苔色', '#69821b'], ['麹塵', '#6e7955'], ['千歳茶', '#494a41'], ['藍鉄', '#393f4c'], ['消炭', '#524e4d'], ['鈍', '#727171'], ['素鼠', '#9fa0a0'], ['白鼠', '#dcdddd'], ['絹鼠', '#dddcd6'], ['鳩羽', '#95859c'], ['江戸鼠', '#928178'], ['丁子', '#ad7d4c'], ['香色', '#efcd9a'], ['胡桃色', '#a86f4c'], ['白茶', '#ddbb99'], ['砂色', '#dcd3b2'], ['煎茶', '#8c6450'], ['海老茶', '#773c30']
  ].map(([n, c], i) => ({ n, c, i }));
  const PATTERNS = [['無地', 1], ['縞', 5], ['水玉', 6], ['格子', 8], ['小花', 11], ['星', 14], ['菱', 17], ['雲', 24], ['市松', 5, 2], ['鱗', 5, 4], ['矢絣', 5, 6], ['青海波', 5, 8], ['七宝', 5, 10], ['麻の葉', 5, 12], ['唐草', 5, 15], ['縦縞', 4, 0, 1], ['細縞', 4, 0, 1], ['綾織', 5, 0, 1], ['千鳥格子', 8, 0, 1], ['霜降り', 4, 0, 1], ['杉綾', 10, 0, 1], ['網代', 9, 0, 1]].map(([n, lv, rank, hata], i) => ({ n, lv, rank: rank || 0, i, hata: hata || 0 }));   // hata: 機で織って出す柄（あとから染めては付けられない）
    // rank: 工房の評判がこの位になると使える

  const TOOLS = {
    jouro: { n: 'じょうろ', d: ['1枚の畑に水をやります', '続いた畑3枚に、まとめて水をやります', '続いた畑9枚に、まとめて水をやります', '続いた畑25枚に、まとめて水をやります'], up: [{ coin: 300, ishi: 10 }, { coin: 1500, tetsuita: 3 }, { coin: 8000, kinita: 2 }] },
    kama: { n: '鎌', d: ['1枚ずつ、種まきと収穫をします', '続いた畑3枚を、まとめて扱えます', '続いた畑9枚を、まとめて扱えます', '続いた畑25枚を、まとめて扱えます'], up: [{ coin: 400, ishi: 10, ita: 4 }, { coin: 1800, tetsuita: 3 }, { coin: 9000, kinita: 2 }] },
    ono: { n: '斧', d: ['並の切れ味です', '1回分、早く伐れます', '2回分早く伐れ、木材が1つ増えます', 'ひと振りで伐れ、木材が2つ増えます'], up: [{ coin: 300, ishi: 12 }, { coin: 1400, tetsuita: 2 }, { coin: 7000, kinita: 2 }] },
    tsuru: { n: 'つるはし', d: ['並の硬さです', '1回分、早く砕けます', '2回分早く砕け、石が1つ増えます', 'ひと振りで砕け、石が2つ増えます'], up: [{ coin: 300, ishi: 12, ita: 2 }, { coin: 1600, tetsuita: 2 }, { coin: 8000, kinita: 2 }] },
    sao: { n: '釣り竿', d: ['並の竿です', '合わせの間合いが、少し長くなります', '珍しい魚がかかりやすくなります', '大物がよくかかります'], up: [{ coin: 400, ita: 4, rope: 2 }, { coin: 2000, tetsuita: 2, ito_kinu: 2 }, { coin: 9000, kinita: 2 }] },
    ami: { n: '捕虫網', d: ['並の網です', '逃げられにくくなります', 'さらに逃げられにくくなります', 'ほとんど逃しません'], up: [{ coin: 400, ita: 2, ito_ke: 4 }, { coin: 2000, tetsuita: 1, ito_kinu: 3 }, { coin: 9000, kinita: 1, hoseki: 1 }] }
  };
  const CATS = { crop: '作物', fruit: '果実', animalp: '畜産', mat: '素材', yarn: '糸', cloth: '布', dye: '染料', food: '料理', fish: '魚', bug: '虫', seed: '種', tree: '樹木', animal: '動物', station: '設備', place: '家具', wear: '服' };
  // 育種する花：[id, 名前, 形]
  const FLOWERS = [['bara', '薔薇', 'rose'], ['tsubaki', '椿', 'cup'], ['botan', '牡丹', 'peony'], ['kiku', '菊', 'mum'], ['asagao', '朝顔', 'bell'], ['yuri', '百合', 'lily'], ['kikyo', '桔梗', 'star'], ['ran', '蘭', 'orchid']].map(([id, n, form], i) => ({ id, n, form, i }));
  // 花の色。遺伝子（赤・黄・青を0～2ずつ）から決まる。鍵は「赤黄青」
  const FCOL = { '000': ['白', '#f7f5ee'], 100: ['淡紅', '#eeb4bc'], 200: ['紅', '#b8283c'], '010': ['淡黄', '#f3e9b4'], '020': ['黄', '#e6bf35'], '001': ['藤鼠', '#b3aec8'], '002': ['瑠璃', '#3557a6'], 110: ['杏', '#eeb183'], 210: ['朱', '#cf4a2e'], 120: ['山吹', '#e79f2c'], 220: ['橙', '#dd7328'], 101: ['藤', '#ab93cf'], 201: ['牡丹', '#a83a78'], 102: ['桔梗', '#5d5aac'], 202: ['紫紺', '#4b2458'], '011': ['若緑', '#cbdba6'], '021': ['萌黄', '#a9bf4a'], '012': ['青磁', '#8fbfae'], '022': ['翡翠', '#3f9a7c'], x: ['海老茶', '#6f3234'], 222: ['黒', '#26212a'] };
  const FFORM = ['一重', '八重', '覆輪', '八重覆輪'];
  for (const f of FLOWERS) pl('fl_' + f.id, f.n, 'both', 12, 0, 1, 1, 0, { flower: f.i });
  const D = { I, CROPS, TREES, ANIMALS, STATIONS, PLACE, WEAR, RECIPES, RMAP, FISH, BUGS, WILD, REGIONS, COLORS, PATTERNS, DYES, TOOLS, CATS, COAT, SLOTS, FLOWERS, FCOL, FFORM, SEASON: ['春', '夏', '秋', '冬'], FES: ['花の宴', '夏越しの祭', '収穫祭', '雪灯りの夜'] };
  if (typeof module !== 'undefined') module.exports = D; else window.D = D;
})();
