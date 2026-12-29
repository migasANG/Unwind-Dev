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
    // pic, name, boat, scale, foot of the hull (px below the hand), middle and half width of the waterline, lamp [x, y, size], fireflies.
    var add = function (key, pic, name, boat, s, foot, mid, half, lamps, flies) {
      var b = ANGLER_BOX[pic], n = function (v) { return +v.toFixed(2); };
      var img = function (l) { var q = b[l]; return '<image href="bg/coast-' + pic + '-' + l + '.webp" x="' + n(10 + q[0] * s) + '" y="' + n(-30 + q[1] * s) + '" width="' + n(q[2] * s) + '" height="' + n(q[3] * s) + '" preserveAspectRatio="none"/>'; };
      var wy = n(-30 + foot * s), wx = n(10 + mid * s), w = n(half * s), tx = n(b.tip[0] * s), ty = n(b.tip[1] * s), fx = n(tx + 67 * s), fy = n(foot * s - 1);
      var dot = function (c, q) { return '<g class="twinkle' + c + '"><circle cx="' + n(10 + q[0] * s) + '" cy="' + n(-30 + q[1] * s) + '" r="5" fill="url(#cLamp)"/><circle cx="' + n(10 + q[0] * s) + '" cy="' + n(-30 + q[1] * s) + '" r="1.900" fill="#ffe690"/></g>'; };
      out[key] = { name: name, boat: boat, tip: [tx, ty], fl: [fx, fy],
        water: '<ellipse cx="' + wx + '" cy="' + (wy - .5) + '" rx="' + n(w + 15) + '" ry="5" fill="none" stroke="#86a5f2" stroke-width="2" opacity=".5"/><ellipse cx="' + wx + '" cy="' + wy + '" rx="' + w + '" ry="4" fill="#0a1230" opacity=".7"/>' +
          '<path d="M' + n(10 + lamps[0] * s - 13) + ' ' + (wy + 5.5) + 'h26m-20 4.500h15" stroke="#ffc46a" stroke-width="1.800" stroke-linecap="round" opacity=".55"/>',
        far: '<circle cx="' + n(10 + lamps[0] * s) + '" cy="' + n(-30 + lamps[1] * s) + '" r="' + lamps[2] + '" fill="url(#cLamp)"/>' + img('far') + (flies || []).map(function (q, i) { return dot(i % 2 ? ' b' : '', q); }).join('') ,
        body: img('body'), near: img('near'), rod: img('rod'),
        line: '<path d="M' + tx + ' ' + ty + 'Q' + n(tx + 50 * s) + ' ' + n(ty + (fy - ty) * .42) + ' ' + fx + ' ' + n(fy - 9) + '" stroke="#e6ecff" stroke-width="1.300" fill="none" opacity=".9"/>',
        float: '<image href="bg/coast-float.webp" x="' + n(-19.300 * s) + '" y="' + n(-36 * s) + '" width="' + n(38 * s) + '" height="' + n(38 * s) + '"/>' };
    };
    add('captain', 'cap', 'Old captain', 'Varnished launch', .45, 114, -65, 165, [-147, -50, 30]);
    add('raincoat', 'girl', 'Girl in the raincoat', 'Pram dinghy', .44, 116, -70, 158, [-183, -34, 30], [[-287, -100], [-110, -148], [-132, -62], [-300, -4], [-154, 2]]);
    add('gentleman', 'gent', 'Gentleman angler', 'Slim canoe', .455, 109, -55, 165, [-147, -68, 32]);
    add('fox', 'fox', 'Little fox', 'Walnut shell', .45, 111, -66, 150, [-175, -45, 30], [[-284, -90], [-125, -46]]);
    add('ferryman', 'gon', 'Night ferryman', 'Moonlit gondola', .45, 93, -75, 165, [-157, -65, 36]);
    add('boatman', 'tug', 'Boatman and dog', 'Cabin tug', .46, 98, -72, 200, [-237, -37, 32]);
    return out;
  })();
  var ANGLER_ORDER = ['captain', 'raincoat', 'gentleman', 'fox', 'ferryman', 'boatman'];
  // A still picture of one of them, for the menu. The key keeps the gradient names apart.
  function anglerPicture(key) {
    var a = ANGLERS[key], g = 'ag-' + key;
    return '<svg viewBox="-138 -122 288 158" aria-hidden="true"><defs><radialGradient id="' + g + '"><stop offset="0" stop-color="#ffc46a" stop-opacity=".8"/><stop offset="1" stop-color="#ffc46a" stop-opacity="0"/></radialGradient><linearGradient id="' + g + 's" x2="0" y2="1"><stop offset="0" stop-color="#0c2170"/><stop offset="1" stop-color="#2344b4"/></linearGradient></defs>' +
      '<rect x="-138" y="-122" width="288" height="158" fill="url(#' + g + 's)"/><path d="M-138 -36Q-112 -56-92 -46Q-70 -64-48 -46Q-20 -58 4 -44Q34 -60 56 -44Q84 -62 108 -44Q130 -56 150 -46V-6H-138Z" fill="#133184"/><rect x="-138" y="-14" width="288" height="50" fill="#1b3c9f"/><path d="M-120 -4H-70M60 -2H120M-90 31H-20M70 29H130" stroke="#5b7ad6" stroke-width="1.400" stroke-linecap="round" opacity=".6"/>' +
      (a.water + a.far + '<g transform="translate(10 -30)">' + a.line + '<g transform="translate(' + a.fl[0] + ' ' + a.fl[1] + ')">' + a.float + '</g></g>' + a.rod + a.body + a.near).replace(/url\(#cLamp\)/g, 'url(#' + g + ')') + '</svg>';
  }
