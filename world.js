// 農園クラフトライフ：島と部屋の描画（地形・水・雲・天気・昼夜・物・住人・カメラ・指した物の判定・アイコン）
(() => {
  'use strict';
  const T = window.THREE, D = window.D, C = window.C, Md = window.Models, A = window.Avatar, { B, geo } = Md, { Stage, Scatter, view: seen } = window.Batch, U = A.U, N = C.N, PI = Math.PI, $V = (x, y, z) => new T.Vector3(x, y, z);
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), base = C.base;
  let R, cv, S, scene, room, cam, hemi, sun, sea, land, landCol, tufts = [], seasonNow = -1, stage, roomStage, gridSeen = -1, viewKey = '', frameN = 0, W = 1, H = 1, dpr = 1, inRoom = false, time = 0, isle, roomG, roomKey = '', edit = null;
  const view = { yaw: 0, pitch: 0.74, dist: 10.5, tx: 39, tz: 37, free: false, y: 0.5 };
  const objs = new Map(), robjs = new Map(), movers = new Set(), bumps = new Set(), folk = new Map(), fixedV = [], clouds = {}, bugs = [], bubbles = new Map();
  let prjKey = '', me = null, meKey = '', tool = null, toolKey = '';

  // ---------- 準備 ----------
  function init(canvas, state) {
    cv = canvas; S = state; R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    scene = new T.Scene(); scene.fog = new T.Fog('#a9e0f6', 24, 54); scene.background = new T.Color('#a9e0f6'); cam = new T.PerspectiveCamera(40, 1, 0.5, 120); hemi = new T.HemisphereLight('#ffffff', '#b8c890', 2); sun = new T.DirectionalLight('#fff', 2.4); sun.castShadow = true; sun.shadow.bias = -0.0012; sun.shadow.normalBias = 0.05; const sc = sun.shadow.camera; sc.left = sc.bottom = -15; sc.right = sc.top = 15; sc.near = 1; sc.far = 60; scene.add(hemi, sun, sun.target);
    isle = new T.Group(); scene.add(isle); makeLand(); makeSea(); makeFixed(); makeParticles(); makeMarks(); room = new T.Scene(); room.background = new T.Color('#f3e6cf'); const h2 = new T.HemisphereLight('#fffaf2', '#e0c8a4', 2.75), d2 = new T.DirectionalLight('#fff0d8', 1.5); d2.position.set(4, 9, 7); room.add(h2, d2); room.userData = { h2, d2 }; roomG = new T.Group(); room.add(roomG); stage = new Stage(isle); roomStage = new Stage(roomG); quality(S.set.q); setState(S); addEventListener('resize', resize); resize();
  }
  function quality(q) { dpr = Math.min(devicePixelRatio || 1, [1, 1.5, 2][q]); R.shadowMap.enabled = q > 0; R.shadowMap.autoUpdate = q > 1; sun.castShadow = q > 0; const s = q > 1 ? 2048 : 1024; if (sun.shadow.mapSize.x !== s) { sun.shadow.mapSize.set(s, s); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } } scene.traverse((o) => { if (o.material) [].concat(o.material).forEach((m) => { m.needsUpdate = true; }); }); viewKey = ''; resize(); }
  function resize() { if (!R) return; const r = cv.parentElement.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); R.setPixelRatio(dpr); R.setSize(W, H, false); cam.aspect = W / H; cam.fov = W < H ? 46 : 36; cam.updateProjectionMatrix(); viewKey = ''; }
  function setState(s) { S = s; for (const v of movers) isle.remove(v.g); movers.clear(); bumps.clear(); stage.clear(); roomStage.clear(); for (const m of [objs, robjs]) { m.clear(); m.ready = false; } gridSeen = -1; for (const v of folk.values()) isle.remove(v.R.root); folk.clear(); for (const b of bubbles.values()) b.s.parent.remove(b.s); bubbles.clear(); for (const k in clouds) { isle.remove(clouds[k].g); delete clouds[k]; } for (const r of D.REGIONS) if (!S.reg[r.id]) makeCloud(r); view.tx = S.px; view.tz = S.pz; roomKey = ''; meKey = ''; seasonNow = -1; viewKey = ''; sync(); }

  // ---------- 地面と水 ----------
  // 芝：ぼんやりした濃淡の上に、細い葉の筋を散らす
  const grassTex = () => {
    const Q = 512, c = document.createElement('canvas'); c.width = c.height = Q; const g = c.getContext('2d'), r = Md.prng(4), wrap = (x, y, m, fn) => { for (const a of [0, Q, -Q]) for (const b of [0, Q, -Q]) if (x + a > -m && x + a < Q + m && y + b > -m && y + b < Q + m) fn(x + a, y + b); }; g.fillStyle = '#f3f4f0'; g.fillRect(0, 0, Q, Q);
    for (let i = 0; i < 34; i++) { const R = 34 + r() * 62, t = i % 2 ? '255,255,250' : '214,224,204'; wrap(r() * Q, r() * Q, R, (x, y) => { const q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(${t},.5)`); q.addColorStop(1, `rgba(${t},0)`); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); }); }
    g.lineCap = 'round'; for (let i = 0; i < 260; i++) { const n = 2 + Math.floor(r() * 2), h = 6 + r() * 7, k = r(), L = Array.from({ length: n }, () => [(r() - 0.5) * 9, (r() - 0.5) * 6]); g.strokeStyle = k < 0.5 ? 'rgba(255,255,246,.75)' : 'rgba(196,212,182,.7)'; g.lineWidth = 1.6 + r(); wrap(r() * Q, r() * Q, 16, (x, y) => { for (const [a, b] of L) { g.beginPath(); g.moveTo(x + a * 0.3, y); g.quadraticCurveTo(x + a * 0.4, y - h * 0.6, x + a, y - h + b * 0.4); g.stroke(); } }); }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(N / 5, N / 5); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
  };
  function makeLand() {
    const seg = N * 2, g = new T.PlaneGeometry(N, N, seg, seg).rotateX(-PI / 2).translate(N / 2, 0, N / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, C.height(p.getX(i), p.getZ(i))); g.computeVertexNormals(); landCol = new Float32Array(p.count * 3); g.setAttribute('color', new T.BufferAttribute(landCol, 3)); land = { geometry: g };
    const CH = 13, mat = A.bend(new T.MeshLambertMaterial({ vertexColors: true, map: grassTex() })), src = g.index.array; for (let cz = 0; cz < seg; cz += CH * 2) for (let cx = 0; cx < seg; cx += CH * 2) {   // 13マス四方の区画に分け、画面に入る区画だけ描く
      const q = new T.BufferGeometry(), I = []; for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); for (let z = cz; z < cz + CH * 2; z++) for (let x = cx; x < cx + CH * 2; x++) { const o = (z * seg + x) * 6; for (let i = 0; i < 6; i++) I.push(src[o + i]); } q.setIndex(I); q.boundingSphere = new T.Sphere($V(cx / 2 + CH / 2, 0, cz / 2 + CH / 2), CH * 0.72 + 2.5); const m = new T.Mesh(q, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; isle.add(m); }
    for (const [x, z, w, d, r] of C.BRIDGES) { const b = new B(), L = r ? d : w, Wd = r ? w : d; b.at(x + w / 2, 0, z + d / 2, { ry: r ? PI / 2 : 0 }, () => { const n = Math.round(L * 2.4); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; b.box(L / n - 0.03, 0.09, Wd, (t - 0.5) * L, Math.sin(t * PI) * 0.06 - 0.04, 0, i % 2 ? '#c89058' : '#d8a468', { r: 0.02 }); } for (const s of [1, -1]) { for (const t of [-0.5, -0.17, 0.17, 0.5]) b.box(0.12, 0.62, 0.12, t * L * 0.96, -0.02, s * Wd / 2, '#a87345'); b.box(L, 0.08, 0.08, 0, 0.42, s * Wd / 2, '#c89058'); } }); const q = new T.Mesh(b.build().s, A.solid); q.castShadow = q.receiveShadow = true; isle.add(q); }
  }
  function paintLand(se) {
    const p = land.geometry.attributes.position, r = Md.prng(9), c = new T.Color(), G = [['#a8d070', '#92c05c'], ['#8fc463', '#7bb254'], ['#d3bf6c', '#bfa956'], ['#e2ebf0', '#cfdde6']][se], g1 = new T.Color(G[0]), g2 = new T.Color(G[1]), s1 = new T.Color(se === 3 ? '#f6f1e4' : '#f5e3b4'), s2 = new T.Color('#e2cd96'), bed = new T.Color('#86c4c0'), dirt = new T.Color('#cdb27e');
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), [w, , sea] = C.wet(x, z), n = Math.sin(x * 0.9 + Math.sin(z * 0.6) * 2) * Math.sin(z * 0.8 + 1) * 0.5 + 0.5; c.copy(g1).lerp(g2, n * 0.8 + r() * 0.2); const beach = z > 54 && x > 28 && x < 51 ? -10 : -2.2, sk = clamp((sea - beach + 0.4 + (r() - 0.5) * 0.4) / 0.7, 0, 1); if (sk > 0) c.lerp(s1, sk); if (w > -0.6 && sk < 1) c.lerp(dirt, clamp((w + 0.62) / 0.35, 0, 1) * 0.75); if (w > -0.25) c.lerp(sk >= 1 ? s2 : bed, clamp((w + 0.25) / 0.8, 0, 1)); landCol.set([c.r, c.g, c.b], i * 3); }
    land.geometry.attributes.color.needsUpdate = true; makeTufts(se);
  }
  function makeTufts(se) {
    for (const t of tufts) t.dispose(); tufts = []; const r = Md.prng(77), mk = (n, build, mat, ok) => { const b = new B(), L = []; build(b); for (let t = 0; t < n * 6 && L.length < n; t++) { const x = 5 + r() * 68, z = 5 + r() * 68; if (!ok(x, z)) continue; const ry = r() * 6; L.push({ x, y: C.height(x, z), z, ry, sx: 1, sy: 0.8 + r() * 0.6, r: 1 }); } tufts.push(new Scatter(isle, b.build().s, mat, L, true)); }, on = (t) => (x, z) => C.tile(Math.floor(x), Math.floor(z)) === t && C.wet(x, z)[0] < -0.7; gridSeen = -1; viewKey = '';
    const gc = ['#93c45a', '#74ac4c', '#c0a944', '#d6e4ec'][se]; mk(1500, (b) => { for (let i = 0; i < 4; i++) b.cone(0.022, 0.13 + (i % 2) * 0.05, Math.cos(i * 1.6) * 0.045, 0, Math.sin(i * 1.6) * 0.045, gc, { seg: 3, rz: -Math.cos(i * 1.6) * 0.35, rx: Math.sin(i * 1.6) * 0.35 }); }, A.instMat('s', null, 1), on(0));
    if (se < 3) for (const c of [['#fffdf6', '#ffd85c', '#ffa9c4'], ['#fffdf6', '#ffd23c', '#f58a7c'], ['#f2a63c', '#e0704c', '#fff6e0']][se]) mk(170, (b) => { b.cyl(0.008, 0.01, 0.1, 0, 0, 0, gc, { seg: 4 }); for (let a = 0; a < 5; a++) b.sph(0.026, Math.cos(a * 1.26) * 0.03, 0.11, Math.sin(a * 1.26) * 0.03, c, { seg: 5, sy: 0.6 }); b.sph(0.018, 0, 0.12, 0, '#ffd84a', { seg: 5 }); }, A.instMat('s', null, 1), on(0));
    mk(120, (b) => { b.sph(0.06, 0, 0.02, 0, '#e9d9b0', { sy: 0.6, seg: 7 }); b.sph(0.035, 0.08, 0.015, 0.03, '#ffffff', { sy: 0.6, seg: 6 }); }, A.instMat('s'), on(1));
  }
  const seaTex = () => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = Md.prng(12); g.fillStyle = '#e4f4fa'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x = r() * 256, y = r() * 256, w = 12 + r() * 26; for (const a of [0, 256, -256]) for (const b of [0, 256, -256]) { g.beginPath(); g.moveTo(x + a - w, y + b); g.quadraticCurveTo(x + a, y + b - 9, x + a + w, y + b); g.stroke(); } } const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(22, 22); t.colorSpace = T.SRGBColorSpace; return t; };
  function makeSea() { const g = new T.PlaneGeometry(170, 170, 52, 52).rotateX(-PI / 2); sea = new T.Mesh(g, A.bend(new T.MeshLambertMaterial({ color: '#58c2e6', map: seaTex(), transparent: true, opacity: 0.82 }))); sea.position.set(N / 2, -0.2, N / 2); sea.receiveShadow = false; sea.frustumCulled = false; scene.add(sea); }
  let onsen = null;
  function makeFixed() { for (const f of C.FIXED) { const v = { f, g: null, se: -1, h: 2 }; fixedV.push(v); } onsen = new T.Mesh(new T.CircleGeometry(3.1, 24).rotateX(-PI / 2), A.bend(new T.MeshLambertMaterial({ color: '#d8f2e6', transparent: true, opacity: 0.85 }))); onsen.position.set(16.5, -0.17, 62); isle.add(onsen); }
  function drawFixed(se) { for (const v of fixedV) { const st = v.f.pj ? C.prj(S, v.f.pj) : 1; if (!st) { if (v.g) isle.remove(v.g); v.g = null; v.key = ''; continue; } const key = `fixed/${v.f.k}/${v.f.pj ? (st < D.PROJECTS.find((p) => p.id === v.f.pj).cost.length ? 1 : 0) : v.f.c || 0}/${v.f.k === 'x_bigtree' ? se : 0}`; if (v.key === key) continue; if (v.g) isle.remove(v.g); v.key = key; v.g = A.mesh(key, '9|0|0'); v.g.position.set(v.f.x + v.f.w / 2, 0, v.f.z + v.f.d / 2); isle.add(v.g); v.h = geo(key).s.boundingBox.max.y; } }
  let cloudGeo = null;
  function makeCloud(r) {
    const R0 = Md.prng(r.gx * 7 + r.gz * 31 + 3), pts = [], x0 = [5, 28, 50][r.gx], z0 = [5, 28, 50][r.gz], x1 = [28, 50, 73][r.gx], z1 = [28, 50, 73][r.gz]; for (let x = x0 + 0.9; x < x1; x += 1.75) for (let z = z0 + 0.9; z < z1; z += 1.75) { const X = x + (R0() - 0.5) * 0.9, Z = z + (R0() - 0.5) * 0.9; if (C.wet(X, Z)[2] < 1.6) pts.push([X, Z, 1.25 + R0() * 0.75]); }
    const g = new T.Group(), sc = new Scatter(g, cloudGeo || (cloudGeo = new T.IcosahedronGeometry(1, 1)), A.bend(new T.MeshLambertMaterial({ color: '#ffffff', emissive: '#a9c6dc', emissiveIntensity: 0.4, transparent: true })), pts.map(([x, z, s], i) => ({ x, y: 0.55 + (i % 5) * 0.12, z, sx: s, sy: s * 0.62, r: s + 1 }))); isle.add(g); viewKey = ''; clouds[r.id] = { g, sc, m: sc.m, r, t: -1, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2 };
  }
  function openCloud(id) { if (clouds[id]) clouds[id].t = 0; }

  // ---------- 置いた物の見た目 ----------
  const ST_PT = { s_oke: '93|0|0', s_hata: '1|29|15' };   // 織機の布と桶の染液の、はじめの色
  const stage3 = (o) => { const c = D.CROPS[o.c]; return o.g >= c.t ? 3 : o.g > c.t * 0.62 ? 2 : o.g > c.t * 0.22 ? 1 : 0; };
  const DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]], RY = [0, -PI / 2, PI, PI / 2];   // 1マスの東・南・西・北と、部品をその向きへ回す角度
  const near = (o, f) => { const g = C.grid(S)[f]; return DIR.map(([x, z]) => { const q = g.get((o.z + z) * N + o.x + x), p = q && D.PLACE[base(q.k)]; return p ? [p, q] : null; }); };
  function gateAxis(o) { const L = near(o, 'o').map((q) => (q && q[0].fence ? 1 : 0)), x = L[0] + L[2], z = L[1] + L[3]; return x > z ? 0 : z > x ? 1 : (o.r || 0) % 2; }   // 門は、つながる柵に合わせて向く
  // 高台：上の面と、低い側にだけ付く壁
  function hill(o, b, p) {
    const se = C.season(S), id = b.replace('2', ''), P0 = { paint: '1|0|0' }; if (p.stair) { const h = C.stairBase(S, o); return [{ key: `terra/${id}/${h}/${se}`, ...P0 }]; }
    const L = [{ key: `terra/top/${p.hi}/${se}`, flat: 1, ...P0 }]; DIR.forEach(([x, z], i) => { for (let l = C.lvl(S, o.x + x, o.z + z); l < p.hi; l++) L.push({ key: `terra/${id}/s${l}/${l === p.hi - 1 ? se : ''}`, ry: RY[i], ...P0 }); }); return L;
  }
  const state = (o, b, k, se) => {   // 時間で変わる物：形の名前, 色, 揺れるか
    if (k === 'field') return [`field/${o.w > 0 ? 1 : 0}${o.c ? `/${o.c}/${stage3(o)}` : ''}`, null, 0, 1]; if (k === 'tree') { const t = D.TREES[b], s = (o.g || 0) >= t.grow ? 2 + C.treeAge(o) : (o.g || 0) > t.grow * 0.35 ? 1 : 0; return [`tree/${b}/${se}/${s}/${C.fruitReady(o) ? 1 : ''}`, null, 1]; }
    if (k === 'wild') return [`wild/${b}/${se}`, null, /ki$/.test(b) ? 1 : 0, C.def(o.k).pass ? 1 : 0]; if (k === 'animal') return [`animal/${b}/${(o.p || 0) >= D.ANIMALS[b].t && !D.ANIMALS[b].pet && !o.y ? 1 : 0}/${C.coatOf(o.k)}`]; if (k === 'station') return [`station/${b}${o.tn == null ? '' : '~' + o.tn}`, o.pt || ST_PT[b]]; return [`home/${S.house.lv}`, S.house.roof + '|0|0'];
  };
  const emTail = (k) => (C.emOf(k) ? '/' + C.emOf(k) : '');
  function look(o, b) {   // 置いた飾り -> 部品の並び。柵・道・水路は、となりとのつながりで部品が変わる
    const p = D.PLACE[b], paint = o.k.split('|').slice(1).join('|') || '1|0|0';
    if (p.a === 'base') return hill(o, b, p); if (p.gate) return [{ key: `gate/${b}`, paint, ry: gateAxis(o) ? PI / 2 : 0 }];
    if (p.fence) { const L = near(o, 'o'), on = [0, 1, 2, 3].filter((i) => L[i] && L[i][0].fence && (!L[i][0].gate || gateAxis(L[i][1]) === i % 2)); return [{ key: `fence/${b}/p`, paint }, ...(on.length ? on : [0, 2]).map((i) => ({ key: `fence/${b}/a`, paint, ry: RY[i] }))]; }
    if (p.over && p.rail) { const L = near(o, 'o'), W2 = near(o, 'f'); return [{ key: `bridge/${b}/d`, paint, ry: (o.r || 0) % 2 ? PI / 2 : 0 }, ...[0, 1, 2, 3].filter((i) => !(L[i] && L[i][0].over) && W2[i] && W2[i][0].water).map((i) => ({ key: `bridge/${b}/r`, paint, ry: RY[i] }))]; }
    if (p.a === 'floor' && p.w === 1) {
      const out = [{ key: `floor/${b}`, paint, flat: 1, ry: p.turn ? ((o.x * 7 + o.z * 13 + ((o.x * o.z) % 5)) & 3) * PI / 2 : 0 }]; if (p.edge) { const same = (q) => q && (p.water ? q[0].water : q[1].k === o.k), L = near(o, 'f').map(same), g = C.grid(S).f; for (let i = 0; i < 4; i++) { if (!L[i]) out.push({ key: `floor/${b}/e`, paint, flat: 1, ry: RY[i] }); const lo = p.water && L[i] ? C.lvl(S, o.x, o.z) - C.lvl(S, o.x + DIR[i][0], o.z + DIR[i][1]) : 0; if (lo > 0) out.push({ key: `terra/fall/${lo}`, flat: 1, ry: RY[i] }); const j = (i + 1) % 4; if (L[i] && L[j]) { const q = g.get((o.z + DIR[i][1] + DIR[j][1]) * N + o.x + DIR[i][0] + DIR[j][0]); if (!same(q && D.PLACE[base(q.k)] ? [D.PLACE[base(q.k)], q] : null)) out.push({ key: `floor/${b}/k`, paint, flat: 1, ry: RY[i] }); } } } return out;
    }
    if (b === 'm_esa') return [{ key: `place/m_esa/${C.total(o) ? 1 : 0}` }]; if (b === 'r_tank') return [{ key: `tank/${(o.fi || []).join(',')}` }];
    if (b.startsWith('fl_')) return [{ key: `place/${o.k.split('|').join('/')}`, sway: 1 }]; return [{ key: `place/${b}${emTail(o.k)}`, paint, flat: C.def(o.k).floor }];
  }
  function modelKey(id) { const b = base(id); if (b === 'hatake') return 'field/0'; if (D.TREES[b]) return `tree/${b}/${D.TREES[b].col ? 1 : b === 't_sakura' ? 0 : b === 't_momiji' || b === 't_icho' ? 2 : 1}/2/1`; if (D.ANIMALS[b]) return `animal/${b}/1/${C.coatOf(id)}`; if (D.STATIONS[b]) return `station/${b}`; if (b.startsWith('fl_')) return `place/${(id.includes('|') ? id : b + '|2|0').split('|').join('/')}`; if (D.PLACE[b]) return `place/${b}${emTail(id)}`; return null; }
  const arrOf = (v) => objs.get(v.o.i) === v;   // 庭の物か
  function place3(v, o) {
    const [w, d] = C.size(o); v.x = o.x + w / 2; v.z = o.z + d / 2; const p = D.PLACE[v.b]; v.y = p && p.a === 'base' ? 0 : (v.floor ? 0.005 : C.topAt(S, o)) + (arrOf(v) ? C.lvl(S, o.x, o.z) * C.HI : 0); v.ry = v.kind === 'field' || (p && (p.fence || p.gate || p.rail || (p.a === 'floor' && p.w === 1))) ? 0 : -(o.r || 0) * PI / 2;
  }
  function syncSet(arr, map, st) {   // 変わった物だけ、作り直すか動かす
    const seen = new Set(), ver = C.gridVer(S), se = C.season(S); for (const o of arr) {
      seen.add(o.i); let v = map.get(o.i); if (!v) { const d = C.def(o.k); v = { o, b: base(o.k), kind: d.kind, floor: d.floor, x: 0, y: 0, z: 0, ry: 0, h: 1, a: { x: 0, z: 0, ry: Math.random() * 6, tx: 0, tz: 0, w: Math.random() * 4, hop: 0 } }; map.set(o.i, v); if (map.ready) bump(o); } v.o = o;
      if (v.kind === 'deco') { if (v.ver === ver && v.k === o.k && v.se === se && v.tn === o.tn) continue; v.ver = ver; v.k = o.k; v.se = se; v.tn = o.tn; const L = look(o, v.b); if (o.tn != null) for (const p of L) if (window.Models.wood(p.key) > 0.02) p.key += '~' + o.tn; const sig = L.map((p) => p.key + (p.paint || '') + (p.ry || '')).join(); const { x, z, y, ry } = v; place3(v, o); if (v.sig !== sig) { st.remove(v); v.sig = sig; st.add(v, L); } else if (x !== v.x || z !== v.z || y !== v.y || ry !== v.ry) st.pose(v); continue; }
      const L = state(o, v.b, v.kind, se), sig = L[0] + (L[1] || ''); if (v.kind === 'animal') { if (v.sig !== sig) { if (v.g) isle.remove(v.g); v.sig = sig; v.key = L[0]; v.wk = 0; v.g = A.mesh(L[0], null); v.h = geo(L[0]).s.boundingBox.max.y * (o.y ? 0.6 : 1); isle.add(v.g); movers.add(v); place3(v, o); v.g.position.set(v.x, v.y, v.z); if (D.ANIMALS[v.b].still) v.g.rotation.y = v.ry; } else if (D.ANIMALS[v.b].still) { place3(v, o); v.g.position.set(v.x, v.y, v.z); v.g.rotation.y = v.ry; } continue; }
      if (v.ver !== ver) { v.ver = ver; const { x, y, z, ry } = v; place3(v, o); if (v.sig === sig && (x !== v.x || y !== v.y || z !== v.z || ry !== v.ry)) st.pose(v); } if (v.sig !== sig) { st.remove(v); v.sig = sig; st.add(v, [{ key: L[0], paint: L[1], sway: L[2], flat: L[3] }]); }
    }
    for (const [i, v] of map) if (!seen.has(i)) { if (v.g) { isle.remove(v.g); movers.delete(v); } else st.remove(v); bumps.delete(v); map.delete(i); } map.ready = true;
    if (st === stage && gridSeen !== ver) { gridSeen = ver; const g = C.grid(S); for (const t of tufts) t.keep((q) => { const i = Math.floor(q.z) * N + Math.floor(q.x); return !g.f.has(i) && !g.e.has(i) && !(g.o.has(i) && C.def(g.o.get(i).k).pass === false); }); viewKey = ''; }   // 道や物の下に、草がはみ出さないように
  }
  function sync() { const se = C.season(S); let pk = ''; for (const p of D.PROJECTS) pk += C.prj(S, p.id); if (se !== seasonNow) { seasonNow = se; paintLand(se); drawFixed(se); prjKey = pk; } else if (pk !== prjKey) { prjKey = pk; drawFixed(se); } syncSet(S.isl, objs, stage); syncSet(C.here(S), robjs, roomStage); syncPics(); buildRoom(); syncMe(); syncFolk(); }
  function syncMe() { const k = JSON.stringify([S.look, S.wear]); if (k === meKey) return; meKey = k; if (me) { me.root.parent && me.root.parent.remove(me.root); A.dispose(me); } me = A.build(S.look, S.wear); me.tilt = 0.22; toolKey = ''; tool = null; (inRoom ? room : isle).add(me.root); }
  function setTool(t) { if (t === toolKey || !me) return; toolKey = t; if (tool) tool.parent.remove(tool); tool = null; if (!t) return; tool = A.mesh('item/tool:' + t); tool.scale.setScalar(t === 'sao' ? 1.1 : 0.56); tool.position.set(0, -0.26, 0.05); tool.rotation.set(t === 'sao' ? 1.3 : t === 'jouro' ? 1.5 : 1.7, t === 'sao' ? PI * 0.5 : -PI / 2, 0); me.armR.add(tool); }

  // ---------- 住人 ----------
  function syncFolk() {
    const L = C.folkHere(S).map((f) => f.id); if (S.reg.cloud) { /* 雲の主は建物として立っている */ } for (const [id, v] of folk) if (!L.includes(id)) { isle.remove(v.R.root); folk.delete(id); }
    for (const id of L) { const f = D.FOLK.find((x) => x.id === id), w = S.folk[id] || f.wear, k = JSON.stringify(w); let v = folk.get(id); if (v && v.k === k) continue; const old = v; if (old) { isle.remove(old.R.root); A.dispose(old.R); } v = { f, k, R: A.build({}, w, f), x: old ? old.x : f.x + 0.5, z: old ? old.z : f.z + 0.5, ry: 0, st: 'idle', t: Math.random() * 5, tx: 0, tz: 0, hold: 0 }; v.R.tilt = 0.18; v.R.root.scale.setScalar(f.look.beard ? 1.1 : 1.05); folk.set(id, v); isle.add(v.R.root); }
  }
  const cliff = (x, z, X, Z) => Math.abs(C.rise(S, X, Z) - C.rise(S, x, z)) > 0.2;
  // 決まった場所のまわりを歩く（ふだん）
  function amble(v, dt, bx, bz) {
    if (v.st === 'walk') {
      const dx = v.tx - v.x, dz = v.tz - v.z, d = Math.hypot(dx, dz), q = dt * 1.05; if (d < 0.1 || v.t < -8) { v.st = 'idle'; v.t = 2 + Math.random() * 6; return; }
      const nx = v.x + dx / d * q, nz = v.z + dz / d * q, X = Math.floor(nx), Z = Math.floor(nz); if (C.blocked(S, X, Z) || (C.fieldAt(S, X, Z) && !C.fieldAt(S, Math.floor(v.x), Math.floor(v.z))) || Math.hypot(nx - S.px, nz - S.pz) < 0.5 || cliff(v.x, v.z, nx, nz)) { v.st = 'idle'; v.t = 1 + Math.random() * 2; } else { v.x = nx; v.z = nz; v.ry = turn(v.ry, Math.atan2(dx, dz), dt * 8); } return;
    }
    if (v.st !== 'dance') v.st = C.festival(S) ? 'dance' : 'idle'; if (v.t < 0) { v.st = 'walk'; v.t = 6; const a = Math.random() * 6.28, r = Math.random() * 4; v.tx = bx + 0.5 + Math.cos(a) * r; v.tz = bz + 0.5 + Math.sin(a) * r; }
  }
  // 町の散歩：道を選んで歩き、腰掛けに座ったり、屋台や掲示板に立ち寄ったりする
  let walk = new Set(), walkT = 0, findT = 0; const offView = (x, z) => !seen.has(x, 0.6, z, 1.5) || Math.hypot(x - view.tx, z - view.tz) > 24;
  function leaveSpot(v) { if (v.back) { [v.x, v.z] = v.back; v.back = null; } v.y = 0; v.go = v.at = null; v.st = 'idle'; }
  function stroll(v, dt) {
    if (v.st === 'walk' && v.go) {
      const [tx, tz] = v.go[0], dx = tx - v.x, dz = tz - v.z, d = Math.hypot(dx, dz), q = dt * 1.25; if (Math.hypot(tx - S.px, tz - S.pz) < 0.6 && d < 0.8 && (v.wait = (v.wait || 0) + dt) < 1.6) { v.pose = 'idle'; return; } v.pose = 'walk';
      if (d > q) { v.x += dx / d * q; v.z += dz / d * q; v.ry = turn(v.ry, Math.atan2(dx, dz), dt * 8); return; } v.wait = 0; v.go.shift(); v.x = tx; v.z = tz; if (v.go.length) { if (C.blocked(S, Math.floor(v.go[0][0]), Math.floor(v.go[0][1]))) leaveSpot(v); return; }
      const a = v.at; if (!S.isl.includes(a.o)) return leaveSpot(v); if (a.seat) { v.back = [v.x, v.z]; [v.x, v.z, v.ry] = a.seat; v.y = D.PLACE[C.base(a.o.k)].lift || 0.24; v.st = 'sit'; v.t = 14 + Math.random() * 16; } else { v.face = Math.atan2(a.o.x + C.size(a.o)[0] / 2 - v.x, a.o.z + C.size(a.o)[1] / 2 - v.z); v.st = 'look'; v.t = 5 + Math.random() * 7; const n = C.useSpot(S, a.o); if (n && v.R.root.visible) burst(a.o.x + 1, 1.2, a.o.z + 1, ['#f2cf63', '#e0b03c'], 5, { up: 1.6 }); } v.go = null; return;
    }
    if (v.st === 'look') v.ry = turn(v.ry, v.face, dt * 8); if (v.t > 0 && (v.at || v.st === 'idle')) return; if (findT > 0) return; if (v.at) leaveSpot(v);
    findT = 0.35; v.t = 2 + Math.random() * 2; const L = C.town(S).spots, o = L[Math.floor(Math.random() * L.length)]; if (!o || (v.last === o && L.length > 1)) return; const b = D.PLACE[C.base(o.k)], ss = b.sit ? C.seats(o) : null, taken = ([x, z]) => Math.hypot(x - S.px, z - S.pz) < 0.6 || [...folk.values()].some((w) => w !== v && w.at && w.at.seat && Math.hypot(w.at.seat[0] - x, w.at.seat[1] - z) < 0.3), seat = ss && ss.filter((q) => !taken(q))[0]; if (ss && !seat) return;
    const [gx, gz] = seat || C.front(o), [w, d] = C.size(o), r = C.path(S, false, Math.floor(v.x), Math.floor(v.z), Math.floor(gx), Math.floor(gz), (x, z) => x >= o.x - 1 && x <= o.x + w && z >= o.z - 1 && z <= o.z + d, 1); if (!r || !r.reached) return; r.shift(); v.last = o; v.at = { o, seat }; v.go = r.length ? r : [[v.x, v.z]]; v.st = 'walk';
  }
  // 散歩を始める人・終える人は、画面の外にいるときだけ入れ替える
  function setWalkers() {
    const L = C.walkers(S); walk = new Set(L); for (const v of folk.values()) {
      const on = walk.has(v.f.id); if (on === !!v.sr || v.hold > 0 || !offView(v.x, v.z)) continue; if (!on) { leaveSpot(v); v.sr = 0; v.x = v.f.x + 0.5; v.z = v.f.z + 0.5; continue; }
      const t = C.town(S), P0 = t.roads.length ? t.roads : t.spots; for (let q = 0; q < 6; q++) { const o = P0[Math.floor(Math.random() * P0.length)], z = o.z + C.size(o)[1] - (t.roads.length ? 1 : 0); if (!C.blocked(S, o.x, z) && offView(o.x + 0.5, z + 0.5)) { v.x = o.x + 0.5; v.z = z + 0.5; v.sr = 1; v.st = 'idle'; v.t = 0.5; break; } }
    }
  }
  function callOn(v, on) {   // 来客：庭の、家の前に来る
    v.vs = on; v.sr = 0; leaveSpot(v); if (on) { const h = S.isl.find((o) => o.k === 'home'); let p = [h.x + 1, h.z + 6]; for (let q = 0; q < 60; q++) { const x = h.x + Math.floor(Math.random() * 5), z = h.z + 5 + Math.floor(Math.random() * 4); if (!C.blocked(S, x, z) && !C.fieldAt(S, x, z) && Math.hypot(x - S.px, z - S.pz) > 2) { p = [x, z]; break; } } [v.hx, v.hz] = p; }
    v.x = (on ? v.hx : v.f.x) + 0.5; v.z = (on ? v.hz : v.f.z) + 0.5; v.t = 2;
  }
  function updFolk(dt) {
    if (inRoom) return; const vis = C.visitor(S); findT -= dt; if ((walkT -= dt) < 0) { walkT = 2; setWalkers(); }
    for (const v of folk.values()) {
      const vs = vis === v.f.id; if (vs !== !!v.vs && !(v.hold > 0)) callOn(v, vs);
      const near = !offView(v.x, v.z), hold = v.hold > 0; v.R.root.visible = near; if (!near && !v.sr) continue; v.t -= dt;
      if (hold) { v.hold -= dt; if (v.st !== 'sit') v.ry = turn(v.ry, Math.atan2(S.px - v.x, S.pz - v.z), dt * 9); } else { v.emo = null; if (v.sr) stroll(v, dt); else amble(v, dt, vs ? v.hx : v.f.x, vs ? v.hz : v.f.z); }
      if (!near) continue; const y = (v.y || 0) + C.deck(S, v.x, v.z), pose = v.st === 'sit' ? 'sit' : hold ? v.emo || ((v.say = (v.say || 0) - dt) > 0 ? 'talk' : 'idle') : v.st === 'look' ? 'idle' : v.sr && v.st === 'walk' ? v.pose || 'walk' : v.st;
      v.yy = glide(v.yy, y, dt); v.R.root.position.set(v.x, v.yy, v.z); v.R.root.rotation.y = v.ry; gaze(v, pose, dt); A.pose(v.R, pose, time + v.f.x, 0.62, dt);
    }
  }
  // 高さの差は、すべるようにつなぐ（離れすぎたときはすぐ合わせる）
  const glide = (a, b, dt) => (a == null || Math.abs(a - b) > 1.2 ? b : lerp(a, b, 1 - Math.exp(-dt * 14)));
  // 立ち止まっている人は、近くに来た主人公へ顔を向ける
  const gaze = (v, st, dt) => { const dx = S.px - v.x, dz = S.pz - v.z, t = turn(0, Math.atan2(dx, dz) - v.ry, 1), on = (st === 'idle' || st === 'sit') && dx * dx + dz * dz < 9 && Math.abs(t) < 1.7; v.look = lerp(v.look || 0, on ? clamp(t, -0.85, 0.85) : 0, 1 - Math.exp(-dt * 5)); v.R.lookY = Math.abs(v.look) > 0.02 ? v.look : 0; };
  const turn = (a, b, k) => { let d = ((b - a + PI) % (PI * 2) + PI * 2) % (PI * 2) - PI; return a + d * Math.min(1, k); };

  // ---------- 動物 ----------
  function roam(o, a, cx, cz, q) {   // 次の行き先：囲いがあれば牧場の中の、近くのどこか。なければ置いた場所のまわり
    const p = q.pet || inRoom ? null : C.yard(S, o).pen; if (!p) { const t = Math.random() * 6.28, r = Math.random() * 1.5; a.tx = Math.cos(t) * r; a.tz = Math.sin(t) * r; return; }
    if (a.ver !== C.gridVer(S)) { a.ver = C.gridVer(S); if (!p.list.includes(Math.floor(cz + a.z) * N + Math.floor(cx + a.x))) a.x = a.z = 0; }
    for (let i = 0; i < 6; i++) { const c = p.list[Math.floor(Math.random() * p.list.length)], x = (c % N) + 0.2 + Math.random() * 0.6 - cx, z = Math.floor(c / N) + 0.2 + Math.random() * 0.6 - cz; if (i === 5 || Math.hypot(x - a.x, z - a.z) < 4) { a.tx = x; a.tz = z; return; } }
  }
  // 犬：そばに来た人を覚えてついて来る。離れるほど速く走り、少し手前で止まる。見えない所まで離れたら、近くへ移す
  const pets = [];
  // 犬の追従：見通せれば人へまっすぐ、だめなら人の通った跡をたどる。速さと向きは少しずつ変え、急な切り替えで震えないようにする
  const trail = []; function track(px, pz) { const q = trail[trail.length - 1], d = q ? Math.hypot(px - q[0], pz - q[1]) : 9; if (d > 1.2) trail.length = 0; if (d > 0.3) { trail.push([px, pz]); if (trail.length > 60) trail.shift(); } }
  function aim(v) {
    const a = v.a; if (W3.clear(v.x, v.z, S.px, S.pz)) { a.way = null; return [S.px, S.pz]; }
    if (!a.way || !a.way.length) { for (let i = trail.length - 1; i >= 0; i -= 2) if (W3.clear(v.x, v.z, ...trail[i])) { if (Math.hypot(trail[i][0] - v.x, trail[i][1] - v.z) < 0.5) break; return trail[i]; }
      const r = C.path(S, false, Math.floor(v.x), Math.floor(v.z), Math.floor(S.px), Math.floor(S.pz)); if (!r || !r.reached) return null; r.shift(); a.way = r; }   // 回り道は、たどり終えるまで変えない
    while (a.way.length > 1 && W3.clear(v.x, v.z, ...a.way[1])) a.way.shift(); return a.way[0] || null;
  }
  function followPet(v, dt) {
    const o = v.o, a = v.a, cx = o.x + 0.5, cz = o.z + 0.5, dx = S.px - v.x, dz = S.pz - v.z, d = Math.hypot(dx, dz); if (o.stay || edit) { a.on = false; return false; } if (!a.on) { if (d > 5) return false; a.on = true; a.vx = a.vz = 0; a.run = false; }
    const k = pets.indexOf(v), gap = 1.3 + k * 0.55; a.w = 0.5; a.tx = a.x; a.tz = a.z; a.re = (a.re || 0) - dt; let wx = 0, wz = 0;
    if (d > 13) { if (a.re < 0) { a.re = 0.5; for (let i = 0; i < 12; i++) { const t = i * 2.4 + k, x = S.px + Math.cos(t) * (1.4 + i * 0.1), z = S.pz + Math.sin(t) * (1.4 + i * 0.1); if (W3.clear(x, z, S.px, S.pz)) { a.x = x - cx; a.z = z - cz; a.vx = a.vz = 0; a.run = false; break; } } } return true; }
    if (!a.run && d > gap + 0.7) { a.run = true; a.re = 0; } else if (a.run && d < gap + 0.06) a.run = false;
    if (a.run) { if (a.re < 0) { a.re = 0.12; a.go = aim(v); } if (a.go) { const straight = a.go[0] === S.px && a.go[1] === S.pz, ex = a.go[0] - v.x, ez = a.go[1] - v.z, e = Math.hypot(ex, ez) || 1, sp = Math.min(8, Math.max(0.5, (straight ? d - gap : Math.max(d - gap, 1.6)) * 3.4)); wx = ex / e * sp; wz = ez / e * sp; if (e < 0.25) { if (a.way) a.way.shift(); a.re = 0; } } }
    // 壁や柵に体が触れていたら、そっと離れる（触れたままだと、見通しも道順も定まらない）
    { const X = Math.floor(v.x), Z = Math.floor(v.z), r = 0.27; for (const s of [-1, 1]) { if (C.blocked(S, Math.floor(v.x + s * r), Z) && Math.floor(v.x + s * r) !== X) wx -= s * 1.6; if (C.blocked(S, X, Math.floor(v.z + s * r)) && Math.floor(v.z + s * r) !== Z) wz -= s * 1.6; } }
    // 踏まれそうなときと、犬どうしが重なるときは、離れる向きへ少しずつよける
    for (const [x, z, r] of [[S.px, S.pz, 0.7], ...pets.filter((q) => q !== v).map((q) => [q.x, q.z, 0.75])]) { const ex = v.x - x, ez = v.z - z, e = Math.hypot(ex, ez); if (e >= r) continue; const t = e > 0.01 ? Math.atan2(ex, ez) : k * 3, f = (r - e) / r * 7; wx += Math.sin(t) * f; wz += Math.cos(t) * f; }
    const q = 1 - Math.exp(-dt * (a.run ? 9 : 7)); a.vx = lerp(a.vx, wx, q); a.vz = lerp(a.vz, wz, q); const sp = a.vel = Math.hypot(a.vx, a.vz);
    if (sp > 0.12) {
      const r = 0.2, hit = (x, z) => { let n = 0; for (const p of [-r, r]) for (const q of [-r, r]) if (C.blocked(S, Math.floor(x + p), Math.floor(z + q))) n++; return n; }, now = hit(v.x, v.z), ok = (x, z) => hit(x, z) <= now && !cliff(v.x, v.z, x, z), X = v.x + a.vx * dt, Z = v.z + a.vz * dt; if (ok(X, Z)) { a.x = X - cx; a.z = Z - cz; } else if (ok(X, v.z)) { a.x = X - cx; a.vz = 0; } else if (ok(v.x, Z)) { a.z = Z - cz; a.vx = 0; } else a.vx = a.vz = 0;
      a.hop += dt * (5 + sp * 2.1); if (sp > 0.7) { const t = Math.atan2(a.vx, a.vz), g = Math.abs(turn(0, t - a.ry, 1)) || 1; a.ry = turn(a.ry, t, Math.min(1 - Math.exp(-dt * 10), dt * 11 / g)); }   // 一気に向きが変わらないよう、回る速さに上限をつける
    } else { a.hop = 0; if (d > 0.4) { const t = Math.atan2(dx, dz); if (Math.abs(turn(0, t - a.ry, 1)) > 0.45) a.face = true; if (a.face) { a.ry = turn(a.ry, t, 1 - Math.exp(-dt * 5)); if (Math.abs(turn(0, t - a.ry, 1)) < 0.06) a.face = false; } } }
    return true;
  }
  function updAnimals(dt) {
    pets.length = 0; for (const v of movers) if (D.ANIMALS[v.b].pet) pets.push(v);
    for (const v of movers) {
      const o = v.o, q = D.ANIMALS[v.b], a = v.a; v.g.visible = seen.has(v.x, 0.4, v.z, 2.5) || !!q.pet; if (!v.g.visible || q.still) continue; const cx = o.x + 0.5, cz = o.z + 0.5; a.w -= dt; if (!q.pet || !followPet(v, dt)) {
      if (a.w < 0) { a.w = 2.5 + Math.random() * 5; roam(o, a, cx, cz, q); } const dx = a.tx - a.x, dz = a.tz - a.z, d = Math.hypot(dx, dz), sp = 0.45; if (d > 0.08 && !edit) { const nx = a.x + dx / d * dt * sp, nz = a.z + dz / d * dt * sp, X = Math.floor(cx + nx), Z = Math.floor(cz + nz); const fo = C.grid(S).o.get(Z * N + X), fp = fo && D.PLACE[base(fo.k)], bad = (C.blocked(S, X, Z) && fo !== o) || (!q.pet && fp && (fp.fence || fp.gate)) || (!q.pet && C.fieldAt(S, X, Z)) || cliff(v.x, v.z, cx + nx, cz + nz); if (!bad) { a.x = nx; a.z = nz; a.hop += dt * 8; a.ry = turn(a.ry, Math.atan2(dx, dz), dt * 6); } else a.w = Math.min(a.w, 0.2), a.tx = a.x, a.tz = a.z; } else a.hop = 0; if (edit) { const f = Math.hypot(a.x, a.z) > 4 ? 0 : 0.85; a.x *= f; a.z *= f; } }
      if (a.joy > 0) { a.joy -= dt; } v.x = cx + a.x; v.z = cz + a.z; const run = a.hop ? Math.min(1, (a.on ? a.vel || 0 : 0.5) / 5) : 0; a.gait = lerp(a.gait || 0, run, 1 - Math.exp(-dt * 8)); v.yy = glide(v.yy, inRoom ? 0 : C.rise(S, v.x, v.z), dt); v.g.position.set(v.x, v.yy + Math.abs(Math.sin(a.hop)) * (0.015 + 0.055 * a.gait) + (a.joy > 0 ? Math.abs(Math.sin(a.joy * 8)) * 0.07 : 0), v.z); v.g.rotation.set(Math.sin(a.hop * 2 + 0.6) * 0.07 * a.gait, a.ry, 0, 'YXZ'); const wk = a.hop ? Math.round(Math.sin(a.hop) * 4) / 4 : 0; if (wk !== v.wk) { v.wk = wk; v.g.children[0].geometry = window.Models.step(v.key, wk); } const br = 1 + Math.sin(time * 2.2 + o.i) * 0.012; const ys = o.y ? 0.58 : 1; v.g.scale.set(br * ys, (2 - br) * ys, br * ys);
    }
  }
  const joy = (o) => { const v = objs.get(o.i); if (v) v.a.joy = 0.8; }, bump = (o) => { const v = objs.get(o.i) || robjs.get(o.i); if (v && !v.g) { v.bump = 1; bumps.add(v); } };
  const updBumps = (dt) => { for (const v of bumps) { v.bump = Math.max(0, v.bump - dt * 1.9); v.s = Math.sin((1 - v.bump) * PI * 3) * v.bump * v.bump * 0.11; if (v.inst) (robjs.get(v.o.i) === v ? roomStage : stage).pose(v); if (!v.bump) bumps.delete(v); } };

  // ---------- 虫 ----------
  let bugT = 3;
  function updBugs(dt) {
    bugT -= dt; if (bugT < 0) { bugT = 6; if (bugs.length < 4 && !inRoom && S.wea !== 'rain' && S.lv >= 2) { const b = C.pickBug(S); for (let t = 0; t < 12 && b; t++) { const a = Math.random() * 6.28, r = 5 + Math.random() * 6, x = S.px + Math.cos(a) * r, z = S.pz + Math.sin(a) * r; if (C.tile(Math.floor(x), Math.floor(z)) !== 0 || !C.openAt(S, Math.floor(x), Math.floor(z))) continue; const g = A.mesh('item/' + b.id, null, { flat: 1 }); g.scale.setScalar(b.form === 'butter' ? 0.5 : 0.42); isle.add(g); bugs.push({ b, g, x, z, y: 1, hx: x, hz: z, t: Math.random() * 9, life: 45 + Math.random() * 30, ry: 0 }); break; } } }
    for (let i = bugs.length - 1; i >= 0; i--) { const b = bugs[i]; b.t += dt; b.life -= dt; const fly = ['butter', 'dragon', 'glow'].includes(b.b.form), d = Math.hypot(b.x - S.px, b.z - S.pz); if (b.life < 0 || d > 20) { isle.remove(b.g); bugs.splice(i, 1); continue; } if (b.flee) { b.y += dt * 3; b.x += Math.cos(b.t) * dt * 3; b.z += Math.sin(b.t) * dt * 3; if (b.y > 7) b.life = -1; } else if (fly) { const r = b.b.form === 'dragon' ? 1.8 : 1.1; const nx = b.hx + Math.cos(b.t * 0.7) * r, nz = b.hz + Math.sin(b.t * 0.95) * r; b.ry = Math.atan2(nx - b.x, nz - b.z); b.x = nx; b.z = nz; b.y = 0.55 + Math.sin(b.t * 2.4) * 0.16; } else { b.y = 0.02 + (b.b.form === 'hop' ? Math.max(0, Math.sin(b.t * 2.2)) ** 8 * 0.5 : 0); } b.g.position.set(b.x, b.y + C.rise(S, b.x, b.z), b.z); b.g.rotation.y = fly ? b.ry : b.hx; if (b.b.form === 'butter') { b.g.rotation.x = -0.9; b.g.scale.x = 0.5 * (0.35 + Math.abs(Math.sin(b.t * 13)) * 0.7); } else if (b.b.form !== 'hop') b.g.rotation.x = -PI / 2.4; }
  }
  function dropBug(b) { const i = bugs.indexOf(b); if (i >= 0) { isle.remove(b.g); bugs.splice(i, 1); } }

  // ---------- 粒（きらきら・水・ほこり・花火） ----------
  const PN = 260, parts = []; let pMesh, pi = 0, rain, rainM = '', flakes; const pM = new T.Matrix4(), pc = new T.Color();
  function makeParticles() { pMesh = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), A.bend(new T.MeshBasicMaterial()), PN); pMesh.frustumCulled = false; for (let i = 0; i < PN; i++) { parts.push({ l: 0 }); pMesh.setMatrixAt(i, pM.makeScale(0, 0, 0)); pMesh.setColorAt(i, pc.set('#fff')); } scene.add(pMesh);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(260 * 6), 3)); rain = new T.LineSegments(g, new T.LineBasicMaterial({ color: '#d8ecff', transparent: true, opacity: 0.55 })); rain.frustumCulled = false; rain.visible = false; scene.add(rain); const g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.BufferAttribute(new Float32Array(240 * 3), 3)); const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(16, 16, 13, 9, 0.6, 0, 7); x.fill(); flakes = new T.Points(g2, new T.PointsMaterial({ size: 0.16, map: new T.CanvasTexture(c), transparent: true, depthWrite: false, color: '#fff' })); flakes.frustumCulled = false; flakes.visible = false; scene.add(flakes); flakes.userData.p = Array.from({ length: 240 }, () => [Math.random() * 26 - 13, Math.random() * 11, Math.random() * 26 - 13, Math.random() * 6]); rain.userData.p = Array.from({ length: 260 }, () => [Math.random() * 24 - 12, Math.random() * 11, Math.random() * 24 - 12]);
  }
  function burst(x, y, z, cols, n = 10, o = {}) { y += lift(x, z); cols = [].concat(cols); for (let i = 0; i < n; i++) { const p = parts[pi]; pi = (pi + 1) % PN; const a = Math.random() * 6.28, e = Math.random(), sp = (o.sp || 1.6) * (0.5 + Math.random() * 0.7); if (o.ball) { const u = Math.random() * 2 - 1, r = Math.sqrt(1 - u * u); p.vx = Math.cos(a) * r * sp; p.vy = u * sp; p.vz = Math.sin(a) * r * sp; } else { p.vx = Math.cos(a) * sp * 0.6; p.vz = Math.sin(a) * sp * 0.6; p.vy = (o.up == null ? 2.4 : o.up) * (0.6 + e * 0.6); } p.x = x + (Math.random() - 0.5) * (o.w || 0.3); p.y = y + (Math.random() - 0.5) * (o.w || 0.3) * 0.5; p.z = z + (Math.random() - 0.5) * (o.w || 0.3); p.g = o.g == null ? 6 : o.g; p.l = p.m = (o.l || 0.8) * (0.7 + Math.random() * 0.6); p.s = (o.s || 0.055) * (0.7 + Math.random() * 0.6); pMesh.setColorAt((pi + PN - 1) % PN, pc.set(cols[i % cols.length])); } pMesh.instanceColor.needsUpdate = true; }
  const flying = [], flyTex = new Map();
  function fly(key, x, y, z, n = 1) {
    let t = flyTex.get(key); if (!t) { t = new T.CanvasTexture(icon(key)); t.colorSpace = T.SRGBColorSpace; flyTex.set(key, t); if (flyTex.size > 40) { const [k, o] = flyTex.entries().next().value; o.dispose(); flyTex.delete(k); } }
    y += lift(x, z); for (let i = 0; i < Math.min(n, 3) && flying.length < 10; i++) { const a = Math.random() * 6.28, s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.setScalar(0.001); s.renderOrder = 6; const w = inRoom ? room : scene; w.add(s); flying.push({ s, w, t: -i * 0.07, x, y, z, a: x + Math.cos(a) * 0.35, b: z + Math.sin(a) * 0.35 }); }
  }
  function updFly(dt) {
    for (let i = flying.length - 1; i >= 0; i--) {
      const f = flying[i], [px, pz] = pos(); f.t += dt; const t = Math.max(0, f.t), up = Math.min(1, t / 0.3), go = clamp((t - 0.42) / 0.3, 0, 1), e = go * go, u = 1 - (1 - up) * (1 - up), x = lerp(lerp(f.x, f.a, u), px, e), z = lerp(lerp(f.z, f.b, u), pz, e), y = lerp(f.y + u * 0.75 - (up >= 1 ? (t - 0.3) * 0.12 : 0), 0.55 + lift(px, pz), e);
      f.s.position.set(x, y - drop(x, z), z); f.s.scale.setScalar(Math.max(0.001, 0.5 * (up < 1 ? Math.sin(up * PI * 0.62) * 1.06 : 1) * (1 - e * 0.65))); if (go >= 1) { f.w.remove(f.s); f.s.material.dispose(); flying.splice(i, 1); }
    }
  }
  function updParts(dt) {
    if (flying.length) updFly(dt);
    let any = false; for (let i = 0; i < PN; i++) { const p = parts[i]; if (p.l <= 0) continue; any = true; p.l -= dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const s = p.l <= 0 ? 0 : p.s * Math.min(1, p.l / p.m * 1.6); pM.makeScale(s, s, s).setPosition(p.x, p.y, p.z); pMesh.setMatrixAt(i, pM); } if (any) pMesh.instanceMatrix.needsUpdate = true;
    const out = !inRoom, se = C.season(S); rain.visible = out && S.wea === 'rain'; if (rain.visible) { const P = rain.geometry.attributes.position; rain.userData.p.forEach((q, i) => { q[1] -= dt * 13; if (q[1] < 0) q[1] += 11; P.setXYZ(i * 2, view.tx + q[0], q[1], view.tz + q[2]); P.setXYZ(i * 2 + 1, view.tx + q[0] + 0.03, q[1] + 0.42, view.tz + q[2]); }); P.needsUpdate = true; }
    const mode = S.wea === 'snow' ? 'snow' : se === 0 && S.wea !== 'rain' ? 'hana' : se === 2 && S.wea !== 'rain' ? 'ha' : ''; flakes.visible = out && !!mode; if (flakes.visible) { if (rainM !== mode) { rainM = mode; flakes.material.color.set({ snow: '#ffffff', hana: '#ffc0d6', ha: '#f0a04c' }[mode]); flakes.material.size = mode === 'snow' ? 0.17 : 0.14; } const n = mode === 'snow' ? 240 : 26, P = flakes.geometry.attributes.position; flakes.geometry.setDrawRange(0, n); for (let i = 0; i < n; i++) { const q = flakes.userData.p[i]; q[1] -= dt * (mode === 'snow' ? 1.3 : 0.75); if (q[1] < 0) q[1] += 10; const w = Math.sin(time * 1.1 + q[3]) * 0.6 + time * 0.35; P.setXYZ(i, view.tx + (((q[0] + w + 13) % 26) + 26) % 26 - 13, q[1], view.tz + q[2]); } P.needsUpdate = true; }
    if (out && C.festival(S) && S.clock > 1110 && S.clock < 1380 && Math.random() < dt * 0.9) { const x = 39 + (Math.random() - 0.5) * 16, z = 6 + Math.random() * 6; burst(x, 7 + Math.random() * 3, z, [['#e08a7a', '#f0d08a'], ['#8ab8d8', '#ffffff'], ['#d8e0a0', '#f4e8b8'], ['#c0a0d8', '#e8b0b8']][Math.floor(Math.random() * 4)], 44, { ball: 1, sp: 3.4, g: 1.6, l: 1.7, s: 0.12, w: 0.05 }); W3.onBoom && W3.onBoom(); }
  }

  // ---------- 昼と夜 ----------
  const SKY = [[0, '#2c4488', '#a4b4ec', '#6278ac', 1.8, '#bccdfa', 0.95], [4.6, '#41549c', '#a8b6ec', '#6a7ab0', 1.7, '#c6d0f6', 0.95], [5.8, '#ffcdb4', '#ffe9dc', '#b8b48c', 2.05, '#ffcf9c', 1.9], [7.5, '#aee2f7', '#ffffff', '#c6d894', 2.3, '#fff4d8', 2.6], [12, '#92d6f6', '#ffffff', '#cbe09a', 2.4, '#fffaf0', 2.85], [16, '#a6dcf2', '#fffaf0', '#cdd694', 2.3, '#ffeeca', 2.65], [17.8, '#ffc79e', '#ffeadb', '#bcb48c', 2.15, '#ffd2a0', 2.2], [19, '#6c73b4', '#bcb4e4', '#7676a8', 1.7, '#bcb0f0', 1.05], [20.5, '#2c4488', '#a4b4ec', '#6278ac', 1.8, '#bccdfa', 0.95], [24, '#2c4488', '#a4b4ec', '#6278ac', 1.8, '#bccdfa', 0.95]];
  for (const k of SKY) for (const i of [1, 2, 3, 5]) k[i] = new T.Color(k[i]);
  const c1 = new T.Color(), DULL = new T.Color('#b4c6d4'), SEA = ['#4fc0e8', '#6fb2c8', '#34589c'].map((c) => new T.Color(c)), mixC = (a, b, t) => c1.copy(a).lerp(b, t);
  let sunX = 0, lightT = 0;
  function light() {
    const h = S.clock / 60; let i = 0; while (i < SKY.length - 2 && SKY[i + 1][0] <= h) i++; const a = SKY[i], b = SKY[i + 1], t = clamp((h - a[0]) / (b[0] - a[0]), 0, 1), dull = S.wea === 'rain' ? 0.8 : S.wea === 'cloud' || S.wea === 'snow' ? 0.92 : 1; scene.background.copy(mixC(a[1], b[1], t)); if (dull < 1) scene.background.lerp(DULL, (1 - dull) * 1.2); scene.fog.color.copy(scene.background); hemi.color.copy(mixC(a[2], b[2], t)); hemi.groundColor.copy(mixC(a[3], b[3], t)); hemi.intensity = lerp(a[4], b[4], t) * lerp(1, dull, 0.4); sun.color.copy(mixC(a[5], b[5], t)); sun.intensity = lerp(a[6], b[6], t) * dull * dull; const w = clamp((h - 5) / 14, 0, 1), an = (w - 0.5) * 1.5; sunX = Math.sin(an) * 14; const night = h < 5 || h > 18.3 ? 1 : 0; U.glow.value = lerp(U.glow.value, night ? 1.25 : 0.85, 0.35); sea.material.color.copy(mixC(SEA[S.wea === 'rain' ? 1 : 0], SEA[2], night ? 0.75 : 0));
    const ru = room.userData, dark = S.clock < 330 || S.clock > 1090; ru.h2.intensity = dark ? 2.25 : 2.75; ru.h2.color.set(dark ? '#ffe6c2' : '#fffaf2');
  }

  // ---------- 額の写真 ----------  写真の面だけを、額の前に重ねて描く
  const pics = new Map(); function syncPics() {
    const now = new Set(); for (const [m, par] of [[objs, isle], [robjs, room]]) for (const v of m.values()) {
      const o = v.o, u = o.ph; if (!u) continue; now.add(o.i); let q = pics.get(o.i); if (!q || q.u !== u || q.par !== par) { if (q) dropPic(q); const [w, h, y, z, rx] = D.PLACE[v.b].pic, t = new T.TextureLoader().load(u); t.colorSpace = T.SRGBColorSpace; const g = new T.Group(), f = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: t })); f.position.set(0, y, z); f.rotation.x = rx; g.add(f); par.add(g); q = { u, par, g, f }; pics.set(o.i, q); } q.g.position.set(v.x, v.y, v.z); q.g.rotation.y = v.ry;
    } for (const [i, q] of pics) if (!now.has(i)) { dropPic(q); pics.delete(i); }
  }
  function dropPic(q) { q.par.remove(q.g); q.f.geometry.dispose(); q.f.material.map.dispose(); q.f.material.dispose(); }

  // ---------- 部屋 ----------
  const plank = (c) => { const k = 'fl' + c; if (plank[k]) return plank[k]; const v = document.createElement('canvas'); v.width = v.height = 256; const g = v.getContext('2d'); g.fillStyle = c; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { g.fillStyle = Md.tone(c, 0.94 + ((i * 3 + j * 5) % 4) * 0.035); g.fillRect(j * 128 + (i % 2) * 64 - 64, i * 64, 126, 62); g.fillRect(j * 128 + (i % 2) * 64 + 64, i * 64, 126, 62); } const t = new T.CanvasTexture(v); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; return (plank[k] = t); };
  const FLOORS = [['木の床', '#b98f62'], ['濃い木の床', '#7d5a40'], ['白木の床', '#dccfb8'], ['赤みの床', '#a87866'], ['青灰の床', '#8c9ca4'], ['緑灰の床', '#929c80'], ['墨色の床', '#56555a']];
  let shell = null;
  // 窓のカーテン：1レース 2布 3丈の長い布 4簾
  function curtain(b, x, t, c, cloth) {   // cloth: 自分の布で作ったときの、布だけの描き先
    if (cloth) { b.cyl(0.022, 0.022, 1.96, x, 1.4, 0.16, '#9a7a52', { rz: PI / 2, seg: 8 }); const y0 = t === 3 ? 0.06 : 0.92, h = 2.36 - y0; for (const s of [1, -1]) { b.sph(0.045, x + s * 0.98, 2.38, 0.16, '#9a7a52', { seg: 8 }); b.box(0.5, 0.06, 0.13, x + s * 0.7, 1.3, 0.16, '#d9b870', { r: 0.028 }); const g = new T.PlaneGeometry(0.52, h, 20, 6), P = g.attributes.position, U2 = g.attributes.uv; for (let i = 0; i < P.count; i++) { const u = P.getX(i), v = P.getY(i) + h / 2 + y0, k = 1 - 0.24 * Math.exp(-(((v - 1.33) / 0.3) ** 2)); P.setXYZ(i, x + s * 0.7 + u * k, v, 0.16 + Math.sin((u + 0.26) * 60) * 0.028); U2.setXY(i, u * 1.5, v * 1.15); } g.computeVertexNormals(); cloth.push(g); } return; }
    if (t === 4) { for (let i = 0; i < 9; i++) b.box(1.5, 0.05, 0.03, x, 2.22 - i * 0.085, 0.16, Md.tone(c, i % 2 ? 0.9 : 1), { r: 0.008 }); b.box(1.6, 0.09, 0.07, x, 2.29, 0.14, '#8a6844', { r: 0.02 }); return; }
    b.cyl(0.022, 0.022, 1.96, x, 1.4, 0.16, '#9a7a52', { rz: PI / 2, seg: 8 }); for (const s of [1, -1]) { b.sph(0.045, x + s * 0.98, 2.38, 0.16, '#9a7a52', { seg: 8 }); const y = t === 3 ? 0.06 : 0.92, w = t === 1 ? 0.8 : 0.44; for (let i = 0; i < (t === 1 ? 8 : 5); i++) b.cyl(t === 1 ? 0.05 : 0.066, 0.055, 2.36 - y, x + s * (0.88 - i * w / (t === 1 ? 8 : 4)), y, 0.15 + (i % 2) * 0.03, Md.tone(t === 1 ? Md.blend(c, '#ffffff', 0.75) : c, i % 2 ? 0.94 : 1), { seg: 7 }); if (t > 1) b.box(0.56, 0.07, 0.17, x + s * 0.68, 1.3, 0.16, '#d9b870', { r: 0.03 }); }
  }
  // となりの部屋への戸口。階段の所は、上り口が見える
  function doorway(b, d) {
    b.at(d.x + 0.5, 0, 0, {}, () => {
      const F = '#94714c'; b.layer('g'); b.box(0.92, 1.92, 0.02, 0, 0, 0.012, d.stair ? '#8d7352' : '#f1e2c4', { r: 0.005 }); b.layer('s'); for (const s of [1, -1]) b.box(0.1, 2.02, 0.12, s * 0.5, 0, 0.05, F, { r: 0.02 }); b.box(1.2, 0.12, 0.15, 0, 1.98, 0.06, F, { r: 0.02 }); if (d.stair) { for (let i = 0; i < 6; i++) { const w = 0.88 - i * 0.05, y = i * 0.21; b.box(w, 0.21, 0.02, 0, y, 0.05 - i * 0.005, Md.tone('#e6d3b0', 1 - i * 0.05), { r: 0.004 }); b.box(w, 0.045, 0.07, 0, y + 0.17, 0.045, '#a9794c', { r: 0.01 }); } for (const s of [1, -1]) b.box(0.045, 1.25, 0.04, s * 0.36, 0.55, 0.07, '#7a5637', { r: 0.012, rz: s * 0.14 }); }
      b.box(0.8, 0.025, 0.55, 0, 0, 0.42, '#7d8890', { r: 0.01 }); b.box(0.66, 0.03, 0.42, 0, 0, 0.42, '#a5afb4', { r: 0.01 });
    });
  }
  const own = (f, u, v) => { const [a, b, p] = f.split('|'); if (!C.patN(p)) return { color: A.HEX(a) }; const t = A.patTex(A.HEX(a), A.HEX(b), C.patKey(p)).clone(); t.needsUpdate = true; t.repeat.set(u, v); return { map: t }; };   // 部屋の布の材質（色か柄）
  function buildRoom() { const h = C.decor(S), n = C.roomSize(S), ds = C.doors(S), hung = C.here(S).filter((o) => C.def(o.k).a === 'wall' && !(o.r || 0)), wins = (n > 7 ? [n * 0.28, n * 0.72] : [n * 0.5]).filter((x) => !hung.some((o) => o.x < x + 0.75 && o.x + C.size(o)[0] > x - 0.75)), k = [S.rm, n, h.wall, h.wall2, h.wp, h.floor, h.cur, h.cc, h.cf, h.wf, ...ds.map((d) => d.to), ...wins].join(); if (k === roomKey) return; roomKey = k; if (shell) { room.remove(shell); shell.traverse((m) => { if (m.isMesh) { m.geometry.dispose(); if (m.material.map) m.material.map.dispose(); m.material.dispose(); } }); } shell = new T.Group(); const ft = plank(FLOORS[h.floor || 0][1]).clone(); ft.needsUpdate = true; ft.repeat.set(n / 2.6, n / 2.6); const fl = new T.Mesh(new T.PlaneGeometry(n, n).rotateX(-PI / 2), new T.MeshLambertMaterial({ map: ft })); fl.position.set(n / 2, 0, n / 2); shell.add(fl); const HH = 2.9, wm = new T.MeshLambertMaterial(h.wf ? own(h.wf, n / 1.2, HH / 1.2) : h.wp ? own(`${h.wall}|${h.wall2 || 0}|${h.wp}`, n / 1.7, HH / 1.7) : { color: A.HEX(h.wall) }); const wall = (x, z, ry) => { const m = new T.Mesh(new T.PlaneGeometry(n, HH), wm); m.position.set(x, HH / 2, z); m.rotation.y = ry; shell.add(m); const s = new T.Mesh(new T.PlaneGeometry(n, 0.18), new T.MeshLambertMaterial({ color: '#ece4d4' })); s.position.set(x + Math.sin(ry) * 0.01, 0.09, z + Math.cos(ry) * 0.01); s.rotation.y = ry; shell.add(s); }; wall(n / 2, 0, 0); wall(0, n / 2, PI / 2); wall(n, n / 2, -PI / 2); wall(n / 2, n, PI); const b = new B(), cl = []; for (const x of wins) {   // 壁の品を掛けた所は、窓を閉じる
      b.box(1.5, 1.25, 0.08, x, 1.05, 0.03, '#ffffff', { r: 0.03 }); b.layer('g'); b.box(1.3, 1.05, 0.05, x, 1.15, 0.06, '#cfeefa', { r: 0.01 }); b.layer('s'); b.box(0.06, 1.1, 0.05, x, 1.13, 0.1, '#fff', { r: 0.01 }); b.box(1.3, 0.06, 0.05, x, 1.65, 0.1, '#fff', { r: 0.01 }); if (h.cur) curtain(b, x, h.cur, A.HEX(h.cc || 0), h.cf && cl); } if (cl.length) { const m = new T.MeshLambertMaterial(Object.assign({ side: T.DoubleSide }, own(h.cf, 1, 1))); for (const g of cl) shell.add(new T.Mesh(g, m)); } for (const d of ds) doorway(b, d); if (!S.rm) { b.box(1.4, 0.03, 0.62, n / 2, 0, n + 0.32, '#5a6670', { r: 0.01 }); b.box(1.2, 0.035, 0.45, n / 2, 0, n + 0.32, '#7d8890', { r: 0.01 }); } const g = b.build(); shell.add(new T.Mesh(g.s, new T.MeshLambertMaterial({ vertexColors: true })), new T.Mesh(g.g, new T.MeshBasicMaterial({ vertexColors: true }))); room.add(shell); }
  function enter(v, d) { const was = inRoom; inRoom = v; S.rm = v ? (d ? d.to : 0) : 0; if (me) { me.root.parent && me.root.parent.remove(me.root); (v ? room : isle).add(me.root); } if (v) { const n = C.roomSize(S); if (!was) view.old = [view.yaw, view.dist]; view.yaw = 0; view.dist = W < H ? 7.5 + n * 1.62 : 6 + n * 0.75; W3.rx = n / 2; W3.rz = n - 0.6; const e = d && C.doors(S).find((q) => q.to === d.from); if (e) { W3.rx = e.x + 0.5; W3.rz = 0.5; } } else if (view.old) [view.yaw, view.dist] = view.old; snapCam(); }
  function snapCam() { const p = pos(); view.tx = p[0]; view.tz = p[1]; }
  const pos = () => (inRoom ? [W3.rx, W3.rz] : [S.px, S.pz]);

  // ---------- 目印 ----------
  let arrow, sel, selF, gridL, walkM, bob;
  function makeMarks() { const ac = document.createElement('canvas'); ac.width = 96; ac.height = 112; const ag = ac.getContext('2d'), pin = () => { ag.beginPath(); ag.arc(48, 42, 29, PI * 0.86, PI * 2.14); ag.quadraticCurveTo(66, 76, 48, 100); ag.quadraticCurveTo(30, 76, 48 - 29 * Math.cos(PI * 0.14), 42 + 29 * Math.sin(PI * 0.14)); ag.closePath(); }; ag.lineJoin = 'round'; ag.shadowColor = 'rgba(60,40,20,.35)'; ag.shadowBlur = 6; ag.shadowOffsetY = 3; ag.fillStyle = '#fff'; ag.strokeStyle = '#fff'; ag.lineWidth = 9; pin(); ag.stroke(); ag.fill(); ag.shadowColor = 'transparent'; const gr = ag.createLinearGradient(0, 12, 0, 100); gr.addColorStop(0, '#ff9a5c'); gr.addColorStop(1, '#e0552c'); ag.fillStyle = gr; pin(); ag.fill(); ag.fillStyle = '#fff'; ag.beginPath(); ag.arc(48, 42, 11, 0, 7); ag.fill(); const at = new T.CanvasTexture(ac); at.colorSpace = T.SRGBColorSpace; arrow = new T.Sprite(new T.SpriteMaterial({ map: at, transparent: true, depthTest: false })); arrow.center.set(0.5, 0.1); arrow.scale.set(0.46, 0.54, 1); arrow.renderOrder = 9; arrow.visible = false; scene.add(arrow); sel = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: '#d8b45a', transparent: true, opacity: 0.5, depthWrite: false })); sel.visible = false; selF = sel.clone(); selF.material = sel.material.clone(); walkM = new T.Mesh(new T.RingGeometry(0.2, 0.3, 24).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, depthWrite: false })); walkM.visible = false; const bb = new B(); bb.sph(0.09, 0, 0, 0, '#b8483a'); bb.half(0.092, 0, 0, 0, '#fff'); bob = new T.Mesh(bb.build().s, A.solid); bob.visible = false; scene.add(walkM, bob); gridL = new T.GridHelper(20, 20, '#ffffff', '#ffffff'); gridL.material.transparent = true; gridL.material.opacity = 0.4; gridL.visible = false; }
  const lift = (x, z) => (inRoom ? 0 : C.rise(S, x, z));   // 庭の、その場所の地面の高さ
  const drop = (x, z) => { const dx = x - U.o.value.x, dz = z - U.o.value.z; return U.k.value * (dx * dx + dz * dz); };
  function mark(p) { arrow.userData.p = p; }
  function walkMark(x, z) { walkM.visible = true; walkM.position.set(x, 0.05, z); walkM.userData.t = 0.6; (inRoom ? room : scene).add(walkM); }
  function select(o) { const sc = inRoom ? room : scene; if (!o) { sel.visible = false; sel.parent && sel.parent.remove(sel); return; } sc.add(sel); const [w, d] = C.size(o); sel.visible = true; sel.scale.set(w + 0.1, 1, d + 0.1); sel.position.set(o.x + w / 2, 0.12 + lift(o.x + w / 2, o.z + d / 2), o.z + d / 2); }
  function setEdit(e) { edit = e; gridL.visible = !!e; (inRoom ? room : scene).add(gridL); if (!e) { select(null); view.free = false; if (view.pitchOld) view.pitch = view.pitchOld; } else { view.free = true; view.pitchOld = view.pitch; view.pitch = 1.05; } }

  // ---------- ふきだし ----------
  const bubTex = new Map();
  function bubTexture(ic, bg) { const k = ic + bg; if (bubTex.has(k)) return bubTex.get(k); const c = document.createElement('canvas'); c.width = 128; c.height = 144; const g = c.getContext('2d'); g.beginPath(); g.moveTo(22, 10); g.lineTo(106, 10); g.quadraticCurveTo(114, 10, 114, 18); g.lineTo(114, 106); g.quadraticCurveTo(114, 114, 106, 114); g.lineTo(76, 114); g.lineTo(64, 130); g.lineTo(52, 114); g.lineTo(22, 114); g.quadraticCurveTo(14, 114, 14, 106); g.lineTo(14, 18); g.quadraticCurveTo(14, 10, 22, 10); g.fillStyle = bg; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(43,42,40,.35)'; g.stroke(); g.drawImage(icon(ic), 22, 20, 84, 84); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; bubTex.set(k, t); return t; }
  function setBubbles(list) {   // list: {id, ic, bg, at:()=>[x,y,z]}
    const seen = new Set(); for (const b of list) { seen.add(b.id); let v = bubbles.get(b.id); const k = b.ic + b.bg; if (!v || v.k !== k) { if (v) v.s.parent.remove(v.s); v = { k, rm: inRoom, s: new T.Sprite(new T.SpriteMaterial({ map: bubTexture(b.ic, b.bg), transparent: true, depthWrite: false })) }; v.s.scale.set(0.5, 0.56, 1); v.s.renderOrder = 5; bubbles.set(b.id, v); (inRoom ? room : scene).add(v.s); } v.at = b.at; } for (const [id, v] of bubbles) if (!seen.has(id)) { v.s.parent.remove(v.s); v.s.material.dispose(); bubbles.delete(id); }
  }

  // ---------- 毎フレーム ----------
  let cullT = 0, camSh = 0;
  // 画面に入る物を選び直す。視点が少し動くまではそのまま使うので、余白（1.6マス）をとって調べる
  function cull() { seen.from(cam); const lim = view.dist + 22, f2 = lim * lim, k = U.k.value, far = (x, z) => { const a = x - view.tx, b = z - view.tz, d = a * a + b * b; return d > f2 ? -1 : k * d; }, test = (v) => { const d = far(v.x, v.z); return d >= 0 && seen.has(v.x, v.h / 2 - d, v.z, v.rad + 1.6); }, t2 = (q) => { const d = far(q.x, q.z); return d >= 0 && seen.has(q.x, q.y - d, q.z, q.r + 1); }; stage.cull(objs.values(), test); tufts.forEach((t, i) => t.cull(t2, i ? 1 : [0.4, 0.75, 1][S.set.q])); for (const c in clouds) clouds[c].sc.cull(t2); }
  // 建物の裏に回ったら、視点を高くして人物が隠れないようにする
  let hidT = 0, hid = 0; function peek(dt, px, pz) {
    if ((hidT -= dt) < 0) { hidT = 0.25; hid = 0; if (!inRoom && !view.free) { const g = C.grid(S).o; for (let s = 1; s < 4 && !hid; s++) { const o = g.get(Math.floor(pz + Math.cos(view.yaw) * s) * N + Math.floor(px + Math.sin(view.yaw) * s)); if (o && (o.k === 'home' || C.isBld(o))) hid = 1; } } }
    view.up = lerp(view.up || 0, hid, 1 - Math.exp(-dt * 3));
  }
  let stride = 0;
  function update(dt, P) {   // P: {st, ry, mov}
    time += dt; U.t.value = time; const [px, pz] = pos(); if (!view.free) { const k = 1 - Math.exp(-dt * 7); view.tx = lerp(view.tx, px, k); view.tz = lerp(view.tz, pz, k); } const lim = inRoom ? C.roomSize(S) : N; view.tx = clamp(view.tx, 0, lim); view.tz = clamp(view.tz, 0, lim); if (inRoom && !view.free) { view.tx = lerp(view.tx, lim / 2, 0.6); view.tz = lerp(view.tz, lim / 2, 0.5); }
    peek(dt, px, pz); U.k.value = inRoom ? 0 : edit ? 0.0012 : 0.003; U.o.value.set(view.tx, 0, view.tz); const cd = view.dist * (W < H ? 1 : 0.92), pt = view.pitch + (view.up || 0) * Math.max(0, 1.22 - view.pitch), cp = Math.cos(pt) * cd; cam.position.set(view.tx + Math.sin(view.yaw) * cp, Math.sin(pt) * cd + 0.4, view.tz + Math.cos(view.yaw) * cp); view.h = lerp(view.h || 0, lift(view.tx, view.tz), 1 - Math.exp(-dt * 5)); cam.position.y += view.h; cam.lookAt(view.tx, view.y + view.h, view.tz); if (camSh > 0) { camSh -= dt; cam.position.x += Math.sin(time * 60) * camSh * 0.15; }
    if (me) { me.root.position.set(px, 0, pz); me.root.rotation.y = P.ry; me.root.visible = !edit || !!P.show; me.yy = glide(me.yy, (P.lift || 0) + (inRoom ? 0 : C.deck(S, px, pz)), dt); me.root.position.y = me.yy; const tr = turn(0, P.ry - (me.ry == null ? P.ry : me.ry), 1) / Math.max(dt, 0.004); me.ry = P.ry; me.lean = lerp(me.lean || 0, P.st === 'walk' ? clamp(tr * 0.022, -0.16, 0.16) : 0, 1 - Math.exp(-dt * 9)); if (!inRoom) track(px, pz); if (P.st === 'walk') { const s0 = Math.floor(stride * 13 / PI); stride += dt * (P.sp || 1); A.pose(me, 'walk', stride, 1, dt); if (P.sp > 1.25 && !inRoom && Math.floor(stride * 13 / PI) !== s0) burst(px, 0.06, pz, C.onRoad(S, px, pz) ? '#e6d2aa' : '#dcebb8', 2, { up: 0.7, sp: 0.5, g: 1.4, s: 0.045, l: 0.45, w: 0.2 }); } else A.pose(me, P.st, time, 1, dt); if (P.st === 'sleep') me.root.rotation.set(-PI / 2, 0, 0); else me.root.rotation.x = 0; }
    updBumps(dt); if ((lightT -= dt) < 0) { lightT = 0.2; light(); }
    if (!inRoom) { sun.position.set(view.tx + sunX, 20, view.tz + 9); sun.target.position.set(view.tx, 0, view.tz); const vk = `${Math.round(view.tx * 1.5)},${Math.round(view.tz * 1.5)},${Math.round(view.dist * 1.5)},${Math.round(view.yaw * 24)},${Math.round(pt * 20)},${objs.size}`; if (vk !== viewKey) { viewKey = vk; cull(); } cullT -= dt; if (cullT < 0) { cullT = 0.5; for (const v of fixedV) if (v.g) v.g.visible = Math.hypot(v.f.x - view.tx, v.f.z - view.tz) < view.dist + 18; } updAnimals(dt); updFolk(dt); updBugs(dt); sea.material.map.offset.set(Math.sin(time * 0.12) * 0.12 + time * 0.004, time * 0.012); A.waterTex.offset.set(Math.sin(time * 0.3) * 0.06, time * 0.03);
      for (const k in clouds) { const c = clouds[k]; if (c.t >= 0) { c.t += dt; c.g.position.y = c.t * c.t * 2.2; c.m.material.opacity = Math.max(0, 1 - c.t / 2.2); if (c.t > 2.3) { isle.remove(c.g); delete clouds[k]; } } else c.g.position.y = Math.sin(time * 0.5 + c.cx) * 0.08; } scene.fog.near = view.dist + 9; scene.fog.far = view.dist + 30; }
    updParts(dt); if (arrow.userData.p && !edit) { const [x, y, z] = arrow.userData.p; (inRoom ? room : scene).add(arrow); arrow.visible = true; arrow.position.set(x, y + 0.15 + lift(x, z) + Math.abs(Math.sin(time * 2.6)) * 0.14 - drop(x, z), z); } else arrow.visible = false;
    for (const v of bubbles.values()) { const p = v.at(); v.s.visible = !!p && v.rm === inRoom && !edit && Math.hypot(p[0] - view.tx, p[2] - view.tz) < 17; if (v.s.visible) v.s.position.set(p[0], p[1] + 0.35 + lift(p[0], p[2]) + Math.sin(time * 1.4 + p[0]) * 0.02 - drop(p[0], p[2]), p[2]); }
    if (walkM.visible) { walkM.userData.t -= dt; const t = walkM.userData.t; walkM.position.y = 0.05 + lift(walkM.position.x, walkM.position.z) - drop(walkM.position.x, walkM.position.z); walkM.scale.setScalar(0.6 + t); walkM.material.opacity = Math.max(0, t * 1.4); if (t < 0) walkM.visible = false; } if (gridL.visible) gridL.position.set(Math.round(view.tx), 0.06, Math.round(view.tz)); if (bob.visible) bob.position.y = bob.userData.y + Math.sin(time * 3) * 0.02;
    roomStage.flush(); stage.flush(); if (!R.shadowMap.autoUpdate) R.shadowMap.needsUpdate = !(frameN++ & 1); if (!W3.skip) R.render(inRoom ? room : scene, cam);
  }

  // ---------- 指した物 ----------
  const v3 = new T.Vector3();
  // 部屋の物に指が当たっているか。壁の品は壁ぎわの薄い範囲、小物は台の上のまわりだけを見る
  function hitRoom(v, x, y, z) { const o = v.o, d = C.def(o.k), [w, h] = C.size(o); if (y < v.y || y > v.y + v.h) return false; if (d.a === 'wall') { const m = 0.22, r = o.r || 0; return y > v.y0 - 0.05 && (r === 0 ? z > -m && z < m && x > o.x && x < o.x + w : z > o.z && z < o.z + h && Math.abs(x - (r === 3 ? 0 : o.x + w)) < m); } const e = d.small ? 0.12 : 0; return x > o.x + e && x < o.x + w - e && z > o.z + e && z < o.z + h - e; }
  function pick(cx, cy, tileOnly) {
    const r = cv.getBoundingClientRect(); v3.set((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1, 0.5).unproject(cam).sub(cam.position).normalize(); const o = cam.position, k = U.k.value, g = inRoom ? null : C.grid(S), n = inRoom ? C.roomSize(S) : N, high = !inRoom && g.e.size, dr = inRoom ? C.doors(S) : null;
    for (let t = 1; t < 70; t += 0.09) { const x = o.x + v3.x * t, z = o.z + v3.z * t, y = o.y + v3.y * t + k * ((x - view.tx) ** 2 + (z - view.tz) ** 2) - (high ? C.rise(S, x, z) : 0); if (y > 5.2) continue; const X = Math.floor(x), Z = Math.floor(z);
      if (!tileOnly) {
        if (inRoom) { if (y < 2 && z < 0.12) for (const d of dr) if (Math.abs(x - d.x - 0.5) < 0.6) return { t: 'door', d, x: d.x, z: 0 }; if (y < 2.2) for (const v of robjs.values()) if (!v.floor && hitRoom(v, x, y, z)) return { t: 'obj', o: v.o, x: X, z: Z }; }
        else {
          for (const b of bugs) if (Math.hypot(b.x - x, b.z - z) < 0.42 && Math.abs(b.y + 0.15 - y) < 0.42) return { t: 'bug', b, x: X, z: Z }; if (y < 1.35) for (const v of folk.values()) if (Math.hypot(v.x - x, v.z - z) < 0.4) return { t: 'folk', f: v.f, v, x: X, z: Z }; if (y < 0.95) for (const v of movers) if (!D.ANIMALS[v.b].still && Math.hypot(v.x - x, v.z - z) < 0.45 && y < v.h) return { t: 'obj', o: v.o, x: v.x, z: v.z, animal: 1 };
          if (C.inMap(X, Z)) { if (y < 1.2 && !C.openAt(S, X, Z) && C.wet(x, z)[2] < 1) { const rg = C.regionAt(X, Z); if (rg) return { t: 'cloud', r: rg, x: X, z: Z }; } const f = fixedV.find((q) => q.g && x > q.f.x && x < q.f.x + q.f.w && z > q.f.z && z < q.f.z + q.f.d); if (f && y < f.h * 0.9) return { t: 'fixed', f: f.f, x: X, z: Z }; const q = g.o.get(Z * N + X), vq = q && objs.get(q.i); if (vq && vq.kind !== 'animal' && y < Math.min(vq.h, vq.kind === 'home' ? 2 : 1.7) && (vq.kind !== 'wild' || C.def(q.k).pass === false || Math.hypot(q.x + 0.5 - x, q.z + 0.5 - z) < 0.5)) return { t: 'obj', o: q, x: X, z: Z }; }
        }
      }
      if (y <= (inRoom ? 0 : C.inMap(X, Z) && C.tile(X, Z) === 2 ? -0.2 : 0.02)) { if (inRoom) return x < 0 || z < 0 || x > n || z > n + 1 ? { t: 'none', x: X, z: Z } : { t: z > n ? (S.rm ? 'none' : 'exit') : 'tile', x: X, z: Z, fx: x, fz: z }; if (!C.inMap(X, Z)) return { t: 'none', x: X, z: Z }; const f = g.f.get(Z * N + X), w = C.tile(X, Z) === 2; return { t: w ? 'water' : f && C.def(f.k).kind === 'field' && !tileOnly ? 'field' : 'tile', o: f, x: X, z: Z, fx: x, fz: z }; }
    } return { t: 'none' };
  }

  // ---------- アイコン（持ちものの絵を3Dから作る） ----------
  let IR, iS, iC; const icons = new Map(), IS = 128;
  function iconSetup() { const c = document.createElement('canvas'); IR = new T.WebGLRenderer({ canvas: c, alpha: true, antialias: true, preserveDrawingBuffer: true }); IR.setPixelRatio(1); IR.setSize(IS, IS, false); IR.setClearColor(0, 0); iS = new T.Scene(); iS.add(new T.HemisphereLight('#ffffff', '#d8c8b0', 2.3)); const d = new T.DirectionalLight('#fff6e6', 2.1); d.position.set(3, 6, 5); iS.add(d); iC = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 60); }
  function subject(key) { const b = base(key), it = D.I[b], pt = key.split('|').slice(1).join('|'); if (it && it.c === 'wear') { const g = A.garment(key.includes('|') ? key : C.newKey(b)); return { o: g.R.root, back: ['w_ryukku', 'w_mantle', 'w_usamimi', 'w_bandana'].includes(b), done: () => A.dispose(g.R) }; } if (it && pt && (it.c === 'yarn' || it.c === 'cloth')) return { o: A.mesh('dyed/' + it.c, pt), model: true }; if (it && pt && it.c === 'animalp') return { o: A.mesh('raw', pt), model: true }; const mk = it ? modelKey(b.startsWith('fl_') || it.c === 'animal' || C.emOf(key) ? key : b) : key === 'home' ? 'home/' + S.house.lv : null; return { o: A.mesh(mk || 'item/' + (it && it.c === 'crop' ? b : key), (b.startsWith('fl_') || (it && it.c === 'animal') ? null : pt) || (key === 'home' ? S.house.roof + '|0|0' : D.PLACE[b] && D.PLACE[b].fab ? D.PLACE[b].dc || '25|1|0' : ST_PT[b] || null)), model: !!mk }; }
  const box = new T.Box3();
  function flat(fn) { const k = U.k.value; U.k.value = 0; const t = U.t.value; U.t.value = 0; const g = U.glow.value; U.glow.value = 1; fn(); U.k.value = k; U.t.value = t; U.glow.value = g; }
  function visibleBox(o) { box.makeEmpty(); o.updateMatrixWorld(true); const b2 = new T.Box3(); o.traverseVisible((m) => { if (m.isMesh) { b2.copy(m.geometry.boundingBox || (m.geometry.computeBoundingBox(), m.geometry.boundingBox)).applyMatrix4(m.matrixWorld); box.union(b2); } }); return box; }
  function icon(key) {
    if (icons.has(key)) return icons.get(key); if (!IR) iconSetup(); const out = document.createElement('canvas'); out.width = out.height = IS; icons.set(key, out); const s = subject(key); if (s.back) s.o.rotation.y = PI * 0.9; iS.add(s.o); const b = visibleBox(s.o), c = b.getCenter($V(0, 0, 0)), z = b.getSize($V(0, 0, 0)); const r = Math.max(0.2, Math.max(z.y * 0.92 + z.z * 0.4, z.x * 0.96 + z.z * 0.3) * 0.53); iC.left = iC.bottom = -r; iC.right = iC.top = r; iC.updateProjectionMatrix(); iC.position.set(c.x + (s.model ? 9 : 5), c.y + (s.model ? 11 : 7), c.z + 18); iC.lookAt(c); flat(() => IR.render(iS, iC)); const q = out.getContext('2d'); q.drawImage(IR.domElement, 0, 0); iS.remove(s.o); if (s.done) s.done(); if (key.includes('|') && D.I[base(key)].c === 'crop') { q.fillStyle = key.endsWith('2') ? '#e0a020' : '#8fa0ac'; q.strokeStyle = '#fff'; q.lineWidth = 5; q.beginPath(); for (let i = 0; i < 10; i++) { const t = i * PI / 5, l = i % 2 ? 9 : 21; q.lineTo(26 + Math.sin(t) * l, 102 - Math.cos(t) * l); } q.closePath(); q.stroke(); q.fill(); } return out;   // 出来のよい作物には星を付ける
  }
  // 人の絵（きがえ・会話の顔）
  const lastP = [null, null]; function portrait(canvas, look, wear, f, mode = 'full', ry = 0.35, st = 'idle', t = 0) { if (!IR) iconSetup(); const w = canvas.width, h = canvas.height, big = w > 150 ? 1 : 0, key = JSON.stringify([f ? f.id : look, wear]); IR.setSize(w, h, false); let dt = 0, q = lastP[big]; if (!q || q.key !== key) { if (q) A.dispose(q.r); q = lastP[big] = { key, r: A.build(look, wear, f, big ? 512 : 128) }; } else dt = clamp(t - q.t, 0, 0.06); q.t = t; const r = q.r;   /* 大きな絵と小さな絵で、別々にとっておく（交互に描いても作り直さない） */ r.root.rotation.y = ry; A.pose(r, st, t, 1, dt); iS.add(r.root); const hh = mode === 'full' ? 0.72 : mode === 'bust' ? Math.max(0.33, 0.37 * h / w) : 0.29, y = mode === 'full' ? 0.58 : mode === 'bust' ? 1.19 - hh : 0.92; iC.top = hh; iC.bottom = -hh; iC.right = hh * w / h; iC.left = -iC.right; iC.updateProjectionMatrix(); iC.position.set(0, y + 1.6, 8); iC.lookAt(0, y, 0); flat(() => IR.render(iS, iC)); const g = canvas.getContext('2d'); g.clearRect(0, 0, w, h); g.drawImage(IR.domElement, 0, 0); iS.remove(r.root); IR.setSize(IS, IS, false); }
  function showItem(canvas, key, ry) { if (!IR) iconSetup(); const w = canvas.width, h = canvas.height; IR.setSize(w, h, false); const s = subject(key); s.o.rotation.y = ry; iS.add(s.o); const b = visibleBox(s.o), c = b.getCenter($V(0, 0, 0)), z = b.getSize($V(0, 0, 0)), r = Math.max(z.y, z.x, z.z) * 0.68; iC.left = -r * w / h; iC.right = r * w / h; iC.top = r; iC.bottom = -r; iC.updateProjectionMatrix(); iC.position.set(c.x, c.y + 6, c.z + 14); iC.lookAt(c); flat(() => IR.render(iS, iC)); const g = canvas.getContext('2d'); g.clearRect(0, 0, w, h); g.drawImage(IR.domElement, 0, 0); iS.remove(s.o); if (s.done) s.done(); IR.setSize(IS, IS, false); }
  const woody = (o) => { const b = base(o.k), d = C.def(o.k); return !['tree', 'wild', 'animal', 'field', 'home'].includes(d.kind) && !b.startsWith('fl_') && (d.kind === 'station' ? [{ key: `station/${b}` }] : look(o, b)).some((p) => window.Models.wood(p.key.split('~')[0]) > 0.02); };
  const photo = () => { R.render(inRoom ? room : scene, cam); return cv.toDataURL('image/jpeg', 0.92); };

  const W3 = { fly, woody, init, movers, update, sync, setState, pick, icon, portrait, showItem, burst, mark, walkMark, select, setEdit, setBubbles, setTool, quality, openCloud, enter, joy, bump, dropBug, photo, view, syncFolk, objs, robjs, folk, bugs, FLOORS, turn, snapCam, bob: () => bob, shake: (t) => { camSh = t; }, get inRoom() { return inRoom; }, get edit() { return edit; }, get time() { return time; }, get info() { return R.info; }, get cam() { return cam; }, rx: 3, rz: 5 };
  window.W3 = W3;
})();
