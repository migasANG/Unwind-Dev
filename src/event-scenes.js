  // ---- The challenges' own backgrounds: Fowl Play's farm, Counter-Snipe's prison escape and Golden ticket's night fair ----
  // The farm and the fair are painted (bg/farm-scene.webp, bg/fair-scene.webp), with everything that moves lifted out of the
  // painting and drawn on top. The prison is drawn. Each scene is 1672 wide; the painting starts at y = 0, so there is
  // more sky above it. Tall screens see more sky, and pan across.
  var EVENT_SCENES = { farm: 1, prison: 1, fair: 1 };
  var EVENT_ART = { farm: ['scene-5', 'cock', 'cloud', 'hen3-brown', 'hen3-white', 'hen2-brown-leg1', 'hen2-brown-leg2', 'hen2-brown-front', 'hen2-brown-back', 'hen2-white-leg1', 'hen2-white-leg2', 'hen2-white-front', 'hen2-white-back'], fair: ['scene-3', 'carousel', 'pony-a', 'pony-b', 'flag', 'cloud'] };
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
  // A length of twisted rope along a curve: a dark edge, then the strands lying across it one after another.
  function ropeArt(x0, y0, cx, cy, x1, y1, w) {
    var f = function (v) { return Math.round(v * 10) / 10; }, d = 'M' + f(x0) + ' ' + f(y0) + 'Q' + f(cx) + ' ' + f(cy) + ' ' + f(x1) + ' ' + f(y1), pts = [], len = 0, ax = x0, ay = y0, i;
    for (i = 0; i <= 40; i++) { var u = i / 40, v = 1 - u, x = v * v * x0 + 2 * v * u * cx + u * u * x1, y = v * v * y0 + 2 * v * u * cy + u * u * y1; len += Math.sqrt((x - ax) * (x - ax) + (y - ay) * (y - ay)); pts.push([len, x, y]); ax = x; ay = y; }
    var n = Math.max(2, Math.round(len / (w * 0.680))), lay = '', shine = '', at = 1;
    for (i = 0; i < n; i++) {
      var want = len * (i + 0.5) / n; while (at < 40 && pts[at][0] < want) at++;
      var a = pts[at - 1], b = pts[at], k = (want - a[0]) / (b[0] - a[0] || 1), qx = a[1] + (b[1] - a[1]) * k, qy = a[2] + (b[2] - a[2]) * k, l = Math.sqrt(Math.pow(b[1] - a[1], 2) + Math.pow(b[2] - a[2], 2)) || 1, tx = (b[1] - a[1]) / l, ty = (b[2] - a[2]) / l, g = w * 0.270, h = w * 0.240;
      lay += 'M' + f(qx - ty * g - tx * h) + ' ' + f(qy + tx * g - ty * h) + 'L' + f(qx + ty * g + tx * h) + ' ' + f(qy - tx * g + ty * h);
      shine += 'M' + f(qx + ty * g * 0.2) + ' ' + f(qy - tx * g * 0.2) + 'L' + f(qx + ty * g + tx * h) + ' ' + f(qy - tx * g + ty * h);
    }
    var s = function (dd, c, q) { return '<path d="' + dd + '" fill="none" stroke="' + c + '" stroke-width="' + f(q) + '" stroke-linecap="round"/>'; };
    // The edge, the body with a shaded side, each strand's light and the groove after it, and a few stray fibres.
    var low = '', hair = ''; for (i = 0; i <= 40; i++) low += (i ? 'L' : 'M') + f(pts[i][1] + w * 0.120) + ' ' + f(pts[i][2] + w * 0.260);
    for (i = 5; i < 38; i += 9) { var e = pts[i], z = i % 2 ? 1 : -1, nx = -(pts[i + 1][2] - pts[i - 1][2]), ny = pts[i + 1][1] - pts[i - 1][1], m = Math.sqrt(nx * nx + ny * ny) || 1; nx *= z / m; ny *= z / m; hair += 'M' + f(e[1] + nx * w * 0.420) + ' ' + f(e[2] + ny * w * 0.420) + 'q' + f(nx * w * 0.250 + ny) + ' ' + f(ny * w * 0.250 - nx) + ' ' + f(nx * w * 0.420 + ny * 2.400) + ' ' + f(ny * w * 0.420 - nx * 2.400); }
    return s(hair, '#c99a5c', 0.800) + s(d, '#94612f', w + 1.500) + s(d, '#dcae6c', w) + s(low, '#c59150', w * 0.340) + s(lay, '#e6bd80', w * 0.400) + s(shine, '#f7dfb0', w * 0.170) + s(lay.replace(/M([-\d.]+) ([-\d.]+)L([-\d.]+) ([-\d.]+)/g, function (q, a, b, g, h) { var k = Math.sqrt(Math.pow(g - a, 2) + Math.pow(h - b, 2)) || 1, ox = -(h - b) / k * w * 0.270, oy = (g - a) / k * w * 0.270; return 'M' + f(+a + ox) + ' ' + f(+b + oy) + 'L' + f(+g + ox) + ' ' + f(+h + oy); }), '#a87339', w * 0.110);
  }
  function slingBand(px, py) {
    var f = function (v) { return Math.round(v * 10) / 10; }, o = '', slack = Math.max(0, 1 - Math.sqrt(Math.pow(px - 452, 2) + Math.pow(py - 357, 2)) / 40), ang = Math.atan2(298 - py, 452 - px) * 180 / Math.PI + 90;
    [[416, 299, -1], [489, 299, 1]].forEach(function (t) {
      // Each cord hangs in a curve, and pulls straight as the pouch goes back.
      var ex = px + t[2] * 14 * Math.cos(ang * Math.PI / 180), ey = py - 1 + t[2] * 14 * Math.sin(ang * Math.PI / 180);
      o += ropeArt(t[0], t[1], (t[0] + ex) / 2 + t[2] * 13 * slack, (t[1] + ey) / 2 + 16 * slack, ex, ey, 6.400);
      // Bound with thread just above the pouch.
      var bx = t[0] + (ex - t[0]) * 0.880 + t[2] * 4.500 * slack, by = t[1] + (ey - t[1]) * 0.840 + 5 * slack, ba = Math.atan2(ey - by, ex - bx) * 180 / Math.PI;
      o += '<g transform="translate(' + f(bx) + ' ' + f(by) + ') rotate(' + f(ba) + ')"><path d="M-3.500-4.400H3.500V4.400H-3.500Z" fill="#8a4b2a"/><path d="M-1.800-4.200V4.200M.300-4.200V4.200M2.300-4.200V4.200" stroke="#c98a55" stroke-width=".9"/></g>';
    });
    // The leather pouch: stitched round its edge, with the cords through its two eyelets.
    return o + '<g transform="translate(' + f(px) + ' ' + f(py) + ') rotate(' + f(ang) + ')"><path d="M-20-6.500Q-10-2 0-1.500Q10-2 20-6.500Q25 2 16 10.500Q0 18.500-16 10.500Q-25 2-20-6.500Z" fill="#4f2815"/><path d="M-18.500-4.500Q-9-.200 0 .200Q9-.200 18.500-4.500Q21.500 2 14.500 8.700Q0 15.700-14.500 8.700Q-21.500 2-18.500-4.500Z" fill="#94532f"/><path d="M-13.500 .500Q0 5.500 13.500 .500Q11 7 0 8.200Q-11 7-13.500 .500Z" fill="#bf7a4a"/><path d="M-17.500 1.500Q-15 7.500 0 11.800Q15 7.500 17.500 1.500" fill="none" stroke="#f0cf9a" stroke-width="1.200" stroke-dasharray="2.600 2.200" stroke-linecap="round"/><circle cx="-15.500" cy="-1.500" r="2.700" fill="#e0b13f"/><circle cx="15.500" cy="-1.500" r="2.700" fill="#e0b13f"/><circle cx="-15.500" cy="-1.500" r="1.300" fill="#2f170c"/><circle cx="15.500" cy="-1.500" r="1.300" fill="#2f170c"/></g>';
  }
  function eventScene(name) {
    var port = photoPortrait(), top = port ? -570 : -380, W = 1672, H = 560 - top, r = E.rng32({ farm: 41, prison: 87, fair: 129 }[name]);
    var f = function (v) { return Math.round(v * 10) / 10; }, R = function (a, b) { return a + r() * (b - a); };
    var at = function (x, y, k, inner, turn) { return '<g transform="translate(' + f(x) + ' ' + f(y) + ')' + (turn ? ' rotate(' + f(turn) + ')' : '') + ' scale(' + k + ')">' + inner + '</g>'; };
    var P = function (d, fill, more) { return '<path d="' + d + '" fill="' + fill + '"' + (more ? ' ' + more : '') + '/>'; };
    var line = function (d, col, w, more) { return P(d, 'none', 'stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (more ? ' ' + more : '')); };
    var C = function (x, y, q, fill, more) { return '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(q) + '" fill="' + fill + '"' + (more ? ' ' + more : '') + '/>'; };
    var box = function (x, y, w, h, fill, rx, more) { if (w <= 0 || h <= 0) return ''; return '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" fill="' + fill + '"' + (rx ? ' rx="' + rx + '"' : '') + (more ? ' ' + more : '') + '/>'; };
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
      o += P('M0 260Q400 190 840 246T1672 220V464H0Z', 'url(#fmH)') + pic('scene-5', 0, -176, 1672, 750);
      // The mill's sails.
      var sail = '';
      for (i = 0; i < 4; i++) sail += '<g transform="rotate(' + (i * 90 + 28) + ' 853 121)">' + P('M856 14H882V99H856Z', '#fff7e8') + P('M869 14H882V99H869Z', '#fbe9d2') + line('M857 35H881M857 56.500H881M857 78H881M869 15V98', '#dd9a5f', 2.4) + P('M850 9Q854 5 857 9V101L855.500 118H850.500L850 101Z', 'url(#fmA)') + P('M850 9Q851 7 852.500 7V112H850.500Z', '#54301a', 'opacity=".55"') + '</g>';
      o += '<g class="xspin" style="animation-duration:24s">' + C(853, 121, 118, '#000', 'opacity="0"') + sail + C(853, 121, 7.6, '#5b3a1e') + C(853, 121, 3.8, '#b8743c') + '</g>';
      o += '<g class="xvane">' + pic('cock', 1392, 8, 74, 84) + '</g>';
      // The sling's rope: tied neatly round both prongs, with a leather pouch hanging between them.
      var tie = function (x, y, t, side) {
        var q2 = ''; for (var n = 0; n < 4; n++) q2 += ropeArt(-13.500 + n * 0.3, n * 5.200 - 8, 0, n * 5.200 - 3, 13.500 - n * 0.3, n * 5.200 - 8, 4.400);
        return '<g transform="translate(' + x + ' ' + y + ') rotate(' + t + ')">' + q2 + '</g>';
      };
      o += '<g class="xband">' + slingBand(452, 357) + '</g>' + tie(414.500, 291, -15, -1) + tie(490, 291, 15, 1);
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
      /* The creatures of the farm go about their day: each has a routine of its own, played round and round. A routine is a list of things to do:
         ['look'], ['peck', times], ['scratch'], ['walk', how far], ['turn'], ['flutter'], ['wait', seconds]; a hen can also turn round by way of her front or
         her back: ['turn', 'f' or 'r'], ['face', seconds, and then the other way], ['away', ...]. Out of it come the movements of every part: x (where),
         y (hops, and which way it looks), b (the body: it rocks, it never tips over), l and m (the feet), s, f, r (the side, the front, the back is showing);
         a hen has p (which of her poses is showing, HENPOSE), a chick h (the head) and w (the wing). A foot on the ground stays where it is on the ground. */
      var HENPOSE = { rest: 0, down: [1, 2, 3, 4, 5, 6, 7], up: 8, low: 9, high: 10, fwd1: 11, fwd2: 12, back: 13, wing1: 14, wing2: 15, wing3: 16 }, HENW = 690;
      var routines = 0, routine = function (list, o2) {
        var id2 = 'fw' + (++routines), t = 0, X = 0, side = 1, big = o2.big, u = o2.px, K = big ? { x: [], y: [], b: [], l: [], m: [], s: [], f: [], r: [], p: [] } : { x: [], y: [], b: [], l: [], m: [], s: [], f: [], h: [], w: [] }, LIN = ';animation-timing-function:linear';
        var at3 = function (k, dt, v) { K[k].push([t + dt, v]); }, pos = function (dt) { at3('x', dt, 'translate(' + f(X) + 'px,0)' + LIN); }, hop2 = function (dt, up, sc) { at3('y', dt, 'translateY(' + f(-up) + 'px) scale(' + (sc === undefined ? side : sc) + ',1)'); };
        var rock = function (dt, a, dy) { at3('b', dt, 'translateY(' + f((dy || 0) * u) + 'px) rotate(' + f(a) + 'deg)'); }, foot = function (k, dt, dx, up, a, even) { at3(k, dt, 'translate(' + f(dx * u) + 'px,' + f(-(up || 0) * u) + 'px) rotate(' + f(a || 0) + 'deg)' + (even ? LIN : '')); };
        var pose = function (dt, n) { if (big) at3('p', dt, 'translate(' + -HENW * n + 'px,0);animation-timing-function:step-end'); }, head = function (dt, a, dx, dy) { if (!big) at3('h', dt, 'translate(' + f(dx || 0) + 'px,' + f(dy || 0) + 'px) rotate(' + f(a) + 'deg)'); }, wing = function (dt, a) { if (!big) at3('w', dt, 'rotate(' + a + 'deg)'); };
        var show2 = function (k, dt, on) { at3(k, dt, 'none;opacity:' + on); }, whole = function (k, dt, sx, a, on) { at3(k, dt, 'scale(' + sx + ',1) rotate(' + a + 'deg);opacity:' + on); };
        // Round she goes: her side narrows a little, her front (or her back) takes over, stays for a while if she likes, and then the other side comes out.
        var round = function (k, hold, flip) {
          hop2(0, 0); show2('s', 0, 1); whole(k, 0, 0.9, 0, 0); t += 0.12; hop2(0, 0, 0.76 * side); show2('s', 0, 1); show2('s', 0.012, 0); whole(k, 0, 0.93, 0, 0); whole(k, 0.012, 0.93, 0, 1); t += 0.12; whole(k, 0, 1, 0, 1);
          if (hold) { if (k === 'f') { [[0.3, 0], [0.42, -4], [hold * 0.5, -4], [hold * 0.5 + 0.12, 4], [hold - 0.2, 4], [hold, 0]].forEach(function (e) { whole(k, e[0], 1, e[1], 1); }); } else for (var z6 = 1; z6 <= 8; z6++) whole(k, 0.25 + z6 * 0.08, 1, z6 === 8 ? 0 : z6 % 2 ? 3 : -3, 1); t += hold; whole(k, 0, 1, 0, 1); }
          if (flip) side = -side; hop2(-0.02, 0, 0.76 * side); t += 0.12; hop2(0, 0, 0.76 * side); show2('s', 0, 0); show2('s', 0.012, 1); whole(k, 0, 0.93, 0, 1); whole(k, 0.012, 0.93, 0, 0); t += 0.13; hop2(0, 0); t += 0.08;
        };
        var still2 = function () { pos(0); hop2(0, 0); rock(0, 0); foot('l', 0, 0); foot('m', 0, 0); show2('s', 0, 1); whole('f', 0, 0.9, 0, 0); if (big) { whole('r', 0, 0.9, 0, 0); pose(0, 0); } else { head(0, 0); wing(0, 0); } };
        // Down to the ground with the head: a hen by her poses; a chick leans a little and its head does the rest. how: 0 up, 1 down.
        var lower = function (dt, how) { rock(dt, 24 * how, 0); head(dt, 40 * how, 1.5 * how, 3.5 * how); };
        still2();
        list.forEach(function (q) {
          var a = q[1], n, i, d;
          if (q[0] === 'wait') t += a;
          // A bird does not turn its head slowly: it is here, and then it is there, and then it holds still and looks.
          else if (q[0] === 'look') { [[0, 8, -9], [0.5, 9, 6], [0.95, 0, 0], [1.2, 10, -13], [1.62, 8, -7], [1.8, 0, 0]].forEach(function (e, j) { pose(e[0], e[1]); head(e[0], j ? [-9, 6, 0, -13, -7][j - 1] : 0); head(e[0] + 0.06, e[2]); }); t += 1.9; }
          else if (q[0] === 'peck') {
            var D = HENPOSE.down; [0, 1, 2, 3, 4, 5].forEach(function (j) { pose(j * 0.045, D[j]); }); if (!big) lower(0, 0); t += 0.27; if (!big) lower(0, 0.86);
            for (i = 0; i < a; i++) {
              if (big) { pose(0, D[6]); pose(0.075, D[5]); pose(0.125, D[4]); pose(0.21, D[5]); } else { lower(0.05, 1.04); lower(0.12, 0.84); }
              t += big ? 0.255 + (i * 7 % 3) * 0.05 : 0.17 + (i * 7 % 3) * 0.05;
              // Now and then a look round, in case somebody is coming.
              if (i % 3 === 2 && i < a - 1) { if (big) { pose(0, D[3]); pose(0.05, D[2]); pose(0.5, D[3]); pose(0.55, D[5]); } else { lower(0, 0.84); lower(0.08, 0.25); lower(0.42, 0.25); lower(0.5, 0.86); } t += 0.6; } else if (!big) lower(0, 0.86);
            }
            if (big) { [4, 3, 2, 1].forEach(function (j, z) { pose(z * 0.045, D[j]); }); pose(0.18, 10); pose(0.27, 8); pose(0.36, 10); pose(0.46, 8); pose(0.6, 0); } else { lower(0, 0.86); lower(0.14, 0); head(0.16, -12); head(0.24, -4); head(0.32, -12); head(0.5, 0); } t += 0.7;
          } else if (q[0] === 'scratch') {
            // Two strokes with one foot, two with the other, and a look at what came up.
            pose(0, 9); pose(0.12, 2); rock(0, 0); rock(0.15, 2.5); t += 0.25;
            ['l', 'l', 'm', 'm'].forEach(function (k, z7) { foot(k, 0, 0); foot(k, 0.07, 2.2, 1.8, -8); foot(k, 0.12, 1.8, 0, 0); foot(k, 0.22, -3.6, 0, 6); foot(k, 0.27, -3.2, 1.6, 14); foot(k, 0.36, 0, 0); rock(0.12, 1.500); rock(0.22, 4, 0.3); rock(0.36, 2.5); t += z7 === 1 ? 0.5 : 0.38; });
            rock(0, 2.5); rock(0.12, 0); pose(0, 3); pose(0.07, 4); pose(0.5, 3); pose(0.56, 1); pose(0.62, 0); t += 0.7;
          } else if (q[0] === 'walk') {
            // One foot stands still on the ground while the body goes over it; the other swings to the front. The head goes first and waits for the body.
            n = Math.max(1, Math.round(Math.abs(a) / o2.step)); d = a / n; var ad = Math.abs(d); rock(0, 0);
            for (i = 0; i <= n; i++) {
              var half = i === 0 || i === n, T2 = o2.pace * (half ? 0.6 : 1), sw = i % 2 ? 'l' : 'm', st = i % 2 ? 'm' : 'l', from = i ? -ad / 2 : 0, to = i === n ? 0 : ad / 2;
              pos(0); foot(sw, 0, from); foot(sw, T2 * 0.45, (from + to) / 2, o2.lift, from < 0 ? 12 : 0); foot(sw, T2 * 0.9, to); foot(sw, T2, to, 0, 0, true); foot(st, 0, i ? ad / 2 : 0, 0, 0, true); foot(st, T2, i === n ? 0 : -ad / 2, 0, 0, true);
              rock(T2 * 0.5, i % 2 ? 1.2 : -0.6, -0.35); if (i < n) { pose(T2 * 0.06, 11); pose(T2 * 0.18, 12); pose(T2 * 0.52, 11); pose(T2 * 0.68, 0); pose(T2 * 0.86, 13); head(T2 * 0.2, 0, 1.6); head(T2, 0, -1); } else { pose(0.05, 0); head(T2, 0); }
              t += T2; X += half ? d / 2 : d; pos(0); rock(0, 0);
            }
            foot('l', 0, 0); foot('m', 0, 0); t += 0.12;
          } else if (big && q[0] === 'turn') round(a || 'f', 0, true);
          else if (q[0] === 'face') round('f', a, q[2]);
          else if (q[0] === 'away') round('r', a, q[2]);
          else if (q[0] === 'turn') { show2('s', 0, 1); show2('s', 0.012, 0); whole('f', 0, 1, 0, 0); whole('f', 0.012, 1, 0, 1); hop2(0, 0); hop2(0.09, 1.2); t += 0.09; hop2(0, 1.2); side = -side; hop2(0.005, 1.2); hop2(0.09, 0); t += 0.13; whole('f', 0, 1, 0, 1); whole('f', 0.012, 1, 0, 0); show2('s', 0, 0); show2('s', 0.012, 1); t += 0.1; }
          else if (q[0] === 'flutter') { hop2(0, 0); wing(0, 0); [14, 15, 14, 16, 14, 15, 15, 14, 16, 0].forEach(function (e, z5) { pose(0.05 + z5 * 0.07, e); wing(0.08 + z5 * 0.075, z5 === 9 ? 0 : z5 % 2 ? -6 : 15); }); hop2(0.12, 0); hop2(0.26, o2.lift * 1.3); hop2(0.4, 0); head(0.1, 0); head(0.2, -8); head(0.75, 0); t += 1; }
        });
        still2(); var css2 = '', name;
        for (name in K) { K[name].sort(function (a, b) { return a[0] - b[0]; }); css2 += '@keyframes ' + id2 + name + '{' + K[name].map(function (e, n) { return (n === K[name].length - 1 ? 100 : n ? Math.min(99.99, e[0] / t * 100).toFixed(3) : 0) + '%{transform:' + e[1] + '}'; }).join('') + '}'; }
        return { css: '<style>' + css2 + '</style>', part: function (k, inner, from) { return '<g class="fw" style="animation:' + id2 + k + ' ' + f(t) + 's ease-in-out ' + f(-(o2.lag || 0)) + 's infinite;transform-origin:' + (from ? from[0] + 'px ' + from[1] + 'px' : '0 0') + (k === 'f' || k === 'r' ? ';opacity:0' : '') + '">' + inner + '</g>'; } };
      };
      /* Somebody small: the game's own bird, in parts. Small birds do everything in jerks: they hop with both feet, stop dead, and look about in snaps;
         they peck faster than you can count, flick their tails when they land, and beat their wings when they fly. Tracks: x (where), z (the shadow), y (height
         and which way it looks), q (squash), b (the body, tipping over the feet), h (the face), e (the eyelid), t (the tail), l (the legs), w (the folded wing),
         o and c (the wings: spread, folded). */
      var UPW = ';animation-timing-function:cubic-bezier(.2,.65,.45,1)', DOWNW = ';animation-timing-function:cubic-bezier(.55,0,.8,.35)', LINW = ';animation-timing-function:linear';
      var flit = function (list, o2) {
        var id2 = 'fw' + (++routines), t = 0, X = 0, Y = 0, side = 1, K = { x: [], z: [], y: [], q: [], b: [], h: [], e: [], t: [], l: [], w: [], o: [], c: [], s: [], f: [] }, sd = o2.seed || 7, rn = function (a, b) { sd = (sd * 16807) % 2147483647; return a + (b - a) * (sd % 10007) / 10007; };
        var put = function (k, dt, v, ez) { K[k].push([t + dt, v + (ez || '')]); }, pos = function (dt, ez) { put('x', dt, 'translate(' + f(X) + 'px,' + f(Y) + 'px)', ez || LINW); }, up = function (dt, h, ez, sc) { put('y', dt, 'translateY(' + f(-h) + 'px) scale(' + (sc === undefined ? side : sc) + ',1)', ez); }, sq = function (dt, a, b) { put('q', dt, 'scale(' + a + ',' + b + ')'); };
        var tip = function (dt, a, dy) { put('b', dt, 'translateY(' + f(dy || 0) + 'px) rotate(' + f(a) + 'deg)'); }, face = function (dt, p) { put('h', dt, 'translate(' + p[0] + 'px,' + p[1] + 'px) rotate(' + p[2] + 'deg) scale(' + p[3] + ',1)'); }, rot = function (k, dt, a) { put(k, dt, 'rotate(' + f(a) + 'deg)'); }, on = function (k, dt, v) { put(k, dt, 'none;opacity:' + v); };
        // The poses of the face: ahead, up, half way round to us, at the ground, and with a tilted head.
        var POSE = [[0, 0, 0, 1], [-1, -1.5, -13, 1], [-4, 0.3, 3, 0.78], [0.5, 1, 13, 1], [-2.5, -0.6, -20, 0.92], [-3.5, 0.4, 11, 0.82]], cur = POSE[0];
        var snap = function (dt, n) { face(dt, cur); cur = POSE[n]; face(dt + 0.055, cur); tip(dt, 0); tip(dt + 0.06, [0, -6, 0, 5, -3, 2][n]); }, blink = function (dt) { put('e', dt, 'scale(1,0)'); put('e', dt + 0.05, 'scale(1,1)'); put('e', dt + 0.1, 'scale(1,1)'); put('e', dt + 0.17, 'scale(1,0)'); };
        var flick = function (dt, n) { for (var i = 0; i < n; i++) { rot('t', dt + i * 0.12, 0); rot('t', dt + 0.045 + i * 0.12, 17 - i * 4); rot('t', dt + 0.11 + i * 0.12, i === n - 1 ? 0 : -5); } };
        // One hop: down a little, off, feet tucked up, and down again softly. turnIt: it comes down facing the other way.
        var hop = function (d, h, T, turnIt) {
          pos(0); up(0, 0); sq(0, 1, 1); rot('l', 0, 0); rot('t', 0, 0); sq(0.045, 1.09, 0.88); tip(0, 0); t += 0.05; pos(0); up(0, 0, UPW); sq(0.035, 0.94, 1.08); tip(0.04, -9); rot('l', T * 0.5, 30); rot('t', T * 0.4, -12);
          if (turnIt) { on('s', T * 0.2, 1); on('s', T * 0.2 + 0.01, 0); on('f', T * 0.2, 0); on('f', T * 0.2 + 0.01, 1); up(T * 0.5, h, DOWNW); side = -side; up(T * 0.5 + 0.004, h, DOWNW); on('s', T + 0.05, 0); on('s', T + 0.06, 1); on('f', T + 0.05, 1); on('f', T + 0.06, 0); } else up(T * 0.5, h, DOWNW);
          sq(T * 0.6, 1, 1); tip(T * 0.8, 5); t += T; X += d; pos(0); up(0, 0); rot('l', 0, 0); sq(0.025, 1.11, 0.85); sq(0.085, 0.99, 1.02); sq(0.13, 1, 1); tip(0.05, 3); tip(0.12, 0); rot('t', 0, 12); rot('t', 0.07, -4); rot('t', 0.12, 0); t += 0.05;
        };
        var rest2 = function () { pos(0); put('z', 0, 'scale(1);opacity:1'); up(0, 0); sq(0, 1, 1); tip(0, 0); face(0, POSE[0]); cur = POSE[0]; put('e', 0, 'scale(1,0)'); rot('t', 0, 0); rot('l', 0, 0); rot('w', 0, 0); on('o', 0, 0); on('c', 0, 1); on('s', 0, 1); on('f', 0, 0); };
        rest2();
        list.forEach(function (q) {
          var a = q[1], n, d, i, T;
          if (q[0] === 'wait') { t += a * 0.5; blink(0); t += a * 0.5; }
          else if (q[0] === 'look') { var seq = a || [2, 1, 0]; seq.forEach(function (p, i2) { snap(0, p); if (i2 === 1) blink(0); t += rn(0.28, 0.72); }); snap(0, 0); t += 0.14; }
          else if (q[0] === 'hop') {
            // A few hops, a stop to look, and on again.
            n = Math.max(1, Math.round(Math.abs(a) / o2.step)); d = a / n;
            for (i = 0; i < n; i++) { hop(d * rn(0.94, 1.06), o2.lift * rn(0.85, 1.15), 0.16 * rn(0.94, 1.08)); if (i % 3 === 2 && i < n - 1) { snap(0.03, [2, 1, 4][Math.floor(rn(0, 2.99))]); t += rn(0.2, 0.42); snap(0, 0); t += 0.08; } }
            X = q[2] === undefined ? X : q[2]; flick(0.06, 2); t += 0.3;
          } else if (q[0] === 'turn') { hop(0, o2.lift * 1.05, 0.2, true); t += 0.18; }
          else if (q[0] === 'peck') {
            snap(0, 3); t += 0.16; tip(0, 5); rot('l', 0, 0); face(0, cur); cur = POSE[0]; t += 0.1; tip(0, 15, 0.6); face(0, [-1.3, 3, 17, 1]); rot('t', 0, 8);
            for (i = 0; i < a; i++) { t += 0.045; tip(0, 21, 0.8); face(0, [-1.6, 4.6, 25, 1]); t += 0.065; tip(0, 15, 0.6); face(0, [-1.3, 3, 17, 1]); if (i % 3 === 2 && i < a - 1) { t += 0.07; tip(0, 4); face(0, [0, 0, -4, 1]); snap(0.02, 1); t += rn(0.2, 0.4); snap(0, 0); t += 0.1; tip(0, 15, 0.6); face(0, [-1.3, 3, 17, 1]); } else t += rn(0.01, 0.1); }
            rot('t', 0, 8); tip(0, 15, 0.6); face(0, [-1.3, 3, 17, 1]); t += 0.09; tip(0, -7); face(0, [0, -1, -14, 1]); rot('t', 0, 0); t += 0.07; face(0, [0, -1, -5, 1]); t += 0.07; face(0, [0, -1, -14, 1]); t += 0.16; face(0, POSE[0]); tip(0, 0); t += 0.05;
          } else if (q[0] === 'fluff') {
            // Every feather on end, a shake, and everything falls back into place.
            sq(0, 1, 1); t += 0.16; sq(0, 1.13, 1.1); rot('w', 0, 0); for (i = 0; i < 7; i++) { tip(i * 0.05, i === 6 ? 0 : i % 2 ? 6 : -6); rot('w', i * 0.05, i % 2 ? 12 : -4); rot('t', i * 0.05, i % 2 ? 14 : -10); } t += 0.36; sq(0, 1.13, 1.1); rot('w', 0, 0); rot('t', 0, 0); t += 0.24; sq(0, 1, 1); blink(0.02); t += 0.2;
          } else if (q[0] === 'preen') {
            // It looks down at its own wing, lifts it and shakes it into place.
            face(0, cur); face(0.07, [-3.6, 3, 24, 0.84]); rot('w', 0, 0); tip(0, 0); tip(0.1, -4); t += 0.16; put('e', 0, 'scale(1,0)'); put('e', 0.06, 'scale(1,.6)');
            for (i = 0; i < 6; i++) { face(i * 0.13, [-3.6, 3, 24, 0.84]); face(i * 0.13 + 0.06, [-4, 3.8, 31, 0.84]); rot('w', i * 0.13 + 0.06, i % 2 ? 8 : 19); } t += 0.8; put('e', 0, 'scale(1,.6)'); put('e', 0.06, 'scale(1,0)'); rot('w', 0, 12); rot('w', 0.12, 0); tip(0, -4); tip(0.12, 0); face(0, [-3.6, 3, 24, 0.84]); cur = POSE[0]; face(0.08, cur); t += 0.2; flick(0, 2); t += 0.26;
          } else if (q[0] === 'fly') {
            // It looks where it is going, ducks, and off: wings beating, legs in, and a wide brake with the wings before its feet touch down.
            T = a = q[1]; T = 0.5 + Math.hypot(a, q[2]) / 170; snap(0, q[2] < 0 ? 1 : 3); t += 0.34; snap(0, 0); pos(0); up(0, 0); sq(0, 1, 1); sq(0.1, 1.13, 0.8); tip(0.07, 0); tip(0.12, q[2] < 0 ? -10 : 6); t += 0.13;
            put('z', 0, 'scale(1);opacity:1'); put('z', 0.08, 'scale(.5);opacity:0'); on('o', 0, 0); on('o', 0.01, 1); on('c', 0, 1); on('c', 0.01, 0); pos(0, ';animation-timing-function:cubic-bezier(.35,.1,.6,1)'); up(0, 0, UPW); sq(0.05, 0.93, 1.1); sq(0.16, 1, 1); rot('l', 0, 0); rot('l', 0.12, 42); rot('t', 0, 0); rot('t', 0.1, -14); tip(0.12, -22); tip(T * 0.5, q[2] < 0 ? -14 : 4); tip(T * 0.82, -30);
            up(T * 0.42, 24 + Math.max(0, q[2]) * 0.12, DOWNW); rot('l', T * 0.8, 38); rot('t', T * 0.8, -20); X += a; Y += q[2]; t += T; rot('l', 0, -6); pos(0); up(0, 0); put('z', -0.08, 'scale(.5);opacity:0'); put('z', 0, 'scale(1);opacity:1'); tip(0.03, -8); tip(0.12, 6); tip(0.2, 0); sq(0, 1, 1.04); sq(0.05, 1.13, 0.83); sq(0.12, 0.98, 1.03); sq(0.18, 1, 1); rot('l', 0.04, 0); on('o', 0.13, 1); on('o', 0.14, 0); on('c', 0.13, 0); on('c', 0.14, 1); rot('w', 0.14, 22); rot('w', 0.24, -4); rot('w', 0.31, 8); rot('w', 0.4, 0); rot('t', 0, -16); flick(0.1, 3); t += 0.5;
          }
        });
        rest2(); var css2 = '', name;
        for (name in K) { K[name].sort(function (a, b) { return a[0] - b[0]; }); css2 += '@keyframes ' + id2 + name + '{' + K[name].map(function (e, n) { return (n === K[name].length - 1 ? 100 : n ? Math.min(99.99, e[0] / t * 100).toFixed(3) : 0) + '%{transform:' + e[1] + '}'; }).join('') + '}'; }
        return { css: '<style>' + css2 + '</style>', part: function (k, inner, ox, oy, more) { return '<g class="fw' + (more || '') + '" style="animation:' + id2 + k + ' ' + f(t) + 's ease-in-out ' + f(-(o2.lag || 0)) + 's infinite;transform-origin:' + (ox || 0) + 'px ' + (oy || 0) + 'px' + (k === 'o' || k === 'f' ? ';opacity:0' : k === 'e' ? ';transform:scale(1,0)' : '') + '">' + inner + '</g>'; } };
      };
      var hopper = function (x, y, k, color, list, o2, dark) {
        var q = flit(list, o2), dk = mixColor(color, '#1d1d2a', 0.28), lt = mixColor(color, '#ffffff', 0.62), far = mixColor(dk, '#1d1d2a', 0.2), S = f(k * 2.5 * 1000) / 1000, el = function (cx, cy, a, b, col, more) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + a + '" ry="' + b + '" fill="' + col + '"' + (more || '') + '/>'; };
        var wing = function (dx, dy, sc, col, lag) { return '<g transform="translate(' + dx + ' ' + dy + ') scale(' + sc + ')"><g class="fw fwflap" style="animation:fwflap .15s ease-in-out ' + lag + 's infinite alternate">' + P('M2-3.400C-4-7.200-11-6.400-15.500-2.600Q-13-1.200-15.200.4Q-12.400 1.200-13.600 2.800Q-10.400 3-10.600 4.600C-6 5-1.500 4.400 2 3Z', col) + '</g></g>'; };
        var tail = [[-0.55, 8.5], [-0.15, 9.5], [0.25, 8.5]].map(function (e) { return '<g transform="translate(-8 0) rotate(' + f((Math.PI + e[0]) * 57.296) + ')">' + el(f(e[1] * 0.55), 0, f(e[1] * 0.62), 2.9, dk) + '</g>'; }).join('');
        var legs = [-3.5, 3].map(function (fx) { return 'M' + fx + ' 7V12.500M' + (fx - 2.6) + ' 13.600L' + fx + ' 12.500L' + (fx + 2.8) + ' 13.600M' + fx + ' 12.500L' + (fx + 0.4) + ' 14.400'; }).join('');
        var head = P('M9.500-4Q15-3.600 19 0L9.500.6Z', '#f5a524') + P('M9.300.6L18.200.08Q13.400 3.400 9.300 3Z', '#e08a1a') + '<path d="M9.600.58L18.400.05" stroke="#96500a" stroke-opacity=".55" stroke-width=".5" fill="none"/>' + el(6.4, -3.8, 2.1, 2.3, '#1a1a24') + C(7.1, -4.7, 0.85, '#fff') + C(5.8, -3.1, 0.38, '#fff', 'opacity=".7"') + q.part('e', el(6.4, -3.8, 2.500, 2.700, mixColor(color, '#1d1d2a', 0.1)) + '<path d="M4.200-3.200Q6.400-1.300 8.600-3.200" fill="none" stroke="#1a1a24" stroke-width=".8" stroke-linecap="round"/>', 6.4, -6.5);
        var art = q.part('l', '<path d="' + legs + '" fill="none" stroke="#e8902a" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"/>', 0, 7) + q.part('b', q.part('o', wing(-1, -4, 0.95, far, -0.03), 0, 0, ' bf') + q.part('t', tail, -7, 0) + el(0, 0, 11.5, 10.2, color) + el(2.5, 4.2, 7.2, 5, lt) + q.part('c', q.part('w', '<g transform="translate(-2 -1) rotate(-17.200)">' + el(-2, 0, 6.8, 4.4, dk, ' transform="rotate(11.500 -2 0)"') + '</g>', 2, -2), 0, 0, ' bc') + q.part('o', wing(-3, -1.5, 1.12, dk, 0), 0, 0, ' bf') + q.part('h', head, 5, -1), 0, 10);
        // From the front, for the moment of a turn.
        var front = '<path d="' + legs + '" fill="none" stroke="#e8902a" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"/>' + el(-10.2, 0.6, 2.8, 5.8, dk, ' transform="rotate(8 -10.200 .6)"') + el(10.2, 0.6, 2.8, 5.8, dk, ' transform="rotate(-8 10.200 .6)"') + el(0, 0, 10.8, 10.2, color) + el(0, 4.4, 7, 5.2, lt) + [-4.6, 4.6].map(function (ex) { return el(ex, -3.8, 2, 2.3, '#1a1a24') + C(ex + 0.7, -4.7, 0.85, '#fff'); }).join('') + P('M-3.800-1.200Q0-4.400 3.800-1.200L0 .4Z', '#f5a524') + P('M-3.800-1.200L0 .4L3.800-1.200Q1.600 2.600 0 3Q-1.600 2.600-3.800-1.200Z', '#e08a1a');
        return '<g>' + q.css + q.part('x', '<g transform="translate(' + x + ' ' + (y - 1) + ')">' + q.part('z', shade(0, 0, 20 * k, 4.200 * k, dark, 0.45)) + '</g><g transform="translate(' + x + ' ' + y + ')"><g' + (o2.cls ? ' class="' + o2.cls + '"' : '') + '>' + q.part('y', q.part('q', '<g transform="scale(' + -S + ' ' + S + ') translate(0 -14.900)">' + q.part('s', art) + q.part('f', front) + '</g>')) + '</g></g>') + '</g>';
      };
      o += '<style>@keyframes fwflap{0%{transform:rotate(64deg) scale(1,.78)}50%{transform:rotate(12deg) scale(1.05,1)}100%{transform:rotate(-42deg) scale(1,.84)}}.scared .bf{opacity:1!important}.scared .bc{opacity:0!important}</style>';
      // The blue one lives on top of the crates; now and then it goes down to the ledge for a look.
      o += hopper(1216, 108.500, 0.72, '#4b8fe0', [['look', [2, 1, 4]], ['fluff'], ['hop', -14], ['peck', 4], ['look', [5, 1]], ['turn'], ['hop', 26], ['wait', 0.8], ['look', [3, 1, 3]], ['fly', 48, 62], ['look', [1, 2]], ['peck', 5], ['preen'], ['hop', 8], ['turn'], ['look', [1, 4, 1]], ['fly', -54, -62], ['wait', 1.2], ['hop', -14, 0], ['peck', 3], ['preen'], ['wait', 0.6]], { step: 7, lift: 6, cls: 'fwfright', seed: 11 }, '#4a2a12');
      // Another one on the grass, by the eggs.
      o += hopper(646, 448, 0.8, '#e8743b', [['peck', 5], ['look', [1, 2]], ['turn'], ['hop', 52], ['peck', 4], ['look', [4, 5, 1]], ['hop', 40], ['peck', 7], ['fluff'], ['wait', 0.7], ['turn'], ['look', [2, 1]], ['hop', -39], ['peck', 3], ['preen'], ['fly', -53, 0], ['wait', 0.7], ['look', [5, 4, 1]]], { step: 11, lift: 8, lag: 6, seed: 29 }, '#2f6a24');
      // The two hens are from Miguel's character sheet (tools/skins/cuthens.py): her legs, her front and her back, and her side in all its poses on one strip
      // (tools/skins/henposes.py: she bends her neck down to the ground, and her body stays where it is). Measures: [x, y, wide, tall] in the sheet.
      var HEN = { leg1: [195.67, 420.33, 115.67, 83.67], leg2: [283, 420.33, 100, 72.67], front: [10.33, 11, 260.33, 396.67], back: [11, 11, 260, 393.67] };
      var hen = function (x, y, k, who, list, lag) {
        var S = k * 0.1576, q = routine(list, { big: 1, step: 11, pace: 0.36, lift: 2.2, px: 1 / S, lag: lag }), im = function (l) { var e = HEN[l]; return '<image href="bg/farm-hen2-' + who + '-' + l + '.webp" x="' + e[0] + '" y="' + e[1] + '" width="' + e[2] + '" height="' + e[3] + '" preserveAspectRatio="none"/>'; };
        var view = function (l, big2, cx, by) { return '<g transform="scale(' + f(S * big2 * 10000) / 10000 + ') translate(' + -cx + ' ' + -by + ')">' + im(l) + '</g>'; };
        var strip = '<svg x="-24" y="-34" width="' + HENW + '" height="560" viewBox="0 0 ' + HENW + ' 560" overflow="hidden">' + q.part('p', '<image href="bg/farm-hen3-' + who + '.webp" width="' + HENW * 17 + '" height="560" preserveAspectRatio="none"/>') + '</svg>';
        // Her shadow lies under her feet: the far foot stands a little further back than the near one.
        return '<g>' + q.css + q.part('x', shade(x + k, y - 1.5 * k, 34 * k, 5.6 * k, '#2f6a24', 0.4) + shade(x + k, y - 1.2 * k, 19 * k, 3.2 * k, '#245a1c', 0.45) + '<g transform="translate(' + x + ' ' + y + ')">' +
          q.part('s', q.part('y', '<g transform="scale(' + f(S * 10000) / 10000 + ') translate(-279 -499)">' + q.part('m', im('leg2'), [315.54, 490]) + q.part('l', im('leg1'), [243.39, 498]) + q.part('b', strip, [279, 440]) + '</g>')) +
          q.part('f', view('front', 1.246, 140.3, 403.0)) + q.part('r', view('back', 1.256, 140.8, 400.0)) + '</g>') + '</g>';
      };
      var chick = function (x, y, list, lag) {
        var q = routine(list, { step: 5, pace: 0.15, lift: 1.5, px: 1 / 0.82, lag: lag }), foot2 = function (x2) { return line('M' + x2 + '-8V-.8M' + (x2 - 1.5) + '-.6H' + (x2 + 3.5), '#e08a1e', 2); }, body = '<ellipse cx="0" cy="-12" rx="11" ry="9" fill="#ffd94d"/>';
        var wing2 = P('M5-13.500C3-17.500-4-17.500-8.500-14Q-7.500-12.800-6-12.900Q-6-11-4.300-10.700Q-3.600-9-1.800-9.200C2-9 5-10.500 5-13.500Z', '#f2bd2c', 'stroke="#d99a1c" stroke-width=".8" stroke-linejoin="round"');
        var front = foot2(-4.8) + foot2(2.6) + '<ellipse cx="0" cy="-12" rx="10" ry="9" fill="#ffd94d"/>' + '<ellipse cx="-9.2" cy="-12.500" rx="2.400" ry="4.600" fill="#f2bd2c" transform="rotate(12 -9.200 -12.500)"/><ellipse cx="9.200" cy="-12.500" rx="2.400" ry="4.600" fill="#f2bd2c" transform="rotate(-12 9.200 -12.500)"/>' + C(0, -21.6, 7.5, '#ffe26b') + C(-3.2, -22.6, 1.5, '#2a1a16') + C(3.2, -22.6, 1.5, '#2a1a16') + P('M-2.600-20.400L0-22L2.600-20.400L0-17.800Z', '#f08c1c');
        return '<g>' + q.css + q.part('x', shade(x, y, 10.500, 2.600, '#2f6a24', 0.45) + '<g transform="translate(' + x + ' ' + (y + 0.4) + ') scale(.82)">' + q.part('s', q.part('y', q.part('m', foot2(3), [3, 0]) + q.part('l', foot2(-3.5), [-3.5, 0]) + q.part('b', P('M-11-13C-16-14-17-19-15-22C-12-20-10-18-8-17Z', '#f2bd2c') + body + q.part('h', C(7, -22, 7.500, '#ffe26b') + P('M13-24L20-21.500L13-19Z', '#f08c1c') + C(9.500, -23, 1.500, '#2a1a16'), [4, -16]) + q.part('w', wing2, [4, -13.5]), [0, -6]))) + q.part('f', front) + '</g>') + '</g>';
      };
      o += hen(1459, 426, 0.97, 'white', [['look'], ['scratch'], ['peck', 4], ['wait', 0.5], ['face', 2.2, 1], ['walk', -44], ['peck', 5], ['look'], ['wait', 0.6], ['turn', 'r'], ['peck', 3], ['walk', 44], ['flutter'], ['look'], ['scratch'], ['peck', 5], ['wait', 0.8]], 3) +
        hen(1367, 447, 1.080, 'brown', [['scratch'], ['peck', 5], ['look'], ['turn', 'f'], ['walk', -60], ['peck', 5], ['look'], ['walk', -70], ['peck', 3], ['wait', 0.6], ['flutter'], ['away', 1.3, 1], ['look'], ['walk', 50], ['scratch'], ['peck', 6], ['face', 2.4], ['walk', 80], ['wait', 0.5], ['look']], 0) +
        chick(1414, 462, [['peck', 3], ['wait', 0.6], ['turn'], ['walk', -24], ['peck', 4], ['flutter'], ['turn'], ['walk', 12], ['peck', 2], ['walk', 12], ['wait', 0.8]], 2) + chick(1442, 456, [['flutter'], ['peck', 2], ['wait', 0.9], ['turn'], ['walk', -10], ['peck', 3], ['turn'], ['peck', 2], ['walk', 10], ['wait', 1.2]], 5) + chick(1470, 466, [['walk', 24], ['peck', 4], ['wait', 0.5], ['turn'], ['peck', 2], ['walk', -24], ['flutter'], ['peck', 3], ['turn'], ['wait', 1.1]], 1);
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
      var WHEEL = 14, wx2 = 1112, wy2 = 146, wr = 146, wheel = C(wx2, wy2, wr + 14, '#000', 'opacity="0"'), rad = function (a, q) { return f(wx2 + Math.cos(a) * q) + ' ' + f(wy2 + Math.sin(a) * q); }, st6 = Math.PI / 6;
      o += shade(1112, 384, 130, 10, '#2a1436', 0.45);
      var frame = function (dx, col, hi, w) { return line('M' + (wx2 - 5 + dx) + ' ' + wy2 + 'L' + (wx2 - 86 + dx) + ' 382M' + (wx2 + 5 + dx) + ' ' + wy2 + 'L' + (wx2 + 86 + dx) + ' 382', col, w) + line('M' + (wx2 - 7 + dx) + ' ' + wy2 + 'L' + (wx2 - 88 + dx) + ' 380M' + (wx2 + 3 + dx) + ' ' + wy2 + 'L' + (wx2 + 84 + dx) + ' 380', hi, w * 0.250); };
      o += frame(9, '#3b2a5e', '#5b4690', 9);
      var zig = '', arms = '', arms2 = '';
      for (i = 0; i < 24; i++) zig += (i ? 'L' : 'M') + rad(i * st6 / 2, i % 2 ? wr * 0.860 : wr);
      for (i = 0; i < 12; i++) { arms += 'M' + rad(i * st6 - 0.035, 20) + 'L' + rad(i * st6 - 0.020, wr) + 'M' + rad(i * st6 + 0.035, 20) + 'L' + rad(i * st6 + 0.020, wr); arms2 += 'M' + rad(i * st6, wr * 0.500) + 'L' + rad(i * st6 + st6 / 2, wr * 0.860) + 'L' + rad(i * st6 + st6, wr * 0.500); }
      wheel += line(arms2, '#6f55ab', 2.200) + line(arms, '#e9d5f7', 2.400) + C(wx2, wy2, wr * 0.500, 'none', 'stroke="#8a6cc6" stroke-width="5"') + C(wx2, wy2, wr * 0.500, 'none', 'stroke="#cbb2ee" stroke-width="1.600"') + line(zig + 'Z', '#a88ad8', 2.600) + C(wx2, wy2, wr * 0.860, 'none', 'stroke="#7c5fbb" stroke-width="5.500"') + C(wx2, wy2, wr * 0.860, 'none', 'stroke="#cdb6ef" stroke-width="1.800"') + C(wx2, wy2, wr, 'none', 'stroke="#c0364f" stroke-width="9"') + C(wx2, wy2, wr + 1.500, 'none', 'stroke="#ff8d8a" stroke-width="2.400"');
      // Its bulbs run round the rim in three beats, and a star of light opens and closes on the spokes.
      var chase = ['', '', ''], rays = ['', ''];
      for (i = 0; i < 48; i++) { ab = i * Math.PI / 24 + 0.065; var lx3 = wx2 + Math.cos(ab) * wr, ly3 = wy2 + Math.sin(ab) * wr; wheel += C(lx3, ly3, 2.800, '#e2a33a'); chase[i % 3] += C(lx3, ly3, 10, 'url(#frL)') + C(lx3, ly3, 3.300, '#fffbe0'); }
      for (i = 0; i < 12; i++) for (j = 0; j < 5; j++) { ab = i * st6; var q3 = 38 + j * 19; rays[j % 2] += C(wx2 + Math.cos(ab) * q3, wy2 + Math.sin(ab) * q3, 6, 'url(#frL)') + C(wx2 + Math.cos(ab) * q3, wy2 + Math.sin(ab) * q3, 2.100, ['#ff9ecb', '#ffe58a', '#8fe8ff'][i % 3]); }
      chase.forEach(function (t, n) { wheel += '<g class="xchase" style="animation-delay:' + f(-n * 0.4) + 's">' + t + '</g>'; });
      rays.forEach(function (t, n) { wheel += '<g class="xray" style="animation-delay:' + (-n * 0.9) + 's">' + t + '</g>'; });
      for (i = 0; i < 12; i++) { ab = i * st6 + st6 / 2; wheel += C(wx2 + Math.cos(ab) * wr * 0.500, wy2 + Math.sin(ab) * wr * 0.500, 3.200, '#ffe58a'); }
      var ab; o += '<g class="xspin xwheel">' + wheel + '</g>';
      o += frame(-4, '#5a4390', '#a58be0', 11) + line('M' + (wx2 - 50) + ' 270H' + (wx2 + 42) + 'M' + (wx2 - 76) + ' 340H' + (wx2 + 68), '#5a4390', 6);
      o += C(wx2, wy2, 27, '#8a5312') + C(wx2, wy2, 24, 'url(#frY)') + C(wx2, wy2, 20.500, 'none', 'stroke="#fff0b0" stroke-width="1.600" opacity=".85"') + P('M0-20L6-7L20-6L9 3L13 17L0 9L-13 17L-9 3L-20-6L-6-7Z', '#fff6cf', 'transform="translate(' + wx2 + ' ' + wy2 + ') scale(.74)" stroke="#d98d1f" stroke-width="1.400"');
      [['#ef4f5f', '#b52d45'], ['#ffb431', '#d9831a'], ['#3fb8c9', '#23849c'], ['#8f6be0', '#6446b4'], ['#f47bb0', '#c94f8b'], ['#5b8df0', '#3a63c4']].forEach(function (c, n, L) {
        [n, n + 6].forEach(function (m) {
          var who = [['#f1c19a', '#5a3522'], ['#8d5a3c', '#2b1a18'], ['#f6d2b4', '#d98a35']][m % 3];
          o += '<g class="xcab" style="--r:' + wr + ';animation-delay:' + f(-WHEEL * m / 12) + 's">' + at(wx2, wy2, 1, C(0, 0, 4.600, '#3a2450') + line('M0 0V7', '#3a2450', 3.500) + box(-15, 14, 30, 16, '#3a2a55') + (m % 4 === 1 ? '' : C(-6, 23, 5.200, who[0]) + P('M-11.500 23A5.600 5.600 0 0 1-0.500 23Q-6 17-11.500 23Z', who[1])) + (m % 3 ? C(6.500, 24, 4.600, '#f6cfae') + P('M1.500 24A5 5 0 0 1 11.500 24Q6.500 18.500 1.500 24Z', '#33203a') : '') + line('M-15 14V32M15 14V32', c[1], 2.600) + P('M-19 14Q-15 4 0 4T19 14Q9.500 18 0 14.500T-19 14Z', c[0]) + P('M-6.500 5.200Q-9 9-8 15.600Q-4 14.500 0 14.500T8 15.600Q9 9 6.500 5.200Q0 3.400-6.500 5.200Z', '#fff1d6') + P('M-18 29H18Q17 45 9 46H-9Q-17 45-18 29Z', c[0]) + P('M-17.500 37H17.500Q15.500 45.500 9 46H-9Q-15.500 45.500-17.500 37Z', c[1]) + box(-19.500, 27.500, 39, 4, '#fff1d6', 2)) + '</g>';
        });
      });
      // A small platform with steps, where people get on.
      o += box(wx2 - 60, 372, 112, 12, '#6b4a86', 3) + box(wx2 - 60, 372, 112, 4, '#a58be0', 2) + box(wx2 - 46, 384, 84, 7, '#543a70', 2);
      // Two children on the ponies, holding on to the pole; one of them waves.
      var rider = function (n) {
        var g = n ? { top: '#ffc83a', dark: '#d99a1f', leg: '#3d63b8', skin: '#8d5a3c', hair: '#2b1a18' } : { top: '#ef5a8c', dark: '#b8386a', leg: '#5b4aa8', skin: '#f6cfae', hair: '#c9772c' };
        var up = '<g class="xwave">' + line('M-4-16L-13-21L-14-32', g.dark, 4.600) + C(-14.300, -34, 2.800, g.skin) + '</g>';
        return (n ? up : '') + P('M-7-1Q-8-19 0-20Q7-19 6-1Q0 2-7-1Z', g.top) + P('M-7-1Q-8-13-4-19Q-4-8 1 0Q-4 1-7-1Z', g.dark, 'opacity=".55"') +
          line('M-1-1L8 2L7 14', g.leg, 6.200) + P('M4 13H10L14 17V18.500H4Z', '#3b2436') +
          line('M1-16Q3-9 9-12', g.dark, 4.600) + C(9.500, -12.500, 2.700, g.skin) + line('M0-19V-22', g.skin, 4.500) +
          (n ? '' : '<g class="xtail">' + P('M-7-33Q-17-36-18-25Q-17-20-14-18Q-14-26-6-28Z', g.hair) + '</g>') +
          C(1, -29, 8.600, g.skin) + '<ellipse cx="6.500" cy="-29.500" rx="1.100" ry="1.600" fill="#2a1a22"/>' + line('M4-25Q6-23.300 8-25', '#9a3f3a', 1.200) + C(3.500, -26, 1.700, '#f08a7a', 'opacity=".5"') +
          (n ? P('M-8-30Q-8-39 1-39Q9-39 9.500-32Q0-34-8-30Z', '#3fb8c9') + P('M7-33.500Q14-34 15-31.500Q10-31 6-32Z', '#23849c') + P('M-8-30Q-5-31-4-26Q-7-24-7.500-27Z', g.hair) : P('M9-33Q6-39-1-38Q-9-37-8-27Q-6-23-4-24Q-4-30 0-33Q5-32 9-33Z', g.hair) + P('M-9-34L-13-38V-31Z', '#ffd64d'));
      };
      // The carousel: poles, ponies going up and down, then its roof and platform.
      o += box(1374, 300, 5, 108, 'url(#frP)') + box(1531, 300, 5, 108, 'url(#frP)') + '<g class="xbob">' + pic('pony-a', 1330, 328, 94, 74) + at(1370, 350, 1, rider(0)) + '</g><g class="xbob" style="animation-delay:-1.4s">' + pic('pony-b', 1488, 325, 94, 76) + at(1527, 349, 1, rider(1)) + '</g>' + pic('carousel', 1316, 208, 280, 230);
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
        // They face left: elbows bend behind them and hands come forward.
        s += line('M-5-60L-4-49L-14-41', g.dark, 7.500) + C(-15.500, -39.500, 4, g.skin);
        s += dress ? P('M-11-66Q0-71 11-66L19-24Q0-17-19-24Z', g.top) + P('M3-68L11-66L19-24Q12-21 6-20.500Z', g.dark, 'opacity=".6"') : P('M-13-64Q0-72 13-64L14-32Q0-27-14-32Z', g.top) + P('M4-69Q10-68 13-64L14-32Q10-30 6-29.500Z', g.dark, 'opacity=".6"');
        if (g.kind === 'cap') s += line('M-13-52H13M-13-43H13', '#f3f6e8', 4);
        // The near arm reaches out when it is their turn.
        s += '<g class="xarm" style="' + lag + '">' + line('M3-60Q6-54 6.500-48.500L-4-41.500', g.dark, 9.500) + line('M4-59Q7.500-54 7-49', g.top, 5) + C(-6, -40, 4.500, g.skin) + '<g class="xheld" style="' + lag + '">' + '<g transform="translate(-12 -39) rotate(-82)">' + stub(0.170) + '</g></g></g>';
        s += line('M0-68V-74', g.skin, 8);
        if (g.kind === 'dress') s += P('M-3-102Q20-104 19-82Q21-68 15-60Q6-64 7-78Z', g.hair);
        if (g.kind === 'pony') s += '<g class="xtail">' + P('M11-93Q28-94 25-74Q24-66 19-62Q20-78 10-82Z', g.hair) + '</g>';
        s += C(0, -86, 15, g.skin) + C(3, -84, 3.200, g.skin) + '<g class="xblink" style="animation-delay:' + f(-n * 1.300) + 's"><ellipse cx="-9" cy="-86" rx="1.900" ry="2.500" fill="#2a1a22"/></g>' + P('M-14-83.500Q-18-81-14.500-79Z', g.skin) + line('M-11-77Q-8-75-5-76.500', '#9a4a3f', 1.700) + C(-6, -80, 2.800, '#f08a7a', 'opacity=".4"');
        if (g.kind === 'beard') s += P('M-13-80Q-13-68-2-69Q11-70 14-86Q8-80 4-78Q-4-80-13-80Z', g.hair) + line('M-10-76.500H-6', '#c97a66', 1.800);
        if (g.kind === 'gran') s += C(9, -100, 7.500, g.hair) + P('M-14-89Q-14-102 1-102Q16-101 15-86Q12-92 5-95Q-4-93-14-89Z', g.hair) + C(-9, -86, 4.200, 'none', 'stroke="#4a3550" stroke-width="1.400"') + line('M-5-86H10', '#4a3550', 1.200) + line('M-17-40Q-19-45-14.500-45T-14-38L-16-1', '#8a5a34', 3) + C(-15.500, -39.500, 3.600, g.skin);
        else if (g.kind === 'cap') s += P('M-13-91Q-12-103 2-102Q16-101 15-88Q0-93-13-91Z', '#ef5a4a') + P('M-13-91Q-22-91-24-87Q-14-86-6-90Z', '#c93b36') + P('M9-86Q15-88 15-80Q13-76 10-77Z', g.hair);
        else s += P('M-14-88Q-15-103 1-103Q17-102 15.500-83Q13-77 10-78Q10-88 5-93Q-4-90-14-88Z', g.hair);
        return s;
      };
      folk.forEach(function (g, n) {
        var extra = g.kind === 'kid' ? '<g class="xball" style="transform-origin:60% 100%;animation-duration:3s">' + line('M-15.500-39Q-20-80-19-112', '#fff2f6', 2) + toon(-19, -140, 0.780, hues[0]) + '</g>' : '';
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
        glow('prM', '#e8f4ff', 0.6) + glow('prL', '#ffd98a', 0.85) + glow('prA', '#ff5a4a', 0.9) + '<linearGradient id="prK" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff3c0" stop-opacity=".34"/><stop offset=".4" stop-color="#fff3c0" stop-opacity=".15"/><stop offset="1" stop-color="#fff3c0" stop-opacity=".085"/></linearGradient><radialGradient id="prP"><stop offset="0" stop-color="#fff6cf" stop-opacity=".44"/><stop offset=".62" stop-color="#ffefb8" stop-opacity=".36"/><stop offset=".8" stop-color="#ffe7a0" stop-opacity=".2"/><stop offset="1" stop-color="#ffe7a0" stop-opacity="0"/></radialGradient>' + gradient('prJ', [[0, '#2f6f98'], [1, '#8cc3c4']]) + '<clipPath id="prT2"><path d="M1430 326L1438-34H1530L1538 326Z"/></clipPath><clipPath id="prR2"><path d="M1384-170L1436-226H1532L1584-170Z"/></clipPath><clipPath id="prH"><path d="M390 250H640V441Q505 462 390 441Z"/></clipPath><clipPath id="prO"><path d="M1136 336L1130 292L1146 270L1142 244L1166 226L1188 214L1214 222L1236 214L1258 238L1254 262L1272 284L1264 336Z"/></clipPath>';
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
        P('M1172 340C1176 322 1238 318 1236 306C1234 296 1180 298 1184 286C1187 277 1214 275 1213 266C1212.500 261 1209 258 1207.500 254.300H1210.500C1213 257.500 1219 261 1219.500 266C1221 279 1197 281 1196 287C1195 294 1254 292 1256 306C1258 322 1236 326 1240 340Z', '#e4cf9c') + P('M1172 340C1176 322 1238 318 1236 306C1240 318 1190 324 1186 340Z', '#b79c6b', 'opacity=".6"') +
        P('M1120 276Q1166 252 1206 254T1280 268', 'none', 'stroke="#4d938a" stroke-width="1.600" opacity=".8"') + [[1160, 318], [1262, 322], [1168, 280], [1228, 279], [1206, 312]].map(function (q) { return tuft(q[0], q[1], 0.260, '#57a07f'); }).join('') + [[1168, 240], [1188, 230], [1226, 236], [1204, 243], [1244, 249]].map(function (q, n) { return C(q[0], q[1], n % 2 ? 0.9 : 1.300, '#fff'); }).join('') +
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
      o += P('M560 446Q760 392 1010 384T1180 340H1232Q1210 398 1020 412T640 470Z', '#7fa0a0', 'opacity=".28"') + P('M1428 376H1540Q1512 424 1368 436T1064 450L1046 424Q1230 422 1318 408T1428 376Z', '#7fa0a0', 'opacity=".22"');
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
      o += shade(1484, 352, 100, 11, '#1a2b42', 0.5) + shade(1484, 376, 96, 8, '#1a2b42', 0.5);
      o += '<g clip-path="url(#prT2)">' + box(1424, -40, 120, 370, 'url(#prB)') + stones(1424, -34, 120, 362, 24, 40, '#36456e', '#b4c4da') + P('M1508-34H1540V328H1512Z', '#28365f', 'opacity=".42"') + P('M1428-34H1441L1434 328H1424Z', '#c2cfe0', 'opacity=".3"') + box(1424, -34, 120, 22, '#1f2c50', 0, 'opacity=".45"') + '</g>';
      o += box(1418, 322, 132, 28, 'url(#prT)', 2) + line('M1418 336H1550M1450 322V336M1484 322V336M1518 322V336M1434 336V350M1467 336V350M1501 336V350M1534 336V350', '#36456e', 2, 'opacity=".5"') + box(1412, 316, 144, 9, '#aebdd2', 2) + box(1412, 316, 144, 3, '#d5e0ec', 1);
      // The way in, tall enough for the guard and his cap: an arch of cut stones, two oak doors with iron bands, a lamp over them and three steps.
      var DX = 1484, DY = 256, DR = 27, jamb = '', arch = '', oak = '', leaf = 'M' + (DX - DR) + ' 346V' + DY + 'A' + DR + ' ' + DR + ' 0 0 1 ' + (DX + DR) + ' ' + DY + 'V346Z', topAt = function (x) { return DY - Math.sqrt(Math.max(0, DR * DR - (x - DX) * (x - DX))); };
      for (i = 0; i < 4; i++) [-1, 1].forEach(function (sd) { var w = i % 2 ? 8 : 12; jamb += box(sd < 0 ? DX - DR - w : DX + DR - 1, DY + i * 22.500, w + 1, 21.500, ['#a3b3cb', '#b4c3d8'][(i + (sd > 0)) % 2], 1.500); });
      for (i = 0; i < 9; i++) { var a0 = Math.PI * (1 + i / 9) + 0.018, a1 = Math.PI * (1 + (i + 1) / 9) - 0.018, r1 = DR - 0.5, r2 = i === 4 ? DR + 14 : DR + (i % 2 ? 8.500 : 11), q0 = function (a, q) { return f(DX + Math.cos(a) * q) + ' ' + f(DY + Math.sin(a) * q); }; arch += P('M' + q0(a0, r1) + 'L' + q0(a0, r2) + 'A' + r2 + ' ' + r2 + ' 0 0 1 ' + q0(a1, r2) + 'L' + q0(a1, r1) + 'Z', i === 4 ? '#d5e0ec' : ['#b4c3d8', '#a3b3cb'][i % 2]); }
      for (i = -2; i <= 2; i++) { var px2 = DX + i * 9; if (i) oak += 'M' + px2 + ' ' + f(topAt(px2) + 1) + 'V346'; }
      o += '<g class="pglow">' + C(DX, 196, 66, 'url(#prL)') + '</g>' + P('M' + (DX - DR - 7) + ' 346V' + DY + 'A' + (DR + 7) + ' ' + (DR + 7) + ' 0 0 1 ' + (DX + DR + 7) + ' ' + DY + 'V346Z', '#36456e') + jamb + arch;
      o += P(leaf, '#6d4630') + P('M' + DX + ' 346V' + (DY - DR) + 'A' + DR + ' ' + DR + ' 0 0 1 ' + (DX + DR) + ' ' + DY + 'V346Z', '#5b3926') + line(oak, '#432a1c', 1.800) + P('M' + (DX - DR) + ' ' + DY + 'A' + DR + ' ' + DR + ' 0 0 1 ' + (DX + DR) + ' ' + DY + 'V' + (DY + 9) + 'A' + DR + ' ' + DR + ' 0 0 0 ' + (DX - DR) + ' ' + (DY + 9) + 'Z', '#1d1210', 'opacity=".42"') + P('M' + (DX - DR) + ' 346V' + DY + 'Q' + (DX - DR + 0.500) + ' ' + (DY - 12) + ' ' + (DX - DR + 7) + ' ' + f(topAt(DX - DR + 7)) + 'V346Z', '#1d1210', 'opacity=".3"') + line('M' + DX + ' ' + (DY - DR + 1) + 'V346', '#2a1912', 3);
      // Iron bands that end in a point, with their rivets; a barred peephole with a light behind it; two ring handles.
      [268, 318].forEach(function (y) { [-1, 1].forEach(function (sd) { var X = function (v) { return f(DX + sd * v); }; o += P('M' + X(DR - 1) + ' ' + (y - 3.500) + 'H' + X(12) + 'L' + X(6.500) + ' ' + y + 'L' + X(12) + ' ' + (y + 3.500) + 'H' + X(DR - 1) + 'Z', '#2a3552') + line('M' + X(DR - 1) + ' ' + (y - 2.700) + 'H' + X(13), '#5b6c93', 1) + C(X(23), y, 1.400, '#93a5c0') + C(X(16.500), y, 1.400, '#93a5c0'); }); });
      o += box(DX - 22.500, 281, 16, 21, '#2a3552', 3) + box(DX - 20.200, 283.500, 11.400, 16, '#ffcf70', 1.500) + line('M' + (DX - 16.400) + ' 283.500v16M' + (DX - 12.600) + ' 283.500v16', '#2a3552', 2);
      [-6, 6].forEach(function (v) { o += C(DX + v, 304, 1.800, '#ffe08a') + '<circle cx="' + (DX + v) + '" cy="308" r="3.600" fill="none" stroke="#ffd25e" stroke-width="1.900"/>'; });
      // The lamp hangs from an iron arm over the keystone.
      o += '<g transform="translate(0 -12)">' + line('M' + DX + ' 182V190', '#2a3552', 3) + P('M' + (DX - 12) + ' 200L' + DX + ' 188L' + (DX + 12) + ' 200Z', '#2a3552') + P('M' + (DX - 9) + ' 200H' + (DX + 9) + 'L' + (DX + 6) + ' 217H' + (DX - 6) + 'Z', '#ffe08a') + P('M' + (DX - 3) + ' 200H' + (DX + 3) + 'L' + (DX + 2) + ' 217H' + (DX - 2) + 'Z', '#fff6d0') + box(DX - 8, 216, 16, 3.500, '#2a3552', 1.500) + '</g>';
      // Three steps down to the yard, worn in the middle.
      [[42, 346, 9, '#b4c3d8', '#d5e0ec'], [53, 355, 10, '#9fb0c9', '#c2cfe0'], [65, 365, 11, '#8799b6', '#aebdd2']].forEach(function (q) { o += box(DX - q[0], q[1], q[0] * 2, q[2], q[3], 2) + box(DX - q[0], q[1], q[0] * 2, 3, q[4], 1.500) + P('M' + (DX - 18) + ' ' + (q[1] + 0.200) + 'Q' + DX + ' ' + (q[1] + 2.600) + ' ' + (DX + 18) + ' ' + (q[1] + 0.200) + 'Z', q[3]) + line('M' + (DX - q[0] * 0.45) + ' ' + (q[1] + 3) + 'V' + (q[1] + q[2]) + 'M' + (DX + q[0] * 0.5) + ' ' + (q[1] + 3) + 'V' + (q[1] + q[2]), '#36456e', 1.400, 'opacity=".45"'); });
      // The stone widens evenly to carry the platform.
      o += P('M1438-6L1402-46H1566L1530-6Z', 'url(#prT)') + P('M1512-6L1540-46H1566L1530-6Z', '#28365f', 'opacity=".42"') + line('M1420-26H1548M1452-26V-6M1484-26V-6M1516-26V-6M1436-46V-26M1468-46V-26M1500-46V-26M1532-46V-26', '#36456e', 2, 'opacity=".5"') + box(1432, -8, 104, 7, '#aebdd2', 2) + box(1432, -8, 104, 2.500, '#d5e0ec', 1);
      o += box(1396, -60, 176, 16, '#93a5c0', 3) + box(1396, -60, 176, 5, '#d0dcea', 2) + box(1396, -48, 176, 4, '#4a5a80', 1);
      // The cabin: one room with a big window, warm inside.
      o += box(1408, -172, 152, 112, '#43547c') + box(1418, -164, 132, 74, 'url(#prI)') + C(1484, -132, 46, 'url(#prL)');
      o += box(1426, -156, 28, 21, '#8d6a48', 2) + box(1429, -153, 22, 15, '#e8dcc0') + line('M1432-149h14M1432-145h17M1432-141h10', '#9a8468', 1.400) + line('M1484-164V-156', '#5c3f33', 2) + P('M1474-149Q1476-157 1484-157T1494-149Z', '#5c3f33') + C(1484, -148, 4, '#fffbe0');
      // The guard: asleep in his chair, and a second pose for when something startles him.
// An officer's peaked cap: a wide flared crown, a dark band with gold braid, a badge, and a shiny peak over his brow.
      var cap2 = at(0, -2, 0.93, P('M-17-13Q-27-17-28-25Q-15-35 0-35T28-25Q27-17 17-13Q0-19-17-13Z', '#35579f') + P('M8-34.500Q22-33 28-25Q27-17 17-13Q12-15.300 7-16Q14-24 8-34.500Z', '#223c78', 'opacity=".75"') + P('M-28-25Q-15-35 0-35T28-25Q14-31.500 0-31.500T-28-25Z', '#5b7dc6') + line('M-27.500-23.500Q-14-30 0-30T27.500-23.500', '#1d3163', 1.300, 'opacity=".7"') +
        P('M-17.500-13.500Q0-20 17.500-13.500L18.500-4.500Q0-11.500-18.500-4.500Z', '#16264f') + line('M-17.800-7.200Q0-14 17.800-7.200', '#f3bf45', 2.300) + line('M-15-8.300Q0-14 15-8.300', '#fff0b0', 0.800, 'stroke-dasharray="2 2.600"') +
        P('M-19-5.500Q0-12.500 19-5.500Q18 1 11 2.500Q0-2.500-11 2.500Q-18 1-19-5.500Z', '#10182f') + P('M-15.500-4.300Q-6-8 4-7.300Q-6-5.500-12.500-1.500Q-15-2.500-15.500-4.300Z', '#6f86b8', 'opacity=".8"') + C(-17.300, -6, 1.700, '#ffd25e') + C(17.300, -6, 1.700, '#ffd25e') +
        P('M0-30.500L6.500-27.500V-21Q5.500-15.500 0-13Q-5.500-15.500-6.500-21V-27.500Z', '#ffd25e', 'stroke="#b57a1c" stroke-width="1.200"') + P('M0-27L1.500-23.500L5-23L2.400-20.700L3.200-17.200L0-19L-3.200-17.200L-2.400-20.700L-5-23L-1.500-23.500Z', '#fff6d0'));
      var bust = P('M-30 44V20Q-26 2 0 2T30 20V44Z', '#33549c') + P('M8 3Q26 6 30 20V44H14Z', '#223c78', 'opacity=".7"') + P('M-8 3L0 14L8 3L5 0H-5Z', '#e8eef8') + P('M-3 10H3L5 28L0 33L-5 28Z', '#16264f') + P('M-22 18L-12 16V26L-17 29L-22 26Z', '#ffd25e') + line('M-26 14L-14 10M26 14L14 10', '#ffd25e', 3);
      var face = C(0, 0, 18, '#f0bd95') + C(18, 2, 4, '#dca27a') + P('M-9 7Q-4 3 0 6Q4 3 9 7Q4 12 0 9Q-4 12-9 7Z', '#6b4230') + '<ellipse cx="-3" cy="4" rx="4" ry="3" fill="#e2a37c"/>';
      o += box(1474, -132, 64, 46, '#5c3f33', 8);
      o += '<g class="xguard">' + C(1506, -120, 50, '#000', 'opacity="0"') + '<g transform="translate(0 -12)">' +
        '<g class="gsleep"><g class="xbreathe">' + at(1506, -116, 1, bust) + '</g><g class="xdoze">' + at(1496, -121, 1, face + line('M-13 0Q-9 3.500-5 0M4 0Q8 3.500 12 0', '#4a2f22', 2.200) + '<ellipse cx="0" cy="13" rx="3" ry="2.200" fill="#8a4a38"/>' + cap2, -16) + '</g>' + line('M1480-84Q1494-94 1508-88', '#33549c', 11) + C(1511, -88, 6, '#f0bd95') + '</g>' +
        '<g class="gwake">' + at(1506, -114, 1, bust) + '<g class="ghead">' + at(1504, -129, 1, face + '<ellipse cx="-8" cy="-2" rx="5" ry="5.500" fill="#fff"/><ellipse cx="7" cy="-2" rx="5" ry="5.500" fill="#fff"/><g class="glance">' + C(-8, -1, 2.400, '#2a1a22') + C(7, -1, 2.400, '#2a1a22') + '</g>' + '<g class="glid">' + P('M-14.500-9H-1.500V-2Q-2 4-8 4T-14.500-2ZM.5-9H13.500V-2Q13 4 7 4T.5-2Z', '#e8b48c') + line('M-13-.5Q-8 5-3-.5M2-.5Q7 5 12-.5', '#4a2f22', 2.200) + '</g>' + P('M-14-9H-2V-2.500Q-8-4-14-2.500Z', '#dca27a') + P('M1-9H13V-4Q7-5.500 1-4Z', '#dca27a') + line('M-13-10Q-8-13-3-11M2-12Q8-14 13-9', '#6b4230', 2.400) + '<ellipse cx="0" cy="13.500" rx="3.500" ry="4" fill="#6b2f2a"/>' + cap2, 4) + '</g><g class="garm">' + line('M1478-86L1470-106M1534-86L1544-104', '#33549c', 11) + C(1469, -112, 6, '#f0bd95') + C(1545, -110, 6, '#f0bd95') + '</g>' + '<g transform="translate(-11 0)"><g class="gbang">' + P('M1543-150L1547-134H1551L1555-150Z', '#ffdf4d', 'stroke="#2a2036" stroke-width="2.500"') + C(1549, -128, 3.600, '#ffdf4d', 'stroke="#2a2036" stroke-width="2.500"') + '</g></g></g></g></g>';
      // The wall below the window, the window's frame and the roof are in front of him.
      o += box(1408, -92, 152, 32, 'url(#prT)') + line('M1408-76H1560M1433-92V-76M1471-92V-76M1509-92V-76M1547-92V-76M1452-76V-60M1490-76V-60M1528-76V-60', '#36456e', 1.800, 'opacity=".5"') + box(1404, -97, 160, 8, '#b7c6da', 2) + box(1404, -97, 160, 3, '#e0e9f2', 1);
      o += box(1408, -172, 11, 76, '#5f7196') + box(1408, -172, 4, 76, '#93a5c0') + box(1549, -172, 11, 76, '#43547c') + box(1455, -166, 4, 70, '#5f7196');
      o += '<g clip-path="url(#prR2)">' + box(1380, -230, 210, 64, '#2f4070'); for (i = 0; i < 4; i++) { o += box(1380, -228 + i * 15, 210, 15, i % 2 ? '#344878' : '#2c3d6b'); var tl2 = ''; for (j = 0; j < 14; j++) tl2 += 'M' + (1380 + j * 16 + (i % 2) * 8) + ' ' + (-228 + i * 15) + 'v15'; o += line(tl2 + 'M1380 ' + (-213 + i * 15) + 'H1590', '#1c2a50', 1.800, 'opacity=".65"'); } o += P('M1384-170L1436-226H1462L1424-170Z', '#7f94c0', 'opacity=".28"') + '</g>';
      o += box(1380, -172, 208, 9, '#93a5c0', 3) + box(1380, -172, 208, 3.500, '#d0dcea', 2) + box(1430, -232, 108, 9, '#7486a6', 3) + box(1430, -232, 108, 3, '#b7c6da', 2) + line('M1484-232V-276', '#93a5c0', 4) + C(1484, -278, 3.500, '#d0dcea') + '<g class="xflag">' + P('M1486-274Q1502-280 1514-273T1540-272L1532-263L1540-254Q1526-250 1514-255T1486-254Z', '#d8483c') + '</g>';
      ['z', 'z', 'z'].forEach(function (z, n) { o += '<g class="psmoke gz" style="--dx:40;--dy:-96;animation-duration:5.400s;animation-delay:' + (-n * 1.8) + 's">' + line('M1540-186h11l-11 13h11', '#f3f8ff', 3.600) + '</g>'; });
      // The searchlight looks for somebody: from place to place, a moment at each, with a pool of light where it lands. The lamp
      // turns with it. Every stop: x, y, how flat the pool lies there (on the ground: flat, on a wall: round), seconds to get there, seconds to stay.
      o += line('M1402-52H1384V-88', '#2a3557', 8) + line('M1402-54H1382V-88', '#8295b3', 2.200);
      var LX = 1384, LY = -100, HALF = 60, U0 = 0.215, stops = [[1040, 432, 0.3, 3.4, 1.6], [866, 378, 0.42, 2.6, 1.9], [700, 442, 0.29, 2.4, 1.5], [664, 214, 0.95, 2.4, 0.3], [352, 22, 1, 2.8, 1.4], [384, 176, 1, 1.9, 0.9], [792, 236, 0.98, 3.6, 0.2], [1168, 262, 0.95, 3, 1.5]], total = 0, kLamp = '', kBeam = '', kPool = '';
      stops.forEach(function (q) { total += q[3] + q[4]; });
      var aimAt = function (x, y, flat) {
        var dx = x - LX, dy = y - LY, L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L, k = HALF / Math.sqrt(uy * uy + flat * flat * ux * ux), rx = k, ry = k * flat, back = (U0 * L - 25) / (1 - U0), ox = -ux * back, oy = -uy * back;
        return { lamp: 'rotate(' + f(-Math.atan2(uy, -ux) * 180 / Math.PI) + 'deg)', beam: 'matrix(' + [dx - ox, dy - oy, rx * rx * uy / HALF, -ry * ry * ux / HALF, ox, oy].map(function (v) { return v.toFixed(2); }).join(',') + ')', pool: 'translate(' + f(dx) + 'px,' + f(dy) + 'px) scale(' + rx.toFixed(2) + ',' + ry.toFixed(2) + ')' };
      };
      var at7 = 0, was = stops[stops.length - 1], add7 = function (sec, x, y, flat) { var a = aimAt(x, y, flat), pc = (sec / total * 100).toFixed(2) + '%{transform:'; kLamp += pc + a.lamp + '}'; kBeam += pc + a.beam + '}'; kPool += pc + a.pool + '}'; };
      stops.forEach(function (q, n) {
        for (var e = n ? 1 : 0; e <= 8; e++) { var u = e / 8, w = u * u * (3 - 2 * u), lift = Math.sin(u * Math.PI) * (n % 2 ? 14 : -10) * (q[3] > 2 ? 1 : 0.4); add7(at7 + q[3] * u, was[0] + (q[0] - was[0]) * w, was[1] + (q[1] - was[1]) * w + lift, was[2] + (q[2] - was[2]) * w); }
        // While it stays it is never quite still: a hand holds it.
        if (q[4] > 0.5) add7(at7 + q[3] + q[4] * 0.5, q[0] - 9, q[1] + 2, q[2]);
        at7 += q[3] + q[4]; add7(at7, q[0] + (q[4] > 0.5 ? 5 : 0), q[1], q[2]); was = [q[0] + (q[4] > 0.5 ? 5 : 0), q[1], q[2]];
      });
      var first = aimAt(stops[0][0], stops[0][1], stops[0][2]), tr7 = function (v) { return v.replace(/deg|px/g, ''); }, cone = function (w) { return P('M' + U0 + ' ' + (-U0 * w).toFixed(3) + 'L1 ' + -w + 'V' + w + 'L' + U0 + ' ' + (U0 * w).toFixed(3) + 'Z', 'url(#prK)'); };
      var moves = '<style>.xlamp,.xbeam,.xpool{animation:xlamp ' + total.toFixed(1) + 's linear infinite;transform-origin:0 0}.xbeam{animation-name:xbeam}.xpool{animation-name:xpool}@keyframes xlamp{' + kLamp + '}@keyframes xbeam{' + kBeam + '}@keyframes xpool{' + kPool + '}</style>';
      o += '<g transform="translate(' + LX + ' ' + LY + ')">' + moves + '<g class="xpool" transform="' + tr7(first.pool) + '"><circle r="1.250" fill="url(#prP)"/></g><g class="xbeam" transform="' + first.beam + '">' + cone(1) + cone(0.86) + cone(0.62) + '</g>' +
        C(0, 0, 40, 'url(#prL)') + '<g class="xlamp" transform="' + tr7(first.lamp) + '">' + C(-26, 0, 30, 'url(#prL)') + P('M14-9Q20 0 14 9L2 13V-13Z', '#1b2747') + P('M4-13L-20-17V17L4 13Z', '#3c4d78') + P('M4-13L-20-17V-9L4-7Z', '#8296bb') + line('M-3-14.500V14.500M-10-15.700V15.700', '#2a3759', 1.600) + box(-25, -19, 7, 38, '#93a5c0', 3) + '<ellipse cx="-25" cy="0" rx="5" ry="15" fill="#fffbe0"/><ellipse cx="-26" cy="-4" rx="2" ry="6" fill="#fff"/></g></g>' + C(LX, LY, 5, '#93a5c0');
      // A sniper on the wall, behind sandbags, with the escapee in his sights.
      var gx3 = 1330, gy3 = 104, aim = Math.atan2(371 - gy3, gx3 - 512) * 180 / Math.PI;
      o += box(1286, 118, 104, 22, '#5b4a3a', 3) + box(1286, 118, 104, 5, '#8d7355', 2);
// The ghillie suit is thatched like a roof: rows of leafy strips, the lower rows first, darker away from the light.
      var gg = [['#2f4530', '#3b5636', '#54633a', '#46402c'], ['#48683d', '#5b7d45', '#75803f', '#5d5334'], ['#6d9150', '#88a85a', '#a0a052', '#7c7044']];
      var shag = function (cx, cy, rx4, ry4, rows, len, from, to) {
        var out = '';
        for (var row = rows; row >= 1; row--) {
          var by = {}, k5 = row / rows, n5 = Math.round((to - from) * rx4 * k5 / 4.200) + 3;
          for (var q = 0; q < n5; q++) {
            var a = from + (to - from) * (q + 0.5 + R(-0.35, 0.35)) / n5, x = cx + Math.cos(a) * rx4 * k5, y = cy + Math.sin(a) * ry4 * k5, dir = Math.PI / 2 + (Math.PI / 2 - ((a % 6.283) + 6.283) % 6.283 > 0 || a < 0 && a > -1.571 ? -1 : 1) * Math.abs(Math.cos(a)) * 0.75 + R(-0.25, 0.25), L = len * R(0.75, 1.25), wd = R(1.500, 2.700);
            var ux = Math.cos(dir), uy = Math.sin(dir), tone = gg[Math.max(0, Math.min(2, Math.round((cx - x) / rx4 * 0.9 + (cy - y) / ry4 * 0.7 + 0.75 + R(-0.5, 0.5))))][Math.floor(r() * 4)];
            by[tone] = (by[tone] || '') + 'M' + f(x - uy * wd * 0.6) + ' ' + f(y + ux * wd * 0.6) + 'Q' + f(x + ux * L * 0.5 - uy * wd * 1.500) + ' ' + f(y + uy * L * 0.5 + ux * wd * 1.500) + ' ' + f(x + ux * L) + ' ' + f(y + uy * L) + 'Q' + f(x + ux * L * 0.5 + uy * wd * 1.500) + ' ' + f(y + uy * L * 0.5 - ux * wd * 1.500) + ' ' + f(x + uy * wd * 0.6) + ' ' + f(y - ux * wd * 0.6) + 'Z';
          }
          for (var t5 in by) out += P(by[t5], t5);
        }
        return out;
      };
      var sprig = function (x, y, a, k6) { return at(x, y, k6, line('M0 0Q-1-9 1-19', '#5d5334', 1.800) + P('M1-19Q-4-24 0-30Q6-25 1-19ZM0-12Q-8-13-10-20Q-1-20 0-12ZM0-8Q7-10 10-17Q1-17 0-8Z', '#88a85a') + P('M1-19Q-1-24 0-30Q6-25 1-19ZM0-12Q-6-16-10-20Q-1-20 0-12Z', '#6d9150'), a); };
      o += '<g class="xsniper">' + C(1330, 96, 70, '#000', 'opacity="0"') +
        '<g class="xbreathe" style="animation-duration:3.400s">' + P('M1312 134Q1308 104 1340 92Q1384 88 1398 122L1402 134Z', '#2f4530') + shag(1356, 126, 40, 34, 6, 13, -3.200, 0.060) + '</g>' +
        '<g transform="translate(0 -8)"><g class="shead">' + sprig(1352, 60, 14, 0.9) + sprig(1362, 66, 44, 0.75) + sprig(1338, 61, -12, 0.7) + C(1343, 84, 23, '#2f4530') + shag(1346, 86, 26, 27, 5, 12, -3.500, 1.300) +
        // His face: hard as nails, with bands of green face paint, looking out over the sight.
        '<clipPath id="prF"><path d="M1312 89Q1311 70 1329 70Q1347 70 1347.500 89Q1347.500 108 1330 110Q1313 108 1312 89Z"/></clipPath><g clip-path="url(#prF)">' + box(1306, 64, 48, 50, '#dcab80') + P('M1340 66Q1352 90 1332 112H1354V66Z', '#b9855c', 'opacity=".55"') +
        P('M1306 78Q1326 68 1352 74V64H1306Z', '#4f7f3f') + P('M1306 96Q1314 88 1321 92Q1323 96 1318 99Q1312 100 1306 106ZM1354 88Q1343 86 1338 91Q1338 96 1343 97Q1349 97 1354 102Z', '#4f7f3f') + P('M1306 99Q1312 95 1318 95.500Q1312 98 1306 104ZM1354 92Q1347 90 1342 92.500Q1349 94 1354 98ZM1318 72Q1330 69 1344 71.500Q1330 71.500 1318 74.500Z', '#2f5a33') + P('M1322 112Q1323 104 1330 104Q1338 104 1339 112Z', '#4f7f3f') + '</g>' +
        P('M1327 85Q1323.500 91.500 1326 93Q1329 94.500 1332 92.500', '#e9bd94') + line('M1325.500 92.500Q1328.500 94.500 1331.500 92.500', '#a06a45', 1.300) +
        '<g class="sshut">' + line('M1316.500 83.500L1324 84.500', '#3a2420', 2) + '<ellipse cx="1335.500" cy="83.300" rx="3.900" ry="2.300" fill="#fff"/>' + C(1334.500, 83.500, 1.800, '#1a1418') + '</g>' +
        '<g class="sopen"><ellipse cx="1336" cy="83" rx="4.100" ry="3.700" fill="#fff"/><ellipse cx="1320.500" cy="83" rx="3.700" ry="3.700" fill="#fff"/>' + '<g class="slook">' + C(1333.700, 84.800, 1.900, '#1a1418') + C(1318.600, 84.800, 1.900, '#1a1418') + '</g></g>' +
        // Heavy brows driven down to the nose, a frown between them and a tight, straight mouth.
        P('M1313.500 75L1326 80.500L1325.500 84L1313 79.500ZM1344 74.500L1330 80.500L1330.500 84L1344.500 79Z', '#dcab80') + P('M1312.500 74.500Q1320 74.500 1327 81L1326 84Q1319 79.500 1312.500 79ZM1345 74Q1336 74.500 1329 81L1330 84Q1338 79.500 1345 78.500Z', '#2c1f16') + line('M1327.300 76V79M1329.300 76V79M1318.500 88.500Q1321.500 89.500 1324 88M1333 88Q1336 89.500 1339.500 88.200M1322.500 95.500L1320.500 100M1335 95.500L1337.500 100', '#9a6238', 1.200) +
        line('M1323 101.500Q1329 99.300 1335.500 101', '#6b3226', 1.900) + line('M1326.500 105Q1329.500 104.200 1332.500 105', '#9a6238', 1.100) +
        shag(1333, 71, 20, 7, 1, 6, -3.100, 0.050) + shag(1335, 67, 17, 7, 1, 7, -3.100, 0.050) + '</g></g>' +
        '<g transform="translate(' + gx3 + ' ' + gy3 + ') rotate(' + f(-aim) + ')"><g class="srifle">' + P('M10-5L46-3Q54 4 50 16L38 15L30 5L10 6Z', '#6b452b') + P('M12-4L44-2L46 1L12 1Z', '#94633e') + box(-30, -5, 44, 10, '#2a3040', 2) + box(-30, -5, 44, 3, '#56607a', 1) + box(-96, -3, 68, 5, '#2a3040', 1.500) + box(-96, -3, 68, 1.600, '#6a7590', 1) + box(-106, -5, 12, 9, '#1d2230', 2) + [-84, -72, -60, -48].map(function (x, n) { return P('M' + x + '-4h7l1 7l-3 6l-2-5l-2 7l-2-8Z', gg[1 + n % 2][n % 4]); }).join('') + box(-22, -17, 34, 8, '#1d2230', 3) + box(-28, -19, 9, 12, '#2f374a', 2) + box(9, -18, 7, 10, '#2f374a', 2) + box(-14, -10, 4, 6, '#1d2230') + box(2, -10, 4, 6, '#1d2230') + P('M-6 4H2L4 15H-3Z', '#1d2230') + '<g class="xglance2">' + P('M-28-25L-26.500-14.500L-16-13L-26.500-11.500L-28-1L-29.500-11.500L-40-13L-29.500-14.500Z', '#ffffff') + '</g><g class="sflash">' + P('M-106 0L-122-12L-119-4L-140-6L-126 0L-140 6L-119 4L-122 12Z', '#ffd84d') + P('M-106 0L-116-6L-124 0L-116 6Z', '#fffbe0') + '</g></g></g>' +
        line('M1364 110Q1350 122 1337 114', '#3b5636', 10) + shag(1352, 113, 13, 4, 1, 9, -3.100, 0.050) + C(1335, 113, 5, '#4a3f33') + line('M1330 124Q1316 122 1305 114', '#3b5636', 9) + shag(1318, 117, 11, 4, 1, 8, -3.100, 0.050) + C(1303, 113, 5, '#4a3f33') + '<g class="shuh">' + line('M1374 48Q1374 38 1383 38T1391 47Q1390 53 1383 56V61', '#ffdf4d', 5) + C(1383, 69, 3.200, '#ffdf4d') + '</g></g>';
      [[1290, 134], [1318, 137], [1346, 136], [1374, 134], [1304, 124], [1382, 122]].forEach(function (q, n) { o += '<ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="17" ry="8.500" fill="' + (n % 2 ? '#a98d66' : '#c0a47a') + '" stroke="#6f5a40" stroke-width="1.800"/>' + line('M' + (q[0] - 9) + ' ' + (q[1] - 2) + 'q8-3 17 0', '#dcc59c', 1.600); });
      // Fallen bricks by the hole, and the guard dog, asleep at its kennel.
      [[1104, 344, 8], [1132, 352, -12], [1156, 344, 20], [1262, 348, -6], [1290, 354, 14], [1244, 358, 30], [1178, 360, -24]].forEach(function (q) { o += at(q[0], q[1], 1, box(-14, -8, 28, 15, '#7589aa', 3) + box(-14, -8, 28, 5, '#aabbd2', 3), q[2]); });
      o += shade(850, 361, 88, 8, '#1a2b42', 0.45) + at(850, 359, 0.94, P('M-38 0V-58L8-94L54-58V0Z', '#9a6a45') + P('M36 0V-72L54-58V0Z', '#6d4630', 'opacity=".6"') + line('M-38-20H54M-38-40H54', '#7d5236', 1.800, 'opacity=".6"') + P('M-12 0V-38A20 20 0 0 1 28-38V0Z', '#33221f') + line('M-48-52L8-98L64-52', '#c4493c', 11) + line('M-46-55L8-100L62-55', '#e87a63', 3.500));
      o += '<g class="xbreathe">' + at(850, 361, 0.94, P('M-108 0Q-112-26-80-30Q-44-34-32-16Q-26-6-30 0Z', '#c9966a')) + '</g>' + at(850, 361, 0.94, C(-102, -14, 15, '#d9a87c') + '<ellipse cx="-113" cy="-8" rx="10" ry="7.500" fill="#ecc9a4"/>' + C(-121, -11, 3.400, '#33221f') + P('M-98-26Q-84-30-84-12Q-88-2-96-8Q-102-16-98-26Z', '#8f5f3e') + line('M-109-16q4 3 7 0', '#4a2f22', 2));
      o += '<g class="psmoke" style="--dx:-24;--dy:-66;animation-duration:4.800s">' + line('M738 326h8l-8 10h8', '#e8f1ff', 2.800) + '</g>';
      // The tunnel: a heap of earth, a spade, and somebody checking whether it is safe.
      o += '<ellipse cx="505" cy="452" rx="150" ry="24" fill="#1a2b42" opacity=".45"/>' + P('M368 452Q390 408 440 412Q470 392 520 398Q590 392 612 420Q646 432 650 452Q506 482 368 452Z', 'url(#prD)') + '<ellipse cx="505" cy="436" rx="86" ry="22" fill="#241a22"/>' + P('M419 436A86 22 0 0 1 591 436Q560 422 505 422T419 436Z', '#3b2a2c');
      // He means business: a red headband, a scowl and an old scar.
      var man = '<g class="xtail">' + P('M24-66Q46-72 58-58Q50-58 46-54Q58-50 60-38Q44-42 26-56Z', '#c92f2f') + P('M24-62Q40-56 46-42Q38-46 30-44Q32-52 24-56Z', '#971f26') + '</g>' +
        P('M-30-74Q-40-40-37-14Q-30-20-27-16Q-22-22-18-18H20Q24-22 28-15Q32-20 38-13Q42-42 30-76Q16-94 0-93Q-20-93-30-74Z', '#2a1d22') +
        P('M-15-24H15L20 2H-20Z', '#c98a62') + P('M-15-22Q0-10 15-22L17-10Q0 0-17-10Z', '#9a6243', 'opacity=".6"') +
        P('M-62 34Q-64 2-42-4Q-24-10-16-8Q0 4 16-8Q24-10 42-4Q64 2 62 34Z', '#d69a70') + P('M42-4Q64 2 62 34H44Q52 14 34-6Z', '#a86c4a', 'opacity=".7"') + line('M-41 8Q-34 20-38 32M41 8Q34 20 38 32', '#a86c4a', 2.500) +
        P('M-27-8Q-20 8 0 9Q20 8 27-8L33 34H-33Z', '#e9eef6') + P('M-29 4Q0 20 29 4L31 13Q0 29-31 13ZM-32 22Q0 38 32 22L33 32Q0 44-33 32Z', '#33426a') + line('M-22-6L16 34', '#4a3524', 9) + line('M-22-6L16 34', '#c9a13f', 4, 'stroke-dasharray="3 5" stroke-linecap="butt"') +
        P('M-27-66Q-29-40-20-27Q-10-17 0-17Q10-17 20-27Q29-40 27-66Q0-80-27-66Z', '#d69a70') + P('M12-20Q25-30 27-52V-66L22-68Q24-40 6-18Z', '#bd7f59', 'opacity=".5"') + C(-16, -39, 5, '#e8987a', 'opacity=".45"') + C(16, -39, 5, '#e8987a', 'opacity=".45"') +
        P('M-29-72Q-26-92 0-93Q26-92 29-72Q14-84 0-83Q-14-84-29-72Z', '#2a1d22') + P('M-10-90Q-24-86-28-70L-20-74Q-14-82-10-90ZM4-91Q0-82-8-77L2-79Q8-84 4-91ZM14-88Q14-80 8-77L20-75Q20-84 14-88Z', '#46323a') +
        P('M-30-75Q0-88 30-75L29-63Q0-75-29-63Z', '#d83434') + P('M-30-75Q0-88 30-75L29.600-71.500Q0-84-29.600-71.500Z', '#ff6b5c') + P('M-29-66Q0-78 29-66L29-63Q0-75-29-63Z', '#971f26') +
        '<ellipse cx="-12" cy="-47.500" rx="7" ry="5" fill="#fff"/><ellipse cx="12" cy="-47.500" rx="7" ry="5" fill="#fff"/><g class="xlook">' + C(-11, -47, 3.200, '#5b3a22') + C(11.500, -47, 3.200, '#5b3a22') + C(-11, -47, 1.700, '#1a1418') + C(11.500, -47, 1.700, '#1a1418') + C(-12.200, -48, 0.900, '#fff') + C(10.300, -48, 0.900, '#fff') + '</g>' +
        // Lids and brows come down hard towards the nose.
        P('M-22-57L-3-51V-45.500Q-11-50.500-21-50.500ZM22-57L3-51V-45.500Q11-50.500 21-50.500Z', '#d69a70') + line('M-20-50.500Q-11-50.500-4.500-46M20-50.500Q11-50.500 4.500-46', '#4a2a1e', 1.700) + P('M-24-60Q-13-59-3-51.500L-4-46.500Q-13-53-24-54.500ZM24-60Q13-59 3-51.500L4-46.500Q13-53 24-54.500Z', '#2a1d22') + line('M-1.800-53.500L-1.300-49M1.800-53.500L1.300-49M-17-41.500Q-12-40-7.500-42M17-41.500Q12-40 7.500-42', '#a4633f', 1.400) +
        P('M-2-46Q-6-39-4-37Q0-34.500 4-37Q5-39 2-46Z', '#e6ae86') + line('M-5-38Q-3-35 0-35.500Q3-35 5-38', '#a4633f', 1.800) + line('M-7.500-36Q-11-33-12.500-28M7.500-36Q11-33 12.500-28', '#b57550', 1.500) +
        P('M-10.500-24Q-7-31.500 1-30.500Q8-31.500 11.500-25.500Q6-27 1-26.300Q-5-26.500-10.500-24Z', '#fffaf0', 'stroke="#5a2a22" stroke-width="1.900" stroke-linejoin="round"') + line('M-5-30V-26M-.5-30.500V-26.500M4-30.600V-26.700M8-29.500V-26.500', '#5a2a22', 1) + line('M-4-20.500Q0-22 4-20.500', '#a4633f', 1.600) +
        // The scar runs from his brow down over the cheek.
        line('M19-62L16-53M15.500-42L11-30', '#f6cdb0', 3.400) + line('M19-62L16-53M15.500-42L11-30', '#b4583f', 1.300) + line('M15-58.500L20.500-56.500M11.500-39.500L17-37.500M10-34.500L15.500-32.500', '#b4583f', 1.300);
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
