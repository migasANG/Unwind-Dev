  /* Who is out fishing on the coast. The pictures are cut-outs of Miguel's own artwork (bg/coast-<name>-<layer>.webp, made by
     tools/skins/cut3.py), in four layers so that they can move: far (behind the person), rod, body and near (the side of the hull).
     Each box is [x, y, width, height] in picture pixels, measured from the upper hand, which lands on (10, -30) in the scene. */
  var ANGLER_BOX = {
    cap: {far:[-257.4,-142.6,402.0,284.0],rod:[7.0,-130.6,193.6,125.2],body:[-117.0,-109.4,131.6,186.8],near:[-129.4,44.6,151.2,63.2],tip:[195,-125]},
    girl: {far:[-289.6,-159.6,415.6,278.0],rod:[-7.2,-149.6,227.6,142.4],body:[-123.2,-99.6,135.6,176.0],near:[-138.4,57.6,153.2,52.4],tip:[214,-144]},
    gent: {far:[-263.4,-179.6,414.0,290.0],rod:[-5.0,-134.4,223.6,128.8],body:[-109.0,-116.0,122.4,194.4],near:[-122.6,59.6,140.4,43.2],tip:[212,-129]},
    fox: {far:[-294.4,-166.0,420.8,279.6],rod:[-4.6,-128.4,196.0,120.4],body:[-130.6,-118.8,144.4,188.4],near:[-143.6,49.6,160.4,55.2],tip:[185,-123]},
    gon: {far:[-286.4,-148.6,456.4,244.0],rod:[-3.2,-114.6,197.6,126.8],body:[-108.0,-86.2,124.0,144.8],near:[-122.4,35.8,145.2,51.2],tip:[188,-111]},
    tug: {far:[-307.0,-192.8,480.4,293.2],rod:[6.2,-127.6,206.4,124.0],body:[-101.8,-119.6,116.4,174.0],near:[-185.4,9.6,203.2,91.2],tip:[207,-123]}
  };
  var ANGLERS = (function () {
    var out = {};
    // pic, name, boat, scale, foot of the hull (px below the hand), middle and half width of the waterline, top of the head [x, y],
    // seat [x, y] they lean on, move [seconds for one round of bite and strike, rocking in degrees, bob, lean in degrees], lamp [x, y, size], fireflies.
    var add = function (key, pic, name, boat, s, foot, mid, half, head, seat, move, lamps, flies) {
      var b = ANGLER_BOX[pic], n = function (v) { return +v.toFixed(2); };
      var img = function (l) { var q = b[l]; return '<image href="bg/coast-' + pic + '-' + l + '.webp" x="' + n(10 + q[0] * s) + '" y="' + n(-30 + q[1] * s) + '" width="' + n(q[2] * s) + '" height="' + n(q[3] * s) + '" preserveAspectRatio="none"/>'; };
      var wy = n(-30 + foot * s), wx = n(10 + mid * s), w = n(half * s), tx = n(b.tip[0] * s), ty = n(b.tip[1] * s), fx = n(tx + 67 * s), fy = n(foot * s - 1);
      var dot = function (c, q) { return '<g class="twinkle' + c + '"><circle cx="' + n(10 + q[0] * s) + '" cy="' + n(-30 + q[1] * s) + '" r="5" fill="url(#cLamp)"/><circle cx="' + n(10 + q[0] * s) + '" cy="' + n(-30 + q[1] * s) + '" r="1.900" fill="#ffe690"/></g>'; };
      out[key] = { name: name, seat: [n(10 + seat[0] * s), n(-22 + seat[1] * s)], move: { t: move[0], rock: move[1], bob: move[2], lean: move[3] }, say: [n(10 + head[0] * s + 6), n(-30 + head[1] * s - 19)], boat: boat, tip: [tx, ty], fl: [n(10 + fx), n(wy + 3)], wl: [wx, wy],
        // Water in front of the hull, so the boat sits in the sea and not on it.
        front: '<path d="M' + n(wx - w - 9) + ' ' + n(wy - 2.4) + 'q' + n(w * .5) + ' 3.400 ' + n(w + 9) + ' 1.200t' + n(w + 9) + ' -.800A' + n(w + 12) + ' 6.500 0 0 1 ' + n(wx - w - 9) + ' ' + n(wy - 2.4) + 'Z" fill="#142463" opacity=".72"/><path d="M' + n(wx - w - 9) + ' ' + n(wy - 2.4) + 'q' + n(w * .5) + ' 3.400 ' + n(w + 9) + ' 1.200t' + n(w + 9) + ' -.800" fill="none" stroke="#86a5f2" stroke-width="1.300" stroke-linecap="round" opacity=".55"/>',
        water: '<ellipse cx="' + wx + '" cy="' + (wy - .5) + '" rx="' + n(w + 15) + '" ry="5" fill="none" stroke="#86a5f2" stroke-width="2" opacity=".5"/><ellipse cx="' + wx + '" cy="' + wy + '" rx="' + w + '" ry="4" fill="#0a1230" opacity=".7"/>' +
          '<path d="M' + n(10 + lamps[0] * s - 13) + ' ' + (wy + 5.5) + 'h26m-20 4.500h15" stroke="#ffc46a" stroke-width="1.800" stroke-linecap="round" opacity=".55"/>',
        far: '<circle cx="' + n(10 + lamps[0] * s) + '" cy="' + n(-30 + lamps[1] * s) + '" r="' + lamps[2] + '" fill="url(#cLamp)"/>' + img('far') + (flies || []).map(function (q, i) { return dot(i % 2 ? ' b' : '', q); }).join('') ,
        body: img('body'), near: img('near'), rod: img('rod'),
        float: '<image href="bg/coast-float.webp" x="' + n(-19.300 * s) + '" y="' + n(-23 * s) + '" width="' + n(38 * s) + '" height="' + n(38 * s) + '"/>' };
    };
    add('captain', 'cap', 'Old captain', 'Varnished launch', .45, 114, -65, 165, [-46, -107], [-58, 62], [15, .7, 1.1, 7], [-147, -50, 30]);
    add('raincoat', 'girl', 'Girl in the raincoat', 'Pram dinghy', .44, 116, -70, 158, [-54, -98], [-58, 62], [13, .9, 1.4, 8], [-183, -34, 30], [[-287, -100], [-110, -148], [-132, -62], [-300, -4], [-154, 2]]);
    add('gentleman', 'gent', 'Gentleman angler', 'Slim canoe', .455, 109, -55, 165, [-52, -112], [-54, 64], [16, .75, 1.1, 6], [-147, -68, 32]);
    add('fox', 'fox', 'Little fox', 'Walnut shell', .45, 111, -66, 150, [-40, -105], [-54, 57], [14, .95, 1.4, 8], [-175, -45, 30], [[-284, -90], [-125, -46]]);
    add('ferryman', 'gon', 'Night ferryman', 'Moonlit gondola', .45, 93, -75, 165, [-26, -84], [-56, 43], [18, .5, .8, 4.5], [-157, -65, 36]);
    add('boatman', 'tug', 'Boatman and dog', 'Cabin tug', .46, 98, -72, 200, [-49, -118], [-53, 38], [18, .4, .7, 5], [-237, -37, 32]);
    return out;
  })();
  var ANGLER_ORDER = ['captain', 'raincoat', 'gentleman', 'fox', 'ferryman', 'boatman'];
  /* The float and the line. The float sits in the water by itself: it bobs and dips on a bite. On the strike it is pulled out,
     swings from the tip of the rod with its empty hook while they look at it, and is cast back in. The line hangs between
     the float and the rod's tip, wherever the rocking, the lean and the bend have taken it, so its movement is worked out from
     theirs (the same round, the same steps as in the stylesheet). */
  function anglerTackle(a, key) {
    var n = function (v) { return +v.toFixed(2); }, F = a.fl, T = [10 + a.tip[0], -30 + a.tip[1]], K = [F[0] - 1, F[1] - 8], v = [T[0] - K[0], T[1] - K[1]];
    var LEN = Math.hypot(v[0], v[1]), ANG = Math.atan2(v[1], v[0]), R = Math.ceil(LEN) + 4, css = '';
    var anim = function (p) { return key ? ' style="animation-name:' + p + key + '"' : ''; };
    if (key) {
      var ease = function (x) { x = Math.max(0, Math.min(1, x)); var lo = 0, hi = 1, m = x; for (var i = 0; i < 18; i++) { m = (lo + hi) / 2; var q = 3 * (1 - m) * (1 - m) * m * 0.42 + 3 * (1 - m) * m * m * 0.58 + m * m * m; if (q < x) lo = m; else hi = m; } return 3 * (1 - m) * m * m + m * m * m; };
      var track = function (t, k) { for (var i = 1; i < k.length; i++) if (t <= k[i][0]) { var p = k[i - 1], q = k[i]; return p[1] + (q[1] - p[1]) * ease((t - p[0]) / (q[0] - p[0])); } return k[k.length - 1][1]; };
      var turn = function (p, c, d) { d *= Math.PI / 180; var x = p[0] - c[0], y = p[1] - c[1], co = Math.cos(d), si = Math.sin(d); return [c[0] + x * co - y * si, c[1] + x * si + y * co]; };
      var line = '', bob = '', m = a.move, last = 0, hang = 60;
      for (var g = 0; g <= 128; g++) {
        var t = g < 28 ? g * 2 : g < 112 ? 56 + (g - 28) * 0.5 : 98 + (g - 112) * 0.125;
        var half = Math.min(3, Math.floor(t / 25)), u = ease((t - half * 25) / 25); if (half % 2) u = 1 - u;
        var p = turn(T, [10, -30], track(t, [[0, 0], [58, 0], [60, 1.5], [61.5, 0], [64, 5], [68, 5], [70.5, -13], [73, -16], [86, -15], [88.5, -20], [90.5, 5], [93, 0], [100, 0]]));
        p = turn(p, a.seat, m.lean * track(t, [[0, 0], [69, 0], [71, -1], [76, -.6], [86, -.6], [88.5, -1], [90.5, .25], [94, 0], [100, 0]]));
        p = turn(p, a.wl, m.rock * (2 * u - 1)); p[1] += m.bob * (1 - 2 * u);
        // In the water, and hanging from the rod: the float goes from one to the other and back.
        var wave = 0.8 * Math.sin(t / 100 * Math.PI * 8), dy = wave + track(t, [[0, 0], [58, 0], [60, 3], [61.5, 0], [64, 10], [69, 8], [90, 6], [92.5, 7], [94.5, -1.5], [96.5, 0], [100, 0]]);
        var sw = t < 69 ? 0 : 0.42 * Math.exp(-Math.max(0, t - 72.5) / 7) * Math.cos(0.6 * (t - 72.5)), rh = -sw * 180 / Math.PI, rw = 4 * Math.sin(t / 100 * Math.PI * 8 + 1);
        var up = track(t, [[0, 0], [69.3, 0], [73, 1], [88.8, 1], [92.3, 0], [100, 0]]), rot = rw + (rh - rw) * up;
        var kh = [p[0] + hang * Math.sin(sw), p[1] + hang * Math.cos(sw)], ch = turn([kh[0] + 1, kh[1] + 8], kh, rh);
        var c = [F[0] + (ch[0] - F[0]) * up, F[1] + dy + (ch[1] - F[1] - dy) * up - (t > 88 ? 26 * Math.sin(Math.PI * up) : 0)];
        var k = turn([c[0] - 1, c[1] - 8], c, rot), w = [p[0] - k[0], p[1] - k[1]], ang = Math.atan2(w[1], w[0]) * 180 / Math.PI;
        line += n(t) + '%{transform:translate(' + n(k[0] - K[0]) + 'px,' + n(k[1] - K[1]) + 'px) rotate(' + n(ang) + 'deg) scale(' + (Math.hypot(w[0], w[1]) / LEN).toFixed(4) + ',' + n(1 - .88 * up) + ')}';
        bob += n(t) + '%{transform:translate(' + n(c[0] - F[0]) + 'px,' + n(c[1] - F[1]) + 'px) rotate(' + n(rot) + 'deg)}';
      }
      css = '<style>@keyframes fl-' + key + '{' + line + '}@keyframes fb-' + key + '{' + bob + '}</style>';
    }
    var y = F[1] + 2, bx = v[0] * .27, by = v[1] * .6, co = Math.cos(-ANG), si = Math.sin(-ANG);   // y: where the water cuts across the float
    return { css: css, art:
      '<g transform="translate(' + n(F[0]) + ' ' + n(y) + ')"><g class="floatwake"><ellipse rx="13" ry="3.600" fill="#0a1230" opacity=".45"/><path d="M-4 3.500h7.500M-2.500 6.500h5" stroke="#ff8a78" stroke-width="1.700" stroke-linecap="round" opacity=".45"/></g></g>' +
      '<svg x="' + n(F[0] - 130) + '" y="' + n(y - 200) + '" width="190" height="200" viewBox="0 0 190 200" overflow="hidden"><g transform="translate(130 198)"><g class="floatbob"' + anim('fb-') + '><rect x="-22" y="-22" width="44" height="44" fill="none"/>' +
        '<path d="M0 5V13" stroke="#e6ecff" stroke-width=".900" opacity=".9"/><path d="M0 13V18.500Q0 21.500 2.700 21.500Q5.200 21.500 5.200 18.700L3.600 19.800" stroke="#dfe6f5" stroke-width="1.300" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path class="drip" d="M0 23q-1.700 2.600 0 3.600q1.700 -1 0 -3.600Z" fill="#bcd0ff"/>' + a.float + '</g></g></svg>' +
      '<g transform="translate(' + n(K[0]) + ' ' + n(K[1]) + ')"><g class="fishline"' + anim('fl-') + (key ? '' : ' transform="rotate(' + n(ANG * 180 / Math.PI) + ')"') + '><rect x="' + -R + '" y="' + -R + '" width="' + 2 * R + '" height="' + 2 * R + '" fill="none"/><path d="M' + n(LEN) + ' 0Q' + n(bx * co - by * si) + ' ' + n(bx * si + by * co) + ' 0 0" stroke="#e6ecff"' + (key ? ' vector-effect="non-scaling-stroke" style="stroke-width:calc(1.3px*var(--s,1))"' : ' stroke-width="1.300"') + ' fill="none" opacity=".9"/></g></g>' +
      '<g transform="translate(' + n(F[0]) + ' ' + n(y) + ')"><g class="floatwake"><path d="M-12.500 -.600Q0 4.600 12.500 -.600" stroke="#86a5f2" stroke-width="1.400" fill="none" stroke-linecap="round" opacity=".75"/><path d="M-6.500 .400Q0 2.400 6.500 .400" stroke="#cfdcff" stroke-width="1.100" fill="none" stroke-linecap="round" opacity=".6"/></g><ellipse class="biteRing" rx="13" ry="3.800" fill="none" stroke="#dfe6ff" stroke-width="1.500"/></g>' };
  }
  // A still picture of one of them, for the menu. The key keeps the gradient names apart.
  function anglerPicture(key) {
    var a = ANGLERS[key], g = 'ag-' + key;
    return '<svg viewBox="-138 -122 288 158" aria-hidden="true"><defs><radialGradient id="' + g + '"><stop offset="0" stop-color="#ffc46a" stop-opacity=".8"/><stop offset="1" stop-color="#ffc46a" stop-opacity="0"/></radialGradient><linearGradient id="' + g + 's" x2="0" y2="1"><stop offset="0" stop-color="#0c2170"/><stop offset="1" stop-color="#2344b4"/></linearGradient></defs>' +
      '<rect x="-138" y="-122" width="288" height="158" fill="url(#' + g + 's)"/><path d="M-138 -36Q-112 -56-92 -46Q-70 -64-48 -46Q-20 -58 4 -44Q34 -60 56 -44Q84 -62 108 -44Q130 -56 150 -46V-6H-138Z" fill="#133184"/><rect x="-138" y="-14" width="288" height="50" fill="#1b3c9f"/><path d="M-120 -4H-70M60 -2H120M-90 31H-20M70 29H130" stroke="#5b7ad6" stroke-width="1.400" stroke-linecap="round" opacity=".6"/>' +
      (a.water + a.far + a.rod + a.body + a.near + a.front + anglerTackle(a).art).replace(/url\(#cLamp\)/g, 'url(#' + g + ')') + '</svg>';
  }
