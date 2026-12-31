  /* ---------- The hens and chicks of the farm, in 3D ----------
     Modelled after Miguel's character sheet of the hen (side, front, back and 3/4), so they can turn round, look about and walk like the real thing. The
     shapes are made here out of soft blobs and drawn on one small canvas, by the graphics card, a little different every time: nothing is recorded and
     nothing jumps from picture to picture. One unit is 100 pixels of the sheet; x is ahead, y is up, z is to its left. Where a device has no 3D, in the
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
      var base = this.v.length / 13, r, s;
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
    var HEN = { hip: [0.2, 0.95, 0], neck: [0.85, 2.1, 0], head: [1.22, 2.9, 0], wing: [0.75, 2.3, 0.95], tail: [-1.0, 1.95, 0], eye: 3.4, leg: [0.25, 0.8, 0.46], bend: [40, 50, -16], stride: 0.42, lift: 0.3 };
    var CHICK = { hip: [0, 0.4, 0], neck: [0.1, 0.75, 0], head: [0.25, 1.0, 0], wing: [0.15, 0.85, 0.45], tail: [0, 0, 0], eye: 1.35, leg: [0.04, 0.34, 0.2], bend: [38, 42, -10], stride: 0.16, lift: 0.14 };

    /* ---- How they live. Everything they do is a wish (where to look, how low to bend), and springs carry it out, so no movement starts or stops with a jerk. ---- */
    var glide = function (o, k, to, w, dt) { var v = '_' + k, a = Math.exp(-w * dt), x = o[k] - to, u = (o[v] + w * x) * dt; o[v] = (o[v] - w * u) * a; o[k] = to + (x + u) * a; };
    function Bird(kind, o) {
      this.kind = kind; this.K = kind === 'chick' ? CHICK : HEN; this.o = o; this.x = o.x; this.yaw = o.yaw * D; this._yaw = 0; this.to = { yaw: o.yaw * D, x: o.x, low: 0, hy: 0, hp: 0, hr: 0, up: 0 };
      ['low', 'hy', 'hp', 'hr', 'up', 'flap', 'tail', 'run', 'gait'].forEach(function (k) { this[k] = 0; this['_' + k] = 0; }, this); this.step = 0; this.t = Math.random() * 9; this.blinkAt = 1 + Math.random() * 3; this.plan = []; this.wait = o.wait || 0; this.breath = Math.random() * 6;
    }
    var any = function (a, b) { return a + (b - a) * Math.random(); }, one = function (l) { return l[Math.floor(Math.random() * l.length)]; };
    // A few seconds of life at a time: [seconds, what changes].
    Bird.prototype.think = function () {
      var me = this, o = this.o, small = this.kind === 'chick', p = this.plan, r = Math.random(), say = function (s, w) { p.push([s, w]); }, look = function (n) { for (var i = 0; i < n; i++) say(any(0.7, 1.9), { hy: any(-52, 52) * D, hp: any(-6, 10) * D, hr: any(-9, 9) * D, up: any(0, 0.6) }); say(any(0.4, 0.9), { hy: 0, hp: 0, hr: 0, up: 0 }); };
      var peck = function () { say(small ? 0.3 : 0.62, { low: 0.84, hy: any(-14, 14) * D, hp: 0, hr: 0, up: 0 }); for (var i = 0, n = 2 + Math.floor(Math.random() * 3); i < n; i++) { say(small ? 0.13 : 0.2, { low: 1 }); say(any(0.16, small ? 0.3 : 0.5), { low: any(0.72, 0.86), hy: any(-16, 16) * D }); } say(small ? 0.35 : 0.75, { low: 0, hy: 0 }); };
      // Now and then she walks to another spot, on her own patch of grass; most of the time she faces us or half turns away.
      var go = function () { var x = any(o.from, o.till), d = x - me.x; if (Math.abs(d) < (small ? 0.5 : 0.7)) x = me.x + (me.x - o.from > o.till - me.x ? -1 : 1) * any(0.5, 0.9) * (o.till - o.from); x = clamp(x, o.from, o.till); d = x - me.x; var a = d > 0 ? any(-24, 6) : any(174, 204); say(0.05, { yaw: me.near(a * D), hy: 0, hp: 0, up: 0.2 }); say(small ? 0.3 : 0.6, {}); say(Math.abs(d) / o.pace + 0.25, { x: x, up: 0 }); };
      var turn = function () { say(any(0.6, 1), { yaw: me.near(one(small ? [-20, 200, -60, -120, 30] : [-18, -34, -62, 198, 214, 242, -90, 20, 160]) * D), hy: 0, up: 0.15 }); };
      if (r < 0.34) { peck(); if (Math.random() < 0.5) look(1); } else if (r < 0.62) look(1 + Math.floor(Math.random() * 2)); else if (r < 0.8) { go(); if (Math.random() < 0.6) peck(); } else if (r < 0.94) { turn(); look(1); } else say(0.7, { shake: 1 });
      say(any(small ? 0.5 : 1, small ? 1.6 : 2.8), {});
    };
    // The nearest way round to an angle.
    Bird.prototype.near = function (a) { while (a - this.yaw > PI) a -= 2 * PI; while (a - this.yaw < -PI) a += 2 * PI; return a; };
    Bird.prototype.live = function (dt) {
      var o = this.o, w = this.to, small = this.kind === 'chick', k; this.t += dt; this.wait -= dt;
      if (this.wait <= 0) { if (!this.plan.length) this.think(); var s = this.plan.shift(); this.wait = s[0]; for (k in s[1]) if (k === 'shake') this.shakeAt = this.t; else w[k] = s[1][k]; }
      var x0 = this.x, y0 = this.yaw, dx = clamp(w.x - this.x, -1, 1), pace = o.pace * clamp(Math.abs(dx) / 0.35, 0, 1) * (dx < 0 ? -1 : 1);
      glide(this, 'run', Math.abs(dx) > 0.01 ? pace : 0, 9, dt); this.x += this.run * dt; glide(this, 'yaw', w.yaw, small ? 6 : 3.3, dt);
      glide(this, 'low', w.low, small ? 17 : w.low === 1 || w.low > 0.7 && this.low > 0.65 ? 15 : 6.5, dt); glide(this, 'hy', w.hy, small ? 16 : 11, dt); glide(this, 'hp', w.hp, 9, dt); glide(this, 'hr', w.hr, 8, dt); glide(this, 'up', w.up, 7, dt);
      var sh = this.shakeAt !== undefined ? this.t - this.shakeAt : 9; this.flap = soft(sh / 0.12) * (1 - soft((sh - 0.55) / 0.3)); this.shiver = this.flap * SIN(this.t * 46);
      // Feet: as fast as she walks or turns; standing still they stand still.
      var way = Math.abs(this.x - x0) + Math.abs(this.yaw - y0) * (small ? 0.16 : 0.42), v = way / dt / o.pace; glide(this, 'gait', clamp(v * 1.5, 0, 1), 12, dt); this.step += way / (2 * this.K.stride) * PI * 1.05;
      if (this.gait < 0.05) this.step = mixv(this.step, Math.round(this.step / PI) * PI, 0.2);
      if (this.t > this.blinkAt + 0.16) this.blinkAt = this.t + any(1.6, 5);
    };
    Bird.prototype.pose = function (out) {
      var K = this.K, small = this.kind === 'chick', g = this.gait, st = this.step, low = this.low, up = this.up, br = SIN((this.t + this.breath) * (small ? 5 : 2.6)), bob = Math.abs(SIN(st)) * g * K.lift * 0.32, B = K.bend, hipY = -low * 0.06;
      var root = chain(move(this.x, 0, 0), ry(this.yaw)), m = [];
      var thrust = SIN(st * 2) * g;   // the head waits while the body walks on, and then catches up
      var body = chain(root, move(0, bob + hipY, 0), about(K.hip, chain(rz((-low * B[0] + up * 3) * D), rx(SIN(st) * g * 4 * D + this.shiver * 5 * D), size(1 + 0.004 * br, 1 + 0.012 * br, 1 + 0.014 * br + this.flap * 0.05))));
      m[BODY] = body; m[NECK] = mul(body, about(K.neck, chain(ry(this.hy * 0.32 + this.shiver * 0.12), rz((-low * B[1] + up * 7 + thrust * 7) * D)))); m[HEAD] = mul(m[NECK], about(K.head, chain(ry(this.hy * 0.68), rx(this.hr), rz(this.hp - (low * B[2] + up * 6 + thrust * 6) * D))));
      var b = this.t - this.blinkAt, shut = b > 0 && b < 0.16 ? 1 - 0.9 * SIN(PI * b / 0.16) : 1; m[EYES] = mul(m[HEAD], about([0, K.eye, 0], size(1, shut, 1)));
      [1, -1].forEach(function (s) {
        var f = this.flap, w = K.wing, i = s > 0 ? 0 : 1; m[WINGL + i] = mul(body, about([w[0], w[1], s * w[2]], chain(rx(-s * (f * (34 + 16 * SIN(this.t * 40)) + 1.2 * br + low * 5) * D), rz(-f * 8 * D))));
        // One foot forward while the other pushes back.
        var a = st + (s > 0 ? 0 : PI), fx = K.leg[0] + COS(a) * K.stride * g * 0.9, fy = Math.max(0, SIN(a)) * K.lift * g, foot = chain(root, move(fx, fy, s * K.leg[2]), rz(-fy * 1.1)); m[FOOTL + i] = foot;
        var h = mul(body, move(K.leg[0], K.leg[1], s * K.leg[2])), p = [foot[12] - foot[4] * 0, foot[13] + 0.05, foot[14]], d = [h[12] - p[0], h[13] - p[1], h[14] - p[2]];
        m[LEGL + i] = [1, 0, 0, 0, d[0], d[1], d[2], 0, 0, 0, 1, 0, p[0], p[1], p[2], 1];
      }, this);
      m[TAIL] = mul(body, about(K.tail, chain(rz((low * 12 - up * 3 + 1.5 * br) * D), ry((this.shiver * 14 + SIN(st) * g * 5) * D))));
      for (var i = 0; i < BONES; i++) for (var j = 0; j < 16; j++) out[i * 16 + j] = m[i][j]; return out;
    };

    var VS = 'attribute vec3 p,n,c;attribute vec4 b;uniform mat4 B[11];uniform vec4 view;uniform vec4 at;uniform float line;varying vec3 vn,vc;void main(){mat4 M=B[int(b.x+.5)]*(1.-b.z)+B[int(b.y+.5)]*b.z;vec4 q=M*vec4(p,1.);vec3 m=normalize((M*vec4(n,0.)).xyz);float s=view.z,k=view.w;vec3 e=vec3(q.x,q.y*s+q.z*k*-1.,q.z*s+q.y*k);vec3 f=vec3(m.x,m.y*s-m.z*k,m.z*s+m.y*k);vn=f;vc=c;vec2 o=e.xy*at.z;if(line>0.){o+=normalize(f.xy+1e-5)*line*b.w;}gl_Position=vec4((at.x+o.x)*view.x-1.,(at.y+o.y)*view.y-1.,at.w-e.z*.018+(line>0.?.0035:0.),1.);}';
    var FS = 'precision mediump float;varying vec3 vn,vc;uniform vec4 ink;void main(){if(ink.a>0.){gl_FragColor=ink;return;}vec3 n=normalize(vn);float l=dot(n,normalize(vec3(-.38,.72,.58)));vec3 c=vc*(.80+.24*smoothstep(-.45,.75,l));c+=(1.-c)*.10*smoothstep(.62,1.,l);c*=1.-.12*pow(1.-clamp(n.z,0.,1.),2.);gl_FragColor=vec4(c,1.);}';
    var SVS = 'attribute vec2 p;uniform vec4 view;uniform vec4 at;varying vec2 u;void main(){u=p;gl_Position=vec4((at.x+p.x*at.z)*view.x-1.,(at.y+p.y*at.w)*view.y-1.,.98,1.);}', SFS = 'precision mediump float;varying vec2 u;uniform vec4 ink;void main(){float d=length(u);gl_FragColor=ink*smoothstep(1.,.55,d);}';
    // at: the middle of its feet [x, y] in the scene; k: units of the scene for one unit of the model; from, till: how far it may walk (in its own units, from there).
    var YARD = [
      { kind: 'hen', look: WHITE, at: [1458, 424], k: 14.9, x: 0, yaw: 206, from: -1.3, till: 0.9, pace: 1.5, wait: 1.6 }, { kind: 'hen', look: BROWN, at: [1362, 446], k: 16.6, x: 0, yaw: -22, from: -1.4, till: 1.7, pace: 1.5, wait: 0.7 },
      { kind: 'chick', at: [1424, 458], k: 14.2, x: 0, yaw: 200, from: -0.7, till: 1.1, pace: 1.7, wait: 1.1 }, { kind: 'chick', at: [1456, 464], k: 14.2, x: 0, yaw: -25, from: -0.8, till: 1, pace: 1.7, wait: 2 }, { kind: 'chick', at: [1493, 459], k: 14.2, x: 0, yaw: 215, from: -1, till: 0.9, pace: 1.7, wait: 0.4 }];
    var BOX = [1276, 332, 262, 150], MODELS = null, FLOCK = null, clock = 0;
    function models() { return MODELS || (MODELS = { brown: henShape(BROWN), white: henShape(WHITE), chick: chickShape() }); }
    // canvas lies over BOX of the scene. alive() says whether it is still wanted, still() whether to hold for a moment (a menu is open, the tab is hidden).
    function start(canvas, opt) {
      var gl = null; try { gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power', preserveDrawingBuffer: !!opt.keep }); } catch (e) {} if (!gl) return null;
      var prog = function (v, f) { var p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (q) { var s = gl.createShader(q[0]); gl.shaderSource(s, q[1]); gl.compileShader(s); gl.attachShader(p, s); }); gl.linkProgram(p); return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null; };
      var P = prog(VS, FS), Q = prog(SVS, SFS); if (!P || !Q) return null;
      var L = function (p, n) { return gl.getUniformLocation(p, n); }, U = { B: L(P, 'B[0]') || L(P, 'B'), view: L(P, 'view'), at: L(P, 'at'), line: L(P, 'line'), ink: L(P, 'ink') }, R = { view: L(Q, 'view'), at: L(Q, 'at'), ink: L(Q, 'ink') }, A = ['p', 'n', 'c', 'b'].map(function (n) { return gl.getAttribLocation(P, n); }), AP = gl.getAttribLocation(Q, 'p');
      var set = models(), mesh = {}; Object.keys(set).forEach(function (k) { var v = gl.createBuffer(), i = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, v); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(set[k].v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(set[k].i), gl.STATIC_DRAW); mesh[k] = { v: v, i: i, n: set[k].i.length }; });
      var quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      var hatch = function () { return YARD.map(function (o) { var b = new Bird(o.kind, o); b.mesh = o.kind === 'chick' ? 'chick' : o.look === BROWN ? 'brown' : 'white'; b.ink = hex(o.kind === 'chick' ? '#a8650f' : o.look.line); return b; }); };
      // When the screen changes size a new canvas takes over, but they are the same birds, in the middle of whatever they were doing.
      var birds = opt.hand ? hatch() : FLOCK || (FLOCK = hatch()), bones = new Float32Array(BONES * 16), tilt = 13 * D, lost = false, first = true;
      canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); lost = true; if (opt.lost) opt.lost(); });
      var draw = function () {
        var W = canvas.width, H = canvas.height, s = W / BOX[2]; gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        var place = birds.map(function (b) { return [(b.o.at[0] - BOX[0]) * s, H - (b.o.at[1] - BOX[1]) * s, b.o.k * s]; });
        // Their shadows on the grass.
        gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.useProgram(Q); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(AP); gl.vertexAttribPointer(AP, 2, gl.FLOAT, false, 0, 0); gl.uniform4f(R.view, 2 / W, 2 / H, 0, 0);
        birds.forEach(function (b, i) { var q = place[i], small = b.kind === 'chick', c = Math.abs(COS(b.yaw)), wide = small ? 0.62 + 0.12 * c : 1.35 + 0.6 * c; gl.uniform4f(R.ink, 0.10 * 0.42, 0.30 * 0.42, 0.08 * 0.42, 0.42); gl.uniform4f(R.at, q[0] + (b.x + (small ? 0.05 : 0.15) * COS(b.yaw)) * q[2], q[1], wide * q[2], (small ? 0.2 : 0.42) * q[2]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); });
        gl.disableVertexAttribArray(AP); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.useProgram(P); gl.uniform4f(U.view, 2 / W, 2 / H, COS(tilt), SIN(tilt)); A.forEach(function (a) { gl.enableVertexAttribArray(a); });
        gl.enable(gl.CULL_FACE); gl.frontFace(gl.CCW);
        birds.forEach(function (b, i) {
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
    // Something big has just happened: heads up, a flutter, and a look round before they go on.
    function startle() { (FLOCK || []).forEach(function (b) { b.plan = [[any(0.7, 1.1), { hy: any(-40, 40) * D }], [any(0.5, 0.9), { hy: any(-30, 30) * D }], [0.6, { hy: 0, up: 0 }]]; b.wait = any(0.3, 0.5); b.to.low = 0; b.to.up = 1; b.to.hy = 0; b.to.x = b.x; b.shakeAt = b.t + any(0, 0.15); }); }
    return { start: start, startle: startle, box: BOX };
  })();
