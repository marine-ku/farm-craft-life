// 農園クラフトライフ：服の形の追加分（avatar.js の build から呼ばれる。1点につき1つの描き方）
(() => {
  'use strict';
  // q: { b 胴, H 頭, arms, legs, w 着ている品, k 2色め, c1 1色め, paint(部位の描き先, 描き方), body, sleeve, skirt, collar, btn, HY 頭の高さ }
  const PI = Math.PI, { tone, flower } = window.Models, RX = { rx: PI / 2 }, WT = '#fbf6ec', GOLD = '#c9a24e';
  const front = (q, w, h, y, d, at) => q.paint(q.b, (c) => { for (const s of [1, -1]) q.b.box(w, h, d, s * at, y, -0.006, c, { r: 0.05 }); q.b.box(at * 2 + w * 0.7, h, 0.12, 0, y, -d * 0.31, c, { r: 0.05 }); });   // 前の開いた上着
  const inner = (q, c = WT) => { q.b.lat([[0.147, 0], [0.13, 0.26], [0.07, 0.34]], 0, 0.27, 0, c); }, innerArm = (q, c = WT, l = 0.18) => q.arms((a) => { a.cyl(0.05, 0.056, l, 0, -l + 0.02, 0, c, { seg: 9 }); a.sph(0.054, 0, 0.01, 0, c, { seg: 9 }); });
  const leg = (q, r0, r1, len) => q.legs((a) => q.paint(a, (c) => a.cyl(r0, r1, len, 0, -len + 0.01, 0, c, { seg: 10 }))), hip = (q, r = 0.155) => { q.paint(q.b, (c) => q.b.cyl(r - 0.003, r + 0.004, 0.12, 0, 0.235, 0, c, { seg: 16 })); q.b.cyl(r, r, 0.025, 0, 0.335, 0, q.k, { seg: 16 }); };
  const shoe = (q, hh, fn, r = 0.068) => q.legs((a) => { q.paint(a, (c) => { a.sph(r, 0, -0.232, 0.022, c, { sz: 1.35, sy: 0.72 }); if (hh) a.cyl(r - 0.004, r - 0.002, hh, 0, -0.24, 0, c, { seg: 10 }); }); fn(a); }), sole = (a, c, h = 0.024) => a.cyl(0.066, 0.063, h, 0, -0.283, 0.022, c, { seg: 16, sz: 1.38 });
  const sock = (q, top, fn) => q.legs((a) => { q.paint(a, (c) => { a.cyl(0.0605, 0.057, top + 0.235, 0, -0.235, 0, c, { seg: 10 }); a.sph(0.0615, 0, -0.243, 0.016, c, { sz: 1.27, sy: 0.72, seg: 10 }); }); if (fn) fn(a); });
  const glove = (q, fn) => q.arms((a) => { q.paint(a, (c) => a.sph(0.056, 0, -0.236, 0, c, { seg: 10 })); fn(a); });
  const cross = (q, c = WT) => { for (const s of [1, -1]) q.b.box(0.035, 0.17, 0.03, s * 0.04, 0.45, 0.122, c, { rz: s * 0.42, r: 0.008 }); };   // 打ち合わせの衿
  const ears = (q, fn) => { for (const s of q.only ? [1] : [1, -1]) { q.H.sph(0.012, s * 0.292, q.HY - 0.055, 0.012, GOLD, { seg: 6 }); fn(s, s * 0.294, q.HY - 0.07); } };
  const glasses = (q, r, t, lens) => { const { H, HY, c1 } = q; for (const s of [1, -1]) { H.tor(r, t, s * 0.092, HY - 0.02, 0.262, c1); if (lens) H.cyl(r, r, 0.006, s * 0.092, HY - 0.02, 0.26, lens, { rx: PI / 2, seg: 14 }); H.box(0.012, 0.012, 0.26, s * 0.216, HY - 0.012, 0.135, c1, { r: 0.004, ry: -s * 0.4 }); } H.box(0.05, 0.012, 0.012, 0, HY - 0.016, 0.268, lens ? c1 : q.k, { r: 0.003 }); };

  window.WearMore = {
    // ---- 上衣
    polo: (q) => { q.body(1.03); q.sleeve(0.1, 0.061); for (const s of [1, -1]) q.b.box(0.075, 0.026, 0.06, s * 0.045, 0.592, 0.075, q.k, { rz: -s * 0.4, rx: 0.5 }); q.b.box(0.045, 0.12, 0.012, 0, 0.45, 0.137, q.k, { rx: -0.12, r: 0.005 }); q.arms((a) => a.tor(0.06, 0.009, 0, -0.077, 0, q.k, RX)); },
    turtle: (q) => { q.body(1.06); q.sleeve(0.2, 0.062); q.paint(q.b, (c) => { q.b.cyl(0.082, 0.09, 0.08, 0, 0.57, 0, c, { seg: 14 }); q.b.tor(0.078, 0.02, 0, 0.645, 0, c, RX); }); q.b.tor(0.152, 0.018, 0, 0.29, 0, q.k, RX); },
    tunic: (q) => { q.body(1.06); q.sleeve(0.16, 0.068); q.skirt('top', 0.205, 0.17, 0.33); q.b.tor(0.203, 0.012, 0, 0.215, 0, q.k, RX); q.collar(q.k, 0.08); q.b.box(0.03, 0.13, 0.012, 0, 0.45, 0.142, q.k, { rx: -0.1, r: 0.004 }); q.arms((a) => a.tor(0.066, 0.01, 0, -0.135, 0, q.k, RX)); },
    jacket: (q) => { inner(q); front(q, 0.135, 0.34, 0.24, 0.31, 0.098); q.sleeve(0.2, 0.067); for (const s of [1, -1]) q.b.box(0.045, 0.17, 0.02, s * 0.052, 0.41, 0.15, q.k, { rz: s * 0.3, rx: -0.14, r: 0.006 }); q.btn(q.k, 2, 0.31); q.b.box(0.05, 0.03, 0.012, 0.1, 0.46, 0.14, WT, { r: 0.003 }); },
    jumper: (q) => { inner(q); innerArm(q); q.skirt('top', 0.25, 0.24, 0.36); q.paint(q.b, (c) => { q.b.box(0.2, 0.15, 0.05, 0, 0.38, 0.12, c, { r: 0.02 }); for (const s of [1, -1]) q.b.box(0.045, 0.2, 0.31, s * 0.08, 0.44, 0, c, { r: 0.015 }); }); q.b.tor(0.147, 0.016, 0, 0.385, 0, q.k, RX); for (const s of [1, -1]) q.b.sph(0.015, s * 0.078, 0.5, 0.152, q.k, { seg: 6 }); },
    tsunagi: (q) => { q.body(1.08); q.sleeve(0.2, 0.066); hip(q, 0.16); leg(q, 0.079, 0.076, 0.21); q.b.box(0.022, 0.3, 0.012, 0, 0.28, 0.16, q.k, { r: 0.004, rx: -0.05 }); q.collar(q.k, 0.086); for (const s of [1, -1]) q.b.box(0.07, 0.06, 0.014, s * 0.08, 0.45, 0.143, q.k, { r: 0.006, rx: -0.12 }); },
    samue: (q) => { q.body(1.1); q.sleeve(0.15, 0.072); q.skirt('top', 0.18, 0.13, 0.33); leg(q, 0.076, 0.068, 0.17); cross(q, q.k); q.b.sph(0.024, 0.09, 0.36, 0.155, q.k, { sx: 1.7, seg: 7 }); q.arms((a) => a.tor(0.07, 0.009, 0, -0.127, 0, q.k, RX)); },
    // ---- 下衣
    wide: (q) => { hip(q); leg(q, 0.08, 0.105, 0.2); },
    jogger: (q) => { hip(q); leg(q, 0.08, 0.066, 0.2); q.legs((a) => a.tor(0.063, 0.017, 0, -0.185, 0, q.k, RX)); for (const s of [1, -1]) q.b.cyl(0.006, 0.006, 0.08, s * 0.02, 0.27, 0.165, q.k, { seg: 4 }); },
    maki: (q) => { q.skirt('bottom', 0.215, 0.22, 0.31); q.b.cyl(0.152, 0.152, 0.03, 0, 0.34, 0, q.k, { seg: 16 }); q.b.box(0.024, 0.22, 0.014, 0.075, 0.13, 0.178, q.k, { rx: -0.28, rz: 0.12, r: 0.004 }); for (const s of [1, -1]) q.b.sph(0.03, 0.1 + s * 0.03, 0.352, 0.125, q.k, { sx: 1.4, seg: 7 }); },
    hakama: (q) => { q.skirt('bottom', 0.235, 0.31, 0.33); q.b.cyl(0.158, 0.158, 0.05, 0, 0.34, 0, q.k, { seg: 16 }); for (let i = -2; i < 3; i++) q.b.box(0.012, 0.3, 0.012, i * 0.052, 0.07, 0.196 - Math.abs(i) * 0.013, tone(q.c1, 0.78), { rx: -0.27, rz: i * 0.06, r: 0.003 }); q.b.box(0.09, 0.03, 0.03, 0, 0.35, 0.155, q.k, { r: 0.01 }); },
    // ---- 羽織り
    poncho: (q) => { q.paint(q.b, (c) => q.b.lat([[0.29, 0], [0.225, 0.16], [0.09, 0.33]], 0, 0.285, 0, c, { seg: 18 })); q.b.tor(0.288, 0.014, 0, 0.29, 0, q.k, RX); q.b.tor(0.088, 0.026, 0, 0.605, 0, q.k, RX); for (let i = 0; i < 18; i++) { const t = i / 18 * PI * 2; q.b.cyl(0.008, 0.008, 0.05, Math.cos(t) * 0.288, 0.24, Math.sin(t) * 0.288, q.k, { seg: 4 }); } },
    haori: (q) => { front(q, 0.15, 0.42, 0.17, 0.35, 0.115); q.arms((a) => q.paint(a, (c) => { a.cyl(0.072, 0.082, 0.17, 0, -0.14, 0, c, { seg: 10 }); a.box(0.08, 0.18, 0.15, 0, -0.25, -0.03, c, { r: 0.02 }); a.sph(0.072, 0, 0.012, 0, c, { seg: 9 }); })); for (const s of [1, -1]) q.b.box(0.028, 0.34, 0.02, s * 0.052, 0.24, 0.172, tone(q.c1, 0.82), { r: 0.006 }); q.b.cyl(0.009, 0.009, 0.1, -0.05, 0.4, 0.185, q.k, { rz: -PI / 2, seg: 5 }); q.b.sph(0.02, 0, 0.395, 0.188, q.k, { seg: 7 }); },
    // ---- 帽子・髪飾り
    bandana: (q) => { q.paint(q.H, (c) => { q.H.half(0.293, 0, q.HY + 0.055, -0.03, c, { sy: 0.88, rx: -0.2 }); q.H.box(0.2, 0.16, 0.03, 0, q.HY - 0.14, -0.29, c, { rx: 0.25, r: 0.012 }); }); q.H.sph(0.035, 0, q.HY + 0.01, -0.31, q.k, { seg: 8 }); q.H.tor(0.291, 0.012, 0, q.HY + 0.06, -0.03, q.k, { rx: PI / 2 - 0.2 }); },
    band: (q) => { q.paint(q.H, (c) => q.H.tor(0.283, 0.03, 0, q.HY + 0.1, -0.015, c, { rx: PI / 2 - 0.42, sz: 1.5 })); q.H.sph(0.035, 0.2, q.HY + 0.2, 0.14, q.k, { seg: 8 }); },
    mimiate: (q) => { q.H.tor(0.292, 0.016, 0, q.HY, 0, q.k, { arc: PI }); for (const s of [1, -1]) { q.paint(q.H, (c) => q.H.blob(0.085, s * 0.285, q.HY - 0.02, 0, c, 1, { sx: 0.65 })); } },
    silk: (q) => { const y = q.HY + 0.13; q.paint(q.H, (c) => { q.H.half(0.268, 0, y, -0.02, c, { sy: 0.98 }); q.H.cyl(0.37, 0.35, 0.024, 0, y - 0.006, -0.02, c, { seg: 22 }); }); q.H.tor(0.27, 0.024, 0, y + 0.035, -0.02, q.k, RX); },
    // ---- 靴下・履物
    kutsushita: (q) => sock(q, -0.13, (a) => a.tor(0.06, 0.009, 0, -0.135, 0, q.k, RX)), high: (q) => sock(q, -0.035, (a) => { for (const y of [-0.04, -0.062]) a.tor(0.0615, 0.007, 0, y, 0, q.k, RX); }), tabi: (q) => sock(q, -0.16, (a) => { a.box(0.125, 0.014, 0.18, 0, -0.29, 0.02, q.k, { r: 0.006 }); a.box(0.006, 0.02, 0.05, 0.012, -0.225, 0.075, q.k, { r: 0.002 }); }),
    tights: (q) => { sock(q, 0.01); q.paint(q.b, (c) => q.b.cyl(0.149, 0.151, 0.1, 0, 0.238, 0, c, { seg: 16 })); },
    kawagutsu: (q) => shoe(q, 0.05, (a) => { sole(a, tone(q.c1, 0.55), 0.03); a.box(0.03, 0.012, 0.06, 0, -0.19, 0.055, q.k, { rx: 0.5, r: 0.004 }); a.box(0.03, 0.02, 0.03, 0, -0.283, -0.05, '#3a2c26', { r: 0.004 }); }),
    nagagutsu: (q) => shoe(q, 0.18, (a) => { a.tor(0.066, 0.012, 0, -0.063, 0, q.k, RX); sole(a, q.k, 0.026); }), pumps: (q) => shoe(q, 0, (a) => { a.box(0.034, 0.05, 0.034, 0, -0.29, -0.05, q.k, { r: 0.006 }); for (const s of [1, -1]) a.sph(0.018, s * 0.016, -0.195, 0.085, q.k, { sx: 1.2, seg: 6 }); }, 0.064),
    // ---- 手袋
    tebukuro: (q) => glove(q, (a) => { q.paint(a, (c) => a.cyl(0.046, 0.044, 0.05, 0, -0.215, 0, c, { seg: 9 })); a.tor(0.046, 0.011, 0, -0.166, 0, q.k, RX); }), miton: (q) => glove(q, (a) => { q.paint(a, (c) => a.sph(0.024, 0, -0.225, 0.052, c, { sy: 1.4, seg: 7 })); a.cyl(0.054, 0.056, 0.045, 0, -0.205, 0, q.k, { seg: 10 }); }), nagate: (q) => glove(q, (a) => { q.paint(a, (c) => a.cyl(0.046, 0.043, 0.17, 0, -0.225, 0, c, { seg: 10 })); a.tor(0.046, 0.008, 0, -0.055, 0, q.k, RX); }),
    // ---- 耳飾り・首飾り
    shizuku: (q) => ears(q, (s, x, y) => q.H.sph(0.019, x, y - 0.03, 0.012, q.c1, { sy: 1.7, seg: 9 })), wa: (q) => ears(q, (s, x, y) => q.H.tor(0.036, 0.0075, x, y - 0.028, 0.012, q.c1, { ry: 0.5 * s })), hanamimi: (q) => ears(q, (s, x, y) => q.H.at(x + s * 0.004, y, 0.014, { rz: -s * PI / 2 }, () => flower(q.H, 0, 0, 0, q.c1, 0.036, 5, q.k))),
    tama: (q) => { for (let i = 0; i < 18; i++) { const t = i / 18 * PI * 2, c = Math.cos(t); q.b.sph(0.019, Math.sin(t) * 0.112, 0.575 - (c > 0 ? c * c * 0.07 : 0), c * 0.112 + (c > 0 ? c * 0.028 : 0), i % 3 ? q.c1 : q.k, { seg: 7 }); } },
    scarf: (q) => { q.paint(q.b, (c) => { q.b.tor(0.092, 0.033, 0, 0.6, 0.004, c, RX); for (const s of [1, -1]) q.b.box(0.055, 0.12, 0.02, s * 0.034, 0.455, 0.148, c, { rz: s * 0.28, rx: -0.12, r: 0.008 }); }); q.b.sph(0.028, 0, 0.575, 0.115, q.k, { seg: 8 }); },
    tie: (q) => { q.paint(q.b, (c) => q.b.box(0.05, 0.2, 0.014, 0, 0.35, 0.163, c, { rx: -0.08, r: 0.006 })); q.b.box(0.036, 0.035, 0.026, 0, 0.55, 0.128, q.k, { r: 0.008 }); q.b.tor(0.08, 0.014, 0, 0.585, 0.01, q.k, RX); },
    // ---- 眼鏡・鞄
    marumegane: (q) => glasses(q, 0.068, 0.0075), iromegane: (q) => glasses(q, 0.062, 0.01, q.k),
    kago: (q) => { q.b.box(0.022, 0.42, 0.33, 0, 0.28, 0, q.k, { rz: 0.62, r: 0.008 }); q.b.cyl(0.085, 0.07, 0.15, 0.235, 0.16, 0.02, q.c1, { seg: 14 }); for (const y of [0.18, 0.22, 0.26]) q.b.tor(0.081, 0.009, 0.235, y, 0.02, tone(q.c1, 0.82), RX); q.b.tor(0.085, 0.013, 0.235, 0.31, 0.02, q.k, RX); }, kinchaku: (q) => { q.b.cyl(0.007, 0.007, 0.14, 0.19, 0.24, 0.06, q.k, { rz: 0.5, seg: 5 }); q.paint(q.b, (c) => { q.b.sph(0.075, 0.225, 0.19, 0.07, c, { sy: 0.95, seg: 12 }); q.b.cyl(0.05, 0.028, 0.045, 0.225, 0.25, 0.07, c, { seg: 10 }); }); q.b.tor(0.03, 0.009, 0.225, 0.252, 0.07, q.k, RX); }
  };
})();
