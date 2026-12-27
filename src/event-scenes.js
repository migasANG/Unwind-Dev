  // ---- The challenges' own backgrounds: Fowl Play's farm, Counter-Snipe's canyon and Golden ticket's night fair ----
  // Drawn, not painted, so they need no pictures. Each is 1600 x 900. On tall screens the sky goes on 340 further up and
  // the view pans across the scene, as with Matchday's pitch.
  var EVENT_SCENES = { farm: 1, canyon: 1, fair: 1 };
  function eventScene(name) {
    var port = photoPortrait(), top = port ? -340 : 0, H = 900 - top, r = E.rng32({ farm: 41, canyon: 87, fair: 129 }[name]);
    var f = function (v) { return Math.round(v * 10) / 10; }, R = function (a, b) { return a + r() * (b - a); };
    var at = function (x, y, k, inner, turn) { return '<g transform="translate(' + f(x) + ' ' + f(y) + ')' + (turn ? ' rotate(' + f(turn) + ')' : '') + ' scale(' + k + ')">' + inner + '</g>'; };
    var P = function (d, fill, more) { return '<path d="' + d + '" fill="' + fill + '"' + (more ? ' ' + more : '') + '/>'; };
    var line = function (d, col, w, more) { return P(d, 'none', 'stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (more ? ' ' + more : '')); };
    var C = function (x, y, q, fill, more) { return '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(q) + '" fill="' + fill + '"' + (more ? ' ' + more : '') + '/>'; };
    var box = function (x, y, w, h, fill, rx, more) { return '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" fill="' + fill + '"' + (rx ? ' rx="' + rx + '"' : '') + (more ? ' ' + more : '') + '/>'; };
    var glow = function (id, col, o) { return '<radialGradient id="' + id + '"><stop offset="0" stop-color="' + col + '" stop-opacity="' + o + '"/><stop offset="1" stop-color="' + col + '" stop-opacity="0"/></radialGradient>'; };
    var skyBox = function (id) { return box(0, top, 1600, H, 'url(#' + id + ')'); };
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
          if (i < 2 || b[2] < 60) { o += C(b[0] + t[0] * b[2], b[1] + t[1] * b[2], b[2] * t[2], tones[i]); return; }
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

    if (name === 'farm') {
      defs = gradient('fmS', [[0, port ? '#2f9df0' : '#4fb2f6'], [0.45, '#8fd2fb'], [0.72, '#fdf0cc'], [1, '#fdf0cc']]) + gradient('fmG', [[0, '#b9dd55'], [1, '#6db33c']]) + gradient('fmH', [[0, '#8fce7c'], [1, '#b5dd74']]) +
        gradient('fmW', [[0, '#d98c4a'], [1, '#b1652d']]) + gradient('fmB', [[0, '#e0533f'], [1, '#b9352c']]) + gradient('fmY', [[0, '#ffd970'], [1, '#e2a53a']]) + glow('fmL', '#fff6cf', 0.95);
      o += skyBox('fmS') + C(1010, 330, 330, 'url(#fmL)') + C(1010, 330, 46, '#fffbe6');
      o += puff(250, 120, 1.25, '#fff', '#dcedf8', 0) + puff(700, 70, 0.8, '#fff', '#dcedf8', 1) + puff(1270, 150, 1.1, '#fff', '#dcedf8', 2);
      if (port) o += puff(420, -190, 1.4, '#fff', '#cfe6f8', 3) + puff(1180, -110, 1.15, '#fff', '#cfe6f8', 4) + puff(820, -270, 0.8, '#fff', '#cfe6f8', 5);
      // Hills with rows of crops.
      o += P('M0 470Q180 370 400 430T860 410T1240 380T1600 420V640H0Z', '#8cc7b0') + P('M0 520Q260 420 560 490T1080 450T1600 500V680H0Z', 'url(#fmH)');
      var rows = ''; for (i = 0; i < 9; i++) rows += 'M' + (650 + i * 34) + ' ' + (482 - i * 3) + 'Q' + (650 + i * 46) + ' 530 ' + (620 + i * 66) + ' 600';
      o += line(rows, '#7fbf55', 7, 'opacity=".6"');
      for (i = 0; i < 16; i++) o += leaves([[540 + i * 38 + R(-9, 9), 588 - Math.sin(i / 5) * 9, R(17, 27)]], ['#4d9c57', '#64b35d', '#86c866']);
      // The windmill.
      o += P('M742 470L754 338H806L818 470Z', '#f3e4c8') + P('M742 470L754 338H774L768 470Z', '#d9c4a0') + P('M746 340Q780 290 814 340Z', '#a5492f') + box(771, 432, 19, 38, '#8a5a34', 8) + box(773, 374, 15, 19, '#6c8ea8', 7);
      var sail = '';
      for (i = 0; i < 4; i++) sail += '<g transform="rotate(' + (i * 90 + 20) + ' 780 330)">' + box(777, 206, 6, 124, '#7a4c2a', 2) + P('M784 214H812V312H784Z', '#fffaf0', 'opacity=".95"') + line('M784 238H812M784 263H812M784 288H812M798 214V312', '#c9a878', 2.5) + '</g>';
      o += '<g class="xspin" style="animation-duration:22s">' + C(780, 330, 130, '#000', 'opacity="0"') + sail + C(780, 330, 9, '#5d3820') + '</g>';
      // The yard.
      o += P('M0 640Q300 590 700 612T1600 600V900H0Z', 'url(#fmG)') + P('M520 900Q720 720 1240 640L1330 640Q1060 740 1080 900Z', '#e8cf92', 'opacity=".85"');
      for (i = 0; i < 6; i++) o += P('M' + (i * 290 - 60) + ' ' + (690 + (i % 3) * 52) + 'q120-26 260 0q-130 18-260 0Z', '#fff', 'opacity=".09"');
      for (i = 0; i < 26; i++) { var gx = R(0, 1600), gy = R(700, 890); o += tuft(gx, gy, R(0.45, 0.85), i % 2 ? '#5fa534' : '#83c247'); }
      // The barn, with a weathercock on its roof.
      o += '<ellipse cx="1400" cy="672" rx="220" ry="20" fill="#4d8a2d" opacity=".45"/>' + P('M1235 670V474L1290 388L1400 330L1510 388L1565 474V670Z', 'url(#fmB)') + P('M1510 388L1565 474V670H1530V480Z', '#8f2620', 'opacity=".55"');
      var planks = ''; for (i = 0; i < 10; i++) planks += 'M' + (1262 + i * 31) + ' ' + (i < 1 || i > 8 ? 474 : 402) + 'V670'; o += line(planks, '#9c2a24', 2.5, 'opacity=".6"');
      o += line('M1218 482L1282 380L1400 318L1518 380L1582 482', '#6e3b2c', 20) + line('M1218 476L1282 374L1400 312L1518 374L1582 476', '#935240', 7);
      o += box(1332, 530, 136, 140, '#7d201b') + box(1332, 530, 136, 140, 'none', 0, 'stroke="#fff3df" stroke-width="10"') + line('M1400 532V668M1336 534L1396 666M1396 534L1336 666M1404 534L1464 666M1464 534L1404 666', '#fff3df', 7) + P('M1366 474V442A34 34 0 0 1 1434 442V474Z', '#5a1a17', 'stroke="#fff3df" stroke-width="9"') + P('M1371 470Q1384 446 1400 454Q1418 442 1430 470Z', 'url(#fmY)');
      o += line('M1400 312V262M1376 280H1424', '#4a3a34', 5) + '<g class="sway" style="animation-duration:3.8s">' + P('M1366 254Q1374 226 1392 238Q1408 246 1416 222Q1412 208 1424 204Q1438 204 1436 216L1446 221L1435 225Q1434 258 1402 261Q1378 262 1366 254Z', '#4a3a34') + P('M1420 206Q1420 194 1427 200Q1432 192 1435 205Z', '#d9472f') + '</g>';
      // The silo and the fence.
      o += box(1170, 440, 66, 226, '#cfd9de', 6) + box(1170, 440, 24, 226, '#a9b8c1', 6) + P('M1166 444Q1203 388 1240 444Z', '#8194a0') + line('M1172 492H1234M1172 544H1234M1172 596H1234', '#94a5af', 4);
      var fence = ''; for (i = 0; i < 9; i++) fence += box(430 + i * 86, 606 - i * 1.4, 15, 72, 'url(#fmW)', 5) + box(430 + i * 86, 606 - i * 1.4, 5, 72, '#e9a765', 3);
      o += line('M400 628L1170 614M400 654L1170 640', '#a35d2b', 11) + line('M400 625L1170 611M400 651L1170 637', '#dc9553', 4) + fence;
      // The old oak on the left: a nest with eggs, and birds that wait for their turn.
      o += '<ellipse cx="190" cy="712" rx="180" ry="20" fill="#4d8a2d" opacity=".5"/><g class="ptree" style="animation-duration:7.5s">' + P('M128 714Q160 690 158 590Q150 500 96 440L116 422Q166 470 182 500Q190 440 176 380H216Q214 440 226 478Q270 450 330 440L338 460Q262 490 242 540Q236 660 276 714Q200 696 128 714Z', '#8a5a34') + P('M128 714Q160 690 158 590Q150 500 96 440L104 432Q172 500 178 590Q180 690 170 706Z', '#6b4326') +
        leaves([[60, 390, 84], [150, 330, 96], [36, 280, 84], [250, 372, 78], [120, 210, 100], [250, 262, 92], [330, 330, 66], [218, 170, 78], [40, 180, 70, 1], [330, 240, 60]], ['#3f8f3c', '#5cae3f', '#8ccb4c']) + '</g>';
      o += P('M288 436Q340 424 396 436Q388 472 342 474Q298 472 288 436Z', '#9a6a35') + line('M290 440Q340 456 394 440M298 454Q344 470 386 452M306 464Q340 474 376 462', '#d29a54', 4) + '<ellipse cx="322" cy="430" rx="12" ry="15" fill="#e8f4ff"/><ellipse cx="362" cy="430" rx="12" ry="15" fill="#ffe9c9"/>' + P('M288 438Q340 452 396 438Q392 448 342 452Q296 450 288 438Z', '#7d5128');
      o += '<g class="sway" style="animation-duration:2.9s">' + bird(343, 428, 0.62, '#e8743b') + '</g>';
      // The big slingshot.
      o += '<ellipse cx="452" cy="806" rx="86" ry="13" fill="#3f7a26" opacity=".5"/>' + line('M452 800V694', '#7d4a22', 30) + line('M452 700Q446 660 410 640L402 586M452 700Q458 660 494 640L502 586', '#7d4a22', 25) + line('M446 796V694Q440 660 405 638L397 590M458 682Q470 656 489 638L497 590', '#c07c40', 8) + line('M397 612Q440 668 452 664Q470 664 506 612', '#5a2320', 9) + P('M430 650Q452 686 476 650Q474 678 452 680Q432 678 430 650Z', '#7c3430') + line('M392 606L414 612M490 612L512 606', '#f0dfb8', 9);
      // The wall of planks and crates they are aimed at.
      var crate = function (x, y, s) { return box(x, y, s, s, 'url(#fmW)', 4) + box(x + 5, y + 5, s - 10, s - 10, 'none', 2, 'stroke="#8d4d1f" stroke-width="7"') + line('M' + (x + 12) + ' ' + (y + 12) + 'L' + (x + s - 12) + ' ' + (y + s - 12), '#8d4d1f', 8) + line('M' + (x + 4) + ' ' + (y + 3) + 'H' + (x + s - 4), '#f4bb7c', 4); };
      o += '<ellipse cx="1190" cy="800" rx="170" ry="16" fill="#3f7a26" opacity=".5"/>' + crate(1050, 716, 82) + crate(1240, 716, 82) + box(1036, 698, 302, 18, '#c57b3d', 5) + box(1036, 698, 302, 6, '#f0b274', 3) + box(1072, 604, 20, 94, 'url(#fmW)', 4) + box(1282, 604, 20, 94, 'url(#fmW)', 4) + crate(1148, 620, 78) + box(1054, 588, 266, 17, '#c57b3d', 5) + box(1054, 588, 266, 6, '#f0b274', 3) + crate(1160, 532, 56);
      o += '<g class="sway b" style="animation-duration:3.4s">' + bird(1187, 531, 0.56, '#4b8fe0', true) + '</g>';
      // Hay, hens pecking at the corn, eggs in a basket.
      o += '<ellipse cx="1470" cy="792" rx="96" ry="13" fill="#3f7a26" opacity=".45"/>' + box(1386, 710, 168, 82, 'url(#fmY)', 14) + line('M1428 712V790M1512 712V790', '#b9772a', 6) + line('M1398 732h20M1444 726h40M1450 752h34M1528 740h16M1400 768h18M1462 774h30', '#fff0b0', 4);
      var hen = function (x, y, k, body, dark, d) { return '<ellipse cx="' + x + '" cy="' + (y + 2) + '" rx="' + 38 * k + '" ry="' + 6 * k + '" fill="#3f7a26" opacity=".45"/><g class="xpeck" style="animation-duration:' + d + 's">' + at(x, y, k, line('M-6-14V0M8-14V0', '#e8952e', 4) + P('M-40-52Q-46-72-30-64Q-14-46 6-50Q12-78 26-80Q44-80 40-58Q42-14 4-12Q-34-12-40-52Z', body) + P('M-26-44Q-6-26 14-38Q8-18-10-20Q-24-24-26-44Z', dark) + P('M18-78Q16-92 25-88Q30-98 34-86Q42-90 40-76Z', '#e0402f') + P('M41-70L54-65L41-61Z', '#f2a531') + P('M38-60Q46-52 39-47Q33-52 38-60Z', '#e0402f') + C(33, -69, 3, '#2b1c18')) + '</g>'; };
      o += hen(270, 800, 0.95, '#fffaf0', '#e6d6bd', 5.2) + hen(170, 838, 1.05, '#c8713a', '#9c4f24', 6.7) + hen(1390, 846, 1, '#fffaf0', '#e6d6bd', 7.3);
      o += P('M560 806H640L630 846H570Z', '#b97a3c') + line('M563 818H637M567 832H633', '#8a5524', 4) + '<ellipse cx="582" cy="804" rx="12" ry="14" fill="#fff6e4"/><ellipse cx="604" cy="800" rx="12" ry="15" fill="#f3d3ae"/><ellipse cx="622" cy="805" rx="11" ry="13" fill="#fff6e4"/>' + box(556, 804, 88, 9, '#d99a57', 4);
      for (i = 0; i < 16; i++) { var wx = R(0, 1600), wy = R(810, 890); for (j = 0; j < 5; j++) o += C(wx + Math.cos(j * 1.26) * 6, wy + Math.sin(j * 1.26) * 5, 4, i % 3 ? '#fff' : '#ffb8cf'); o += C(wx, wy, 3.6, '#ffc93d'); }
      // Birds on their way across, and feathers that come down after them.
      [['#e8743b', 32, 210, 0], ['#4b8fe0', 45, 300, 15], ['#f1c232', 57, 130, 31]].forEach(function (q) {
        o += '<g class="pbird" style="--fx:2100;animation-duration:' + q[1] + 's;animation-delay:' + (-q[3]) + 's"><g transform="translate(-240 ' + q[2] + ') scale(.62)"><svg width="120" height="110" viewBox="0 0 120 110" overflow="hidden"><image class="pstrip" href="' + photoBirdStrip(q[0]) + '" width="1440" height="110"/></svg></g></g>';
      });
      o += photoSheet('pfall', port ? 9 : 7, 1600, H, r, function (x, y, a, b) { return at(x, y + top, 0.5 + a * 0.4, P('M0-18Q9-6 4 12L0 20L-4 12Q-9-6 0-18Z', ['#fff', '#ffc9a4', '#bcdcff'][Math.floor(b * 3)]) + line('M0-10V24', '#b9a58c', 1.6), a * 360); }, '--g:70;animation-duration:46s');
    }

    if (name === 'canyon') {
      defs = gradient('cyS', [[0, port ? '#4d62b0' : '#6474bd'], [0.35, '#c08ab8'], [0.55, '#ff9f7a'], [0.72, '#ffd79b'], [1, '#ffe6b8']]) + gradient('cyA', [[0, '#d98a86'], [1, '#f2b592']]) + gradient('cyB', [[0, '#c9604a'], [1, '#e89a68']]) + gradient('cyC', [[0, '#a8432f'], [1, '#d9774a']]) + gradient('cyG', [[0, '#f0b673'], [1, '#cf7c48']]) +
        gradient('cyW', [[0, '#a5673b'], [1, '#6f3f22']]) + glow('cyL', '#fff0b8', 1);
      o += skyBox('cyS') + C(560, 440, 400, 'url(#cyL)', 'opacity=".8"') + C(560, 440, 70, '#fff6d6');
      o += puff(980, 150, 1.2, '#ffd9c4', '#e8a7a8', 0) + puff(330, 210, 0.85, '#ffe3c8', '#eeb2a4', 1) + puff(1420, 90, 0.8, '#f7c8c4', '#cf98b4', 2);
      if (port) o += puff(480, -170, 1.3, '#d9b7da', '#a990c6', 3) + puff(1150, -230, 1, '#cdb0da', '#9f8cc6', 4);
      // Mesas, near and far, with bands of rock.
      var mesa = function (x, y, w, h, fill, band, dark) {
        var l = x - w / 2, q = x + w / 2, m = P('M' + (l - 46) + ' ' + y + 'L' + (l - 14) + ' ' + (y - h * 0.42) + 'L' + l + ' ' + (y - h * 0.5) + 'L' + (l + 9) + ' ' + (y - h) + 'Q' + x + ' ' + (y - h - 9) + ' ' + (q - 11) + ' ' + (y - h + 3) + 'L' + q + ' ' + (y - h * 0.52) + 'L' + (q + 16) + ' ' + (y - h * 0.4) + 'L' + (q + 60) + ' ' + y + 'Z', fill);
        m += P('M' + (q - 11) + ' ' + (y - h + 3) + 'L' + q + ' ' + (y - h * 0.52) + 'L' + (q + 16) + ' ' + (y - h * 0.4) + 'L' + (q + 60) + ' ' + y + 'H' + (q - w * 0.14) + 'L' + (q - w * 0.24) + ' ' + (y - h * 0.5) + 'L' + (q - w * 0.2) + ' ' + (y - h - 1) + 'Z', dark, 'opacity=".5"');
        [0.16, 0.3, 0.44].forEach(function (b, n) { m += line('M' + f(l + 9 + 2 + h * 0.012 + 3) + ' ' + f(y - h * (1 - b)) + 'Q' + f(x - w * 0.2) + ' ' + f(y - h * (1 - b) + 7) + ' ' + x + ' ' + f(y - h * (1 - b)) + 'T' + f(q - 13 - h * 0.012) + ' ' + f(y - h * (1 - b) + 2), band, f(5 + h * 0.018), 'opacity=".55"'); });
        for (var n = 0; n < 4; n++) { var cx = l + w * (0.18 + n * 0.17); m += line('M' + f(cx) + ' ' + f(y - h * 0.93) + 'l' + f(R(-5, 5)) + ' ' + f(h * R(0.22, 0.4)), dark, 4, 'opacity=".35"'); }
        return m;
      };
      o += mesa(760, 560, 170, 150, 'url(#cyA)', '#f7c9ac', '#a9667a') + mesa(1010, 560, 120, 210, 'url(#cyA)', '#f7c9ac', '#a9667a') + mesa(330, 560, 250, 170, 'url(#cyA)', '#f7c9ac', '#a9667a') + P('M0 540Q400 510 800 540T1600 530V680H0Z', '#eba77c');
      o += mesa(620, 610, 90, 120, 'url(#cyB)', '#f6b98a', '#84344a') + mesa(1180, 620, 210, 250, 'url(#cyB)', '#f6b98a', '#84344a') + P('M0 600Q360 570 760 604T1600 590V760H0Z', '#e09561');
      o += mesa(1420, 690, 330, 330, 'url(#cyC)', '#f0a06d', '#5f2136') + mesa(70, 680, 210, 250, 'url(#cyC)', '#f0a06d', '#5f2136');
      o += P('M0 676Q340 628 760 668T1600 650V900H0Z', 'url(#cyG)') + P('M640 900Q700 800 610 740T720 662L758 662Q690 730 760 790T880 900Z', '#fbd59b', 'opacity=".6"');
      for (i = 0; i < 8; i++) o += line('M' + f(R(0, 1450)) + ' ' + f(R(720, 880)) + 'q70-12 150 0', '#b8633a', 4, 'opacity=".28"');
      for (i = 0; i < 22; i++) o += tuft(R(0, 1600), R(720, 890), R(0.4, 0.8), i % 2 ? '#c98d3f' : '#a87436');
      // Two lookout towers, one on each side, each with a telescope trained on the other.
      var tower = function (x, y, k, face) {
        var t = line('M-62 0L-40-250M62 0L40-250', 'url(#cyW)', 15) + line('M-66-1L-43-250M58 0L37-250', '#c98a55', 4) + line('M-57-52L50-130M57-52L-50-130M-48-140L42-222M48-140L-42-222', '#7d4a29', 8) + line('M-56-56H56M-48-134H48', '#96602f', 9);
        t += line('M-13 0V-250M13 0V-250', '#5f3a20', 5) + line('M-13-22H13M-13-52H13M-13-82H13M-13-112H13M-13-142H13M-13-172H13M-13-202H13M-13-232H13', '#5f3a20', 5);
        t += box(-78, -268, 156, 20, '#8a552f', 4) + box(-78, -268, 156, 7, '#d39a63', 3) + line('M-66-268V-374M66-268V-374', '#7d4a29', 10) + box(-60, -372, 120, 104, '#4a2a2c', 0, 'opacity=".55"');
        t += '<g transform="scale(' + face + ' 1)">' + line('M8-268L22-318L38-268M22-318V-268', '#3a2a30', 5) + '<g transform="rotate(-6 22 -324)">' + box(-22, -333, 62, 17, '#c9923c', 5) + box(38, -337, 34, 25, '#e2ad50', 5) + box(-34, -330, 14, 11, '#7f5a24', 3) + box(68, -339, 7, 29, '#8b642a', 2) + '</g></g>';
        t += box(-74, -302, 148, 9, '#b0733f', 3) + line('M-46-300V-268M-16-300V-268M46-300V-268', '#8a552f', 7);
        t += P('M-98-366L-52-420H52L98-366Z', '#a5432f') + P('M-98-366L-52-420H-8L-26-366Z', '#c9593c') + line('M-98-366H98', '#6b2a22', 7) + line('M-58-392H60', '#7f3226', 3, 'opacity=".6"');
        for (var s = 0; s < 4; s++) t += '<ellipse cx="' + (-54 + s * 36) + '" cy="-4" rx="22" ry="12" fill="' + (s % 2 ? '#d9b27a' : '#c79d64') + '" stroke="#9a7342" stroke-width="2.5"/>';
        return '<ellipse cx="' + x + '" cy="' + (y + 6) + '" rx="' + 116 * k + '" ry="' + 14 * k + '" fill="#8f4a2c" opacity=".4"/>' + at(x, y, k, t);
      };
      // The streamer on top shows the wind, and the lens catches the sun now and then.
      var top2 = function (x, y, k, face, d) {
        var g = '<g class="sway" style="animation-duration:' + d + 's">' + at(x, y - 418 * k, k, line('M0 0V-46', '#5f3a20', 5) + P('M2-46Q22-54 38-44T74-42L62-32L74-22Q54-18 38-26T2-24Z', '#ffd04f')) + '</g>';
        return g + '<g class="xglint" style="animation-delay:' + (face > 0 ? 0 : -3.5) + 's">' + at(x + face * 75 * k, y - 335 * k, k, C(0, 0, 40, 'url(#cyL)') + P('M0-44Q3-3 44 0Q3 3 0 44Q-3 3-44 0Q-3-3 0-44Z', '#fffdf0')) + '</g>';
      };
      o += tower(250, 730, 1.02, 1) + tower(1385, 700, 0.92, -1) + top2(250, 730, 1.02, 1, 3.3) + top2(1385, 700, 0.92, -1, 3.9);
      // Practice targets between them.
      var target = function (x, y, k) { return '<ellipse cx="' + x + '" cy="' + (y + 2) + '" rx="' + 50 * k + '" ry="' + 7 * k + '" fill="#8f4a2c" opacity=".4"/>' + at(x, y, k, line('M-26 0L-10-60M26 0L10-60', '#7d4a29', 8) + C(0, -84, 48, '#7d4a29') + C(0, -84, 43, '#fff6e6') + C(0, -84, 33, '#d8412f') + C(0, -84, 23, '#fff6e6') + C(0, -84, 13, '#d8412f') + C(9, -95, 3.5, '#3a2a30') + C(-17, -76, 3.5, '#3a2a30')); };
      o += target(500, 748, 0.86) + target(1130, 742, 0.8) + target(90, 824, 1.05);
      // Saguaros, rocks and dry grass.
      var cactus = function (x, y, k) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + 42 * k + '" ry="' + 7 * k + '" fill="#8f4a2c" opacity=".4"/>' + at(x, y, k, line('M0-4V-132M0-46H-36V-88M0-64H36V-112', '#3f7d5a', 27) + line('M-6-6V-132M-41-50V-88M31-70V-112', '#6fae76', 6) + line('M5-6V-128', '#2d6249', 4) + C(0, -147, 7, '#ff7fa0') + C(36, -127, 6, '#ff7fa0')); };
      o += cactus(415, 816, 0.98) + cactus(1240, 830, 1.12) + cactus(1545, 790, 0.85) + cactus(906, 700, 0.42);
      [[330, 858, 1.1], [1090, 868, 0.9], [1500, 866, 1.4], [560, 840, 0.6], [30, 880, 1.2]].forEach(function (q) { o += at(q[0], q[1], q[2], P('M-56 0Q-60-28-30-38Q-8-58 18-42Q50-40 58 0Z', '#a4553a') + P('M-48-12Q-46-28-28-34Q-8-52 8-43Q-14-34-20-20Q-32-10-48-12Z', '#c8744f')); });
      // A tumbleweed rolls by, and a hawk turns high above.
      var weed = ''; for (i = 0; i < 12; i++) { var a1 = i * 0.9, a2 = a1 + 2.1 + (i % 3) * 0.5; weed += 'M' + f(Math.cos(a1) * 30) + ' ' + f(Math.sin(a1) * 30) + 'Q' + f(Math.cos(a1 + 1) * 12) + ' ' + f(Math.sin(a1 + 1) * 12) + ' ' + f(Math.cos(a2) * 30) + ' ' + f(Math.sin(a2) * 30); }
      o += '<g class="xroll" style="--fx:1900"><g transform="translate(-120 830)"><g class="xspin" style="animation-duration:2.6s">' + C(0, 0, 32, '#000', 'opacity="0"') + C(0, 0, 30, 'none', 'stroke="#a06a34" stroke-width="3.5"') + line(weed, '#8d5a2a', 3) + '</g></g></g>';
      o += '<g class="pbird" style="--fx:2100;animation-duration:58s;animation-delay:-14s">' + at(-160, port ? -60 : 130, 1, P('M-52-6Q-26-22 0-3Q26-22 52-6Q28-10 7 7L0 16L-7 7Q-28-10-52-6Z', '#5a2b38')) + '</g>';
      o += photoSheet('prise', 22, 1600, H, r, function (x, y, a) { return C(x, y + top, 1.6 + a * 2.6, '#fff1c9', 'opacity="' + f(0.3 + a * 0.4) + '"'); }, '--g:90;animation-duration:60s');
    }

    if (name === 'fair') {
      defs = gradient('frS', [[0, port ? '#150c38' : '#21134c'], [0.4, '#4a2470'], [0.68, '#a1407e'], [0.8, '#f08a6b'], [1, '#f08a6b']]) + gradient('frG', [[0, '#6a3a72'], [1, '#2d1748']]) + gradient('frY', [[0, '#ffe58a'], [1, '#e9a52e']]) + gradient('frR', [[0, '#d63a55'], [1, '#93204a']]) + gradient('frC', [[0, '#fff0cf'], [1, '#e0b98f']]) + glow('frL', '#ffd876', 0.8) + glow('frM', '#fff3c9', 0.55);
      o += skyBox('frS');
      var kinds = ['twinkle', 'twinkle b', 'twinkle c'], sky = [[], [], []];
      for (i = 0; i < (port ? 120 : 70); i++) sky[i % 3].push(C(R(0, 1600), top + r() * (port ? 640 : 340), R(0.9, 2.6), '#fff'));
      sky.forEach(function (s, n) { o += '<g class="' + kinds[n] + '">' + s.join('') + '</g>'; });
      var my = port ? -150 : 118;
      o += C(760, my, 150, 'url(#frM)') + P('M786 ' + (my - 50) + 'A54 54 0 1 0 806 ' + (my + 30) + 'A44 44 0 0 1 786 ' + (my - 50) + 'Z', '#fff3d2');
      o += puff(480, 330, 0.8, '#b1548f', '#8a3f80', 1) + puff(1010, 390, 0.9, '#c9658c', '#9c4a82', 2);
      // The town far behind, with lit windows.
      var town = 'M0 640V560'; var x0 = 0, win = ''; while (x0 < 1600) { var bw = R(38, 78), bh = R(40, 120); town += 'V' + f(640 - bh) + (r() < 0.45 ? 'L' + f(x0 + bw / 2) + ' ' + f(610 - bh) + 'L' + f(x0 + bw) + ' ' + f(640 - bh) : 'H' + f(x0 + bw)); for (j = 0; j < 2; j++) if (r() < 0.7) win += box(x0 + bw * (0.22 + j * 0.36), 640 - bh + R(12, 30), 8, 11, '#ffd98a', 2, 'opacity=".75"'); x0 += bw; }
      o += P(town + 'V700H0Z', '#5b2a6a') + win + P('M0 640Q200 596 420 628T900 622T1600 618V720H0Z', '#3f1d57');
      // The big wheel.
      var wx2 = 1290, wy2 = 372, wr = 232, wheel = C(wx2, wy2, wr + 34, '#000', 'opacity="0"'), spokes = '', cols = ['#ff5f6d', '#ffd04f', '#5fd3c8', '#ff9d4f', '#b98bff', '#7ec2ff'];
      o += C(wx2, wy2, 380, 'url(#frL)', 'opacity=".5"') + line('M' + wx2 + ' ' + wy2 + 'L1166 706M' + wx2 + ' ' + wy2 + 'L1414 706', '#31174d', 20) + line('M' + wx2 + ' ' + wy2 + 'L1166 706M' + wx2 + ' ' + wy2 + 'L1414 706', '#8f5fae', 7);
      for (i = 0; i < 12; i++) { var an = i * Math.PI / 6; spokes += 'M' + wx2 + ' ' + wy2 + 'L' + f(wx2 + Math.cos(an) * wr) + ' ' + f(wy2 + Math.sin(an) * wr); }
      wheel += line(spokes, '#a878c4', 4) + C(wx2, wy2, wr, 'none', 'stroke="#5f3685" stroke-width="15"') + C(wx2, wy2, wr, 'none', 'stroke="#c795e0" stroke-width="4"') + C(wx2, wy2, wr * 0.62, 'none', 'stroke="#8f5fae" stroke-width="5"');
      for (i = 0; i < 48; i++) { var ab = i * Math.PI / 24; wheel += C(wx2 + Math.cos(ab) * wr, wy2 + Math.sin(ab) * wr, 4.6, i % 2 ? '#fff3c4' : '#ffd04f'); }
      for (i = 0; i < 12; i++) { var ac2 = i * Math.PI / 6, gx2 = wx2 + Math.cos(ac2) * wr, gy2 = wy2 + Math.sin(ac2) * wr; wheel += C(gx2, gy2, 25, '#2b1446') + C(gx2, gy2, 21, cols[i % 6]) + C(gx2, gy2, 12, '#fff0bf') + C(gx2, gy2, 21, 'none', 'stroke="#fff" stroke-width="2.5" opacity=".55"'); }
      o += '<g class="xspin" style="animation-duration:90s">' + wheel + '</g>' + C(wx2, wy2, 33, 'url(#frY)', 'stroke="#8f5a1c" stroke-width="5"') + P('M0-20L6-7L20-6L9 3L13 17L0 9L-13 17L-9 3L-20-6L-6-7Z', '#fff7d6', 'transform="translate(' + wx2 + ' ' + wy2 + ')"');
      // The big top.
      o += C(260, 520, 400, 'url(#frL)', 'opacity=".55"');
      var wall = '', roof = '';
      for (i = 0; i < 10; i++) wall += P('M' + (40 + i * 44) + ' 516H' + (84 + i * 44) + 'V704H' + (40 + i * 44) + 'Z', i % 2 ? 'url(#frC)' : 'url(#frR)');
      for (i = 0; i < 10; i++) { var e0 = 14 + i * 49.2, e1 = e0 + 49.2, m0 = 260 + (e0 - 260) * 0.36, m1 = 260 + (e1 - 260) * 0.36; roof += P('M260 288Q' + f(m0) + ' 430 ' + f(e0) + ' 512Q' + f((e0 + e1) / 2) + ' 556 ' + f(e1) + ' 512Q' + f(m1) + ' 430 260 288Z', i % 2 ? 'url(#frC)' : 'url(#frR)'); }
      o += wall + P('M40 516H480V552Q260 584 40 552Z', '#2d1040', 'opacity=".28"') + P('M206 704Q214 606 260 566Q306 606 314 704Z', '#2a0f3a') + P('M226 704Q230 628 260 596Q290 628 294 704Z', '#ffca62', 'opacity=".85"') + P('M206 704Q214 606 260 566Q236 640 226 704ZM314 704Q306 606 260 566Q284 640 294 704Z', '#f7d9a4') + roof + line('M260 290V236', '#e9c98f', 6) + '<g class="sway" style="animation-duration:2.6s">' + P('M262 236Q286 226 306 240T350 240Q334 252 350 264Q326 272 306 264T262 264Z', '#ffd04f') + '</g>';
      for (i = 0; i < 11; i++) o += C(14 + i * 49.2, 512, 6, '#fff3c4');
      // The ground, lit from the tents.
      o += P('M0 692Q400 672 800 684T1600 676V900H0Z', 'url(#frG)');
      [[260, 730, 240], [1290, 740, 230], [560, 800, 180], [1040, 830, 170]].forEach(function (g) { o += '<ellipse cx="' + g[0] + '" cy="' + g[1] + '" rx="' + g[2] + '" ry="' + g[2] * 0.2 + '" fill="url(#frL)" opacity=".75"/>'; });
      for (i = 0; i < 60; i++) { var sy = 706 + Math.pow(r(), 0.8) * 180, sk = 0.5 + (sy - 700) / 200; o += '<ellipse cx="' + f(R(0, 1600)) + '" cy="' + f(sy) + '" rx="' + f(20 * sk) + '" ry="' + f(5 * sk) + '" fill="#d79bd0" opacity=".12"/>'; }
      // The ticket booth, with a golden ticket for a sign.
      var ticket = function (k, star) { return '<g transform="scale(' + k + ')">' + P('M-60-28H60V-10A10 10 0 0 0 60 10V28H-60V10A10 10 0 0 0-60-10Z', 'url(#frY)', 'stroke="#a8691c" stroke-width="3"') + '<path d="M-50-20H50V20H-50Z" fill="none" stroke="#fff6cf" stroke-width="2" stroke-dasharray="5 4"/>' + (star ? P('M0-17L5-6L17-5L8 3L11 15L0 8L-11 15L-8 3L-17-5L-5-6Z', '#fffbe6', 'stroke="#b9771f" stroke-width="1.6"') : '') + '</g>'; };
      o += '<ellipse cx="520" cy="806" rx="100" ry="14" fill="#1a0b2e" opacity=".6"/>' + box(446, 640, 148, 164, 'url(#frR)', 6);
      for (i = 0; i < 4; i++) o += box(458 + i * 34, 736, 17, 66, '#ffe2ae', 0, 'opacity=".9"');
      o += box(462, 640, 116, 84, '#3a1440') + box(468, 640, 104, 80, '#ffd27a') + C(520, 662, 60, 'url(#frM)') + line('M494 720V640M546 720V640', '#a8432f', 4) + box(438, 720, 164, 14, 'url(#frY)', 5);
      for (i = 0; i < 6; i++) o += P('M' + (430 + i * 30) + ' 612H' + (460 + i * 30) + 'V642A15 15 0 0 1 ' + (430 + i * 30) + ' 642Z', i % 2 ? '#fff0cf' : '#d63a55');
      o += box(426, 598, 188, 18, 'url(#frY)', 6) + C(520, 556, 110, 'url(#frL)') + '<g class="sway" style="animation-duration:3.6s">' + at(520, 562, 1.22, ticket(1, true)) + '</g>';
      // A little carousel under the wheel.
      o += '<ellipse cx="1290" cy="806" rx="170" ry="18" fill="#1a0b2e" opacity=".6"/>' + box(1142, 768, 296, 34, 'url(#frR)', 12) + box(1142, 768, 296, 10, 'url(#frY)', 5) + box(1262, 660, 56, 110, 'url(#frC)') + box(1262, 660, 20, 110, '#fff', 0, 'opacity=".4"');
      var pony = function (x, y, c, d) { return line('M' + x + ' 648V770', '#ffe08a', 5) + '<g class="xbob" style="animation-delay:' + d + 's">' + at(x, y, 0.94, P('M-36 0Q-40-22-20-22H8Q16-46 32-48L40-38L46-26L34-20Q28-4 18 2L24 28H15L6 6H-14L-20 28H-29L-24 4Q-38 18-46 10Q-38 8-36 0Z', c) + P('M8-24Q12-46 30-50Q18-38 20-20Z', '#ffd04f') + P('M-14-23H6L4-10Q-6-6-14-11Z', '#d63a55') + C(36, -36, 2.4, '#2b1446')) + '</g>'; };
      o += pony(1190, 716, '#fff3e0', 0) + pony(1390, 716, '#bfe6ff', -1.4);
      for (i = 0; i < 8; i++) { var c0 = 1126 + i * 41, c1 = c0 + 41; o += P('M1290 566Q' + f(1290 + (c0 - 1290) * 0.55) + ' 606 ' + c0 + ' 640Q' + (c0 + 20.5) + ' 664 ' + c1 + ' 640Q' + f(1290 + (c1 - 1290) * 0.55) + ' 606 1290 566Z', i % 2 ? '#ffe9c4' : '#2f9c9a'); }
      o += C(1290, 562, 11, 'url(#frY)');
      // Strings of bulbs and pennants across the sky.
      var bulbs = [[], [], []], string = function (ax, ay, bx, by, sag, n) {
        var d = 'M' + ax + ' ' + ay + 'Q' + (ax + bx) / 2 + ' ' + ((ay + by) / 2 + sag * 2) + ' ' + bx + ' ' + by, s = line(d, '#2b1446', 3);
        for (var q = 1; q < n; q++) { var u = q / n, xx = (1 - u) * (1 - u) * ax + 2 * u * (1 - u) * (ax + bx) / 2 + u * u * bx, yy = (1 - u) * (1 - u) * ay + 2 * u * (1 - u) * ((ay + by) / 2 + sag * 2) + u * u * by, col = ['#ffd876', '#ff8f7a', '#8fe6dc'][q % 3]; s += C(xx, yy + 8, 6.5, col); bulbs[q % 3].push(C(xx, yy + 8, 17, 'url(#frL)')); }
        return s;
      };
      o += string(260, 290, 720, 430, 70, 13) + string(720, 430, 1130, 420, 66, 12) + string(-20, 400, 260, 290, 30, 8) + line('M720 430V716', '#2b1446', 11) + line('M717 432V714', '#8f5fae', 3) + line('M1130 420V716', '#2b1446', 11) + line('M1127 422V714', '#8f5fae', 3);
      bulbs.forEach(function (b, n) { o += '<g class="' + kinds[n] + '">' + b.join('') + '</g>'; });
      // Popcorn, a bunch of balloons and a few bushes at the front.
      o += '<g class="sway b" style="animation-duration:4.4s">' + line('M120 800Q110 720 84 672M120 800Q124 720 130 640M120 800Q140 730 176 676', '#e8c9e8', 2.5) + [[84, 640, '#ff5f6d'], [132, 604, '#ffd04f'], [178, 642, '#5fd3c8']].map(function (b) { return '<ellipse cx="' + b[0] + '" cy="' + b[1] + '" rx="29" ry="35" fill="' + b[2] + '"/><ellipse cx="' + (b[0] - 10) + '" cy="' + (b[1] - 13) + '" rx="7" ry="11" fill="#fff" opacity=".5"/>' + P('M' + (b[0] - 5) + ' ' + (b[1] + 40) + 'L' + b[0] + ' ' + (b[1] + 33) + 'L' + (b[0] + 5) + ' ' + (b[1] + 40) + 'Z', b[2]); }).join('') + '</g>' + box(104, 796, 32, 18, 'url(#frY)', 4);
      o += leaves([[-10, 880, 70], [70, 900, 56], [1530, 890, 72], [1610, 866, 80], [1450, 908, 50]], ['#2c1c50', '#3f2968', '#58397f']);
      // Fireworks far off, balloons that got away, and golden tickets floating down.
      [[960, port ? -40 : 150, '#ffd876', 0], [560, port ? 40 : 110, '#ff8fae', -3.2], [1080, port ? -230 : 70, '#8fe6dc', -6.1]].forEach(function (w) {
        var s = C(0, 0, 84, '#000', 'opacity="0"'); for (var q = 0; q < 14; q++) { var af = q * Math.PI / 7, lo = q % 2 ? 0.62 : 1; s += line('M' + f(Math.cos(af) * 26 * lo) + ' ' + f(Math.sin(af) * 26 * lo) + 'L' + f(Math.cos(af) * 66 * lo) + ' ' + f(Math.sin(af) * 66 * lo), w[2], 3.5) + C(Math.cos(af) * 78 * lo, Math.sin(af) * 78 * lo, 3.6, '#fff6d6'); }
        o += '<g class="xboom" style="animation-delay:' + w[3] + 's">' + at(w[0], w[1], 1, s) + '</g>';
      });
      o += photoSheet('pfall', port ? 13 : 10, 1600, H, r, function (x, y, a) { return at(x, y + top, 0.3 + a * 0.2, ticket(1, true), -50 + a * 100); }, '--g:80;animation-duration:40s');
      o += photoSheet('pfall', 34, 1600, H, r, function (x, y, a, b) { return box(x, y + top, 5 + a * 4, 3 + b * 4, ['#ffd876', '#ff8fae', '#8fe6dc', '#fff'][Math.floor(b * 4)], 0, 'opacity=".8" transform="rotate(' + f(a * 180) + ' ' + f(x) + ' ' + f(y + top) + ')"'); }, '--g:-60;animation-duration:27s');
    }
    return '<svg viewBox="0 ' + top + ' 1600 ' + H + '" preserveAspectRatio="xM' + (port ? 'in' : 'id') + 'YMax slice"' + (port ? ' data-pan="1"' : '') + ' aria-hidden="true"><defs>' + defs + '</defs>' + o + '</svg>';
  }
