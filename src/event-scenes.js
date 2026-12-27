  // ---- The challenges' own backgrounds: Fowl Play's farm, Counter-Snipe's prison escape and Golden ticket's night fair ----
  // The farm and the fair are painted (bg/farm-scene.webp, bg/fair-scene.webp), with everything that moves lifted out of the
  // painting and drawn on top. The prison is drawn. Each scene is 1672 wide; the painting starts at y = 0, so there is
  // more sky above it. Tall screens see more sky, and pan across.
  var EVENT_SCENES = { farm: 1, prison: 1, fair: 1 };
  var EVENT_ART = { farm: ['scene-3', 'cock', 'cloud'], fair: ['scene-3', 'carousel', 'pony-a', 'pony-b', 'flag', 'cloud'] };
  var eventState = {};
  function eventReady(name) { return !EVENT_ART[name] || eventState[name] === 'ok'; }
  // Loads a scene's pictures, so it can fade in whole. Calls back either way (without them, plain hills show instead).
  function eventLoad(name, done) {
    if (eventReady(name)) { if (done) done(); return; }
    var left = EVENT_ART[name].length, fin = false, end = function () { if (fin) return; fin = true; eventState[name] = 'ok'; if (done) done(); };
    EVENT_ART[name].forEach(function (n) {
      var img = new Image(), one = function () { if (--left === 0) end(); };
      img.onload = function () { if (img.decode) img.decode().then(one, one); else one(); }; img.onerror = one; img.src = 'bg/' + name + '-' + n + '.webp';
    });
    setTimeout(end, 6000);
  }
  // The sling's two cords and its pouch, for a pouch held at (px, py). The scene draws it at rest; a tap pulls it back.
  function slingBand(px, py) {
    var f = function (v) { return Math.round(v * 10) / 10; }, o = '', slack = Math.max(0, 1 - Math.sqrt(Math.pow(px - 452, 2) + Math.pow(py - 344, 2)) / 40), ang = Math.atan2(292 - py, 452 - px) * 180 / Math.PI + 90;
    [[411, 292, -1], [493, 290, 1]].forEach(function (t) {
      // Each cord hangs in a curve, and pulls straight as the pouch goes back. It is laid from two strands.
      var ex = px + t[2] * 13 * Math.cos(ang * Math.PI / 180), ey = py + t[2] * 13 * Math.sin(ang * Math.PI / 180), cx = (t[0] + ex) / 2 + t[2] * 13 * slack, cy = (t[1] + ey) / 2 + 13 * slack, d = 'M' + f(t[0]) + ' ' + f(t[1]) + 'Q' + f(cx) + ' ' + f(cy) + ' ' + f(ex) + ' ' + f(ey), hatch = '', n = Math.round(Math.sqrt(Math.pow(ex - t[0], 2) + Math.pow(ey - t[1], 2)) / 4.600);
      for (var i = 1; i < n; i++) { var u = i / n, v = 1 - u, x = v * v * t[0] + 2 * v * u * cx + u * u * ex, y = v * v * t[1] + 2 * v * u * cy + u * u * ey, dx = 2 * v * (cx - t[0]) + 2 * u * (ex - cx), dy = 2 * v * (cy - t[1]) + 2 * u * (ey - cy), l = Math.sqrt(dx * dx + dy * dy) || 1; dx /= l; dy /= l; hatch += 'M' + f(x - dy * 2.300 - dx * 1.500) + ' ' + f(y + dx * 2.300 - dy * 1.500) + 'L' + f(x + dy * 2.300 + dx * 1.500) + ' ' + f(y - dx * 2.300 + dy * 1.500); }
      o += '<path d="' + d + '" fill="none" stroke="#6f4a24" stroke-width="7.600" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="#e2bd80" stroke-width="5.200" stroke-linecap="round"/><path d="' + hatch + '" fill="none" stroke="#a87840" stroke-width="1.500" stroke-linecap="round"/>';
    });
    return o + '<g transform="translate(' + f(px) + ' ' + f(py) + ') rotate(' + f(ang) + ')"><path d="M-17-5Q0 1 17-5Q21 3 13 9Q0 15-13 9Q-21 3-17-5Z" fill="#5a2f1a"/><path d="M-14.500-3Q0 3 14.500-3Q17 3 11 7Q0 12-11 7Q-17 3-14.500-3Z" fill="#94532f"/><path d="M-11.500-.500Q0 4.500 11.500-.500Q9 5 0 6Q-9 5-11.500-.500Z" fill="#bf7a4a"/><circle cx="-14" cy="-2.500" r="2" fill="#2f170c"/><circle cx="14" cy="-2.500" r="2" fill="#2f170c"/></g>';
  }
  function eventScene(name) {
    var port = photoPortrait(), top = port ? -570 : -380, W = 1672, H = 560 - top, r = E.rng32({ farm: 41, prison: 87, fair: 129 }[name]);
    var f = function (v) { return Math.round(v * 10) / 10; }, R = function (a, b) { return a + r() * (b - a); };
    var at = function (x, y, k, inner, turn) { return '<g transform="translate(' + f(x) + ' ' + f(y) + ')' + (turn ? ' rotate(' + f(turn) + ')' : '') + ' scale(' + k + ')">' + inner + '</g>'; };
    var P = function (d, fill, more) { return '<path d="' + d + '" fill="' + fill + '"' + (more ? ' ' + more : '') + '/>'; };
    var line = function (d, col, w, more) { return P(d, 'none', 'stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (more ? ' ' + more : '')); };
    var C = function (x, y, q, fill, more) { return '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(q) + '" fill="' + fill + '"' + (more ? ' ' + more : '') + '/>'; };
    var box = function (x, y, w, h, fill, rx, more) { return '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" fill="' + fill + '"' + (rx ? ' rx="' + rx + '"' : '') + (more ? ' ' + more : '') + '/>'; };
    var glow = function (id, col, o) { return '<radialGradient id="' + id + '"><stop offset="0" stop-color="' + col + '" stop-opacity="' + o + '"/><stop offset=".3" stop-color="' + col + '" stop-opacity="' + o * 0.5 + '"/><stop offset=".62" stop-color="' + col + '" stop-opacity="' + o * 0.14 + '"/><stop offset="1" stop-color="' + col + '" stop-opacity="0"/></radialGradient>'; };
    var skyBox = function (id) { return box(0, top, W, H, 'url(#' + id + ')'); };
    // A puffy cloud with a shaded underside, drifting.
    var puff = function (x, y, k, light, shade, i) {
      var d = 'M-92 12C-116 8-114-22-88-22C-84-50-46-58-30-38C-16-72 36-70 44-36C66-50 96-34 90-10C116-8 114 12 92 12Z';
      return '<g class="pdrift" style="--a:' + (-50 - i * 14) + ';--b:' + (70 + i * 18) + ';animation-duration:' + (70 + i * 19) + 's;animation-delay:' + (-i * 27 - 9) + 's">' + at(x, y, k, P(d, light) + P('M-92 12C-112 9-112-10-98-16C-90 0-60-6-46-2C-20 8 10-4 34 0C60 4 84 0 102-8C110 2 106 12 92 12Z', shade)) + '</g>';
    };
    // Leaves in three tones: dark at the back and below, light where the sun catches them.
    var leaves = function (blobs, tones) {
      var o = '';
      [[0, 0, 1], [-0.1, -0.13, 0.86], [-0.2, -0.27, 0.6]].forEach(function (t, i) {
        blobs.forEach(function (b) {
          if (i === 2 && b[3]) return;
          // On a big crown the lightest leaves are a clump of small ones, not one round patch.
          if (i < 2 || b[2] < 30) { o += C(b[0] + t[0] * b[2], b[1] + t[1] * b[2], b[2] * t[2], tones[i]); return; }
          var lx = b[0] - b[2] * 0.2, ly = b[1] - b[2] * 0.3, d = 'M', n = 9;
          for (var q = 0; q < n; q++) { var a = q * Math.PI * 2 / n, rad = b[2] * (0.44 + 0.1 * Math.sin(q * 2.7 + b[0])); d += (q ? '' : f(lx + Math.cos(a) * rad) + ' ' + f(ly + Math.sin(a) * rad * 0.74)); var a3 = (q + 1) * Math.PI * 2 / n, ra = b[2] * (0.44 + 0.1 * Math.sin(((q + 1) % n) * 2.7 + b[0])); d += 'A' + f(b[2] * 0.17) + ' ' + f(b[2] * 0.16) + ' 0 0 1 ' + f(lx + Math.cos(a3) * ra) + ' ' + f(ly + Math.sin(a3) * ra * 0.74); }
          o += P(d + 'Z', tones[2]);
          for (q = 0; q < 4; q++) { var a4 = 0.5 + q * 0.62; o += line('M' + f(b[0] + Math.cos(a4) * b[2] * 0.52 - 7) + ' ' + f(b[1] + Math.sin(a4) * b[2] * 0.5) + 'q7 8 14 0', tones[2], 4, 'opacity=".6"'); }
        });
      });
      return o;
    };
    var tuft = function (x, y, k, col) { return at(x, y, k, P('M-12 0Q-14-14-20-20Q-8-16-5-4Q-5-20 0-28Q5-20 5-4Q9-16 20-20Q14-14 12 0Z', col)); };
    // One of the game's birds at rest. Its feet are looked up in the picture, so that y is exactly what it stands on.
    var still = function (color) {
      var cv = document.createElement('canvas'), keep = ctx; cv.width = 240; cv.height = 220; ctx = cv.getContext('2d'); ctx.scale(2, 2);
      try { drawBird(56, 58, 60, color, 1, false, 0); } finally { ctx = keep; }
      var foot = 100, d = null; try { d = cv.getContext('2d').getImageData(0, 0, 240, 220).data; } catch (e) {}
      if (d) for (var y = 219; y > 0; y--) { var n = 0; for (var x = 0; x < 240; x++) if (d[(y * 240 + x) * 4 + 3] > 120) n++; if (n > 3) { foot = (y + 1) / 2; break; } }
      return [cv.toDataURL(), foot];
    };
    var bird = function (x, y, k, color, flip) { var b = still(color); return '<g transform="translate(' + x + ' ' + y + ') scale(' + (flip ? -k : k) + ' ' + k + ')"><image href="' + b[0] + '" x="-56" y="' + f(-b[1]) + '" width="120" height="110"/></g>'; };
    var shade = function (x, y, a, b, col, o2) { return '<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="' + f(a) + '" ry="' + f(b) + '" fill="' + col + '" opacity="' + o2 + '"/>'; };
    var defs = '', o = '', i, j;
    var pic = function (n, x, y, w, h, more) { return '<image href="bg/' + name + '-' + n + '.webp" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" preserveAspectRatio="none"' + (more || '') + '/>'; };
    var drift = function (x, y, k, i2, w, h) { return '<g class="pdrift" style="--a:' + (-50 - i2 * 14) + ';--b:' + (70 + i2 * 18) + ';animation-duration:' + (70 + i2 * 19) + 's;animation-delay:' + (-i2 * 27 - 9) + 's">' + pic('cloud', x, y, w * k, h * k) + '</g>'; };
    if (name === 'farm') {
      defs = '<linearGradient id="fmS" gradientUnits="userSpaceOnUse" x1="0" y1="' + top + '" x2="0" y2="230"><stop offset="0" stop-color="#1a7be4"/><stop offset="' + f(-top / (230 - top) * 100) / 100 + '" stop-color="#2d9ffd"/><stop offset="1" stop-color="#a4e2ff"/></linearGradient>' + gradient('fmH', [[0, '#8fce5c'], [1, '#6db33c']]) + glow('fmL', '#fff8d2', 0.9) +
        gradient('fmA', [[0, '#9a6238'], [1, '#70401f']]) + gradient('fmC', [[0, '#c98247'], [1, '#a9693a']]) + gradient('fmD', [[0, '#b06f3d'], [1, '#8d5429']]) + '<linearGradient id="fmR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c8" stop-opacity=".34"/><stop offset="1" stop-color="#fff6c8" stop-opacity="0"/></linearGradient>';
      o += skyBox('fmS');
      // The sun, with slow, soft rays.
      var sx = 1130, sy = port ? -270 : -235;
      o += C(sx, sy, 330, 'url(#fmL)') + '<g class="glowpulse" style="animation-duration:7s">' + C(sx, sy, 100, 'url(#fmL)') + '</g>' + C(sx, sy, 48, '#fffbe2');
      o += drift(560, -330, 0.95, 0, 184, 72) + drift(330, -170, 0.7, 1, 184, 72) + drift(1330, -300, 1.15, 2, 184, 72) + drift(800, -110, 0.8, 3, 184, 72) + drift(1080, 24, 1, 4, 184, 72);
      if (port) o += drift(100, -520, 1.2, 5, 184, 72) + drift(900, -500, 1.05, 6, 184, 72) + drift(1450, -480, 0.8, 7, 184, 72);
      o += P('M0 260Q400 190 840 246T1672 220V464H0Z', 'url(#fmH)') + pic('scene-3', 0, -176, 1672, 750);
      // The mill's sails.
      var sail = '';
      for (i = 0; i < 4; i++) sail += '<g transform="rotate(' + (i * 90 + 28) + ' 853 121)">' + P('M856 14H882V99H856Z', '#fff7e8') + P('M869 14H882V99H869Z', '#fbe9d2') + line('M857 35H881M857 56.500H881M857 78H881M869 15V98', '#dd9a5f', 2.4) + P('M850 9Q854 5 857 9V101L855.500 118H850.500L850 101Z', 'url(#fmA)') + P('M850 9Q851 7 852.500 7V112H850.500Z', '#54301a', 'opacity=".55"') + '</g>';
      o += '<g class="xspin" style="animation-duration:24s">' + C(853, 121, 118, '#000', 'opacity="0"') + sail + C(853, 121, 7.6, '#5b3a1e') + C(853, 121, 3.8, '#b8743c') + '</g>';
      o += '<g class="sway" style="animation-duration:3.6s">' + pic('cock', 1392, 8, 74, 84) + '</g>';
      // The sling's rope: tied neatly round both prongs, with a leather pouch hanging between them.
      var tie = function (x, y, t) { var q2 = ''; for (var n = 0; n < 3; n++) q2 += line('M-11.500 ' + (n * 4.600 - 5) + 'Q0 ' + (n * 4.600 - 1.500) + ' 11.500 ' + (n * 4.600 - 5), '#6f4a24', 5.400) + line('M-11 ' + (n * 4.600 - 5) + 'Q0 ' + (n * 4.600 - 1.500) + ' 11 ' + (n * 4.600 - 5), '#e2bd80', 3.400) + line('M-6 ' + (n * 4.600 - 4.600) + 'l2.500 1.800M0 ' + (n * 4.600 - 4) + 'l2.500 1.500M6 ' + (n * 4.600 - 4.600) + 'l2 .8', '#a87840', 1.100); return '<g transform="translate(' + x + ' ' + y + ') rotate(' + t + ')">' + q2 + '</g>'; };
      o += '<g class="xband">' + slingBand(452, 344) + '</g>' + tie(411, 293, -6) + tie(493, 291, 14);
      // The tower of crates, stacked four high, with a bird at the very top.
      var crate = function (x, y, w, h, flip) {
        var b = 8, d2 = flip ? 'M' + (x + w - b - 3) + ' ' + (y + b + 3) + 'L' + (x + b + 3) + ' ' + (y + h - b - 3) : 'M' + (x + b + 3) + ' ' + (y + b + 3) + 'L' + (x + w - b - 3) + ' ' + (y + h - b - 3), t = box(x, y, w, h, 'url(#fmC)', 3) + box(x + b, y + b, w - b * 2, h - b * 2, 'url(#fmD)');
        for (var q = 1; q < 4; q++) t += line('M' + f(x + b) + ' ' + f(y + b + (h - b * 2) * q / 4) + 'h' + f(w - b * 2), '#7a4523', 1.800, 'opacity=".55"');
        t += line(d2, '#7a4523', 12.500) + line(d2, '#c98247', 9) + line(d2, '#e6a566', 2, 'opacity=".7" transform="translate(' + (flip ? -2 : 2) + ' -3)"');
        t += box(x, y, w, b, '#dd9a5c', 3) + box(x, y, w, 2.500, '#f4c083', 2) + box(x, y + h - b, w, b, '#a9693a', 3) + box(x, y + 2, b, h - 4, '#cf8a4e') + box(x + w - b, y + 2, b, h - 4, '#9d5f33') + box(x, y, w, h, 'none', 3, 'stroke="#6b3c1e" stroke-width="2"');
        [[4, 4], [w - 4, 4], [4, h - 4], [w - 4, h - 4]].forEach(function (n) { t += C(x + n[0], y + n[1], 1.700, '#5a3218'); });
        return t;
      };
      var beam = function (x, y, w) { return box(x, y, w, 15, '#b9753f', 4) + box(x, y, w, 5, '#f0b577', 3) + box(x, y, w, 15, 'none', 4, 'stroke="#6b3c1e" stroke-width="2"') + line('M' + (x + 24) + ' ' + (y + 9) + 'h' + f(w * 0.3) + 'M' + f(x + w * 0.6) + ' ' + (y + 10) + 'h' + f(w * 0.24), '#8d5429', 1.800); };
      o += shade(1216, 422, 172, 13, '#2f6a24', 0.45);
      for (i = 0; i < 4; i++) o += crate(1076 + i * 70, 352, 69, 68, i % 2);
      o += beam(1062, 338, 308);
      for (i = 0; i < 3; i++) o += crate(1102 + i * 76, 266, 75, 72, i % 2 === 0);
      o += beam(1090, 252, 252);
      for (i = 0; i < 2; i++) o += crate(1144 + i * 73, 184, 72, 68, i % 2);
      o += beam(1132, 171, 168) + crate(1184, 107, 64, 64, true);
      [[1070, 424], [1130, 428], [1215, 427], [1290, 428], [1362, 424]].forEach(function (g, n) { o += tuft(g[0], g[1], 0.55 + (n % 3) * 0.1, n % 2 ? '#6db43c' : '#5aa238'); });
      o += shade(1216, 108, 17, 3, '#4a2a12', 0.5) + '<g class="xhop">' + bird(1216, 109, 0.72, '#4b8fe0', true) + '</g>';
      // One more on the grass, by the eggs.
      o += shade(646, 447, 20, 4.500, '#2f6a24', 0.45) + '<g class="xhop" style="animation-delay:-2.600s;animation-duration:4.200s">' + bird(646, 448, 0.8, '#e8743b', true) + '</g>';
      // Two plump hens, like the painting's own, now with a proper tail. They never turn: they bob, look about and flutter.
      var hen = function (x, y, k, c, lag) {
        var tm = 'animation-delay:-' + lag + 's', feet = '';
        [22, 37].forEach(function (q) { feet += line('M' + q + '-12V-2', '#e8952a', 3.800) + line('M' + (q - 5) + ' 0L' + q + '-3L' + (q + 7) + ' 0M' + q + '-3L' + (q + 2) + ' 1', '#e8952a', 3); });
        var tail = P('M9-24C-4-26-15-34-18-46C-9-46 2-40 10-31Z', c[2]) + P('M8-30C-4-37-12-48-11-60C-2-57 8-46 13-35Z', c[1]) + P('M11-34C3-45 0-57 5-68C13-62 18-49 18-37Z', c[2]) + line('M4-30Q-6-35-12-42M9-37Q0-46-5-55M13-42Q8-52 7-61', c[3], 1.300, 'opacity=".6"');
        var body = P('M8-36C16-29 27-28 36-33C42-37 44-45 47-52L62-44C64-24 54-9 33-8C15-7 3-18 8-36Z', c[0]) + P('M7-27C9-15 20-8 33-8C50-9 60-20 62-36C54-22 44-17 32-17C20-17 11-20 7-27Z', c[1], 'opacity=".55"');
        var wing = '<g class="xflut" style="' + tm + '">' + P('M15-31C21-22 32-22 42-28C41-17 34-13 27-13C19-14 14-21 15-31Z', c[2]) + line('M20-23Q28-18 38-23', c[3], 1.300, 'opacity=".55"') + '</g>';
        var head = '<g class="xbobh" style="' + tm + '">' + P('M42-34C43-46 44-55 51-59C58-62 65-57 65-49C65-43 63-39 62-33C56-26 46-27 42-34Z', c[0]) + P('M46-57C42-62 45-68 50-65C50-71 57-72 58-66C63-69 67-63 63-57C58-61 51-61 46-57Z', '#e23a33') + P('M64-52L74-47L64-43Z', '#f5a524') + P('M64-47.500L74-47L64-43Z', '#d9861a') + P('M62-42C67-41 67-34 63-33C59-34 59-40 62-42Z', '#e23a33') + '<ellipse cx="57.500" cy="-50" rx="2.900" ry="3.600" fill="#2a1a16"/>' + C(58.600, -51.400, 1.100, '#fff') + '</g>';
        return shade(x + 30 * k, y + 1, 30 * k, 4.500 * k, '#2f6a24', 0.45) + '<g class="xhop" style="animation-duration:6.500s;' + tm + '">' + at(x, y, k, tail + feet + body + wing + head) + '</g>';
      };
      var chick = function (x, y, d) { return shade(x, y + 1, 10, 2.400, '#2f6a24', 0.4) + '<g class="xhop" style="animation-duration:' + d + 's;animation-delay:-' + d / 3 + 's">' + at(x, y, 0.82, line('M-3-6V0M4-6V0', '#e08a1e', 2) + P('M-11-13C-16-14-17-19-15-22C-12-20-10-18-8-17Z', '#f2bd2c') + '<ellipse cx="0" cy="-12" rx="11" ry="9" fill="#ffd94d"/>' + C(7, -22, 7.500, '#ffe26b') + P('M13-24L20-21.500L13-19Z', '#f08c1c') + C(9.500, -23, 1.500, '#2a1a16') + P('M-6-14Q0-17 5-12Q0-6-6-9Z', '#f2bd2c')) + '</g>'; };
      o += hen(1424, 428, 0.96, ['#fffaf0', '#ecdcc4', '#f3e2cb', '#c9ac86'], 2.500) + hen(1338, 447, 1.08, ['#dd6f2c', '#b34f1c', '#a3481c', '#6f2e10'], 0) + chick(1410, 462, 3.600) + chick(1436, 456, 4.700) + chick(1458, 466, 4.100);
      // The game's own birds on their way across, and feathers that come down after them.
      [['#e8743b', 32, -262, 5], ['#4b8fe0', 45, -318, 15], ['#f1c232', 57, -228, 31]].forEach(function (q) {
        o += '<g class="pbird" style="--fx:2160;animation-duration:' + q[1] + 's;animation-delay:' + (-q[3]) + 's"><g transform="translate(-240 ' + q[2] + ') scale(.6)"><svg width="120" height="110" viewBox="0 0 120 110" overflow="hidden"><image class="pstrip" href="' + photoBirdStrip(q[0]) + '" width="1440" height="110"/></svg></g></g>';
      });
      o += photoSheet('pfall', port ? 9 : 7, W, H, r, function (x, y, a, b) { return at(x, y + top, 0.5 + a * 0.4, P('M0-18Q9-6 4 12L0 20L-4 12Q-9-6 0-18Z', ['#fff', '#ffc9a4', '#bcdcff'][Math.floor(b * 3)]) + line('M0-10V24', '#b9a58c', 1.6), a * 360); }, '--g:70;animation-duration:46s');
    }

    if (name === 'fair') {
      defs = '<clipPath id="frV"><path d="M480 280H680V372H480Z"/></clipPath><linearGradient id="frS" gradientUnits="userSpaceOnUse" x1="0" y1="' + top + '" x2="0" y2="300"><stop offset="0" stop-color="#100f47"/><stop offset="' + f(-top / (300 - top) * 100) / 100 + '" stop-color="#212383"/><stop offset="1" stop-color="#9a4f96"/></linearGradient>' + gradient('frH', [[0, '#4b3f7c'], [1, '#a8685f']]) + gradient('frY', [[0, '#ffe27c'], [1, '#e79a24']]) + gradient('frP', [[0, '#ffd95c'], [1, '#e8a02c']], true) + gradient('frG', [[0, '#241a2f'], [1, '#54405c']], true) + glow('frL', '#ffd876', 0.8) + glow('frM', '#fff3c9', 0.55);
      o += skyBox('frS');
      var kinds = ['twinkle', 'twinkle b', 'twinkle c'], sky = [[], [], []];
      for (i = 0; i < (port ? 130 : 90); i++) sky[i % 3].push(C(R(0, W), top + r() * (-top + 20), R(0.8, 2.3), i % 7 ? '#fff' : '#ffe6b0'));
      sky.forEach(function (s, n) { o += '<g class="' + kinds[n] + '">' + s.join('') + '</g>'; });
      o += drift(200, -250, 0.9, 0, 230, 80) + drift(1240, -300, 1.05, 1, 230, 80) + drift(780, -170, 0.65, 2, 230, 80);
      if (port) o += drift(560, -470, 1.2, 3, 230, 80) + drift(1380, -500, 0.8, 4, 230, 80);
      // The moon, high up.
      var nx = 806, ny = port ? -300 : -262;
      o += '<g class="glowpulse" style="animation-duration:6s">' + C(nx, ny, 165, 'url(#frM)') + '</g>' + P('M' + (nx + 12) + ' ' + (ny - 52) + 'A54 54 0 1 0 ' + (nx + 50) + ' ' + (ny + 24) + 'A46 46 0 0 1 ' + (nx + 12) + ' ' + (ny - 52) + 'Z', '#fff0cd') + P('M' + (nx + 12) + ' ' + (ny - 52) + 'A54 54 0 0 0 ' + (nx - 22) + ' ' + (ny + 49) + 'A58 58 0 0 1 ' + (nx + 12) + ' ' + (ny - 52) + 'Z', '#ffffff', 'opacity=".35"');
      // Fireworks: a rocket climbs, flashes, and opens in two rings; its sparks glitter as they fall.
      [[330, -240, 118, '#ffd34d', '#ff7a5c', 0], [1130, -190, 132, '#ff7fb6', '#ffe3f0', 2.300], [590, -120, 92, '#6fe3d8', '#d8fff6', 4.300], [1440, -235, 108, '#8fb0ff', '#ffd34d', 6.100], [960, port ? -430 : -290, 104, '#c79bff', '#ffd9ff', 8.200]].concat(port ? [[420, -450, 120, '#ffa24d', '#fff0b8', 5.200]] : []).forEach(function (w) {
        var R0 = w[2], sty = 'animation-delay:' + (w[5] - 11) + 's', q, a1, ca, sa, s1 = C(0, 0, R0 * 1.100, '#000', 'opacity="0"'), s2 = C(0, 0, R0 * 1.150, '#000', 'opacity="0"');
        // Each spark is a drop that is thin at the centre and round at its tip.
        var ring = function (n, len, from, col, wd, off) { var t = ''; for (q = 0; q < n; q++) { a1 = q * 360 / n + off; t += '<g transform="rotate(' + f(a1) + ')">' + P('M' + f(from) + ' 0Q' + f(len * 0.75) + '-' + wd * 0.5 + ' ' + f(len) + '-' + wd + 'A' + wd + ' ' + wd + ' 0 0 1 ' + f(len) + ' ' + wd + 'Q' + f(len * 0.75) + ' ' + wd * 0.5 + ' ' + f(from) + ' 0Z', col) + C(len, 0, wd * 0.6, '#fffdf0') + '</g>'; } return t; };
        s1 += ring(20, R0 * 0.940, R0 * 0.420, w[3], 3.600, 0) + ring(20, R0 * 0.740, R0 * 0.360, w[3], 2.600, 9) + ring(12, R0 * 0.460, R0 * 0.120, w[4], 3, 4);
        for (q = 0; q < 34; q++) { a1 = R(0, 6.280); ca = R(0.350, 1.080) * R0; sa = R(1.300, 3); s2 += P('M0-' + f(sa * 2) + 'L' + f(sa * 0.500) + '-' + f(sa * 0.500) + 'L' + f(sa * 2) + ' 0L' + f(sa * 0.500) + ' ' + f(sa * 0.500) + 'L0 ' + f(sa * 2) + 'L-' + f(sa * 0.500) + ' ' + f(sa * 0.500) + 'L-' + f(sa * 2) + ' 0L-' + f(sa * 0.500) + '-' + f(sa * 0.500) + 'Z', q % 3 ? w[4] : '#fff8d8', 'transform="translate(' + f(Math.cos(a1) * ca) + ' ' + f(Math.sin(a1) * ca) + ')"'); }
        o += '<g class="xrocket" style="' + sty + '">' + at(w[0], w[1], 1, P('M-2.500 0Q0-7 2.500 0L1 46H-1Z', w[4]) + C(0, 0, 9, 'url(#frL)')) + '</g><g class="xflash" style="' + sty + '">' + C(w[0], w[1], R0 * 1.300, 'url(#frM)') + '</g><g class="xboom" style="' + sty + '">' + at(w[0], w[1], 1, s1) + '</g><g class="xglit" style="' + sty + '">' + at(w[0], w[1], 1, s2) + '</g>';
      });
      o += P('M0 300Q400 250 840 290T1672 270V464H0Z', 'url(#frH)') + pic('scene-3', 0, 0, 1672, 573);
      o += drift(436, 40, 1, 5, 230, 80);
      // Strings of lights: the wire hangs in a true curve between its hooks, and every bulb is the same, evenly spaced.
      var bulbs = [[], [], []], lamps = '', nth = 0;
      var hang = function (ax, ay, bx, by, sag, n) {
        var m = (ay + by) / 2 + sag * 2, cx = (ax + bx) / 2, X = function (u) { return (1 - u) * (1 - u) * ax + 2 * u * (1 - u) * cx + u * u * bx; }, Y = function (u) { return (1 - u) * (1 - u) * ay + 2 * u * (1 - u) * m + u * u * by; };
        lamps += line('M' + ax + ' ' + ay + 'Q' + cx + ' ' + m + ' ' + bx + ' ' + by, '#1d1233', 2.600);
        // Equal steps along the wire, not along the curve's own parameter.
        var pts = [], len = 0, q, px3 = ax, py3 = ay; for (q = 1; q <= 200; q++) { var x = X(q / 200), y = Y(q / 200); len += Math.sqrt((x - px3) * (x - px3) + (y - py3) * (y - py3)); pts.push([len, x, y]); px3 = x; py3 = y; }
        for (q = 0; q < n; q++) { var want = len * (q + 0.5) / n, hit = pts.filter(function (t) { return t[0] >= want; })[0]; var bx2 = hit[1], by2 = hit[2]; lamps += box(bx2 - 3, by2 - 0.500, 6, 6, '#3a2750', 1.500) + box(bx2 - 3, by2 + 2.500, 6, 1.300, '#6b5090') + P('M' + f(bx2 - 3) + ' ' + f(by2 + 5) + 'C' + f(bx2 - 9) + ' ' + f(by2 + 10) + ' ' + f(bx2 - 7) + ' ' + f(by2 + 20) + ' ' + f(bx2) + ' ' + f(by2 + 20) + 'C' + f(bx2 + 7) + ' ' + f(by2 + 20) + ' ' + f(bx2 + 9) + ' ' + f(by2 + 10) + ' ' + f(bx2 + 3) + ' ' + f(by2 + 5) + 'Z', '#ffcf4a', 'stroke="#e89a1e" stroke-width="1"') + '<ellipse cx="' + f(bx2) + '" cy="' + f(by2 + 13.500) + '" rx="3.600" ry="4.400" fill="#fff8d6"/>'; bulbs[nth++ % 3].push(C(bx2, by2 + 13, 24, 'url(#frL)')); }
      };
      hang(36, 158, 245, 76, 15, 6); hang(245, 76, 727, 166, 42, 13); hang(727, 166, 926, 172, 26, 6);
      o += box(921, 164, 10, 218, '#2a1c40', 3) + box(921, 164, 3, 218, '#5d4486', 2) + box(918, 160, 16, 7, '#3d2a5c', 3) + box(719, 158, 16, 7, '#3d2a5c', 3) + lamps;
      bulbs.forEach(function (b, n) { o += '<g class="' + kinds[n] + '">' + b.join('') + '</g>'; });
      // The big wheel, between the ticket booth and the carousel. Its frame turns; the cabins ride round and stay upright.
      var wx2 = 1112, wy2 = 146, wr = 146, wheel = C(wx2, wy2, wr + 14, '#000', 'opacity="0"'), rad = function (a, q) { return f(wx2 + Math.cos(a) * q) + ' ' + f(wy2 + Math.sin(a) * q); }, st6 = Math.PI / 6;
      o += shade(1112, 384, 130, 10, '#2a1436', 0.45);
      var frame = function (dx, col, hi, w) { return line('M' + (wx2 - 5 + dx) + ' ' + wy2 + 'L' + (wx2 - 86 + dx) + ' 382M' + (wx2 + 5 + dx) + ' ' + wy2 + 'L' + (wx2 + 86 + dx) + ' 382', col, w) + line('M' + (wx2 - 7 + dx) + ' ' + wy2 + 'L' + (wx2 - 88 + dx) + ' 380M' + (wx2 + 3 + dx) + ' ' + wy2 + 'L' + (wx2 + 84 + dx) + ' 380', hi, w * 0.250); };
      o += frame(9, '#3b2a5e', '#5b4690', 9);
      var zig = '', arms = '', arms2 = '';
      for (i = 0; i < 24; i++) zig += (i ? 'L' : 'M') + rad(i * st6 / 2, i % 2 ? wr * 0.860 : wr);
      for (i = 0; i < 12; i++) { arms += 'M' + rad(i * st6 - 0.035, 20) + 'L' + rad(i * st6 - 0.020, wr) + 'M' + rad(i * st6 + 0.035, 20) + 'L' + rad(i * st6 + 0.020, wr); arms2 += 'M' + rad(i * st6, wr * 0.500) + 'L' + rad(i * st6 + st6 / 2, wr * 0.860) + 'L' + rad(i * st6 + st6, wr * 0.500); }
      wheel += line(arms2, '#6f55ab', 2.200) + line(arms, '#e9d5f7', 2.400) + C(wx2, wy2, wr * 0.500, 'none', 'stroke="#8a6cc6" stroke-width="5"') + C(wx2, wy2, wr * 0.500, 'none', 'stroke="#cbb2ee" stroke-width="1.600"') + line(zig + 'Z', '#a88ad8', 2.600) + C(wx2, wy2, wr * 0.860, 'none', 'stroke="#7c5fbb" stroke-width="5.500"') + C(wx2, wy2, wr * 0.860, 'none', 'stroke="#cdb6ef" stroke-width="1.800"') + C(wx2, wy2, wr, 'none', 'stroke="#c0364f" stroke-width="9"') + C(wx2, wy2, wr + 1.500, 'none', 'stroke="#ff8d8a" stroke-width="2.400"');
      for (i = 0; i < 48; i++) { ab = i * Math.PI / 24 + 0.065; wheel += (i % 4 === 0 ? C(wx2 + Math.cos(ab) * wr, wy2 + Math.sin(ab) * wr, 10, 'url(#frL)') : '') + C(wx2 + Math.cos(ab) * wr, wy2 + Math.sin(ab) * wr, 3, i % 2 ? '#fff6cf' : '#ffd64d'); }
      for (i = 0; i < 12; i++) { ab = i * st6 + st6 / 2; wheel += C(wx2 + Math.cos(ab) * wr * 0.500, wy2 + Math.sin(ab) * wr * 0.500, 3.200, '#ffe58a'); }
      var ab; o += '<g class="xspin" style="animation-duration:96s">' + wheel + '</g>';
      o += frame(-4, '#5a4390', '#a58be0', 11) + line('M' + (wx2 - 50) + ' 270H' + (wx2 + 42) + 'M' + (wx2 - 76) + ' 340H' + (wx2 + 68), '#5a4390', 6);
      o += C(wx2, wy2, 27, '#8a5312') + C(wx2, wy2, 24, 'url(#frY)') + C(wx2, wy2, 20.500, 'none', 'stroke="#fff0b0" stroke-width="1.600" opacity=".85"') + P('M0-20L6-7L20-6L9 3L13 17L0 9L-13 17L-9 3L-20-6L-6-7Z', '#fff6cf', 'transform="translate(' + wx2 + ' ' + wy2 + ') scale(.74)" stroke="#d98d1f" stroke-width="1.400"');
      [['#ef4f5f', '#b52d45'], ['#ffb431', '#d9831a'], ['#3fb8c9', '#23849c'], ['#8f6be0', '#6446b4'], ['#f47bb0', '#c94f8b'], ['#5b8df0', '#3a63c4']].forEach(function (c, n, L) {
        [n, n + 6].forEach(function (m) {
          var who = [['#f1c19a', '#5a3522'], ['#8d5a3c', '#2b1a18'], ['#f6d2b4', '#d98a35']][m % 3];
          o += '<g class="xcab" style="--r:' + wr + ';animation-delay:' + f(-96 * m / 12) + 's">' + at(wx2, wy2, 1, C(0, 0, 4.600, '#3a2450') + line('M0 0V7', '#3a2450', 3.500) + box(-15, 14, 30, 16, '#3a2a55') + (m % 4 === 1 ? '' : C(-6, 23, 5.200, who[0]) + P('M-11.500 23A5.600 5.600 0 0 1-0.500 23Q-6 17-11.500 23Z', who[1])) + (m % 3 ? C(6.500, 24, 4.600, '#f6cfae') + P('M1.500 24A5 5 0 0 1 11.500 24Q6.500 18.500 1.500 24Z', '#33203a') : '') + line('M-15 14V32M15 14V32', c[1], 2.600) + P('M-19 14Q-15 4 0 4T19 14Q9.500 18 0 14.500T-19 14Z', c[0]) + P('M-6.500 5.200Q-9 9-8 15.600Q-4 14.500 0 14.500T8 15.600Q9 9 6.500 5.200Q0 3.400-6.500 5.200Z', '#fff1d6') + P('M-18 29H18Q17 45 9 46H-9Q-17 45-18 29Z', c[0]) + P('M-17.500 37H17.500Q15.500 45.500 9 46H-9Q-15.500 45.500-17.500 37Z', c[1]) + box(-19.500, 27.500, 39, 4, '#fff1d6', 2)) + '</g>';
        });
      });
      // A small platform with steps, where people get on.
      o += box(wx2 - 60, 372, 112, 12, '#6b4a86', 3) + box(wx2 - 60, 372, 112, 4, '#a58be0', 2) + box(wx2 - 46, 384, 84, 7, '#543a70', 2);
      // The carousel: poles, ponies going up and down, then its roof and platform.
      o += box(1374, 300, 5, 108, 'url(#frP)') + box(1531, 300, 5, 108, 'url(#frP)') + '<g class="xbob">' + pic('pony-a', 1330, 318, 94, 74) + '</g><g class="xbob" style="animation-delay:-1.4s">' + pic('pony-b', 1488, 314, 94, 76) + '</g>' + pic('carousel', 1316, 208, 280, 230);
      o += '<g class="xflag">' + pic('flag', 243, 28, 95, 44) + '</g>';
      // Balloons on strings, each swaying in its own time, tied to a little weight.
      var toon = function (x, y, k, c, id) { return at(x, y, k, P('M0 31L-5 39H5Z', c[1]) + P('M0 33C-20 25-27 9-27-4C-27-21-15-33 0-33S27-21 27-4C27 9 20 25 0 33Z', c[0]) + P('M0 33C-20 25-27 9-27-4C-27-10-25-16-22-20C-20 4-6 20 19 19C14 26 7 30 0 33Z', c[1], 'opacity=".55"') + P('M5-26C15-24 21-16 21-7C17-12 11-17 3-19Z', '#fff', 'opacity=".62"') + C(20, -1, 2.200, '#fff', 'opacity=".6"')); };
      var hues = [['#ff5663', '#c92f4a'], ['#ffce3a', '#e29a1c'], ['#37b2ee', '#1f7fc4'], ['#ff86bd', '#d9558f'], ['#6fd07a', '#3b9d58'], ['#a884f2', '#7753c8']];
      var tied = function (ax, ay, x, y, k, c, d, lag) { var x0 = Math.min(ax, x - 27 * k), x1 = Math.max(ax, x + 27 * k), y1 = y + 39 * k; return '<g class="xball" style="transform-origin:' + f((ax - x0) / (x1 - x0) * 100) + '% 100%;animation-duration:' + d + 's;animation-delay:-' + lag + 's">' + line('M' + ax + ' ' + ay + 'C' + f(ax) + ' ' + f(ay - (ay - y1) * 0.4) + ' ' + f(x + (ax - x) * 0.15) + ' ' + f(y1 + (ay - y1) * 0.35) + ' ' + f(x) + ' ' + f(y1), '#fff2f6', 1.800) + toon(x, y, k, c) + '</g>'; };
      o += tied(131, 408, 90, 300, 0.98, hues[0], 4.300, 0.400) + tied(131, 408, 176, 299, 0.98, hues[2], 3.700, 3) + tied(131, 408, 131, 270, 1.020, hues[1], 4.800, 1.700);
      o += shade(131, 424, 24, 4.500, '#3a1a2e', 0.4) + box(114, 405, 34, 19, 'url(#frY)', 5) + box(114, 405, 34, 6, '#fff0b0', 3) + line('M122 405Q131 398 140 405', '#c9781c', 3);
      // Now and then one gets away and sails up into the night.
      [[770, 0.720, 2, 43, 15], [1560, 0.950, 5, 38, 24], [1240, 0.660, 3, 49, 36]].forEach(function (b) { o += '<g class="xaway" style="--h:' + (H + 260) + ';animation-duration:' + b[3] + 's;animation-delay:-' + b[4] + 's">' + line('M' + b[0] + ' ' + f(640 + 39 * b[1]) + 'q-9 22 0 42t-3 40', '#fff2f6', 1.600) + toon(b[0], 640, b[1], hues[b[2]]) + '</g>'; });
      // The ticket seller at his window. His arm swings from the shoulder, behind the counter: up with a ticket, and down again.
      var stub = function (k) { return '<g transform="scale(' + k + ')">' + P('M-60-28H60V-10A10 10 0 0 0 60 10V28H-60V10A10 10 0 0 0-60-10Z', 'url(#frY)', 'stroke="#a8691c" stroke-width="5"') + P('M0-17L5-6L17-5L8 3L11 15L0 8L-11 15L-8 3L-17-5L-5-6Z', '#fffbe6') + '</g>'; };
      o += box(487, 318, 112, 54, '#7b3a26', 0, 'opacity=".25"') + C(560, 332, 56, 'url(#frL)');
      o += '<g class="xvendor">' + C(566, 340, 62, '#000', 'opacity="0"') + '<g clip-path="url(#frV)">' +
        P('M545 384V362Q547 350 565 350T585 362V384Z', '#fff8ec') + P('M545 384V362Q547 352 558 350L562 384ZM585 384V362Q583 352 572 350L568 384Z', '#c0324b') + line('M551 356V384M579 356V384', '#8d1f38', 1.400) + P('M559.500 352L565 355.500L570.500 352V359L565 356.500L559.500 359Z', '#2b3f8f') +
        '<g class="xnod">' + C(565, 338, 12.500, '#f3c39b') + C(553, 339, 2.800, '#e3ab82') + C(577, 339, 2.800, '#e3ab82') + P('M552.500 336Q551.500 328 556.500 326H573.500Q578.500 328 577.500 336Q572.500 331 565 331T552.500 336Z', '#6d3f22') + box(549.500, 326.500, 31, 4, '#f6e2ae', 2) + box(555.500, 317.500, 19, 9.500, '#f6e2ae', 2) + box(555.500, 323, 19, 3.600, '#c0324b') + '<g class="xblink">' + C(562, 338, 1.700, '#2a1a22') + C(571, 338, 1.700, '#2a1a22') + '</g>' + P('M555.500 344Q560.500 340 565 343Q569.500 340 574.500 344Q569.500 347.500 565 345Q560.500 347.500 555.500 344Z', '#6d3f22') + line('M562.500 348.500Q565 350.500 567.500 348.500', '#a8553f', 1.400) + '</g>' +
        line('M549 359Q545 368 550 376', '#f1e6d6', 8) +
        '<g transform="translate(581 358)"><g class="xreach">' + line('M0 0Q10 9 18 5', '#d9cbb8', 9.500) + line('M0 0Q10 9 18 5', '#fff8ec', 7.500) + line('M17 5.500L30 0', '#d9cbb8', 8) + line('M17 5.500L30 0', '#fff8ec', 6.200) + line('M28-2.500L31 3.500', '#c0324b', 3) + '<g class="xtick">' + '<g transform="translate(42 -6) rotate(-14)">' + stub(0.200) + '</g></g>' + C(34, -1.500, 4.300, '#f3c39b') + line('M35-4L39-5', '#f3c39b', 2.800) + '</g></g></g></g>';
      // The counter's edge stays in front of him.
      o += box(455, 370, 175, 12, 'url(#frY)', 5) + box(457, 370, 171, 3.600, '#fff0b0', 2) + box(457, 379, 171, 3, '#c9781c', 2, 'opacity=".55"');
      // Six people take turns: they wait, step up, buy, and walk off to the tent with their ticket.
      var pay = 48;
      var folk = [
        { h: 1, top: '#2f9c8f', dark: '#1f7068', leg: '#34406b', skin: '#f3c39b', hair: '#5a3522', kind: 'cap' },
        { h: 0.970, top: '#e8568a', dark: '#b8386a', leg: '#f3c39b', skin: '#f3c39b', hair: '#e2a23a', kind: 'dress' },
        { h: 0.700, top: '#ffc83a', dark: '#d99a1f', leg: '#3d63b8', skin: '#8d5a3c', hair: '#2b1a18', kind: 'kid' },
        { h: 1.060, top: '#4667c4', dark: '#304a96', leg: '#5a4636', skin: '#8d5a3c', hair: '#2b1a18', kind: 'beard' },
        { h: 0.930, top: '#8a5fc9', dark: '#6641a0', leg: '#8a5fc9', skin: '#f7d7bd', hair: '#e9e6ee', kind: 'gran' },
        { h: 1.020, top: '#ef7b3c', dark: '#bd5522', leg: '#46526e', skin: '#dca67a', hair: '#33202a', kind: 'pony' }
      ];
      var body2 = function (g, n) {
        var lag = 'animation-delay:' + f(-n * pay / 6) + 's', s = shade(0, 0, 20, 4, '#3a1a2e', 0.42), dress = g.kind === 'dress' || g.kind === 'gran';
        var limb = function (x, c) { return '<g class="' + c + '" style="' + lag + '">' + line('M' + x + '-34V-6', dress ? g.skin : g.leg, 9) + P('M' + (x + 5) + '-1H' + (x - 9) + 'Q' + (x - 10) + '-8 ' + (x - 3) + '-8H' + (x + 5) + 'Z', '#3b2436') + '</g>'; };
        s += limb(6, 'xqb') + limb(-5, 'xqa');
        s += line('M10-60Q17-48 12-38', g.dark, 8) + C(12, -36, 4, g.skin);
        s += dress ? P('M-11-66Q0-71 11-66L19-24Q0-17-19-24Z', g.top) + P('M3-68L11-66L19-24Q12-21 6-20.500Z', g.dark, 'opacity=".6"') : P('M-13-64Q0-72 13-64L14-32Q0-27-14-32Z', g.top) + P('M4-69Q10-68 13-64L14-32Q10-30 6-29.500Z', g.dark, 'opacity=".6"');
        if (g.kind === 'cap') s += line('M-13-52H13M-13-43H13', '#f3f6e8', 4);
        // The near arm reaches out when it is their turn.
        s += '<g class="xarm" style="' + lag + '">' + line('M-4-61Q-9-50-6-39', g.dark, 8.500) + C(-6, -37, 4.300, g.skin) + '<g class="xheld" style="' + lag + '" transform="translate(-9 -34)">' + '<g transform="rotate(-70)">' + stub(0.170) + '</g></g></g>';
        s += line('M0-68V-74', g.skin, 8);
        if (g.kind === 'dress') s += P('M-3-102Q20-104 19-82Q21-68 15-60Q6-64 7-78Z', g.hair);
        if (g.kind === 'pony') s += '<g class="xtail">' + P('M11-93Q28-94 25-74Q24-66 19-62Q20-78 10-82Z', g.hair) + '</g>';
        s += C(0, -86, 15, g.skin) + C(3, -84, 3.200, g.skin) + '<g class="xblink" style="animation-delay:' + f(-n * 1.300) + 's"><ellipse cx="-9" cy="-86" rx="1.900" ry="2.500" fill="#2a1a22"/></g>' + P('M-14-83.500Q-18-81-14.500-79Z', g.skin) + line('M-11-77Q-8-75-5-76.500', '#9a4a3f', 1.700) + C(-6, -80, 2.800, '#f08a7a', 'opacity=".4"');
        if (g.kind === 'beard') s += P('M-13-80Q-13-68-2-69Q11-70 14-86Q8-80 4-78Q-4-80-13-80Z', g.hair) + line('M-10-76.500H-6', '#c97a66', 1.800);
        if (g.kind === 'gran') s += C(9, -100, 7.500, g.hair) + P('M-14-89Q-14-102 1-102Q16-101 15-86Q12-92 5-95Q-4-93-14-89Z', g.hair) + C(-9, -86, 4.200, 'none', 'stroke="#4a3550" stroke-width="1.400"') + line('M-5-86H10', '#4a3550', 1.200) + line('M-12-36L-15-1', '#8a5a34', 3);
        else if (g.kind === 'cap') s += P('M-13-91Q-12-103 2-102Q16-101 15-88Q0-93-13-91Z', '#ef5a4a') + P('M-13-91Q-22-91-24-87Q-14-86-6-90Z', '#c93b36') + P('M9-86Q15-88 15-80Q13-76 10-77Z', g.hair);
        else s += P('M-14-88Q-15-103 1-103Q17-102 15.500-83Q13-77 10-78Q10-88 5-93Q-4-90-14-88Z', g.hair);
        return s;
      };
      folk.forEach(function (g, n) {
        var extra = g.kind === 'kid' ? '<g class="xball" style="transform-origin:12% 100%;animation-duration:3s">' + line('M14-36Q20-80 22-112', '#fff2f6', 2) + toon(22, -140, 0.780, hues[0]) + '</g>' : '';
        o += '<g class="xqueue" style="animation-delay:' + f(-n * pay / 6) + 's">' + at(676, 432 + (n % 2) * 3, g.h, extra + body2(g, n)) + '</g>';
      });
      // Every bulb glows on its own beat, and so do the lamps, the windows and the sign.
      // (The strings themselves are drawn further up, behind the wheel.)
      o += '<g class="pglow" style="animation-duration:7s">' + C(36, 178, 62, 'url(#frL)') + C(1616, 233, 62, 'url(#frL)') + '</g><g class="glowpulse" style="animation-duration:2.2s">' + C(543, 245, 62, 'url(#frL)') + '</g><g class="pglow">' + C(885, 307, 34, 'url(#frL)') + C(1060, 307, 34, 'url(#frL)') + '</g>';
      // Confetti drifts over everything.
      o += photoSheet('pfall', 34, W, H, r, function (x, y, a, b) { return box(x, y + top, 5 + a * 4, 3 + b * 4, ['#ffd876', '#ff8fae', '#8fe6dc', '#fff'][Math.floor(b * 4)], 0, 'opacity=".8" transform="rotate(' + f(a * 180) + ' ' + f(x) + ' ' + f(y + top) + ')"'); }, '--g:-60;animation-duration:27s');
    }

    if (name === 'prison') {
      defs = '<linearGradient id="prS" gradientUnits="userSpaceOnUse" x1="0" y1="' + top + '" x2="0" y2="260"><stop offset="0" stop-color="#081430"/><stop offset=".45" stop-color="#143463"/><stop offset=".8" stop-color="#2f6a92"/><stop offset="1" stop-color="#6fa9b4"/></linearGradient>' + gradient('prW', [[0, '#7388a6'], [1, '#4a5a7c']]) + gradient('prB', [[0, '#8092b0'], [0.6, '#5b6c90'], [1, '#44527a']]) + gradient('prG', [[0, '#51707a'], [1, '#2a4256']]) + gradient('prV', [[0, '#a3b4cc'], [0.350, '#7f91b0'], [1, '#3d4c76']], true) + gradient('prI', [[0, '#ffe9ad'], [1, '#f0b45e']]) + gradient('prD', [[0, '#8a6a4e'], [1, '#553d33']]) + gradient('prT', [[0, '#93a4be'], [1, '#56658a']]) + gradient('prR', [[0, '#3a4c70'], [1, '#25345a']]) + gradient('prC', [[0, '#1b2b50'], [1, '#345a80']]) +
        glow('prM', '#e8f4ff', 0.6) + glow('prL', '#ffd98a', 0.85) + glow('prA', '#ff5a4a', 0.9) + '<linearGradient id="prK" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#fff6cc" stop-opacity=".62"/><stop offset=".7" stop-color="#fff6cc" stop-opacity=".16"/><stop offset="1" stop-color="#fff6cc" stop-opacity="0"/></linearGradient>' + gradient('prJ', [[0, '#2f6f98'], [1, '#8cc3c4']]) + '<clipPath id="prT2"><path d="M1430 326L1438-34H1530L1538 326Z"/></clipPath><clipPath id="prR2"><path d="M1384-170L1436-226H1532L1584-170Z"/></clipPath><clipPath id="prH"><path d="M390 250H640V441Q505 462 390 441Z"/></clipPath><clipPath id="prO"><path d="M1136 336L1130 292L1146 270L1142 244L1166 226L1188 214L1214 222L1236 214L1258 238L1254 262L1272 284L1264 336Z"/></clipPath>';
      o += skyBox('prS');
      var kd = ['twinkle', 'twinkle b', 'twinkle c'], st = [[], [], []];
      for (i = 0; i < (port ? 130 : 90); i++) st[i % 3].push(C(R(0, W), top + r() * (-top + 40), R(0.8, 2.2), '#fff'));
      st.forEach(function (s, n) { o += '<g class="' + kd[n] + '">' + s.join('') + '</g>'; });
      var mx = 960, my = port ? -300 : -240;
      o += '<g class="glowpulse" style="animation-duration:7s">' + C(mx, my, 230, 'url(#prM)') + '</g>' + C(mx, my, 66, '#f6f3df') + C(mx - 22, my - 14, 13, '#dfdcc8') + C(mx + 20, my + 18, 9, '#dfdcc8') + C(mx + 14, my - 28, 6, '#e4e1cf') + C(mx - 16, my + 28, 7, '#e4e1cf');
      o += puff(700, -190, 1.1, '#5478a4', '#3b5b88', 0) + puff(1140, -130, 1.35, '#5f86ae', '#42648f', 1) + puff(1500, -290, 1, '#46699a', '#33527f', 2) + puff(300, -310, 0.9, '#40628f', '#2e4c79', 3);
      if (port) o += puff(620, -470, 1.3, '#38578a', '#28426f', 4) + puff(1250, -500, 1.1, '#34527f', '#263f6b', 5);
      // Freedom: hills, a wood and a far village.
      o += P('M380 110Q620 0 860 66T1300 30T1672 70V340H380Z', '#417a97') + P('M380 150Q700 66 980 112T1672 96V340H380Z', '#2d6079');
      for (i = 0; i < 38; i++) { var px3 = 480 + i * 32 + R(-9, 9), ph = R(38, 74); o += P('M' + f(px3) + ' ' + f(150 - ph) + 'L' + f(px3 + ph * 0.3) + ' 160H' + f(px3 - ph * 0.3) + 'Z', i % 2 ? '#204b62' : '#27566c'); }
      // Blocks of stone: rows with a few lighter and darker ones.
      var stones = function (x, y, w, h, rh, bw, lines, lights) {
        var d = '', s = '', row = 0;
        for (var yy = y; yy < y + h - 1; yy += rh, row++) { if (row) d += 'M' + x + ' ' + f(yy) + 'H' + (x + w); for (var xx = x + (row % 2 ? bw / 2 : bw); xx < x + w - 4; xx += bw) { d += 'M' + f(xx) + ' ' + f(yy) + 'V' + f(Math.min(y + h, yy + rh)); if (r() < 0.2) s += box(xx + 1.5, yy + 1.5, Math.min(bw, x + w - xx) - 3, Math.min(rh, y + h - yy) - 3, r() < 0.55 ? lights : '#2b3a60', 3, 'opacity="' + f(R(0.2, 0.42)) + '"'); } }
        return s + line(d, lines, 2, 'opacity=".45"');
      };
      // The outer wall, with wire along the top and a hole someone has made in it.
      o += box(430, 150, 1242, 192, 'url(#prW)') + stones(430, 150, 1242, 192, 24, 54, '#35456b', '#a9bbd2');
      o += P('M1136 336L1130 292L1146 270L1142 244L1166 226L1188 214L1214 222L1236 214L1258 238L1254 262L1272 284L1264 336Z', '#2c3b60', 'stroke="#2c3b60" stroke-width="13" stroke-linejoin="round"');
      // Through it: the path runs on over the meadow, winds up the hill, and ends at a small house with its light on.
      o += '<g clip-path="url(#prO)">' + box(1120, 200, 160, 140, 'url(#prJ)') + P('M1120 262Q1150 240 1186 250T1280 238V340H1120Z', '#3c7f88') + P('M1120 276Q1166 252 1206 254T1280 268V340H1120Z', '#2f7069') + P('M1120 300Q1190 284 1280 296V340H1120Z', '#3b8270') +
        P('M1172 340C1176 322 1238 318 1236 306C1234 296 1176 298 1180 286C1183 277 1212 276 1210 266L1206 257H1211L1217 266C1220 279 1194 281 1193 287C1192 294 1254 292 1256 306C1258 322 1236 326 1240 340Z', '#e4cf9c') + P('M1172 340C1176 322 1238 318 1236 306C1240 318 1190 324 1186 340Z', '#b79c6b', 'opacity=".6"') +
        shade(1208, 257, 15, 2.500, '#1f4c50', 0.6) + box(1198, 243, 20, 14, '#8a5b46') + P('M1194 245L1208 232L1222 245Z', '#5a3040') + box(1212, 233, 4, 8, '#5a3040') + box(1205, 247.500, 5.500, 9.500, '#4a2a2a') + box(1212, 247, 4.500, 5, '#ffe28a') + box(1199.500, 247, 4, 5, '#ffe28a') + C(1208, 250, 20, 'url(#prL)', 'opacity=".7"') +
        P('M1136 300L1146 256L1156 300ZM1244 296L1254 250L1264 296ZM1228 262L1233 244L1238 262Z', '#1f4c58') + P('M1146 256L1156 300H1147ZM1254 250L1264 296H1255Z', '#163a48') + '</g>';
      o += line('M1130 292L1146 270L1142 244L1166 226L1188 214L1214 222L1236 214L1258 238L1254 262', '#b9c8dc', 3, 'opacity=".7"');
      o += box(424, 138, 1248, 16, '#8da0bd', 3) + box(424, 138, 1248, 5, '#b7c7db', 2);
      // Razor wire on short posts: one coil, whose far side is dark and whose near side catches the light, over two taut strands.
      var posts = ''; for (i = 0; i < 7; i++) posts += 'M' + (520 + i * 190) + ' 140V92';
      var far = '', near = '', fin = [ '', '' ], step = 31, rx2 = 23, ry2 = 20, cy2 = 114;
      for (i = 0; i < 40; i++) {
        var hx = 446 + i * step, pt = function (a) { return [hx + a / 6.283 * step + Math.cos(a) * rx2, cy2 + Math.sin(a) * ry2]; };
        [[-1.571, 1.571, 0], [1.571, 4.712, 1]].forEach(function (g) {
          var d = '', q; for (q = 0; q <= 10; q++) { var c4 = pt(g[0] + (g[1] - g[0]) * q / 10); d += (q ? 'L' : 'M') + f(c4[0]) + ' ' + f(c4[1]); }
          if (g[2]) far += d; else near += d;
          for (q = 0; q < 4; q++) { var a4 = g[0] + (g[1] - g[0]) * (q + 0.5) / 4, c5 = pt(a4), tx = -Math.sin(a4) * rx2 + step / 6.283, ty = Math.cos(a4) * ry2, tl = Math.sqrt(tx * tx + ty * ty) || 1; tx /= tl; ty /= tl; fin[g[2]] += 'M' + f(c5[0] - tx * 4) + ' ' + f(c5[1] - ty * 4) + 'L' + f(c5[0] - ty * 2.600) + ' ' + f(c5[1] + tx * 2.600) + 'L' + f(c5[0] + tx * 4) + ' ' + f(c5[1] + ty * 4) + 'L' + f(c5[0] + ty * 2.600) + ' ' + f(c5[1] - tx * 2.600) + 'Z'; }
        });
      }
      o += line(far, '#7488ae', 2) + P(fin[1], '#8ba0c4') + line(posts, '#2b3a5e', 6.500) + line(posts, '#8497b8', 2, 'transform="translate(-1.300 0)"') + line('M430 128H1690M430 103H1690', '#7f93b5', 1.500) + line(near, '#c6d4e6', 2.200) + P(fin[0], '#eef4fb');
      // The yard.
      o += P('M0 330Q420 316 860 330T1672 326V560H0Z', 'url(#prG)') + P('M430 336Q900 326 1672 336V350Q900 342 430 352Z', '#1f3148', 'opacity=".4"');
      o += P('M560 446Q760 392 1010 384T1180 340H1232Q1210 398 1020 412T640 470Z', '#7fa0a0', 'opacity=".28"');
      // The cell block: lit cells, one window with its bars bent, and a rope of knotted sheets.
      o += box(-20, -150, 462, 492, 'url(#prB)') + stones(-20, -150, 462, 492, 30, 66, '#36456e', '#b4c4da') + P('M400-150H442V342H410Z', '#2b3a63', 'opacity=".45"');
      for (i = 0; i < 8; i++) o += box(-26 + i * 62, -186, 40, 40, 'url(#prT)', 3) + box(-26 + i * 62, -186, 40, 7, '#c2cfe0', 3);
      o += box(-26, -152, 476, 18, '#93a4bf', 3) + box(-26, -152, 476, 6, '#c2cfe0', 2) + box(-24, 90, 470, 13, '#8496b4', 3) + box(-24, 90, 470, 4, '#b3c2d8', 2);
      var cell = function (x, y, lit, bent) {
        var s = box(x - 7, y - 8, 74, 82, '#93a4bf', 6) + box(x, y, 60, 66, lit ? '#ffcf70' : '#18233f', 3) + (lit ? C(x + 30, y + 33, 28, '#ffe9ae', 'opacity=".55"') : '') + box(x - 11, y + 70, 82, 10, '#aebdd2', 3);
        s += bent ? line('M' + (x + 9) + ' ' + y + 'Q' + (x + 10) + ' ' + (y + 33) + ' ' + (x + 9) + ' ' + (y + 66) + 'M' + (x + 23) + ' ' + y + 'Q' + (x + 4) + ' ' + (y + 33) + ' ' + (x + 23) + ' ' + (y + 66) + 'M' + (x + 37) + ' ' + y + 'Q' + (x + 58) + ' ' + (y + 33) + ' ' + (x + 37) + ' ' + (y + 66) + 'M' + (x + 51) + ' ' + y + 'V' + (y + 66), '#2a3552', 5) : line('M' + (x + 12) + ' ' + y + 'v66m12-66v66m12-66v66m12-66v66', '#2a3552', 5) + line('M' + x + ' ' + (y + 33) + 'h60', '#2a3552', 4);
        return s;
      };
      o += '<g class="pglow">' + C(80, -52, 90, 'url(#prL)') + C(80, 170, 90, 'url(#prL)') + C(330, -52, 100, 'url(#prL)') + '</g>';
      o += cell(50, -86, 1) + cell(175, -86, 0) + cell(300, -86, 1, 1) + cell(50, 134, 1) + cell(175, 134, 0);
      var knots = ''; [[0, '#eef3fb'], [1, '#ffb9b0'], [2, '#eef3fb'], [3, '#a9cdf3'], [4, '#eef3fb'], [5, '#ffb9b0'], [6, '#eef3fb']].forEach(function (k, n) { var y = -16 + n * 48, dx = n % 2 ? 5 : -5; knots += P('M' + (328 - dx) + ' ' + y + 'Q' + (314 + dx) + ' ' + (y + 24) + ' ' + (328 + dx) + ' ' + (y + 48) + 'H' + (338 + dx) + 'Q' + (350 + dx) + ' ' + (y + 22) + ' ' + (338 - dx) + ' ' + y + 'Z', k[1]) + P('M' + (336 - dx) + ' ' + y + 'Q' + (348 + dx) + ' ' + (y + 22) + ' ' + (338 + dx) + ' ' + (y + 48) + 'H' + (334 + dx) + 'Q' + (340 + dx) + ' ' + (y + 24) + ' ' + (334 - dx) + ' ' + y + 'Z', '#7f93b8', 'opacity=".45"') + '<ellipse cx="' + (333 - dx) + '" cy="' + y + '" rx="11" ry="7" fill="' + k[1] + '" stroke="#8295b6" stroke-width="1.500"/>'; });
      o += '<g class="xrope">' + knots + '</g>';
      // The watchtower, built like the rest of the prison: plinth, square stone shaft, corbels, platform, cabin, roof.
      o += shade(1484, 352, 100, 11, '#1a2b42', 0.5);
      o += '<g clip-path="url(#prT2)">' + box(1424, -40, 120, 370, 'url(#prB)') + stones(1424, -34, 120, 362, 24, 40, '#36456e', '#b4c4da') + P('M1508-34H1540V328H1512Z', '#28365f', 'opacity=".42"') + P('M1428-34H1441L1434 328H1424Z', '#c2cfe0', 'opacity=".3"') + box(1424, -34, 120, 22, '#1f2c50', 0, 'opacity=".45"') + '</g>';
      o += box(1418, 322, 132, 28, 'url(#prT)', 2) + line('M1418 336H1550M1450 322V336M1484 322V336M1518 322V336M1434 336V350M1467 336V350M1501 336V350M1534 336V350', '#36456e', 2, 'opacity=".5"') + box(1412, 316, 144, 9, '#aebdd2', 2) + box(1412, 316, 144, 3, '#d5e0ec', 1);
      o += P('M1456 350V298A28 28 0 0 1 1512 298V350Z', '#aebdd2') + P('M1462 350V299A22 22 0 0 1 1506 299V350Z', '#5f3d2a') + line('M1473 281V350M1484 278V350M1495 281V350', '#3f271b', 2) + line('M1462 306H1482M1462 334H1482', '#2a3552', 5) + C(1499, 324, 3, '#ffd25e') + '<g class="pglow">' + C(1484, 252, 40, 'url(#prL)') + '</g>' + P('M1477 249H1491L1488 260H1480Z', '#ffe08a') + P('M1474 249L1484 241L1494 249Z', '#2a3552');
      // The stone widens evenly to carry the platform.
      o += P('M1438-6L1402-46H1566L1530-6Z', 'url(#prT)') + P('M1512-6L1540-46H1566L1530-6Z', '#28365f', 'opacity=".42"') + line('M1420-26H1548M1452-26V-6M1484-26V-6M1516-26V-6M1436-46V-26M1468-46V-26M1500-46V-26M1532-46V-26', '#36456e', 2, 'opacity=".5"') + box(1432, -8, 104, 7, '#aebdd2', 2) + box(1432, -8, 104, 2.500, '#d5e0ec', 1);
      o += box(1396, -60, 176, 16, '#93a5c0', 3) + box(1396, -60, 176, 5, '#d0dcea', 2) + box(1396, -48, 176, 4, '#4a5a80', 1);
      // The cabin: one room with a big window, warm inside.
      o += box(1408, -172, 152, 112, '#43547c') + box(1418, -164, 132, 74, 'url(#prI)') + C(1484, -132, 46, 'url(#prL)');
      o += box(1426, -156, 28, 21, '#8d6a48', 2) + box(1429, -153, 22, 15, '#e8dcc0') + line('M1432-149h14M1432-145h17M1432-141h10', '#9a8468', 1.400) + line('M1484-164V-156', '#5c3f33', 2) + P('M1474-149Q1476-157 1484-157T1494-149Z', '#5c3f33') + C(1484, -148, 4, '#fffbe0');
      // The guard: asleep in his chair, and a second pose for when something startles him.
      var cap2 = P('M-21-6Q-22-26 0-27Q22-26 21-6Q0-13-21-6Z', '#2c4a8c') + P('M-21-6Q0-13 21-6L20-1Q0-8-20-1Z', '#1b2f60') + P('M-21-3Q-33-1-34 4Q-18 2-6-2Q-14-5-21-3Z', '#14224a') + P('M0-24L2.500-19L8-18.500L4-15L5-10L0-12.500L-5-10L-4-15L-8-18.500L-2.500-19Z', '#ffd25e');
      var bust = P('M-30 44V20Q-26 2 0 2T30 20V44Z', '#33549c') + P('M8 3Q26 6 30 20V44H14Z', '#223c78', 'opacity=".7"') + P('M-8 3L0 14L8 3L5 0H-5Z', '#e8eef8') + P('M-3 10H3L5 28L0 33L-5 28Z', '#16264f') + P('M-22 18L-12 16V26L-17 29L-22 26Z', '#ffd25e') + line('M-26 14L-14 10M26 14L14 10', '#ffd25e', 3);
      var face = C(0, 0, 18, '#f0bd95') + C(18, 2, 4, '#dca27a') + P('M-9 7Q-4 3 0 6Q4 3 9 7Q4 12 0 9Q-4 12-9 7Z', '#6b4230') + '<ellipse cx="-3" cy="4" rx="4" ry="3" fill="#e2a37c"/>';
      o += box(1474, -132, 64, 46, '#5c3f33', 8);
      o += '<g class="xguard">' + C(1506, -120, 50, '#000', 'opacity="0"') + '<g transform="translate(0 -12)">' +
        '<g class="gsleep"><g class="xbreathe">' + at(1506, -116, 1, bust) + '</g><g class="xdoze">' + at(1496, -126, 1, face + line('M-13-1Q-9 2.500-5-1M4-1Q8 2.500 12-1', '#4a2f22', 2.200) + '<ellipse cx="0" cy="13" rx="3" ry="2.200" fill="#8a4a38"/>' + cap2, -16) + '</g>' + line('M1480-84Q1494-94 1508-88', '#33549c', 11) + C(1511, -88, 6, '#f0bd95') + '</g>' +
        '<g class="gwake">' + at(1506, -118, 1, bust) + at(1504, -137, 1, face + '<ellipse cx="-8" cy="-2" rx="5" ry="5.500" fill="#fff"/><ellipse cx="7" cy="-2" rx="5" ry="5.500" fill="#fff"/><g class="glance">' + C(-8, -1, 2.400, '#2a1a22') + C(7, -1, 2.400, '#2a1a22') + '</g>' + P('M-14-9H-2V-2.500Q-8-4-14-2.500Z', '#dca27a') + P('M1-9H13V-4Q7-5.500 1-4Z', '#dca27a') + line('M-13-10Q-8-13-3-11M2-12Q8-14 13-9', '#6b4230', 2.400) + '<ellipse cx="0" cy="13.500" rx="3.500" ry="4" fill="#6b2f2a"/>' + cap2, 4) + line('M1478-88L1470-108M1534-88L1544-106', '#33549c', 11) + C(1469, -112, 6, '#f0bd95') + C(1545, -110, 6, '#f0bd95') + '<g transform="translate(-11 0)"><g class="gbang">' + P('M1543-150L1547-134H1551L1555-150Z', '#ffdf4d', 'stroke="#2a2036" stroke-width="2.500"') + C(1549, -128, 3.600, '#ffdf4d', 'stroke="#2a2036" stroke-width="2.500"') + '</g></g></g></g></g>';
      // The wall below the window, the window's frame and the roof are in front of him.
      o += box(1408, -92, 152, 32, 'url(#prT)') + line('M1408-76H1560M1433-92V-76M1471-92V-76M1509-92V-76M1547-92V-76M1452-76V-60M1490-76V-60M1528-76V-60', '#36456e', 1.800, 'opacity=".5"') + box(1404, -97, 160, 8, '#b7c6da', 2) + box(1404, -97, 160, 3, '#e0e9f2', 1);
      o += box(1408, -172, 11, 76, '#5f7196') + box(1408, -172, 4, 76, '#93a5c0') + box(1549, -172, 11, 76, '#43547c') + box(1455, -166, 4, 70, '#5f7196');
      o += '<g clip-path="url(#prR2)">' + box(1380, -230, 210, 64, '#2f4070'); for (i = 0; i < 4; i++) { o += box(1380, -228 + i * 15, 210, 15, i % 2 ? '#344878' : '#2c3d6b'); var tl2 = ''; for (j = 0; j < 14; j++) tl2 += 'M' + (1380 + j * 16 + (i % 2) * 8) + ' ' + (-228 + i * 15) + 'v15'; o += line(tl2 + 'M1380 ' + (-213 + i * 15) + 'H1590', '#1c2a50', 1.800, 'opacity=".65"'); } o += P('M1384-170L1436-226H1462L1424-170Z', '#7f94c0', 'opacity=".28"') + '</g>';
      o += box(1380, -172, 208, 9, '#93a5c0', 3) + box(1380, -172, 208, 3.500, '#d0dcea', 2) + box(1430, -232, 108, 9, '#7486a6', 3) + box(1430, -232, 108, 3, '#b7c6da', 2) + line('M1484-232V-276', '#93a5c0', 4) + C(1484, -278, 3.500, '#d0dcea') + '<g class="xflag">' + P('M1486-274Q1502-280 1514-273T1540-272L1532-263L1540-254Q1526-250 1514-255T1486-254Z', '#d8483c') + '</g>';
      ['z', 'z', 'z'].forEach(function (z, n) { o += '<g class="psmoke gz" style="--dx:40;--dy:-96;animation-duration:5.400s;animation-delay:' + (-n * 1.8) + 's">' + line('M1540-186h11l-11 13h11', '#f3f8ff', 3.600) + '</g>'; });
      // The searchlight: the lamp itself turns with its beam.
      o += line('M1402-52H1384V-88', '#2a3557', 8) + line('M1402-54H1382V-88', '#8295b3', 2.200);
      o += '<g class="xsweep">' + C(1384, -100, 640, '#000', 'opacity="0"') + '<g transform="translate(1384 -100) rotate(-37)">' + P('M-24-13L-636-98A640 640 0 0 0-636 98L-24 13Z', 'url(#prK)') + C(-26, 0, 34, 'url(#prL)') + P('M14-9Q20 0 14 9L2 13V-13Z', '#1b2747') + P('M4-13L-20-17V17L4 13Z', '#3c4d78') + P('M4-13L-20-17V-9L4-7Z', '#8296bb') + box(-25, -19, 7, 38, '#93a5c0', 3) + '<ellipse cx="-25" cy="0" rx="5" ry="15" fill="#fffbe0"/></g></g>' + C(1384, -100, 5, '#93a5c0');
      // A sniper on the wall, behind sandbags, with the escapee in his sights.
      var gx3 = 1330, gy3 = 104, aim = Math.atan2(371 - gy3, gx3 - 512) * 180 / Math.PI;
      o += box(1286, 118, 104, 22, '#5b4a3a', 3) + box(1286, 118, 104, 5, '#8d7355', 2);
      o += '<g class="xsniper">' + C(1330, 96, 70, '#000', 'opacity="0"') +
        '<g class="xbreathe" style="animation-duration:3.400s">' + P('M1322 132Q1318 100 1346 94Q1376 92 1386 118L1388 132Z', '#3f5a3c') + P('M1356 94Q1378 94 1386 118L1388 132H1366Q1372 110 1356 94Z', '#2a4030', 'opacity=".8"') + P('M1334 104l8-3l4 6l-8 4ZM1356 112l9-2l2 8l-10 2ZM1338 120l8 0l2 7l-9 1Z', '#6d8450') + '</g>' +
        '<g class="shead">' + P('M1322 102Q1312 70 1336 62Q1362 58 1366 84Q1368 100 1356 106Q1338 112 1322 102Z', '#4a6644') + P('M1346 61Q1364 64 1366 84Q1368 100 1356 106L1348 108Q1360 88 1346 61Z', '#2f4632', 'opacity=".8"') + P('M1322 100Q1314 84 1322 76Q1334 72 1342 80Q1346 92 1338 102Q1330 105 1322 100Z', '#e0ab82') + P('M1319 92Q1330 88 1343 91Q1342 100 1337 104Q1328 107 1321 101Z', '#33443a') + '<g class="sshut">' + line('M1332 86q3 2.500 6 0', '#3a2420', 2) + '</g><g class="sopen">' + '<ellipse cx="1335" cy="85.500" rx="3.600" ry="4" fill="#fff"/><ellipse cx="1324" cy="85.500" rx="2.800" ry="4" fill="#fff"/>' + C(1333.500, 86, 1.900, '#1a1418') + C(1323, 86, 1.700, '#1a1418') + '</g>' + P('M1318 79Q1332 73 1346 80L1345 76Q1332 69 1319 75Z', '#7a2f2c') + line('M1350 60l4-9M1356 62l8-6M1341 60l-2-8M1362 69l9-1', '#6d8450', 3) + '</g>' +
        '<g transform="translate(' + gx3 + ' ' + gy3 + ') rotate(' + f(-aim) + ')"><g class="srifle">' + P('M10-5L46-3Q54 4 50 16L38 15L30 5L10 6Z', '#6b452b') + P('M12-4L44-2L46 1L12 1Z', '#94633e') + box(-30, -5, 44, 10, '#2a3040', 2) + box(-30, -5, 44, 3, '#56607a', 1) + box(-96, -3, 68, 5, '#2a3040', 1.500) + box(-96, -3, 68, 1.600, '#6a7590', 1) + box(-106, -5, 12, 9, '#1d2230', 2) + box(-22, -17, 34, 8, '#1d2230', 3) + box(-28, -19, 9, 12, '#2f374a', 2) + box(9, -18, 7, 10, '#2f374a', 2) + box(-14, -10, 4, 6, '#1d2230') + box(2, -10, 4, 6, '#1d2230') + P('M-6 4H2L4 15H-3Z', '#1d2230') + '<g class="xglance2">' + P('M-28-25L-26.500-14.500L-16-13L-26.500-11.500L-28-1L-29.500-11.500L-40-13L-29.500-14.500Z', '#ffffff') + '</g><g class="sflash">' + P('M-106 0L-122-12L-119-4L-140-6L-126 0L-140 6L-119 4L-122 12Z', '#ffd84d') + P('M-106 0L-116-6L-124 0L-116 6Z', '#fffbe0') + '</g></g></g>' +
        line('M1362 112Q1350 122 1336 114', '#4a6644', 10) + C(1335, 113, 5, '#33443a') + line('M1330 124Q1316 122 1304 114', '#3f5a3c', 9) + C(1303, 113, 5, '#33443a') + '<g class="shuh">' + line('M1374 48Q1374 38 1383 38T1391 47Q1390 53 1383 56V61', '#ffdf4d', 5) + C(1383, 69, 3.200, '#ffdf4d') + '</g></g>';
      [[1290, 134], [1318, 137], [1346, 136], [1374, 134], [1304, 124], [1382, 122]].forEach(function (q, n) { o += '<ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="17" ry="8.500" fill="' + (n % 2 ? '#a98d66' : '#c0a47a') + '" stroke="#6f5a40" stroke-width="1.800"/>' + line('M' + (q[0] - 9) + ' ' + (q[1] - 2) + 'q8-3 17 0', '#dcc59c', 1.600); });
      // Fallen bricks by the hole, and the guard dog, asleep at its kennel.
      [[1104, 344, 8], [1132, 352, -12], [1156, 344, 20], [1262, 348, -6], [1290, 354, 14], [1244, 358, 30], [1178, 360, -24]].forEach(function (q) { o += at(q[0], q[1], 1, box(-14, -8, 28, 15, '#7589aa', 3) + box(-14, -8, 28, 5, '#aabbd2', 3), q[2]); });
      o += shade(850, 361, 88, 8, '#1a2b42', 0.45) + at(850, 359, 0.94, P('M-38 0V-58L8-94L54-58V0Z', '#9a6a45') + P('M36 0V-72L54-58V0Z', '#6d4630', 'opacity=".6"') + line('M-38-20H54M-38-40H54', '#7d5236', 1.800, 'opacity=".6"') + P('M-12 0V-38A20 20 0 0 1 28-38V0Z', '#33221f') + line('M-48-52L8-98L64-52', '#c4493c', 11) + line('M-46-55L8-100L62-55', '#e87a63', 3.500));
      o += '<g class="xbreathe">' + at(850, 361, 0.94, P('M-108 0Q-112-26-80-30Q-44-34-32-16Q-26-6-30 0Z', '#c9966a')) + '</g>' + at(850, 361, 0.94, C(-102, -14, 15, '#d9a87c') + '<ellipse cx="-113" cy="-8" rx="10" ry="7.500" fill="#ecc9a4"/>' + C(-121, -11, 3.400, '#33221f') + P('M-98-26Q-84-30-84-12Q-88-2-96-8Q-102-16-98-26Z', '#8f5f3e') + line('M-109-16q4 3 7 0', '#4a2f22', 2));
      o += '<g class="psmoke" style="--dx:-24;--dy:-66;animation-duration:4.800s">' + line('M738 326h8l-8 10h8', '#e8f1ff', 2.800) + '</g>';
      // The tunnel: a heap of earth, a spade, and somebody checking whether it is safe.
      o += '<ellipse cx="505" cy="452" rx="150" ry="24" fill="#1a2b42" opacity=".45"/>' + P('M368 452Q390 408 440 412Q470 392 520 398Q590 392 612 420Q646 432 650 452Q506 482 368 452Z', 'url(#prD)') + '<ellipse cx="505" cy="436" rx="86" ry="22" fill="#241a22"/>' + P('M419 436A86 22 0 0 1 591 436Q560 422 505 422T419 436Z', '#3b2a2c');
      // He means business: a red headband, war paint, a three-day beard and a scar.
      var man = '<g class="xtail">' + P('M24-66Q46-72 58-58Q50-58 46-54Q58-50 60-38Q44-42 26-56Z', '#c92f2f') + P('M24-62Q40-56 46-42Q38-46 30-44Q32-52 24-56Z', '#971f26') + '</g>' +
        P('M-30-74Q-40-40-37-14Q-30-20-27-16Q-22-22-18-18H20Q24-22 28-15Q32-20 38-13Q42-42 30-76Q16-94 0-93Q-20-93-30-74Z', '#2a1d22') +
        P('M-15-24H15L20 2H-20Z', '#c98a62') + P('M-15-22Q0-10 15-22L17-10Q0 0-17-10Z', '#9a6243', 'opacity=".6"') +
        P('M-62 34Q-64 2-42-4Q-24-10-16-8Q0 4 16-8Q24-10 42-4Q64 2 62 34Z', '#d69a70') + P('M42-4Q64 2 62 34H44Q52 14 34-6Z', '#a86c4a', 'opacity=".7"') + line('M-41 8Q-34 20-38 32M41 8Q34 20 38 32', '#a86c4a', 2.500) +
        P('M-27-8Q-20 8 0 9Q20 8 27-8L33 34H-33Z', '#e9eef6') + P('M-29 4Q0 20 29 4L31 13Q0 29-31 13ZM-32 22Q0 38 32 22L33 32Q0 44-33 32Z', '#33426a') + line('M-22-6L16 34', '#4a3524', 9) + line('M-22-6L16 34', '#c9a13f', 4, 'stroke-dasharray="3 5" stroke-linecap="butt"') +
        P('M-27-66Q-29-40-20-27Q-10-17 0-17Q10-17 20-27Q29-40 27-66Q0-80-27-66Z', '#d69a70') + P('M10-20Q24-28 27-52V-66L20-68Q22-40 4-18Z', '#a86c4a', 'opacity=".55"') +
        P('M-25-46Q-24-33-18-26Q-8-17 0-17Q8-17 18-26Q24-33 25-46Q18-36 10-37Q0-41-10-37Q-18-36-25-46Z', '#6b4a42', 'opacity=".55"') +
        P('M-29-72Q-26-92 0-93Q26-92 29-72Q14-84 0-83Q-14-84-29-72Z', '#2a1d22') + P('M-10-90Q-24-86-28-70L-20-74Q-14-82-10-90ZM4-91Q0-82-8-77L2-79Q8-84 4-91ZM14-88Q14-80 8-77L20-75Q20-84 14-88Z', '#46323a') +
        P('M-30-75Q0-88 30-75L29-63Q0-75-29-63Z', '#d83434') + P('M-30-75Q0-88 30-75L29.600-71.500Q0-84-29.600-71.500Z', '#ff6b5c') + P('M-29-66Q0-78 29-66L29-63Q0-75-29-63Z', '#971f26') +
        P('M-25-47L-7-43L-8-38L-24-42ZM25-47L7-43L8-38L24-42Z', '#1f1a22') +
        P('M-22-53L-6-49Q-9-44-14-45Q-20-46-22-53ZM22-53L6-49Q9-44 14-45Q20-46 22-53Z', '#fff') + '<g class="xlook">' + C(-12, -48.500, 2.700, '#1a1418') + C(12, -48.500, 2.700, '#1a1418') + '</g>' + P('M-25-60L-4-52L-5-47L-24-54ZM25-60L4-52L5-47L24-54Z', '#2a1d22') + line('M-2-55V-51M2-55V-51', '#8a5238', 1.800) +
        P('M-1-50L-5-37Q0-33 5-37L3-50Z', '#e3ab82') + line('M-5-37Q0-33.500 5-37', '#8a5238', 2) + P('M-11-29Q0-33 11-30L10-25Q0-27-10-24Z', '#fffaf0', 'stroke="#4a2622" stroke-width="2"') + line('M-5-30.500V-25.500M0-31V-26M5-30.500V-25.500', '#4a2622', 1.200) + line('M11-29L27-34', '#d9b06a', 2.600) + line('M17-62L20-50M14-57H22M15-53H23', '#f3c3a4', 1.800);
      var fist = function (x) { return at(x, 440, 1.100, P('M-13 7Q-17-8-8-11H9Q17-8 13 7Q0 12-13 7Z', '#d69a70') + line('M-5-9V2M1-10V2M7-9V2', '#a86c4a', 2) + box(-13, 4, 26, 6, '#8d8f9f', 3)); };
      o += '<g clip-path="url(#prH)"><g class="xpeek">' + at(505, 430, 1.16, man) + '</g></g>';
      o += P('M392 446Q420 452 452 455Q505 462 560 455Q596 451 622 444Q640 448 650 452Q506 482 368 452Z', '#7a5b45') + P('M392 446Q505 466 622 444Q600 454 505 459Q420 456 392 446Z', '#a88464', 'opacity=".7"');
      [[402, 436, 7], [428, 420, 5], [608, 436, 8], [586, 416, 5], [636, 450, 5], [380, 452, 5]].forEach(function (q) { o += C(q[0], q[1], q[2], '#9b7a5c') + C(q[0] - 1.5, q[1] - 2, q[2] * 0.5, '#c4a07c'); });
      o += at(660, 440, 1.300, line('M0 0L22-92', '#a8713f', 7) + line('M-1-2L20-90', '#d9a066', 2) + line('M12-94L34-90', '#c98f55', 8) + P('M-14-2Q-16 22-6 34Q10 30 14 4Z', '#a9b9cd') + P('M-14-2Q-16 22-6 34L-1 1Z', '#dbe5f0'));
      o += '<g class="xgrip">' + fist(446) + fist(562) + '</g>';
      // The sniper's laser rests on his headband.
      o += '<g class="xlaser">' + line('M1262 128L512 371', '#ff4a4a', 1.700, 'opacity=".8"') + C(512, 371, 10, 'url(#prA)') + C(512, 371, 3, '#ff8a7a') + '</g>';
      // A lantern, and the ball and chain that got left behind.
      o += '<g class="pglow">' + C(340, 424, 104, 'url(#prL)') + '</g>' + at(340, 450, 1.600, line('M-9-30Q0-46 9-30', '#33426a', 3) + box(-12, -32, 24, 6, '#465680', 2) + box(-10, -26, 20, 22, '#ffd46a', 2) + C(0, -15, 6, '#fff6cc') + line('M-10-26V-4M10-26V-4', '#465680', 3) + box(-13, -5, 26, 7, '#465680', 2));
      o += '<ellipse cx="1010" cy="452" rx="62" ry="9" fill="#1a2b42" opacity=".45"/>' + C(1034, 432, 22, '#26324f') + C(1027, 424, 8, '#6b7ea3', 'opacity=".7"'); var ch3 = ''; for (i = 0; i < 6; i++) ch3 += '<ellipse cx="' + (1006 - i * 13) + '" cy="' + (446 + (i % 2) * 3) + '" rx="8" ry="' + (i % 2 ? 3 : 5) + '" fill="none" stroke="#8fa2c2" stroke-width="3"/>'; o += ch3 + line('M930 440a13 9 0 1 1-6 14', '#8fa2c2', 6);
      // Footprints lead from the tunnel to the hole.
      for (i = 0; i < 11; i++) { var u4 = i / 10, fx4 = 690 + u4 * 440 - Math.sin(u4 * 3.1) * 10, fy4 = 452 - u4 * 84 - Math.sin(u4 * 3.1) * 16, fk = 1 - u4 * 0.4; if (fx4 > 925 && fx4 < 1065) continue; o += '<ellipse cx="' + f(fx4) + '" cy="' + f(fy4 + (i % 2 ? 5 : -5)) + '" rx="' + f(8 * fk) + '" ry="' + f(3.6 * fk) + '" fill="#1c2f45" opacity=".5"/>'; }
      o += photoSheet('prise', 20, W, H, r, function (x, y, a) { return C(x, y + top, 1.5 + a * 1.8, '#dfffa0', 'opacity="' + f(0.25 + a * 0.5) + '"'); }, '--g:90;animation-duration:64s');
    }
    return '<svg viewBox="0 ' + top + ' ' + W + ' ' + H + '" preserveAspectRatio="xM' + (port ? 'in' : 'id') + 'YMax slice"' + (port ? ' data-pan="1"' : '') + ' aria-hidden="true"><defs>' + defs + '</defs>' + o + '</svg>';
  }
