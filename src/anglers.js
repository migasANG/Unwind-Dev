  /* Who is out fishing on the coast. The pictures are cut-outs of Miguel's own artwork (bg/coast-<name>-<layer>.webp, made by
     tools/skins, cut3.py, cutboat.py and cutrod.py), in four layers so that they can move: far (behind the person), rod, body and near (the side of the hull).
     Each box is [x, y, width, height] in picture pixels, measured from the upper hand, which lands on (10, -30) in the scene. */
  var ANGLER_BOX = {
    cap: {far:[-257.4,-142.6,402.0,284.0],rod:[-10.2,-135.05,224.56,145.88],body:[-117.0,-109.4,131.6,186.8],near:[-129.4,44.6,151.2,63.2],tip:[206.4,-129.0],flt:[-28.35,-3.18,56.06,73.58],wl:61.16,ch:[[-15.6,-1.27,33.13,56.06,133.78,-93.64]]},
    girl: {far:[-289.6,-159.6,415.6,278.0],rod:[-11.77,-139.36,236.41,149.86],body:[-123.2,-99.6,135.6,176.0],near:[-138.4,57.6,153.2,52.4],tip:[218.59,-133.64],flt:[-30.92,-1.14,58.7,52.41],wl:43.81,ch:[]},
    gent: {far:[-266.92,-160.96,406.92,277.69],rod:[-10.89,-143.59,231.41,161.54],body:[-109.0,-116.0,122.4,194.4],near:[-126.54,60.19,138.85,48.46],tip:[212.5,-136.54],flt:[-25.0,-3.2,50.32,93.59],wl:78.85,ch:[[-40.7,-0.96,45.19,106.09,129.81,-98.08]]},
    fox: {far:[-294.4,-166.0,420.8,279.6],rod:[-7.96,-132.18,220.42,138.24],body:[-130.6,-118.8,144.4,188.4],near:[-143.6,49.6,160.4,55.2],tip:[205.44,-127.09],flt:[-20.38,-1.27,43.96,71.67],wl:64.98,ch:[[-2.23,-2.23,41.4,39.82,102.24,-82.18]]},
    gon: {far:[-286.4,-148.6,456.4,244.0],rod:[-8.92,-141.74,225.51,148.75],body:[-108.0,-86.2,124.0,144.8],near:[-122.4,35.8,145.2,51.2],tip:[208.31,-135.69],flt:[-21.34,-3.18,44.6,63.71],wl:56.38,ch:[[-6.53,0.64,13.06,31.53,74.06,-56.38],[-11.78,0.64,22.62,43.96,115.62,-86.0],[-11.78,0.64,23.57,36.0,153.84,-106.07]]},
    tug: {far:[-307.0,-192.8,480.4,293.2],rod:[-8.29,-130.4,220.0,146.35],body:[-101.8,-119.6,116.4,174.0],near:[-185.4,9.6,203.2,91.2],tip:[203.74,-124.35],flt:[-30.23,-1.03,58.39,85.18],wl:81.75,ch:[[-17.53,-1.27,36.03,51.34,126.26,-80.35]]}
  };
  // The moving parts (tools/skins/cutparts.py): how wide the whole picture of the person and of the boat are, and where each part
  // lies in it: [x, y, width, height]. eyes: where the lids go when they shut.
  var ANGLER_PARTS = {
    cap: { body: 329, far: 1005, torso: [0, 194, 329, 273], head: [38, 0, 233, 273], lids: [153, 123, 84, 42] },
    girl: { body: 339, far: 1039, torso: [0, 73, 339, 367], head: [18, 0, 317, 216], lids: [176, 116, 87, 45], bloom: [117, 0, 304, 178] },
    gent: { body: 306, far: 1058, torso: [0, 175, 306, 311], lip: [148, 155, 116, 41], cap: [58, 0, 229, 121], head: [68, 38, 189, 185], lids: [156, 109, 90, 45], lid: [743, 422, 203, 84], hamper: [747, 471, 192, 119] },
    fox: { body: 361, far: 1052, torso: [0, 199, 361, 272], ear1: [78, -34, 158, 160], ear2: [228, -34, 146, 160], head: [82, 51, 277, 219], lids: [188, 139, 123, 45] },
    gon: { body: 310, far: 1141, torso: [0, 153, 310, 209], head: [18, 0, 231, 204] },
    tug: { body: 291, far: 1201, torso: [0, 198, 291, 237], head: [35, 0, 211, 257], lids: [131, 108, 92, 44], pup: [883, 375, 176, 151], dog: [845, 481, 178, 142], tail: [812, 559, 46, 26] }
  };
  // The angle of each pose in the strips of the fox's ears: below 0 is away from the middle of the head.
  var ANGLER_EARS = [-44, -39, -34, -29, -24, -20, -16, -12.5, -9, -6, -3, 0, 3, 6, 9, 12.5, 16, 20, 24];
  var ANGLER_EYES = { cap: [[168, 147], [221, 144]], girl: [[192, 142], [246, 138]], gent: [[173, 135], [228, 131]], fox: [[206, 163], [292, 163]], tug: [[148, 133], [205, 130]] };
  var ANGLERS = (function () {
    var out = {};
    // pic, name, boat, scale, foot of the hull (px below the hand), middle and half width of the waterline, top of the head [x, y],
    // seat [x, y] they lean on, move [seconds for one round of bite and strike, rocking in degrees, bob, lean in degrees],
    // drift: how far past the tip the float lies, glow: how brightly it shines, lamp [x, y, size], fireflies.
    var add = function (key, pic, name, boat, s, foot, mid, half, head, seat, move, drift, glow, lamps, flies) {
      var b = ANGLER_BOX[pic], n = function (v) { return +v.toFixed(2); };
      var img = function (l) { var q = b[l]; return '<image href="bg/coast-' + pic + '-' + l + '.webp" x="' + n(10 + q[0] * s) + '" y="' + n(-30 + q[1] * s) + '" width="' + n(q[2] * s) + '" height="' + n(q[3] * s) + '" preserveAspectRatio="none"/>'; };
      var P = ANGLER_PARTS[pic], part = function (l) { var q = P[l]; return '<image href="bg/coast-' + pic + '-' + l + '.webp" x="' + q[0] + '" y="' + q[1] + '" width="' + q[2] + '" height="' + q[3] + '"/>'; };
      var own = function (l) { var q = b[l], k = q[2] * s / P[l]; return 'transform="translate(' + n(10 + q[0] * s) + ' ' + n(-30 + q[1] * s) + ') scale(' + k.toFixed(5) + ')" data-y="' + n(-30 + q[1] * s) + '" data-k="' + k.toFixed(5) + '"'; };
      // The fox's ears: a strip of poses in a window (tools/skins/ears.py). The eleventh is the ear at rest.
      var strip = function (l) { var q = P[l], N = ANGLER_EARS.length; return '<svg x="' + q[0] + '" y="' + q[1] + '" width="' + q[2] + '" height="' + q[3] + '" viewBox="0 0 ' + q[2] + ' ' + q[3] + '" overflow="hidden"><g transform="translate(' + -ANGLER_EARS.indexOf(0) * q[2] + ' 0)"><g class="ap-' + l + '" data-w="' + q[2] + '"><image href="bg/coast-' + pic + '-' + l + '.webp" width="' + q[2] * N + '" height="' + q[3] + '" preserveAspectRatio="none"/></g></g></svg>'; };
      var g = function (c, art) { return '<g class="' + c + '">' + art + '</g>'; };
      var arcs = function (d, w) { return '<path d="' + ANGLER_EYES[pic].map(d).join('') + '" fill="none" stroke="#1a0d14" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; };
      var smile = function (e) { return 'M' + (e[0] - 12) + ' ' + (e[1] + 5) + 'Q' + e[0] + ' ' + (e[1] - 15) + ' ' + (e[0] + 12) + ' ' + (e[1] + 5); }, tight = function (e, i) { var d = i ? -1 : 1; return 'M' + (e[0] - 12 * d) + ' ' + (e[1] - 11) + 'L' + (e[0] + 11 * d) + ' ' + e[1] + 'L' + (e[0] - 12 * d) + ' ' + (e[1] + 11); };
      var lids = !P.lids ? '' : '<g class="apShut" opacity="0">' + part('lids') + (pic === 'fox' ? '<g class="apTight" opacity="0">' + arcs(tight, 7) + '</g><g class="apJoy" opacity="0">' + arcs(smile, 7) + '</g>' : arcs(smile, 6)) + '</g>';
      var eyes = pic !== 'gon' ? '' : '<radialGradient id="cEye"><stop offset="0" stop-color="#7fe6ff" stop-opacity=".75"/><stop offset=".45" stop-color="#3fb6ff" stop-opacity=".28"/><stop offset="1" stop-color="#3fb6ff" stop-opacity="0"/></radialGradient><g class="apEyes" opacity="0">' + [[178, 112], [216, 109]].map(function (e) { return '<g transform="translate(' + e + ')"><circle r="44" fill="url(#cEye)"/><ellipse rx="9.500" ry="15" fill="#9ff0ff"/><ellipse rx="6" ry="11" fill="#fff"/></g>'; }).join('') + '</g>';
      var person = '<g ' + own('body') + '><g class="apAll" data-pic="' + pic + '">' + part('torso') + g('apHd', part('head') + lids + eyes + (P.ear1 ? strip('ear1') + strip('ear2') : '') + (P.lip ? g('apLip', part('lip')) + g('apCap', part('cap')) : '')) + '</g></g>';
      // The open mouth of the dog, only seen while it barks.
      var mouth = '<g class="apMouth" opacity="0"><path d="M966 487C964 512 977 535 995 534C1014 533 1025 511 1020 489Z" fill="#fdf1de" stroke="#2a1420" stroke-width="4" stroke-linejoin="round"/><path d="M972 486C984 496 998 495 1004 488C1008 493 1012 493 1016 489C1019 507 1010 526 994 526C980 525 973 505 972 486Z" fill="#6a1420" stroke="#2a0b12" stroke-width="4" stroke-linejoin="round"/><path d="M981 514C986 505 1002 505 1009 512C1005 522 987 524 981 514Z" fill="#ff7683"/></g>';
      var hull = '<g class="apFar" ' + own('far') + '>' + (P.dog ? g('apTail', part('tail')) + g('apDog', part('dog') + g('apPup', part('pup') + mouth)) : '') + '<image href="bg/coast-' + pic + '-far.webp" width="' + P.far + '" height="' + n(b.far[3] / b.far[2] * P.far) + '" preserveAspectRatio="none"/>' + (P.lid ? part('hamper') + g('apLid', part('lid')) : '') + (P.bloom ? g('apBloom', part('bloom')) : '') + '</g>';
      var wy = n(-30 + foot * s), wx = n(10 + mid * s), w = n(half * s), tx = n(b.tip[0] * s), ty = n(b.tip[1] * s), fx = n(tx + drift * s), fy = n(foot * s - 1), fw = b.flt[2] * s;
      var dot = function (c, q) { return '<g class="twinkle' + c + '"><circle cx="' + n(10 + q[0] * s) + '" cy="' + n(-30 + q[1] * s) + '" r="5" fill="url(#cLamp)"/><circle cx="' + n(10 + q[0] * s) + '" cy="' + n(-30 + q[1] * s) + '" r="1.900" fill="#ffe690"/></g>'; };
      out[key] = { name: name, seat: [n(10 + seat[0] * s), n(-22 + seat[1] * s)], move: { t: move[0], rock: move[1], bob: move[2], lean: move[3] }, say: [n(10 + head[0] * s + 6), n(-30 + head[1] * s - 19)], boat: boat, tip: [tx, ty], fl: [n(10 + fx), n(wy + 2)], wl: [wx, wy],
        // Water in front of the hull, so the boat sits in the sea and not on it.
        front: '<path d="M' + n(wx - w - 9) + ' ' + n(wy - 2.4) + 'q' + n(w * .5) + ' 3.400 ' + n(w + 9) + ' 1.200t' + n(w + 9) + ' -.800A' + n(w + 12) + ' 6.500 0 0 1 ' + n(wx - w - 9) + ' ' + n(wy - 2.4) + 'Z" fill="#142463" opacity=".72"/><path d="M' + n(wx - w - 9) + ' ' + n(wy - 2.4) + 'q' + n(w * .5) + ' 3.400 ' + n(w + 9) + ' 1.200t' + n(w + 9) + ' -.800" fill="none" stroke="#86a5f2" stroke-width="1.300" stroke-linecap="round" opacity=".55"/>',
        water: '<ellipse cx="' + wx + '" cy="' + (wy - .5) + '" rx="' + n(w + 15) + '" ry="5" fill="none" stroke="#86a5f2" stroke-width="2" opacity=".5"/><ellipse cx="' + wx + '" cy="' + wy + '" rx="' + w + '" ry="4" fill="#0a1230" opacity=".7"/>' +
          '<path d="M' + n(10 + lamps[0] * s - 13) + ' ' + (wy + 5.5) + 'h26m-20 4.500h15" stroke="#ffc46a" stroke-width="1.800" stroke-linecap="round" opacity=".55"/>',
        far: '<circle class="apBack" cx="' + n(10 + lamps[0] * s) + '" cy="' + n(-30 + lamps[1] * s) + '" r="' + lamps[2] + '" fill="url(#cLamp)"/>' + hull + (flies || []).map(function (q, i) { return dot(i % 2 ? ' b' : '', q); }).join('') ,
        body: person, near: '<g class="apNear">' + img('near') + '</g>', rod: img('rod'),
        // The float hangs from its own ring at (0, 0); at rest the water cuts across it wl below that.
        wlf: n(b.wl * s), fw: n(fw), fh: n(b.flt[3] * s), glow: glow, reel: key === 'boatman' ? 28 : 0,   // the boatman reels in further, clear of the dog
        float: '<image href="bg/coast-' + pic + '-float.webp" x="' + n(b.flt[0] * s) + '" y="' + n(b.flt[1] * s) + '" width="' + n(fw) + '" height="' + n(b.flt[3] * s) + '" preserveAspectRatio="none"/>',
        // Whatever hangs from the rod: [picture, where it hangs on the rod].
        charms: b.ch.map(function (c, i) { return { at: [n(c[4] * s), n(c[5] * s)], art: '<image href="bg/coast-' + pic + '-charm' + (i || '') + '.webp" x="' + n(c[0] * s) + '" y="' + n(c[1] * s) + '" width="' + n(c[2] * s) + '" height="' + n(c[3] * s) + '" preserveAspectRatio="none"/>', len: Math.ceil(c[3] * s) + 4 }; }) };
    };
    add('captain', 'cap', 'Old captain', 'Varnished launch', .45, 114, -65, 165, [-46, -107], [-58, 62], [15, .7, 1.1, 7], 39, .5, [-147, -50, 30]);
    add('raincoat', 'girl', 'Girl in the raincoat', 'Pram dinghy', .44, 116, -70, 158, [-54, -98], [-58, 62], [13, .9, 1.4, 8], 33, .6, [-183, -34, 30], [[-287, -100], [-110, -148], [-132, -62], [-300, -4], [-154, 2]]);
    add('gentleman', 'gent', 'Gentleman angler', 'Slim canoe', .455, 115, -57, 168, [-52, -112], [-54, 64], [16, .75, 1.1, 6], 24, .45, [-145, -72, 32]);
    add('fox', 'fox', 'Little fox', 'Walnut shell', .45, 111, -66, 150, [-40, -105], [-54, 57], [14, .95, 1.4, 8], 26, .8, [-175, -45, 30], [[-284, -90], [-125, -46]]);
    add('ferryman', 'gon', 'Night ferryman', 'Moonlit gondola', .45, 93, -75, 165, [-26, -84], [-56, 43], [18, .5, .8, 4.5], 54, .8, [-157, -65, 36]);
    add('boatman', 'tug', 'Boatman and dog', 'Cabin tug', .46, 98, -72, 200, [-49, -118], [-53, 38], [18, .4, .7, 5], 48, .45, [-237, -37, 32]);
    return out;
  })();
  var ANGLER_ORDER = ['captain', 'raincoat', 'gentleman', 'fox', 'ferryman', 'boatman'];
  /* The float and the line. The float sits in the water by itself: it bobs and dips on a bite. On the strike it is pulled out,
     swings from the tip of the rod with its empty hook while they look at it, and is cast back in. The line hangs between
     the float and the rod's tip, wherever the rocking, the lean and the bend have taken it, so its movement is worked out from
     theirs (the same round, the same steps as in the stylesheet). */
  var BEND = [[0, 0], [58, 0], [60, 1.5], [61.5, 0], [64, 5], [68, 5], [70.5, -13], [73, -16], [86, -15], [88.5, -20], [90.5, 5], [93, 0], [100, 0]], LEANS = [[0, 0], [69, 0], [71, -1], [76, -.6], [86, -.6], [88.5, -1], [90.5, .25], [94, 0], [100, 0]];
  function anglerTackle(a, key) {
    // F: where the water cuts the float. K: its ring, where the line is tied.
    var n = function (v) { return +v.toFixed(2); }, F = a.fl, T = [10 + a.tip[0], -30 + a.tip[1]], K = [F[0], F[1] - a.wlf], v = [T[0] - K[0], T[1] - K[1]];
    var LEN = Math.hypot(v[0], v[1]), ANG = Math.atan2(v[1], v[0]), R = Math.ceil(LEN) + 4, css = '', H = a.fh, dip = a.wlf * .8;
    var anim = function (p) { return key ? ' style="animation-name:' + p + key + '"' : ''; };
    if (key) {
      var ease = function (x) { x = Math.max(0, Math.min(1, x)); var lo = 0, hi = 1, m = x; for (var i = 0; i < 18; i++) { m = (lo + hi) / 2; var q = 3 * (1 - m) * (1 - m) * m * 0.42 + 3 * (1 - m) * m * m * 0.58 + m * m * m; if (q < x) lo = m; else hi = m; } return 3 * (1 - m) * m * m + m * m * m; };
      var track = function (t, k) { for (var i = 1; i < k.length; i++) if (t <= k[i][0]) { var p = k[i - 1], q = k[i]; return p[1] + (q[1] - p[1]) * ease((t - p[0]) / (q[0] - p[0])); } return k[k.length - 1][1]; };
      var turn = function (p, c, d) { d *= Math.PI / 180; var x = p[0] - c[0], y = p[1] - c[1], co = Math.cos(d), si = Math.sin(d); return [c[0] + x * co - y * si, c[1] + x * si + y * co]; };
      var line = '', bob = '', m = a.move, last = 0, hang = Math.min(52, a.reel || 92 - H), sways = a.charms.map(function () { return ''; }), lag = 0, spin = 0, was = null;
      for (var g = 0; g <= 128; g++) {
        var t = g < 28 ? g * 2 : g < 112 ? 56 + (g - 28) * 0.5 : 98 + (g - 112) * 0.125;
        var half = Math.min(3, Math.floor(t / 25)), u = ease((t - half * 25) / 25); if (half % 2) u = 1 - u;
        var p = turn(T, [10, -30], track(t, BEND));
        p = turn(p, a.seat, m.lean * track(t, LEANS));
        p = turn(p, a.wl, m.rock * (2 * u - 1)); p[1] += m.bob * (1 - 2 * u);
        // In the water, and hanging from the rod: the float goes from one to the other and back.
        var wave = 0.8 * Math.sin(t / 100 * Math.PI * 8), dy = wave + track(t, [[0, 0], [58, 0], [60, 3], [61.5, 0], [64, dip], [69, dip * .85], [90, 5], [92.5, dip * .6], [94.5, -1.5], [96.5, 0], [100, 0]]);
        var sw = t < 69 ? 0 : 0.42 * Math.exp(-Math.max(0, t - 72.5) / 7) * Math.cos(0.6 * (t - 72.5)), rh = -sw * 180 / Math.PI, rw = 4 * Math.sin(t / 100 * Math.PI * 8 + 1);
        var up = track(t, [[0, 0], [69.3, 0], [73, 1], [88.8, 1], [92.3, 0], [100, 0]]), rot = rw + (rh - rw) * up;
        var kh = [p[0] + hang * Math.sin(sw), p[1] + hang * Math.cos(sw)];
        // It turns about its ring in the air, and about the waterline in the sea.
        var kw = turn([F[0], F[1] + dy - a.wlf], [F[0], F[1] + dy], rw), k = [kw[0] + (kh[0] - kw[0]) * up, kw[1] + (kh[1] - kw[1]) * up - (t > 88 ? 26 * Math.sin(Math.PI * up) : 0)];
        var w = [p[0] - k[0], p[1] - k[1]], ang = Math.atan2(w[1], w[0]) * 180 / Math.PI;
        line += n(t) + '%{transform:translate(' + n(k[0] - K[0]) + 'px,' + n(k[1] - K[1]) + 'px) rotate(' + n(ang) + 'deg) scale(' + (Math.hypot(w[0], w[1]) / LEN).toFixed(4) + ',' + n(1 - .88 * up) + ')}';
        bob += n(t) + '%{transform:translate(' + n(k[0] - K[0]) + 'px,' + n(k[1] - K[1]) + 'px) rotate(' + n(rot) + 'deg)}';
        var tilt = track(t, BEND) + m.lean * track(t, LEANS) + m.rock * (2 * u - 1);
        if (was !== null) for (var z = 0, hs = (t - last) / 8; z < 8; z++) { spin += (-0.32 * (lag + 0) - 0.16 * spin - (tilt - was) / 8 / Math.max(hs, .01) * 0.10) * hs; lag += spin * hs; }
        was = tilt; last = t;
        sways.forEach(function (_, q) { sways[q] += n(t) + '%{transform:rotate(' + n(-tilt + (t >= 98 ? lag * (100 - t) / 2 : lag) * (1 - q * .15)) + 'deg)}'; });
      }
      css = '<style>@keyframes fl-' + key + '{' + line + '}@keyframes fb-' + key + '{' + bob + '}' + sways.map(function (x, q) { return '@keyframes ch' + q + '-' + key + '{' + x + '}'; }).join('') + '</style>';
    }
    var y = F[1], bx = v[0] * .42 + v[1] * .03, by = v[1] * .52, co = Math.cos(-ANG), si = Math.sin(-ANG), rx = n(Math.max(11, a.fw * .5 + 4)), ry = n(rx * .3), W = 260, up = 240, box = Math.max(a.fw, H + 26) + 4;
    return { css: css,
      // The charms sit in the rod's own group, measured from the hand.
      charms: a.charms.map(function (c, q) { return '<g transform="translate(' + c.at[0] + ' ' + c.at[1] + ')"><g class="charm"' + anim('ch' + q + '-') + '><rect x="' + -c.len + '" y="' + -c.len + '" width="' + 2 * c.len + '" height="' + 2 * c.len + '" fill="none"/>' + c.art + '</g></g>'; }).join(''),
      art:
      '<g transform="translate(' + n(F[0]) + ' ' + n(y) + ')"><g class="floatwake"><ellipse rx="' + n(rx * 1.7) + '" ry="' + n(ry * 1.7) + '" fill="none" stroke="#86a5f2" stroke-width="1.300" opacity=".45"/><ellipse rx="' + rx + '" ry="' + ry + '" fill="#0a1230" opacity=".5"/>' + (a.glow ? '<path d="M-6 ' + n(ry + 4) + 'h12M-4 ' + n(ry + 7.500) + 'h7" stroke="#ffc46a" stroke-width="1.800" stroke-linecap="round" opacity="' + n(a.glow * .7) + '"/>' : '') + '</g></g>' +
      '<svg x="' + n(F[0] - W + 60) + '" y="' + n(y - up) + '" width="' + W + '" height="' + up + '" viewBox="0 0 ' + W + ' ' + up + '" overflow="hidden"><g transform="translate(' + (W - 60) + ' ' + n(up - a.wlf) + ')"><g class="floatbob"' + anim('fb-') + '><rect x="' + n(-box) + '" y="' + n(-box) + '" width="' + n(2 * box) + '" height="' + n(2 * box) + '" fill="none"/>' +
        (a.glow ? '<circle cy="' + n(H * .58) + '" r="' + n(Math.max(a.fw, H) * .78) + '" fill="url(#cLamp)" opacity="' + a.glow + '"/>' : '') +
        '<g transform="translate(0 ' + n(H - 2.500) + ')"><path d="M0 0V6" stroke="#e6ecff" stroke-width=".900" opacity=".9"/><path d="M0 6V11.500Q0 14.500 2.700 14.500Q5.200 14.500 5.200 11.700L3.600 12.800" stroke="#dfe6f5" stroke-width="1.300" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path class="drip" d="M0 16q-1.700 2.600 0 3.600q1.700 -1 0 -3.600Z" fill="#bcd0ff"/></g>' + a.float + '</g></g></svg>' +
      '<g transform="translate(' + n(K[0]) + ' ' + n(K[1]) + ')"><g class="fishline"' + anim('fl-') + (key ? '' : ' transform="rotate(' + n(ANG * 180 / Math.PI) + ')"') + '><rect x="' + -R + '" y="' + -R + '" width="' + 2 * R + '" height="' + 2 * R + '" fill="none"/><path d="M' + n(LEN) + ' 0Q' + n(bx * co - by * si) + ' ' + n(bx * si + by * co) + ' 0 0" stroke="#e6ecff"' + (key ? ' vector-effect="non-scaling-stroke" style="stroke-width:calc(1.3px*var(--s,1))"' : ' stroke-width="1.300"') + ' fill="none" opacity=".9"/></g></g>' +
      '<g transform="translate(' + n(F[0]) + ' ' + n(y) + ')"><g class="floatwake"><path d="M' + -rx + ' -.600Q0 ' + n(ry * 1.500) + ' ' + rx + ' -.600" stroke="#86a5f2" stroke-width="1.400" fill="none" stroke-linecap="round" opacity=".8"/><path d="M' + n(-rx * .55) + ' .600Q0 ' + n(ry * .75) + ' ' + n(rx * .55) + ' .600" stroke="#cfdcff" stroke-width="1.100" fill="none" stroke-linecap="round" opacity=".6"/></g>' + (key ? '<ellipse class="biteRing" rx="' + rx + '" ry="' + ry + '" fill="none" stroke="#dfe6ff" stroke-width="1.500"/>' : '') + '</g>' };
  }
  // A still picture of one of them, for the menu. The key keeps the gradient names apart.
  function anglerPicture(key) {
    var a = ANGLERS[key], g = 'ag-' + key;
    return '<svg viewBox="-138 -122 292 158" aria-hidden="true"><defs><radialGradient id="' + g + '"><stop offset="0" stop-color="#ffc46a" stop-opacity=".8"/><stop offset="1" stop-color="#ffc46a" stop-opacity="0"/></radialGradient><linearGradient id="' + g + 's" x2="0" y2="1"><stop offset="0" stop-color="#0c2170"/><stop offset="1" stop-color="#2344b4"/></linearGradient></defs>' +
      '<rect x="-138" y="-122" width="292" height="158" fill="url(#' + g + 's)"/><path d="M-138 -36Q-112 -56-92 -46Q-70 -64-48 -46Q-20 -58 4 -44Q34 -60 56 -44Q84 -62 108 -44Q130 -56 154 -46V-6H-138Z" fill="#133184"/><rect x="-138" y="-14" width="292" height="50" fill="#1b3c9f"/><path d="M-120 -4H-70M60 -2H120M-90 31H-20M70 29H130" stroke="#5b7ad6" stroke-width="1.400" stroke-linecap="round" opacity=".6"/>' +
      (a.water + a.far + a.rod + '<g transform="translate(10 -30)">' + anglerTackle(a).charms + '</g>' + a.body + a.near + a.front + anglerTackle(a).art).replace(/url\(#cLamp\)/g, 'url(#' + g + ')') + '</svg>';
  }
