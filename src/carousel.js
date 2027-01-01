  /* ---------- The carousel of the fair ----------
     It turns: four ponies with their riders go round on their poles, up and down, in front of the column from left to right and behind it back again, and the stripes of
     the roof go round with them. Drawn live on one small canvas. The pictures: fair-ride (column, ball and platform, which look the same from every side) and fair-riders
     (the ponies, each from the side, from the front and from behind), made by tools/art/fair. In calm mode and in Low devices mode the still picture stays. */
  var Carousel = (function () {
    // The place it takes in the scene, [x, y, wide, tall], and its measures in the scene's units: middle, the roof's tip, rim and half width, how far its edge hangs, the platform's top.
    var BOX = [1306, 200, 300, 244], CX = 1456.2, TIP = 227.5, RIM = 290.7, R = 133.8, HANG = 16.2, TOP = 406.6, RING = 90, TURN = 19, STRIPES = 14, PI = Math.PI;
    var CELL = [100, 104], ART = 2.6, HOME = 302;   // one pony picture in units, its points per unit, and where its top belongs when the pony is half way up
    function soft(a, b, x) { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
    function load(n, done) { var i = new Image(); i.onload = function () { if (i.decode) i.decode().then(done, done); else done(); }; i.src = 'bg/fair-' + n + '.webp'; return i; }
    function start(canvas, opt) {
      var g = canvas.getContext('2d'), k = canvas.width / BOX[2], left = 2, sheet, t = opt.t0 || 0, last = 0;
      if (!g) return false;
      var ready = function () { if (--left || !opt.alive()) return; sheet = sized(); paint(t); opt.ready(); requestAnimationFrame(tick); }, ride = load('ride', ready), riders = load('riders', ready);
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
      function pony(p) {
        var z = p.z, x = CX + RING * p.x, size = 0.965 + 0.075 * z, foot = TOP + 6.5 * Math.max(0, z), dim = soft(0.25, -0.75, z), wide = Math.abs(z), w = 5 * size;
        var pole = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); pole.addColorStop(0, '#ffdc78'); pole.addColorStop(0.5, '#ffd05a'); pole.addColorStop(1, '#dd9c34');
        g.fillStyle = pole; g.fillRect(x - w / 2, RIM - 8, w, foot - RIM + 8); if (dim) { g.fillStyle = 'rgba(44,22,84,' + 0.46 * dim + ')'; g.fillRect(x - w / 2, RIM - 8, w, foot - RIM + 8); }
        if (z > 0) { g.fillStyle = '#e39a2c'; g.beginPath(); g.ellipse(x, foot, w * 0.95, 1.5 * Math.min(1, z * 4), 0, 0, 7); g.fill(); }
        // Seen from the side it gets narrower as it turns; near the end of its way we see it from the front (on the left, coming) or from behind (on the right, going).
        var y = 372 + (HOME - 372) * size + 4.6 * Math.sin(p.up) - 1.5;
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
      function paint(t) {
        var turn = t / TURN * 2 * PI, all = [0, 1, 2, 3].map(function (n) { var a = turn + n * PI / 2; return { n: n, x: Math.sin(a), z: Math.cos(a), up: t * 2 * PI / 3.4 + n * 2.2 }; }).sort(function (a, b) { return a.z - b.z; });
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); g.setTransform(k, 0, 0, k, -BOX[0] * k, -BOX[1] * k); g.imageSmoothingQuality = 'high';
        all.forEach(function (p) { if (p.z <= 0) pony(p); });
        g.drawImage(ride, 1316, 208, 280, 230);
        all.forEach(function (p) { if (p.z > 0) pony(p); });
        roof(turn); g.drawImage(ride, 320, 0, 56, 62, 1316 + 320 * 280 / 694, 208, 56 * 280 / 694, 62 * 230 / 570);
      }
      function tick(now) { if (!opt.alive()) return; requestAnimationFrame(tick); if (last && opt.still()) { last = now; return; } if (last && now - last < 10.6) return; if (last) { t += Math.min(0.1, (now - last) / 1000); paint(t); } last = now; }
      if (opt.hand) opt.hand.paint = paint;
      return true;
    }
    return { start: start, box: BOX };
  })();
