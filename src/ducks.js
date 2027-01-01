  /* ---------- The ducks of the alternative Spring, in 3D ----------
     A mother and three little ones on their way up the river and down again (DUCK_WAY in photo-scenes.js). Being solid, they show their front, their sides and their back as they
     turn. In calm mode and in Low devices mode the pictures of them stay instead. One unit is half the length of their body; y = 0 is the water. */
  var Ducks = (function () {
    var T = Toon, D = T.D, SIN = Math.sin, COS = Math.cos, PI = Math.PI, TILT = 19 * D, GROUND = SIN(TILT), BODY = 0, NECK = 1, HEAD = 2, WINGL = 3, WINGR = 4, TAIL = 5, EYES = 6, FOOTL = 7, FOOTR = 8;
    // The part of the picture they swim in, [x, y, wide, tall] in pixels of the wide one.
    var BOX = [1180, 1060, 960, 400], shapes = null;
    function duck(c, small) {
      var S = new T.Shape(0.72), skin = T.fade(c.low, c.high, -0.1, small ? 1.5 : 1.5), beak = T.fade(c.beakLow, c.beak, small ? 1.02 : 1.66, small ? 1.2 : 1.86), dark = [0.13, 0.11, 0.14], up = small ? 1.1 : 1.72, hx = small ? 0.62 : 0.98;
      // Body, neck and head are one skin that bends.
      S.ball(40, 44, T.melt(small ? [0.25, 0.6, 0] : [0.5, 0.72, 0], small ? [[-0.05, 0.34, 0, 0.82, 0.5, 0.56], [0.42, 0.55, 0, 0.42, 0.45, 0.42], [-0.78, 0.6, 0, 0.3, 0.2, 0.24], [hx, up, 0, 0.47, 0.45, 0.45]] :
        [[-0.1, 0.4, 0, 1.12, 0.6, 0.7], [0.62, 0.6, 0, 0.55, 0.55, 0.56], [-1.08, 0.78, 0, 0.42, 0.24, 0.3], [0.86, 1.2, 0, 0.32, 0.5, 0.31], [hx, up, 0, 0.44, 0.41, 0.4]], 0.07), skin,
        function (p) { var s = small ? (p[1] - 0.72) * 2.6 : (p[1] - 0.85) * 1.5; return p[0] < (small ? 0 : 0.15) || s < 0 ? [BODY, NECK, 0] : s < 0.5 ? [BODY, NECK, T.soft(s / 0.5)] : [NECK, HEAD, T.soft((s - 0.5) / 0.5)]; });
      // Beak, eyes with their light, wings, tail.
      var b = small ? 0.72 : 1;
      S.ball(12, 16, T.egg([hx + 0.52 * b, up - 0.08, 0], [0.3 * b, 0.1 * b, 0.2 * b], T.rz(-4 * D), 0.25), beak, HEAD); S.ball(10, 14, T.egg([hx + 0.47 * b, up - 0.19 * b, 0], [0.22 * b, 0.07 * b, 0.16 * b], T.rz(3 * D), 0.2), T.hex(c.beakLow), HEAD);
      [1, -1].forEach(function (s) {
        var m = T.ry(-s * 52 * D), r = small ? [0.04, 0.115, 0.1] : [0.045, 0.1, 0.085], e = [hx + (small ? 0.27 : 0.25), up + 0.09, s * (small ? 0.335 : 0.3)]; S.ball(10, 12, T.egg(e, r, m), dark, EYES, 0); S.ball(6, 8, T.egg([e[0] + 0.035, e[1] + 0.04, e[2] + s * 0.022], [0.016, 0.034, 0.03], m), [1, 1, 1], EYES, 0);
        var w = s > 0 ? WINGL : WINGR;
        if (small) S.ball(12, 16, T.egg([-0.12, 0.5, s * 0.475], [0.42, 0.24, 0.1], T.rz(-12 * D), -0.2), T.fade(c.wingLow, c.wing, 0.25, 0.75), w, 0.7);
        else { S.ball(14, 18, T.egg([-0.22, 0.66, s * 0.58], [0.78, 0.36, 0.13], T.rz(-10 * D), -0.15), T.fade(c.wingLow, c.wing, 0.3, 1.05), w, 0.7); [[-0.72, 0.62, 0.4, 0.14], [-0.66, 0.78, 0.42, 0.14]].forEach(function (q) { S.ball(10, 12, T.egg([q[0], q[1], s * 0.545], [q[2], q[3], 0.08], T.rz(-16 * D), 0.5), T.fade(c.wingLow, c.wing, 0.3, 1.1), w, 0.6); }); }
      });
      S.ball(10, 14, T.egg([small ? -0.98 : -1.42, small ? 0.74 : 0.98, 0], small ? [0.2, 0.1, 0.13] : [0.3, 0.12, 0.2], T.rz(-28 * D), 0.55), skin, TAIL);
      return S;
    }
    // Legs with webbed feet, in a shape of their own: under water they show through it, and out of the water they are whole. hip: where each of them swings.
    var HIP = { mum: [-0.16, 0.16, 0.27], chick: [-0.06, 0.16, 0.2] };
    function feet(c, small) {
      var S = new T.Shape(1), h = HIP[small ? 'chick' : 'mum'], ank = small ? -0.3 : -0.38, w = small ? 0.8 : 1, hi = T.hex(c.beak), lo = T.hex(c.beakLow);
      [1, -1].forEach(function (s) {
        var b = s > 0 ? FOOTL : FOOTR, z = s * h[2];
        S.ball(6, 8, T.stick([h[0], h[1], z], [h[0] + 0.02, ank, z], 0.085 * w, 0.062 * w), lo, b, 0.8);
        [-0.5, 0, 0.5].forEach(function (a) { S.ball(6, 8, T.egg([h[0] + 0.02 + 0.2 * w * COS(a), ank - 0.03, z + 0.2 * w * SIN(a)], [0.23 * w, 0.042 * w, 0.065 * w], T.ry(-a), 0.2), hi, b, 0.8); });
        S.ball(6, 10, T.egg([h[0] + 0.19 * w, ank - 0.03, z], [0.2 * w, 0.03 * w, 0.15 * w], T.ry(0), -0.5), hi, b, 0.8);
      });
      return S;
    }
    var WHITE = { low: '#c3d3e6', high: '#ffffff', wingLow: '#bccbe0', wing: '#f4f8fd', beak: '#ffa733', beakLow: '#ef8420', ink: '#7f97b4' }, YELLOW = { low: '#f5ae1e', high: '#ffe26a', wingLow: '#efa51c', wing: '#ffd34f', beak: '#ff9130', beakLow: '#e8741c', ink: '#b9760f' };
    function models() { return shapes || (shapes = { mum: duck(WHITE, false), chick: duck(YELLOW, true), mumfeet: feet(WHITE, false), chickfeet: feet(YELLOW, true) }); }
    // way: [seconds, [[percent, x, y], ...]]. Smoothed here, so that they turn in a bow and not at a corner.
    function course(way) {
      var P = way[1].filter(function (q, i, a) { return !i || q[0] - a[i - 1][0] > 0.6; }), n = P.length;
      return function (t) {
        var u = t / way[0]; u = (u - Math.floor(u)) * 100; var i = 0; while (i < n - 2 && P[i + 1][0] < u) i++;
        var a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n - 1, i + 2)], f = (u - b[0]) / (c[0] - b[0]), g = function (k) { return 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f); };
        return [g(1), g(2), u > P[n - 1][0]];
      };
    }
    // Who swims where: seconds behind the first, aside, shape, how fast they paddle.
    var FAMILY = [[0, 0, 'mum'], [3.5, 5, 'chick'], [6, -4, 'chick'], [8.5, 4, 'chick']];
    /* A tap on any of them: the mother rises out of the water, beats her wings and quacks; the little ones answer, one after the other, each with a hop; then all four
       put their heads under, tails in the air, come up again and shake the water off. A: seconds since the tap, i: who. What it gives: how far up, pitch, roll, the wings
       (0 folded, 1 open) and their beat, and how much the head follows. */
    var ACT = 6.1, HOPS = [0, 1.55, 1.85, 2.15], DIVE = [3.35, 3.45, 3.53, 3.61], SPLASH = [[0, 0.42, 1], [0, 1.5, 1.2], [1, 2.1, 0.8], [2, 2.4, 0.8], [3, 2.7, 0.8], [1, 2.62, 0.5], [2, 2.92, 0.5], [3, 3.22, 0.5], [0, 3.55, 1], [1, 3.62, 0.7], [2, 3.7, 0.7], [3, 3.78, 0.7], [0, 5.12, 1.1], [1, 5.2, 0.7], [2, 5.28, 0.7], [3, 5.34, 0.7]];
    function bump(t, a, b, c, d) { return T.soft((t - a) / (b - a)) * (1 - T.soft((t - c) / (d - c))); }
    function pose(A, i) {
      var o = { up: 0, pitch: 0, roll: 0, wing: 0, beat: 0, neck: 0 }; if (A < 0 || A > ACT) return o;
      if (!i) { var r = bump(A, 0.16, 0.5, 1.35, 1.72); o.up = 0.36 * r + 0.05 * r * SIN(A * 40); o.pitch = 36 * r; o.wing = r; o.beat = SIN(A * 2 * PI * 5.5); o.neck = -24 * r; }
      else {
        var h = function (at, len, high) { var u = (A - at) / len; if (u <= 0 || u >= 1) return; o.up += high * 4 * u * (1 - u); o.pitch += 26 * COS(PI * u); o.wing = Math.max(o.wing, SIN(PI * u)); o.beat = SIN(A * 2 * PI * 9 + i); };
        h(HOPS[i], 0.55, 1.05); h(HOPS[i] + 0.66, 0.42, 0.5); o.neck = 14 * bump(A, 0.3, 0.55, 1.2, 1.5);
      }
      var d = bump(A, DIVE[i], DIVE[i] + 0.34, 4.55 + i * 0.06, 4.95 + i * 0.07), sh = bump(A, 5.0 + i * 0.07, 5.1 + i * 0.07, 5.5, 5.95); o.pitch -= (i ? 84 : 76) * d; o.up -= (i ? 0.3 : 0.16) * d; o.neck -= (i ? 34 : 12) * d; o.dive = d; o.roll = 13 * sh * SIN(A * 2 * PI * 6.5 + i); o.wing = Math.max(o.wing, 0.35 * sh); if (sh > 0) o.beat = SIN(A * 2 * PI * 6.5 + i + 1); o.shake = sh;
      return o;
    }
    function start(canvas, opt) {
      var st = T.stage(canvas, models(), opt.keep); if (!st) return null; st.onlost = opt.lost;
      var go = course(opt.way), t = opt.t0 || 0, last = 0, first = true, ink = { mum: T.hex(WHITE.ink), chick: T.hex(YELLOW.ink) }, heads = FAMILY.map(function (_, i) { return { yaw: null, turn: 0, i: i }; }), A = -1, spots = [];
      function paint(t, dt) {
        var s = canvas.width / BOX[2], list = [], rings = []; st.clear();
        FAMILY.forEach(function (d, i) {
          var at = t - d[0], p = go(at), q = go(at + 0.35), o = go(at - 0.35); if (p[2] || o[2] || q[2] || q[1] > 1566 && o[1] > 1566) { heads[i].yaw = null; return; }
          var size = 0.77 + (p[1] - 1248) * 0.00146, k = (d[2] === 'mum' ? 43 : 30) * size, y = p[1] + d[1], dx = q[0] - o[0], dy = (q[1] - o[1]) / GROUND, h = heads[i], face = Math.atan2(-dy, dx), was = h.yaw;
          // The body comes round smoothly, and the head a little before it.
          if (was === null) h.yaw = face; else { while (face - h.yaw > PI) face -= 2 * PI; while (face - h.yaw < -PI) face += 2 * PI; h.yaw += (face - h.yaw) * (1 - Math.exp(-dt * 2.6)); } h.ahead = T.clamp(face - h.yaw, -0.6, 0.6);
          list.push({ i: i, kind: d[2], x: (p[0] - BOX[0]) * s, y: (y - BOX[1]) * s, k: k * s, yaw: h.yaw, ahead: h.ahead, t: at, z: y });
        });
        list.sort(function (a, b) { return a.z - b.z; }); spots = list.map(function (b) { var big = b.kind === 'mum'; return { i: b.i, x: b.x / canvas.width, y: (b.y - (big ? 0.95 : 0.7) * b.k) / canvas.height, r: (big ? 1.7 : 1.35) * b.k / canvas.width }; });
        list.forEach(function (b) {
          var big = b.kind === 'mum', w = (big ? 1.5 : 1.15) * b.k, c = Math.abs(COS(b.yaw)), wide = w * (0.72 + 0.28 * c), u = (b.t * 0.42 + b.i * 0.31) % 1;
          rings.push([b.x, b.y + 0.03 * b.k, wide * 0.95, wide * 0.3, [0.05, 0.3, 0.62, 0.3], 0]);
          rings.push([b.x, b.y + 0.02 * b.k, wide * 1.02, wide * 0.33, [0.82, 0.95, 1, 0.85], 0.07], [b.x - COS(b.yaw) * 0.25 * b.k, b.y + 0.05 * b.k + SIN(b.yaw) * 0.08 * b.k, wide * (1.05 + 0.55 * u), wide * (0.35 + 0.19 * u), [0.82, 0.95, 1, 0.6 * (1 - u)], 0.05]);
          if (A >= 0) SPLASH.forEach(function (q) { var v = (A - q[1]) / 1.1; if (q[0] === b.i && v > 0 && v < 1) rings.push([b.x, b.y + 0.04 * b.k, w * q[2] * (0.9 + 1.5 * v), w * q[2] * (0.3 + 0.5 * v), [0.88, 0.97, 1, 0.85 * (1 - v)], 0.06]); });
        });
        st.spots(rings);
        list.forEach(function (b, n) {
          var big = b.kind === 'mum', t = b.t, pad = t * (big ? 4.4 : 7), bob = 0.022 * SIN(t * 2.1 + b.i), wag = SIN(t * 9) * Math.pow(Math.max(0, SIN(t * 0.55 + b.i * 2)), 8), look = 26 * D * Math.pow(Math.max(0, SIN(t * 0.43 + b.i * 1.7)), 6) - 24 * D * Math.pow(Math.max(0, -SIN(t * 0.37 + b.i * 2.3)), 6), nod = SIN(pad) * (big ? 0.035 : 0.045), m = [], o = pose(A, b.i), far = big ? -0.75 : -0.5;
          var body = T.chain(T.ry(b.yaw), T.move(0, bob - 0.06 + o.up, 0), T.rx((1.6 * SIN(pad * 0.5) + 1.2 * SIN(t * 1.3) + o.roll) * D), T.about([o.dive ? 0.1 : far, 0.3, 0], T.rz((1.4 * SIN(t * 2.1 + b.i + 0.8) + o.pitch) * D))); m[BODY] = body;
          var np = big ? [0.72, 0.85, 0] : [0.35, 0.72, 0], hp = big ? [0.92, 1.5, 0] : [0.5, 0.9, 0];
          m[NECK] = T.mul(body, T.chain(T.move(nod, 0, 0), T.about(np, T.chain(T.ry((b.ahead * 0.6 + look * 0.4)), T.rz(-nod * 1.2 + o.neck * D))))); m[HEAD] = T.mul(m[NECK], T.chain(T.move(nod, 0, 0), T.about(hp, T.chain(T.ry(b.ahead * 0.5 + look * 0.6), T.rx(look * 0.16), T.rz(nod * 1.5)))));
          var bl = (t + b.i * 1.3) % 3.7, shut = bl < 0.15 ? Math.max(0.1, 1 - SIN(PI * bl / 0.15)) : 1, ey = big ? 1.81 : 1.19; m[EYES] = T.mul(m[HEAD], T.about([0, ey, 0], T.size(1, shut, 1)));
          m[TAIL] = T.mul(body, T.about([big ? -1.15 : -0.8, big ? 0.85 : 0.62, 0], T.ry((wag * 24 + 4 * SIN(pad * 0.5) + 26 * (o.dive || 0) * SIN(A * 24 + b.i)) * D))); [WINGL, WINGR].forEach(function (w, j) { var sd = j ? -1 : 1, W = o.wing; m[w] = T.mul(body, T.about([big ? 0.3 : 0.15, big ? 0.8 : 0.58, sd * 0.5], T.chain(T.rx(-sd * ((1.2 * SIN(t * 2.1) + 5 * Math.abs(wag)) * (1 - W) + (16 + 44 * o.beat) * W) * D), T.ry(sd * 72 * W * D), T.size(1 + 0.3 * W, 1, 1)))); });
          // They paddle one foot after the other; out of the water the legs dangle and kick, and with the tail in the air they paddle hard.
          var hip = HIP[b.kind], out = T.clamp(o.up * 2.2, 0, 1), dv = o.dive || 0; [FOOTL, FOOTR].forEach(function (w, j) { var sw = (1 - dv) * (1 - out) * 30 * SIN(pad + j * PI) + (out * (-18 + 20 * SIN(A * 15 + j * 2.4 + b.i)) + dv * (-52 + 24 * SIN(A * 17 + j * PI + b.i))); m[w] = T.mul(body, T.about([hip[0], hip[1], j ? -hip[2] : hip[2]], T.rz(sw * D))); });
          var f = { shape: b.kind, bones: m, x: b.x, y: b.y, k: b.k, tilt: TILT, near: 0.6 - n * 0.28, ink: ink[b.kind], wide: Math.max(0.8, (big ? 0.035 : 0.045) * b.k), from: 0 };
          st.figure(Object.assign({}, f, { flip: -0.5, solid: 0.16, wide: 0, near: 0.9 - n * 0.02 })); st.gl.clear(st.gl.DEPTH_BUFFER_BIT);
          st.figure(Object.assign({}, f, { shape: b.kind + 'feet', from: -99, solid: 0.5, dim: [0.2, 0.56, 0.9, 0.3], wide: 0 })); st.gl.clear(st.gl.DEPTH_BUFFER_BIT); st.figure(f); st.figure(Object.assign({}, f, { shape: b.kind + 'feet' }));
        });
        if (A >= 0) drops(list);
      }
      // Water flies up where somebody comes down, and off them as they shake.
      function drops(list) {
        var L = [], C = [0.86, 0.96, 1], add = function (x, y, r, a) { for (var j = 0; j < 6; j++) { var p = j / 6 * 2 * PI, q = (j + 1) / 6 * 2 * PI; L.push(x, y, C[0], C[1], C[2], a, x + r * COS(p), y + r * 1.25 * SIN(p), C[0], C[1], C[2], a, x + r * COS(q), y + r * 1.25 * SIN(q), C[0], C[1], C[2], a); } };
        list.forEach(function (b) {
          SPLASH.forEach(function (q, n) { if (q[0] !== b.i) return; for (var j = 0; j < 12; j++) { var h = Math.abs(SIN(j * 12.9 + n * 7.7)), h2 = Math.abs(SIN(j * 4.37 + n * 3.1)), u = (A - q[1] - 0.05 * h2) / (0.42 + 0.26 * h), sd = (j % 2 ? 1 : -1) * (0.62 + 0.38 * h2); if (u <= 0 || u >= 1) continue; add(b.x + sd * (1.05 + (0.35 + 0.8 * h) * u) * b.k * q[2], b.y - 4 * (0.22 + 0.62 * h) * b.k * q[2] * u * (1 - u), (0.03 + 0.045 * h2) * b.k, 0.95 * Math.min(1, (1 - u) * 4)); } });
          var s = pose(A, b.i).shake || 0, big = b.i ? 1 : 1.5; if (s > 0.1) for (var j = 0; j < 10; j++) { var g = (A * 2.1 + j * 0.37) % 1, w = (j % 2 ? 1 : -1) * (0.5 + 0.5 * Math.abs(SIN(j * 5.1))); add(b.x + w * (0.4 + g * 1.3) * b.k * big, b.y - (1.1 * big * b.k) * (0.9 + 0.8 * g - 1.9 * g * g), 0.05 * b.k, 0.9 * s * (1 - g)); }
        });
        if (L.length) st.paper(L);
      }
      var tick = function (now) {
        if (st.lost) return; if (!opt.alive()) { st.end(); return; }
        requestAnimationFrame(tick); if (!first && opt.still()) { last = now; return; } if (last && now - last < 10.6) return;
        var dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now; if (A >= 0) { A += dt; if (A > ACT) A = -1; } t += dt * (A < 0 ? 1 : 1 - 0.8 * bump(A, 0, 0.3, 5.3, 6)); paint(t, dt); if (first) { first = false; if (opt.ready) opt.ready(); }
      };
      if (!opt.hand) requestAnimationFrame(tick); var me = { paint: paint, play: function () { if (A >= 0) return false; A = 0; return true; }, spots: function () { return spots; }, act: function (v) { A = v; }, busy: function () { return A >= 0; } }; canvas.flock = me; return me;
    }
    return { start: start, box: BOX, models: models, hops: HOPS };
  })();
