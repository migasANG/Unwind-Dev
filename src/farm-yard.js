  /* ---------- The hens and chicks of the farm, in 3D ----------
     Modelled after Miguel's character sheet of the hen (side, front, back and 3/4), so they can turn round, look about and walk like the real thing. The
     shapes are made here out of soft blobs and drawn live on one small canvas, by the graphics card. One unit is 100 pixels of the sheet; x is ahead, y is up, z is to its left. Where a device has no 3D, in the
     calm mode and in Low devices mode, a still picture of the same yard stands there (tools/skins/yardpic.js). */
  var FarmYard = (function () {
    var SIN = Math.sin, COS = Math.cos, PI = Math.PI, clamp = function (x, a, b) { return x < a ? a : x > b ? b : x; }, mixv = function (a, b, t) { return a + (b - a) * t; }, soft = function (x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
    var hex = function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16) / 255; }); };
    // Bones: 0 body, 1 neck, 2 head, 3 and 4 the wings, 5 tail, 6 and 7 the legs, 8 and 9 the feet, 10 the eyes.
    var BODY = 0, NECK = 1, HEAD = 2, WINGL = 3, WINGR = 4, TAIL = 5, LEGL = 6, LEGR = 7, FOOTL = 8, FOOTR = 9, EYES = 10, BONES = 11;
    // Column by column, as the card wants it.
    var mul = function (a, b) { var o = new Array(16); for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
    var move = function (x, y, z) { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]; }, size = function (x, y, z) { return [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]; };
    var rx = function (a) { var s = SIN(a), c = COS(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; }, ry = function (a) { var s = SIN(a), c = COS(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; }, rz = function (a) { var s = SIN(a), c = COS(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; };
    var chain = function () { var m = arguments[0]; for (var i = 1; i < arguments.length; i++) m = mul(m, arguments[i]); return m; }, about = function (p, m) { return chain(move(p[0], p[1], p[2]), m, move(-p[0], -p[1], -p[2])); };
    var D = PI / 180;

    /* A model is a list of points: place 3, normal 3, colour 3, bone, second bone, how much of the second, how thick its outline is. */
    function Shape() { this.v = []; this.i = []; }
    // A ball of so many rings, pushed into any shape: f(direction) gives [place, normal], paint(place, normal) the colour.
    Shape.prototype.ball = function (rings, sides, f, paint, bone, line) {
      var base = this.v.length / 13, r, s; rings = Math.max(4, Math.round(rings * 0.7)); sides = Math.max(6, Math.round(sides * 0.7));   // small on the screen: this many are enough
      for (r = 0; r <= rings; r++) for (s = 0; s <= sides; s++) {
        var a = PI * r / rings, b = 2 * PI * s / sides, d = [SIN(a) * COS(b), COS(a), SIN(a) * SIN(b)], q = f(d), c = paint(q[0], q[1]), w = bone(q[0]);
        this.v.push(q[0][0], q[0][1], q[0][2], q[1][0], q[1][1], q[1][2], c[0], c[1], c[2], w[0], w[1], w[2], line === undefined ? 1 : line);
      }
      for (r = 0; r < rings; r++) for (s = 0; s < sides; s++) { var p = base + r * (sides + 1) + s, n = p + sides + 1; this.i.push(p, p + 1, n, p + 1, n + 1, n); }
      return this;
    };
    var norm = function (a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    // An egg: middle, half sizes, turned by a matrix, thinner towards its near end (taper).
    var egg = function (c, r, m, taper) {
      var put = function (d) { var t = taper ? 1 - taper * (1 - d[0]) * 0.5 : 1, x = d[0] * r[0], y = d[1] * r[1] * t, z = d[2] * r[2] * t; return m ? [c[0] + m[0] * x + m[4] * y + m[8] * z, c[1] + m[1] * x + m[5] * y + m[9] * z, c[2] + m[2] * x + m[6] * y + m[10] * z] : [c[0] + x, c[1] + y, c[2] + z]; };
      return function (d) { var x = d[0] / r[0], y = d[1] / r[1], z = d[2] / r[2]; return [put(d), norm(m ? [m[0] * x + m[4] * y + m[8] * z, m[1] * x + m[5] * y + m[9] * z, m[2] * x + m[6] * y + m[10] * z] : [x, y, z])]; };
    };
    // Several eggs melted into one skin, seen from a point inside it.
    var melted = {}, melt = function (eye, blobs, k) {
      var memo = melted[blobs.length] = melted[blobs.length] || {};   // both hens have the same skin, so it is worked out once
      var field = function (p) { var s = 0; blobs.forEach(function (b) { var x = (p[0] - b[0]) / b[3], y = (p[1] - b[1]) / b[4], z = (p[2] - b[2]) / b[5], l = Math.hypot(x, y, z), g = Math.hypot(x / b[3], y / b[4], z / b[5]) || 1e-6; s += Math.exp(-(l * (l - 1) / g) / k); }); return -k * Math.log(s + 1e-30); };
      return function (d) {
        var id = d.map(function (v) { return v.toFixed(4); }).join(); if (memo[id]) return memo[id];
        var lo = 0, hi = 3.4, n; for (n = 0; n < 15; n++) { var t = (lo + hi) / 2; if (field([eye[0] + d[0] * t, eye[1] + d[1] * t, eye[2] + d[2] * t]) < 0) lo = t; else hi = t; }
        var p = [eye[0] + d[0] * lo, eye[1] + d[1] * lo, eye[2] + d[2] * lo], e = 0.01, f0 = field(p);
        return memo[id] = [p, norm([field([p[0] + e, p[1], p[2]]) - f0, field([p[0], p[1] + e, p[2]]) - f0, field([p[0], p[1], p[2] + e]) - f0])];
      };
    };
    var only = function (b) { return function () { return [b, b, 0]; }; };
    // From one colour at height a to another at height b, a little lighter where it looks up.
    var fade = function (lowC, highC, a, b) { return function (p) { var t = soft((p[1] - a) / (b - a)); return [0, 1, 2].map(function (i) { return mixv(lowC[i], highC[i], t); }); }; }, flat = function (c) { return function () { return c; }; };

    function henShape(C) {
      var S = new Shape(), low = hex(C.low), high = hex(C.high), tl = hex(C.tailLow), th = hex(C.tailHigh), wl = hex(C.wingLow), wh = hex(C.wingHigh), pink = hex(C.pink), red = hex('#e23a38'), redLow = hex('#b92430'), beak = hex('#ffc244'), beakLow = hex('#e8942a'), leg = hex('#f6b13a'), legLow = hex('#dd8a24');
      // Her body, chest, neck and head: one skin that bends.
      var skin = fade(low, high, 0.5, 3.5);
      S.ball(44, 52, melt([0.55, 2.1, 0], [[0.12, 1.6, 0, 1.72, 1.13, 1.15], [1.02, 1.95, 0, 1.0, 1.0, 1.0], [1.18, 2.72, 0, 0.88, 0.95, 0.84], [1.3, 3.3, 0, 0.79, 0.75, 0.71], [-1.1, 1.62, 0, 0.7, 0.66, 0.66]], 0.11), function (p) {
        var c = skin(p), b = soft(1.5 - Math.hypot(p[0] - 1.3, p[1] - 2.96, (Math.abs(p[2]) - 0.68) * 0.8) / 0.18);
        // The soft scallops of the feathers on her chest.
        var q = Math.atan2(p[2], p[0] - 0.4), edge = 2.02 + 0.1 * Math.abs(SIN(q * 5)), sc = p[0] > 0.7 ? soft((p[1] - edge) / 0.05 + 0.5) * soft((edge + 0.34 - p[1]) / 0.34) * 0.24 * soft((p[0] - 0.7) / 0.5) : 0;
        return [0, 1, 2].map(function (i) { return mixv(mixv(c[i], high[i] * 1.06, sc), pink[i], b); });
      }, function (p) { var s = p[0] < 0.1 ? 0 : (p[1] - 1.95) * 0.95 + (p[0] - 0.8) * 0.25; return s < 0 ? [BODY, NECK, 0] : s < 0.95 ? [BODY, NECK, soft(s / 0.95)] : [NECK, HEAD, soft((s - 0.95) / 0.65)]; });
      // Comb, wattle, beak.
      [[0.76, 3.93, 0.35, 0.33], [1.18, 4.18, 0.4, 0.42], [1.62, 3.98, 0.31, 0.32]].forEach(function (q) { S.ball(12, 16, egg([q[0], q[1], 0], [q[2], q[3], 0.2]), fade(redLow, red, 3.7, 4.2), only(HEAD)); });
      S.ball(12, 14, egg([2.03, 2.66, 0], [0.23, 0.33, 0.2]), fade(redLow, red, 2.3, 2.8), only(HEAD));
      S.ball(12, 14, egg([2.13, 3.3, 0], [0.42, 0.17, 0.23], rz(-6 * D), -0.75), flat(beak), only(HEAD)); S.ball(12, 14, egg([2.07, 3.13, 0], [0.34, 0.12, 0.19], rz(5 * D), -0.7), flat(beakLow), only(HEAD));
      // Eyes, each with its light.
      [1, -1].forEach(function (s) {
        var m = chain(ry(-s * 62 * D)), n = [COS(62 * D), 0, s * SIN(62 * D)], c = [1.6, 3.4, s * 0.6];
        S.ball(12, 16, egg(c, [0.12, 0.31, 0.26], m), flat([0.13, 0.08, 0.09]), only(EYES), 0.25);
        S.ball(8, 10, egg([c[0] + n[0] * 0.1 + 0.07 * s * n[2], c[1] + 0.12, c[2] + n[2] * 0.1 - 0.035 * s], [0.045, 0.1, 0.09], m), flat([1, 1, 1]), only(EYES), 0);
      });
      // Wings: long feathers under a round shoulder.
      [1, -1].forEach(function (s) {
        var b = only(s > 0 ? WINGL : WINGR);
        [[-0.42, 2.0, 0.86, 0.3, 4, 0.0], [-0.24, 1.66, 0.84, 0.29, 11, 0.03], [0.1, 1.37, 0.74, 0.26, 17, 0.02]].forEach(function (q) { S.ball(12, 16, egg([q[0], q[1], s * (1.03 + q[5])], [q[2], q[3], 0.13], chain(ry(s * 7 * D), rz((180 + q[4]) * D)), -0.35), fade(wl, wh, 1.1, 2.4), b); });
        S.ball(16, 20, egg([0.36, 1.98, s * 1.05], [0.8, 0.67, 0.24], rz(-10 * D)), fade(wl, wh, 1.2, 2.6), b);
      });
      // The tail, a fan of leaves.
      [[60, 0, 1.75], [42, 21, 1.85], [42, -21, 1.85], [19, 37, 1.8], [19, -37, 1.8], [-6, 45, 1.6], [-6, -45, 1.6], [-28, 30, 1.35], [-28, -30, 1.35]].forEach(function (q) {
        var m = chain(ry(q[1] * D), rz((180 - q[0]) * D)), d = [m[0], m[1], m[2]]; S.ball(12, 14, egg([-1.05 + d[0] * q[2] * 0.52, 1.8 + d[1] * q[2] * 0.52, d[2] * q[2] * 0.52], [q[2] * 0.52, 0.31, 0.15], m, 0.6), fade(tl, th, 1.1, 3.2), only(TAIL));
      });
      // Legs and feet.
      [1, -1].forEach(function (s) { S.ball(8, 10, egg([0, 0.5, 0], [0.095, 0.56, 0.095]), fade(legLow, leg, 0, 1), only(s > 0 ? LEGL : LEGR)); [[0.2, 0, 0.26, 0], [0.15, 0.17, 0.24, -32], [0.15, -0.17, 0.24, 32], [-0.12, 0, 0.16, 180]].forEach(function (q) { S.ball(8, 10, egg([q[0], 0.085, q[1]], [q[2], 0.085, 0.09], ry(q[3] * D)), fade(legLow, leg, 0, 0.16), only(s > 0 ? FOOTL : FOOTR)); }); });
      return S;
    }
    function chickShape() {
      var S = new Shape(), low = hex('#f2b430'), high = hex('#ffe273'), or = hex('#f59a24'), orl = hex('#de7f16'), pink = hex('#ffb07a'), skin = fade(low, high, 0.2, 1.5);
      S.ball(26, 32, melt([0.12, 0.85, 0], [[0, 0.66, 0, 0.66, 0.5, 0.52], [0.36, 1.26, 0, 0.47, 0.45, 0.45], [-0.5, 0.82, 0, 0.26, 0.2, 0.22]], 0.05), function (p) { var c = skin(p), b = soft(1.5 - Math.hypot(p[0] - 0.5, p[1] - 1.13, (Math.abs(p[2]) - 0.42) * 0.8) / 0.09) * 0.7; return [0, 1, 2].map(function (i) { return mixv(c[i], pink[i], b); }); }, function (p) { var s = (p[1] - 0.78) * 1.7 + (p[0] - 0.1) * 0.3; return s < 0 ? [BODY, NECK, 0] : s < 0.5 ? [BODY, NECK, soft(s / 0.5)] : [NECK, HEAD, soft((s - 0.5) / 0.3)]; });
      S.ball(10, 12, egg([0.86, 1.22, 0], [0.18, 0.1, 0.13], null, -0.6), fade(orl, or, 1.12, 1.28), only(HEAD));
      [1, -1].forEach(function (s) {
        S.ball(10, 12, egg([0.61, 1.35, s * 0.375], [0.05, 0.1, 0.082], ry(-s * 58 * D)), flat([0.14, 0.09, 0.09]), only(EYES), 0); S.ball(6, 8, egg([0.645, 1.39, s * 0.41], [0.02, 0.034, 0.03], ry(-s * 58 * D)), flat([1, 1, 1]), only(EYES), 0);
        S.ball(10, 14, egg([-0.08, 0.72, s * 0.49], [0.38, 0.23, 0.1], rz(-14 * D)), fade(hex('#eeb02e'), hex('#ffd95e'), 0.5, 0.95), only(s > 0 ? WINGL : WINGR), 0.8);
        S.ball(6, 8, egg([0, 0.5, 0], [0.045, 0.55, 0.045]), flat(or), only(s > 0 ? LEGL : LEGR), 0.8); [[0.09, 0, 0.12, 0], [0.06, 0.07, 0.1, -36], [0.06, -0.07, 0.1, 36]].forEach(function (q) { S.ball(6, 8, egg([q[0], 0.035, q[1]], [q[2], 0.036, 0.04], ry(q[3] * D)), flat(or), only(s > 0 ? FOOTL : FOOTR), 0.8); });
      });
      return S;
    }
    var BROWN = { low: '#c9581e', high: '#f79b4b', tailLow: '#a9431a', tailHigh: '#d56a2a', wingLow: '#c4561f', wingHigh: '#f0924a', pink: '#ff8d72', line: '#7c3212' };
    var WHITE = { low: '#d9cbd6', high: '#fffaf2', tailLow: '#c4b6c8', tailHigh: '#f3ebe8', wingLow: '#cdbfcf', wingHigh: '#faf3ee', pink: '#ffb3ae', line: '#6f5662' };
    // Where the parts turn, in the measures of each model.
    var HEN = { hip: [0.2, 0.95, 0], neck: [0.85, 2.1, 0], head: [1.22, 2.9, 0], wing: [0.75, 2.3, 0.95], tail: [-1.0, 1.95, 0], eye: 3.4, leg: [0.25, 0.8, 0.46], bend: [40, 50, -16], step: 0.74, lift: 0.34, beat: [0.2, 0.36], down: 0.55 };
    var CHICK = { hip: [0, 0.4, 0], neck: [0.1, 0.75, 0], head: [0.25, 1.0, 0], wing: [0.15, 0.85, 0.45], tail: [0, 0, 0], eye: 1.35, leg: [0.04, 0.34, 0.2], bend: [38, 42, -10], step: 0.44, lift: 0.17, beat: [0.095, 0.2], down: 0.3 };

    /* ---- What they do. Every movement is a small animation made beforehand (CLIPS: a list of moments for each part of the body), and every animal has a score of its
       own (YARD): where to walk, what to do there, what next. The scores have different lengths, so the yard never looks the same twice, and they are laid out so that
       nobody ever stands or walks in front of somebody else: the white hen has the right of the yard, the brown one the left, and the chicks the grass in front of
       them, where each keeps its turn. tools/skins/yardcheck.js plays all of it and checks that. Places are in units of their own model: X to the right, Z towards us. ---- */
    var TILT = 17 * D, GROUND = SIN(TILT);
    var glide = function (o, k, to, w, dt) { var v = '_' + k, a = Math.exp(-w * dt), x = o[k] - to, u = (o[v] + w * x) * dt; o[v] = (o[v] - w * u) * a; o[k] = to + (x + u) * a; };
    var key = function (K, t) { if (!K || t <= K[0][0]) return K ? K[0][1] : 0; for (var i = 1; i < K.length; i++) if (t < K[i][0]) return mixv(K[i - 1][1], K[i][1], soft((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };
    /* d: how long. Then, each as [[seconds, value], ...]: low bends down (1: the beak is on the ground); hy, hp, hr turn, nod and tilt the head (degrees); up stretches
       the neck; sit lets the body down; tip lifts it, hop lifts all of her; shake ruffles the feathers; flap beats the wings; roll leans sideways; back walks backwards;
       eyes closes them. rake: [when, which leg] scratches the ground. */
    var CLIPS = {
      hen: {
        peck: { d: 2, low: [[0, 0], [0.24, 0.76], [0.33, 1], [0.43, 0.8], [0.56, 0.8], [0.64, 1], [0.74, 0.78], [1.12, 0.76], [1.2, 1], [1.32, 0.8], [1.72, 0]], hy: [[0.43, 0], [0.55, 13], [1, 13], [1.12, -8], [1.4, -8], [1.7, 0]] },
        busy: { d: 2.7, low: [[0, 0], [0.26, 0.78], [0.34, 1], [0.42, 0.84], [0.5, 1], [0.58, 0.82], [0.66, 1], [0.78, 0.8], [1.25, 0.72], [1.34, 1], [1.43, 0.82], [1.52, 1], [1.64, 0.78], [2, 0.7], [2.35, 0]], hy: [[0.1, 0], [0.26, -15], [0.66, -11], [0.95, 17], [1.55, 14], [1.8, 0]] },
        worm: { d: 3.5, low: [[0, 0], [0.3, 0.74], [0.42, 1], [0.9, 1], [1.05, 0.82], [1.2, 0.97], [1.38, 0.74], [1.52, 0.9], [1.72, 0.2], [1.95, 0]], roll: [[0.9, 0], [1.05, 3], [1.2, -2], [1.38, 4], [1.55, 0]], up: [[1.7, 0], [1.95, 1], [2.15, 0.3], [2.32, 1], [2.5, 0.25], [2.9, 0]], hp: [[1.8, 0], [1.98, 26], [2.15, 4], [2.34, 28], [2.52, 0]], back: [[1.3, 0], [1.4, 1.1], [1.7, 1.1], [1.85, 0]] },
        rake: { d: 3.9, rake: [[0.4, 0], [0.86, 0], [1.42, 1]], low: [[0, 0], [0.34, 0.36], [1.95, 0.36], [2.3, 0.72], [2.62, 0.76], [2.7, 1], [2.8, 0.8], [2.96, 0.8], [3.04, 1], [3.14, 0.8], [3.55, 0]], hy: [[1.9, 0], [2.1, -12], [2.5, -12], [2.66, 8], [3.1, 8], [3.4, 0]], back: [[1.9, 0], [2, 1.5], [2.3, 1.5], [2.42, 0]] },
        dig: { d: 4.6, rake: [[0.35, 1], [0.8, 0], [1.25, 1], [1.7, 1]], low: [[0, 0], [0.3, 0.42], [2.15, 0.4], [2.5, 0.74], [2.58, 1], [2.68, 0.8], [3.1, 0.78], [3.18, 1], [3.27, 0.84], [3.36, 1], [3.48, 0.78], [3.95, 0]], hy: [[2.2, 0], [2.36, 16], [2.9, 16], [3.05, -10], [3.5, -10], [3.9, 0]], back: [[2.1, 0], [2.2, 1.5], [2.45, 1.5], [2.58, 0]] },
        look: { d: 2.9, hy: [[0, 0], [0.13, 34], [0.95, 34], [1.07, 9], [1.55, 9], [1.69, -37], [2.5, -37], [2.64, 0]], hr: [[0.93, 0], [1.07, 9], [1.55, 9], [1.7, 0]] },
        listen: { d: 2.8, up: [[0, 0], [0.22, 1], [2.1, 1], [2.55, 0]], hy: [[0.45, 0], [0.56, -24], [1.15, -24], [1.27, 28], [1.95, 28], [2.1, 0]], hr: [[0.5, 0], [0.62, -7], [1.15, -7], [1.27, 6], [1.9, 6], [2.05, 0]] },
        ruffle: { d: 1.7, shake: [[0, 0], [0.14, 1], [0.72, 1], [1, 0]], low: [[0, 0], [0.2, 0.16], [0.8, 0.1], [1.05, 0]], up: [[0.9, 0], [1.1, 0.5], [1.5, 0]] },
        wings: { d: 2.1, up: [[0, 0], [0.3, 1], [1.5, 1], [1.95, 0]], flap: [[0.28, 0], [0.42, 1], [1.28, 1], [1.5, 0]], tip: [[0.3, 0], [0.5, 1], [1.25, 1], [1.5, 0]], shake: [[1.5, 0], [1.6, 0.6], [1.8, 0.6], [1.95, 0]] },
        sit: { d: 14, sit: [[0, 0], [0.45, 0.45], [0.7, 0.38], [1.25, 1], [12.6, 1], [13.15, 0.15], [13.5, 0]], roll: [[0.7, 0], [0.92, 6], [1.14, -6], [1.36, 4], [1.6, 0]], hy: [[1.9, 0], [2.03, 32], [3.1, 32], [3.25, -20], [4.3, -20], [4.5, 0], [9.4, 0], [9.53, -34], [10.5, -34], [10.64, 24], [11.6, 24], [11.8, 0]], low: [[4.8, 0], [6, 0.16], [6.8, 0.1], [8, 0.18], [8.9, 0.17], [9.05, 0]], eyes: [[4.9, 0], [5.5, 0.92], [6.6, 0.92], [6.75, 0.3], [7.05, 0.92], [8.95, 0.92], [9.05, 0]], shake: [[12.9, 0], [13.05, 0.7], [13.4, 0.7], [13.6, 0]] }
      },
      chick: {
        peck: { d: 1.25, low: [[0, 0], [0.13, 0.78], [0.18, 1], [0.25, 0.74], [0.33, 1], [0.41, 0.74], [0.49, 1], [0.58, 0.74], [0.84, 0.74], [0.9, 1], [1, 0.7], [1.15, 0]], hy: [[0.5, 0], [0.6, 16], [0.95, 16], [1.1, 0]] },
        nibble: { d: 1.75, low: [[0, 0], [0.15, 0.78], [0.21, 1], [0.29, 0.76], [0.6, 0.74], [0.66, 1], [0.74, 0.76], [0.82, 1], [0.9, 0.74], [1.2, 0.74], [1.26, 1], [1.36, 0.72], [1.55, 0]], hy: [[0.2, 0], [0.34, -20], [0.84, -20], [0.98, 14], [1.3, 14], [1.5, 0]] },
        look: { d: 1.5, hy: [[0, 0], [0.09, -34], [0.55, -34], [0.64, 30], [1.15, 30], [1.24, 0]], hr: [[0.55, 0], [0.64, 12], [1.15, 12], [1.24, 0]] },
        peep: { d: 1.3, up: [[0, 0], [0.1, 1], [0.24, 0.4], [0.34, 1], [0.48, 0.4], [0.72, 1], [0.95, 0]], hp: [[0, 0], [0.1, 18], [0.24, 4], [0.34, 18], [0.48, 4], [0.72, 20], [0.95, 0]], flap: [[0.68, 0], [0.76, 0.7], [0.96, 0]] },
        hop: { d: 0.95, hop: [[0, 0], [0.14, 1], [0.27, 0], [0.33, 0], [0.45, 0.8], [0.57, 0]], flap: [[0.02, 0], [0.1, 1], [0.5, 1], [0.64, 0]], up: [[0, 0], [0.1, 0.7], [0.6, 0.5], [0.8, 0]] },
        ruffle: { d: 0.9, shake: [[0, 0], [0.08, 1], [0.5, 1], [0.7, 0]], roll: [[0, 0], [0.2, 4], [0.4, -4], [0.6, 0]] },
        rake: { d: 2, rake: [[0.2, 0], [0.5, 1], [0.8, 0]], low: [[0, 0], [0.18, 0.35], [1.1, 0.35], [1.3, 0.76], [1.36, 1], [1.44, 0.74], [1.5, 1], [1.6, 0.74], [1.8, 0]], back: [[1.05, 0], [1.12, 1.4], [1.28, 1.4], [1.35, 0]] },
        nap: { d: 9, sit: [[0, 0], [0.3, 0.6], [0.45, 0.5], [0.8, 1], [8, 1], [8.35, 0]], roll: [[0.4, 0], [0.55, 7], [0.7, -7], [0.9, 0]], low: [[1.6, 0], [2.8, 0.24], [3.6, 0.17], [4.8, 0.27], [7.4, 0.26], [7.55, 0]], eyes: [[1.5, 0], [2.1, 0.92], [7.45, 0.92], [7.55, 0]], hy: [[7.6, 0], [7.7, -28], [8.1, -28], [8.2, 0]], shake: [[8.3, 0], [8.4, 0.8], [8.7, 0.8], [8.85, 0]] }
      }
    };
    var PARTS = ['low', 'hy', 'hp', 'hr', 'up', 'sit', 'tip', 'hop', 'shake', 'flap', 'roll', 'eyes'];
    /* One animal. Its score is a list of: a name (that clip), a number (stand so many seconds), [x, y] or [x, y, how fast] (walk there), { face: degrees }
       (turn that way), { at: seconds } (wait until its score has come to that moment; the last of them is where it starts again). */
    function Bird(kind, o) {
      this.kind = kind; this.small = kind === 'chick'; this.K = this.small ? CHICK : HEN; this.o = o; this.k = o.k;
      PARTS.concat('yaw', 'run', 'gait').forEach(function (k) { this[k] = 0; this['_' + k] = 0; }, this);
      this.t = 0; this.clock = 0; this.n = 0; this.idle = 0; this.now = null; this.blinkAt = 1 + o.k % 1 * 3; this.scared = 0; this.ph = 1; this.land = 9; this.last = 1; this.put(o.at[0], o.at[1], o.yaw * D);
    }
    Bird.prototype.put = function (x, y, yaw) { this.X = x / this.k; this.Z = y / this.k / GROUND; this.yaw = this.face = yaw; this.feet = [1, -1].map(function (s) { var r = this.rest(s, 0, 0, yaw); return { x: r[0], z: r[1], yaw: yaw, up: 0, pitch: 0, u: -1 }; }, this); };
    Bird.prototype.spot = function () { return [this.X * this.k, this.Z * this.k * GROUND]; };
    // Where a foot belongs under the body, so many units further along.
    Bird.prototype.rest = function (s, dx, dz, yaw) { var l = this.K.leg, c = COS(yaw), n = SIN(yaw); return [this.X + dx + l[0] * c + s * l[2] * n, this.Z + dz - l[0] * n + s * l[2] * c]; };
    Bird.prototype.near = function (a) { while (a - this.yaw > PI) a -= 2 * PI; while (a - this.yaw < -PI) a += 2 * PI; return a; };
    Bird.prototype.live = function (dt) {
      var K = this.K, small = this.small, me = this, want = 0, off, c = null, q, back = 0; this.t += dt; this.clock += dt;
      if (this.scared > 0) { this.scared -= dt; c = this.fright; c.t += dt; }
      else {
        if (!this.now) {
          q = this.o.score[this.n]; this.n = (this.n + 1) % this.o.score.length;
          this.now = typeof q === 'string' ? { clip: CLIPS[this.kind][q], t: 0 } : typeof q === 'number' ? { rest: q } : q.length ? { go: q } : q.face !== undefined ? { face: q.face * D } : { at: q.at, end: this.n === 0 };
        }
        q = this.now;
        if (q.clip) { c = q; q.t += dt; if (q.t >= q.clip.d) this.now = null; }
        else if (q.go) {
          var gx = q.go[0] / this.k - this.X, gz = q.go[1] / this.k / GROUND - this.Z, d = Math.hypot(gx, gz), pace = this.o.pace * (q.go[2] || 1); if (d > 0.5) this.face = this.near(Math.atan2(-gz, gx)); off = Math.abs(this.face - this.yaw);
          // She turns first, and then goes; and she slows down over the last step.
          want = pace * clamp(1.5 - off / 0.6, 0, 1) * clamp(d / (small ? 1 : 1.3), 0.3, 1); if (d < (small ? 0.16 : 0.12) || d < 0.6 && gx * COS(this.yaw) - gz * SIN(this.yaw) < 0) this.now = null;
        }
        else if (q.face !== undefined) { this.face = this.near(q.face); if (Math.abs(this.face - this.yaw) < 0.05) this.now = null; }
        else if (q.at !== undefined) {
          // While it waits it still finds something to do, if there is time for that.
          if (q.fill) { c = q.fill; c.t += dt; if (c.t >= c.clip.d) { q.fill = null; q.pause = 0.35 + 0.25 * (this.idle % 3); } }
          else if (this.clock >= q.at) { if (q.end) { this.clock -= q.at; this.idle = 0; } this.now = null; }
          else if ((q.pause = (q.pause === undefined ? 0.5 : q.pause) - dt) <= 0) { var some = CLIPS[this.kind][this.o.idle[this.idle++ % this.o.idle.length]]; if (this.clock + some.d + 0.2 < q.at) q.fill = { clip: some, t: 0 }; else q.pause = 0.3; }
        }
        else if ((q.rest -= dt) <= 0) this.now = null;
      }
      var K2 = c ? c.clip : null; for (var i = 0; i < PARTS.length; i++) { q = PARTS[i]; glide(this, q, K2 && K2[q] ? key(K2[q], c.t) : 0, small ? 42 : 34, dt); }
      back = K2 && K2.back ? key(K2.back, c.t) : 0;
      glide(this, 'run', want, small ? 16 : 11, dt); glide(this, 'yaw', this.face, small ? 12 : 5.6, dt); var v = this.run - back, vx = COS(this.yaw) * v, vz = -SIN(this.yaw) * v, going = Math.abs(v); this.X += vx * dt; this.Z += vz * dt;
      glide(this, 'gait', clamp(this.run / this.o.pace, 0, 1), small ? 20 : 13, dt);
      /* The feet. One after the other: lifted behind, swung ahead, put down half a step in front of its place, and there it stays, without sliding, until the body has gone past it.
         beat: the time from one step to the next. On the spot they only step when she has turned too far for them. */
      var beat = clamp(K.step / Math.max(going, 0.01), K.beat[0], K.beat[1]), feet = this.feet, air = feet[0].u >= 0 ? 0 : feet[1].u >= 0 ? 1 : -1, rk = null; this.land += dt;
      if (K2 && K2.rake) K2.rake.forEach(function (r) { var u = (c.t - r[0]) / (small ? 0.28 : 0.44); if (u >= 0 && u < 1) rk = [r[1], u]; });
      if (rk) {
        var w = feet[rk[0]], s0 = rk[0] ? -1 : 1, base = this.rest(s0, 0, 0, this.yaw), f = key([[0, 0], [0.24, 0.5], [0.36, 0.56], [0.72, -0.75], [1, 0]], rk[1]) * K.step * 1.15; if (w.u >= 0) w.u = -1;
        if (this.raked !== rk[0] || rk[1] < 0.05 && !(this.rakeU < 0.05)) { w.fx = w.x; w.fz = w.z; } this.raked = rk[0]; this.rakeU = rk[1]; var e0 = soft(rk[1] * 4);
        w.x = mixv(w.fx, base[0] + COS(this.yaw) * f, e0); w.z = mixv(w.fz, base[1] - SIN(this.yaw) * f, e0); w.yaw = this.yaw; w.up = key([[0, 0], [0.2, 1], [0.38, 0.35], [0.72, 0.06], [0.84, 0.7], [1, 0]], rk[1]) * K.lift; w.pitch = key([[0, 0], [0.2, -0.8], [0.38, 0.35], [0.72, -0.5], [1, 0]], rk[1]); this.kick = key([[0, 0], [0.25, 1], [0.72, 0.8], [1, 0]], rk[1]) * s0; this.jolt = key([[0.3, 0], [0.6, 1], [1, 0]], rk[1]); air = -1;
      } else {
        this.kick = 0; this.jolt = 0; this.raked = -1;
        if (air < 0) {
          var miss = [0, 1].map(function (n) { var r = me.rest(n ? -1 : 1, 0, 0, me.yaw), g = feet[n]; return Math.hypot(r[0] - g.x, r[1] - g.z) + Math.abs(me.near(g.yaw) - me.yaw) * K.leg[2] * 0.8; }), worst = miss[0] > miss[1] ? 0 : 1;
          if (going > 0.3 * this.o.pace) { if (this.land > beat * 0.14) air = 1 - this.last; } else if (miss[worst] > K.step * 0.24 && this.land > 0.04) air = worst;
          if (air >= 0) { var g = feet[air]; g.u = 0; g.fx = g.x; g.fz = g.z; g.fy = g.yaw; this.last = air; this.ph = 0; this.big = clamp(0.35 + going / this.o.pace, 0, 1); }
        }
        if (air >= 0) {
          var h = feet[air], T = going > 0.3 * this.o.pace ? beat * 0.86 : K.beat[1] * 0.62, lead = T * (1 - h.u) + (going > 0.3 * this.o.pace ? beat * 0.5 : 0), yaw = this.yaw + clamp(this._yaw * lead, -0.5, 0.5), to = this.rest(air ? -1 : 1, vx * lead, vz * lead, yaw); h.u = Math.min(1, h.u + dt / T);
          var e = soft(h.u); h.x = mixv(h.fx, to[0], e); h.z = mixv(h.fz, to[1], e); h.yaw = mixv(this.near(h.fy), yaw, e); h.up = SIN(PI * Math.pow(h.u, 0.8)) * K.lift * this.big; h.pitch = key([[0, 0], [0.32, -0.95], [0.7, -0.3], [0.88, 0.25], [1, 0]], h.u) * this.big;
          if (h.u >= 1) { h.u = -1; h.up = h.pitch = 0; this.land = 0; }
        }
        this.ph = Math.min(1, this.ph + dt / (going > 0.3 * this.o.pace ? beat : K.beat[1] * 0.62)); this.hold = going * beat;
      }
      if (this.t > this.blinkAt + 0.16) this.blinkAt = this.t + 1.7 + 3.1 * Math.abs(SIN(this.t * 7.3));
    };
    Bird.prototype.pose = function (out) {
      var K = this.K, small = this.small, low = this.low, up = this.up, B = K.bend, m = [], g = this.gait, sit = this.sit, br = SIN(this.t * (small ? 5 : 2.6) * (1 - 0.3 * sit)), u = this.ph, side = this.last ? -1 : 1, mid = SIN(PI * u), shiver = this.shake * SIN(this.t * 46), beat = this.flap * SIN(this.t * (small ? 52 : 38));
      /* Walking, a bird's head does not go along with its body: it waits in its place while the body comes after it, and then darts ahead. */
      var far = 0.33 * (this.hold || 0), nod = g * (u < 0.34 ? mixv(-far, far, soft(u / 0.34)) : mixv(far, -far, (u - 0.34) / 0.66)) * (small ? 0.9 : 1.15);
      var y = g * mid * K.lift * 0.2 - low * 0.06 - sit * K.down + this.hop * (small ? 0.5 : 0.2) + this.tip * 0.14 + this.jolt * 0.05, root = ry(this.yaw);
      var body = chain(root, move(0, y, side * g * mid * K.leg[2] * 0.16 + this.kick * K.leg[2] * 0.14), about(K.hip, chain(rz((-low * B[0] + up * 3 - g * 4 + this.tip * 12 + this.jolt * 3) * D), rx((-side * g * mid * 3.5 + shiver * 4 - this.kick * 6 + this.roll) * D), ry((side * g * (u < 0.5 ? mixv(-1, 1, u * 2) : 1) * 2 + this.kick * 5) * D), size(1 + 0.004 * br, 1 + 0.012 * br - 0.05 * sit, 1 + 0.014 * br + this.shake * 0.06 + sit * 0.05))));
      var ahead = (this.face - this.yaw) / D * 0.45 * g, hy = this.hy + clamp(ahead, -35, 35);
      m[BODY] = body; m[NECK] = mul(body, chain(move(nod * 0.5, 0, 0), about(K.neck, chain(ry(hy * 0.32 * D), rz((-low * B[1] + up * 7 - nod * 9) * D))))); m[HEAD] = mul(m[NECK], chain(move(nod * 0.5, up * (small ? 0.03 : 0.12), 0), about(K.head, chain(ry(hy * 0.68 * D), rx((this.hr + shiver * 7 + side * g * mid * 2.5) * D), rz((this.hp - low * B[2] - up * 6 + nod * 9 + g * 4) * D)))));
      var b = this.t - this.blinkAt, shut = Math.min(b > 0 && b < 0.16 ? 1 - 0.9 * SIN(PI * b / 0.16) : 1, 1 - this.eyes); m[EYES] = mul(m[HEAD], about([0, K.eye, 0], size(1, Math.max(0.08, shut), 1)));
      [1, -1].forEach(function (s, i) {
        var w = K.wing, q = this.feet[i]; m[WINGL + i] = mul(body, about([w[0], w[1], s * w[2]], chain(rx(-s * (this.flap * 46 + beat * 34 + this.shake * 9 + shiver * 5 + 1.2 * br + low * 4) * D), rz(-(this.flap * 8 + this.shake * 4) * D))));
        var foot = chain(move(q.x - this.X, q.up + this.hop * (small ? 0.42 : 0.1), q.z - this.Z), ry(q.yaw), rz(q.pitch)); m[FOOTL + i] = foot;
        var h = mul(body, move(K.leg[0], K.leg[1], s * K.leg[2])), p = [foot[12], foot[13] + 0.05, foot[14]], d = [h[12] - p[0], h[13] - p[1], h[14] - p[2]];
        m[LEGL + i] = [1, 0, 0, 0, d[0], d[1], d[2], 0, 0, 0, 1, 0, p[0], p[1], p[2], 1];
      }, this);
      m[TAIL] = mul(body, about(K.tail, chain(rz((low * 12 - up * 3 + 1.5 * br + g * mid * 4) * D), ry((shiver * 12 - side * g * mid * 5) * D))));
      for (var i = 0; i < BONES; i++) for (var j = 0; j < 16; j++) out[i * 16 + j] = m[i][j]; return out;
    };

    var VS = 'attribute vec3 p,n,c;attribute vec4 b;uniform mat4 B[11];uniform vec4 view;uniform vec4 at;uniform float line;varying vec3 vn,vc;void main(){mat4 M=B[int(b.x+.5)]*(1.-b.z)+B[int(b.y+.5)]*b.z;vec4 q=M*vec4(p,1.);vec3 m=normalize((M*vec4(n,0.)).xyz);float s=view.z,k=view.w;vec3 e=vec3(q.x,q.y*s+q.z*k*-1.,q.z*s+q.y*k);vec3 f=vec3(m.x,m.y*s-m.z*k,m.z*s+m.y*k);vn=f;vc=c;vec2 o=e.xy*at.z;if(line>0.){o+=normalize(f.xy+1e-5)*line*b.w;}gl_Position=vec4((at.x+o.x)*view.x-1.,(at.y+o.y)*view.y-1.,at.w-e.z*.018+(line>0.?.0035:0.),1.);}';
    var FS = 'precision mediump float;varying vec3 vn,vc;uniform vec4 ink;void main(){if(ink.a>0.){gl_FragColor=ink;return;}vec3 n=normalize(vn);float l=dot(n,normalize(vec3(-.38,.72,.58)));vec3 c=vc*(.80+.24*smoothstep(-.45,.75,l));c+=(1.-c)*.10*smoothstep(.62,1.,l);c*=1.-.12*pow(1.-clamp(n.z,0.,1.),2.);gl_FragColor=vec4(c,1.);}';
    var SVS = 'attribute vec2 p;uniform vec4 view;uniform vec4 at;varying vec2 u;void main(){u=p;gl_Position=vec4((at.x+p.x*at.z)*view.x-1.,(at.y+p.y*at.w)*view.y-1.,.98,1.);}', SFS = 'precision mediump float;varying vec2 u;uniform vec4 ink;void main(){float d=length(u);gl_FragColor=ink*smoothstep(1.,.55,d);}';
    // at: the middle of its feet [x, y] in the scene; k: units of the scene for one unit of the model; pace: how fast it walks; score: see Bird.
    var YARD = [
      // The white hen: takes her time, likes to sit in the sun by the hay.
      { kind: 'hen', look: WHITE, at: [1440, 450], k: 15.2, yaw: 196, pace: 2.6, idle: ['peck'], score: [1.1, 'look', [1378, 462], 'peck', 0.5, 'worm', 0.4, 'listen', [1476, 449, 0.9], 0.3, 'rake', 'look', { face: 200 }, 0.4, 'sit', 0.6, [1404, 447], 'busy', 0.5, 'wings', 0.7, [1372, 466, 0.85], 'dig', 0.3, [1486, 462, 1.15], { face: 188 }, 'look', 'peck', 0.8, 'ruffle', [1440, 450, 0.9], { face: 196 }, 0.6, 'listen', 0.5, { at: 79 }] },
      // The brown hen: always at work, and never far from her chicks.
      { kind: 'hen', look: BROWN, at: [1240, 453], k: 16.4, yaw: -15, pace: 2.8, idle: ['peck', 'look'], score: [0.6, 'dig', 0.3, 'peck', { at: 8 }, [1124, 465], 'busy', 'rake', 0.4, 'listen', 'peck', { at: 25 }, [1068, 467, 0.9], 0.4, 'look', { face: 14 }, 'worm', 0.5, 'ruffle', { at: 39 }, [1206, 447, 1.1], 'rake', 'busy', 0.4, { at: 52 }, [1262, 467, 0.9], 'listen', 'dig', 'look', { at: 68 }, [1150, 456], 'peck', 'wings', 0.5, 'busy', { at: 83 }, [1240, 453], { face: -15 }, { at: 90 }] },
      // Her chicks run where she goes, on the grass in front of her: the first keeps to the left, the second to the middle, and the third one likes to go and see the white hen.
      { kind: 'chick', at: [1168, 512], k: 14.2, yaw: 12, pace: 3.9, idle: ['nibble', 'look', 'peck', 'ruffle', 'nibble', 'peep'], score: [0.4, 'peck', 0.5, 'look', [1186, 518, 0.7], 'nibble', { at: 8.6 }, [1046, 508], 0.3, 'hop', 'peck', [1056, 519, 0.6], { face: 20 }, 'rake', 0.5, 'peep', { at: 25.5 }, [1008, 506, 0.8], { face: -10 }, 'nibble', 0.4, 'ruffle', 0.6, [1040, 506, 0.7], 'peck', { at: 40.8 }, [1104, 510], 'look', 'peck', 0.3, [1122, 520, 0.7], 'nibble', { at: 53.5 }, [1170, 508], 0.4, 'nap', { at: 68.3 }, [1072, 514], 'hop', 'peck', 0.7, 'look', 'nibble', { at: 84.2 }, [1168, 512], { face: 12 }, { at: 90 }] },
      { kind: 'chick', at: [1226, 520], k: 14.2, yaw: 190, pace: 4.2, idle: ['peck', 'peep', 'nibble', 'rake', 'look'], score: ['nibble', 0.7, 'hop', 0.4, 'peck', 'look', { at: 9.1 }, [1100, 518], 'peep', 0.5, 'peck', 'nibble', [1122, 508, 0.6], 'look', { at: 26 }, [1078, 516, 0.9], { face: 165 }, 'rake', 'peck', 0.6, 'hop', 0.5, { at: 40.3 }, [1176, 522], 'nibble', 0.3, 'peck', 'look', [1160, 509, 0.6], { at: 53 }, [1232, 518], 'peck', 0.4, 'rake', 'peep', 0.6, 'nibble', 'ruffle', { at: 68.8 }, [1134, 520], { face: 200 }, 0.5, 'peck', 'hop', 'nibble', { at: 83.7 }, [1226, 520], { face: 190 }, { at: 90 }] },
      { kind: 'chick', at: [1296, 508], k: 14.2, yaw: -20, pace: 4.6, idle: ['look', 'nibble', 'hop', 'peck', 'nibble'], score: [0.9, 'look', 'peck', [1318, 516, 0.6], 'hop', { at: 6 }, [1444, 507], 0.4, 'peep', 'look', 0.5, 'nibble', [1462, 520, 0.6], 'rake', 'peck', 0.6, 'peep', 0.3, [1196, 512, 1.15], 'peck', 0.4, 'ruffle', { at: 26.6 }, [1138, 508], 'nibble', 0.5, 'look', 'peck', { at: 39.8 }, [1254, 512], 'hop', 'hop', 0.4, 'nibble', { at: 52.5 }, [1348, 520], 'rake', 'nibble', 0.5, [1366, 507, 0.7], 'peep', 'look', 'peck', { at: 69.4 }, [1200, 510, 1.1], 0.3, 'nibble', 'look', 'peck', { at: 83.2 }, [1296, 508], { face: -20 }, { at: 90 }] }];
    var BOX = [956, 358, 590, 184], MODELS = null, FLOCK = null, clock = 0;
    function models() { return MODELS || (MODELS = { brown: henShape(BROWN), white: henShape(WHITE), chick: chickShape() }); }
    // canvas lies over BOX of the scene. alive() says whether it is still wanted, still() whether to hold for a moment (a menu is open, the tab is hidden).
    function start(canvas, opt) {
      var gl = null; try { gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power', preserveDrawingBuffer: !!opt.keep }); } catch (e) {} if (!gl) return null;
      var prog = function (v, f) { var p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (q) { var s = gl.createShader(q[0]); gl.shaderSource(s, q[1]); gl.compileShader(s); gl.attachShader(p, s); }); gl.linkProgram(p); return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null; };
      var P = prog(VS, FS), Q = prog(SVS, SFS); if (!P || !Q) return null;
      var L = function (p, n) { return gl.getUniformLocation(p, n); }, U = { B: L(P, 'B[0]') || L(P, 'B'), view: L(P, 'view'), at: L(P, 'at'), line: L(P, 'line'), ink: L(P, 'ink') }, R = { view: L(Q, 'view'), at: L(Q, 'at'), ink: L(Q, 'ink') }, A = ['p', 'n', 'c', 'b'].map(function (n) { return gl.getAttribLocation(P, n); }), AP = gl.getAttribLocation(Q, 'p');
      var set = models(), mesh = {}; Object.keys(set).forEach(function (k) { var v = gl.createBuffer(), i = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, v); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(set[k].v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(set[k].i), gl.STATIC_DRAW); mesh[k] = { v: v, i: i, n: set[k].i.length }; });
      var quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      var hatch = function () { var flock = []; YARD.forEach(function (o) { var b = new Bird(o.kind, o); b.mesh = o.kind === 'chick' ? 'chick' : o.look === BROWN ? 'brown' : 'white'; b.ink = hex(o.kind === 'chick' ? '#a8650f' : o.look.line); flock.push(b); }); return flock; };
      // When the screen changes size a new canvas takes over, but they are the same birds, in the middle of whatever they were doing.
      var birds = opt.hand ? hatch() : FLOCK || (FLOCK = hatch()), bones = new Float32Array(BONES * 16), lost = false, first = true;
      canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); lost = true; if (opt.lost) opt.lost(); });
      var draw = function () {
        var W = canvas.width, H = canvas.height, s = W / BOX[2]; gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        var order = birds.slice().sort(function (a, b) { return a.Z * a.k - b.Z * b.k; }), place = order.map(function (b) { var q = b.spot(); return [(q[0] - BOX[0]) * s, H - (q[1] - BOX[1]) * s, b.k * s]; });
        // Their shadows on the grass.
        gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.useProgram(Q); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(AP); gl.vertexAttribPointer(AP, 2, gl.FLOAT, false, 0, 0); gl.uniform4f(R.view, 2 / W, 2 / H, 0, 0);
        order.forEach(function (b, i) { var q = place[i], small = b.small, c = Math.abs(COS(b.yaw)), wide = small ? 0.62 + 0.12 * c : 1.35 + 0.6 * c; gl.uniform4f(R.ink, 0.10 * 0.42, 0.30 * 0.42, 0.08 * 0.42, 0.42); gl.uniform4f(R.at, q[0] + (small ? 0.05 : 0.15) * COS(b.yaw) * q[2], q[1], wide * q[2], (small ? 0.2 : 0.42) * q[2]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); });
        gl.disableVertexAttribArray(AP); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.useProgram(P); gl.uniform4f(U.view, 2 / W, 2 / H, COS(TILT), SIN(TILT)); A.forEach(function (a) { gl.enableVertexAttribArray(a); });
        gl.enable(gl.CULL_FACE); gl.frontFace(gl.CCW);
        order.forEach(function (b, i) {
          var q = place[i], m = mesh[b.mesh]; b.pose(bones); gl.bindBuffer(gl.ARRAY_BUFFER, m.v); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i); A.forEach(function (a, n) { gl.vertexAttribPointer(a, n === 3 ? 4 : 3, gl.FLOAT, false, 52, n * 12); });
          gl.uniformMatrix4fv(U.B, false, bones); gl.uniform4f(U.at, q[0], q[1], q[2], 0.6 - i * 0.28);
          gl.cullFace(gl.BACK); gl.uniform1f(U.line, 0); gl.uniform4f(U.ink, 0, 0, 0, 0); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
          gl.cullFace(gl.FRONT); gl.uniform1f(U.line, Math.max(1, (b.kind === 'chick' ? 0.05 : 0.062) * q[2])); gl.uniform4f(U.ink, b.ink[0], b.ink[1], b.ink[2], 1); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
        });
        A.forEach(function (a) { gl.disableVertexAttribArray(a); });
      };
      var tick = function (now) {
        if (lost || !opt.alive()) { if (!lost) { var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } return; }
        requestAnimationFrame(tick); if (opt.still()) { clock = now; if (!first) return; }
        var dt = clamp((now - (clock || now)) / 1000, 0, 0.05); clock = now; for (var left = dt; left > 1e-4; left -= 1 / 90) birds.forEach(function (b) { b.live(Math.min(left, 1 / 90)); });
        draw(); if (first) { first = false; if (opt.ready) opt.ready(); }
      };
      if (!opt.hand) requestAnimationFrame(tick);
      return { birds: birds, draw: draw, live: function (dt) { birds.forEach(function (b) { b.live(dt); }); } };
    }
    // Something big has just happened: heads up, a flutter, a look round, and then they go on where they were.
    var FRIGHT = { d: 9, up: [[0, 0], [0.1, 1], [1.3, 1], [1.8, 0]], flap: [[0.02, 0], [0.12, 1], [0.6, 1], [0.8, 0]], hop: [[0, 0], [0.12, 0.8], [0.26, 0]], hy: [[0.75, 0], [0.86, 30], [1.2, 30], [1.32, -26], [1.7, -26], [1.85, 0]] };
    function startle() { (FLOCK || []).forEach(function (b, i) { b.fright = { clip: FRIGHT, t: -0.06 * (i * 3 % 5) }; b.scared = 1.95 + 0.06 * i; }); }
    return { start: start, startle: startle, box: BOX, models: models };
  })();
