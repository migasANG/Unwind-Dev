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
    var HEN = { hip: [0.2, 0.95, 0], neck: [0.85, 2.1, 0], head: [1.22, 2.9, 0], wing: [0.75, 2.3, 0.95], tail: [-1.0, 1.95, 0], eye: 3.4, leg: [0.25, 0.8, 0.46], bend: [40, 50, -16], stride: 0.56, lift: 0.36 };
    var CHICK = { hip: [0, 0.4, 0], neck: [0.1, 0.75, 0], head: [0.25, 1.0, 0], wing: [0.15, 0.85, 0.45], tail: [0, 0, 0], eye: 1.35, leg: [0.04, 0.34, 0.2], bend: [38, 42, -10], stride: 0.2, lift: 0.16 };

    /* ---- How they live. Everything they do is a wish (where to go, where to look, how low to bend), and springs carry it out, so no movement starts or stops with a
       jerk. They walk on their own feet: a foot stays exactly where it stands until the body has gone too far from it; then it is lifted, swung ahead and put down,
       never two at once. They keep out of each other's way, and the chicks run after the brown hen. Places are in units of their own model: X to the right, Z towards us. ---- */
    var TILT = 17 * D, GROUND = SIN(TILT), any = function (a, b) { return a + (b - a) * Math.random(); }, one = function (l) { return l[Math.floor(Math.random() * l.length)]; };
    var glide = function (o, k, to, w, dt) { var v = '_' + k, a = Math.exp(-w * dt), x = o[k] - to, u = (o[v] + w * x) * dt; o[v] = (o[v] - w * u) * a; o[k] = to + (x + u) * a; };
    // The grass where they live, in the scene: free of the crates on the left and the bales on the right.
    var inYard = function (x, y) { return y > 436 && y < 480 && x > 1262 + (y < 446 ? 62 : 0) && x < 1502 - (y < 447 ? 26 : 0); };
    function Bird(kind, o, flock) {
      this.kind = kind; this.small = kind === 'chick'; this.K = this.small ? CHICK : HEN; this.o = o; this.k = o.k; this.flock = flock; this.to = { low: 0, hy: 0, hp: 0, hr: 0, up: 0 };
      ['yaw', 'low', 'hy', 'hp', 'hr', 'up', 'run', 'bob'].forEach(function (k) { this[k] = 0; this['_' + k] = 0; }, this);
      this.t = Math.random() * 9; this.blinkAt = 1 + Math.random() * 3; this.plan = []; this.wait = o.wait || 0; this.breath = Math.random() * 6; this.flap = this.shiver = 0; this.put(o.at[0], o.at[1], o.yaw * D);
    }
    Bird.prototype.put = function (x, y, yaw) { this.X = x / this.k; this.Z = y / this.k / GROUND; this.yaw = this.face = yaw; this.goal = null; this.feet = [1, -1].map(function (s) { var r = this.rest(s, 0, 0); return { x: r[0], z: r[1], yaw: yaw, up: 0, u: -1 }; }, this); };
    Bird.prototype.spot = function () { return [this.X * this.k, this.Z * this.k * GROUND]; };
    // Where a foot belongs under the body, so many units further along.
    Bird.prototype.rest = function (s, dx, dz) { var l = this.K.leg, c = COS(this.yaw), n = SIN(this.yaw); return [this.X + dx + l[0] * c + s * l[2] * n, this.Z + dz - l[0] * n + s * l[2] * c]; };
    Bird.prototype.near = function (a) { while (a - this.yaw > PI) a -= 2 * PI; while (a - this.yaw < -PI) a += 2 * PI; return a; };
    // Is there room for me at this place of the scene? Side by side they need more of it than one behind the other.
    Bird.prototype.room = function (x, y) { var me = this; return inYard(x, y) && !this.flock.some(function (b) { if (b === me) return false; var q = b.goal && !b.small ? [b.goal[0], b.goal[1]] : b.spot(), w = me.small ? b.small ? 15 : 34 : b.small ? 30 : 74; return Math.hypot((x - q[0]) / w, (y - q[1]) / (me.small ? 9 : b.small ? 15 : 30)) < 1; }); };
    Bird.prototype.think = function () {
      var me = this, small = this.small, p = this.plan, r = Math.random(), say = function (s, w) { p.push([s, w]); }, here = this.spot();
      var look = function (n) { for (var i = 0; i < n; i++) say(any(0.7, 1.8), { hy: any(-50, 50) * D, hp: any(-5, 9) * D, hr: any(-8, 8) * D, up: any(0, 0.6) }); say(any(0.3, 0.7), { hy: 0, hp: 0, hr: 0, up: 0 }); };
      var peck = function () { say(small ? 0.45 : 0.8, { side: 1 }); say(small ? 0.3 : 0.6, { low: 0.82, hy: any(-10, 10) * D, hp: 0, hr: 0, up: 0 }); for (var i = 0, n = 2 + Math.floor(Math.random() * 3); i < n; i++) { say(small ? 0.13 : 0.2, { low: 1 }); say(any(0.16, small ? 0.3 : 0.5), { low: any(0.7, 0.84), hy: any(-12, 12) * D }); } say(small ? 0.35 : 0.7, { low: 0, hy: 0 }); };
      var walk = function (far) { for (var i = 0; i < 30; i++) { var x = any(1262, 1502), y = any(437, 479), d = Math.hypot(x - here[0], (y - here[1]) * 2); if (d > far * (1 - i / 40) && me.room(x, y)) { say(0, { goal: [x, y], up: 0.1, hy: 0, hp: 0, hr: 0, low: 0 }); return true; } } return false; };
      if (small) {
        // Near their mother, or off to her: each has a place of its own around her.
        var m = this.flock[this.o.mum], q = m.spot(), a = m.yaw + this.o.slot[0] * D, home = [q[0] + COS(a) * this.o.slot[1], q[1] - SIN(a) * this.o.slot[1] * 0.42];
        home[1] = clamp(home[1], 438, 479); home[0] = clamp(home[0], 1266, 1498);
        if (Math.hypot(home[0] - here[0], (home[1] - here[1]) * 2) > 30 && inYard(home[0], home[1])) { say(0, { goal: home, low: 0, hy: 0, up: 0 }); say(0.1, {}); return; }
        if (r < 0.5) peck(); else if (r < 0.72) look(1); else walk(14);
        say(any(0.3, 1), {}); return;
      }
      if (r < 0.55) { if (walk(60)) { if (Math.random() < 0.65) peck(); else say(0.8, { side: 1 }); } else look(1); } else if (r < 0.82) peck(); else look(1 + Math.floor(Math.random() * 2));
      say(any(0.4, 1.5), {});
    };
    // She turns to where we see her from the side, or nearly, so that it is plain that she picks at the ground; and never with her beak in someone else's feathers. No such place, no pecking.
    Bird.prototype.side = function () {
      var me = this, p = this.spot(), c = COS(this.yaw) < 0 ? 1 : 0, n, best = null;
      for (n = 0; n < 6 && best === null; n++) { var left = (n % 2 ? 1 - c : c), a = left ? any(186, 216) : any(-36, -6), t = [p[0] + COS(a * D) * 2.2 * this.k, p[1] - SIN(a * D) * 2.2 * this.k * GROUND]; if (!this.flock.some(function (b) { if (b === me) return false; var q = b.spot(); return Math.abs(t[0] - q[0]) < (b.small ? 16 : me.small ? 34 : 46) && Math.abs(t[1] - q[1]) < (b.small ? 7 : 20); })) best = a; }
      if (best === null) { this.plan = [[any(0.5, 1), {}]]; return; }
      this.face = this.near(best * D);
    };
    Bird.prototype.live = function (dt) {
      var w = this.to, small = this.small, K = this.K, me = this, k; this.t += dt;
      // On the way: turn towards the place, round whoever stands there, and walk as fast as she is facing it.
      var vx = 0, vz = 0, speed = 0;
      if (this.goal) {
        var p = this.spot(), gx = this.goal[0] - p[0], gy = (this.goal[1] - p[1]) / GROUND, d = Math.hypot(gx, gy), ax = gx / (d || 1), ay = gy / (d || 1);
        this.flock.forEach(function (b) { if (b === me || b.small && !small) return; var q = b.spot(), x = p[0] - q[0], y = (p[1] - q[1]) / GROUND, e = Math.hypot(x, y) || 1, R = small ? b.small ? 16 : 40 : 78; if (e < R) { var f = (R - e) / R * 1.5; ax += x / e * f - y / e * f * 0.5; ay += y / e * f + x / e * f * 0.5; } });
        if (d < (small ? 4 : 7) || (this.late += dt) > 9) { this.goal = null; this.wait = 0.15; } else { this.face = this.near(Math.atan2(-ay, ax)); var off = Math.abs(this.face - this.yaw); speed = this.o.pace * clamp(1.25 - off / 1.1, 0, 1) * clamp(d / (small ? 10 : 20), 0.35, 1); }
      } else { this.wait -= dt; if (this.wait <= 0) { if (!this.plan.length) this.think(); var s = this.plan.shift(); this.wait = s[0]; for (k in s[1]) if (k === 'side') this.side(); else if (k === 'goal') { this.goal = s[1][k]; this.late = 0; } else w[k] = s[1][k]; } }
      glide(this, 'run', speed, small ? 9 : 5.5, dt); glide(this, 'yaw', this.face, small ? 8 : 3.6, dt); vx = COS(this.yaw) * this.run; vz = -SIN(this.yaw) * this.run; this.X += vx * dt; this.Z += vz * dt;
      glide(this, 'low', w.low, small ? 17 : w.low === 1 || w.low > 0.65 && this.low > 0.62 ? 15 : 6.5, dt); glide(this, 'hy', w.hy, small ? 16 : 10, dt); glide(this, 'hp', w.hp, 9, dt); glide(this, 'hr', w.hr, 8, dt); glide(this, 'up', w.up, 7, dt);
      // The feet. T: how long one is in the air; ahead: how far in front of its place it comes down.
      var T = small ? 0.13 : 0.24, air = this.feet[0].u >= 0 ? 0 : this.feet[1].u >= 0 ? 1 : -1, v = Math.abs(this.run);
      if (air < 0) { var worst = -1, most = v > 0.15 ? K.stride * 0.42 : K.stride * 0.2; [1, -1].forEach(function (s2, i) { var f = me.feet[i], r = me.rest(s2, 0, 0), e = Math.hypot(r[0] - f.x, r[1] - f.z) + Math.abs(me.near(f.yaw) - me.yaw) * K.stride * 0.35 - (i === me.lastFoot ? K.stride * 0.12 : 0); if (e > most) { most = e; worst = i; } }); if (worst >= 0) { air = worst; var g = this.feet[air]; g.u = 0; g.fx = g.x; g.fz = g.z; g.fy = g.yaw; this.lastFoot = air; this.reach = Math.min(1, v / this.o.pace + 0.25); } }
      if (air >= 0) {
        var h = this.feet[air], lead = T * (1 - h.u) + (v > 0.1 ? K.stride / Math.max(v, this.o.pace * 0.5) * 0.52 : 0), to = this.rest(air ? -1 : 1, vx * lead, vz * lead); h.u = Math.min(1, h.u + dt / T); var e2 = soft(h.u);
        h.x = mixv(h.fx, to[0], e2); h.z = mixv(h.fz, to[1], e2); h.yaw = mixv(this.near(h.fy), this.yaw, e2); h.up = SIN(PI * Math.pow(h.u, 0.85)) * K.lift * this.reach; this.phase = h.u; if (h.u >= 1) { h.u = -1; h.up = 0; }
      }
      glide(this, 'bob', air >= 0 ? (air ? -1 : 1) * SIN(PI * clamp(this.phase, 0, 1)) * this.reach : 0, 22, dt);
      var sh = this.shakeAt !== undefined ? this.t - this.shakeAt : 9; this.flap = soft(sh / 0.12) * (1 - soft((sh - 0.5) / 0.3)); this.shiver = this.flap * SIN(this.t * 40);
      if (this.t > this.blinkAt + 0.16) this.blinkAt = this.t + any(1.6, 5);
    };
    Bird.prototype.pose = function (out) {
      var K = this.K, small = this.small, low = this.low, up = this.up, br = SIN((this.t + this.breath) * (small ? 5 : 2.6)), B = K.bend, m = [], pace = clamp(Math.abs(this.run) / this.o.pace, 0, 1), sway = this.bob;
      var root = ry(this.yaw);
      // Walking, the head goes ahead quickly and then waits, level, while the body comes after it.
      var u = this.feet[0].u >= 0 || this.feet[1].u >= 0 ? this.phase : 1, nod = pace * (u < 0.45 ? mixv(-1, 1, soft(u / 0.45)) : mixv(1, -1, (u - 0.45) / 0.55)) * (small ? 5 : 8);
      var body = chain(root, move(0, Math.abs(sway) * K.lift * 0.2 - low * 0.06, sway * K.leg[2] * -0.12), about(K.hip, chain(rz((-low * B[0] + up * 3 - pace * 3) * D), rx((sway * 3.5 + this.shiver * 4) * D), ry(sway * 2.5 * D), size(1 + 0.004 * br, 1 + 0.012 * br, 1 + 0.014 * br + this.flap * 0.04))));
      m[BODY] = body; m[NECK] = mul(body, about(K.neck, chain(ry(this.hy * 0.32 - sway * 2.5 * D), rz((-low * B[1] + up * 7 - nod) * D)))); m[HEAD] = mul(m[NECK], about(K.head, chain(ry(this.hy * 0.68), rx(this.hr - sway * 3.5 * D), rz(this.hp - (low * B[2] + up * 6 - nod - pace * 3) * D))));
      var b = this.t - this.blinkAt, shut = b > 0 && b < 0.16 ? 1 - 0.9 * SIN(PI * b / 0.16) : 1; m[EYES] = mul(m[HEAD], about([0, K.eye, 0], size(1, shut, 1)));
      [1, -1].forEach(function (s) {
        var f = this.flap, w = K.wing, i = s > 0 ? 0 : 1, q = this.feet[i]; m[WINGL + i] = mul(body, about([w[0], w[1], s * w[2]], chain(rx(-s * (f * (26 + 14 * SIN(this.t * 40)) + 1.2 * br + low * 4) * D), rz(-f * 6 * D))));
        var foot = chain(move(q.x - this.X, q.up, q.z - this.Z), ry(q.yaw), rz(-q.up / K.lift * 0.5)); m[FOOTL + i] = foot;
        var h = mul(body, move(K.leg[0], K.leg[1], s * K.leg[2])), p = [foot[12], foot[13] + 0.05, foot[14]], d = [h[12] - p[0], h[13] - p[1], h[14] - p[2]];
        m[LEGL + i] = [1, 0, 0, 0, d[0], d[1], d[2], 0, 0, 0, 1, 0, p[0], p[1], p[2], 1];
      }, this);
      m[TAIL] = mul(body, about(K.tail, chain(rz((low * 12 - up * 3 + 1.5 * br + Math.abs(sway) * 2) * D), ry((this.shiver * 10 - sway * 5) * D))));
      for (var i = 0; i < BONES; i++) for (var j = 0; j < 16; j++) out[i * 16 + j] = m[i][j]; return out;
    };

    var VS = 'attribute vec3 p,n,c;attribute vec4 b;uniform mat4 B[11];uniform vec4 view;uniform vec4 at;uniform float line;varying vec3 vn,vc;void main(){mat4 M=B[int(b.x+.5)]*(1.-b.z)+B[int(b.y+.5)]*b.z;vec4 q=M*vec4(p,1.);vec3 m=normalize((M*vec4(n,0.)).xyz);float s=view.z,k=view.w;vec3 e=vec3(q.x,q.y*s+q.z*k*-1.,q.z*s+q.y*k);vec3 f=vec3(m.x,m.y*s-m.z*k,m.z*s+m.y*k);vn=f;vc=c;vec2 o=e.xy*at.z;if(line>0.){o+=normalize(f.xy+1e-5)*line*b.w;}gl_Position=vec4((at.x+o.x)*view.x-1.,(at.y+o.y)*view.y-1.,at.w-e.z*.018+(line>0.?.0035:0.),1.);}';
    var FS = 'precision mediump float;varying vec3 vn,vc;uniform vec4 ink;void main(){if(ink.a>0.){gl_FragColor=ink;return;}vec3 n=normalize(vn);float l=dot(n,normalize(vec3(-.38,.72,.58)));vec3 c=vc*(.80+.24*smoothstep(-.45,.75,l));c+=(1.-c)*.10*smoothstep(.62,1.,l);c*=1.-.12*pow(1.-clamp(n.z,0.,1.),2.);gl_FragColor=vec4(c,1.);}';
    var SVS = 'attribute vec2 p;uniform vec4 view;uniform vec4 at;varying vec2 u;void main(){u=p;gl_Position=vec4((at.x+p.x*at.z)*view.x-1.,(at.y+p.y*at.w)*view.y-1.,.98,1.);}', SFS = 'precision mediump float;varying vec2 u;uniform vec4 ink;void main(){float d=length(u);gl_FragColor=ink*smoothstep(1.,.55,d);}';
    // at: the middle of its feet [x, y] in the scene; k: units of the scene for one unit of the model; slot: where a chick likes to be, seen from its mother [degrees, distance].
    var YARD = [
      { kind: 'hen', look: WHITE, at: [1452, 440], k: 15.2, yaw: 198, pace: 1.5, wait: 1.2 }, { kind: 'hen', look: BROWN, at: [1352, 452], k: 16.4, yaw: -20, pace: 1.5, wait: 0.5 },
      { kind: 'chick', mum: 1, slot: [150, 52], at: [1318, 470], k: 14.2, yaw: 15, pace: 2.5, wait: 0.9 }, { kind: 'chick', mum: 1, slot: [215, 46], at: [1398, 470], k: 14.2, yaw: -25, pace: 2.6, wait: 1.5 }, { kind: 'chick', mum: 1, slot: [180, 84], at: [1428, 476], k: 14.2, yaw: 210, pace: 2.7, wait: 0.3 }];
    var BOX = [1188, 346, 364, 148], MODELS = null, FLOCK = null, clock = 0;
    function models() { return MODELS || (MODELS = { brown: henShape(BROWN), white: henShape(WHITE), chick: chickShape() }); }
    // canvas lies over BOX of the scene. alive() says whether it is still wanted, still() whether to hold for a moment (a menu is open, the tab is hidden).
    function start(canvas, opt) {
      var gl = null; try { gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power', preserveDrawingBuffer: !!opt.keep }); } catch (e) {} if (!gl) return null;
      var prog = function (v, f) { var p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (q) { var s = gl.createShader(q[0]); gl.shaderSource(s, q[1]); gl.compileShader(s); gl.attachShader(p, s); }); gl.linkProgram(p); return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null; };
      var P = prog(VS, FS), Q = prog(SVS, SFS); if (!P || !Q) return null;
      var L = function (p, n) { return gl.getUniformLocation(p, n); }, U = { B: L(P, 'B[0]') || L(P, 'B'), view: L(P, 'view'), at: L(P, 'at'), line: L(P, 'line'), ink: L(P, 'ink') }, R = { view: L(Q, 'view'), at: L(Q, 'at'), ink: L(Q, 'ink') }, A = ['p', 'n', 'c', 'b'].map(function (n) { return gl.getAttribLocation(P, n); }), AP = gl.getAttribLocation(Q, 'p');
      var set = models(), mesh = {}; Object.keys(set).forEach(function (k) { var v = gl.createBuffer(), i = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, v); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(set[k].v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(set[k].i), gl.STATIC_DRAW); mesh[k] = { v: v, i: i, n: set[k].i.length }; });
      var quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      var hatch = function () { var flock = []; YARD.forEach(function (o) { var b = new Bird(o.kind, o, flock); b.mesh = o.kind === 'chick' ? 'chick' : o.look === BROWN ? 'brown' : 'white'; b.ink = hex(o.kind === 'chick' ? '#a8650f' : o.look.line); flock.push(b); }); return flock; };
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
    // Something big has just happened: heads up, a flutter, and a look round before they go on.
    function startle() { (FLOCK || []).forEach(function (b) { b.plan = [[any(0.7, 1.1), { hy: any(-40, 40) * D }], [any(0.5, 0.9), { hy: any(-30, 30) * D }], [0.6, { hy: 0, up: 0 }]]; b.wait = any(0.3, 0.5); b.goal = null; b.to.low = 0; b.to.up = 1; b.to.hy = 0; b.shakeAt = b.t + any(0, 0.15); }); }
    return { start: start, startle: startle, box: BOX };
  })();
