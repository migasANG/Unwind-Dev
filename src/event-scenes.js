  // ---- The challenges' own backgrounds: Fowl Play's farm, Counter-Snipe's prison escape and Golden ticket's night fair ----
  // The farm and the fair are painted (bg/farm-scene.webp, bg/fair-scene.webp), with everything that moves lifted out of the
  // painting and drawn on top. The prison is drawn. Each scene is 1672 wide; the painting starts at y = 0, so there is
  // more sky above it. Tall screens see more sky, and pan across.
  var EVENT_SCENES = { farm: 1, prison: 1, fair: 1 };
  var EVENT_ART = { farm: ['scene-2', 'cock', 'cloud'], fair: ['scene-2', 'carousel', 'pony-a', 'pony-b', 'flag', 'cloud'] };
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
      o += P('M0 260Q400 190 840 246T1672 220V464H0Z', 'url(#fmH)') + pic('scene-2', 0, -176, 1672, 750);
      // The mill's sails.
      var sail = '';
      for (i = 0; i < 4; i++) sail += '<g transform="rotate(' + (i * 90 + 28) + ' 853 121)">' + P('M856 14H882V99H856Z', '#fff7e8') + P('M869 14H882V99H869Z', '#fbe9d2') + line('M857 35H881M857 56.500H881M857 78H881M869 15V98', '#dd9a5f', 2.4) + P('M850 9Q854 5 857 9V101L855.500 118H850.500L850 101Z', 'url(#fmA)') + P('M850 9Q851 7 852.500 7V112H850.500Z', '#54301a', 'opacity=".55"') + '</g>';
      o += '<g class="xspin" style="animation-duration:24s">' + C(853, 121, 118, '#000', 'opacity="0"') + sail + C(853, 121, 7.6, '#5b3a1e') + C(853, 121, 3.8, '#b8743c') + '</g>';
      o += '<g class="sway" style="animation-duration:3.6s">' + pic('cock', 1392, 8, 74, 84) + '</g>';
      // The sling's rope: wound round both prongs, with the leather pouch hanging between them.
      var wrap = function (x, y, t) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + t + ')">' + box(-13, -10, 26, 21, '#8d6a3c', 5) + line('M-11-6.500Q0-3 11-6.500M-11 0Q0 3.500 11 0M-11 6.500Q0 10 11 6.500', '#f3deb0', 5) + line('M-11-8Q0-4.500 11-8M-11-1.500Q0 2 11-1.500M-11 5Q0 8.500 11 5', '#fff4d4', 1.500) + '</g>'; };
      var cord = 'M411 298C410 326 420 348 437 356M494 296C495 326 486 348 469 356';
      o += '<g class="xband">' + line(cord, '#8d6a3c', 9.500) + line(cord, '#ecd3a0', 6.500) + line(cord, '#b8935a', 6.500, 'stroke-dasharray="1.500 6" stroke-linecap="butt"') + P('M431 350Q453 361 475 350Q481 366 470 376Q453 385 436 376Q425 366 431 350Z', '#6d3a20') + P('M434 353Q453 363 472 353Q476 364 467 371Q453 378 439 371Q430 364 434 353Z', '#a35e35') + P('M438 356Q453 364 468 356Q465 363 453 365Q441 363 438 356Z', '#c98452') + C(437, 357, 2.600, '#4a2614') + C(469, 357, 2.600, '#4a2614') + '</g>' + wrap(411, 293, -8) + wrap(493, 291, 12);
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
      o += shade(690, 453, 20, 4.500, '#2f6a24', 0.45) + '<g class="xhop" style="animation-delay:-2.600s;animation-duration:4.200s">' + bird(690, 454, 0.8, '#e8743b', true) + '</g>';
      // Hens with a life of their own: they walk a little, stop to peck, turn round and walk back. Chicks follow.
      var hen = function (x, y, k, c, dur, go, delay) {
        var tm = 'animation-duration:' + dur + 's;animation-delay:' + delay + 's', leg = function (lx, cl) { return '<g class="' + cl + '" style="' + tm + '">' + line('M' + lx + '-17V-2', '#e08a1e', 3.600) + line('M' + (lx - 5) + ' 0L' + lx + '-3L' + (lx + 8) + ' 0M' + lx + '-3L' + (lx + 3) + ' 1', '#e08a1e', 2.800) + '</g>'; };
        var tail = [['M-20-33C-36-34-48-46-49-62C-39-60-30-52-22-42Z', c[2]], ['M-18-36C-31-42-40-56-37-72C-28-68-20-56-15-45Z', c[1]], ['M-14-38C-24-48-28-62-22-76C-14-70-9-58-8-46Z', c[2]]].map(function (t) { return P(t[0], t[1], 'stroke="' + c[3] + '" stroke-width="1.200"'); }).join('');
        var body = P('M-25-37C-28-20-13-10 4-10C22-10 32-23 29-38C27-49 17-53 9-47C-1-39-13-37-25-37Z', c[0]) + P('M-25-34C-25-19-12-10 4-10C17-10 27-17 29-29C19-18-8-16-25-34Z', c[1], 'opacity=".75"');
        var wing = '<g class="xwing" style="' + tm + '">' + P('M10-41C-2-44-14-38-21-27C-16-27-14-25-12-22C-8-24-5-22-3-18C8-19 15-28 10-41Z', c[2], 'stroke="' + c[3] + '" stroke-width="1.200"') + line('M-13-28Q-3-33 5-35M-5-23Q2-27 8-31', c[3], 1.500, 'opacity=".7"') + '</g>';
        var head = '<g class="xhead" style="' + tm + '">' + P('M9-47C10-60 14-71 23-74C33-76 40-68 38-59C36-49 33-42 30-34C22-27 11-33 9-47Z', c[0]) + P('M11-44C14-34 24-31 30-36L31-40C25-36 17-38 11-44Z', c[1], 'opacity=".7"') + P('M16-72C12-80 18-86 23-81C24-89 32-89 32-81C38-85 41-77 36-71C30-76 22-76 16-72Z', '#e23a33') + P('M37-66L52-61L37-56Z', '#f5a524') + P('M37-61L52-61L37-56Z', '#d9861a') + P('M35-56C41-55 41-46 36-44C32-46 32-53 35-56Z', '#e23a33') + C(30, -65, 4.200, '#fff') + C(31.200, -64.800, 2.700, '#2a1a16') + C(32, -66, 0.900, '#fff') + '</g>';
        return '<g class="xwalk" style="--w:' + go + ';' + tm + '">' + at(x, y, k, shade(3, 1, 27, 4.500, '#2f6a24', 0.45) + leg(-4, 'xlegb') + leg(8, 'xlega') + tail + body + wing + head) + '</g>';
      };
      var chick = function (x, y, d) { return shade(x, y + 1, 10, 2.400, '#2f6a24', 0.4) + '<g class="xhop" style="animation-duration:' + d + 's;animation-delay:-' + d / 3 + 's">' + at(x, y, 0.82, line('M-3-6V0M4-6V0', '#e08a1e', 2) + P('M-11-13C-16-14-17-19-15-22C-12-20-10-18-8-17Z', '#f2bd2c') + '<ellipse cx="0" cy="-12" rx="11" ry="9" fill="#ffd94d"/>' + C(7, -22, 7.500, '#ffe26b') + P('M13-24L20-21.500L13-19Z', '#f08c1c') + C(9.500, -23, 1.500, '#2a1a16') + P('M-6-14Q0-17 5-12Q0-6-6-9Z', '#f2bd2c')) + '</g>'; };
      o += hen(1420, 426, 0.92, ['#fffdf6', '#e3d8c6', '#f1e8d8', '#b9a98f'], 15, 52, -2) + hen(1010, 418, 0.86, ['#4c4a5c', '#2f2d3d', '#5f5d73', '#22202c'], 19, 40, -11) + hen(1330, 462, 1.02, ['#d8743a', '#a94f22', '#b85a2a', '#7e3716'], 17, 60, -7);
      o += chick(1402, 466, 3.600) + chick(1428, 460, 4.700) + chick(1448, 470, 4.100);
      o += '<g class="pglow" style="animation-duration:14s">' + P('M1096 ' + (sy + 40) + 'L700 330H860L1118 ' + (sy + 50) + 'Z', 'url(#fmR)') + P('M1130 ' + (sy + 50) + 'L1040 330H1190L1152 ' + (sy + 50) + 'Z', 'url(#fmR)') + P('M1164 ' + (sy + 40) + 'L1450 330H1590L1178 ' + (sy + 30) + 'Z', 'url(#fmR)') + '</g>';
      // The game's own birds on their way across, and feathers that come down after them.
      [['#e8743b', 32, -262, 5], ['#4b8fe0', 45, -318, 15], ['#f1c232', 57, -228, 31]].forEach(function (q) {
        o += '<g class="pbird" style="--fx:2160;animation-duration:' + q[1] + 's;animation-delay:' + (-q[3]) + 's"><g transform="translate(-240 ' + q[2] + ') scale(.6)"><svg width="120" height="110" viewBox="0 0 120 110" overflow="hidden"><image class="pstrip" href="' + photoBirdStrip(q[0]) + '" width="1440" height="110"/></svg></g></g>';
      });
      o += photoSheet('pfall', port ? 9 : 7, W, H, r, function (x, y, a, b) { return at(x, y + top, 0.5 + a * 0.4, P('M0-18Q9-6 4 12L0 20L-4 12Q-9-6 0-18Z', ['#fff', '#ffc9a4', '#bcdcff'][Math.floor(b * 3)]) + line('M0-10V24', '#b9a58c', 1.6), a * 360); }, '--g:70;animation-duration:46s');
    }

    if (name === 'fair') {
      defs = '<linearGradient id="frS" gradientUnits="userSpaceOnUse" x1="0" y1="' + top + '" x2="0" y2="300"><stop offset="0" stop-color="#100f47"/><stop offset="' + f(-top / (300 - top) * 100) / 100 + '" stop-color="#212383"/><stop offset="1" stop-color="#9a4f96"/></linearGradient>' + gradient('frH', [[0, '#4b3f7c'], [1, '#a8685f']]) + gradient('frY', [[0, '#ffe27c'], [1, '#e79a24']]) + gradient('frP', [[0, '#ffd95c'], [1, '#e8a02c']], true) + gradient('frG', [[0, '#241a2f'], [1, '#54405c']], true) + glow('frL', '#ffd876', 0.8) + glow('frM', '#fff3c9', 0.55);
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
      o += P('M0 300Q400 250 840 290T1672 270V464H0Z', 'url(#frH)') + pic('scene-2', 0, 0, 1672, 573);
      o += drift(436, 40, 1, 5, 230, 80);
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
      o += tied(131, 408, 92, 316, 0.84, hues[3], 3.300, 1) + tied(131, 408, 172, 320, 0.84, hues[4], 3.900, 2.200) + tied(131, 408, 78, 262, 0.98, hues[0], 4.300, 0.400) + tied(131, 408, 186, 266, 0.98, hues[2], 3.700, 3) + tied(131, 408, 131, 238, 1.080, hues[1], 4.800, 1.700);
      o += shade(131, 424, 24, 4.500, '#3a1a2e', 0.4) + box(114, 405, 34, 19, 'url(#frY)', 5) + box(114, 405, 34, 6, '#fff0b0', 3) + line('M122 405Q131 398 140 405', '#c9781c', 3);
      // Now and then one gets away and sails up into the night.
      [[360, 0.900, 0, 34, 0], [770, 0.720, 2, 43, 15], [1560, 0.950, 5, 38, 24], [1010, 0.660, 3, 49, 36], [600, 0.800, 4, 41, 8]].forEach(function (b) { o += '<g class="xaway" style="--h:' + (H + 260) + ';animation-duration:' + b[3] + 's;animation-delay:-' + b[4] + 's">' + line('M' + b[0] + ' ' + f(640 + 39 * b[1]) + 'q-9 22 0 42t-3 40', '#fff2f6', 1.600) + toon(b[0], 640, b[1], hues[b[2]]) + '</g>'; });
      // The ticket seller at his window.
      o += box(487, 317, 112, 54, '#7b3a26', 0, 'opacity=".28"') + C(543, 330, 60, 'url(#frL)');
      o += '<g class="xbreathe" style="animation-duration:3.200s">' + P('M526 372V360Q528 349 545 349T566 360V372Z', '#fff8ec') + P('M526 372V360Q528 351 538 349L542 372ZM566 372V360Q564 351 553 349L549 372Z', '#c0324b') + line('M532 354V372M560 354V372', '#8d1f38', 1.500) + P('M540 351L545.500 354.500L551 351V358L545.500 355.500L540 358Z', '#2b3f8f') + '</g>';
      o += '<g class="xnod">' + C(545.500, 337, 12.500, '#f3c39b') + C(533.500, 338, 2.800, '#e3ab82') + C(557.500, 338, 2.800, '#e3ab82') + P('M533 335Q532 327 537 325H554Q559 327 558 335Q553 330 545.500 330T533 335Z', '#6d3f22') + box(530, 325.500, 31, 4, '#f6e2ae', 2) + box(536, 317, 19, 9, '#f6e2ae', 2) + box(536, 322, 19, 3.600, '#c0324b') + C(541.500, 337, 1.700, '#2a1a22') + C(550.500, 337, 1.700, '#2a1a22') + P('M536 343Q541 339 545.500 342Q550 339 555 343Q550 346.500 545.500 344Q541 346.500 536 343Z', '#6d3f22') + line('M543 347.500Q545.500 349.500 548 347.500', '#a8553f', 1.400) + '</g>';
      // Six people take turns: they wait, step up, buy, and walk off to the tent with their ticket.
      var pay = 48, stub = function (k) { return '<g transform="scale(' + k + ')">' + P('M-60-28H60V-10A10 10 0 0 0 60 10V28H-60V10A10 10 0 0 0-60-10Z', 'url(#frY)', 'stroke="#a8691c" stroke-width="5"') + P('M0-17L5-6L17-5L8 3L11 15L0 8L-11 15L-8 3L-17-5L-5-6Z', '#fffbe6') + '</g>'; };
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
      // The counter's edge comes in front, and a ticket crosses it for everyone who pays.
      o += '<g class="xsell">' + line('M560 360Q584 352 604 366', '#fff8ec', 8) + C(606, 366, 4.600, '#f3c39b') + at(617, 362, 1, stub(0.190), -8) + '</g>';
      // Every bulb glows on its own beat, and so do the lamps, the windows and the sign.
      var bulbs = [[], [], []];
      [232, 83, 216, 97, 199, 109, 300, 119, 168, 128, 140, 142, 339, 142, 108, 156, 379, 159, 74, 167, 419, 173, 695, 176, 458, 183, 658, 185, 758, 183, 499, 189, 620, 190, 539, 193, 580, 193, 781, 194, 1117, 202, 812, 205, 1078, 214, 849, 216, 1040, 222, 887, 224, 925, 228, 1002, 227, 964, 229].forEach(function (v, n, L) { if (n % 2 === 0) bulbs[(n / 2) % 3].push(C(v, L[n + 1], 19, 'url(#frL)') + C(v, L[n + 1], 4, '#fffbe0')); });
      bulbs.forEach(function (b, n) { o += '<g class="' + kinds[n] + '">' + b.join('') + '</g>'; });
      o += '<g class="pglow" style="animation-duration:7s">' + C(36, 178, 62, 'url(#frL)') + C(1616, 233, 62, 'url(#frL)') + '</g><g class="glowpulse" style="animation-duration:2.2s">' + C(543, 245, 62, 'url(#frL)') + '</g><g class="pglow">' + C(885, 307, 34, 'url(#frL)') + C(1060, 307, 34, 'url(#frL)') + '</g>';
      // Confetti drifts over everything.
      o += photoSheet('pfall', 34, W, H, r, function (x, y, a, b) { return box(x, y + top, 5 + a * 4, 3 + b * 4, ['#ffd876', '#ff8fae', '#8fe6dc', '#fff'][Math.floor(b * 4)], 0, 'opacity=".8" transform="rotate(' + f(a * 180) + ' ' + f(x) + ' ' + f(y + top) + ')"'); }, '--g:-60;animation-duration:27s');
    }

    if (name === 'prison') {
      defs = '<linearGradient id="prS" gradientUnits="userSpaceOnUse" x1="0" y1="' + top + '" x2="0" y2="260"><stop offset="0" stop-color="#081430"/><stop offset=".45" stop-color="#143463"/><stop offset=".8" stop-color="#2f6a92"/><stop offset="1" stop-color="#6fa9b4"/></linearGradient>' + gradient('prW', [[0, '#7388a6'], [1, '#4a5a7c']]) + gradient('prB', [[0, '#8092b0'], [0.6, '#5b6c90'], [1, '#44527a']]) + gradient('prG', [[0, '#51707a'], [1, '#2a4256']]) + gradient('prV', [[0, '#a3b4cc'], [0.350, '#7f91b0'], [1, '#3d4c76']], true) + gradient('prI', [[0, '#ffe9ad'], [1, '#f0b45e']]) + gradient('prD', [[0, '#8a6a4e'], [1, '#553d33']]) + gradient('prT', [[0, '#93a4be'], [1, '#56658a']]) + gradient('prR', [[0, '#3a4c70'], [1, '#25345a']]) + gradient('prC', [[0, '#1b2b50'], [1, '#345a80']]) +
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
      o += '<g clip-path="url(#prO)">' + box(1120, 200, 160, 140, '#4f93a8') + P('M1120 290Q1180 268 1280 286V340H1120Z', '#2d6a68') + P('M1190 340Q1196 304 1214 292L1222 292Q1222 310 1246 340Z', '#c9b98a') + P('M1150 296L1160 250L1172 296ZM1246 292L1256 254L1268 292Z', '#1f4c58') + '</g>';
      o += line('M1130 292L1146 270L1142 244L1166 226L1188 214L1214 222L1236 214L1258 238L1254 262', '#b9c8dc', 3, 'opacity=".7"');
      o += box(424, 138, 1248, 16, '#8da0bd', 3) + box(424, 138, 1248, 5, '#b7c7db', 2);
      // Razor wire: posts leaning out, three taut strands, and two coils of loops with blades on them.
      var posts = ''; for (i = 0; i < 9; i++) posts += 'M' + (462 + i * 148) + ' 142V112L' + (448 + i * 148) + ' 88M' + (462 + i * 148) + ' 112L' + (476 + i * 148) + ' 88';
      var coil = function (cy, rx, ry, step, ph, x0, x1) {
        var d = '', n = Math.round((x1 - x0) / step * 14), b = '';
        for (var q = 0; q <= n; q++) {
          var a = q / 14 * Math.PI * 2 + ph, x = x0 + q / 14 * step + Math.cos(a) * rx, y = cy + Math.sin(a) * ry; d += (q ? 'L' : 'M') + f(x) + ' ' + f(y);
          // A blade: a small double-pointed fin along the wire.
          if (q % 5 === 2) { var tx = -Math.sin(a) * rx + step / 6.280, ty = Math.cos(a) * ry, tl = Math.sqrt(tx * tx + ty * ty) || 1; tx /= tl; ty /= tl; b += 'M' + f(x - tx * 5.500 - ty * 2.200) + ' ' + f(y - ty * 5.500 + tx * 2.200) + 'L' + f(x) + ' ' + f(y) + 'L' + f(x + tx * 5.500 - ty * 2.200) + ' ' + f(y + ty * 5.500 + tx * 2.200) + 'L' + f(x + tx * 5.500 + ty * 2.200) + ' ' + f(y + ty * 5.500 - tx * 2.200) + 'L' + f(x) + ' ' + f(y) + 'L' + f(x - tx * 5.500 + ty * 2.200) + ' ' + f(y - ty * 5.500 - tx * 2.200) + 'Z'; }
        }
        return [d, b];
      };
      var ca1 = coil(113, 21, 21, 25, 0, 440, 1690), ca2 = coil(113, 21, 21, 25, 2.600, 452, 1690);
      o += line(ca2[0], '#3c4d72', 3) + P(ca2[1], '#56698f') + line(posts, '#2b3a5e', 7) + line(posts, '#7f92b3', 2.200, 'transform="translate(-1.500 0)"');
      o += line('M440 132H1690M440 98H1690M440 88H1690', '#8fa3c2', 1.800) + line(ca1[0], '#5d7199', 3.600) + line(ca1[0], '#d3dfee', 1.700, 'transform="translate(-.6 -.8)"') + P(ca1[1], '#eef4fb');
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
      // The watchtower on the right: a round stone shaft, a gallery on brackets, and a lit cabin with a guard who has nodded off.
      o += shade(1484, 352, 116, 13, '#1a2b42', 0.5);
      o += P('M1412 350L1422 322H1546L1556 350Z', '#6b7c9c') + P('M1412 350L1422 322H1450L1446 350Z', '#94a5bf') + P('M1518 322H1546L1556 350H1524Z', '#41517a') + box(1418, 316, 132, 9, '#9badc7', 3);
      o += P('M1430 318L1440-30H1528L1538 318Z', 'url(#prV)');
      var course = '', chip = ''; for (i = 0; i < 14; i++) { var ty2 = -30 + i * 25, hw = 44 + (ty2 + 30) * 10 / 348; course += 'M' + f(1484 - hw) + ' ' + ty2 + 'Q1484 ' + (ty2 + 9) + ' ' + f(1484 + hw) + ' ' + ty2; for (j = 0; j < 4; j++) { var ua = (j + (i % 2 ? 0.300 : 0.800)) / 4 * 2 - 1, ux = Math.sin(ua * 1.450) * hw * 0.990; course += 'M' + f(1484 + ux) + ' ' + f(ty2 + 8 * (1 - ua * ua)) + 'v25'; if (r() < 0.300) chip += box(1484 + ux + 2, ty2 + 7 * (1 - ua * ua) + 3, 15 * (1.200 - Math.abs(ua)), 18, r() < 0.500 ? '#c0cfe2' : '#33426b', 3, 'opacity=".32"'); } }
      o += chip + line(course, '#33426b', 2, 'opacity=".5"');
      // An iron-bound door with a lamp above it.
      o += P('M1456 350V296A28 28 0 0 1 1512 296V350Z', '#aebdd2') + P('M1462 350V297A22 22 0 0 1 1506 297V350Z', '#5f3d2a') + line('M1473 279V350M1484 276V350M1495 279V350', '#3f271b', 2) + line('M1462 304H1482M1462 334H1482', '#2a3552', 5) + C(1499, 322, 3, '#ffd25e') + '<g class="pglow">' + C(1484, 254, 44, 'url(#prL)') + '</g>' + P('M1476 250H1492L1489 262H1479Z', '#ffe08a') + P('M1473 250L1484 241L1495 250Z', '#2a3552');
      // Brackets and gallery.
      for (i = 0; i < 5; i++) o += P('M' + (1414 + i * 31) + '-60H' + (1430 + i * 31) + 'L' + f(1430 + i * 31 + (2 - i) * 8) + '-26H' + f(1422 + i * 31 + (2 - i) * 9) + 'Z', i < 2 ? '#7486a6' : i < 4 ? '#5a6b90' : '#41517a');
      o += box(1386, -72, 196, 15, '#8fa1bd', 4) + box(1386, -72, 196, 5, '#cbd8e8', 3) + box(1386, -61, 196, 4, '#4a5a80', 2);
      // The cabin, warm inside.
      o += box(1410, -178, 148, 108, '#3a2c3a') + box(1416, -174, 136, 102, 'url(#prI)') + C(1484, -140, 50, 'url(#prL)');
      o += box(1424, -164, 30, 22, '#8d6a48', 2) + box(1427, -161, 24, 16, '#e8dcc0') + line('M1430-157h15M1430-153h18M1430-149h11', '#9a8468', 1.500) + line('M1536-166V-140', '#5c3f33', 3) + C(1536, -138, 3, '#ffd25e') + line('M1484-174V-164', '#5c3f33', 2) + P('M1474-157Q1476-166 1484-166T1494-157Z', '#5c3f33') + C(1484, -156, 4.500, '#fffbe0');
      // The guard: asleep in his chair, and a second pose for when something startles him.
      var cap2 = P('M-21-6Q-22-26 0-27Q22-26 21-6Q0-13-21-6Z', '#2c4a8c') + P('M-21-6Q0-13 21-6L20-1Q0-8-20-1Z', '#1b2f60') + P('M-21-3Q-33-1-34 4Q-18 2-6-2Q-14-5-21-3Z', '#14224a') + P('M0-24L2.500-19L8-18.500L4-15L5-10L0-12.500L-5-10L-4-15L-8-18.500L-2.500-19Z', '#ffd25e');
      var bust = P('M-30 44V20Q-26 2 0 2T30 20V44Z', '#33549c') + P('M8 3Q26 6 30 20V44H14Z', '#223c78', 'opacity=".7"') + P('M-8 3L0 14L8 3L5 0H-5Z', '#e8eef8') + P('M-3 10H3L5 28L0 33L-5 28Z', '#16264f') + P('M-22 18L-12 16V26L-17 29L-22 26Z', '#ffd25e') + line('M-26 14L-14 10M26 14L14 10', '#ffd25e', 3);
      var face = C(0, 0, 18, '#f0bd95') + C(18, 2, 4, '#dca27a') + P('M-9 7Q-4 3 0 6Q4 3 9 7Q4 12 0 9Q-4 12-9 7Z', '#6b4230') + '<ellipse cx="-3" cy="4" rx="4" ry="3" fill="#e2a37c"/>';
      o += box(1472, -122, 68, 50, '#5c3f33', 8);
      o += '<g class="xguard">' + C(1506, -112, 60, '#000', 'opacity="0"') +
        '<g class="gsleep"><g class="xbreathe">' + at(1506, -116, 1, bust) + '</g><g class="xdoze">' + at(1496, -126, 1, face + line('M-13-1Q-9 2.500-5-1M4-1Q8 2.500 12-1', '#4a2f22', 2.200) + '<ellipse cx="0" cy="13" rx="3" ry="2.200" fill="#8a4a38"/>' + cap2, -16) + '</g>' + line('M1480-84Q1494-94 1508-88', '#33549c', 11) + C(1511, -88, 6, '#f0bd95') + '</g>' +
        '<g class="gwake">' + at(1506, -118, 1, bust) + at(1504, -137, 1, face + '<ellipse cx="-8" cy="-2" rx="5" ry="5.500" fill="#fff"/><ellipse cx="7" cy="-2" rx="5" ry="5.500" fill="#fff"/><g class="glance">' + C(-8, -1, 2.400, '#2a1a22') + C(7, -1, 2.400, '#2a1a22') + '</g>' + P('M-14-9H-2V-2.500Q-8-4-14-2.500Z', '#dca27a') + P('M1-9H13V-4Q7-5.500 1-4Z', '#dca27a') + line('M-13-10Q-8-13-3-11M2-12Q8-14 13-9', '#6b4230', 2.400) + '<ellipse cx="0" cy="13.500" rx="3.500" ry="4" fill="#6b2f2a"/>' + cap2, 4) + line('M1478-88L1470-108M1534-88L1544-106', '#33549c', 11) + C(1469, -112, 6, '#f0bd95') + C(1545, -110, 6, '#f0bd95') + '<g transform="translate(-13 0)"><g class="gbang">' + P('M1540-172L1546-150H1552L1556-172Z', '#ffdf4d', 'stroke="#2a2036" stroke-width="2.500"') + C(1548, -142, 5, '#ffdf4d', 'stroke="#2a2036" stroke-width="2.500"') + '</g></g></g></g>';
      // Posts, rail and roof in front of him.
      o += line('M1413-178V-70M1555-178V-70', '#31406a', 8) + line('M1411-178V-70M1553-178V-70', '#7486a6', 2) + line('M1390-100H1578', '#31406a', 6) + line('M1390-102H1578', '#9badc7', 2);
      var rail = ''; for (i = 0; i < 13; i++) rail += 'M' + (1393 + i * 15.200) + '-98V-72'; o += line(rail, '#31406a', 3.500);
      o += P('M1376-176Q1430-196 1452-236H1516Q1538-196 1592-176Z', 'url(#prR)') + P('M1376-176Q1430-196 1452-236H1474Q1462-198 1428-176Z', '#5f75a3', 'opacity=".75"') + line('M1398-186Q1484-176 1570-186M1420-199Q1484-190 1548-199M1437-214Q1484-206 1531-214', '#1a2748', 2.500, 'opacity=".6"') + box(1372, -180, 224, 10, '#93a5c0', 5) + box(1372, -180, 224, 4, '#d0dcea', 3) + P('M1446-236Q1484-262 1522-236Z', '#7486a6') + line('M1484-250V-292', '#93a5c0', 4) + '<g class="xflag">' + P('M1486-292Q1502-298 1514-291T1540-290L1532-281L1540-272Q1526-268 1514-273T1486-272Z', '#d8483c') + '</g>';
      ['z', 'z', 'z'].forEach(function (z, n) { o += '<g class="psmoke gz" style="--dx:40;--dy:-96;animation-duration:5.400s;animation-delay:' + (-n * 1.8) + 's">' + line('M1524-172h11l-11 13h11', '#f3f8ff', 3.600) + '</g>'; });
      // The searchlight: the lamp itself turns with its beam.
      o += line('M1384-72V-92', '#2a3557', 8) + P('M1372-72H1396L1390-82H1378Z', '#93a5c0');
      o += '<g class="xsweep">' + C(1384, -100, 640, '#000', 'opacity="0"') + '<g transform="translate(1384 -100) rotate(-37)">' + P('M-24-13L-636-98A640 640 0 0 0-636 98L-24 13Z', 'url(#prK)') + C(-26, 0, 34, 'url(#prL)') + P('M14-9Q20 0 14 9L2 13V-13Z', '#1b2747') + P('M4-13L-20-17V17L4 13Z', '#3c4d78') + P('M4-13L-20-17V-9L4-7Z', '#8296bb') + box(-25, -19, 7, 38, '#93a5c0', 3) + '<ellipse cx="-25" cy="0" rx="5" ry="15" fill="#fffbe0"/></g></g>' + C(1384, -100, 5, '#93a5c0');
      // Fallen bricks by the hole, and the guard dog, asleep at its kennel.
      [[1104, 344, 8], [1132, 352, -12], [1156, 344, 20], [1262, 348, -6], [1290, 354, 14], [1244, 358, 30], [1178, 360, -24]].forEach(function (q) { o += at(q[0], q[1], 1, box(-14, -8, 28, 15, '#7589aa', 3) + box(-14, -8, 28, 5, '#aabbd2', 3), q[2]); });
      o += '<ellipse cx="850" cy="396" rx="92" ry="10" fill="#1a2b42" opacity=".45"/>' + P('M812 394V336L858 300L904 336V394Z', '#9a6a45') + P('M838 394V356A20 20 0 0 1 878 356V394Z', '#33221f') + line('M802 342L858 296L914 342', '#c4493c', 11) + line('M804 339L858 294L912 339', '#e87a63', 3.5) + '<g class="xbreathe">' + P('M742 396Q738 370 770 366Q806 362 818 380Q824 390 820 396Z', '#c9966a') + '</g>' + C(748, 382, 15, '#d9a87c') + '<ellipse cx="737" cy="388" rx="10" ry="7.500" fill="#ecc9a4"/>' + C(729, 385, 3.4, '#33221f') + P('M752 370Q766 366 766 384Q762 394 754 388Q748 380 752 370Z', '#8f5f3e') + line('M741 380q4 3 7 0', '#4a2f22', 2);
      o += '<g class="psmoke" style="--dx:-24;--dy:-66;animation-duration:4.800s">' + line('M736 362h8l-8 10h8', '#e8f1ff', 2.8) + '</g>';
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
      o += at(652, 446, 1, line('M0 0L22-92', '#a8713f', 7) + line('M-1-2L20-90', '#d9a066', 2) + line('M12-94L34-90', '#c98f55', 8) + P('M-14-2Q-16 22-6 34Q10 30 14 4Z', '#a9b9cd') + P('M-14-2Q-16 22-6 34L-1 1Z', '#dbe5f0'));
      o += '<g class="xgrip">' + fist(446) + fist(562) + '</g>';
      // A lantern, and the ball and chain that got left behind.
      o += '<g class="pglow">' + C(352, 430, 74, 'url(#prL)') + '</g>' + at(352, 446, 1, line('M-9-30Q0-46 9-30', '#33426a', 3) + box(-12, -32, 24, 6, '#465680', 2) + box(-10, -26, 20, 22, '#ffd46a', 2) + C(0, -15, 6, '#fff6cc') + line('M-10-26V-4M10-26V-4', '#465680', 3) + box(-13, -5, 26, 7, '#465680', 2));
      o += '<ellipse cx="1010" cy="452" rx="62" ry="9" fill="#1a2b42" opacity=".45"/>' + C(1034, 432, 22, '#26324f') + C(1027, 424, 8, '#6b7ea3', 'opacity=".7"'); var ch3 = ''; for (i = 0; i < 6; i++) ch3 += '<ellipse cx="' + (1006 - i * 13) + '" cy="' + (446 + (i % 2) * 3) + '" rx="8" ry="' + (i % 2 ? 3 : 5) + '" fill="none" stroke="#8fa2c2" stroke-width="3"/>'; o += ch3 + line('M930 440a13 9 0 1 1-6 14', '#8fa2c2', 6);
      // Footprints lead from the tunnel to the hole.
      for (i = 0; i < 11; i++) { var u4 = i / 10, fx4 = 690 + u4 * 440 - Math.sin(u4 * 3.1) * 10, fy4 = 452 - u4 * 84 - Math.sin(u4 * 3.1) * 16, fk = 1 - u4 * 0.4; if (fx4 > 925 && fx4 < 1065) continue; o += '<ellipse cx="' + f(fx4) + '" cy="' + f(fy4 + (i % 2 ? 5 : -5)) + '" rx="' + f(8 * fk) + '" ry="' + f(3.6 * fk) + '" fill="#1c2f45" opacity=".5"/>'; }
      o += photoSheet('prise', 20, W, H, r, function (x, y, a) { return C(x, y + top, 1.5 + a * 1.8, '#dfffa0', 'opacity="' + f(0.25 + a * 0.5) + '"'); }, '--g:90;animation-duration:64s');
    }
    return '<svg viewBox="0 ' + top + ' ' + W + ' ' + H + '" preserveAspectRatio="xM' + (port ? 'in' : 'id') + 'YMax slice"' + (port ? ' data-pan="1"' : '') + ' aria-hidden="true"><defs>' + defs + '</defs>' + o + '</svg>';
  }
