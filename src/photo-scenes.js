  // ---- Painted season backgrounds ----
  // Each season is a painted picture of the cottage (bg/<season>-landscape.webp, or -portrait.webp on tall
  // screens), with its two clouds lifted out as separate pictures so they can drift. Everything that moves is
  // drawn on top: chimney smoke, flickering windows, and each season's own weather and wildlife.
  // Positions below are in the coordinates of the 4x master pictures (3320 x 1860); PHOTO_GEO maps them onto
  // the landscape and portrait pictures: land = [scale, crop left, crop top], port = [scale, sky added on top].
  var PHOTO_GEO = {
    winter: { land: [0.77419, 5, 0], port: [0.94737, 1358], clouds: { big: [2285, 183, 448, 195], small: [1055, 403, 426, 146] }, chimney: [1020, 642], windows: [[460, 1144, 180, 186], [924, 1144, 162, 180], [280, 1152, 64, 108]] },
    spring: { land: [0.77419, 6, 0], port: [0.94737, 1358], clouds: { big: [2269, 184, 437, 194], small: [1028, 403, 436, 146] }, chimney: [1002, 672], windows: [[436, 1144, 184, 186], [910, 1144, 160, 180], [256, 1152, 68, 108]] },
    summer: { land: [0.77253, 2, 0], port: [0.94737, 1354], clouds: { big: [2287, 165, 447, 194], small: [1049, 383, 448, 146] }, chimney: [1022, 654], windows: [[460, 1124, 180, 186], [930, 1124, 160, 186], [280, 1132, 64, 118]] },
    autumn: { land: [0.77253, 4, 0], port: [0.94737, 1354], clouds: { big: [2268, 165, 438, 195], small: [1033, 383, 428, 147] }, chimney: [1002, 654], windows: [[436, 1124, 184, 186], [910, 1124, 160, 186], [256, 1132, 68, 118]] },
    // The alternative scenes. Their master pictures have other sizes (master), and their portraits are cut from a
    // part of the picture (port's third number is where that cut starts). Positions are in master coordinates.
    'winter-alt': { master: [6144, 2032], land: [0.41667, 0, -593], port: [0.55387, 1995, 0], panW: 3403, clouds: { big: [1091, 154, 488, 210], small: [2700, 150, 553, 235] }, chimney: [1129, 519], windows: [[542, 1129, 203, 226], [1084, 1129, 192, 226], [310, 1140, 85, 124]] },
    // Miguel's refined picture (tools/art/alt), whole on wide screens. more: further clouds the painting had, [which, x, y, size].
    'spring-alt': { master: [1672, 941], land: [1.5311, 0, 0], port: [2, 1238, 0], panW: 3344, clouds: { big: [274.5, 91.5, 211.0, 85.5], small: [691.5, 297.5, 188.5, 73.0] }, more: [['big', 1150.5, 29.5, 0.962]], chimney: [328, 399], windows: [[158, 568, 61, 69], [317, 571, 54, 66], [86, 573, 31, 35]] },
    // drift: how far each cloud may go to the left and to the right, so that none passes over the palm or the lighthouse.
    'summer-alt': { master: [1672, 941], land: [1.5311, 0, 0], port: [2, 1238, 0], panW: 3344, cloudArt: 'cloud2', clouds: { big: [218, 367.5, 339, 132], small: [334.5, 52, 242.5, 106] }, more: [['small', 1048, 31.5, 1.056], ['big', 947.5, 293.5, 0.854], ['small', 1519, 191.5, 0.66]], drift: [[-12, 150], [-10, 170], [-170, 10], [-130, 70], [-25, 110]], windows: [[1381, 258, 20, 38], [1381, 344, 20, 38], [1474, 508, 13, 24], [1529, 513, 31, 34], [1611, 473, 36, 38]] },
    // Matchday's pitch. The trees, bushes, flags and clouds are lifted out, so they can move.
    pitch: { master: [1672, 941], land: [1.5311, 0, 0], port: [2.4, 862, 0], panW: 4013, clouds: { big: [300, 48, 292, 134], small: [1432, 32, 194, 104] } },
'autumn-alt': { master: [1672, 941], land: [1.5311, 0, 0], port: [2, 1238, 0], panW: 3344, clouds: { big: [1049.5, 144.5, 285.5, 103] } }
  };
  // An alternative scene has its season's weather and wildlife.
  function photoBase(season) { return String(season).replace(/-alt$/, ''); }
  var PHOTO_PIECES = { 'spring-alt': ['heads-2', 'duck'] };
  var photoState = {};   // season + orientation -> 'loading' | 'ok' | 'failed'
  function photoPortrait() { return window.innerWidth / Math.max(1, window.innerHeight) < 0.8; }
  function photoUrl(season, port) { return 'bg/' + season + (/^(pitch|autumn-alt)$/.test(season) ? '-3-' : season === 'spring-alt' ? '-4-' : season === 'summer-alt' ? '-3-' : '-') + (port ? 'portrait' : 'landscape') + '.webp'; }
  function cloudUrl(season, c) { return 'bg/' + season + '-' + (PHOTO_GEO[season].cloudArt || 'cloud') + '-' + c + '.webp'; }
  // A picture that could not load (no bg folder next to the page, or offline) falls back to the drawn scene.
  function photoSeason(season) { return !!PHOTO_GEO[season] && !window.unwindDrawnSeasons && photoState[season + photoPortrait()] !== 'failed'; }
  function photoReady(season) { var k = season + photoPortrait(); return photoState[k] === 'ok' || photoState[k] === 'failed'; }
  // Loads (and decodes) a season's picture, so it can fade in already drawn. Calls back either way.
  function photoLoad(season, done) {
    var port = photoPortrait(), k = season + port;
    if (photoState[k] === 'ok' || photoState[k] === 'failed') { if (done) done(); return; }
    var img = new Image(), fin = false, end = function (ok) { if (fin) return; fin = true; photoState[k] = ok ? 'ok' : 'failed'; if (done) done(); };
    photoState[k] = 'loading';
    // The pieces lifted out of a picture come with it, so that it never shows without them.
    var left = 1, one = function () { if (!--left) end(true); };
    (PHOTO_PIECES[season] || []).forEach(function (n) { var s = new Image(); left++; s.onload = s.onerror = one; s.src = 'bg/' + season + '-' + n + '.webp'; });
    img.onload = function () { if (img.decode) img.decode().then(one, one); else one(); };
    img.onerror = function () { end(false); };
    setTimeout(function () { end(true); }, 6000);
    img.src = photoUrl(season, port);
    Object.keys(PHOTO_GEO[season].clouds).forEach(function (c) { var s = new Image(); s.src = cloudUrl(season, c); });
  }
  // Twelve frames of a Fowl Play bird's wingbeat (one beat lasts 250 ms), side by side in one picture.
  var birdStrips = {};
  function photoBirdStrip(color) {
    if (birdStrips[color]) return birdStrips[color];
    var cv = document.createElement('canvas'), keep = ctx; cv.width = 120 * 12; cv.height = 110;
    ctx = cv.getContext('2d');
    try { for (var i = 0; i < 12; i++) drawBird(52 + i * 120, 58, 60, color, 1, true, i * 250 / 12); } finally { ctx = keep; }
    return (birdStrips[color] = cv.toDataURL());
  }
  function photoPreloadAll() { SEASON_ORDER.forEach(function (s) { photoLoad(s); }); Object.keys(EVENT_ART).forEach(function (s) { eventLoad(s); }); }
  function photoScene(season) {
    // On phones a wide picture is kept whole, wider than the screen, and the view pans slowly across it.
    var G = PHOTO_GEO[season], port = photoPortrait(), W = port ? (G.panW || 1440) : 2560, H = port ? 3120 : 1440, pw = W / 1440;
    var k = port ? G.port[0] : G.land[0];
    var T = function (x, y) { return port ? [(x - (G.port[2] || 0)) * k, y * k + G.port[1]] : [x * k - G.land[1], y * k - G.land[2]]; };
    // The weather and wildlife were placed on the first scenes' masters (3320 x 1860); the same spots, scaled.
    var Tw = G.master ? function (x, y) { return T(x * G.master[0] / 3320, y * G.master[1] / 1860); } : T;
    var U = port ? 2.6 : 2.2;   // size of one "design pixel" in picture units, so details read at phone size too
    var r = E.rng32(SEASON_ORDER.indexOf(season) * 977 + (port ? 5 : 1));
    var f = function (v) { return Math.round(v * 10) / 10; };
    var out = '';
    out += '<image href="' + photoUrl(season, port) + '" x="0" y="0" width="' + W + '" height="' + H + '" preserveAspectRatio="none"/>';
    // Clouds, drifting slowly (on tall screens a few more spread over the extra sky).
    var clouds = [];
    Object.keys(G.clouds).forEach(function (c) { var b = G.clouds[c], p = T(b[0], b[1]); clouds.push([c, p[0], p[1], b[2] * k, b[3] * k]); });
    (G.more || []).forEach(function (m) { var b = G.clouds[m[0]], p = T(m[1], m[2]); clouds.push([m[0], p[0], p[1], b[2] * k * m[3], b[3] * k * m[3]]); });
    if (port) {
      // On tall screens a few more clouds spread over the extra sky, sized like the first scenes' clouds.
      var cb = G.clouds.big, cs = G.clouds.small || G.clouds.big, sm = G.clouds.small ? 'small' : 'big', zk = G.master ? 0.94737 * 446 / cb[2] : k;
      clouds.push(['big', 760 * pw, 520, cb[2] * zk * 0.9, cb[3] * zk * 0.9], [sm, 120 * pw, 980, cs[2] * zk * 0.85, cs[3] * zk * 0.85], ['big', 980 * pw, 1500, cb[2] * zk * 0.7, cb[3] * zk * 0.7]);
      if (season === 'autumn-alt') { clouds.pop(); clouds[clouds.length - 2][2] = 250; clouds[clouds.length - 1][2] = 470; }   // its tree reaches high up, and clouds do not fly in front of it
      if (pw > 1.5) clouds.push(['big', 1300 * pw, 760, cb[2] * zk * 0.8, cb[3] * zk * 0.8]);
    } else if (G.land[2] < -150) {
      // A wide picture shown whole has extra sky above it: a couple more clouds drift there.
      var lb = G.clouds.big, ls = G.clouds.small || G.clouds.big, lsm = G.clouds.small ? 'small' : 'big', lk = 0.77 * 446 / lb[2], sky = -G.land[2];
      clouds.push(['big', 1500, Math.max(40, sky * 0.18), lb[2] * lk * 0.8, lb[3] * lk * 0.8], [lsm, 300, Math.max(60, sky * 0.42), ls[2] * lk * 0.7, ls[3] * lk * 0.7]);
    }
    clouds.forEach(function (c, i) {
      var d = (G.drift || [])[i] || [-60 - i * 25, 90 + i * 20];
      out += '<image class="pdrift" style="--a:' + d[0] + ';--b:' + d[1] + ';animation-duration:' + (70 + i * 17) + 's;animation-delay:' + (-i * 23) + 's" href="' + cloudUrl(season, c[0]) + '" x="' + f(c[1]) + '" y="' + f(c[2]) + '" width="' + f(c[3]) + '" height="' + f(c[4]) + '"/>';
    });
    // Warm light in the windows, flickering like a fire inside.
    (G.windows || []).forEach(function (w, i) {
      var p = T(w[0], w[1]), ww = w[2] * k, hh = w[3] * k;
      out += '<g class="pglow" style="animation-delay:' + (-i * 1.7) + 's;animation-duration:' + (5 + i) + 's"><ellipse cx="' + f(p[0] + ww / 2) + '" cy="' + f(p[1] + hh / 2) + '" rx="' + f(ww * 0.95) + '" ry="' + f(hh * 0.9) + '" fill="url(#pGlow)"/><rect x="' + f(p[0]) + '" y="' + f(p[1]) + '" width="' + f(ww) + '" height="' + f(hh) + '" rx="' + f(ww * 0.06) + '" fill="#ffcf73" opacity=".35"/></g>';
    });
    // Smoke from the chimney: soft puffs that rise, grow and fade, drifting with the wind.
    var base = photoBase(season), ch = G.chimney ? T(G.chimney[0], G.chimney[1]) : null, puffs = ch ? 7 : 0, lean = base === 'autumn' ? 150 : base === 'winter' ? 90 : 60;
    var sk = G.master ? Math.min(0.77, k * 1.09) : k;   // smoke puffs keep the first scenes' size on screen
    for (var i = 0; i < puffs; i++) {
      var pr = (34 + r() * 10) * sk;
      out += '<circle class="psmoke" style="--dx:' + Math.round(lean * sk * 2.2 + r() * 40) + ';--dy:' + Math.round(-(300 + r() * 80) * sk * 1.4) + ';animation-duration:8.4s;animation-delay:' + (-i * 1.2).toFixed(1) + 's" cx="' + f(ch[0] + (r() - 0.5) * 10 * sk) + '" cy="' + f(ch[1] - pr * 0.4) + '" r="' + f(pr) + '" fill="url(#pSmoke)"/>';
    }
    // Whoever hides here, until they are found.
    out += huntArt(season, T, k);
    // Each season's own weather and wildlife.
    out += photoExtras(base, W, H, U, r, f, Tw, k, port, season, function (x, y) { return T(x / G.land[0], (y + G.land[2]) / G.land[0]); }, k / G.land[0]);
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="' + (port && !G.panW ? 'xMidYMax' : 'xMinYMax') + ' slice"' + (port && G.panW ? ' data-pan="1"' : '') + ' aria-hidden="true"><defs>' +
      '<radialGradient id="pGlow"><stop offset="0" stop-color="#ffd98a" stop-opacity=".55"/><stop offset=".55" stop-color="#ffc35c" stop-opacity=".18"/><stop offset="1" stop-color="#ffc35c" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="pSmoke"><stop offset="0" stop-color="#f7f7f9" stop-opacity=".95"/><stop offset=".55" stop-color="#e9eaef" stop-opacity=".7"/><stop offset="1" stop-color="#dfe1e8" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="pFire"><stop offset="0" stop-color="#fffbd0"/><stop offset=".35" stop-color="#f3ff8a" stop-opacity=".8"/><stop offset="1" stop-color="#d8ff5a" stop-opacity="0"/></radialGradient>' +
      '</defs>' + out + '</svg>';
  }
  // A sheet of falling (or rising) specks that repeats every H units, so it can loop without a seam: the same
  // pattern is drawn twice, one screen apart, and the sheet moves down by exactly one screen per cycle.
  function photoSheet(cls, n, W, H, r, draw, style) {
    var specks = [];
    for (var i = 0; i < n; i++) specks.push([-0.15 * W + r() * 1.3 * W, r() * H, r(), r()]);
    var body = '';
    [0, H].forEach(function (oy) { specks.forEach(function (s) { body += draw(s[0], s[1] + oy, s[2], s[3]); }); });
    return '<g class="' + cls + '" style="--h:' + H + ';' + style + '">' + body + '</g>';
  }
  // The heads of the big flowers in the alternative Spring, lifted out of the painting and side by side in one picture (spring-alt-heads-2.webp): [where in it, wide, tall, its place in the painting x, y, the middle of the flower x, y].
  var FLOWER_HEADS = { sheet: [2050,160], all: [[0,147,114,22.0,698.5,59.0,727.0],[151,184,160,44.5,777.5,90.0,817.0],[339,155,137,120.5,720.5,159.0,755.0],[498,143,120,188.0,771.5,224.0,801.0],[645,144,127,281.5,838.5,317.0,871.0],[793,124,101,529.5,783.0,560.0,808.0],[921,120,100,590.0,814.0,620.0,839.0],[1045,119,96,685.0,831.5,714.0,855.0],[1168,77,66,764.0,876.5,783.0,893.0],[1249,82,68,805.0,856.5,825.0,873.0],[1335,108,81,1463.0,764.5,1490.0,784.0],[1447,147,126,1512.5,793.5,1549.0,824.0],[1598,126,114,1414.0,813.0,1445.0,840.0],[1728,97,86,1468.0,860.0,1492.0,881.0],[1829,62,61,1384.0,852.0,1399.0,867.0],[1895,151,136,1582.5,718.5,1621.0,753.0]] };
  function flowerHeads(L, f) {
    var g = PHOTO_GEO['spring-alt'].land[0], S = FLOWER_HEADS.sheet;
    return FLOWER_HEADS.all.map(function (h, i) {
      var a = L(h[3] * g, h[4] * g), b = L((h[3] + h[1] / 2) * g, (h[4] + h[2] / 2) * g), c = L(h[5] * g, h[6] * g), w = b[0] - a[0], foot = c[1] + w * 1.05;
      return '<g class="psway" data-box="' + [f(c[0] - w / 2), f(a[1]), f(w), f(foot - a[1])].join(' ') + '" style="animation-duration:' + f(4.4 + (i * 7 % 5) * 0.45) + 's;animation-delay:' + f(-h[5] / 270 - (i % 3) * 0.4) + 's"><svg x="' + f(a[0]) + '" y="' + f(a[1]) + '" width="' + f(w) + '" height="' + f(b[1] - a[1]) + '" viewBox="' + h[0] + ' 0 ' + h[1] + ' ' + h[2] + '" preserveAspectRatio="none"><image href="bg/spring-alt-heads-2.webp" width="' + S[0] + '" height="' + S[1] + '"/></svg></g>';
    }).join('');
  }
  /* The river of the alternative Spring. The water itself is drawn live on a canvas (src/weather.js). Petals from the tree are carried down it, along three
     ways the water really takes: [seconds from the far bend to the bottom of the picture, where it is at even steps in time], in the landscape picture's pixels. */
  var FLOATS = [
    [30.0,[[1270,1080],[1265,1097],[1257,1114],[1252,1131],[1252,1148],[1258,1166],[1270,1185],[1289,1203],[1318,1220],[1355,1235],[1398,1249],[1444,1265],[1490,1282],[1537,1303],[1584,1329],[1630,1362],[1669,1403],[1699,1451],[1719,1511]]],
    [29.8,[[1282,1080],[1277,1097],[1273,1116],[1272,1135],[1278,1155],[1292,1175],[1314,1193],[1345,1209],[1383,1222],[1425,1235],[1468,1248],[1512,1264],[1557,1282],[1601,1305],[1645,1332],[1684,1366],[1719,1406],[1745,1454],[1758,1512]]],
    [31.0,[[1295,1080],[1291,1098],[1289,1119],[1295,1142],[1313,1163],[1342,1180],[1377,1194],[1416,1204],[1458,1215],[1499,1227],[1542,1240],[1587,1256],[1631,1275],[1676,1298],[1717,1326],[1756,1361],[1790,1404],[1814,1453],[1825,1511]]]];
  /* The way of the duck family (tools/art/alt/ducks.py): up the river along its near side, round the pool, and back along the far side, so those who come never swim
     through those who go. [seconds for all of it, [when in percent, x, y, which way they look (less than 1: in the middle of turning round)]]. */
  var DUCK_WAY = [81.3,[[0.0,1840,1572,1],[3.26,1800,1484,1],[6.52,1739,1421,1],[9.79,1673,1375,1],[13.05,1605,1341,1],[16.31,1538,1312,1],[19.57,1473,1288,1],[22.83,1410,1264,1],[26.1,1351,1241,1],[29.36,1295,1217,1],[31.04,1270,1200,1],[31.44,1268,1193,0.3],[31.47,1268,1193,-0.3],[31.87,1270,1186,-1],[32.62,1278,1177,-1],[35.88,1331,1166,-1],[39.14,1384,1168,-1],[42.41,1438,1174,-1],[45.67,1492,1182,-1],[48.93,1547,1190,-1],[52.19,1603,1201,-1],[55.45,1660,1213,-1],[58.72,1718,1227,-1],[61.98,1777,1246,-1],[65.24,1837,1269,-1],[68.5,1897,1300,-1],[71.76,1956,1342,-1],[75.03,2008,1400,-1],[78.29,2043,1478,-1],[81.55,2066,1572,-1]]];
  function riverLife(L, z, f, r, petal) {
    var css = '', i, pc = function (v) { return (v * 100).toFixed(2) + '%'; }, px = function (v) { return 'calc(var(--s,1)*' + v.toFixed(1) + 'px)'; }, B = Weather.box, b0 = L(B[0], B[1]), b1 = L(B[0] + B[2], B[1] + B[3]);
    // Where the water goes; the painting's own still water until then.
    var out = '<g class="pwater"><path d="M' + f(b0[0]) + ' ' + f(b0[1]) + 'H' + f(b1[0]) + 'V' + f(b1[1]) + 'H' + f(b0[0]) + 'Z" fill="none"/></g>';
    FLOATS.forEach(function (q, n) {
      var k = '', N = q[1].length - 1, o = L(q[1][0][0], q[1][0][1]);
      q[1].forEach(function (w, j) { var p = L(w[0], w[1]), s = 0.2 + Math.max(0, Math.min(0.9, (w[1] - 1052) / 450)); k += pc(j / N) + '{transform:translate(' + px(p[0] - o[0]) + ',' + px(p[1] - o[1]) + ') scale(' + s.toFixed(3) + ');opacity:' + Math.min(1, j / 2) + '}'; });
      css += '@keyframes rv' + n + '{' + k + '}';
      for (i = 0; i < 2; i++) { var at = (i + n * 0.37) / 2 % 1; out += '<g class="pflow" style="animation-name:rv' + n + ';animation-duration:' + q[0] + 's;animation-delay:' + f(-q[0] * at) + 's"><ellipse cx="' + f(o[0] + 2 * z) + '" cy="' + f(o[1] + 5 * z) + '" rx="' + f(19 * z) + '" ry="' + f(5 * z) + '" fill="#1f78c4" opacity=".35"/>' + petal(o[0], o[1], 0.9, (i * 0.5 + n * 0.21 + 0.06) % 1) + '</g>'; }
    });
    // The little ones do what the big one does, each a moment after the one before it.
    // Their pictures, for calm mode, come from the painting too (spring-alt-duck.webp: she, and after her the little one). [0, 0] is where the water touches them; they look to the left.
    var duck = function (small) {
      var q = small ? [339, 215, 181, 0.235] : [0, 333, 234, 0.39], w = q[1] * q[3], h = q[2] * q[3], pic = function (more) { return '<svg x="' + f(-w * 0.44) + '" y="' + f(-h * 0.9) + '" width="' + f(w) + '" height="' + f(h) + '" viewBox="' + q[0] + ' 0 ' + q[1] + ' ' + q[2] + '"' + (more || '') + '><image href="bg/spring-alt-duck.webp" width="554" height="234"/></svg>'; };
      return '<g transform="scale(-1 1)"><g transform="translate(0 ' + f(h * 0.16) + ') scale(1 -.42)" opacity=".2">' + pic() + '</g><ellipse cy="' + f(h * 0.05) + '" rx="' + f(w * 0.56) + '" ry="' + f(w * 0.095) + '" fill="none" stroke="#c9f0ff" stroke-width="' + (small ? 1.8 : 2.6) + '" opacity=".75"/><ellipse cx="' + f(w * 0.04) + '" cy="' + f(h * 0.08) + '" rx="' + f(w * 0.72) + '" ry="' + f(w * 0.14) + '" fill="none" stroke="#c9f0ff" stroke-width="' + (small ? 1.2 : 1.8) + '" stroke-dasharray="' + f(w * 0.9) + ' ' + f(w * 0.45) + '" opacity=".5"/>' + pic() + '</g>';
    }, way = DUCK_WAY[1], home = L(way[0][1], way[0][2]), dk = '';
    way.forEach(function (q, n) { var p = L(q[1], q[2]), sc = 0.77 + (q[2] - 1248) * 0.00146; dk += q[0] + '%{transform:translate(' + px(p[0] - home[0]) + ',' + px(p[1] - home[1]) + ') scale(' + (sc * q[3]).toFixed(3) + ',' + sc.toFixed(3) + ')}'; });
    css += '@keyframes rvd{' + dk + '}';
    [[0, 0, 0], [3.5, 3, 1], [6, -2, 1], [8.5, 2, 1]].reverse().forEach(function (d, n) { var X = (d[2] ? 60 : 120) * z; out += '<g class="pduck" data-box="' + [f(home[0] - X), f(home[1] + d[1] * z - X * 0.8), f(2 * X), f(X)].join(' ') + '" style="animation-duration:' + DUCK_WAY[0] + 's,' + f(2.3 + n * 0.17) + 's;animation-delay:' + f(d[0] - 24) + 's,' + f(-n * 0.7) + 's"><g transform="translate(' + f(home[0]) + ' ' + f(home[1] + d[1] * z) + ') scale(' + z.toFixed(3) + ')">' + duck(d[2]) + '</g></g>'; });
    // And where the same four are drawn in 3D (src/ducks.js), over their pictures.
    var D = Ducks.box, d0 = L(D[0], D[1]), d1 = L(D[0] + D[2], D[1] + D[3]);
    out += '<g class="pducks" data-box="' + [f(d0[0]), f(d0[1]), f(d1[0] - d0[0]), f(d1[1] - d0[1])].join(' ') + '"><path d="M' + f(d0[0]) + ' ' + f(d0[1]) + 'H' + f(d1[0]) + 'V' + f(d1[1]) + 'H' + f(d0[0]) + 'Z" fill="none"/></g>';
    return '<defs><style>' + css + '</style></defs>' + out;
  }
  // The leaves of autumn, [outline, veins, size, colours]: the alternative one has them from five different trees: maple, oak, birch, ginkgo and willow.
  var LEAVES = { autumn: [['M0-10C6-6 7 3 0 10-7 3-6-6 0-10Z', 'M0-8V9', 1.05, ['#e8642a', '#f2a23a', '#c9431f']], ['M0-10C6-6 7 3 0 10-7 3-6-6 0-10Z', 'M0-8V9', 0.95, ['#f7c548', '#d9822b', '#e8642a']]],
    'autumn-alt': [['M0-11L2-6.500L5-8L4.500-3.500L10-4L8-.5L10 1.500L4.500 4L5 6L.8 5.200L.5 12H-.5L-.8 5.200L-5 6L-4.500 4L-10 1.500L-8-.5L-10-4L-4.500-3.500L-5-8L-2-6.500Z', 'M0-8V6M0 3L6-1.500M0 3L-6-1.500M0-1L3-5M0-1L-3-5', 1.15, ['#d8401c', '#ef6a25', '#c8331a']], ['M0-11C3-11 4-8.500 3-7C6-8 7.500-5 5-3.500C8.500-3.500 8.500.5 5 1C8 2.500 6.500 5.500 3.500 5C3 7 1.500 8 .6 8.200L.5 12H-.5L-.6 8.200C-1.500 8-3 7-3.500 5C-6.500 5.500-8 2.500-5 1C-8.500.5-8.500-3.500-5-3.500C-7.500-5-6-8-3-7C-4-8.500-3-11 0-11Z', 'M0-8V8M0-2L4-4M0-2L-4-4M0 2.500L4 1M0 2.500L-4 1', 1.12, ['#b9692a', '#d98a35', '#a5551f']], ['M0-11C5-6 8-1 5.500 3C3.500 6 1 6 .5 6L.4 11H-.4L-.5 6C-1 6-3.500 6-5.500 3C-8-1-5-6 0-11Z', 'M0-8V6M0 1L4-2M0 1L-4-2M0-3L2.500-5.500M0-3L-2.500-5.500', .95, ['#f7c548', '#f2a23a', '#ffd76a']], ['M0 12C-.3 7-.5 4-1 2C-6 0-10-3-11-7C-8-10-4-10.500-1-8.500L0-5L1-8.500C4-10.500 8-10 11-7C10-3 6 0 1 2C.5 4 .3 7 0 12Z', 'M0 3L-7-6M0 3L-3.500-7.500M0 3L3.500-7.500M0 3L7-6', 1, ['#ffd23f', '#f5b52a', '#ffe07a']], ['M0-14C3.200-8 3.400 4 0 13C-3.400 4-3.200-8 0-14Z', 'M0-11V11', 1, ['#e8842a', '#e6b03c', '#e05a24']]] };
  function photoExtras(season, W, H, U, r, f, T, k, port, full, L, z) {
    var out = '', i;
    if (season === 'pitch') {
      var G = PHOTO_GEO.pitch, P = function (x, y) { return port ? [x * k, y * k + G.port[1]] : [x * k, y * k]; };
      // Two more clouds, where the painting had them.
      [['big', 1062, 146, 0.8, 95], ['small', 566, 236, 0.86, 120]].forEach(function (c, j) {
        var p = P(c[1], c[2]), g = G.clouds[c[0]];
        out += '<image class="pdrift" style="--a:' + (j ? 70 : -90) + ';--b:' + (j ? -80 : 60) + ';animation-duration:' + c[4] + 's;animation-delay:' + (-j * 31 - 12) + 's" href="bg/pitch-cloud-' + c[0] + '.webp" x="' + f(p[0]) + '" y="' + f(p[1]) + '" width="' + f(g[2] * k * c[3]) + '" height="' + f(g[3] * k * c[3]) + '"/>';
      });
      // Trees and bushes lean in the wind. The painting underneath hides their edges.
      [['tree-l', 0, 40, 325, 356, 6.5], ['tree-r', 1450, 138, 222, 250, 7.4], ['bush-l', 0, 795, 216, 146, 4.6], ['bush-r', 1338, 795, 334, 146, 5.2]].forEach(function (t, j) {
        var p = P(t[1], t[2]);
        out += '<image class="ptree' + (j > 1 ? ' b' : '') + '" style="animation-duration:' + t[5] + 's;animation-delay:' + (-j * 1.7) + 's" href="bg/pitch-' + t[0] + '.webp" x="' + f(p[0]) + '" y="' + f(p[1]) + '" width="' + f(t[3] * k) + '" height="' + f(t[4] * k) + '"/>';
      });
      // Corner flags: a plain square of cloth on a white pole. A wave runs along it from the pole to the free edge.
      [[169.5, -1, 1.9], [1505.5, 1, 2.2]].forEach(function (q, j) {
        var p = P(q[0], 424), len = 44, tall = 30, steps = 12, N2 = 10;
        var edge = function (ph, n, down) {
          var u = n / N2, turn = u * 5 - ph * Math.PI * 2, w = Math.sin(turn) * 3.6 * Math.pow(u, 0.7), pull = Math.cos(turn) * 1.2 * u;
          return f(p[0] + q[1] * (len * u + pull) * k) + ' ' + f(p[1] + (down * tall + w + u * 2.5) * k);
        };
        var cloth = function (ph, d0, d1) {
          var up = [], dn = [];
          for (var n = 0; n <= N2; n++) { up.push(edge(ph, n, d0)); dn.unshift(edge(ph, n, d1)); }
          return 'M' + up.concat(dn).join('L') + 'Z';
        };
        var wave = function (d0, d1) {
          var all = []; for (var m = 0; m <= steps; m++) all.push(cloth(m / steps, d0, d1));
          return 'd="' + all[0] + '">' + (reduced ? '' : '<animate attributeName="d" dur="' + q[2] + 's" repeatCount="indefinite" values="' + all.join(';') + '"/>') + '</path>';
        };
        out += '<g class="pflag"><path fill="#ef4438" stroke="#c9342b" stroke-width="' + f(1.4 * k) + '" stroke-linejoin="round" ' + wave(0, 1) + '<path fill="#d9372d" ' + wave(0.72, 0.97) +
          '<path class="ppole" d="M' + f(p[0]) + ' ' + f(p[1] - 4 * k) + 'v' + f(110 * k) + '" stroke="#f7f7f2" stroke-width="' + f(5.5 * k) + '" stroke-linecap="round"/></g>';
      });
      // Now and then the ball is passed across the pitch: once to the right, later back to the left.
      // The panels turn with the roll; the light and shade on the ball stay where they are.
      var br = 19 * k, five = function (cx, cy, r5, rot) { var o = ''; for (var v = 0; v < 5; v++) { var an = rot + v * Math.PI * 2 / 5; o += (v ? 'L' : 'M') + f(cx + Math.cos(an) * r5) + ' ' + f(cy + Math.sin(an) * r5); } return o + 'Z'; };
      var seams = '', patches = five(0, 0, br * 0.36, -Math.PI / 2);
      for (i = 0; i < 5; i++) {
        var an2 = -Math.PI / 2 + i * Math.PI * 2 / 5, ca = Math.cos(an2), sa = Math.sin(an2), l1 = an2 - 0.36, l2 = an2 + 0.36;
        patches += five(ca * br * 0.99, sa * br * 0.99, br * 0.33, an2 + Math.PI);
        seams += 'M' + f(ca * br * 0.36) + ' ' + f(sa * br * 0.36) + 'L' + f(ca * br * 0.68) + ' ' + f(sa * br * 0.68);
        // Between two outer patches the seams meet in a small Y.
        var mid = an2 + Math.PI / 5;
        seams += 'M' + f(Math.cos(l2) * br * 0.86) + ' ' + f(Math.sin(l2) * br * 0.86) + 'L' + f(Math.cos(mid) * br * 0.8) + ' ' + f(Math.sin(mid) * br * 0.8) + 'L' + f(Math.cos(an2 + Math.PI * 2 / 5 - 0.36) * br * 0.86) + ' ' + f(Math.sin(an2 + Math.PI * 2 / 5 - 0.36) * br * 0.86) + 'M' + f(Math.cos(mid) * br * 0.8) + ' ' + f(Math.sin(mid) * br * 0.8) + 'L' + f(Math.cos(mid) * br) + ' ' + f(Math.sin(mid) * br);
      }
      if (!reduced) [[1, 725, 0], [-1, 605, 13]].forEach(function (q, j) {
        var y = P(0, q[1])[1], x0 = q[0] > 0 ? -110 * k : W + 110 * k, z = q[1] > 650 ? 1 : 0.72, far2 = W + 220 * k, dd = port ? 32 : 26;
        out += '<defs><clipPath id="pBall' + j + '"><circle r="' + f(br) + '"/></clipPath><radialGradient id="pBallS' + j + '" cx=".36" cy=".28" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".32" stop-color="#fff" stop-opacity="0"/><stop offset=".68" stop-color="#1c2a4a" stop-opacity="0"/><stop offset="1" stop-color="#1c2a4a" stop-opacity=".5"/></radialGradient></defs>' +
          '<g class="ppass" style="--fx:' + f(q[0] * far2) + ';--d:' + dd + 's;--dl:' + (q[2] + 3) + 's;--turn:' + Math.round(q[0] * far2 / (br * z) * 57.3 * 0.55) + 'deg;--h:' + f(-105 * k) + 'px"><g transform="translate(' + f(x0) + ' ' + f(y) + ') scale(' + z + ')">' +
          '<ellipse class="pshade" cy="' + f(br * 1.02) + '" rx="' + f(br * 1.02) + '" ry="' + f(br * 0.24) + '" fill="#1f5a1a"/>' +
          '<g class="phop"><g clip-path="url(#pBall' + j + ')"><circle r="' + f(br) + '" fill="#fdfdf8"/><g class="pspin"><path d="' + seams + '" fill="none" stroke="#6d7180" stroke-width="' + f(br * 0.07) + '" stroke-linecap="round"/><path d="' + patches + '" fill="#23252f"/></g><circle r="' + f(br) + '" fill="url(#pBallS' + j + ')"/></g><circle r="' + f(br) + '" fill="none" stroke="#23252f" stroke-width="' + f(br * 0.08) + '"/></g></g></g>';
      });
      // Birds far off, and pollen in the warm air.
      [[0.3, 2, 44, 0, 1, -8]].forEach(function (fl) {
        var bs = 0.42 * U, birds = '';
        [[0, 0, 1], [-120, -50, 0.85]].forEach(function (sp, q) {
          birds += '<g transform="translate(' + sp[0] + ' ' + sp[1] + ') scale(' + sp[2] + ')"><svg x="-60" y="-55" width="120" height="110" viewBox="0 0 120 110" overflow="hidden"><image class="pstrip" style="animation-delay:' + (-q * 0.08) + 's" href="' + photoBirdStrip(E.BIRD_COLORS[q * 3]) + '" width="1440" height="110"/></svg></g>';
        });
        out += '<g class="pbird" style="--fx:' + Math.round(W * 1.35) + ';animation-duration:' + fl[2] + 's;animation-delay:' + fl[5] + 's"><g transform="translate(' + f(-W * 0.15) + ' ' + f(P(0, 250)[1]) + ') scale(' + f(bs) + ')">' + birds + '</g></g>';
      });
      out += photoSheet('prise', 22, W, H, r, function (x, y, a) { return '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f((1.4 + a * 1.4) * U) + '" fill="#fffbe0" opacity="' + f(0.35 + a * 0.4) + '"/>'; }, 'animation-duration:36s');
      return out;
    }
    if (season === 'winter') {
      // The snow falls on a canvas of its own (src/weather.js, started by snowfall in game.js).
    } else if (season === 'spring') {
      // Petals drifting down from the blossom, butterflies over the flowers and a bee by the pink bush.
      var petal = function (x, y, a, b) { var s = (5 + a * 4) * U; return '<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="' + f(s) + '" ry="' + f(s * 0.55) + '" transform="rotate(' + Math.round(b * 180) + ' ' + f(x) + ' ' + f(y) + ')" fill="' + (b > 0.5 ? '#f7a8c4' : '#fbc8da') + '" opacity=".9"/>'; };
      if (full === 'spring-alt') {
        // This one has a river: the light runs along it, ducks live on it, and the pink tree gives it its petals.
        out += riverLife(L, z, f, r, petal);
        for (i = 0; i < 9; i++) { var tr2 = L((20 + r() * 350), (400 + r() * 260)); out += '<g class="pflutter" style="--fx:' + Math.round((560 + r() * 900) * z) + ';--fy:' + Math.round((420 + r() * 260) * z) + ';--r:' + Math.round(260 + r() * 380) + ';animation-duration:' + (11 + r() * 6).toFixed(1) + 's;animation-delay:' + (-r() * 17).toFixed(1) + 's">' + petal(tr2[0], tr2[1], r(), r()) + '</g>'; }
        return out + flowerHeads(L, f);
      }
      out += photoSheet('pfall', 26, W, H, r, petal, '--g:260;animation-duration:26s');
      var spots = port ? [[0.25, 0.86], [0.7, 0.9], [0.45, 0.8]] : [[0.12, 0.88], [0.86, 0.85], [0.5, 0.82]];
      for (i = 0; i < 6; i++) {
        var sp = spots[i % 3], x0 = W * sp[0] + (r() - 0.5) * 200, y0 = H * sp[1] - 300 - r() * 200;
        out += '<g class="pflutter" style="--fx:' + Math.round(240 + r() * 300) + ';--fy:' + Math.round(380 + r() * 260) + ';--r:' + Math.round(200 + r() * 300) + ';animation-duration:' + (10 + r() * 5).toFixed(1) + 's;animation-delay:' + (-r() * 14).toFixed(1) + 's">' + petal(x0, y0, r(), r()) + '</g>';
      }
      [['#ffd23f', '#f59f1a'], ['#9fd3ff', '#5a8fe0'], ['#f6b3e0', '#c65fb0']].forEach(function (c, j) {
        var sp2 = spots[j], bx = W * sp2[0], by = H * sp2[1] - 60 * U, s = 1.5 * U;
        out += '<g class="pbutter" style="--k:' + f(U) + ';animation-duration:' + (16 + j * 4) + 's;animation-delay:' + (-j * 5) + 's"><g transform="translate(' + f(bx) + ' ' + f(by) + ') scale(' + f(s) + ')">' +
          '<g class="pwingl"><path d="M0 0C-4-12-18-14-17-4-16 3-8 4 0 2ZM0 2C-6 4-12 10-8 13-4 15 0 8 0 4Z" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width="1"/></g>' +
          '<g class="pwingr"><path d="M0 0C4-12 18-14 17-4 16 3 8 4 0 2ZM0 2C6 4 12 10 8 13 4 15 0 8 0 4Z" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width="1"/></g>' +
          '<ellipse rx="1.6" ry="6" cy="3" fill="#3b2a24"/><path d="M-1-3-4-9M1-3 4-9" stroke="#3b2a24" stroke-width=".8" fill="none"/></g></g>';
      });
      // The same bee as the one that flies over the board in spring levels.
      var bee = T(port ? 360 : 330, 1240);
      out += '<g class="pbee" style="--k:' + f(U) + '"><g transform="translate(' + f(bee[0]) + ' ' + f(bee[1]) + ') scale(' + f(1.5 * U) + ')">' +
        '<g transform="translate(-3 -7) rotate(-23)"><g class="pbwl"><ellipse cy="-4" rx="3.6" ry="5.6" fill="#fff" fill-opacity=".85"/></g></g>' +
        '<g transform="translate(2 -7) rotate(17)"><g class="pbwr"><ellipse cy="-4" rx="3.6" ry="5.6" fill="#fff" fill-opacity=".85"/></g></g>' +
        '<path d="M-5 7-6.5 11M0 8V12M5 7 6.5 11" stroke="#222" stroke-width="1.2" stroke-linecap="round" fill="none"/>' +
        '<ellipse rx="11" ry="8" fill="#f7c948"/><path d="M-6.5-6.5h3V6.5h-3ZM-.5-7.9h3V7.9h-3Z" fill="#6b4a2b"/>' +
        '<circle cx="5.8" cy="-2" r="1.4" fill="#000"/><circle cx="9" cy="-2" r="1.4" fill="#000"/></g></g>';
    } else if (season === 'summer') {
      // Birds crossing the sky, pollen floating up in the warm air, and fireflies glowing in the bushes.
      // A few of the Fowl Play birds, flapping just as they do on the board. Their wingbeat is drawn once into a
      // strip of frames with the same drawing code, then stepped through like a flipbook.
      // [height, birds, seconds to cross, first colour, direction (1: left to right, -1: right to left), start offset]
      [[0.2, 3, 34, 0, 1, 0], [0.31, 2, 47, 3, -1, -19], [0.26, 2, 41, 1, -1, -6], [0.37, 3, 55, 2, 1, -31]].forEach(function (fl, j) {
        var by2 = H * (port ? fl[0] + 0.04 : fl[0]), bs = 0.55 * U, birds = '';
        var spots2 = [[0, 0, 1], [-120, -60, 0.85], [-140, 60, 0.9]];
        for (var q = 0; q < fl[1]; q++) {
          var strip = photoBirdStrip(E.BIRD_COLORS ? E.BIRD_COLORS[(fl[3] + q) % 5] : ['#3d8bf2', '#f2b035', '#4fb06d', '#e8669a', '#9b6bd8'][(fl[3] + q) % 5]);
          birds += '<g transform="translate(' + spots2[q][0] + ' ' + spots2[q][1] + ') scale(' + spots2[q][2] + ')"><svg x="-60" y="-55" width="120" height="110" viewBox="0 0 120 110" overflow="hidden">' +
            '<image class="pstrip" style="animation-delay:' + (-q * 0.08 - j * 0.11).toFixed(2) + 's" href="' + strip + '" width="' + (120 * 12) + '" height="110"/></svg></g>';
        }
        var flock = '<g class="pbird" style="--fx:' + Math.round(W * 1.35) + ';animation-duration:' + fl[2] + 's;animation-delay:' + fl[5] + 's"><g transform="translate(' + f(-W * 0.15) + ' ' + f(by2) + ') scale(' + f(bs) + ')">' + birds + '</g></g>';
        // A flock flying the other way is the same flock mirrored: it sets off from the right and faces left.
        out += fl[4] < 0 ? '<g transform="translate(' + f(W) + ' 0) scale(-1 1)">' + flock + '</g>' : flock;
      });
      out += photoSheet('prise', 34, W, H, r, function (x, y, a) { return '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f((1.6 + a * 1.6) * U) + '" fill="#fff6c8" opacity="' + f(0.45 + a * 0.4) + '"/>'; }, '--g:120;animation-duration:38s');
      var bushes = port ? [[120, 1450], [520, 1560], [1120, 1500]] : [[150, 1450], [520, 1560], [3050, 1450], [2700, 1600]];
      for (i = 0; i < 10; i++) {
        var bb = bushes[i % bushes.length], fp = T(bb[0] + (r() - 0.5) * 300, bb[1] + (r() - 0.5) * 160);
        out += '<circle class="pfire" style="--fx:' + Math.round((r() - 0.5) * 60) + ';--fy:' + Math.round(-20 - r() * 40) + ';animation-duration:' + (2.6 + r() * 2).toFixed(1) + 's;animation-delay:' + (-r() * 4).toFixed(1) + 's" cx="' + f(fp[0]) + '" cy="' + f(fp[1]) + '" r="' + f(7 * U) + '" fill="url(#pFire)"/>';
      }
    } else if (season === 'autumn') {
      // The leaves fall on a canvas of their own (src/weather.js, started by leafFall in game.js).
    }
    return out;
  }
