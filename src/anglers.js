  /* Who is out fishing on the coast. Each one is drawn round (0, 0), the middle of the boat, with the waterline near y = 14 and
     the upper hand on the rod at (10, -30). Parts: far (behind the person), body (leans back on a strike, with the rod),
     near (the side of the hull and anything on it), water (the waterline) and rod colours. */
  var ANGLERS = (function () {
    var OUT = '#23140f';
    var P = function (d, f, x) { return '<path d="' + d + '" fill="' + f + '"' + (x ? ' ' + x : '') + '/>'; },
      // A shape with the soft dark outline all of them share.
      O = function (d, f, w, c) { return '<path d="' + d + '" fill="' + f + '" stroke="' + (c || OUT) + '" stroke-width="' + (w || .9) + '" stroke-linejoin="round" stroke-linecap="round"/>'; },
      L = function (d, c, w, x) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + (w || 1) + '" stroke-linecap="round" stroke-linejoin="round"' + (x ? ' ' + x : '') + '/>'; },
      C = function (x, y, r, f, e) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (e ? ' ' + e : '') + '/>'; },
      glow = function (x, y, r) { return C(x, y, r, 'url(#cLamp)'); },
      at = function (x, y, s, r) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')' + (r ? ' rotate(' + r + ')' : '') + '">'; };
    // Traced layers, placed so that the upper hand lands on (10, -30).
    var art = function (hx, hy, s) { return function () { var o = '<g transform="translate(10 -30) scale(' + (s / 2.5).toFixed(4) + ') translate(' + -hx * 1.525 + ' ' + -hy * 1.525 + ')">'; for (var i = 0; i < arguments.length; i++) o += ANGLER_ART[arguments[i]]; return o + '</g>'; }; };
    // Lit glass: a warm pane with a bright heart.
    var flame = function (x, y, k) { return C(x, y, 4.6 * k, '#ffe27a') + C(x, y, 3 * k, '#fff3b8') + C(x, y, 1.500 * k, '#fffdf0'); };
    var bloom = function (x, y, r, col, mid, turn) { var s = at(x, y, r / 10, turn || 0), i; for (i = 0; i < 5; i++) s += '<ellipse cx="0" cy="-5.600" rx="4.300" ry="5" fill="' + col + '" stroke="#5a1f3c" stroke-width=".9" transform="rotate(' + i * 72 + ')"/>'; for (i = 0; i < 5; i++) s += '<ellipse cx="0" cy="-5.600" rx="4.100" ry="4.800" fill="' + col + '" transform="rotate(' + i * 72 + ')"/><path d="M0 -3V-6.500" stroke="#fff" stroke-opacity=".5" stroke-width="1" stroke-linecap="round" transform="rotate(' + i * 72 + ')"/>'; return s + C(0, 0, 3, mid || '#ffc93f', 'stroke="#b8701c" stroke-width=".7"') + '</g>'; };
    var leaf = function (x, y, s, r, c) { return at(x, y, s, r) + O('M0 0Q-7 -6 0 -15Q7 -6 0 0Z', c || '#4f9a56', .9, '#173322') + L('M0 -1V-11', '#a7d98c', .8) + '</g>'; };
    var water = function (x, y, w) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + (w + 13) + '" ry="7.500" fill="none" stroke="#7f9bea" stroke-width="1.600" opacity=".45"/><ellipse cx="' + x + '" cy="' + (y + .5) + '" rx="' + (w + 2) + '" ry="6" fill="#0a1230" opacity=".75"/>'; };
    var out = {}, A;

    A = art(478, 215, .37);
    out.captain = { name: 'Old captain', boat: 'Varnished launch', rod: ['#5a2f1a', '#8a4a26'], water: water(-14, 17, 74),
      far: P('M-90 -18Q-30 -4 10 -4Q46 -6 64 -20L60 2H-80Z', '#3a1a10') + glow(-61, -39, 32) + A('capSeat') +
        // A plain square post and beam, with a brass ship's lantern.
        O('M-88.500 -8V-71H-82V-8Z', '#7a4424') + P('M-88 -8V-70.500H-86.300V-8Z', '#a9653a') + O('M-82 -51L-68 -65H-63.500L-82 -46.500Z', '#5e3219') + O('M-91 -70.500H-53V-64.500H-91Z', '#8a4e2a') + P('M-90.500 -70H-53.500V-68.300H-90.500Z', '#b87444') + O('M-90 -73.500H-80.500V-70.500H-90Z', '#d9a94e') + C(-85.200, -67.500, .9, '#f0c65a') + C(-85.200, -48.500, .9, '#f0c65a') + C(-56, -67.300, .9, '#f0c65a') +
        L('M-61 -64.500V-59.500', OUT, 2.200) + L('M-61 -64.500V-59.500', '#d9a94e', 1.100) + O('M-64 -57Q-64 -59.800-61 -59.800Q-58 -59.800-58 -57Z', '#c98f35') + O('M-69 -52.500L-66 -57H-56L-53 -52.500Z', '#d9a94e') + O('M-68 -52.500H-54V-32H-68Z', '#ffc64a') + flame(-61, -42, 1) + L('M-64.700 -52V-32.500M-57.300 -52V-32.500', '#9a6a22', 1.300) + O('M-69.500 -33H-52.500V-29H-69.500Z', '#d9a94e') + P('M-69 -32.500H-53V-31.300H-69Z', '#f6d684'),
      body: A('capBody'), near: A('capNear') };

    A = art(502, 208, .4);
    out.raincoat = { name: 'Girl in the raincoat', boat: 'Pram dinghy', rod: ['#5a2f1a', '#8a4a26'], water: water(-19, 15, 64),
      far: P('M-96 -16Q-20 -5 10 -5Q46 -6 62 -20L56 4H-86Z', '#3f2415') + glow(-54, -37, 34) + A('girlStuff') +
        // One giant pink flower, bowing over under its own lantern.
        L('M-86 -8Q-95 -34-88 -56Q-82 -74-64 -78', '#173322', 6.200) + L('M-86 -8Q-95 -34-88 -56Q-82 -74-64 -78', '#3f8a4c', 4.600) + L('M-87.300 -10Q-95.800 -34-89 -55Q-83.500 -72-67 -77', '#8fd07a', 1.200) +
        leaf(-90, -34, 1.150, -62, '#4f9a56') + leaf(-88.500, -46, 1, 58, '#63b065') + leaf(-90, -24, .95, 66, '#4f9a56') +
        L('M-55 -72V-55', OUT, 1.800) + L('M-55 -72V-55', '#e8c98a', .9) +
        [[-24, '#d94f92'], [24, '#d94f92'], [-52, '#e86aa8'], [52, '#e86aa8'], [0, '#ff8fc4']].map(function (q) { return '<g transform="translate(-57 -84) rotate(' + (q[0] - 8) + ')">' + O('M0 -1Q-11 6-8.500 19Q-4 25 0 24Q4 25 8.500 19Q11 6 0 -1Z', q[1], 1, '#5a1f3c') + L('M0 5V17', '#ffd0e6', 1.200, 'opacity=".7"') + '</g>'; }).join('') +
        O('M-67.500 -79Q-66 -91-56.500 -91.500Q-47 -91-46.500 -80Q-51 -76-56.500 -78Q-62 -75.500-67.500 -79Z', '#3f8a4c', .9, '#173322') + L('M-62.500 -80Q-61 -87-57 -88.500', '#8fd07a', 1.200) +
        O('M-60.500 -52Q-60.500 -55.500-55 -55.500Q-49.500 -55.500-49.500 -52Z', '#d94f92', .9, '#5a1f3c') + O('M-60.500 -52H-49.500Q-45 -47-45 -40Q-45 -32-50 -29H-60Q-65 -32-65 -40Q-65 -47-60.500 -52Z', '#ffc64a') + flame(-55, -40, 1.100) + L('M-58.500 -51.500Q-62 -40-58.500 -29.500M-51.500 -51.500Q-48 -40-51.500 -29.500', '#d94f92', 1.200) + O('M-61.500 -30.500H-48.500L-50 -26.500H-60Z', '#d94f92', .9, '#5a1f3c') +
        '<g class="twinkle">' + C(-36, -62, 1.700, '#ffe27a') + C(-101, -52, 1.500, '#ffe27a') + '</g><g class="twinkle b">' + C(-38, -34, 1.400, '#fff2a8') + '</g>',
      body: A('girlBody'),
      near: A('girlNear') + leaf(-98, -12, .9, -70) + leaf(-72, -9, .9, 72) + leaf(-86, -14, .8, -12, '#63b065') + bloom(-95, -16, 6.800, '#ff7fb8') + bloom(-81, -16.500, 6, '#b98cff', '#ffe27a', 20) + bloom(-69, -10, 5, '#ff9a5c', '#fff2a8', 40) + bloom(-88, -8, 4.600, '#ffd84f', '#e8743c', 10) +
        bloom(-62.800, 6.300, 8.600, '#ff7fb8') + bloom(36.300, 6.700, 8.600, '#ff7fb8', '#ffc93f', 15) + bloom(-38, 8, 4.200, '#ffd84f', '#e8743c') + bloom(14, 8.500, 4.200, '#b98cff', '#ffe27a', 25) + bloom(-13, 9, 5.400, '#ff9ccf', '#ffc93f', 36) };

    A = art(500, 224, .395);
    out.gentleman = { name: 'Gentleman angler', boat: 'Slim canoe', rod: ['#4a2818', '#7a4426'], water: water(-13, 15, 74),
      far: P('M-72 -12Q-40 -3 0 -3Q34 -3 52 -10L46 4H-66Z', '#5a321a') + glow(-54, -46, 34) + A('gentBack', 'gentStuff') +
        // A Victorian street lamp in black iron with gilt collars.
        O('M-83.500 -4L-81.500 -14H-74.500L-72.500 -4Z', '#2b2f3b', .9, '#0d0f16') + O('M-80 -14V-80H-76V-14Z', '#353a49', .9, '#0d0f16') + L('M-79 -15V-79', '#6b7389', .8) + [-15, -32, -70].map(function (y) { return O('M-82 ' + (y - 1.600) + 'H-74V' + (y + 1.600) + 'H-82Z', '#e0ad4a', .8, '#0d0f16'); }).join('') +
        O('M-80.500 -80Q-81 -85-78 -89Q-75 -85-75.500 -80Z', '#e0ad4a', .8, '#0d0f16') +
        L('M-76 -73H-51', '#0d0f16', 3.600) + L('M-76 -73H-51', '#414759', 2.200) + L('M-75 -54Q-63 -56-61 -65Q-60.500 -71-65 -70.500Q-68 -69-66 -66.500M-52 -73Q-47 -73-47 -77Q-48 -80-51 -78.500', '#0d0f16', 2.900) + L('M-75 -54Q-63 -56-61 -65Q-60.500 -71-65 -70.500Q-68 -69-66 -66.500M-52 -73Q-47 -73-47 -77Q-48 -80-51 -78.500', '#414759', 1.600) +
        L('M-54 -72V-67', '#0d0f16', 2) + C(-54, -66.500, 1.700, '#e0ad4a', 'stroke="#0d0f16" stroke-width=".8"') + O('M-57.500 -61Q-57.500 -65.500-54 -65.500Q-50.500 -65.500-50.500 -61Z', '#353a49', .9, '#0d0f16') + O('M-64 -53.500Q-62 -60-57.500 -61H-50.500Q-46 -60-44 -53.500Z', '#353a49', .9, '#0d0f16') + L('M-61.500 -55Q-60 -59-57 -60', '#6b7389', .9) + O('M-65 -54.500H-43V-51.500H-65Z', '#e0ad4a', .8, '#0d0f16') +
        O('M-63 -51.500H-45L-48.500 -31H-59.500Z', '#ffc64a', .9, '#0d0f16') + flame(-54, -42, 1.050) + L('M-57 -51L-56 -31.500M-51 -51L-52 -31.500', '#2b2f3b', 1.200) + O('M-61 -31.500H-47L-49 -27.500H-59Z', '#353a49', .9, '#0d0f16') + O('M-56 -27.500H-52L-54 -23Z', '#e0ad4a', .8, '#0d0f16'),
      body: A('gentBody'), near: A('gentNear') };

    A = art(470, 225, .385);
    out.fox = { name: 'Little fox', boat: 'Walnut shell', rod: ['#4a2818', '#7a4426'], water: water(-26, 18, 48),
      far: P('M-92 -16Q-40 -5 -16 -5Q16 -6 36 -18L24 4H-80Z', '#5a321a') + glow(-60, -39, 32) + A('foxBack', 'foxLamp') + '<g class="twinkle">' + C(-62, -44, 1.300, '#fff8d0') + C(-40, -37, 1.700, '#ffe27a') + '</g><g class="twinkle b">' + C(-55, -36, 1.300, '#fff8d0') + C(-97, -48, 1.600, '#ffe27a') + '</g>',
      body: A('foxBody'), near: A('foxNear') };

    A = art(572, 224, .38); var F = art(520, 219, .343);
    out.ferryman = { name: 'Night ferryman', boat: 'Moonlit gondola', rod: ['#2c2a62', '#4a4890'], ring: '#8f8fc4', water: water(-16, 10.500, 70),
      far: glow(-66, -46, 40) + A('gonLamp') + P('M-84 -24Q-40 -8 0 -8Q36 -9 66 -28L56 0H-70Z', '#120f28'), body: F('ferryBody') + P('M-6 -36Q-14 -42-12.500 -50Q-10 -58.500 0 -58.500Q8.500 -57.500 9.500 -49Q9.500 -45 7.500 -43Q7 -36.500 1 -35.500Q-3 -34.800-6 -36Z', '#0d0c26') + L('M-11 -24Q-9 -18-2 -18.500Q4 -20 7 -24M-14 -31Q-9 -33-5 -32', '#6460b8', 1.100), near: A('gonNear') };

    A = art(530, 326, .42);
    out.boatman = { name: 'Boatman and dog', boat: 'Cabin tug', rod: ['#5a2f1a', '#8a4a26'], water: water(-20, 11.500, 82),
      far: P('M-118 -20Q-30 -8 20 -10Q60 -14 80 -24L70 4H-108Z', '#4a2a18') +
        // The wheelhouse, tall enough to stand up in, with a proper lantern on its wall.
        at(-56, -128, 1) + '<path d="M0 0Q-6 -5-1 -10Q5 -15-1 -21" fill="none" stroke="#c6d2ff" stroke-width="6" stroke-linecap="round" opacity=".35"/></g>' + O('M-62 -104V-122H-49V-100Z', '#1f2a4c') + P('M-61.500 -104V-121.500H-58V-104Z', '#3b4a7a') + O('M-64 -126H-47V-121H-64Z', '#f0b545') +
        O('M-108 -12V-92L-77 -103V-14Z', '#e2c7a0') + O('M-77 -12V-103L-36 -92V-12Z', '#f6e4c4') + L('M-107 -32L-77.500 -30M-76.500 -30H-36.500M-107 -72L-77.500 -74M-76.500 -86H-36.500', '#c9a97c', .8) + glow(-93, -57, 30) +
        O('M-119 -84L-81 -112L-74 -112L-28 -92L-29 -85.500L-76 -103L-117 -78Z', '#b3262b') + P('M-118 -84L-81 -111.500L-74 -111.500L-28.500 -92L-28.800 -89.500L-76 -107.500L-117.500 -81.500Z', '#dc4038') + L('M-100 -97L-98.500 -90M-58 -104.500L-58.500 -97.500M-43 -98L-43.500 -92', '#8a1a22', .9) +
        O('M-69 -80H-43V-49H-69Z', '#7a4424') + P('M-66 -77H-46V-52H-66Z', '#ffd35c') + P('M-66 -77H-56L-66 -62Z', '#fff0a8') + L('M-56 -77V-52M-66 -64.500H-46', '#7a4424', 2.200) + O('M-71 -50H-41V-46H-71Z', '#8a4e2a') +
        O('M-96.500 -84H-88.500V-73H-96.500Z', '#2b2f3b') + C(-94.700, -82, .7, '#e0ad4a') + C(-90.300, -82, .7, '#e0ad4a') + L('M-92.500 -76Q-101 -79-101 -72Q-99 -68.500-92.500 -69V-66', OUT, 3) + L('M-92.500 -76Q-101 -79-101 -72Q-99 -68.500-92.500 -69V-66', '#4a5062', 1.500) +
        O('M-101 -60L-95.500 -66H-89.500L-84 -60Z', '#d9a94e') + O('M-100 -60H-85L-87 -41H-98Z', '#ffc64a') + flame(-92.500, -51, 1.100) + L('M-95.700 -59.500L-95 -41.500M-89.300 -59.500L-90 -41.500', '#7a5218', 1.200) + O('M-100.500 -42H-84.500V-38H-100.500Z', '#d9a94e') + P('M-100 -41.500H-85V-40.300H-100Z', '#f6d684') +
        '<g transform="translate(1 3.500)">' + A('tugDog') + '</g>',
      body: A('tugBody'), near: A('tugNear') };
    return out;
  })();
  var ANGLER_ORDER = ['captain', 'raincoat', 'gentleman', 'fox', 'ferryman', 'boatman'];
  // The rod, from the upper hand outwards. It sits behind the hands.
  function anglerRod(a) {
    var c = a.rod, g = a.ring || '#f0c65a';
    return '<path d="M-1 .6L62 -37.200" stroke="#1c100c" stroke-width="3.800" stroke-linecap="round"/><path d="M58 -34.800L110 -66" stroke="#1c100c" stroke-width="2.600" stroke-linecap="round"/><path d="M58 -34.800L110 -66" stroke="' + c[1] + '" stroke-width="1.500" stroke-linecap="round"/><path d="M-1 .6L62 -37.200" stroke="' + c[1] + '" stroke-width="2.500" stroke-linecap="round"/><path d="M-1 .6L17 -10.200" stroke="' + c[0] + '" stroke-width="2.900" stroke-linecap="round"/>' +
      '<g fill="#1c100c" stroke="' + g + '" stroke-width="1.300"><circle cx="38" cy="-21.200" r="1.900"/><circle cx="66" cy="-38" r="1.700"/><circle cx="89" cy="-51.800" r="1.500"/><circle cx="110" cy="-66" r="1.200"/></g>';
  }
  function anglerFloat() { return '<path d="M0 -5V-8" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/><circle r="5.600" fill="#fff"/><path d="M-5.100 -2.300A5.600 5.600 0 0 1 5.100 -2.300ZM-5.500 .8H5.500A5.600 5.600 0 0 1 4.300 3.600H-4.300A5.600 5.600 0 0 1-5.500 .8Z" fill="#e0333c"/><circle r="5.600" fill="none" stroke="#3a1420" stroke-width=".8"/>'; }
  // A still picture of one of them, for the menu. The key keeps the gradient names apart.
  function anglerPicture(key) {
    var a = ANGLERS[key], g = 'ag-' + key;
    return '<svg viewBox="-128 -156 300 192" aria-hidden="true"><defs><radialGradient id="' + g + '"><stop offset="0" stop-color="#ffd98a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient><linearGradient id="' + g + 's" x2="0" y2="1"><stop offset="0" stop-color="#14256e"/><stop offset="1" stop-color="#2a48ac"/></linearGradient></defs>' +
      '<rect x="-128" y="-156" width="300" height="192" fill="url(#' + g + 's)"/><path d="M54 -118Q56 -128 66 -128Q72 -140 84 -134Q92 -133 93 -125Q102 -125 104 -118Z" fill="#3c5abd"/><path d="M-128 -36Q-112 -56-92 -46Q-70 -64-48 -46Q-20 -58 4 -44Q34 -60 56 -44Q84 -62 108 -44Q140 -58 172 -40V-6H-128Z" fill="#173585"/><rect x="-128" y="-14" width="300" height="50" fill="#1d3a94"/><path d="M-120 -4H-70M60 -2H120M-90 30H-20M80 28H160" stroke="#5b7ad6" stroke-width="1.400" stroke-linecap="round" opacity=".6"/>' +
      (a.water + a.far + '<g transform="translate(10 -30)">' + anglerRod(a) + '<path d="M110 -66Q140 -10 146 36" stroke="#dfe6ff" stroke-width="1.200" fill="none" opacity=".85"/><g transform="translate(146 44)">' + anglerFloat() + '</g></g>' + a.body + a.near).replace(/url\(#cLamp\)/g, 'url(#' + g + ')') + '</svg>';
  }
