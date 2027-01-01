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
  // The four newer ones (tools/skins/cutnew.py): every part of a picture as [x, y, width, height] in the pixels of that picture.
  var ANGLER_CUT = {
    cap: { rod: [1438, 746, 524, 420], charm: [1622, 982, 90, 211], flag: [557, 211, 360, 366], hook: [85, 953, 121, 281], lamp: [1034, 408, 219, 306], torso3: [1050, 1068, 484, 412], stand: [1050, 1068, 484, 508], head: [1070, 804, 321, 375], lids: [1235, 983, 108, 59], wheel: [778, 1204, 278, 303], far: [18, 11, 1927, 2103], near: [1029, 1502, 480, 167], float: [-28.35, -3.18, 56.06, 73.58] },
    pir: { flag: [850, 74, 893, 434], charm: [2271, 598, 187, 298], rod: [1673, 433, 935, 671], torso: [1228, 949, 570, 650], head: [1122, 566, 534, 497], lids: [1510, 798, 59, 82], wing: [803, 1075, 251, 238], parrot: [706, 1035, 436, 480], poll: [858, 792, 318, 284], plid: [1022, 932, 64, 83], far: [35, 32, 2243, 1882], near: [1184, 1392, 671, 262], float: [98, 23, 874, 1111] },
    wiz: { charm: [1991, 477, 92, 298], charm1: [2233, 334, 111, 286], charm2: [2395, 252, 91, 250], rod: [1481, 143, 1178, 906], torso: [783, 844, 802, 595], head: [725, 257, 805, 796], lids: [1162, 642, 158, 103], owl: [447, 1035, 390, 338], hoot: [557, 895, 266, 218], olid: [656, 968, 143, 81], far: [28, 101, 2243, 1711], near: [758, 1332, 892, 247], float: [44, 22, 742, 762] },
    ali: { rod: [843, 212.5, 507.5, 294], torso: [750.5, 328.5, 185.5, 183], head: [749, 175.5, 141, 190], lids: [791, 270, 98.5, 63], far: [302.5, 82, 903.5, 684], near: [673, 440, 456.5, 143.5], lamp: [444, 127, 85, 142], float: [1292, 610.5, 168, 136] },
    ice: { far: [-67.7, 143.9, 2499.8, 1592.2], lip: [658.3, 1402.9, 1090.6, 193], rod1: [815, 835.3, 212.8, 242.6], kid1: [488.3, 987.1, 424, 331.6], head1: [506.5, 703.3, 392.7, 366.3], lids1: [681.4, 856.7, 148.5, 82.5], float1: [935.5, 1386.4, 122.1, 105.6], rod2: [1352.9, 866.6, 203, 226], kid2: [1465.1, 1003.6, 419.1, 318.4], head2: [1463.5, 723.1, 399.3, 341.5], lids2: [1532.8, 888.1, 150.2, 80.8], float2: [1318.3, 1386.4, 122.1, 105.6], tail: [2211, 1308.8, 100.6, 84.1], seal: [1818.2, 1152.1, 493.4, 287.1], sealh: [1851.2, 1176.8, 199.6, 163.4], seall: [1867.7, 1206.5, 150.2, 90.8] }
  };
  // Who else turns up when a boat is tapped (painted by tools/skins/paint): the parts of the two fish and of the penguin, [x, y, width, height].
  var FISH_BOX = { tail: [22.0, 36.0, 110.0, 144.0], body: [103.0, 4.0, 281.0, 208.0], fin: [201.0, 111.0, 79.0, 57.0] };
  var PENG_BOX = { star: [2.0, 4.0, 98.0, 98.0] };
  // The explorer penguin, who only comes out of the water when the igloo is tapped (tools/skins/cutigloo.txt). He stands on [250, 510] of his own picture; his two wings are one
  // picture, seen in a mirror.
  var EXP_BOX = { body: [107.2, 245, 311.1, 272], head: [102.1, 52.9, 297.5, 255], wingl: [74.9, 294.3, 95.2, 141.1], lids: [158.2, 165.1, 188.7, 66.3], eyes: [158.2, 165.1, 188.7, 66.3], blank: [158.2, 165.1, 188.7, 66.3] };
  var actPic = function (who, l) { var q = (who === 'peng' ? PENG_BOX : who === 'exp' ? EXP_BOX : FISH_BOX)[l]; return '<image href="bg/coast-' + (who === 'exp' ? 'exp2' : who) + '-' + l + '.webp" x="' + q[0] + '" y="' + q[1] + '" width="' + q[2] + '" height="' + q[3] + '" preserveAspectRatio="none"/>'; };
  function explorer() {
    var im = function (l) { var q = EXP_BOX[l]; return '<image href="bg/coast-exp2-' + l + '.webp" x="' + q[0] + '" y="' + q[1] + '" width="' + q[2] + '" height="' + q[3] + '" preserveAspectRatio="none"/>'; }, g = function (c, art, more) { return '<g class="' + c + '"' + (more || '') + '>' + art + '</g>'; }, eyes = [200, 304], ink = ' fill="none" stroke="#1a1226" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>';
    var shut = im('lids') + '<path d="' + eyes.map(function (x) { return 'M' + (x - 17) + ' 206Q' + x + ' 182 ' + (x + 17) + ' 206'; }).join('') + '"' + ink, ouch = im('lids') + '<path d="M184 185L214 201L184 217M320 185L290 201L320 217"' + ink, swirl = im('lids') + eyes.map(function (x) { return '<g transform="translate(' + x + ' 201)"><g class="pturn"><path d="M1 1C5-4 11 1 7 7C2 13-9 9-10 0C-11-11 1-18 11-13C21-8 22 6 14 14"' + ink + '</g></g>'; }).join('');
    return g('phead', im('head') + im('blank') + g('peyes', im('eyes')) + g('pshut', shut, ' opacity="0"') + g('pouch', ouch, ' opacity="0"') + g('pswirl', swirl, ' opacity="0"')) + im('body') + g('pw1', im('wingl')) + g('pw2', '<g transform="translate(504.4 0) scale(-1 1)">' + im('wingl') + '</g>');
  }
  // Loaded with the boat, unseen, so that nobody is late on stage.
  var actWait = function (l) { return '<g opacity="0" transform="scale(.001)">' + l.map(function (q) { return actPic(q[0], q[1]); }).join('') + '</g>'; }, actFish = function (who) { return ['tail', 'body', 'fin'].map(function (l) { return [who, l]; }); };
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
    add('raincoat', 'girl', 'Girl in the raincoat', 'Pram dinghy', .44, 116, -70, 158, [-54, -98], [-58, 62], [13, .9, 1.4, 8], 33, .6, [-183, -34, 30], [[-287, -100], [-110, -148], [-132, -62], [-300, -4], [-154, 2]]);
    add('gentleman', 'gent', 'Gentleman angler', 'Slim canoe', .455, 115, -57, 168, [-52, -112], [-54, 64], [16, .75, 1.1, 6], 24, .45, [-145, -72, 32]);
    add('fox', 'fox', 'Little fox', 'Walnut shell', .45, 111, -66, 150, [-40, -105], [-54, 57], [14, .95, 1.4, 8], 26, .8, [-175, -45, 30], [[-284, -90], [-125, -46]]);
    add('ferryman', 'gon', 'Night ferryman', 'Moonlit gondola', .45, 93, -75, 165, [-26, -84], [-56, 43], [18, .5, .8, 4.5], 54, .8, [-157, -65, 36]);
    add('boatman', 'tug', 'Boatman and dog', 'Cabin tug', .46, 98, -72, 200, [-49, -118], [-53, 38], [18, .4, .7, 5], 48, .45, [-237, -37, 32]);
    return out;
  })();
  /* The four newer ones. ox, oy, k place the picture in the scene: x = ox + k * pixel. hand: the fist that holds the rod;
     tip: the end of the rod; neck: where the head turns; ring: where the float hangs, wl: where the water cuts it (float pixels). */
  var ANGLER_NEW = {
    captain: { pic: 'cap', file: 'skp', name: 'Old captain', boat: 'Harbour steamer', k: .1, ox: -110, oy: -187.5, hand: [1477, 1167], tip: [1926, 776], neck: [1260, 1122], head: [1230, 812], seat: [1215, 1420], move: [15, .6, 1, 5], drift: 15, glow: .6,
      fl: { art: 'anchor', k: .45, ring: [0, 0], wl: 61.16 }, mid: 960, half: 728, wy: 2068, lamps: [[615, 1086, 15, .4], [870, 1065, 18, .4], [669, 1872, 15, .4], [936, 1872, 15, .4]], eyes: [[1254, 1015], [1325, 1008, 15]], charms: [['charm', 1665, 989]] },
    pirate: { pic: 'pir', name: 'Pirate', boat: 'Treasure ship', k: .082, ox: -116.5, oy: -132.2, hand: [1722, 1030], tip: [2578, 467], neck: [1488, 1017], head: [1480, 590], seat: [1500, 1500], move: [16, .6, .9, 5], drift: 13, glow: .85,
      fl: { k: .034, ring: [526, 30], wl: 1040 }, mid: 1160, half: 906, wy: 1862, lamps: [[380, 720, 27, .8], [280, 1280, 17, .4], [554, 1290, 17, .4]], eyes: [[1541, 842]], charms: [['charm', 2361, 600]] },
    wizard: { pic: 'wiz', name: 'Wizard', boat: 'Enchanted boat', k: .078, ox: -101, oy: -117.6, hand: [1500, 977], tip: [2618, 184], neck: [1203, 934], head: [1230, 290], seat: [1200, 1400], move: [17, .65, 1, 5], drift: 16, glow: .4,
      fl: { k: .054, ring: [455, 30], wl: 742 }, mid: 1040, half: 900, wy: 1772, lamps: [[525, 630, 27, .7], [405, 1590, 18, .6], [1655, 1590, 18, .6]], eyes: [[1195, 702], [1290, 688]], charms: [['charm', 2033, 488], ['charm1', 2287, 347], ['charm2', 2440, 262]] },
    alien: { pic: 'ali', file: 'ufo', name: 'Alien', boat: 'Spaceship', k: .15, ox: -131, oy: -298, hand: [905, 455], tip: [1337, 227], neck: [828, 356], head: [830, 178], seat: [790, 480], move: [15, 1.1, 3, 4], drift: 6, glow: .6,
      fl: { k: .17, ring: [1371, 613], wl: 712 }, mid: 815, half: 300, lamps: [], charms: [] },
    igloo: { pic: 'ice', file: 'flo2', name: 'Igloo', boat: 'Ice floe', k: .132, ox: -128, oy: -201, hand: [815, 1086], tip: [1008, 857], neck: [749, 1008], head: [720, 745], seat: [1200, 1300], move: [17, .22, .7, 0], drift: 0, glow: 0,
      fl: { k: .132, ring: [0, 0], wl: 80 }, mid: 1183, half: 1175, lamps: [[610, 486, 38, .85], [401, 1157, 31, .7], [1470, 880, 42, .3]], charms: [] }
  };
  // The two children on the ice: hand, tip of the rod, ring of the float, neck, eyes; the second one is half a round behind.
  var ICE_KIDS = [{ hand: [815, 1086], tip: [1008, 857], ring: [995.7, 1400], neck: [749, 1008], eyes: [[715, 898], [796, 897]], side: 1 }, { hand: [1533, 1086], tip: [1372, 888], ring: [1379, 1400], neck: [1620, 1030], eyes: [[1567, 928], [1650, 928]], side: -1 }];
  // A spot that cannot be seen: where the line starts or ends, wherever the rocking, the lean and the taps have taken it (anglerLines below).
  function mark(cls, x, y) { return '<circle class="' + cls + '" cx="' + x + '" cy="' + y + '" r="1" fill="none"/>'; }
  // The line between two such spots, in a group of its own that does not move. n: how far apart its two rulers lie, in the group's own units.
  function liveLine(tip, ring, guide, n, ink) { return '<g class="liveline" data-l="' + tip + ',' + ring + ',' + guide + '" data-n="' + n + '">' + mark('l0', 0, 0) + mark('l1', n, n) + '<path fill="none" stroke="' + ink + '" stroke-linecap="round"/></g>'; }
  function newAngler(key, lift) {
    var c = ANGLER_NEW[key], cut = ANGLER_CUT[c.pic], k = c.k, ox = c.ox, oy = lift === undefined ? c.oy : -lift - 770 * k, n = function (v) { return +v.toFixed(2); };
    var X = function (x) { return n(ox + x * k); }, Y = function (y) { return n(oy + y * k); }, T = 'transform="translate(' + ox + ' ' + n(oy) + ') scale(' + k + ')"';
    var im = function (l) { var q = cut[l]; return '<image href="bg/coast-' + (c.file || c.pic) + '-' + l + '.webp" x="' + q[0] + '" y="' + q[1] + '" width="' + q[2] + '" height="' + q[3] + '" preserveAspectRatio="none"/>'; };
    var g = function (cls, art, more) { return '<g class="' + cls + '"' + (more || '') + '>' + art + '</g>'; };
    var smile = function (eyes, W, s) { return '<path d="' + eyes.map(function (e) { var w = e[2] || W; return 'M' + (e[0] - w) + ' ' + (e[1] + w * .4) + 'Q' + e[0] + ' ' + (e[1] - w * 1.25) + ' ' + (e[0] + w) + ' ' + (e[1] + w * .4); }).join('') + '" fill="none" stroke="#1a0d14" stroke-width="' + s + '" stroke-linecap="round"/>'; };
    var lamp = function (q, o, r) { return '<circle cx="' + X(q[0]) + '" cy="' + Y(q[1]) + '" r="' + n(q[2] * (r || 1)) + '" fill="url(#cLamp)" opacity="' + o + '"/>'; };
    // Something small that turns to look about now and then, around a point: [x, y], degrees, seconds.
    var look = function (at, a, t, art) { return '<g class="anlook" style="--x:' + at[0] + 'px;--y:' + at[1] + 'px;--a:' + a + 'deg;animation-duration:' + t + 's">' + art + '</g>'; };
    var hand = [X(c.hand[0]), Y(c.hand[1])], tip = [n((c.tip[0] - c.hand[0]) * k), n((c.tip[1] - c.hand[1]) * k)], own = ' data-ox="' + ox + '" data-oy="' + n(oy) + '" data-k="' + k + '"';
    var out = { name: c.name, boat: c.boat, hand: hand, tip: tip, seat: [X(c.seat[0]), Y(c.seat[1])], move: { t: c.move[0], rock: c.move[1], bob: c.move[2], lean: c.move[3] }, say: [X(c.head[0]) + 6, Y(c.head[1]) - 19], glow: c.glow, reel: 0, box: [400, 430], fit: [1, 0, 0] };
    var f = c.fl, q = cut.float, wx = X(c.mid), w = n(c.half * k), wy = c.wy ? Y(c.wy) : 22;
    if (q) {
      out.wlf = n((f.wl - f.ring[1]) * f.k); out.fw = n(q[2] * f.k); out.fh = n((q[1] + q[3] - f.ring[1]) * f.k); out.fl = [n(hand[0] + tip[0] + c.drift), 23];
      out.float = '<image href="bg/coast-' + (c.file || c.pic) + '-' + (f.art || 'float') + '.webp" x="' + n((q[0] - f.ring[0]) * f.k) + '" y="' + n((q[1] - f.ring[1]) * f.k) + '" width="' + out.fw + '" height="' + n(q[3] * f.k) + '" preserveAspectRatio="none"/>';
    }
    out.charms = c.charms.map(function (h) { var b = cut[h[0]]; return { at: [n((h[1] - c.hand[0]) * k), n((h[2] - c.hand[1]) * k)], art: '<image href="bg/coast-' + (c.file || c.pic) + '-' + h[0] + '.webp" x="' + n((b[0] - h[1]) * k) + '" y="' + n((b[1] - h[2]) * k) + '" width="' + n(b[2] * k) + '" height="' + n(b[3] * k) + '" preserveAspectRatio="none"/>' + (key === 'pirate' ? '<circle cy="15" r="14" fill="url(#cLamp)" opacity=".7"/>' : ''), len: Math.ceil((b[1] + b[3] - h[2]) * k) + 8 }; });
    out.wl = [wx, wy];
    out.front = '<path d="M' + n(wx - w - 9) + ' ' + n(wy - 2.4) + 'q' + n(w * .5) + ' 3.400 ' + n(w + 9) + ' 1.200t' + n(w + 9) + ' -.800A' + n(w + 12) + ' 6.500 0 0 1 ' + n(wx - w - 9) + ' ' + n(wy - 2.4) + 'Z" fill="#142463" opacity=".72"/><path d="M' + n(wx - w - 9) + ' ' + n(wy - 2.4) + 'q' + n(w * .5) + ' 3.400 ' + n(w + 9) + ' 1.200t' + n(w + 9) + ' -.800" fill="none" stroke="#86a5f2" stroke-width="1.300" stroke-linecap="round" opacity=".55"/>';
    out.water = '<ellipse cx="' + wx + '" cy="' + n(wy - .5) + '" rx="' + n(w + 15) + '" ry="5" fill="none" stroke="#86a5f2" stroke-width="2" opacity=".5"/><ellipse cx="' + wx + '" cy="' + wy + '" rx="' + w + '" ry="4" fill="#0a1230" opacity=".7"/><path d="M' + n(wx - 50) + ' ' + n(wy + 6) + 'h38M' + n(wx + 6) + ' ' + n(wy + 9) + 'h26" stroke="#ffc46a" stroke-width="1.800" stroke-linecap="round" opacity=".5"/>';
    var smoke = function (x, y, z) { return [0, 1, 2, 3].map(function (i) { return '<g transform="translate(' + X(x) + ' ' + Y(y) + ') scale(' + z + ')"><g class="ansmoke" style="animation-delay:' + n(-i * 1.5) + 's"><path d="M-6 2.500C-9 1-8.500-3-5-3C-4.500-7 2-7.500 3-4.500C7-5.200 9-1 6 1.500C5 4.500 1 4.800 0 3.200C-1.500 4.800-5 4.500-6 2.500Z" fill="' + (i % 2 ? '#dbe2f6' : '#c4cdea') + '"/></g></g>'; }).join(''); };
    var back = c.lamps.map(function (l, i) { return lamp(l, l[3], i ? 1 : 1.15); }).join(''), shine = c.lamps.map(function (l, i) { return '<g class="twinkle' + ['', ' b', ' c'][i % 3] + '">' + lamp(l, .45, .75) + '</g>'; }).join('');
    var person = function (extra) { return '<g ' + T + '><g class="apAll" data-pic="' + c.pic + '">' + im(cut.torso3 ? 'torso3' : 'torso') + g('apHd', im('head') + g('apShut', im('lids') + (key === 'alien' ? '' : smile(c.eyes, 24, 12)), ' opacity="0"') + (extra || '')) + '</g></g>'; };
    out.rod = '<g ' + T + '>' + (cut.rod ? im('rod') : '') + '</g>'; out.near = '<g class="apNear">' + (cut.near ? '<g ' + T + '>' + im('near') + '</g>' : '') + '</g>';
    if (key === 'captain') {
      // His steamer: the lantern, the hook of the crane and the flag move a little in the wind, and the funnel smokes.
      var swing = function (at, a, t, art, cls) { return g(cls || '', '<g class="answing" style="--x:' + at[0] + 'px;--y:' + at[1] + 'px;--a:' + a + 'deg;animation-duration:' + t + 's">' + art + '</g>'); };
      out.far = '<g class="apBack">' + back + smoke(475, 660, 1) + '</g><g class="apFar"' + own + ' ' + T + '>' + swing([890, 700], 1.6, 5.2, im('flag'), 'apFlag') + im('far') + swing([1150, 410], 5, 4.4, '<circle cx="1146" cy="588" r="250" fill="url(#cLamp)" opacity=".9"/>' + im('lamp') + '<circle cx="1146" cy="588" r="190" fill="url(#cLamp)" opacity=".5"/>') + swing([144, 965], 6, 3.8, im('hook'), 'apHook') + g('apWheel', im('wheel')) + '</g>' + shine;
      // He stands on deck: his legs stay with the boat, and the rest of him leans and turns from the hips.
      out.legs = '<g ' + T + '><ellipse cx="1262" cy="1561" rx="130" ry="13" fill="#4a2a22" opacity=".38"/>' + im('stand') + '</g>';
      out.body = person(); out.box = [400, 520]; out.fit = [.62, 0, 3];
    } else if (key === 'pirate') {
      // The flag: fourteen strips, each a moment behind the one before it, swinging more the further they are from the mast.
      var F = cut.flag, N = 14, flag = '';
      for (var i = 0; i < N; i++) { var u = i / (N - 1), x = F[0] + F[2] * i / N, ww = F[2] / N + 1.5; flag += '<g class="anflag" style="--a:' + n(24 * Math.pow(u, 1.1)) + 'px;animation-delay:' + n(-3 + i * .1) + 's"><svg x="' + n(x) + '" y="' + F[1] + '" width="' + n(ww) + '" height="' + F[3] + '" viewBox="' + n(x) + ' ' + F[1] + ' ' + n(ww) + ' ' + F[3] + '" overflow="hidden">' + im('flag') + '</svg></g>'; }
      var bird = g('apBird', '<g transform="translate(2210 0) scale(-1 1)">' + g('apWing2', im('wing'), ' opacity="0"') + '</g>' + im('parrot') + g('apWing', im('wing')) + look([1052, 1066], -9, 9, g('apPoll', im('poll') + g('apPlid', im('plid') + smile([[1053, 975]], 20, 9), ' opacity="0"'))));
      out.far = '<g class="apBack">' + back + '</g><g class="apFar"' + own + ' ' + T + '>' + g('apFlag', flag) + im('far') + bird + '</g>' + shine;
      out.body = person(); out.fit = [.92, 0, 2];
    } else if (key === 'wizard') {
      var gem = function (x, y, r, cl) { return '<g class="twinkle' + cl + '"><circle cx="' + X(x) + '" cy="' + Y(y) + '" r="' + r + '" fill="url(#cGem)"/></g>'; };
      out.far = '<radialGradient id="cGem"><stop offset="0" stop-color="#e2b3ff" stop-opacity=".85"/><stop offset=".5" stop-color="#a45cff" stop-opacity=".35"/><stop offset="1" stop-color="#7a3cff" stop-opacity="0"/></radialGradient><g class="apBack">' + back + '</g><g class="apFar"' + own + ' ' + T + '>' + im('far') + g('apOwl', im('owl') + look([692, 1092], 13, 11, g('apHoot', im('hoot') + g('apOlid', im('olid') + smile([[690, 1008], [768, 1006]], 20, 9), ' opacity="0"')))) + '</g>' + shine + gem(526, 632, 15, ' b') + gem(432, 1072, 12, '') + gem(2125, 1170, 13, ' c');
      out.body = person(); out.near = '<g class="apNear"><g ' + T + '>' + im('near') + '</g>' + gem(1130, 1553, 17, ' b') + '</g>'; out.fit = [.98, 0, 1];
    } else if (key === 'alien') {
      // His ship hangs in the air: the engine burns in waves, the lantern swings inside its ring with two lights circling it, and the lamps breathe.
      var m = X(815), top = Y(752), L = 22 - top, W = 47, rings = '';
      for (var j = 0; j < 4; j++) rings += '<g class="anring" style="--h:' + n(L) + 'px;animation-delay:' + n(-j * 1.1) + 's"><ellipse rx="' + W + '" ry="7" fill="none" stroke="#ffeab8" stroke-width="1.600"/></g>';
      var beam = '<linearGradient id="cUfo" x2="0" y2="1"><stop offset="0" stop-color="#ffe08c" stop-opacity=".62"/><stop offset="1" stop-color="#ffb23e" stop-opacity=".07"/></linearGradient><radialGradient id="cGreen"><stop offset="0" stop-color="#eaffc0" stop-opacity=".95"/><stop offset=".4" stop-color="#8dff4a" stop-opacity=".45"/><stop offset="1" stop-color="#5de02a" stop-opacity="0"/></radialGradient><radialGradient id="cJet"><stop offset="0" stop-color="#d9fbff" stop-opacity=".95"/><stop offset=".45" stop-color="#2fc3ff" stop-opacity=".5"/><stop offset="1" stop-color="#1b7bff" stop-opacity="0"/></radialGradient><g class="anbeam"><path d="M' + n(m - 20) + ' ' + top + 'L' + n(m - W) + ' 22Q' + m + ' 31 ' + n(m + W) + ' 22L' + n(m + 20) + ' ' + top + 'Z" fill="url(#cUfo)"/></g><g transform="translate(' + m + ' ' + n(top + 4) + ')">' + rings + '</g>';
      var jet = '<g ' + T + '><g transform="translate(334 549)">' + g('apJet', '<circle r="190" fill="url(#cJet)" opacity=".6"/>' + [[98.5, '#2aa9ff'], [89, '#1c7bff'], [76, '#17c9ff'], [64, '#7ff5f7'], [51, '#eafdff']].map(function (q, i) { return '<circle class="anjet" r="' + q[0] + '" fill="' + q[1] + '" style="animation-delay:' + n(-.9 + i * .16) + 's"/>'; }).join('')) + '</g></g>';
      // A light on its way around the lantern: behind it all the way, and once more in front of it for the near half.
      var orbit = function (y, rx, ry, a, t) { var l = Math.round(Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)))), e = function (w, o) { return '<ellipse class="anorbit" cx="487" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="none" stroke="#7fe9ff" stroke-width="' + w + '" stroke-linecap="round" opacity="' + o + '" stroke-dasharray="' + n(l * .3) + ' ' + n(l * .7) + '" style="--l:-' + l + 'px;animation-duration:' + t + 's"/>'; }, both = e(9, .28) + e(3.6, 1); return [both, '<svg x="' + (487 - rx - 8) + '" y="' + y + '" width="' + (2 * rx + 16) + '" height="' + (ry + 8) + '" viewBox="' + (487 - rx - 8) + ' ' + y + ' ' + (2 * rx + 16) + ' ' + (ry + 8) + '" overflow="hidden">' + both + '</svg>'].map(function (x) { return '<g transform="rotate(' + a + ' 487 ' + y + ')">' + x + '</g>'; }); };
      var o1 = orbit(236, 50, 9, 3, 3.6), o2 = orbit(192, 56, 11, -9, 4.7), glow2 = function (x, y, q, o, cls) { return '<circle class="' + (cls || '') + '" cx="' + x + '" cy="' + y + '" r="' + q + '" fill="url(#cLamp)" opacity="' + o + '"/>'; };
      var lantern = g('apLamp', '<g class="answing" style="--x:487px;--y:130px;--a:4deg;animation-duration:4.6s">' + glow2(487, 212, 150, .8) + o1[0] + o2[0] + im('lamp') + o1[1] + o2[1] + '<g class="twinkle">' + glow2(487, 212, 92, .55) + '</g></g>');
      var green = function (x, y, r, i) { return '<g class="anblink" style="animation-delay:' + n(-i * .5) + 's"><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="url(#cGreen)"/></g>'; };
      out.far = actWait(actFish('fish-gold')) + '<g class="apBack">' + beam + jet + '</g><g class="apFar"' + own + ' ' + T + '>' + im('far') + lantern + '</g>';
      out.body = person(green(780, 201, 40, 0) + green(863, 190, 40, 2));
      out.near = '<g class="apNear"><g ' + T + '>' + im('near') + '<g class="anbeam"><rect x="770" y="586" width="200" height="66" rx="33" fill="url(#cJet)" opacity=".5"/>' + glow2(1046, 630, 96, .5) + glow2(1177, 620, 84, .5) + '</g></g>' + lamp([815, 740, 25], .5) + '</g>';
      // Everything hangs in the air: it sways about the middle of the ship, and only its light touches the sea.
      out.wl = [m, Y(560)]; out.box = [400, 2 * (22 - Y(560)) + 90]; out.front = ''; out.hang = Math.max(52, (out.fl[1] - (hand[1] + tip[1])) - out.wlf - 84);
      out.water = '<ellipse cx="' + m + '" cy="23" rx="' + (W + 11) + '" ry="7.500" fill="none" stroke="#86a5f2" stroke-width="1.600" opacity=".4"/><ellipse cx="' + m + '" cy="23" rx="' + W + '" ry="6" fill="#ffcf7a" opacity=".2"/><ellipse cx="' + m + '" cy="23" rx="' + (W - 14) + '" ry="4" fill="none" stroke="#ffe2a0" stroke-width="1.300" opacity=".5"/>'; out.fit = [.8, 6, 13];
    } else {
      out.far = actWait(actFish('fish-char').concat([['peng', 'star']], Object.keys(EXP_BOX).map(function (l) { return ['exp', l]; }))) + '<g class="apBack">' + back + smoke(1818, 176, 1) + '</g><g class="apFar"' + own + ' ' + T + '>' + im('far') + '</g>' + shine;
      var pup = g('apSeal', look([2236, 1368], -7, 10, g('apTail', im('tail'))) + im('seal') + look([1978, 1290], 5, 12, g('apSealh', im('sealh') + g('apSeall', im('seall') + smile([[1900, 1246], [1986, 1262]], 17, 8), ' opacity="0"'))));
      // Eyes shut: a line that hangs down (a blink, a wince) or one that arches up (laughing).
      var arcs = function (eyes, up) { return '<path d="' + eyes.map(function (e) { return 'M' + (e[0] - 19) + ' ' + (e[1] + (up ? 9 : 0)) + 'Q' + e[0] + ' ' + (e[1] + (up ? -21 : 17)) + ' ' + (e[0] + 19) + ' ' + (e[1] + (up ? 9 : 0)); }).join('') + '" fill="none" stroke="#2c1418" stroke-width="9" stroke-linecap="round"/>'; };
      out.body = '<g ' + T + '><g class="apAll" data-pic="ice">' + ICE_KIDS.map(function (d, i) { i++; return g('apKid' + i, g('ig-r' + i, im('rod' + i) + mark('tip' + i, d.tip[0], d.tip[1])) + im('kid' + i) + g('ig-h' + i, g('apHd' + i, im('head' + i) + g('apShut' + i, im('lids' + i) + arcs(d.eyes), ' opacity="0"') + g('apJoy' + i, im('lids' + i) + arcs(d.eyes, true), ' opacity="0"')))); }).join('') + pup + '</g>' +
        // The floats sit in the hole: whatever is below its water is not seen.
        '<svg x="850" y="640" width="700" height="842" viewBox="850 640 700 842" overflow="hidden">' + ICE_KIDS.map(function (d, i) { var cx = d.ring[0], cy = d.ring[1] + 46, q = cut['float' + (i + 1)]; return '<g transform="translate(' + cx + ' ' + (cy + 28) + ')"><g class="floatwake' + (i ? ' b2' : '') + '"><ellipse rx="96" ry="19" fill="none" stroke="#5f97f0" stroke-width="6" opacity=".6"/></g></g>' + g('ig-f' + (i + 1), '<circle cx="' + cx + '" cy="' + cy + '" r="54" fill="#c3cbf6"/>' + im('float' + (i + 1)) + mark('ring' + (i + 1), d.ring[0], d.ring[1] - 2)); }).join('') + '</svg>' +
        ICE_KIDS.map(function (d, i) { var w = [d.tip[0] - d.ring[0], d.tip[1] - d.ring[1]], l = Math.hypot(w[0], w[1]); return '<g class="ig-l' + (i + 1) + '" transform="translate(' + d.ring + ') rotate(' + n(Math.atan2(w[1], w[0]) * 180 / Math.PI) + ')">' + mark('la', n(l), 0) + mark('lb', 0, 0) + mark('lc', n(l / 2), i ? 14 : -14) + '<path d="M0 0Q' + n(l / 2) + ' ' + (i ? 14 : -14) + ' ' + n(l) + ' 0" fill="none" stroke="#eef0ff" vector-effect="non-scaling-stroke" style="stroke-width:calc(1.15px*var(--s,1))"/></g>' + liveLine('tip' + (i + 1), 'ring' + (i + 1), 'ig-l' + (i + 1), 1000, '#eef0ff'); }).join('') + im('lip') + '</g>';
      out.rod = ''; out.fl = [wx, 23]; out.fw = out.fh = out.wlf = 10; out.kids = true; out.box = [400, 560]; out.fit = [.64, -4, 1];
      var a = X(10), b = X(2350);
      out.water = '<ellipse cx="' + wx + '" cy="17" rx="168" ry="17" fill="none" stroke="#86a5f2" stroke-width="1.600" opacity=".42"/><ellipse cx="' + wx + '" cy="17" rx="160" ry="14" fill="#0a1230" opacity=".5"/>';
      out.front = '<path d="M' + a + ' 9Q' + n(a + 62) + ' 24 ' + n(wx - 10) + ' 25.500T' + b + ' 14" stroke="#86a5f2" stroke-width="1.600" fill="none" stroke-linecap="round" opacity=".7"/><path d="M' + n(wx - 105) + ' 33h50M' + n(wx - 20) + ' 38h44M' + n(wx + 70) + ' 32h36" stroke="#ffc46a" stroke-width="1.800" stroke-linecap="round" opacity=".4"/>';
    }
    return out;
  }
  /* What happens at the end of a line. Three casts make a round (three times --fc), and no two of them are alike: a quick one, one where something
     fights back before it gets away, and one where he only thinks he felt it. The rod, the float, the line and the lean are all springs: the round only
     says where each of them wants to be, and they get there in their own time, overshoot and tremble. Everybody has a round of their own (seed).
     Out of it come lists with 60 values a second: rod (degrees, down is +), lean (0 to -1), dip (0 to 1), up (0 in the water, 1 in the air), sw (how the
     float swings, radians), side (how far it is dragged about), sag (the belly of the line), look (degrees); and when things happen. */
  function fishRound(seed, T) {
    var x = seed * 7919 + 13, rnd = function () { x = (x * 16807) % 2147483647; return x / 2147483647; }, between = function (a, b) { return a + (b - a) * rnd(); }; rnd(); rnd(); rnd();
    var kinds = [[0, 1, 2], [1, 0, 2], [2, 1, 0], [0, 2, 1], [1, 2, 0]][seed % 5], share = [.29, .41, .30], sum = 0, at = 0, C = [], rings = [];
    kinds.forEach(function (k) { sum += share[k]; });
    kinds.forEach(function (k) {
      var len = T * share[k] / sum, e = at + len, c = { kind: k, back: e - 1.9, nib: [], jerk: [] }; at = e;
      c.off = c.back - between(2.3, 3.5) - (k === 1 ? .3 : 0); c.pull = k === 1 ? c.off - between(2.1, 2.7) : c.off; c.bite = c.pull - (k === 0 ? between(.75, 1.1) : k === 1 ? between(1, 1.4) : .16);
      for (var n = [2, 4, 3][k], w = c.bite - between(.5, .9); n > 0 && w > at - len + 1.2; n--) { c.nib.unshift([w, between(.35, 1)]); w -= rnd() < .45 ? between(.32, .6) : between(1, 2.3); }
      if (k === 1) for (w = c.pull + .3; w < c.off - .25; w += between(.27, .52)) c.jerk.push([w, between(.55, 1), rnd() < .5 ? -1 : 1]);
      C.push(c); rings.push([c.bite, .8], [c.off, 1.25], [c.back + .74, 1.15]); c.jerk.forEach(function (j) { rings.push([j[0], .9]); }); c.nib.forEach(function (j) { if (j[1] > .6) rings.push([j[0], .55]); });
    });
    rings.sort(function (a, b) { return a[0] - b[0]; });
    var N = Math.round(T * 60), dt = 1 / 60, o = { T: T, N: N, casts: C, rings: rings, rod: [], lean: [], dip: [], up: [], sw: [], side: [], sag: [], look: [] }, spring = function (f, z) { var v = 0, p = 0, w = 6.283 * f; return function (to, kick) { v += (kick || 0) + (w * w * (to - p) - 2 * z * w * v) * dt; p += v * dt; return p; }; };
    var rod = spring(2.15, .2), lean = spring(.95, .45), dip = spring(1.55, .17), side = spring(1.25, .3), sag = spring(2.3, .13), look = spring(.85, .6), th = 0, tv = 0, r1 = 0, r2 = 0, g1 = 9 * rnd(), ease = function (v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
    // Twice round: the first time only so that the end runs into the beginning.
    for (var i = 0; i < 2 * N; i++) {
      var t = (i % N) * dt, c = C[0]; for (var q = 1; q < 3; q++) if (t > C[q - 1].back + 1.9) c = C[q];
      var slow = 6.283 / T, R = .5 * Math.sin(t * slow * 9 + g1), Le = 0, D = 0, S = 0, G = 1 + .1 * Math.sin(t * slow * 11), H = 2.5 * Math.sin(t * slow * 5) - 3 * Math.max(0, Math.sin(t * slow * 7 + 2)), up = 0, shake = .6 * Math.sin(t * 25.7) + .4 * Math.sin(t * 41 + 1);
      c.nib.forEach(function (j) { if (t >= j[0] && t < j[0] + .15) { R += 5 * j[1]; D += .55 * j[1]; G -= .5 * j[1]; } if (t >= j[0] && t < j[0] + .7) H = 4; });
      if (t >= c.bite && t < c.pull) { R += 5 + 2.6 * shake; D = 1 + .3 * shake; G = .2; H = 6; S = .3 * shake; }
      if (t >= c.pull && t < c.off) { // it holds on: he pulls, it pulls back
        var jk = null; c.jerk.forEach(function (j) { if (t >= j[0]) jk = j; }); var hold = jk && t < jk[0] + .2;
        R = (hold ? -1 + 6 * jk[1] : -11) + 1.8 * shake; Le = hold ? -.45 : -1; D = hold ? 1.15 : .45; S = jk ? jk[2] * jk[1] : 0; G = .04; H = 1;
      }
      if (t >= c.off && t < c.back) { up = ease((t - c.off) / (c.kind === 1 ? .3 : .42)); R = c.kind === 2 ? -11 : -13; R += .8 * Math.sin((t - c.off) * 2.3); Le = t < c.off + .5 ? -1 : -.55; G = .12; H = t < c.off + .6 ? -8 : 5 + 2 * Math.sin((t - c.off) * 2.1); }
      if (t >= c.back) { var b = t - c.back; up = 1 - ease((b - .34) / .42); R = b < .36 ? -18 : b < .6 ? 6 : 0; Le = b < .4 ? -.95 : b < .75 ? .3 : 0; G = b < .5 ? .15 : 1.15; if (b >= .74 && b < .92) D = 1; H = b < .9 ? 2 : 0; }
      var a = rod(R), acc = ((a - r1) - (r1 - r2)) / dt / dt * .01745; r2 = r1; r1 = a;
      if (up > .02) { if (th === 0 && tv === 0) { th = .34; tv = -1.6; } tv += (-44 * Math.sin(th) - .8 * tv - .34 * Math.max(-90, Math.min(90, acc))) * dt; th += tv * dt; } else th = tv = 0;
      var v2 = [a, lean(Le), dip(D), up, th, side(S), sag(G), look(H)];
      if (i >= N) ['rod', 'lean', 'dip', 'up', 'sw', 'side', 'sag', 'look'].forEach(function (k, z) { o[k].push(v2[z]); });
    }
    // The moments worth drawing: many where something moves, few where it only waits.
    var busy = function (t) { return C.some(function (c) { return (t > c.bite - .2 && t < c.back + 2.6) || (t < c.back + 2.6 - T) || c.nib.some(function (j) { return t > j[0] - .08 && t < j[0] + 1.1; }); }); };
    o.at = [0]; for (var m = 0; m < N;) { m += busy(m * dt) ? 5 : 24; o.at.push(Math.min(N, m)); if (!busy((m - 24) * dt) && busy(m * dt) && m < N) o.at[o.at.length - 1] = m; }
    return o;
  }
  // The rest of the round, in the same time: the ripples, the bubbles over his head, the drops from the hook and the shadow of the float.
  function fishCss(o, key, second) {
    var pc = function (t) { return Math.max(0, Math.min(100, t / o.T * 100)).toFixed(3) + '%'; }, R = '', B = '', H = '', D = '', W = '', hide = 'opacity:0;transform:scale(.3)';
    o.rings.forEach(function (r, i) { var e = Math.min(r[0] + .95, (o.rings[i + 1] || [o.T])[0] - .02), u = (e - r[0]) / .95; if (u < .1) return; R += pc(r[0] - .015) + '{opacity:0;transform:scale(.4)}' + pc(r[0]) + '{opacity:.9;transform:scale(.4)}' + pc(e) + '{opacity:' + (.9 * (1 - u)).toFixed(2) + ';transform:scale(' + (.4 + 1.8 * r[1] * u).toFixed(2) + ')}'; });
    o.casts.forEach(function (c) {
      var b1 = c.kind === 2 ? c.bite - .05 : c.bite + .12, b2 = c.off + .3, h1 = c.off + (c.kind === 1 ? 1 : .75), h2 = c.back - .15;
      B += pc(b1) + '{' + hide + '}' + pc(b1 + .16) + '{opacity:1;transform:scale(1.16)}' + pc(b1 + .3) + '{opacity:1;transform:scale(1)}' + (c.kind === 1 ? c.jerk.map(function (j, i) { return j[0] > b1 + .5 && j[0] < b2 - .2 ? pc(j[0]) + '{opacity:1;transform:scale(1.13) rotate(' + (i % 2 ? 7 : -7) + 'deg)}' : ''; }).join('') : '') + pc(b2) + '{opacity:1;transform:scale(1)}' + pc(b2 + .2) + '{opacity:0;transform:scale(.85)}';
      H += pc(h1) + '{' + hide + '}' + pc(h1 + .18) + '{opacity:1;transform:scale(1.1)}' + pc(h1 + .32) + '{opacity:1;transform:scale(1)}' + pc(h2) + '{opacity:1;transform:scale(1)}' + pc(h2 + .2) + '{opacity:0;transform:scale(.85)}';
      [.55, .95, 1.5, 2.05].forEach(function (d) { var a = c.off + d; if (a > c.back - .5) return; D += pc(a) + '{opacity:0;transform:translateY(0)}' + pc(a + .03) + '{opacity:.9;transform:translateY(1px)}' + pc(a + .36) + '{opacity:.9;transform:translateY(38px)}' + pc(a + .38) + '{opacity:0;transform:translateY(38px)}'; });
      W += pc(c.off + .06) + '{opacity:1}' + pc(c.off + .22) + '{opacity:0}' + pc(c.back + .62) + '{opacity:0}' + pc(c.back + .78) + '{opacity:1}';
    });
    var rule = function (cls, name, body, first) { return '@keyframes ' + name + key + '{0%{' + first + '}' + body + '100%{' + first + '}}.ang-' + key + ' .' + cls + '{animation:' + name + key + ' ' + o.T + 's linear infinite}'; };
    if (second) return rule('floatwake.b2', 'fw2-', W, 'opacity:1');
    return rule('biteRing', 'fr-', R, 'opacity:0;transform:scale(.4)') + rule('bubble.bang', 'fo-', B, hide) + rule('bubble.huh', 'fq-', H, hide) + rule('drip', 'fd-', D, 'opacity:0;transform:translateY(0)') + rule('floatwake', 'fw-', W, 'opacity:1');
  }
  var FISH_CSS = {}, FISH_SEED = { captain: 1, raincoat: 2, gentleman: 3, fox: 4, ferryman: 5, boatman: 6, pirate: 7, wizard: 8, alien: 9 };
  /* The children fish side by side, each with a rod and a round of their own. The line runs from the tip of the rod to the float wherever both are, so its
     movement is worked out from theirs. */
  function iceTackle() {
    if (FISH_CSS.igloo) return FISH_CSS.igloo;
    var n = function (v) { return +v.toFixed(2); }, T = 3 * ANGLERS.igloo.move.t, css = '';
    var turn = function (at, d, x, y) { return '{transform:translate(' + n(at[0] + (x || 0)) + 'px,' + n(at[1] + (y || 0)) + 'px) rotate(' + n(d) + 'deg) translate(' + -at[0] + 'px,' + -at[1] + 'px)}'; };
    ICE_KIDS.forEach(function (d, i) {
      var o = fishRound(i ? 23 : 11, T), rod = '', head = '', flo = '', line = '', s = d.side, w0 = [d.tip[0] - d.ring[0], d.tip[1] - d.ring[1]], len = Math.hypot(w0[0], w0[1]); i++;
      o.at.forEach(function (m) {
        var z = m % o.N, t = (m / o.N * 100).toFixed(3), a = s * o.rod[z] * 1.15, r = a * Math.PI / 180, up = o.up[z], w8 = m / o.N * 6.283;
        var v = [d.tip[0] - d.hand[0], d.tip[1] - d.hand[1]], p = [d.hand[0] + v[0] * Math.cos(r) - v[1] * Math.sin(r), d.hand[1] + v[0] * Math.sin(r) + v[1] * Math.cos(r)];
        var x = d.ring[0] + 22 * o.side[z] * (1 - up) + (p[0] + 200 * Math.sin(o.sw[z] * .7) - d.ring[0]) * up, y = d.ring[1] + (4 * Math.sin(w8 * 13) + 34 * o.dip[z]) * (1 - up) + (p[1] + 200 * Math.cos(o.sw[z] * .7) - d.ring[1]) * up, w = [p[0] - x, p[1] - y];
        rod += t + '%' + turn(d.hand, a); flo += t + '%' + turn(d.ring, -o.sw[z] * 40 * up + (3 * Math.sin(w8 * 11) + 14 * o.side[z]) * (1 - up), x - d.ring[0], y - d.ring[1]);
        line += t + '%{transform:translate(' + n(x) + 'px,' + n(y) + 'px) rotate(' + n(Math.atan2(w[1], w[0]) * 180 / Math.PI) + 'deg) scale(' + (Math.hypot(w[0], w[1]) / len).toFixed(4) + ',' + (o.sag[z] * (1 - .6 * up)).toFixed(3) + ')}';
        head += t + '%' + turn(d.neck, s * o.look[z]);
      });
      css += i > 1 ? fishCss(o, 'igloo', true) : fishCss(o, 'igloo');
      [['r', rod], ['f', flo], ['l', line], ['h', head]].forEach(function (q) { css += '@keyframes ig' + q[0] + i + '{' + q[1] + '}.boatrock .ig-' + q[0] + i + '{animation:ig' + q[0] + i + ' ' + T + 's linear infinite}'; });
    });
    return (FISH_CSS.igloo = '<style>' + css + '</style>');
  }
  // The saucer flies as high as the picture allows: on a wide, low screen it comes down a little, so that it never leaves it.
  var ufoAt = null, ufo = null;
  function ufoLift() { var V = coastView(), u = V.w / (window.innerWidth || 1000); return Math.round(Math.max(70, Math.min(205, 616 - 104 - V.y - 64 * u))); }
  ['captain', 'pirate', 'wizard', 'igloo'].forEach(function (k) { ANGLERS[k] = newAngler(k); });
  Object.defineProperty(ANGLERS, 'alien', { get: function () { var l = ufoLift(); if (l !== ufoAt) { ufoAt = l; ufo = newAngler('alien', l); } return ufo; } });
  var ANGLER_ORDER = ['captain', 'raincoat', 'gentleman', 'fox', 'ferryman', 'boatman', 'pirate', 'wizard', 'igloo', 'alien'];
  /* The float and the line. The line hangs between the float and the rod's tip, wherever the rocking, the lean and the rod have taken it, so its movement
     is worked out from theirs (the rocking is in the stylesheet: four quarters of --fc, back and forth). */
  function anglerTackle(a, key) {
    if (a.kids) return { css: key ? iceTackle() : '', charms: '', art: '' };
    var hand = a.hand || [10, -30];
    // F: where the water cuts the float. K: its ring, where the line is tied.
    var n = function (v) { return +v.toFixed(2); }, F = a.fl, T = [hand[0] + a.tip[0], hand[1] + a.tip[1]], K = [F[0], F[1] - a.wlf], v = [T[0] - K[0], T[1] - K[1]];
    var LEN = Math.hypot(v[0], v[1]), ANG = Math.atan2(v[1], v[0]), R = Math.ceil(LEN) + 4, css = '', H = a.fh, dip = a.wlf * .8;
    var anim = function (p) { return key ? ' style="animation-name:' + p + key + '"' : ''; };
    if (key) {
      var ease = function (x) { x = Math.max(0, Math.min(1, x)); var lo = 0, hi = 1, m = x; for (var i = 0; i < 18; i++) { m = (lo + hi) / 2; var q = 3 * (1 - m) * (1 - m) * m * 0.42 + 3 * (1 - m) * m * m * 0.58 + m * m * m; if (q < x) lo = m; else hi = m; } return 3 * (1 - m) * m * m + m * m * m; };
      var turn = function (p, c, d) { d *= Math.PI / 180; var x = p[0] - c[0], y = p[1] - c[1], co = Math.cos(d), si = Math.sin(d); return [c[0] + x * co - y * si, c[1] + x * si + y * co]; };
      var line = '', bob = '', bend = '', lean2 = '', m = a.move, o = fishRound(FISH_SEED[key] || 1, 3 * m.t), hang = a.hang || Math.min(52, a.reel || 92 - H), still = Math.min(1, 52 / hang), sways = a.charms.map(function () { return ''; }), lags = [], lag = 0, spin = 0, was = 0;
      var rock = function (sec) { var half = Math.floor(sec / (m.t / 4) + 1e-9), u = ease(sec / (m.t / 4) - half); return half % 2 ? 1 - u : u; };
      // What dangles from the rod swings after it, a moment late.
      for (var z2 = 0; z2 < 2 * o.N; z2++) { var z = z2 % o.N, tl = o.rod[z] + m.lean * o.lean[z] + m.rock * (2 * rock(z / 60) - 1), hs = 1 / 60; if (z2) for (var y2 = 0; y2 < 2; y2++) { spin += (-46 * lag - 1.7 * spin - (tl - was) / hs * 5.5) * hs / 2; lag += spin * hs / 2; } was = tl; lags[z] = lag; }
      if (!FISH_CSS[key + a.tip]) {
        o.at.forEach(function (g) {
          var z = g % o.N, sec = g / 60, t = (g / o.N * 100).toFixed(3) + '%', u = rock(sec % (3 * m.t)), w8 = g / o.N * 6.283, up = o.up[z];
          var p = turn(T, hand, o.rod[z]); p = turn(p, a.seat, m.lean * o.lean[z]); p = turn(p, a.wl, m.rock * (2 * u - 1)); p[1] += m.bob * (1 - 2 * u);
          // In the water, and hanging from the rod: the float goes from one to the other and back.
          var dy = .8 * Math.sin(w8 * 13) + dip * o.dip[z], dx = 7 * o.side[z], sw = o.sw[z] * still, rh = -sw * 180 / Math.PI, rw = 4 * Math.sin(w8 * 11 + 1) + 15 * o.side[z], rot = rw + (rh - rw) * up, kh = [p[0] + hang * Math.sin(sw), p[1] + hang * Math.cos(sw)];
          // It turns about its ring in the air, and about the waterline in the sea.
          var kw = turn([F[0] + dx, F[1] + dy - a.wlf], [F[0] + dx, F[1] + dy], rw), k = [kw[0] + (kh[0] - kw[0]) * up, kw[1] + (kh[1] - kw[1]) * up - (o.casts.some(function (c) { return sec > c.back && sec < c.back + 1.2; }) ? 26 * Math.sin(Math.PI * up) : 0)];
          var w = [p[0] - k[0], p[1] - k[1]], ang = Math.atan2(w[1], w[0]) * 180 / Math.PI;
          line += t + '{transform:translate(' + n(k[0] - K[0]) + 'px,' + n(k[1] - K[1]) + 'px) rotate(' + n(ang) + 'deg) scale(' + (Math.hypot(w[0], w[1]) / LEN).toFixed(4) + ',' + o.sag[z].toFixed(3) + ')}';
          bob += t + '{transform:translate(' + n(k[0] - K[0]) + 'px,' + n(k[1] - K[1]) + 'px) rotate(' + n(rot) + 'deg)}';
          bend += t + '{transform:rotate(' + n(o.rod[z]) + 'deg)}'; lean2 += t + '{transform:rotate(' + n(m.lean * o.lean[z]) + 'deg)}';
          var tilt = o.rod[z] + m.lean * o.lean[z] + m.rock * (2 * u - 1); sways.forEach(function (_, q) { sways[q] += t + '{transform:rotate(' + n(-tilt + lags[z] * (1 - q * .15)) + 'deg)}'; });
        });
        var own = function (cls, name) { return '.ang-' + key + ' .' + cls + '{animation:' + name + '-' + key + ' ' + o.T + 's linear infinite}'; };
        FISH_CSS[key + a.tip] = '<style>@keyframes fl-' + key + '{' + line + '}@keyframes fb-' + key + '{' + bob + '}@keyframes rb-' + key + '{' + bend + '}@keyframes le-' + key + '{' + lean2 + '}' + sways.map(function (x, q) { return '@keyframes ch' + q + '-' + key + '{' + x + '}'; }).join('') + own('rodbend', 'rb') + own('lean', 'le') + '.ang-' + key + ' :is(.floatbob,.fishline,.charm){animation-duration:' + o.T + 's}' + fishCss(o, key) + '</style>';
      }
      css = FISH_CSS[key + a.tip];
    }
    var y = F[1], bx = v[0] * .42 + v[1] * .03, by = v[1] * .52, co = Math.cos(-ANG), si = Math.sin(-ANG), rx = n(Math.max(11, a.fw * .5 + 4)), ry = n(rx * .3), W = 260, up = 240, box = Math.max(a.fw, H + 26) + 4;
    return { css: css,
      // The charms sit in the rod's own group, measured from the hand.
      charms: a.charms.map(function (c, q) { return '<g transform="translate(' + c.at[0] + ' ' + c.at[1] + ')"><g class="charm"' + anim('ch' + q + '-') + '><rect x="' + -c.len + '" y="' + -c.len + '" width="' + 2 * c.len + '" height="' + 2 * c.len + '" fill="none"/>' + c.art + '</g></g>'; }).join(''),
      art:
      '<g transform="translate(' + n(F[0]) + ' ' + n(y) + ')"><g class="floatwake"><ellipse rx="' + n(rx * 1.7) + '" ry="' + n(ry * 1.7) + '" fill="none" stroke="#86a5f2" stroke-width="1.300" opacity=".45"/><ellipse rx="' + rx + '" ry="' + ry + '" fill="#0a1230" opacity=".5"/>' + (a.glow ? '<path d="M-6 ' + n(ry + 4) + 'h12M-4 ' + n(ry + 7.500) + 'h7" stroke="#ffc46a" stroke-width="1.800" stroke-linecap="round" opacity="' + n(a.glow * .7) + '"/>' : '') + '</g></g>' +
      '<svg x="' + n(F[0] - W + 60) + '" y="' + n(y - up) + '" width="' + W + '" height="' + up + '" viewBox="0 0 ' + W + ' ' + up + '" overflow="hidden"><g transform="translate(' + (W - 60) + ' ' + n(up - a.wlf) + ')"><g class="floatbob"' + anim('fb-') + '><rect x="' + n(-box) + '" y="' + n(-box) + '" width="' + n(2 * box) + '" height="' + n(2 * box) + '" fill="none"/>' + mark('ring', 0, 0) +
        (a.glow ? '<circle cy="' + n(H * .58) + '" r="' + n(Math.max(a.fw, H) * .78) + '" fill="url(#cLamp)" opacity="' + a.glow + '"/>' : '') +
        '<g transform="translate(0 ' + n(H - 2.500) + ')"><path d="M0 0V6" stroke="#e6ecff" stroke-width=".900" opacity=".9"/><path d="M0 6V11.500Q0 14.500 2.700 14.500Q5.200 14.500 5.200 11.700L3.600 12.800" stroke="#dfe6f5" stroke-width="1.300" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path class="drip" d="M0 16q-1.700 2.600 0 3.600q1.700 -1 0 -3.600Z" fill="#bcd0ff"/></g>' + a.float + '</g></g></svg>' +
      '<g transform="translate(' + n(K[0]) + ' ' + n(K[1]) + ')"><g class="fishline"' + anim('fl-') + (key ? '' : ' transform="rotate(' + n(ANG * 180 / Math.PI) + ')"') + '><rect x="' + -R + '" y="' + -R + '" width="' + 2 * R + '" height="' + 2 * R + '" fill="none"/>' + mark('la', n(LEN), 0) + mark('lb', 0, 0) + mark('lc', n(bx * co - by * si), n(bx * si + by * co)) + '<path d="M' + n(LEN) + ' 0Q' + n(bx * co - by * si) + ' ' + n(bx * si + by * co) + ' 0 0" stroke="#e6ecff"' + (key ? ' vector-effect="non-scaling-stroke" style="stroke-width:calc(1.3px*var(--s,1))"' : ' stroke-width="1.300"') + ' fill="none" opacity=".9"/></g></g>' + (key ? liveLine('tip', 'ring', 'fishline', 100, '#e6ecff') : '') +
      '<g transform="translate(' + n(F[0]) + ' ' + n(y) + ')"><g class="floatwake"><path d="M' + -rx + ' -.600Q0 ' + n(ry * 1.500) + ' ' + rx + ' -.600" stroke="#86a5f2" stroke-width="1.400" fill="none" stroke-linecap="round" opacity=".8"/><path d="M' + n(-rx * .55) + ' .600Q0 ' + n(ry * .75) + ' ' + n(rx * .55) + ' .600" stroke="#cfdcff" stroke-width="1.100" fill="none" stroke-linecap="round" opacity=".6"/></g>' + (key ? '<ellipse class="biteRing" rx="' + rx + '" ry="' + ry + '" fill="none" stroke="#dfe6ff" stroke-width="1.500"/>' : '') + '</g>' };
  }
  /* The line is drawn anew for every picture, from the very tip of the rod to the ring of the float as they are at that moment; the animated line of the
     stylesheet only says how far it sags (and is what shows until the first picture is drawn). */
  function anglerLines(host, still) {
    var at = function (e) { var b = e.getBoundingClientRect(); return [(b.left + b.right) / 2, (b.top + b.bottom) / 2]; }, lines = [].slice.call(host.querySelectorAll('.liveline')).map(function (g) {
      var k = g.getAttribute('data-l').split(','), guide = host.querySelector('.' + k[2]), one = function (c, el) { return (el || host).querySelector('.' + c); };
      return { n: +g.getAttribute('data-n'), p: g.querySelector('path'), tip: one(k[0]), ring: one(k[1]), a: guide && one('la', guide), b: guide && one('lb', guide), c: guide && one('lc', guide), o: one('l0', g), u: one('l1', g), old: guide && guide.querySelector('path') };
    }).filter(function (l) { return l.tip && l.ring && l.c; }), last = 0;
    if (!lines.length) return;
    /* Everything the two ends hang on (the boat, the lean, the rod, the float) is moved on by this very clock, together with the line: left to itself the browser may
       move them on the graphics card, a moment ahead of the page, and the line would trail behind a float that is pulled up. */
    var chain = [], held = [], lost = 0, seen = -1; lines.forEach(function (l) { [l.tip, l.ring, l.a].forEach(function (e) { for (e = e.parentNode; e && e !== host; e = e.parentNode) if (chain.indexOf(e) < 0) chain.push(e); }); });
    var adopt = function (now) { chain.forEach(function (e) { if (e.getAnimations) e.getAnimations().forEach(function (a) { if (a._mine || a.playState === 'finished') return; a._mine = true; held.push({ a: a, t: (a.currentTime || 0) - now + lost, end: a.effect.getComputedTiming().endTime }); a.pause(); }); }); };
    var move = function (now) { held = held.filter(function (h) { var t = now - lost + h.t; if (t >= h.end) { try { h.a.cancel(); } catch (e) {} return false; } h.a.currentTime = t; return true; }); };
    var draw = function () {
      // First everything is measured, then everything is written.
      lines.map(function (l) {
        var o = at(l.o), u = at(l.u), vx = (u[0] - o[0]) / l.n, vy = (u[1] - o[1]) / l.n, ka = (vx + vy) / 2, kb = (vy - vx) / 2, kk = ka * ka + kb * kb || 1, T = at(l.tip), R = at(l.ring), A = at(l.a), B = at(l.b), C = at(l.c), f = function (x, y) { x -= o[0]; y -= o[1]; return ((x * ka + y * kb) / kk).toFixed(2) + ' ' + ((y * ka - x * kb) / kk).toFixed(2); };   // the group itself may be tilted (the floe rocks)
        return 'M' + f(T[0], T[1]) + 'Q' + f((T[0] + R[0]) / 2 + C[0] - (A[0] + B[0]) / 2, (T[1] + R[1]) / 2 + C[1] - (A[1] + B[1]) / 2) + ' ' + f(R[0], R[1]);
      }).forEach(function (d, i) { var l = lines[i]; l.p.setAttribute('d', d); if (l.old) { l.p.setAttribute('stroke-width', (l.n === 100 ? 1.3 : 1.15 * l.n / 132).toFixed(2)); l.old.style.visibility = 'hidden'; l.old = null; } });
    };
    draw();
    (function tick(now) {
      if (!host.contains(lines[0].p) || !host.isConnected) return; requestAnimationFrame(tick);
      // Behind an open window everything holds still; where nothing moves by itself, a look now and then is enough.
      var quiet = still(); if (quiet && last) { lost += now - (tick.was || now); tick.was = now; if (now - last < 1000) return; }
      if (reduced && now >= anglerUntil && last && now - last < 500) return;
      tick.was = last = now || 1; if (!quiet && now) { if (seen !== anglerUntil) { seen = anglerUntil; adopt(now); } move(now); } draw();
    })(0);
  }
  // A still picture of one of them, for the menu. The key keeps the gradient names apart.
  function anglerPicture(key) {
    var a = key === 'alien' ? newAngler('alien', 44) : ANGLERS[key], g = 'ag-' + key, h = a.hand || [10, -30], z = a.fit || [1, 0, 0];
    return '<svg viewBox="-138 -122 292 158" aria-hidden="true"><defs><radialGradient id="' + g + '"><stop offset="0" stop-color="#ffc46a" stop-opacity=".8"/><stop offset="1" stop-color="#ffc46a" stop-opacity="0"/></radialGradient><linearGradient id="' + g + 's" x2="0" y2="1"><stop offset="0" stop-color="#0c2170"/><stop offset="1" stop-color="#2344b4"/></linearGradient></defs>' +
      '<rect x="-138" y="-122" width="292" height="158" fill="url(#' + g + 's)"/><path d="M-138 -36Q-112 -56-92 -46Q-70 -64-48 -46Q-20 -58 4 -44Q34 -60 56 -44Q84 -62 108 -44Q130 -56 154 -46V-6H-138Z" fill="#133184"/><rect x="-138" y="-14" width="292" height="50" fill="#1b3c9f"/><path d="M-120 -4H-70M60 -2H120M-90 31H-20M70 29H130" stroke="#5b7ad6" stroke-width="1.400" stroke-linecap="round" opacity=".6"/><g transform="translate(' + z[1] + ' ' + z[2] + ') scale(' + z[0] + ')">' +
      (a.water + a.far + (a.legs || '') + a.rod + '<g transform="translate(' + h[0] + ' ' + h[1] + ')">' + anglerTackle(a).charms + '</g>' + a.body + a.near + a.front + anglerTackle(a).art).replace(/url\(#cLamp\)/g, 'url(#' + g + ')').replace(/(url\(#|id=")(cGem|cUfo|cGreen)/g, '$1' + g + '$2') + '</g></svg>';
  }
