  /* ---------- The carousel of the fair ----------
     It turns: four ponies with their riders go round on their poles, up and down, in front of the column from left to right and behind it back again, and the stripes of
     the roof go round with them. Drawn live on one small canvas. The ponies and the children are solid figures (toon.js), so they show every side as they turn; the
     picture fair-ride is the column, the ball and the platform, which look the same from every side. A tap makes it go faster for a while (push), and the children
     throw up their arms and squeal. Without 3D the ponies are pictures (fair-riders: each from the side, from the front and from behind). In calm mode and in Low
     devices mode the still picture stays. Pictures: tools/art/fair. */
  var Carousel = (function () {
    // The place it takes in the scene, [x, y, wide, tall], and its measures in the scene's units: middle, the roof's tip, rim and half width, how far its edge hangs, the platform's top.
    var BOX = [1306, 200, 300, 244], CX = 1456.2, TIP = 227.5, RIM = 290.7, R = 133.8, HANG = 16.2, TOP = 406.6, RING = 90, TURN = 19, STRIPES = 14, PI = Math.PI;
    var CELL = [100, 104], ART = 2.6, HOME = 302;   // one pony picture in units, its points per unit, and where its top belongs when the pony is half way up
    /* ----- A pony and its child ----- One unit is one of the scene's; x is ahead, y = 0 the soles of the hooves, and the pole goes through the middle. */
    var ALL = 0, PHEAD = 1, PTAIL = 2, CHEST = 3, FACE = 4, ARML = 5, ARMR = 6, HAIR = 7, MOUTH = 8, EYES = 9, TILT = 5 * PI / 180, shapes = null;
    var KIDS = [
      { coat: ['#e9c6a4', '#ffecd6'], saddle: '#ef3038', top: '#ef5a8c', sleeve: '#c23d72', legs: '#6a4fc0', skin: ['#eebb94', '#fbd9bb'], hair: '#c9772c', bow: '#ffd64d' },
      { coat: ['#6fb7e8', '#aee0ff'], saddle: '#ef4a6c', top: '#ffc83a', sleeve: '#dd9f22', legs: '#3f67c4', skin: ['#7a4a30', '#97623f'], hair: '#2b1a18', cap: '#3fbccc', visor: '#26899f', wave: true },
      { coat: ['#b195e6', '#dcc8ff'], saddle: '#35b4c4', top: '#4fbd7c', sleeve: '#2f8d59', legs: '#4a5a78', skin: ['#cf9468', '#e6b286'], hair: '#33202c', bow: '#ff86a8' },
      { coat: ['#78cfa8', '#b9f2da'], saddle: '#ff8f35', top: '#ee5a4c', sleeve: '#bb3632', legs: '#37457c', skin: ['#eeb48c', '#fbd2b0'], hair: '#e0a03a', cap: '#8264d8', visor: '#5f45b0' }];
    // The skins that are melted together take a while to work out, and are the same for all four: they are kept.
    var kept = {}, melt = function (name, eye, blobs, k, unit) { var L = kept[name] || (kept[name] = []), f = L.length ? null : Toon.melt(eye, blobs, k, unit), i = 0; return function (d) { return f ? (L[i++] = f(d)) : L[i++]; }; };
    function pair(c) {
      var S = new Toon.Shape(0.66), egg = Toon.egg, stick = Toon.stick, hex = Toon.hex, coat = Toon.fade(c.coat[0], c.coat[1], 8, 52), skin = Toon.fade(c.skin[0], c.skin[1], 62, 84), turn = function (d) { return Toon.rz(d * PI / 180); }, each = function (f) { f(1); f(-1); };
      // The pony: body and neck are one skin, the head another. Mane, ears, eyes, tail, four legs at a gallop, and the saddle.
      S.ball(36, 40, melt('body', [11, 41, 0], [[-5, 33, 0, 23, 11.8, 10.6], [-17, 34.5, 0, 11, 12, 11], [9, 35, 0, 11.5, 12, 10.2], [14.5, 43.5, 0, 8.6, 9, 7.4], [19.5, 51, 0, 7.2, 8.4, 5.9], [23.5, 57.5, 0, 6.4, 6.6, 5.2]], 0.12, 12), coat, function (p) { var w = Math.max(0, Math.min(1, (p[1] - 40) / 16)) * (p[0] > 6 ? 1 : 0); return [ALL, PHEAD, w * w * (3 - 2 * w)]; });
      S.ball(22, 26, melt('head', [29, 55.5, 0], [[27.5, 56.5, 0, 8, 7.4, 5.9], [37, 51.6, 0, 6.6, 5.4, 4.9], [32.5, 54, 0, 7, 6, 5.2]], 0.1, 6), coat, PHEAD);
      S.ball(20, 18, melt('mane', [17, 58, 0], [[26.5, 65, 0, 5.2, 2.6, 2], [20.5, 63.2, 0, 5.4, 4, 2.4], [14.6, 57, 0, 4.6, 6.6, 2.6], [10.6, 49, 0, 3.9, 6.4, 2.5]], 0.12, 7), Toon.fade('#ee9d22', '#ffc545', 42, 66), PHEAD);
      S.ball(20, 16, melt('tail', [-34, 30, 0], [[-30.5, 37.5, 0, 4, 3.6, 2.8], [-34, 31, 0, 3.9, 6, 3.1], [-35.8, 23, 0, 4.2, 6, 3.4], [-38.5, 17, 0, 4, 3.6, 2.8]], 0.14, 7), coat, PTAIL);
      S.ball(20, 26, egg([-3.5, 36.2, 0], [10.4, 9.6, 11.5]), Toon.fade(c.saddle, c.saddle, 0, 1), ALL);
      each(function (s) {
        S.ball(8, 10, egg([25, 66, s * 3.4], [1.9, 4.6, 1.4], turn(-8)), coat, PHEAD); S.ball(8, 10, egg([33.2, 56.4, s * 4.9], [1.7, 2.3, 1], Toon.ry(-s * 18 * PI / 180)), [0.13, 0.09, 0.14], PHEAD); S.ball(5, 6, egg([33.9, 57.3, s * 5.75], [0.55, 0.75, 0.35]), [1, 1, 1], PHEAD); S.ball(5, 6, egg([43.1, 52, s * 1.9], [0.5, 0.9, 0.7]), hex('#a8605c'), PHEAD);
        var d = s > 0 ? 0 : 3.2, z = s * 5.4; S.ball(10, 14, stick([9.5 - d * 0.3, 27, z], [14.5 - d, 15, z], 5.6, 3.7), coat, ALL); S.ball(10, 14, stick([14.5 - d, 15, z], [18.6 - d, 5, z], 3.7, 3.9), coat, ALL); S.ball(10, 14, stick([-20 + d * 0.3, 27, z], [-21 + d * 0.7, 15, z], 6.6, 4), coat, ALL); S.ball(10, 14, stick([-21 + d * 0.7, 15, z], [-24 + d, 4.6, z], 4, 4.2), coat, ALL);
      });
      // The child: trousers astride, a jumper, two arms, a round head.
      var legs = hex(c.legs), top = Toon.fade(c.sleeve, c.top, 44, 58), sleeve = hex(c.sleeve), hair = hex(c.hair);
      S.ball(14, 18, egg([-5, 46.5, 0], [5.8, 4.6, 7.2]), legs, ALL); S.ball(18, 20, melt('chest', [-5, 54, 0], [[-5, 51, 0, 5.7, 6, 6.6], [-5.6, 59, 0, 5, 6.4, 6]], 0.14, 6), top, CHEST); S.ball(8, 12, stick([-5.4, 63, 0], [-5.2, 69, 0], 2.5, 2.5), skin, CHEST);
      each(function (s) {
        S.ball(9, 12, stick([-4.5, 46.6, s * 4.8], [3.4, 44.2, s * 11.2], 3.7, 3.2), legs, ALL); S.ball(9, 12, stick([3.4, 44.2, s * 11.2], [2.2, 35.2, s * 12.6], 3.2, 2.8), legs, ALL); S.ball(8, 12, egg([4, 33.4, s * 12.7], [4.2, 2.4, 2.5]), hex('#3b2436'), ALL);
        var arm = s > 0 ? ARML : ARMR; S.ball(9, 12, stick([-5, 61.5, s * 5.8], [0.5, 55.8, s * 8], 2.7, 2.4), sleeve, arm); S.ball(9, 12, stick([0.5, 55.8, s * 8], [6, 57.6, s * 4.6], 2.4, 2.2), sleeve, arm); S.ball(8, 10, egg([7.6, 58, s * 3.8], [2.7, 2.7, 2.6]), skin, arm);
      });
      S.ball(22, 26, egg([-5, 77, 0], [8.7, 8.8, 8.3]), skin, FACE); each(function (s) { S.ball(8, 10, egg([2.9, 78, s * 3.3], [0.8, 1.7, 1.15], Toon.ry(-s * 22 * PI / 180)), [0.16, 0.1, 0.13], EYES); S.ball(6, 8, egg([2.1, 74.4, s * 4.9], [0.6, 1.3, 1.6], Toon.ry(-s * 34 * PI / 180)), hex('#f08a7a'), FACE); });
      S.ball(8, 14, function (d) { var q = egg([3.1, 72.9, 0], [0.8, 0.7, 2.5])(d); q[0][1] += 0.24 * q[0][2] * q[0][2]; return q; }, hex('#8e2f35'), MOUTH);
      if (c.cap) {
        S.ball(14, 20, egg([-6.6, 76.6, 0], [8.5, 6.2, 8.8]), hair, FACE); S.ball(16, 24, function (d) { var q = egg([-5.2, 80, 0], [9.5, 7.4, 9.3])(d); if (q[0][1] < 80) { q[0][1] = 80 - (80 - q[0][1]) * 0.12; q[1] = [0, -1, 0]; } return q; }, hex(c.cap), FACE);
        S.ball(8, 16, egg([3.6, 80.2, 0], [7, 1.1, 6.6], turn(-6)), hex(c.visor), FACE);
      } else {
        // Hair: a cap of it, open over the face, and a pony tail with a bow.
        S.ball(22, 28, function (d) { var q = egg([-6, 78.4, 0], [9.5, 9, 9.2])(d), e = (q[0][0] - 1.2) * 0.9 - (q[0][1] - 81.5) * 1.15; if (e > 0) { q[0][0] -= e * 0.62; } return q; }, hair, FACE);
        S.ball(14, 16, melt('hair', [-17.5, 79, 0], [[-15.8, 82, 0, 3.6, 3.2, 2.8], [-18.6, 77.5, 0, 3.4, 4.6, 2.9], [-18.2, 71.5, 0, 2.3, 4.2, 2]], 0.14, 5), hair, HAIR); each(function (s) { S.ball(7, 9, egg([-14.2, 84.6, s * 2.5], [1.6, 2.5, 2.7], Toon.rx(s * 30 * PI / 180)), hex(c.bow), FACE); });
      }
      return S;
    }
    function models() { return shapes || (shapes = KIDS.map(pair)); }
    // How it all stands at a moment. o: { way (which way it looks, 0: to the right), t, n, e (how wild the ride is, 0 to 1) }.
    function bones(o) {
      var T = Toon, D = PI / 180, sin = Math.sin, t = o.t, n = o.n, e = o.e, c = KIDS[n], at = function (p, m) { return T.about(p, m); }, m = [], all = T.chain(T.ry(o.way), T.rz((1.6 * sin(o.up + 1.2) * (1 - e) + 4.5 * e * sin(o.up + 1.2)) * D)), sway = sin(t * 1.3 + n * 2), q;
      m[ALL] = all; m[PHEAD] = T.mul(all, at([14, 42, 0], T.rz((1.6 * sin(o.up + 2.2) + 3 * e * sin(o.up * 2)) * D))); m[PTAIL] = T.mul(all, at([-30, 38, 0], T.chain(T.rz((-14 * e + 3 * sin(t * 2 + n) + 6 * e * sin(t * 11 + n)) * D), T.ry((5 * sway + 8 * e * sin(t * 9)) * D))));
      // Leaning back when it flies, and looking about when it does not.
      m[CHEST] = T.mul(all, at([-5, 46, 0], T.chain(T.rz((1.5 * sway + 9 * e + 2 * e * sin(t * 13 + n)) * D), T.rx(2 * sway * (1 - e) * D))));
      var look = 24 * D * Math.pow(Math.max(0, sin(t * 0.5 + n * 1.9)), 4) - 24 * D * Math.pow(Math.max(0, -sin(t * 0.43 + n * 2.6)), 4);
      m[FACE] = T.mul(m[CHEST], at([-5.2, 68, 0], T.chain(T.ry(look * (1 - e)), T.rz((6 * e + 2.5 * e * sin(t * 15 + n * 2)) * D), T.rx((3 * sway * (1 - e) + 5 * e * sin(t * 12 + n)) * D))));
      m[HAIR] = T.mul(m[FACE], at([-14, 82, 0], T.rz((4 * sin(t * 2.1 + n) - 46 * e + 9 * e * sin(t * 14 + n)) * D)));
      var bl = (t + n * 1.3) % 3.9, shut = bl < 0.15 ? Math.max(0.12, 1 - sin(PI * bl / 0.15)) : 1; m[EYES] = T.mul(m[FACE], at([2.9, 78, 0], T.size(1, shut * (1 + 0.35 * e), 1 + 0.12 * e)));
      var open = e * (0.8 + 0.2 * sin(t * 17 + n * 2)); m[MOUTH] = T.mul(m[FACE], at([3, 73.6, 0], T.size(1.05, 1 + 3.6 * open, 1 + 0.35 * open)));
      // Both hands hold on; when it goes fast they fly up. One of the boys waves all the time.
      [[ARML, 1], [ARMR, -1]].forEach(function (a) { q = a[1] > 0 ? 0 : 1.7; var up = e, w = 14 * e * sin(t * 12 + n + q); if (c.wave && a[1] > 0) { up = Math.max(e, 0.86); w += 10 * (1 - e) * sin(t * 3.4); } m[a[0]] = T.mul(m[CHEST], at([-5, 61.5, a[1] * 5.8], T.chain(T.rx(a[1] * 42 * up * D), T.rz((94 * up + w * (up > 0.3 ? 1 : 0)) * D), T.size(1 + 0.26 * up, 1 + 0.26 * up, 1 + 0.1 * up)))); });
      return m;
    }

    function soft(a, b, x) { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
    function load(n, done) { var i = new Image(); i.onload = function () { if (i.decode) i.decode().then(done, done); else done(); }; i.src = 'bg/fair-' + n + '.webp'; return i; }
    // 2 D stands in where there is no 3D: see flat below.
    function start(canvas, opt) {
      var k = canvas.width / BOX[2], t = opt.t0 || 0, last = 0, rush = 1, hold = 0, goal = 1, spin = (t / TURN * 2 * PI) % (2 * PI), rise = 2 * PI * t / 3.4, seen = [], st = opt.flat ? null : Toon.stage(canvas, models(), opt.keep), draw = null, base;
      if (st) { var ride = load('ride', function () { if (!opt.alive()) return; base = st.image(ride); draw = solid; go(); }); st.onlost = function () { draw = null; if (opt.lost) opt.lost(); }; }
      else { draw = flat(canvas, k, function () { if (opt.alive()) go(); }); if (!draw) return false; }
      function go() { paint(); opt.ready(); requestAnimationFrame(tick); }
      // Where one pony is: its place across, how big, the height of its hooves, and how much in the shade.
      function spot(p) { var z = p.z, size = 0.965 + 0.075 * z, x = CX + RING * p.x, y = 372 + (HOME - 372) * size + (4.6 + 1.6 * p.e) * Math.sin(p.up) - 1.5; seen[p.n] = [x, y + 22 * size, z]; return { x: x, y: y, size: size, foot: TOP + 6.5 * Math.max(0, z), dim: soft(0.25, -0.75, z) }; }
      /* All of it by the graphics card, back to front: the far ponies, the column with the platform, the near ones, and the roof. */
      var X = function (x) { return (x - BOX[0]) * k; }, Y = function (y) { return (y - BOX[1]) * k; }, NIGHT = [0.172, 0.086, 0.33], rgb = {}, ink = function (h) { return rgb[h] || (rgb[h] = Toon.hex(h)); };
      function tri(o, a, b, c) { [a, b, c].forEach(function (p) { o.push(X(p[0]), Y(p[1]), p[2][0], p[2][1], p[2][2], p[3] === undefined ? 1 : p[3]); }); }
      function solid(all) {
        st.clear();
        var one = function (p) {
          var q = spot(p), w = 2.5 * q.size, o = [], d = 0.46 * q.dim, c = function (h) { var v = ink(h); return [0, 1, 2].map(function (i) { return v[i] + (NIGHT[i] - v[i]) * d; }); }, l = c('#ffdc78'), m = c('#ffd05a'), r = c('#dd9c34'), y0 = RIM - 8;
          [[q.x - w, l, q.x, m], [q.x, m, q.x + w, r]].forEach(function (e) { tri(o, [e[0], y0, e[1]], [e[2], y0, e[3]], [e[0], q.foot, e[1]]); tri(o, [e[2], y0, e[3]], [e[2], q.foot, e[3]], [e[0], q.foot, e[1]]); });
          if (p.z > 0) for (var i = 0, h = 1.5 * Math.min(1, p.z * 4), v = ink('#e39a2c'); i < 14; i++) { var a = i / 14 * 2 * PI, b = (i + 1) / 14 * 2 * PI; tri(o, [q.x, q.foot, v], [q.x + 1.9 * w * Math.cos(a), q.foot + h * Math.sin(a), v], [q.x + 1.9 * w * Math.cos(b), q.foot + h * Math.sin(b), v]); }
          st.paper(o); st.over(); st.figure({ shape: p.n, bones: bones({ way: p.a, up: p.up, t: t, n: p.n, e: p.e }), x: X(q.x), y: Y(q.y + 96.5 * q.size), k: k * q.size, near: 0.05, tilt: TILT, dim: [NIGHT[0], NIGHT[1], NIGHT[2], d] });
        };
        all.forEach(function (p) { if (p.z <= 0) one(p); }); st.picture(base, X(1316), Y(208), 280 * k, 230 * k); all.forEach(function (p) { if (p.z > 0) one(p); });
        // The roof: its stripes go round, the light on it stays where it is.
        var A = 0.6, at = function (a) { a = Math.max(-PI / 2, Math.min(PI / 2, a)); return CX + R * Math.sin(A * a) / Math.sin(A * PI / 2); }, step = 2 * PI / STRIPES, o = [], full = at(step / 2) - at(-step / 2), n0 = Math.floor((-PI / 2 - spin) / step), lit = function (h, x) { var u = (x - CX + R) / (2 * R), a = u < 0.22 ? 0.16 * (1 - u / 0.22) : u > 0.7 ? 0.2 * (u - 0.7) / 0.3 : 0, v = ink(h); return [v[0] + (0.275 - v[0]) * a, v[1] + (0.118 - v[1]) * a, v[2] + (0.235 - v[2]) * a]; };
        for (var i = n0; spin + i * step < PI / 2; i++) {
          var a = at(spin + i * step), b = at(spin + (i + 1) * step), green = ((i % 2) + 2) % 2, h = HANG * Math.min(1, 0.35 + 0.75 * Math.sqrt((b - a) / full)) * Math.min(1, (b - a) / full * 5), c = green ? '#339588' : '#fee2b5', e = ink(green ? '#0b7e77' : '#fac692'), px = a, py = RIM - 0.2;
          if (b - a < 0.05) continue;
          tri(o, [CX, TIP, ink(c)], [a, RIM, lit(c, a)], [b, RIM, lit(c, b)]);
          for (var j = 1; j <= 12; j++) { var u = j / 12, x = a + (b - a) * (0.5 - 0.5 * Math.cos(PI * u) * (0.72 + 0.28 * Math.abs(Math.cos(PI * u)))), y = RIM + h * Math.pow(Math.sin(PI * u), 0.72); if (j === 12) { x = b; y = RIM - 0.2; } tri(o, [(a + b) / 2, RIM - 0.2, e], [px, py, e], [x, y, e]); px = x; py = y; }
        }
        st.paper(o); st.picture(base, X(1316 + 320 * 280 / 694), Y(208), 56 * 280 / 694 * k, 62 * 230 / 570 * k, [320 / 694, 0, 56 / 694, 62 / 570]);
      }
      function paint() { var e = soft(1.2, 3.2, rush), all = [0, 1, 2, 3].map(function (n) { var a = spin + n * PI / 2; return { n: n, a: a, e: e, x: Math.sin(a), z: Math.cos(a), up: rise + n * 2.2 }; }).sort(function (a, b) { return a.z - b.z; }); if (draw === solid) solid(all); else if (draw) draw(all, spin, spot); }
      function tick(now) { if (!opt.alive()) { if (st) st.end(); return; } if (!draw) return; requestAnimationFrame(tick); if (last && opt.still()) { last = now; return; } if (last && now - last < 10.6) return; if (last) { step(Math.min(0.1, (now - last) / 1000)); paint(); } last = now; }
      // It takes a moment to get going, holds that, and runs out slowly.
      function step(dt) { t += dt; hold -= dt; if (hold < 0) goal = 1; rush += (goal - rush) * (1 - Math.exp(-dt * (goal > rush ? 2.4 : 0.75))); spin = (spin + dt * 2 * PI / TURN * rush) % (2 * PI); rise += dt * 2 * PI / 3.4 * Math.sqrt(rush); }
      var me = { push: function () { goal = Math.min(7.5, hold > 0 ? goal + 1.6 : 4.6); hold = 4.2; return goal; }, heads: function () { return seen; }, rush: function () { return rush; }, step: step, paint: paint }; canvas.ride = me; if (opt.hand) opt.hand.me = me;
      return true;
    }
    // Without 3D: the ponies as pictures, on an ordinary canvas.
    function flat(canvas, k, ready) {
      var g = canvas.getContext('2d'), left = 2, sheet; if (!g) return null;
      var got = function () { if (--left) return; sheet = sized(); ready(); }, ride = load('ride', got), riders = load('riders', got);
      // The ponies at the size they have here, and a second time in the shade, for the far side.
      function sized() {
        var w = Math.round(CELL[0] * k * 1.05) * 3, h = Math.round(CELL[1] * k * 1.05) * 4, make = function (shade) {
          var c = document.createElement('canvas'), q = c.getContext('2d'); c.width = w; c.height = h; q.imageSmoothingQuality = 'high'; q.drawImage(riders, 0, 0, w, h);
          if (shade) { q.globalCompositeOperation = 'source-atop'; q.fillStyle = shade; q.fillRect(0, 0, w, h); } return c;
        };
        return { w: w / 3, h: h / 4, lit: make(), dim: make('rgba(44,22,84,.46)') };
      }
      function cell(n, view, x, y, wide, size, alpha, dim) {
        if (alpha <= 0) return;
        g.save(); g.translate(x, y); g.scale(wide * size, size); g.globalAlpha = alpha; g.drawImage(sheet.lit, view * sheet.w, n * sheet.h, sheet.w, sheet.h, -CELL[0] / 2, 0, CELL[0], CELL[1]);
        if (dim > 0) { g.globalAlpha = alpha * dim; g.drawImage(sheet.dim, view * sheet.w, n * sheet.h, sheet.w, sheet.h, -CELL[0] / 2, 0, CELL[0], CELL[1]); } g.restore();
      }
      function pony(p, q) {
        var z = p.z, x = q.x, size = q.size, foot = q.foot, dim = q.dim, wide = Math.abs(z), w = 5 * size, y = q.y;
        var pole = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); pole.addColorStop(0, '#ffdc78'); pole.addColorStop(0.5, '#ffd05a'); pole.addColorStop(1, '#dd9c34');
        g.fillStyle = pole; g.fillRect(x - w / 2, RIM - 8, w, foot - RIM + 8); if (dim) { g.fillStyle = 'rgba(44,22,84,' + 0.46 * dim + ')'; g.fillRect(x - w / 2, RIM - 8, w, foot - RIM + 8); }
        if (z > 0) { g.fillStyle = '#e39a2c'; g.beginPath(); g.ellipse(x, foot, w * 0.95, 1.5 * Math.min(1, z * 4), 0, 0, 7); g.fill(); }
        // Seen from the side it gets narrower as it turns; near the end of its way we see it from the front (on the left, coming) or from behind (on the right, going).
        cell(p.n, 0, x, y, (z < 0 ? -1 : 1) * Math.max(0.26, wide), size, soft(0.26, 0.33, wide), dim); cell(p.n, p.x < 0 ? 1 : 2, x, y, 0.9 + 0.1 * Math.abs(p.x), size, 1 - soft(0.3, 0.38, wide), dim);
      }
      function roof(turn) {
        var A = 0.6, at = function (a) { a = Math.max(-PI / 2, Math.min(PI / 2, a)); return CX + R * Math.sin(A * a) / Math.sin(A * PI / 2); }, step = 2 * PI / STRIPES, i, n0 = Math.floor((-PI / 2 - turn) / step), full = at(step / 2) - at(-step / 2);
        g.fillStyle = '#fee2b5'; g.beginPath(); g.moveTo(CX, TIP); g.lineTo(CX - R, RIM); g.lineTo(CX + R, RIM); g.closePath(); g.fill();
        for (i = n0; turn + i * step < PI / 2; i++) {
          var a = at(turn + i * step), b = at(turn + (i + 1) * step), green = ((i % 2) + 2) % 2, h = HANG * Math.min(1, 0.35 + 0.75 * Math.sqrt((b - a) / full)) * Math.min(1, (b - a) / full * 5), m = (b - a) / 2;
          if (b - a < 0.05) continue;
          if (green) { g.fillStyle = '#339588'; g.beginPath(); g.moveTo(CX, TIP); g.lineTo(a, RIM); g.lineTo(b, RIM); g.closePath(); g.fill(); }
          g.fillStyle = green ? '#0b7e77' : '#fac692'; g.beginPath(); g.moveTo(a, RIM - 0.2); g.bezierCurveTo(a + m * 0.22, RIM + h * 0.72, a + m * 0.55, RIM + h, a + m, RIM + h); g.bezierCurveTo(b - m * 0.55, RIM + h, b - m * 0.22, RIM + h * 0.72, b, RIM - 0.2); g.closePath(); g.fill();
        }
        // The light stays where it is.
        var l = g.createLinearGradient(CX - R, 0, CX + R, 0); l.addColorStop(0, 'rgba(70,30,60,.16)'); l.addColorStop(0.22, 'rgba(70,30,60,0)'); l.addColorStop(0.7, 'rgba(70,30,60,0)'); l.addColorStop(1, 'rgba(70,30,60,.2)');
        g.fillStyle = l; g.beginPath(); g.moveTo(CX, TIP); g.lineTo(CX - R, RIM); g.lineTo(CX + R, RIM); g.closePath(); g.fill();
      }
      return function (all, turn, spot) {
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); g.setTransform(k, 0, 0, k, -BOX[0] * k, -BOX[1] * k); g.imageSmoothingQuality = 'high';
        all.forEach(function (p) { if (p.z <= 0) pony(p, spot(p)); });
        g.drawImage(ride, 1316, 208, 280, 230);
        all.forEach(function (p) { if (p.z > 0) pony(p, spot(p)); });
        roof(turn); g.drawImage(ride, 320, 0, 56, 62, 1316 + 320 * 280 / 694, 208, 56 * 280 / 694, 62 * 230 / 570);
      };
    }
    return { start: start, box: BOX, models: models, bones: bones, kids: KIDS };
  })();
