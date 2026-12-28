// 農園クラフトライフ：動かない物のまとめ描き（同じ形・同じ材質の物を1回で描く。画面に入る物だけを送る）
(() => {
  'use strict';
  const T = window.THREE, { geo } = window.Models, A = window.Avatar;

  // ---------- 見えるかどうか ----------
  const fr = new T.Frustum(), m4 = new T.Matrix4(), P = fr.planes;
  const view = { from: (cam) => { cam.updateMatrixWorld(); fr.setFromProjectionMatrix(m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); }, has: (x, y, z, r) => { for (let i = 0; i < 4; i++) { const n = P[i].normal; if (n.x * x + n.y * y + n.z * z + P[i].constant < -r) return false; } return true; } };   // 上下左右の4面だけ調べる

  // ---------- 置いた物 ----------
  // v: { x, y, z, ry, s, h, rad, parts } parts: [{ key, paint, sway, flat, ry, x, z }]
  class Stage {
    constructor(parent) { this.g = new T.Group(); parent.add(this.g); this.b = new Map(); this.need = new Set(); }
    batch(key, l, mat, cast) {
      const k = `${key}/${l}/${mat.id}/${cast ? 1 : 0}`; let b = this.b.get(k); if (!b) { b = { k, geo: geo(key)[l], mat, cast, rec: l !== 'g', items: new Set(), m: null, cap: 0 }; this.b.set(k, b); } return b;
    }
    add(v, parts) {
      v.vis = v.vis !== false; v.inst = []; let h = 0, r = 0.5;
      for (const p of parts) { const g = geo(p.key); for (const l in g) { const b = this.batch(p.key, l, A.instMat(l, p.paint, p.sway), !p.flat && l !== 'g' && l !== 'w'), q = { v, b, p, M: new Float32Array(16) }, bb = g[l].boundingBox; h = Math.max(h, bb.max.y); r = Math.max(r, Math.hypot(Math.max(-bb.min.x, bb.max.x), Math.max(-bb.min.z, bb.max.z))); b.items.add(q); v.inst.push(q); } }
      v.h = h; v.y0 = Math.min(...parts.map((p) => Math.min(...Object.values(geo(p.key)).map((g) => g.boundingBox.min.y)))); v.rad = Math.max(r, h / 2); this.pose(v);
    }
    remove(v) { for (const q of v.inst || []) { q.b.items.delete(q); this.need.add(q.b); } v.inst = null; }
    pose(v) {   // 位置・向き・はずみを、行列に写す
      const s = v.s || 0, sx = 1 + s, sy = 1 - s; for (const q of v.inst) { const p = q.p, c0 = Math.cos(v.ry), s0 = Math.sin(v.ry), a = v.ry + (p.ry || 0), c = Math.cos(a), n = Math.sin(a), px = p.x || 0, pz = p.z || 0, M = q.M; M[0] = c * sx; M[2] = -n * sx; M[5] = sy; M[8] = n * sx; M[10] = c * sx; M[12] = v.x + c0 * px + s0 * pz; M[13] = v.y; M[14] = v.z - s0 * px + c0 * pz; M[15] = 1; this.need.add(q.b); }
    }
    cull(list, test) { for (const v of list) { if (!v.inst) continue; const w = test(v); if (w !== v.vis) { v.vis = w; for (const q of v.inst) this.need.add(q.b); } } }
    flush() {
      for (const b of this.need) {
        if (!b.items.size) { if (b.m) { this.g.remove(b.m); b.m.dispose(); } this.b.delete(b.k); continue; }
        if (b.cap < b.items.size) { if (b.m) { this.g.remove(b.m); b.m.dispose(); } b.cap = Math.max(4, Math.ceil(b.items.size * 1.5)); b.m = new T.InstancedMesh(b.geo, b.mat, b.cap); b.m.frustumCulled = false; b.m.castShadow = b.cast; b.m.receiveShadow = b.rec; b.m.matrixAutoUpdate = false; this.g.add(b.m); }
        const a = b.m.instanceMatrix; let n = 0; for (const q of b.items) if (q.v.vis) a.array.set(q.M, n++ * 16); b.m.count = n; b.m.visible = n > 0; a.needsUpdate = true;
      }
      this.need.clear();
    }
    clear() { for (const b of this.b.values()) if (b.m) { this.g.remove(b.m); b.m.dispose(); } this.b.clear(); this.need.clear(); }
  }

  // ---------- 草・花・雲（数が多く、動かさない物） ----------
  class Scatter {
    constructor(parent, geometry, mat, pts, shadow) {   // pts: [{ x, y, z, ry, sx, sy, r }]
      this.p = pts; this.parent = parent; this.on = new Uint8Array(pts.length).fill(1); this.m = new T.InstancedMesh(geometry, mat, Math.max(1, pts.length)); this.m.frustumCulled = false; this.m.receiveShadow = !!shadow; const M = new T.Matrix4(), s = new T.Vector3(); this.M = new Float32Array(pts.length * 16); pts.forEach((q, i) => { M.makeRotationY(q.ry || 0).scale(s.set(q.sx, q.sy, q.sx)).setPosition(q.x, q.y, q.z); this.M.set(M.elements, i * 16); }); parent.add(this.m); this.cull(() => true);
    }
    keep(fn) { this.p.forEach((q, i) => { this.on[i] = fn(q) ? 1 : 0; }); }
    cull(test, part = 1) { const a = this.m.instanceMatrix, L = this.p, e = Math.floor(L.length * part); let n = 0; for (let i = 0; i < e; i++) { if (!this.on[i] || !test(L[i])) continue; a.array.set(this.M.subarray(i * 16, i * 16 + 16), n++ * 16); } this.m.count = n; this.m.visible = n > 0; a.needsUpdate = true; }
    dispose() { this.parent.remove(this.m); this.m.dispose(); }
  }

  window.Batch = { Stage, Scatter, view };
})();
