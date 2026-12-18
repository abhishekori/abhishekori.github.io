/* Fit365 3D exercise figure engine.
   Poses are keyframed in the sagittal (side) plane: forward kinematics + 2-bone IK, exactly as before.
   They are then lifted into 3D (left/right sides get a z offset, optional arm abduction) and rendered
   with an orthographic camera that can orbit the figure: side, 3/4, front, back, or any drag angle.

   Limb angle convention: 0 = pointing down, 90 = forward (+x), 180 = up, -90 = backward.
   Torso angle t: 0 upright, + leans forward, -90 lying on back (head toward -x), +90 face down (head +x).
   Extra limb params: legs  fz = foot half-width (z), ko = knees-out offset
                      arms  hz = hand half-width (z), ab = abduction in degrees (arm raised out to the side) */
(function () {
  const L = { torso: 52, neck: 8, head: 10, ua: 29, fa: 27, th: 43, sh: 41, foot: 13 };
  const G = 186;
  const RAD = Math.PI / 180;
  const HIPW = 9, SHW = 17;
  const dir = (b) => [Math.sin(b * RAD), Math.cos(b * RAD)];
  const add = (p, v, s) => [p[0] + v[0] * s, p[1] + v[1] * s];
  const f1 = (n) => Math.round(n * 10) / 10;

  // ---------------------------------------------------------------- 2D sagittal solve
  function ik(p, t, l1, l2, bend) {
    const dx = t[0] - p[0], dy = t[1] - p[1];
    let d = Math.hypot(dx, dy);
    d = Math.max(Math.abs(l1 - l2) + 0.5, Math.min(l1 + l2 - 0.2, d));
    const base = Math.atan2(dy, dx);
    const c = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
    const a = Math.acos(Math.max(-1, Math.min(1, c)));
    const ang = base + bend * a;
    const j = [p[0] + Math.cos(ang) * l1, p[1] + Math.sin(ang) * l1];
    const ea = Math.atan2(t[1] - j[1], t[0] - j[0]);
    return [j, [j[0] + Math.cos(ea) * l2, j[1] + Math.sin(ea) * l2]];
  }
  function chain(root, spec, l1, l2, defBend) {
    if (spec.a) return ik(root, spec.a, l1, l2, spec.k != null ? spec.k : defBend);
    const j = add(root, dir(spec.u), l1);
    return [j, add(j, dir(spec.l), l2)];
  }
  function footOf(spec, kn, ank) {
    let f;
    if (spec.f != null) f = spec.f;
    else if (ank[1] >= G - 8) f = 90;
    else f = Math.atan2(ank[0] - kn[0], ank[1] - kn[1]) / RAD + 90;
    const v = dir(f);
    return [add(ank, v, -3), add(ank, v, L.foot)];
  }
  function solve2D(p) {
    const J = {};
    const t = p.t || 0;
    J.tv = [Math.sin(t * RAD), -Math.cos(t * RAD)];
    J.fwd = [Math.cos(t * RAD), Math.sin(t * RAD)];
    J.hip = p.h;
    J.sh = add(J.hip, J.tv, L.torso);
    const ht = t + (p.hd || 0);
    J.hv = [Math.sin(ht * RAD), -Math.cos(ht * RAD)];
    J.hf = [Math.cos(ht * RAD), Math.sin(ht * RAD)];
    J.head = add(J.sh, J.hv, L.neck + L.head);
    J.neck = add(J.sh, J.hv, L.neck);
    const Ls = p.L, L2 = p.L2 || p.L, As = p.A, A2 = p.A2 || p.A;
    [J.kn, J.ank] = chain(J.hip, Ls, L.th, L.sh, -1);
    [J.kn2, J.ank2] = chain(J.hip, L2, L.th, L.sh, -1);
    [J.el, J.wr] = chain(J.sh, As, L.ua, L.fa, 1);
    [J.el2, J.wr2] = chain(J.sh, A2, L.ua, L.fa, 1);
    [J.heel, J.toe] = footOf(Ls, J.kn, J.ank);
    [J.heel2, J.toe2] = footOf(L2, J.kn2, J.ank2);
    return J;
  }

  // ---------------------------------------------------------------- lift to 3D
  function lift(J, p) {
    const K = { J };
    const sides = [[1, '', p.L, p.A], [-1, '2', p.L2 || p.L, p.A2 || p.A]];
    for (const [s, k, Ls, As] of sides) {
      const fz = Ls.fz != null ? Ls.fz : 9.5, ko = Ls.ko || 0;
      const hz = As.hz != null ? As.hz : 18.5, ab = (As.ab || 0) * RAD * s;
      const sh = [J.sh[0] - J.tv[0] * 3, J.sh[1] - J.tv[1] * 3, s * SHW];
      K['hip' + k] = [J.hip[0], J.hip[1], s * HIPW];
      K['kn' + k] = [J['kn' + k][0], J['kn' + k][1], s * ((HIPW + fz) / 2 + ko)];
      K['ank' + k] = [J['ank' + k][0], J['ank' + k][1], s * fz];
      K['heel' + k] = [J['heel' + k][0], J['heel' + k][1], s * fz];
      K['toe' + k] = [J['toe' + k][0], J['toe' + k][1], s * (fz + 1.5)];
      K['sh' + k] = sh;
      let el = [J['el' + k][0], J['el' + k][1], s * ((SHW + hz) / 2 + 2)];
      let wr = [J['wr' + k][0], J['wr' + k][1], s * hz];
      if (ab) {
        const rot = (q) => {
          const dy = q[1] - sh[1], dz = q[2] - sh[2];
          return [q[0], sh[1] + dy * Math.cos(ab) - dz * Math.sin(ab), sh[2] + dy * Math.sin(ab) + dz * Math.cos(ab)];
        };
        el = rot(el); wr = rot(wr);
      }
      K['el' + k] = el; K['wr' + k] = wr;
    }
    K.head = [J.head[0], J.head[1], 0];
    K.neck = [J.neck[0], J.neck[1], 0];
    return K;
  }

  // ---------------------------------------------------------------- camera
  function camera(yaw, pitch, px, py) {
    const cy = Math.cos(yaw * RAD), sy = Math.sin(yaw * RAD), cp = Math.cos(pitch * RAD), sp = Math.sin(pitch * RAD);
    return {
      p(q) {
        const rx = q[0] - px, ry = q[1] - py, rz = q[2] || 0;
        const X = rx * cy - rz * sy, D = rx * sy + rz * cy;
        return [px + X, py + ry * cp + D * sp, D * cp - ry * sp];
      },
      c: [sy * cp, -sp, cy * cp],
    };
  }
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const plus = (a, v, s = 1) => [a[0] + v[0] * s, a[1] + v[1] * s, a[2] + v[2] * s];

  // ---------------------------------------------------------------- colours
  const COL = {
    body: [214, 221, 232], shoe: [70, 79, 98], m1: [255, 77, 77], m2: [255, 160, 64], eye: [20, 24, 32],
    metal: [176, 186, 202], plate: [36, 41, 52], rim: [138, 149, 168], pad: [66, 75, 94], frame: [44, 51, 65],
    cable: [143, 211, 255],
  };
  const OUT = '#0b0e13';
  function rgb(c, f) { return `rgb(${Math.min(255, c[0] * f) | 0},${Math.min(255, c[1] * f) | 0},${Math.min(255, c[2] * f) | 0})`; }

  // ---------------------------------------------------------------- 2D shape helpers
  function capPath(a, b, r1, r2) {
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
    if (len < 0.6) {
      const r = Math.max(r1, r2);
      return `M${f1(a[0] - r)},${f1(a[1])}a${r},${r} 0 1 0 ${f1(2 * r)},0a${r},${r} 0 1 0 ${f1(-2 * r)},0Z`;
    }
    const nx = -dy / len, ny = dx / len;
    const A1 = [a[0] + nx * r1, a[1] + ny * r1], B1 = [b[0] + nx * r2, b[1] + ny * r2];
    const B2 = [b[0] - nx * r2, b[1] - ny * r2], A2 = [a[0] - nx * r1, a[1] - ny * r1];
    return `M${f1(A1[0])},${f1(A1[1])}L${f1(B1[0])},${f1(B1[1])}A${r2},${r2} 0 0 0 ${f1(B2[0])},${f1(B2[1])}L${f1(A2[0])},${f1(A2[1])}A${r1},${r1} 0 0 0 ${f1(A1[0])},${f1(A1[1])}Z`;
  }
  const polyS = (pts) => pts.map((q) => `${f1(q[0])},${f1(q[1])}`).join(' ');
  function hull(pts) {
    const P = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }

  // ---------------------------------------------------------------- scene builder
  function Scene(cam) {
    this.cam = cam; this.parts = [];
  }
  Scene.prototype.shade = function (d) { return 0.8 + 0.2 * Math.max(-1, Math.min(1, d / 40)); };
  Scene.prototype.capsule = function (a3, b3, r1, r2, col, opt = {}) {
    const a = this.cam.p(a3), b = this.cam.p(b3);
    const d = (a[2] + b[2]) / 2 + (opt.bias || 0);
    const fill = rgb(col, (opt.f || 1) * this.shade(d));
    const sw = opt.sw != null ? opt.sw : 1.3;
    const s = `<path d="${capPath(a, b, r1, r2)}" fill="${fill}" stroke="${opt.stroke || OUT}" stroke-width="${sw}"/>` + (opt.extra || '');
    if (opt.ret) return { d, s };
    this.parts.push({ d, s });
  };
  Scene.prototype.sphere = function (c3, r, col, opt = {}) {
    const c = this.cam.p(c3);
    const d = c[2] + (opt.bias || 0);
    const s = `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${r}" fill="${rgb(col, (opt.f || 1) * this.shade(d))}" stroke="${opt.stroke || OUT}" stroke-width="${opt.sw != null ? opt.sw : 1.3}"/>`;
    if (opt.ret) return { d, s };
    this.parts.push({ d, s });
  };
  Scene.prototype.line = function (a3, b3, color, w, opt = {}) {
    const a = this.cam.p(a3), b = this.cam.p(b3);
    this.parts.push({ d: (a[2] + b[2]) / 2 + (opt.bias || 0), s: `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"${opt.dash ? ' stroke-dasharray="4 3"' : ''}/>` });
  };
  // Cylinder (plates, dumbbell heads, rollers, pulleys)
  Scene.prototype.cyl = function (c3, axis, r, half, colSide, colCap, opt = {}) {
    const u = norm(axis);
    const tmp = Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    const e1 = norm([u[1] * tmp[2] - u[2] * tmp[1], u[2] * tmp[0] - u[0] * tmp[2], u[0] * tmp[1] - u[1] * tmp[0]]);
    const e2 = [u[1] * e1[2] - u[2] * e1[1], u[2] * e1[0] - u[0] * e1[2], u[0] * e1[1] - u[1] * e1[0]];
    const N = 20, A = [], B = [];
    const ca = plus(c3, u, half), cb = plus(c3, u, -half);
    for (let i = 0; i < N; i++) {
      const t = (i / N) * Math.PI * 2, v = plus(plus([0, 0, 0], e1, Math.cos(t) * r), e2, Math.sin(t) * r);
      A.push(this.cam.p(plus(ca, v))); B.push(this.cam.p(plus(cb, v)));
    }
    const front = dot(u, this.cam.c) >= 0 ? A : B;
    const centre = this.cam.p(c3);
    const capC = this.cam.p(dot(u, this.cam.c) >= 0 ? ca : cb);
    let s = `<polygon points="${polyS(hull(A.concat(B)))}" fill="${rgb(colSide, 0.75)}" stroke="${OUT}" stroke-width="1.1"/>`;
    s += `<polygon points="${polyS(front)}" fill="${rgb(colCap, 1)}" stroke="${opt.rim || rgb(COL.rim, 1)}" stroke-width="${opt.rimW || 1.6}"/>`;
    if (opt.hub) {
      const hb = front.map((q) => [capC[0] + (q[0] - capC[0]) * 0.22, capC[1] + (q[1] - capC[1]) * 0.22]);
      s += `<polygon points="${polyS(hb)}" fill="${rgb(COL.rim, 1)}"/>`;
    }
    this.parts.push({ d: centre[2] + (opt.bias || 0), s });
  };
  // Oriented box: 2D segment a->b (side plane) with thickness w, extruded over z0..z1
  Scene.prototype.slab = function (a, b, w, z0, z1, col, opt = {}) {
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len * w / 2, ny = dx / len * w / 2;
    const q2 = [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]];
    const C = [];
    for (const z of [z0, z1]) for (const q of q2) C.push([q[0], q[1], z]);
    const faces = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
    const light = norm([0.35, -1, 0.55]);
    const ctr = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (z0 + z1) / 2];
    const fs = faces.map((f) => {
      const pts3 = f.map((i) => C[i]);
      const fc = pts3.reduce((s, q) => plus(s, q, 0.25), [0, 0, 0]);
      const n = norm(sub(fc, ctr));
      const pr = pts3.map((q) => this.cam.p(q));
      return { n, pr, d: pr.reduce((s, q) => s + q[2], 0) / 4 };
    }).filter((f) => dot(f.n, this.cam.c) > -0.02).sort((x, y) => x.d - y.d);
    let s = '';
    for (const f of fs) s += `<polygon points="${polyS(f.pr)}" fill="${rgb(col, 0.62 + 0.5 * Math.max(0, dot(f.n, light)))}" stroke="${OUT}" stroke-width="1" stroke-linejoin="round"/>`;
    this.parts.push({ d: this.cam.p(ctr)[2] + (opt.bias || 0), s });
  };
  Scene.prototype.svg = function () { return this.parts.sort((a, b) => a.d - b.d).map((p) => p.s).join(''); };

  // ---------------------------------------------------------------- body
  const SEGM = {
    thigh: [['quads', 'front'], ['hamstrings', 'back'], ['adductors', 'in']],
    shin: [['calves', 'back']],
    ua: [['biceps', 'front'], ['triceps', 'back']],
  };
  function hlCol(hl, m) { return !hl ? null : hl.p1.has(m) ? COL.m1 : hl.p2.has(m) ? COL.m2 : null; }

  function drawBody(sc, K, hl) {
    const J = K.J, cam = sc.cam;
    // limb with optional muscle overlays
    const limb = (a, b, r1, r2, kind, s) => {
      const d2 = [b[0] - a[0], b[1] - a[1]];
      const l2 = Math.hypot(d2[0], d2[1]) || 1;
      const front = [d2[1] / l2, -d2[0] / l2, 0];
      const N = { front, back: [-front[0], -front[1], 0], in: [0, 0, -s], out: [0, 0, s] };
      const whole = kind === 'fa' ? hlCol(hl, 'forearms') : null;
      const base = sc.capsule(a, b, r1, r2, whole || COL.body, { ret: true });
      let extra = '';
      for (const [m, side] of SEGM[kind] || []) {
        const c = hlCol(hl, m); if (!c) continue;
        const n = N[side];
        if (dot(n, cam.c) < -0.3) continue;
        const o1 = r1 * 0.38, o2 = r2 * 0.38;
        const A = cam.p([a[0] + n[0] * o1, a[1] + n[1] * o1, a[2] + n[2] * o1]);
        const B = cam.p([b[0] + n[0] * o2, b[1] + n[1] * o2, b[2] + n[2] * o2]);
        // shrink the overlay toward the middle of the segment so it reads as a muscle belly
        const A2 = [A[0] + (B[0] - A[0]) * 0.12, A[1] + (B[1] - A[1]) * 0.12], B2 = [B[0] + (A[0] - B[0]) * 0.16, B[1] + (A[1] - B[1]) * 0.16];
        extra += `<path d="${capPath(A2, B2, r1 * 0.66, r2 * 0.66)}" fill="${rgb(c, sc.shade(base.d))}" stroke="${OUT}" stroke-width=".7" stroke-opacity=".5"/>`;
      }
      sc.parts.push({ d: base.d, s: base.s + extra });
    };

    for (const [s, k] of [[-1, '2'], [1, '']]) {
      limb(K['hip' + k], K['kn' + k], 7.6, 5.4, 'thigh', s);
      limb(K['kn' + k], K['ank' + k], 5.4, 3.7, 'shin', s);
      sc.capsule(K['heel' + k], K['toe' + k], 3.6, 3, COL.shoe, { bias: 0.5 });
      limb(K['sh' + k], K['el' + k], 5.2, 4.2, 'ua', s);
      limb(K['el' + k], K['wr' + k], 4.3, 3.3, 'fa', s);
      sc.sphere(K['wr' + k], 3.9, COL.body, { bias: 0.3 });
      // deltoid cap
      const sh = K['sh' + k];
      const dc = [['front_delts', [J.fwd[0], J.fwd[1], 0]], ['side_delts', [0, 0, s]], ['rear_delts', [-J.fwd[0], -J.fwd[1], 0]]];
      const base = sc.sphere(sh, 6.6, COL.body, { ret: true, bias: 0.6 });
      let extra = '';
      for (const [m, n] of dc) {
        const c = hlCol(hl, m); if (!c || dot(n, cam.c) < -0.2) continue;
        const p = cam.p(plus(sh, n, 2.6));
        extra += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="4.6" fill="${rgb(c, sc.shade(base.d))}" stroke="${OUT}" stroke-width=".7" stroke-opacity=".5"/>`;
      }
      sc.parts.push({ d: base.d, s: base.s + extra });
    }

    // ---- torso group (base volumes + muscle panels), sorted internally
    const T = (h, f, z) => [J.hip[0] + J.tv[0] * h + J.fwd[0] * f, J.hip[1] + J.tv[1] * h + J.fwd[1] * f, z];
    const fw = [J.fwd[0], J.fwd[1], 0], tv3 = [J.tv[0], J.tv[1], 0];
    const tsc = new Scene(cam);
    tsc.capsule(T(0, 0, -8), T(0, 0, 8), 10.5, 10.5, COL.body);
    for (const s of [-1, 1]) tsc.capsule(T(8, 0, s * 7.5), T(40, 0, s * 9.5), 9.5, 10, COL.body);
    tsc.capsule(T(40, 0, -12), T(40, 0, 12), 10, 10, COL.body);
    tsc.capsule(T(49, -1, -13), T(49, -1, 13), 7, 7, COL.body);
    const base = tsc.svg();
    const panels = [];
    const panel = (m, a, b, r, n, subtle) => {
      const c = hlCol(hl, m);
      if (!c && !subtle) return;
      const nn = norm(n);
      if (dot(nn, cam.c) < -0.25) return;
      const r1 = tsc.capsule(a, b, r, r, c || COL.body, { ret: true, f: c ? 1 : 0.93, sw: c ? 0.9 : 0.6, stroke: c ? OUT : 'rgba(11,14,19,.45)' });
      panels.push(r1);
    };
    for (const s of [-1, 1]) {
      panel('glutes', T(-0.5, -4.2, s * 5.2), T(-5, -4.2, s * 5.2), 7.6, plus(plus([0, 0, 0], fw, -0.85), [0, 0, s], 0.45), true);
      panel('lats', T(22, -4.5, s * 9.5), T(42, -4.5, s * 12.5), 6.5, plus(plus([0, 0, 0], fw, -0.45), [0, 0, s], 0.9));
      panel('obliques', T(13, 2.5, s * 10.5), T(30, 2.5, s * 11.5), 4.8, plus(plus([0, 0, 0], fw, 0.45), [0, 0, s], 0.9));
      panel('chest', T(41, 5, s * 3.5), T(41, 5, s * 11), 6.6, plus(plus([0, 0, 0], fw, 0.9), [0, 0, s], 0.25), true);
      panel('traps', T(54, -3, s * 1), T(49, -3.5, s * 12), 5, plus(plus(plus([0, 0, 0], fw, -0.6), tv3, 0.6), [0, 0, s], 0.2));
    }
    panel('abs', T(13, 5.2, 0), T(33, 5.2, 0), 6.6, fw, true);
    panel('traps', T(35, -6.5, 0), T(46, -6.5, 0), 6.5, plus([0, 0, 0], fw, -1));
    panel('lower_back', T(6, -6.5, 0), T(24, -6.5, 0), 6.2, plus([0, 0, 0], fw, -1));
    const tg = cam.p(T(26, 0, 0));
    sc.parts.push({ d: tg[2], s: base + panels.sort((a, b) => a.d - b.d).map((p) => p.s).join('') });

    // ---- neck + head + face
    const nk = [J.sh[0] + J.hv[0] * 1, J.sh[1] + J.hv[1] * 1, 0];
    sc.capsule(nk, K.neck, 4.8, 4.6, COL.body, { bias: 0.2 });
    const hc = cam.p(K.head);
    let hs = `<circle cx="${f1(hc[0])}" cy="${f1(hc[1])}" r="${L.head}" fill="${rgb(COL.body, sc.shade(hc[2]) * 1.02)}" stroke="${OUT}" stroke-width="1.3"/>`;
    const hf = [J.hf[0], J.hf[1], 0];
    if (dot(hf, cam.c) > -0.15) {
      for (const s of [-1, 1]) {
        const e3 = [K.head[0] + J.hf[0] * 8.4 + J.hv[0] * 1.6, K.head[1] + J.hf[1] * 8.4 + J.hv[1] * 1.6, s * 3.6];
        const e = cam.p(e3);
        const back = dot(norm(sub(e3, K.head)), cam.c);
        if (back > 0.05) hs += `<circle cx="${f1(e[0])}" cy="${f1(e[1])}" r="1.35" fill="${rgb(COL.eye, 1)}"/>`;
      }
    }
    sc.parts.push({ d: hc[2] + 0.4, s: hs });
  }

  // ---------------------------------------------------------------- equipment
  function pt(K, at, o) {
    let p;
    if (at === 'wr') p = [(K.wr[0] + K.wr2[0]) / 2, (K.wr[1] + K.wr2[1]) / 2, 0];
    else if (typeof at === 'string') { const j = K.J[at]; p = [j[0], j[1], 0]; }
    else p = [at[0], at[1], at[2] || 0];
    if (o) p = [p[0] + o[0], p[1] + o[1], p[2] + (o[2] || 0)];
    return p;
  }
  function barAlongZ(sc, c, z0, z1, r, col) {
    const n = Math.max(2, Math.round((z1 - z0) / 14));
    for (let i = 0; i < n; i++) {
      const a = z0 + ((z1 - z0) * i) / n, b = z0 + ((z1 - z0) * (i + 1)) / n;
      sc.capsule([c[0], c[1], a], [c[0], c[1], b], r, r, col, { sw: 0.9 });
    }
  }
  function dumbbell(sc, c, axis, big) {
    const u = norm(axis), hr = big ? 7 : 6;
    sc.capsule(plus(c, u, -6), plus(c, u, 6), 1.9, 1.9, COL.metal, { sw: 0.8, bias: -0.5 });
    for (const s of [-1, 1]) sc.cyl(plus(c, u, s * 8.5), u, hr, 2.8, COL.plate, [52, 58, 72], { rimW: 1.2 });
  }
  function drawProp(sc, pr, K) {
    const J = K.J;
    switch (pr.t) {
      case 'bb': {
        const c = pt(K, pr.at || 'wr', pr.o);
        barAlongZ(sc, c, -38, 38, 1.7, COL.metal);
        for (const s of [-1, 1]) {
          barAlongZ(sc, c, s > 0 ? 38 : -66, s > 0 ? 66 : -38, 2.6, COL.metal);
          sc.cyl([c[0], c[1], s * 44], [0, 0, 1], 18, 3, COL.plate, [40, 46, 58], { hub: true });
          sc.cyl([c[0], c[1], s * 50.5], [0, 0, 1], 14, 2.6, COL.plate, [48, 54, 68], { hub: true });
          sc.cyl([c[0], c[1], s * 39.5], [0, 0, 1], 3.6, 1.5, COL.metal, COL.metal, { rimW: 0.8 });
        }
        break;
      }
      case 'db': {
        for (const k of pr.one ? [''] : ['', '2']) {
          const w = K['wr' + k];
          let axis = [0, 0, 1];
          if (pr.ax === 'n') { const f = [J['wr' + k][0] - J['el' + k][0], J['wr' + k][1] - J['el' + k][1]]; axis = [f[1], -f[0], 0]; }
          if (pr.ax === 'y') axis = [0, 1, 0];
          dumbbell(sc, w, axis);
        }
        break;
      }
      case 'goblet': dumbbell(sc, pt(K, 'wr', pr.o), [0, 1, 0], true); break;
      case 'slab': sc.slab(pr.a, pr.b, pr.w || 6, (pr.z || [-13, 13])[0], (pr.z || [-13, 13])[1], COL[pr.c || 'frame'], { bias: pr.bias }); break;
      case 'roll': { const c = pt(K, pr.at, pr.o); sc.cyl(c, [0, 0, 1], pr.r || 5.5, pr.half || 13, COL.pad, [86, 96, 118], { rimW: 1, bias: pr.bias }); break; }
      case 'barz': { const c = pt(K, pr.at, pr.o); barAlongZ(sc, c, pr.z[0], pr.z[1], pr.r || 2.2, COL[pr.c || 'metal']); break; }
      case 'cable': {
        const from = pr.from;
        sc.cyl(from, [0, 0, 1], 4.2, 2, COL.frame, [90, 100, 120], { rimW: 1 });
        const h = pt(K, 'wr');
        sc.line(from, h, 'rgb(143,211,255)', 1.6, { bias: -0.2 });
        if (pr.handle === 'rope') { sc.line(h, K.wr, 'rgb(230,200,140)', 2.4, { bias: 0.1 }); sc.line(h, K.wr2, 'rgb(230,200,140)', 2.4, { bias: 0.1 }); }
        else sc.capsule(K.wr2, K.wr, 1.8, 1.8, COL.metal, { sw: 0.8, bias: -0.1 });
        break;
      }
      case 'sled': {
        const c = pt(K, pr.at, pr.o), a = (pr.a || 45) * RAD, len = pr.len || 42;
        const v = [Math.cos(a) * len / 2, Math.sin(a) * len / 2];
        sc.slab([c[0] - v[0], c[1] - v[1]], [c[0] + v[0], c[1] + v[1]], 5, -24, 24, COL.frame);
        break;
      }
      default: break;
    }
  }

  // ---------------------------------------------------------------- interpolation
  function lerp(a, b, t) {
    if (typeof a === 'number') return typeof b === 'number' ? a + (b - a) * t : a;
    if (Array.isArray(a)) return a.map((v, i) => lerp(v, b ? b[i] : v, t));
    if (a && typeof a === 'object') {
      const o = {};
      for (const k in a) o[k] = lerp(a[k], b && k in b ? b[k] : a[k], t);
      if (b && typeof b === 'object') for (const k in b) if (!(k in o)) o[k] = b[k];
      return o;
    }
    return a;
  }
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * u);
  function poseAt(anim, time) {
    const kf = anim.kf;
    if (kf.length === 1) return kf[0];
    const seq = [];
    for (let i = 0; i < kf.length; i++) seq.push(i);
    if (anim.loop) seq.push(0);
    else for (let i = kf.length - 2; i >= 0; i--) seq.push(i);
    const segs = seq.length - 1;
    const d = anim.d || 1.1, h = anim.hold != null ? anim.hold : 0.35;
    const durs = [];
    for (let s = 0; s < segs; s++) durs.push(Array.isArray(d) ? d[s % d.length] : d);
    const total = durs.reduce((a, b) => a + b + h, 0);
    let tt = time % total;
    for (let s = 0; s < segs; s++) {
      if (tt < h) return kf[seq[s]];
      tt -= h;
      if (tt < durs[s]) return lerp(kf[seq[s]], kf[seq[s + 1]], ease(tt / durs[s]));
      tt -= durs[s];
    }
    return kf[seq[segs]];
  }

  // ---------------------------------------------------------------- render
  function pivotOf(anim) {
    if (anim._pv) return anim._pv;
    const J = solve2D(anim.kf[0]);
    const xs = [J.hip, J.sh, J.head, J.kn, J.ank, J.wr, J.toe, J.heel].map((p) => p[0]);
    anim._pv = [(Math.min(...xs) + Math.max(...xs)) / 2, G];
    return anim._pv;
  }
  function render(anim, pose, hl, cam) {
    const pv = pivotOf(anim);
    const yaw = cam ? cam.yaw : 0, pitch = cam ? cam.pitch : 10;
    const C = camera(yaw, pitch, pv[0], pv[1]);
    const J = solve2D(pose);
    const K = lift(J, pose);
    const sc = new Scene(C);
    // floor platform + shadow (always underneath)
    const fx0 = pv[0] - 112, fx1 = pv[0] + 112, z0 = -64, z1 = 64;
    const fl = [[fx0, G + 3, z0], [fx1, G + 3, z0], [fx1, G + 3, z1], [fx0, G + 3, z1]].map((q) => C.p(q));
    let under = `<polygon points="${polyS(fl)}" class="fl"/>`;
    for (const z of [-32, 0, 32]) { const a = C.p([fx0, G + 3, z]), b = C.p([fx1, G + 3, z]); under += `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" class="flg"/>`; }
    for (const x of [fx0 + 56, pv[0], fx1 - 56]) { const a = C.p([x, G + 3, z0]), b = C.p([x, G + 3, z1]); under += `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" class="flg"/>`; }
    const sh = C.p([(J.hip[0] + J.ank[0]) / 2, G + 3, 0]);
    under += `<ellipse cx="${f1(sh[0])}" cy="${f1(sh[1])}" rx="40" ry="${f1(4 + 10 * Math.sin(pitch * RAD) * 2.2)}" class="shadow"/>`;
    for (const pr of anim.props || []) drawProp(sc, pr, K);
    drawBody(sc, K, hl);
    return under + sc.svg();
  }

  // ---------------------------------------------------------------- controller
  const live = new Set(), all = new Set();
  let rafOn = false;
  function tick(now) {
    for (const c of live) c._frame(now);
    if (live.size) requestAnimationFrame(tick); else rafOn = false;
  }
  function ensureLoop() { if (!rafOn && live.size) { rafOn = true; requestAnimationFrame(tick); } }
  const io = typeof IntersectionObserver !== 'undefined'
    ? new IntersectionObserver((ents) => { for (const e of ents) { const c = e.target.__fig; if (c) { c.visible = e.isIntersecting; c._sync(); } } }, { rootMargin: '60px' })
    : null;
  const wrapYaw = (y) => ((((y + 180) % 360) + 360) % 360) - 180;

  function mount(el, ex, opts = {}) {
    const anim = ex.anim;
    const vb = anim.vb || [0, 0, 240, 200];
    const vbx = [vb[0] - 6, vb[1] - 4, vb[2] + 12, vb[3] + 18];
    el.innerHTML = `<svg class="fig" viewBox="${vbx.join(' ')}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${ex.name} animation"></svg>`;
    const svg = el.firstChild;
    const hl = opts.highlight === false ? null : { p1: new Set(ex.primary), p2: new Set(ex.secondary || []) };
    const cam0 = anim.cam || {};
    const c = {
      speed: opts.speed || 1, playing: opts.autoplay !== false, visible: !io,
      acc: 0, last: null, fps: opts.thumb ? 30 : 60, lastDraw: 0,
      yaw: opts.yaw != null ? opts.yaw : (cam0.yaw != null ? cam0.yaw : 28), pitch: cam0.pitch != null ? cam0.pitch : 12,
      target: null, orbit: false, dirty: true, onview: null,
      draw() { svg.innerHTML = render(anim, poseAt(anim, c.acc), hl, { yaw: c.yaw, pitch: c.pitch }); c.dirty = false; },
      _frame(now) {
        const dt = c.last == null ? 0 : Math.min(0.1, (now - c.last) / 1000);
        c.last = now;
        if (c.playing) c.acc += dt * c.speed;
        if (c.orbit) { c.yaw = wrapYaw(c.yaw + dt * 40); c.dirty = true; }
        else if (c.target != null) {
          const diff = wrapYaw(c.target - c.yaw);
          if (Math.abs(diff) < 0.3) { c.yaw = c.target; c.target = null; } else c.yaw += diff * Math.min(1, dt * 7);
          c.dirty = true;
        }
        if (!c.playing && !c.dirty) return;
        if (now - c.lastDraw < 1000 / c.fps - 2) return;
        c.lastDraw = now;
        c.draw();
      },
      _sync() {
        if (c.visible && el.isConnected && (c.playing || c.orbit || c.target != null || c.dirty)) { c.last = null; live.add(c); ensureLoop(); }
        else live.delete(c);
      },
      play() { c.playing = true; c._sync(); },
      pause() { c.playing = false; c._sync(); },
      toggle() { c.playing ? c.pause() : c.play(); return c.playing; },
      setSpeed(s) { c.speed = s; },
      setView(y) { c.orbit = false; c.target = y; c._sync(); },
      setOrbit(on) { c.orbit = on; c.target = null; c.dirty = true; c._sync(); },
      destroy() { live.delete(c); all.delete(c); if (io) io.unobserve(el); el.__fig = null; },
    };
    c.draw();
    el.__fig = c;
    all.add(c);
    if (io) io.observe(el);
    if (opts.interactive) {
      let sx = null, sy = null, y0 = 0, p0 = 0;
      el.style.touchAction = 'pan-y';
      el.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; y0 = c.yaw; p0 = c.pitch; c.orbit = false; c.target = null; el.setPointerCapture(e.pointerId); });
      el.addEventListener('pointermove', (e) => {
        if (sx == null) return;
        c.yaw = wrapYaw(y0 + (e.clientX - sx) * 0.7);
        if (e.pointerType === 'mouse') c.pitch = Math.max(0, Math.min(40, p0 + (e.clientY - sy) * 0.25));
        c.dirty = true; c._sync(); if (c.onview) c.onview(null);
      });
      const end = () => { sx = null; };
      el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    }
    c._sync();
    return c;
  }

  window.FIG = {
    mount, render, poseAt, solve2D, G, L,
    VIEWS: [['Side', 0], ['¾ Front', 42], ['Front', 90], ['¾ Back', -42], ['Back', -90]],
    cleanup() { for (const c of [...all]) c.destroy(); },
  };
})();
