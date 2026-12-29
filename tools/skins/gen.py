import json
m=json.load(open('/home/claude/sk/meta.json'))
D='/home/claude/unwind-dev/src/'
import os
if os.path.exists(D+'anglers-art.js'):os.remove(D+'anglers-art.js')
S={'cap':.40,'girl':.42,'gent':.40,'fox':.40,'gon':.39,'tug':.43}
rows=',\n'.join("    %s: %s"%(k,json.dumps(v,separators=(',',':')).replace('"','')) for k,v in m.items())
open(D+'anglers.js','w').write("""  /* Who is out fishing on the coast. The pictures are cut-outs of Miguel's own artwork (bg/coast-<name>-<layer>.webp, made by
     tools/skins/cut2.py), in four layers so that they can move: far (behind the person), rod, body and near (the side of the hull).
     Each box is [x, y, width, height] in picture pixels, measured from the upper hand, which lands on (10, -30) in the scene. */
  var ANGLER_BOX = {
"""+rows+"""
  };
  var ANGLERS = (function () {
    var out = {};
    // pic, name, boat, scale, foot of the hull (px below the hand), middle and half width of the waterline, lamp [x, y, size], fireflies.
    var add = function (key, pic, name, boat, s, foot, mid, half, lamps, flies) {
      var b = ANGLER_BOX[pic], n = function (v) { return +v.toFixed(2); };
      var img = function (l) { var q = b[l]; return '<image href="bg/coast-' + pic + '-' + l + '.webp" x="' + n(10 + q[0] * s) + '" y="' + n(-30 + q[1] * s) + '" width="' + n(q[2] * s) + '" height="' + n(q[3] * s) + '" preserveAspectRatio="none"/>'; };
      var wy = n(-30 + foot * s), wx = n(10 + mid * s), w = n(half * s), tx = n(b.tip[0] * s), ty = n(b.tip[1] * s), fx = n(tx + 73 * s), fy = n(foot * s - 1);
      var dot = function (c, q) { return '<g class="twinkle' + c + '"><circle cx="' + n(10 + q[0] * s) + '" cy="' + n(-30 + q[1] * s) + '" r="5" fill="url(#cLamp)"/><circle cx="' + n(10 + q[0] * s) + '" cy="' + n(-30 + q[1] * s) + '" r="1.900" fill="#ffe690"/></g>'; };
      out[key] = { name: name, boat: boat, tip: [tx, ty], fl: [fx, fy],
        water: '<ellipse cx="' + wx + '" cy="' + (wy - .5) + '" rx="' + n(w + 15) + '" ry="5" fill="none" stroke="#86a5f2" stroke-width="2" opacity=".5"/><ellipse cx="' + wx + '" cy="' + wy + '" rx="' + w + '" ry="4" fill="#0a1230" opacity=".7"/>' +
          '<path d="M' + n(10 + lamps[0] * s - 13) + ' ' + (wy + 5.5) + 'h26m-20 4.500h15" stroke="#ffc46a" stroke-width="1.800" stroke-linecap="round" opacity=".55"/>',
        far: '<circle cx="' + n(10 + lamps[0] * s) + '" cy="' + n(-30 + lamps[1] * s) + '" r="' + lamps[2] + '" fill="url(#cLamp)"/>' + img('far') + (flies || []).map(function (q, i) { return dot(i % 2 ? ' b' : '', q); }).join('') +
          // The inside of the boat, seen for a moment when they lean back.
          '',
        body: img('body'), near: img('near'), rod: img('rod'),
        line: '<path d="M' + tx + ' ' + ty + 'Q' + n(tx + 50 * s) + ' ' + n(ty + (fy - ty) * .42) + ' ' + fx + ' ' + n(fy - 9) + '" stroke="#e6ecff" stroke-width="1.300" fill="none" opacity=".9"/>',
        float: '<image href="bg/coast-float.webp" x="' + n(-21 * s) + '" y="' + n(-38 * s) + '" width="' + n(42 * s) + '" height="' + n(40 * s) + '"/>' };
    };
    add('captain', 'cap', 'Old captain', 'Varnished launch', .40, 130, -72, 185, [-195, -25, 30]);
    add('raincoat', 'girl', 'Girl in the raincoat', 'Pram dinghy', .42, 114, -65, 165, [-192, -27, 30], [[-303, -61], [-130, -81], [-149, -17]]);
    add('gentleman', 'gent', 'Gentleman angler', 'Slim canoe', .40, 116, -62, 185, [-165, -36, 30]);
    add('fox', 'fox', 'Little fox', 'Walnut shell', .40, 129, -93, 125, [-181, -29, 30], [[-287, -53], [-132, -28]]);
    add('ferryman', 'gon', 'Night ferryman', 'Moonlit gondola', .39, 107, -72, 185, [-203, -44, 38]);
    add('boatman', 'tug', 'Boatman and dog', 'Cabin tug', .43, 99, -65, 215, [-235, -45, 32]);
    return out;
  })();
  var ANGLER_ORDER = ['captain', 'raincoat', 'gentleman', 'fox', 'ferryman', 'boatman'];
  // A still picture of one of them, for the menu. The key keeps the gradient names apart.
  function anglerPicture(key) {
    var a = ANGLERS[key], g = 'ag-' + key;
    return '<svg viewBox="-128 -122 276 158" aria-hidden="true"><defs><radialGradient id="' + g + '"><stop offset="0" stop-color="#ffc46a" stop-opacity=".8"/><stop offset="1" stop-color="#ffc46a" stop-opacity="0"/></radialGradient><linearGradient id="' + g + 's" x2="0" y2="1"><stop offset="0" stop-color="#0c2170"/><stop offset="1" stop-color="#2344b4"/></linearGradient></defs>' +
      '<rect x="-128" y="-122" width="276" height="158" fill="url(#' + g + 's)"/><path d="M-128 -36Q-112 -56-92 -46Q-70 -64-48 -46Q-20 -58 4 -44Q34 -60 56 -44Q84 -62 108 -44Q130 -56 148 -46V-6H-128Z" fill="#133184"/><rect x="-128" y="-14" width="276" height="50" fill="#1b3c9f"/><path d="M-120 -4H-70M60 -2H120M-90 31H-20M70 29H130" stroke="#5b7ad6" stroke-width="1.400" stroke-linecap="round" opacity=".6"/>' +
      (a.water + a.far + '<g transform="translate(10 -30)">' + a.line + '<g transform="translate(' + a.fl[0] + ' ' + a.fl[1] + ')">' + a.float + '</g></g>' + a.rod + a.body + a.near).replace(/url\\(#cLamp\\)/g, 'url(#' + g + ')') + '</svg>';
  }
""".replace("""+
          // The inside of the boat, seen for a moment when they lean back.
          '',""",","))
