  // ---- The challenges' own backgrounds: Fowl Play's farm, Counter-Snipe's prison escape and Golden ticket's night fair ----
  // The farm and the fair are painted (bg/farm-scene.webp, bg/fair-scene.webp), with everything that moves lifted out of the
  // painting and drawn on top. The prison is drawn. Each scene is 1672 wide; the painting's own top edge is at y = 0 and its
  // foot at 464, so there is more sky above and a bank of grass in front. Tall screens see more sky, and pan across.
  var EVENT_SCENES = { farm: 1, prison: 1, fair: 1 };
  var EVENT_ART = { farm: ['scene', 'cock', 'hen-a', 'hen-b', 'robin', 'cloud'], fair: ['scene', 'carousel', 'pony-a', 'pony-b', 'flag', 'cloud'] };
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
    var still = function (color) {
      var cv = document.createElement('canvas'), keep = ctx; cv.width = 120; cv.height = 110; ctx = cv.getContext('2d');
      try { drawBird(56, 58, 60, color, 1, false, 0); } finally { ctx = keep; }
      return cv.toDataURL();
    };
    var bird = function (x, y, k, color, flip) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + (flip ? -k : k) + ' ' + k + ')"><image href="' + still(color) + '" x="-56" y="-82" width="120" height="110"/></g>'; };
    var defs = '', o = '', i, j;
    var pic = function (n, x, y, w, h, more) { return '<image href="bg/' + name + '-' + n + '.webp" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" preserveAspectRatio="none"' + (more || '') + '/>'; };
    var drift = function (x, y, k, i2, w, h) { return '<g class="pdrift" style="--a:' + (-50 - i2 * 14) + ';--b:' + (70 + i2 * 18) + ';animation-duration:' + (70 + i2 * 19) + 's;animation-delay:' + (-i2 * 27 - 9) + 's">' + pic('cloud', x, y, w * k, h * k) + '</g>'; };
    var flower = function (x, y, k, col) { var s = ''; for (var q = 0; q < 5; q++) s += '<ellipse cx="' + f(Math.cos(q * 1.257 - 1.57) * 8.5) + '" cy="' + f(Math.sin(q * 1.257 - 1.57) * 7.5) + '" rx="7" ry="6.4" fill="' + col + '"/>'; return at(x, y, k, s + C(0, 0, 4.6, '#ffc02e') + C(-1, -1.2, 2, '#ffe07a')); };
    // The bank of grass in front, with bushes at both ends and a few flowers.
    var bank = function (id, tones, petals, n) {
      var s = P('M0 474Q90 452 210 466T520 470T840 462T1180 471T1460 460T1672 470V560H0Z', 'url(#' + id + ')') + P('M0 474Q90 452 210 466T520 470T840 462T1180 471T1460 460T1672 470V476Q1560 464 1460 467T1180 478T840 469T520 477T210 473T0 482Z', tones[2], 'opacity=".55"');
      for (var q = 0; q < 34; q++) { var y = R(478, 552); s += tuft(R(0, W), y, R(0.5, 1), q % 2 ? tones[1] : tones[0]); }
      for (q = 0; q < n; q++) s += flower(R(20, W - 20), R(490, 548), R(0.7, 1.15), petals[q % petals.length]);
      return '<g transform="translate(0 -15)">' + s + '</g>' + box(0, 540, W, 20, tones[0]) + leaves([[18, 536, 58], [96, 556, 46], [170, 566, 34], [1660, 530, 60], [1582, 554, 46], [1512, 566, 32]], [tones[0], tones[1], tones[2]]);
    };

    if (name === 'farm') {
      defs = '<linearGradient id="fmS" gradientUnits="userSpaceOnUse" x1="0" y1="' + top + '" x2="0" y2="230"><stop offset="0" stop-color="#1a7be4"/><stop offset="' + f(-top / (230 - top) * 100) / 100 + '" stop-color="#2d9ffd"/><stop offset="1" stop-color="#a4e2ff"/></linearGradient>' + gradient('fmF', [[0, '#5fb03a'], [1, '#2d7d38']]) + gradient('fmH', [[0, '#8fce5c'], [1, '#6db33c']]) + glow('fmL', '#fff8d2', 0.9) +
        gradient('fmA', [[0, '#9a6238'], [1, '#70401f']]) + '<linearGradient id="fmR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c8" stop-opacity=".34"/><stop offset="1" stop-color="#fff6c8" stop-opacity="0"/></linearGradient>';
      o += skyBox('fmS');
      // The sun, with slow, soft rays.
      var sx = 1130, sy = port ? -270 : -235;
      o += C(sx, sy, 330, 'url(#fmL)') + '<g class="glowpulse" style="animation-duration:7s">' + C(sx, sy, 100, 'url(#fmL)') + '</g>' + C(sx, sy, 48, '#fffbe2');
      o += drift(560, -330, 0.95, 0, 184, 72) + drift(330, -170, 0.7, 1, 184, 72) + drift(1330, -300, 1.15, 2, 184, 72) + drift(800, -110, 0.8, 3, 184, 72) + drift(1080, 24, 1, 4, 184, 72);
      if (port) o += drift(100, -520, 1.2, 5, 184, 72) + drift(900, -500, 1.05, 6, 184, 72) + drift(1450, -480, 0.8, 7, 184, 72);
      o += P('M0 260Q400 190 840 246T1672 220V464H0Z', 'url(#fmH)') + pic('scene', 0, -176, 1672, 640);
      // The mill's sails.
      var sail = '';
      for (i = 0; i < 4; i++) sail += '<g transform="rotate(' + (i * 90 + 28) + ' 853 121)">' + P('M856 14H882V99H856Z', '#fff7e8') + P('M869 14H882V99H869Z', '#fbe9d2') + line('M857 35H881M857 56.500H881M857 78H881M869 15V98', '#dd9a5f', 2.4) + P('M850 9Q854 5 857 9V101L855.500 118H850.500L850 101Z', 'url(#fmA)') + P('M850 9Q851 7 852.500 7V112H850.500Z', '#54301a', 'opacity=".55"') + '</g>';
      o += '<g class="xspin" style="animation-duration:24s">' + C(853, 121, 118, '#000', 'opacity="0"') + sail + C(853, 121, 7.6, '#5b3a1e') + C(853, 121, 3.8, '#b8743c') + '</g>';
      o += '<g class="sway" style="animation-duration:3.6s">' + pic('cock', 1392, 8, 74, 84) + '</g>';
      o += '<g class="xhop" style="animation-delay:-2s">' + pic('robin', 120, 84, 60, 44) + '</g><g class="xhop">' + bird(1247, 262, 0.62, '#4b8fe0', true) + '</g>';
      o += '<g class="xpeck" style="animation-duration:5.6s">' + pic('hen-a', 1330, 386, 72, 61) + '</g><g class="xpeck" style="animation-duration:7.1s">' + pic('hen-b', 1406, 388, 64, 58) + '</g>';
      o += '<g class="pglow" style="animation-duration:14s">' + P('M1096 ' + (sy + 40) + 'L700 330H860L1118 ' + (sy + 50) + 'Z', 'url(#fmR)') + P('M1130 ' + (sy + 50) + 'L1040 330H1190L1152 ' + (sy + 50) + 'Z', 'url(#fmR)') + P('M1164 ' + (sy + 40) + 'L1450 330H1590L1178 ' + (sy + 30) + 'Z', 'url(#fmR)') + '</g>';
      o += bank('fmF', ['#2f8238', '#4fa53a', '#86c93f'], ['#fff', '#fff', '#ffd3e0'], 13);
      // The game's own birds on their way across, and feathers that come down after them.
      [['#e8743b', 32, -60, 0], ['#4b8fe0', 45, 20, 15], ['#f1c232', 57, -190, 31]].forEach(function (q) {
        o += '<g class="pbird" style="--fx:2160;animation-duration:' + q[1] + 's;animation-delay:' + (-q[3]) + 's"><g transform="translate(-240 ' + q[2] + ') scale(.6)"><svg width="120" height="110" viewBox="0 0 120 110" overflow="hidden"><image class="pstrip" href="' + photoBirdStrip(q[0]) + '" width="1440" height="110"/></svg></g></g>';
      });
      o += photoSheet('pfall', port ? 9 : 7, W, H, r, function (x, y, a, b) { return at(x, y + top, 0.5 + a * 0.4, P('M0-18Q9-6 4 12L0 20L-4 12Q-9-6 0-18Z', ['#fff', '#ffc9a4', '#bcdcff'][Math.floor(b * 3)]) + line('M0-10V24', '#b9a58c', 1.6), a * 360); }, '--g:70;animation-duration:46s');
    }

    if (name === 'fair') {
      defs = '<linearGradient id="frS" gradientUnits="userSpaceOnUse" x1="0" y1="' + top + '" x2="0" y2="300"><stop offset="0" stop-color="#100f47"/><stop offset="' + f(-top / (300 - top) * 100) / 100 + '" stop-color="#212383"/><stop offset="1" stop-color="#9a4f96"/></linearGradient>' + gradient('frF', [[0, '#3f7d3f'], [1, '#174a37']]) + gradient('frH', [[0, '#4b3f7c'], [1, '#a8685f']]) + gradient('frY', [[0, '#ffe27c'], [1, '#e79a24']]) + gradient('frP', [[0, '#ffd95c'], [1, '#e8a02c']], true) + gradient('frG', [[0, '#241a2f'], [1, '#54405c']], true) + glow('frL', '#ffd876', 0.8) + glow('frM', '#fff3c9', 0.55);
      o += skyBox('frS');
      var kinds = ['twinkle', 'twinkle b', 'twinkle c'], sky = [[], [], []];
      for (i = 0; i < (port ? 130 : 90); i++) sky[i % 3].push(C(R(0, W), top + r() * (-top + 20), R(0.8, 2.3), i % 7 ? '#fff' : '#ffe6b0'));
      sky.forEach(function (s, n) { o += '<g class="' + kinds[n] + '">' + s.join('') + '</g>'; });
      o += drift(200, -250, 0.9, 0, 230, 80) + drift(1240, -300, 1.05, 1, 230, 80) + drift(780, -170, 0.65, 2, 230, 80);
      if (port) o += drift(560, -470, 1.2, 3, 230, 80) + drift(1380, -500, 0.8, 4, 230, 80);
      // Fireworks far off, behind the tents and the wheel.
      [[980, -200, '#ffd876', 0], [520, -120, '#ff8fae', -3.2], [1130, port ? -430 : -290, '#8fe6dc', -6.1], [760, port ? -330 : -300, '#c9a2ff', -7.6]].forEach(function (w) {
        var s = C(0, 0, 110, '#000', 'opacity="0"'); for (var q = 0; q < 16; q++) { var af = q * Math.PI / 8, lo = q % 2 ? 0.62 : 1; s += line('M' + f(Math.cos(af) * 32 * lo) + ' ' + f(Math.sin(af) * 32 * lo) + 'L' + f(Math.cos(af) * 86 * lo) + ' ' + f(Math.sin(af) * 86 * lo), w[2], 3.6) + C(Math.cos(af) * 101 * lo, Math.sin(af) * 101 * lo, 4, '#fff6d6'); }
        o += '<g class="xboom" style="animation-delay:' + w[3] + 's">' + at(w[0], w[1], 1, s) + '</g>';
      });
      o += P('M0 300Q400 250 840 290T1672 270V464H0Z', 'url(#frH)') + pic('scene', 0, 0, 1672, 463) + '<g class="glowpulse" style="animation-duration:6s">' + C(833, 77, 95, 'url(#frM)') + '</g>';
      o += drift(436, 40, 1, 5, 230, 80);
      // The big wheel turns behind the carousel.
      var wx2 = 1349, wy2 = 169, wr = 153, wheel = C(wx2, wy2, wr + 26, '#000', 'opacity="0"'), spokes = '', cols = ['#ff5f7d', '#ffad2e', '#c27bf0', '#5cc4f2', '#ff5b55', '#7f9df2'];
      [[1330, 1254], [1342, 1290], [1356, 1408], [1368, 1444]].forEach(function (l, n) { o += line('M' + l[0] + ' 178L' + l[1] + ' 380', n % 3 ? '#1f1729' : '#2c2138', 9) + line('M' + (l[0] - 1.5) + ' 180L' + (l[1] - 1.5) + ' 378', '#8a5f86', 2.2); });
      o += line('M1296 262H1402M1276 318H1422', '#2c2138', 6);
      for (i = 0; i < 12; i++) { var an = i * Math.PI / 6 + 0.06; spokes += 'M' + wx2 + ' ' + wy2 + 'L' + f(wx2 + Math.cos(an) * wr) + ' ' + f(wy2 + Math.sin(an) * wr); }
      wheel += line(spokes, '#b48ad2', 5.5) + line(spokes, '#d9b6ea', 1.6) + C(wx2, wy2, wr * 0.67, 'none', 'stroke="#9a6fc4" stroke-width="5"') + C(wx2, wy2, wr, 'none', 'stroke="#5b3d86" stroke-width="8"') + C(wx2, wy2, wr, 'none', 'stroke="#c9a5e6" stroke-width="4.500"');
      for (i = 0; i < 36; i++) if (i % 3) { var ab = i * Math.PI / 18 + 0.06; wheel += C(wx2 + Math.cos(ab) * wr, wy2 + Math.sin(ab) * wr, 11, 'url(#frL)') + C(wx2 + Math.cos(ab) * wr, wy2 + Math.sin(ab) * wr, 4.2, '#ffe25e'); }
      for (i = 0; i < 12; i++) { var ac2 = i * Math.PI / 6 + 0.06, gx2 = wx2 + Math.cos(ac2) * wr, gy2 = wy2 + Math.sin(ac2) * wr; wheel += C(gx2, gy2, 22.5, '#2f1730') + C(gx2, gy2, 19.4, '#fff3ea') + C(gx2, gy2, 17.6, cols[i % 6]) + C(gx2, gy2, 9.4, '#ffeab8'); }
      o += '<g class="xspin" style="animation-duration:80s">' + wheel + '</g>' + C(wx2, wy2, 36, '#8a5312') + C(wx2, wy2, 32, 'url(#frY)') + C(wx2, wy2, 28, 'none', 'stroke="#ffeda6" stroke-width="1.800" opacity=".8"') + P('M0-20L6-7L20-6L9 3L13 17L0 9L-13 17L-9 3L-20-6L-6-7Z', '#fff3bf', 'transform="translate(' + wx2 + ' ' + wy2 + ')" stroke="#d98d1f" stroke-width="1.200"');
      // The carousel: poles, ponies going up and down, then its roof and platform.
      o += box(1374, 300, 5, 108, 'url(#frP)') + box(1531, 300, 5, 108, 'url(#frP)') + '<g class="xbob">' + pic('pony-a', 1330, 318, 94, 74) + '</g><g class="xbob" style="animation-delay:-1.4s">' + pic('pony-b', 1488, 314, 94, 76) + '</g>' + pic('carousel', 1316, 208, 280, 230);
      o += '<g class="xflag">' + pic('flag', 243, 28, 95, 44) + '</g>';
      // Every bulb glows on its own beat, and so do the lamps, the windows and the sign.
      var bulbs = [[], [], []];
      [232, 83, 216, 97, 199, 109, 300, 119, 168, 128, 140, 142, 339, 142, 108, 156, 379, 159, 74, 167, 419, 173, 695, 176, 458, 183, 658, 185, 758, 183, 499, 189, 620, 190, 539, 193, 580, 193, 781, 194, 1117, 202, 812, 205, 1078, 214, 849, 216, 1040, 222, 887, 224, 925, 228, 1002, 227, 964, 229].forEach(function (v, n, L) { if (n % 2 === 0) bulbs[(n / 2) % 3].push(C(v, L[n + 1], 19, 'url(#frL)') + C(v, L[n + 1], 4, '#fffbe0')); });
      bulbs.forEach(function (b, n) { o += '<g class="' + kinds[n] + '">' + b.join('') + '</g>'; });
      o += '<g class="pglow" style="animation-duration:7s">' + C(36, 178, 62, 'url(#frL)') + C(1616, 233, 62, 'url(#frL)') + '</g><g class="glowpulse" style="animation-duration:2.2s">' + C(543, 245, 62, 'url(#frL)') + '</g><g class="pglow">' + C(885, 307, 34, 'url(#frL)') + C(1060, 307, 34, 'url(#frL)') + '</g>';
      o += bank('frF', ['#1c5238', '#2f7040', '#5c9444'], ['#ffe9f2', '#ffd9a8'], 9);
      // Golden tickets and confetti float down.
      var ticket = function (k) { return '<g transform="scale(' + k + ')">' + P('M-60-28H60V-10A10 10 0 0 0 60 10V28H-60V10A10 10 0 0 0-60-10Z', 'url(#frY)', 'stroke="#a8691c" stroke-width="3"') + '<path d="M-50-20H50V20H-50Z" fill="none" stroke="#fff6cf" stroke-width="2.500" stroke-dasharray="5 4"/>' + P('M0-17L5-6L17-5L8 3L11 15L0 8L-11 15L-8 3L-17-5L-5-6Z', '#fffbe6', 'stroke="#b9771f" stroke-width="1.600"') + '</g>'; };
      o += photoSheet('pfall', port ? 13 : 10, W, H, r, function (x, y, a) { return at(x, y + top, 0.3 + a * 0.2, ticket(1), -50 + a * 100); }, '--g:80;animation-duration:40s');
      o += photoSheet('pfall', 34, W, H, r, function (x, y, a, b) { return box(x, y + top, 5 + a * 4, 3 + b * 4, ['#ffd876', '#ff8fae', '#8fe6dc', '#fff'][Math.floor(b * 4)], 0, 'opacity=".8" transform="rotate(' + f(a * 180) + ' ' + f(x) + ' ' + f(y + top) + ')"'); }, '--g:-60;animation-duration:27s');
    }

    if (name === 'prison') {
      defs = '<linearGradient id="prS" gradientUnits="userSpaceOnUse" x1="0" y1="' + top + '" x2="0" y2="260"><stop offset="0" stop-color="#081430"/><stop offset=".45" stop-color="#143463"/><stop offset=".8" stop-color="#2f6a92"/><stop offset="1" stop-color="#6fa9b4"/></linearGradient>' + gradient('prW', [[0, '#7388a6'], [1, '#4a5a7c']]) + gradient('prB', [[0, '#8092b0'], [0.6, '#5b6c90'], [1, '#44527a']]) + gradient('prG', [[0, '#51707a'], [1, '#2a4256']]) + gradient('prF', [[0, '#2f5a55'], [1, '#12303c']]) + gradient('prD', [[0, '#8a6a4e'], [1, '#553d33']]) + gradient('prT', [[0, '#93a4be'], [1, '#56658a']]) + gradient('prR', [[0, '#3a4c70'], [1, '#25345a']]) + gradient('prC', [[0, '#1b2b50'], [1, '#345a80']]) +
        glow('prM', '#e8f4ff', 0.6) + glow('prL', '#ffd98a', 0.85) + glow('prA', '#ff5a4a', 0.9) + '<linearGradient id="prK" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#fff6cc" stop-opacity=".62"/><stop offset=".7" stop-color="#fff6cc" stop-opacity=".16"/><stop offset="1" stop-color="#fff6cc" stop-opacity="0"/></linearGradient><clipPath id="prH"><path d="M390 250H640V441Q505 462 390 441Z"/></clipPath><clipPath id="prO"><path d="M1136 336L1130 292L1146 270L1142 244L1166 226L1188 214L1214 222L1236 214L1258 238L1254 262L1272 284L1264 336Z"/></clipPath>';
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
      o += '<g clip-path="url(#prO)">' + box(1120, 200, 160, 140, '#4f93a8') + C(1212, 252, 30, '#f3f5dd', 'opacity=".25"') + P('M1120 290Q1180 268 1280 286V340H1120Z', '#2d6a68') + P('M1190 340Q1196 304 1214 292L1222 292Q1222 310 1246 340Z', '#c9b98a') + P('M1150 296L1160 250L1172 296ZM1246 292L1256 254L1268 292Z', '#1f4c58') + '</g>';
      o += line('M1130 292L1146 270L1142 244L1166 226L1188 214L1214 222L1236 214L1258 238L1254 262', '#b9c8dc', 3, 'opacity=".7"');
      o += box(424, 138, 1248, 16, '#8da0bd', 3) + box(424, 138, 1248, 5, '#b7c7db', 2);
      var wire = ''; for (i = 0; i < 46; i++) wire += '<ellipse cx="' + (446 + i * 27) + '" cy="124" rx="17" ry="14" fill="none"/>';
      o += '<g stroke="#a7b8cf" stroke-width="2.200" opacity=".85">' + wire + '</g>'; var barb = ''; for (i = 0; i < 80; i++) barb += 'M' + (438 + i * 15.4) + ' ' + f(112 + (i * 7 % 24)) + 'l5 5m0-5l-5 5'; o += line(barb, '#d6e1ee', 1.6);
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
      // The alarm on the roof.
      o += box(204, -206, 26, 22, '#3a4a70', 3) + P('M203-206V-218A14 14 0 0 1 231-218V-206Z', '#ff5a4a') + C(212, -221, 3.4, '#ffd0c8') + '<g class="xalarm">' + C(217, -216, 92, 'url(#prA)') + '</g>';
      // The watchtower on the right, with a guard who has nodded off.
      o += '<ellipse cx="1482" cy="350" rx="106" ry="12" fill="#1a2b42" opacity=".5"/>' + P('M1424 348L1438-60H1526L1540 348Z', 'url(#prT)') + P('M1492-60H1526L1540 348H1500Z', '#3a4a72', 'opacity=".55"');
      var tw = ''; for (i = 0; i < 15; i++) { var ty2 = -36 + i * 26, tl = 1438 - (ty2 + 60) * 14 / 408, tq = 1526 + (ty2 + 60) * 14 / 408; tw += 'M' + f(tl) + ' ' + ty2 + 'H' + f(tq) + 'M' + f(tl + (i % 2 ? 24 : 50)) + ' ' + ty2 + 'v26' + 'M' + f(tl + (i % 2 ? 66 : 86)) + ' ' + ty2 + 'v26'; }
      o += line(tw, '#36456e', 2, 'opacity=".45"') + box(1462, 280, 40, 68, '#2a3557', 4) + box(1466, 284, 32, 64, '#6d4a34', 3) + box(1470, 62, 22, 34, '#ffcf70', 3) + line('M1481 62V96M1470 79H1492', '#2a3552', 3);
      o += P('M1400-60L1418-88H1546L1564-60Z', '#42527a') + box(1396, -100, 172, 18, '#93a4bf', 4) + box(1396, -100, 172, 6, '#c2cfe0', 3) + box(1412, -190, 140, 92, '#ffd98a', 0, 'opacity=".9"') + C(1482, -146, 42, '#fff1c0', 'opacity=".55"');
      o += P('M1492-100Q1490-138 1512-140Q1534-138 1534-100Z', '#2d4a86') + C(1509, -148, 14, '#f0bd95') + P('M1493-152Q1494-168 1511-168Q1526-166 1524-152Q1508-157 1493-152Z', '#233a6b') + line('M1489-150Q1500-156 1512-153', '#162647', 4) + line('M1500-147q4 3 7 0', '#6b4230', 2) + C(1510, -161, 2.6, '#ffd25e');
      o += line('M1414-190V-100M1458-190V-100M1550-190V-100', '#3f4f76', 6) + box(1408, -136, 148, 8, '#6a7a9d', 3) + P('M1388-188L1424-236H1540L1576-188Z', 'url(#prR)') + P('M1388-188L1424-236H1450L1430-188Z', '#5a6d95', 'opacity=".7"') + box(1384, -192, 196, 9, '#8496b4', 4) + line('M1482-236V-268', '#8496b4', 4) + C(1482, -270, 4, '#ff7a6a');
      ['z', 'z', 'z'].forEach(function (z, n) { o += '<g class="psmoke" style="--dx:36;--dy:-84;animation-duration:5.400s;animation-delay:' + (-n * 1.8) + 's">' + line('M1522-176h9l-9 11h9', '#f3f8ff', 3) + '</g>'; });
      // The searchlight sweeps over the yard; everyone keeps clear of it.
      o += '<g class="xsweep">' + C(1408, -118, 640, '#000', 'opacity="0"') + P('M1404-124L846 160A640 640 0 0 0 962 338L1410-108Z', 'url(#prK)') + '</g>' + box(1396, -132, 26, 26, '#2a3557', 5) + '<ellipse cx="1398" cy="-119" rx="7" ry="13" fill="#fffbe0"/>' + C(1396, -119, 34, 'url(#prL)');
      // Fallen bricks by the hole, and the guard dog, asleep at its kennel.
      [[1104, 344, 8], [1132, 352, -12], [1156, 344, 20], [1262, 348, -6], [1290, 354, 14], [1244, 358, 30], [1178, 360, -24]].forEach(function (q) { o += at(q[0], q[1], 1, box(-14, -8, 28, 15, '#7589aa', 3) + box(-14, -8, 28, 5, '#aabbd2', 3), q[2]); });
      o += '<ellipse cx="850" cy="396" rx="92" ry="10" fill="#1a2b42" opacity=".45"/>' + P('M812 394V336L858 300L904 336V394Z', '#9a6a45') + P('M838 394V356A20 20 0 0 1 878 356V394Z', '#33221f') + line('M802 342L858 296L914 342', '#c4493c', 11) + line('M804 339L858 294L912 339', '#e87a63', 3.5) + '<g class="xbreathe">' + P('M742 396Q738 370 770 366Q806 362 818 380Q824 390 820 396Z', '#c9966a') + '</g>' + C(748, 382, 15, '#d9a87c') + '<ellipse cx="737" cy="388" rx="10" ry="7.500" fill="#ecc9a4"/>' + C(729, 385, 3.4, '#33221f') + P('M752 370Q766 366 766 384Q762 394 754 388Q748 380 752 370Z', '#8f5f3e') + line('M741 380q4 3 7 0', '#4a2f22', 2);
      o += '<g class="psmoke" style="--dx:-24;--dy:-66;animation-duration:4.800s">' + line('M736 362h8l-8 10h8', '#e8f1ff', 2.8) + '</g>';
      // The tunnel: a heap of earth, a spade, and somebody checking whether it is safe.
      o += '<ellipse cx="505" cy="452" rx="150" ry="24" fill="#1a2b42" opacity=".45"/>' + P('M368 452Q390 408 440 412Q470 392 520 398Q590 392 612 420Q646 432 650 452Q506 482 368 452Z', 'url(#prD)') + '<ellipse cx="505" cy="436" rx="86" ry="22" fill="#241a22"/>' + P('M419 436A86 22 0 0 1 591 436Q560 422 505 422T419 436Z', '#3b2a2c');
      var man = C(0, -46, 30, '#f4c49c') + P('M-32-56Q-34-90 0-92Q34-90 32-56Q0-68-32-56Z', '#f2f5fb') + line('M-31-66Q0-79 31-66M-25-80Q0-90 25-80', '#33426a', 7) + P('M-35-52Q0-68 35-52L33-60Q0-74-33-60Z', '#d7deea') + '<g class="xlook">' + C(-10, -46, 7.6, '#fff') + C(12, -46, 7.6, '#fff') + C(-8, -45, 3.8, '#26304d') + C(14, -45, 3.8, '#26304d') + '</g>' + line('M-19-58q8-5 14-1M7-59q8-4 14 1', '#7a4a34', 3) + line('M-5-29q7 4 13-1', '#8a4a38', 3) + P('M-3-42Q4-37 3-34Q-3-32-6-35Z', '#e0a27c') + P('M-36 30V2Q-34-18 0-18T36 2V30Z', '#f2f5fb') + line('M-34 2Q0-8 34 2M-36 17Q0 8 36 17', '#33426a', 8);
      o += '<g clip-path="url(#prH)"><g class="xpeek">' + at(505, 436, 1.12, man) + '</g></g>';
      o += P('M392 446Q420 452 452 455Q505 462 560 455Q596 451 622 444Q640 448 650 452Q506 482 368 452Z', '#7a5b45') + P('M392 446Q505 466 622 444Q600 454 505 459Q420 456 392 446Z', '#a88464', 'opacity=".7"');
      [[402, 436, 7], [428, 420, 5], [608, 436, 8], [586, 416, 5], [636, 450, 5], [380, 452, 5]].forEach(function (q) { o += C(q[0], q[1], q[2], '#9b7a5c') + C(q[0] - 1.5, q[1] - 2, q[2] * 0.5, '#c4a07c'); });
      o += at(652, 446, 1, line('M0 0L22-92', '#a8713f', 7) + line('M-1-2L20-90', '#d9a066', 2) + line('M12-94L34-90', '#c98f55', 8) + P('M-14-2Q-16 22-6 34Q10 30 14 4Z', '#a9b9cd') + P('M-14-2Q-16 22-6 34L-1 1Z', '#dbe5f0'));
      // A lantern, and the ball and chain that got left behind.
      o += '<g class="pglow">' + C(352, 430, 74, 'url(#prL)') + '</g>' + at(352, 446, 1, line('M-9-30Q0-46 9-30', '#33426a', 3) + box(-12, -32, 24, 6, '#465680', 2) + box(-10, -26, 20, 22, '#ffd46a', 2) + C(0, -15, 6, '#fff6cc') + line('M-10-26V-4M10-26V-4', '#465680', 3) + box(-13, -5, 26, 7, '#465680', 2));
      o += '<ellipse cx="1010" cy="452" rx="62" ry="9" fill="#1a2b42" opacity=".45"/>' + C(1034, 432, 22, '#26324f') + C(1027, 424, 8, '#6b7ea3', 'opacity=".7"'); var ch3 = ''; for (i = 0; i < 6; i++) ch3 += '<ellipse cx="' + (1006 - i * 13) + '" cy="' + (446 + (i % 2) * 3) + '" rx="8" ry="' + (i % 2 ? 3 : 5) + '" fill="none" stroke="#8fa2c2" stroke-width="3"/>'; o += ch3 + line('M930 440a13 9 0 1 1-6 14', '#8fa2c2', 6);
      // Footprints lead from the tunnel to the hole.
      for (i = 0; i < 11; i++) { var u4 = i / 10, fx4 = 690 + u4 * 440 - Math.sin(u4 * 3.1) * 10, fy4 = 452 - u4 * 84 - Math.sin(u4 * 3.1) * 16, fk = 1 - u4 * 0.4; if (fx4 > 925 && fx4 < 1065) continue; o += '<ellipse cx="' + f(fx4) + '" cy="' + f(fy4 + (i % 2 ? 5 : -5)) + '" rx="' + f(8 * fk) + '" ry="' + f(3.6 * fk) + '" fill="#1c2f45" opacity=".5"/>'; }
      o += bank('prF', ['#16383f', '#22504e', '#3b7566'], ['#d8e6f5', '#b9d3ee'], 6);
      o += photoSheet('prise', 20, W, H, r, function (x, y, a) { return C(x, y + top, 1.5 + a * 1.8, '#dfffa0', 'opacity="' + f(0.25 + a * 0.5) + '"'); }, '--g:90;animation-duration:64s');
    }
    return '<svg viewBox="0 ' + top + ' ' + W + ' ' + H + '" preserveAspectRatio="xM' + (port ? 'in' : 'id') + 'YMax slice"' + (port ? ' data-pan="1"' : '') + ' aria-hidden="true"><defs>' + defs + '</defs>' + o + '</svg>';
  }
