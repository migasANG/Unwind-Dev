  /* ---------- The coast: tap what lights the sea ---------- */
  // The lighthouse sounds its horn and turns full circle, and a ship far out answers; the wizard's orb lets out a flying
  // serpent made of light; Skull Rock wakes up laughing, bats and all; the open-air cinema shows its film.
  // Places are in the painting's own pixels (1672 x 941), times in seconds. Each act draws on layers of its own over the
  // scene, and takes the beam over for as long as it lasts.
  var lightUntil = 0;
  function lightSpot() {
    var pv = document.querySelector('.bgpreview[data-season="coast"]'), bg = $('seasonBg'), host = pv || (activeScene === 'coast' && !bg.hidden ? bg : null);
    return host && host.querySelector('.mover.lightspot');
  }
  var LIGHT_ACTS = (function () {
    var PI = Math.PI, sin = Math.sin, cos = Math.cos, max = Math.max, min = Math.min;
    var ease = function (x) { x = max(0, min(1, x)); return x * x * (3 - 2 * x); };
    var bump = function (t, a, b, c, d) { return ease((t - a) / (b - a)) * (1 - ease((t - c) / (d - c))); };
    var rnd = function (n) { var v = sin(n * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
    var many = function (n, f) { var o = ''; for (var i = 0; i < n; i++) o += f(i); return o; };
    var put = function (el, o) { for (var k in o) el.setAttribute(k, typeof o[k] === 'number' ? o[k].toFixed(2) : o[k]); };
    var all = function (v, c) { return [].slice.call(v.querySelectorAll(c)); };
    var glow = function (id, a, b, c) { return '<radialGradient id="' + id + '"><stop offset="0" stop-color="' + a + '"/><stop offset=".3" stop-color="' + b + '" stop-opacity=".75"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient>'; };
    var STAR = 'M0-6C.8-1 1-.8 6 0 1 .8 .8 1 0 6-.8 1-1 .8-6 0-1-.8-.8-1 0-6Z';

    /* The lighthouse. The beam turns like a real lamp does: it shortens, points at whoever is looking, comes out on the other side, and goes round the back. */
    var lighthouse = {
      len: 6.6,
      sound: function () {
        [[110, 104], [164.8, 156], [82.4, 78]].forEach(function (f, i) { loud(3, slideNote, 4, f[0], f[1], 0.03, 1.5, [0.1, 0.07, 0.08][i], 'sawtooth', 480); });
        loud(3, rushNote, 4, 300, 260, 0.03, 1.4, 0.02, 0.6);
        [[1.95, 0], [4.35, 0]].forEach(function (q) { loud(3, pluck, 2, 1318.5, q[0] - 0.18, 0.02, 1.2); loud(3, pluck, 2, 1975.5, q[0] - 0.1, 0.014, 1.2); });
        [[3.4, 0.2], [3.72, 0.55]].forEach(function (q) { loud(3, slideNote, 4, 311.1, 305, q[0], q[1], 0.03, 'sawtooth', 1100); loud(3, slideNote, 4, 392, 385, q[0], q[1], 0.02, 'sawtooth', 1100); });
      },
      make: function (S) {
        var v = S.layer(900, 340, 772, 300);
        v.innerHTML = '<defs>' + glow('laFlash', '#fffdf2', '#ffe9a8', '#ffcf6b') + '</defs>' +
          '<g class="la-ship" opacity="0"><g class="la-puffs">' + many(7, function () { return '<circle r="3" fill="#c9d6ff" opacity="0"/>'; }) + '</g><path d="M-27-5H-12V-10H11V-5H29L23 3H-22Z" fill="#050f3d"/><path d="M-9-15H7V-10H-9Z" fill="#0a1850"/><path d="M-4-25H3V-15H-4Z" fill="#8c2f3e"/><path d="M-4-22H3V-20H-4Z" fill="#f2e6d0"/><path d="M20-5V-22M-20-5V-18" stroke="#050f3d" stroke-width="1.3"/><g fill="#ffd98a"><circle cx="-8" cy="-7.5" r="1.2"/><circle cx="-3" cy="-7.5" r="1.2"/><circle cx="2" cy="-7.5" r="1.2"/><circle cx="7" cy="-7.5" r="1.2"/><circle cx="20" cy="-22" r="1.5"/></g><path d="M-16 5H18M-10 8H12" stroke="#ffd98a" stroke-width="1" opacity=".5"/></g>' +
          '<circle class="la-fl" cx="1376" cy="400" fill="url(#laFlash)" opacity="0"/><ellipse class="la-st" cx="1376" cy="400" fill="url(#laFlash)" opacity="0"/>';
        var ship = v.querySelector('.la-ship'), puffs = all(v, '.la-puffs circle'), fl = v.querySelector('.la-fl'), st = v.querySelector('.la-st');
        return function (t) {
          var a = 4 * PI * ease((t - 0.5) / 4.9), c = cos(a), s = sin(a), f = Math.pow(max(0, s), 5), on = bump(t, 0, 0.35, 5.6, 6.5);
          S.beam('scale(' + (Math.abs(c) < 0.015 ? 0.015 : c).toFixed(4) + ',' + (1 + 0.9 * max(0, s)).toFixed(3) + ') rotate(' + S.turn.toFixed(2) + 'deg)', (1 - 0.6 * max(0, -s)) * (0.55 + 0.45 * Math.abs(c)));
          put(fl, { r: 46 + 20 * on + 190 * f, opacity: min(1, 0.45 * on + 0.75 * f) }); put(st, { rx: 20 + 360 * f, ry: 2 + 7 * f, opacity: 0.9 * f });
          put(ship, { transform: 'translate(' + (1172 - 3.4 * t).toFixed(1) + ' ' + (618.6 + 0.8 * sin(t * 2)).toFixed(1) + ') scale(1.4)', opacity: bump(t, 1.9, 2.6, 5.7, 6.5) });
          puffs.forEach(function (p, i) { var u = (t - [3.4, 3.5, 3.72, 3.82, 3.95, 4.08, 4.2][i]) / 1.5; put(p, u < 0 || u > 1 ? { opacity: 0 } : { cx: 4 * u + 9 * u * u, cy: -27 - 20 * u, r: 2 + 6 * u, opacity: 0.75 * (1 - u) }); });
        };
      }
    };

    /* The wizard's tower. The serpent winds round the tower on its way up, flies over the sea to the moon, goes round it and comes apart into stars. */
    var N = 62, GO = 1.15, GAP = 0.0145;
    var way = function (s) {
      if (s < 2.4) { var u = s / 2.4, a = PI + 3.5 * PI * u, R = 104 + 18 * ease(u * 2.2); return [1368 + R * cos(a), 434 - 219 * (0.35 * u + 0.65 * ease(u)) + 18 * sin(a), sin(a)]; }
      s -= 2.4; var far = 1.12; if (s < far) { var w = s / far; return [1368 - 533 * w, 233 + 34 * ease(w) + 15 * sin(w * 2 * PI), 1]; }
      var b = PI / 2 + (s - far) * 5; return [835 + 95 * cos(b), 172 + 95 * sin(b), 1];
    };
    var wtower = {
      len: 7.8,
      sound: function () {
        loud(3, slideNote, 4, 220, 1100, 0.05, 1.05, 0.03, 'sine', 4000); for (var i = 0; i < 9; i++) loud(3, pluck, 2, [1046.5, 1318.5, 1568, 1975.5][i % 4], 0.08 + i * 0.11, 0.014 + i * 0.002, 0.4);
        loud(3, rushNote, 4, 500, 2600, GO - 0.05, 0.9, 0.09, 0.8); [261.63, 392, 523.25].forEach(function (f) { loud(3, pluck, 2, f, GO, 0.06, 1.6); });
        [659.25, 783.99, 880, 1046.5, 1174.66, 1318.5, 1174.66, 1318.5, 1568, 1760, 1568, 1318.5, 1568, 1760, 2093].forEach(function (f, k) { loud(3, pluck, 2, f, GO + 0.3 + k * 0.245, 0.034, 1.1); });
        [0, 0.8, 1.6].forEach(function (d) { loud(3, rushNote, 4, 700, 1500, GO + 0.5 + d, 0.55, 0.03, 0.9); });
        [2093, 1760, 1568, 1318.5, 1046.5, 783.99].forEach(function (f, k) { loud(3, pluck, 2, f, GO + 4.45 + k * 0.17, 0.03, 1.4); });
      },
      make: function (S) {
        var bits = '<g class="la-halo" fill="none" stroke="#49c8ff" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="50" opacity=".03"/><path stroke-width="45" opacity=".035"/><path stroke-width="40" opacity=".045"/><path stroke-width="35" opacity=".05"/><path stroke-width="31" opacity=".06"/><path stroke-width="27" opacity=".07"/><path stroke-width="23" opacity=".08"/></g><g class="la-body"></g>', hue = function (i) { var u = i / N, m = function (a, b, k) { return Math.round(a + (b - a) * k); }, k = u < 0.5 ? u * 2 : u * 2 - 1, A = u < 0.5 ? [226, 255, 255] : [98, 216, 255], B = u < 0.5 ? [98, 216, 255] : [158, 122, 255]; return 'rgb(' + m(A[0], B[0], k) + ',' + m(A[1], B[1], k) + ',' + m(A[2], B[2], k) + ')'; };
        var back = S.pic ? S.layer(1180, 180, 380, 320, S.pic) : null, v = S.layer(660, 60, 900, 520), NS = 'http://www.w3.org/2000/svg';
        if (back) back.innerHTML = bits;
        v.innerHTML = '<defs>' + glow('laOrb', '#ffffff', '#8cf0ff', '#35b6ff') + '</defs><circle class="la-orb" cx="1264.8" cy="433.6" r="40" fill="url(#laOrb)" opacity="0"/><g class="la-in" fill="#c9f8ff">' + many(28, function () { return '<path d="' + STAR + '" opacity="0"/>'; }) + '</g>' + bits +
          '<g class="la-head" opacity="0"><path d="M-7-6Q-15-19-27-19-19-13-13-4ZM-3-7Q-7-17-17-22-13-13-9-5Z" fill="#b9f3ff"/><path d="M-13-8Q3-13 17-5 24-1 19 3 5 11-13 8Z" fill="#dffcff"/><path d="M19 3Q9 5 4 3" fill="none" stroke="#2f8fd6" stroke-width="1.4" stroke-linecap="round"/><ellipse cx="5" cy="-3.500" rx="2.500" ry="3" fill="#12306e"/><circle cx="5.800" cy="-4.600" r=".9" fill="#fff"/><path d="M17 1Q24 9 20 17M14 4Q17 12 11 18" fill="none" stroke="#b9f3ff" stroke-width="1.300" stroke-linecap="round"/></g>' +
          '<g class="la-wing" opacity="0" fill="#a8eeff" fill-opacity=".8"><path d="M2 0C-6-24-24-36-44-34-34-27-33-20-38-13-27-15-22-9-23-2-14-5-8-3 2 0Z"/></g>' + '<g class="la-out" fill="#e6fcff">' + many(70, function () { return '<path d="' + STAR + '" opacity="0"/>'; }) + '</g><g class="la-pop" fill="#f4ffff">' + many(N, function () { return '<path d="' + STAR + '" opacity="0"/>'; }) + '</g>';
        var orb = v.querySelector('.la-orb'), ins = all(v, '.la-in path'), trail = all(v, '.la-out path'), pops = all(v, '.la-pop path'), head = v.querySelector('.la-head'), wing = v.querySelector('.la-wing');
        var sets = [back, v].map(function (q) { return q && { glow: all(q, '.la-halo path'), body: q.querySelector('.la-body') }; }), seg = [];
        for (var i = N - 1; i >= 0; i--) { var b = document.createElementNS(NS, 'line'), r = i < 5 ? 8.4 : 9.6 * Math.pow(1 - (i - 5) / (N - 4), 0.75) + 0.8; put(b, { stroke: hue(i), 'stroke-width': 2 * r, 'stroke-linecap': 'round' }); seg[i] = { b: b, in: -1 }; }
        var where = function (i, k) { var q = seg[i]; if (q.in === k) return; q.in = k; if (k < 0) { q.b.remove(); return; } var next = null; for (var j = i - 1; j >= 0; j--) if (seg[j].in === k) { next = seg[j].b; break; } (sets[k] || sets[1]).body.insertBefore(q.b, next); };
        return function (t) {
          var s = t - GO, full = bump(t, 0.05, 1.05, 1.15, 1.9), i, p, u;
          put(orb, { r: 34 + 46 * full + 4 * sin(t * 21) * full + 60 * bump(t, GO - 0.06, GO + 0.04, GO + 0.06, GO + 0.5), opacity: min(1, 0.95 * full + 0.5 * bump(t, 5.2, 6, 6.4, 7.4)) });
          S.beam('rotate(' + S.turn.toFixed(2) + 'deg)', 1 - bump(t, 0.1, 0.9, 5.3, 6.7));
          ins.forEach(function (e, k) { u = (t - rnd(k) * 0.6) / 0.55; if (u < 0 || u > 1) { put(e, { opacity: 0 }); return; } var a = rnd(k + 40) * 6.28 + u * 2.6, d = (70 + 60 * rnd(k + 80)) * (1 - u * u) + 6; put(e, { transform: 'translate(' + (1264.8 + cos(a) * d).toFixed(1) + ' ' + (433.6 + sin(a) * d).toFixed(1) + ') scale(' + (0.5 + 0.7 * rnd(k + 9)).toFixed(2) + ')', opacity: min(1, u * 4) }); });
          // From the tail on, it turns into stars.
          var left = s < 4.35 ? N : Math.ceil(N * (1 - (s - 4.35) / 1.15));
          for (i = 0; i < N; i++) {
            var si = s - i * GAP;
            if (si < 0 || i >= left) where(i, -1); else { p = way(si); where(i, p[2] < 0 && back ? 0 : 1); var wob = 3.2 * sin(si * 13) * min(1, i / 10), q = way(si + 0.01), dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1; seg[i].x = p[0] - dy / L * wob; seg[i].y = p[1] + dx / L * wob; }
            var died = 4.35 + 1.15 * (1 - i / N), du = (s - died) / (0.9 + 0.5 * rnd(i)); if (du < 0 || du > 1) { if (pops[i].on) { pops[i].on = 0; put(pops[i], { opacity: 0 }); } continue; }
            if (!pops[i].on) { pops[i].on = 1; pops[i].at = way(died - i * GAP); }
            put(pops[i], { transform: 'translate(' + (pops[i].at[0] + 34 * (rnd(i + 7) - 0.5) * du * 2).toFixed(1) + ' ' + (pops[i].at[1] + (40 * (rnd(i + 21) - 0.65)) * du + 16 * du * du).toFixed(1) + ') scale(' + ((0.6 + 1.1 * rnd(i + 3)) * (1 - 0.6 * du)).toFixed(2) + ')', opacity: (1 - du) * (0.6 + 0.4 * sin(t * 18 + i)) });
          }
          // Each piece reaches back to the next one; the glow follows them in one stroke, in front of the tower or behind it.
          sets.forEach(function (set, k) {
            if (!set) return; var d = '', on = false;
            for (var j = 0; j < N; j++) { var q = seg[j], n = seg[j + 1] && seg[j + 1].in >= 0 ? seg[j + 1] : q; if (q.in !== k) { on = false; continue; } put(q.b, { x1: q.x, y1: q.y, x2: n.x + 0.01, y2: n.y }); d += (on ? 'L' : 'M') + q.x.toFixed(1) + ' ' + q.y.toFixed(1); on = true; if (n !== q && n.in !== k) d += 'L' + n.x.toFixed(1) + ' ' + n.y.toFixed(1); }
            set.glow.forEach(function (e) { e.setAttribute('d', d || 'M0 0'); });
          });
          var live = s >= 0 && left > 2;
          if (live) {
            p = way(s); u = way(s + 0.012); var dir = Math.atan2(u[1] - p[1], u[0] - p[0]), flip = cos(dir) < 0 ? -1 : 1, side = function (e, z) { var to = z < 0 && back ? back : v; if (e.parentNode !== to) to.insertBefore(e, to === v ? trail[0].parentNode : null); };
            side(wing, way(max(0, s - 11 * GAP))[2]); side(head, p[2]);
            put(head, { transform: 'translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ') rotate(' + (dir * 180 / PI).toFixed(1) + ') scale(' + 0.95 * ease(s / 0.25) + ' ' + 0.95 * flip * ease(s / 0.25) + ')', opacity: 1 });
            p = way(max(0, s - 11 * GAP)); u = way(max(0, s - 10 * GAP)); dir = Math.atan2(u[1] - p[1], u[0] - p[0]); flip = cos(dir) < 0 ? -1 : 1;
            put(wing, { transform: 'translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ') rotate(' + (dir * 180 / PI).toFixed(1) + ') scale(1 ' + (flip * (0.35 + 0.75 * sin(s * 15))).toFixed(2) + ')', opacity: s < 0.25 || left < 14 ? 0 : 1 });
          } else { put(head, { opacity: 0 }); put(wing, { opacity: 0 }); }
          trail.forEach(function (e, k) { var at = 0.1 + k * 0.066, du = (s - at) / 1.1; if (du < 0 || du > 1 || at > 4.9) { if (e.on) { e.on = 0; put(e, { opacity: 0 }); } return; } if (!e.on) { e.on = 1; e.at = way(max(0, at - 0.35 * rnd(k + 60))); } if (e.at[2] < 0 && back && Math.abs(e.at[0] - 1368) < 70) { put(e, { opacity: 0 }); return; }
            put(e, { transform: 'translate(' + (e.at[0] + 18 * (rnd(k) - 0.5)).toFixed(1) + ' ' + (e.at[1] + 8 * (rnd(k + 5) - 0.5) + 34 * du * du).toFixed(1) + ') scale(' + ((0.35 + 0.6 * rnd(k + 2)) * (1 - 0.5 * du)).toFixed(2) + ')', opacity: (1 - du) * 0.9 }); });
        };
      }
    };

    /* Skull Rock. Its eyes go out, and come back blazing. */
    var HA = [0.82, 1.1, 1.36, 1.6, 1.82, 2.03, 2.45], HOOK = [1295.1, 423.9], DROP = 47.7;
    var EYES = [[1390, 495.5, 17, 18.5], [1464.5, 486, 27, 21]];
    var skullrock = {
      len: 6.4,
      sound: function () {
        loud(3, slideNote, 4, 420, 90, 0.02, 0.35, 0.05, 'triangle', 900); loud(3.2, slideNote, 4, 70, 130, 0.45, 0.3, 0.12, 'sawtooth', 500); loud(3, rushNote, 4, 260, 900, 0.45, 0.5, 0.1, 0.6);
        HA.forEach(function (h, i) { var f = [150, 142, 150, 138, 130, 120, 104][i], d = i === 6 ? 0.55 : 0.19; loud(3.3, slideNote, 4, f, f * 0.74, h, d, 0.13, 'sawtooth', 720); loud(3.3, slideNote, 4, f * 2.02, f * 1.5, h, d, 0.045, 'sawtooth', 1500); loud(3, rushNote, 4, 900, 600, h, 0.07, 0.03, 0.8); });
        for (var i = 0; i < 12; i++) { var at = 0.95 + i * 0.16 + 0.05 * (i % 3), f = 2600 + (i * 733 % 1100); loud(3, slideNote, 4, f, f * 1.25, at, 0.045, 0.009, 'sine', 7000); loud(3, slideNote, 4, f * 1.1, f * 0.9, at + 0.06, 0.04, 0.007, 'sine', 7000); loud(3, rushNote, 4, 700, 420, at, 0.09, 0.016, 1.2); }
        [0.6, 1.1, 1.65, 2.2, 2.8].forEach(function (w, i) { loud(3, slideNote, 4, i % 2 ? 900 : 760, i % 2 ? 760 : 920, w, 0.16, 0.008, 'triangle', 2600); });
      },
      make: function (S) {
        var v = S.layer(880, 190, 792, 430), HAS = T0('HA!');
        v.innerHTML = '<defs>' + glow('laEye', '#fffbe0', '#ffb72e', '#ff5a1f') + '</defs>' + EYES.map(function (e) { return '<ellipse class="la-dark" cx="' + e[0] + '" cy="' + e[1] + '" rx="' + e[2] + '" ry="' + e[3] + '" fill="#170b2c" opacity="0"/>'; }).join('') + EYES.map(function (e) { return '<ellipse class="la-fire" cx="' + e[0] + '" cy="' + e[1] + '" fill="url(#laEye)" opacity="0"/>'; }).join('') +
          '<g class="la-emb">' + many(22, function (i) { return '<circle r="1.5" fill="' + (i % 2 ? '#ffd35a' : '#ff8a3a') + '" opacity="0"/>'; }) + '</g><g class="la-bats">' + many(15, function () { return '<g opacity="0"><g class="la-w"><path d="M0 1C4-7 10-9 18-8 15-5 15-2 16 2 12 0 9 1 7 5 5 2 2 2 0 5-2 2-5 2-7 5-9 1-12 0-16 2-15-2-15-5-18-8-10-9-4-7 0 1Z" fill="#05071d" stroke="#7f8cf0" stroke-width=".9" stroke-linejoin="round"/></g><path d="M-3-3L-2.500-8 0-5 2.500-8 3-3Q3 5 0 6-3 5-3-3Z" fill="#0b0e30"/><circle cx="-1.200" cy="-2" r=".8" fill="#ffd35a"/><circle cx="1.200" cy="-2" r=".8" fill="#ffd35a"/></g>'; }) + '</g>' +
          '<g class="la-ha" style="font-family:inherit;font-weight:700" text-anchor="middle" fill="#ffe14d" stroke="#1a1030" stroke-width="5" stroke-linejoin="round" paint-order="stroke">' + HA.map(function () { return '<text opacity="0" font-size="22">' + HAS + '</text>'; }).join('') + '</g>';
        var dark = all(v, '.la-dark'), fire = all(v, '.la-fire'), emb = all(v, '.la-emb circle'), bats = all(v, '.la-bats > g').map(function (g) { return { g: g, w: g.querySelector('.la-w') }; }), has = all(v, '.la-ha text');
        if (S.pic) S.pic.style.transformOrigin = '50% 100%';
        if (S.hang) S.hang.style.transformOrigin = S.at(S.hang, HOOK[0], HOOK[1]);
        return function (t) {
          var on = bump(t, 0.42, 0.55, 4.7, 6), laugh = 0, i;
          HA.forEach(function (h, k) { laugh = max(laugh, bump(t, h, h + 0.06, h + 0.08, h + (k === 6 ? 0.5 : 0.2))); });
          dark.forEach(function (e) { put(e, { opacity: bump(t, 0, 0.1, 0.4, 0.5) }); });
          fire.forEach(function (e, k) { var f = 1 + 0.09 * sin(t * 23 + k) + 0.07 * sin(t * 37 + k * 2) + 0.3 * laugh + 0.5 * bump(t, 0.42, 0.5, 0.52, 0.9); put(e, { rx: EYES[k][2] * 1.9 * f, ry: EYES[k][3] * 2 * f, opacity: on * (0.8 + 0.2 * laugh) }); });
          if (S.pic) S.pic.style.transform = 'scale(' + (1 - 0.006 * laugh).toFixed(4) + ',' + (1 + 0.016 * laugh).toFixed(4) + ')';
          // The lantern swings on its hook, and the light with it.
          var q = t - 0.5, a = q < 0 ? 0 : 17 * Math.exp(-q / 1.7) * sin(2 * PI * q / 1.1) * ease((6.3 - t) / 0.8), x = -DROP * sin(a * PI / 180) * S.k, y = DROP * (cos(a * PI / 180) - 1) * S.k;
          if (S.hang) S.hang.style.transform = 'rotate(' + a.toFixed(2) + 'deg)';
          if (S.pulse) S.pulse.style.translate = x.toFixed(1) + 'px ' + y.toFixed(1) + 'px';
          S.beam('translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + (S.turn + a * 0.55).toFixed(2) + 'deg)', 1);
          emb.forEach(function (e, k) { var u = ((t - 0.5) * (0.5 + 0.35 * rnd(k)) + rnd(k + 11)) % 1, E0 = EYES[k % 2]; put(e, { cx: E0[0] + (rnd(k + 3) - 0.5) * E0[2] * 1.5 + 7 * sin(t * 3 + k) * u, cy: E0[1] - 62 * u, r: 1.9 * (1 - u) + 0.3, opacity: t < 0.5 ? 0 : on * (1 - u) }); });
          bats.forEach(function (b, k) { var u = (t - 0.62 - k * 0.13) / (2.5 + 0.9 * rnd(k)); if (u < 0 || u > 1) { if (b.on) { b.on = 0; put(b.g, { opacity: 0 }); } return; } b.on = 1;
            var E0 = EYES[k % 2], ex = 930 + 560 * rnd(k + 31), ey = 205 + 130 * rnd(k + 17), mx = E0[0] - 60 + 130 * (rnd(k + 50) - 0.35), my = E0[1] - 120 - 60 * rnd(k + 51), w = 1 - u, X = w * w * E0[0] + 2 * w * u * mx + u * u * ex + 11 * sin(t * 7 + k), Y = w * w * E0[1] + 2 * w * u * my + u * u * ey + 8 * sin(t * 9 + k * 2), z = (0.3 + 1.15 * ease(u * 2.2)) * (1 - 0.5 * ease((u - 0.6) / 0.4)) * (0.75 + 0.4 * rnd(k + 8));
            put(b.g, { transform: 'translate(' + X.toFixed(1) + ' ' + Y.toFixed(1) + ') rotate(' + (10 * sin(t * 5 + k)).toFixed(1) + ') scale(' + z.toFixed(2) + ')', opacity: min(1, u * 9, (1 - u) * 5) }); b.w.setAttribute('transform', 'scale(1 ' + (0.2 + 1.15 * Math.abs(sin(t * 15 + k * 1.7))).toFixed(2) + ')'); });
          has.forEach(function (e, k) { var u = (t - HA[k]) / (k === 6 ? 1.3 : 0.95); if (u < 0 || u > 1) { put(e, { opacity: 0 }); return; } var side = k === 6 ? 0 : k % 2 ? 1 : -1; put(e, { transform: 'translate(' + (1424 + side * (20 + 62 * ease(u))).toFixed(1) + ' ' + (548 - 46 * u - (k === 6 ? 26 * u : 0)).toFixed(1) + ') rotate(' + side * 12 + ') scale(' + ((k === 6 ? 1.5 : 0.75 + k * 0.07) * (0.4 + 0.6 * ease(u * 6))).toFixed(2) + ')', opacity: min(1, (1 - u) * 3) }); });
        };
      }
    };

    /* The open-air cinema: 3, 2, 1, and a very short film about a fisherman who catches more than he meant to. */
    var REELS = [[1532.4, 346.1, 24.2, 29.2], [1582.9, 356.1, 20.8, 26.4]], FILM = [2.75, 7.35], DUSK = '#3d2b25';
    // The sheet, with the deck chair in front of it left out.
    var SHEET = 'M1296.400 483Q1369.700 492 1438.400 478.800L1437.700 557.300 1411.500 563.800 1416.900 546.800 1373 546.400 1365.500 563 1297.600 563.800Z';
    var cinema = {
      len: 9.5,
      sound: function () {
        for (var i = 0; i < 98; i++) loud(4.6, rushNote, 4, 3000, 1900, 0.15 + i * 0.092, 0.022, i % 2 ? 0.006 : 0.009, 1.4);
        [0.7, 1.38, 2.06].forEach(function (w) { loud(4.6, pluck, 2, 880, w, 0.03, 0.12); });
        // A little tune in the manner of the silent films, on a tired piano.
        var b = 0.1725, hi = [[659.25, 0], [783.99, 1], [1046.5, 2], [880, 4], [783.99, 5], [659.25, 6], [698.46, 8], [880, 9], [1174.66, 10], [987.77, 12], [880, 13], [698.46, 14], [659.25, 16], [739.99, 17], [783.99, 18], [1046.5, 20], [1318.5, 21], [1174.66, 22], [987.77, 23], [1046.5, 24]];
        hi.forEach(function (n) { loud(4.6, pluck, 2, n[0], FILM[0] + 0.1 + n[1] * b, 0.036, 0.28); loud(4.6, pluck, 2, n[0] * 2.01, FILM[0] + 0.1 + n[1] * b, 0.007, 0.12); });
        [[130.81, 0], [329.63, 2], [196, 4], [329.63, 6], [146.83, 8], [349.23, 10], [196, 12], [349.23, 14], [130.81, 16], [329.63, 18], [196, 20], [349.23, 22], [130.81, 24]].forEach(function (n) { loud(4.6, pluck, 2, n[0], FILM[0] + 0.1 + n[1] * b, 0.034, 0.22); });
        loud(4.6, slideNote, 4, 180, 520, 4.35, 0.4, 0.025, 'sine', 2500); loud(4.6, rushNote, 4, 600, 2200, 4.7, 0.8, 0.02, 0.9);
        [523.25, 659.25, 783.99, 1046.5].forEach(function (f, k) { loud(4.6, pluck, 2, f, 7.5 + k * 0.05, 0.035, 1.3); });
        POP.forEach(function (w, k) { loud(4.6, pluck, 2, 520 + (k * 137 % 260), w, 0.03, 0.05); loud(4.6, rushNote, 4, 1800, 900, w, 0.03, 0.03, 1); });
      },
      make: function (S) {
        var v = S.layer(1215, 300, 457, 320), L = COAST_LIGHTS.cinema, pic = '<image href="bg/coast-cinema.webp" x="' + L.box[0] + '" y="' + L.box[1] + '" width="' + L.box[2] + '" height="' + L.box[3] + '" preserveAspectRatio="none"/>';
        v.innerHTML = '<defs>' + glow('laScreen', '#fff4d8', '#ffe6b0', '#ffdf9a') + '<clipPath id="laSheet"><path d="' + SHEET + '"/></clipPath><clipPath id="laIris"><circle cx="1362" cy="520" r="90"/></clipPath>' + REELS.map(function (r, i) { return '<clipPath id="laReel' + i + '"><ellipse cx="' + r[0] + '" cy="' + r[1] + '" rx="' + r[2] * 0.86 + '" ry="' + r[3] * 0.86 + '"/></clipPath>'; }).join('') + '</defs>' +
          REELS.map(function (r, i) { return '<g clip-path="url(#laReel' + i + ')"><g class="la-reel">' + pic + '</g></g>'; }).join('') +
          '<ellipse class="la-cast" cx="1367" cy="530" rx="130" ry="92" fill="url(#laScreen)" opacity="0"/>' +
          '<g class="la-sheet" clip-path="url(#laSheet)" opacity="0"><rect x="1290" y="470" width="155" height="100" fill="#f1e3c6"/>' +
          '<g class="la-count"><path d="M1290 520.500H1445M1367 470V570" stroke="#8a7462" stroke-width="1.200"/><path class="la-wipe" fill="#8a7462" opacity=".38"/><circle cx="1367" cy="520.500" r="31" fill="none" stroke="#54423a" stroke-width="2"/><circle cx="1367" cy="520.500" r="25.500" fill="none" stroke="#54423a" stroke-width="1.400"/><text x="1367" y="535" text-anchor="middle" font-size="40" style="font-family:inherit;font-weight:700" fill="' + DUSK + '">3</text></g>' +
          '<g class="la-film" opacity="0"><rect x="1290" y="470" width="155" height="100" fill="#2a1d19"/><g clip-path="url(#laIris)"><rect x="1290" y="470" width="155" height="100" fill="#f1e3c6"/><circle cx="1415" cy="497" r="8" fill="#fffaf0"/>' +
            '<g class="la-whale"><path d="M-38 6C-40-12-20-20 2-19 24-18 34-8 36 2 42-4 46-8 54-9 52-2 51 2 53 9 44 9 38 8 33 9 20 18-34 20-38 6Z" fill="' + DUSK + '"/><circle cx="-25" cy="-1" r="1.700" fill="#f1e3c6"/><path d="M-37 5Q-28 9-19 5" fill="none" stroke="#f1e3c6" stroke-width="1.200" stroke-linecap="round"/></g>' +
            '<g class="la-jet" fill="#a8927c"><path d="M-3 0C-2-10-4-16-9-20-3-19 0-15 0-11 0-15 3-19 9-20 4-16 2-10 3 0Z"/></g>' +
            '<g class="la-boat"><path d="M-17 0H17L12 8H-12Z" fill="' + DUSK + '"/><path d="M-4 0V-9Q-4-12-1-12T2-9V0Z" fill="' + DUSK + '"/><circle cx="-1" cy="-15" r="3.400" fill="' + DUSK + '"/><path class="la-arm" fill="none" d="M0-9L8-10" stroke="' + DUSK + '" stroke-width="2" stroke-linecap="round"/><path class="la-rod" fill="none" d="M7-9L22-20" stroke="' + DUSK + '" stroke-width="1.300" stroke-linecap="round"/><path class="la-line" fill="none" stroke="' + DUSK + '" stroke-width=".7"/></g>' +
            '<path class="la-hat" d="M-5 0H5M-3 0V-3.500H3V0Z" fill="' + DUSK + '" stroke="' + DUSK + '" stroke-width="1.600" stroke-linejoin="round"/><text class="la-oh" text-anchor="middle" font-size="17" style="font-family:inherit;font-weight:700" fill="' + DUSK + '" opacity="0">!</text>' +
            '<path class="la-sea" fill="#6d574a"/></g></g>' +
          '<g class="la-end" opacity="0"><rect x="1290" y="470" width="155" height="100" fill="#2a1d19"/><rect x="1306" y="495" width="122" height="44" rx="3" fill="none" stroke="#e9d8b6" stroke-width="1.400"/><text x="1367" y="524.500" text-anchor="middle" font-size="21" style="font-family:inherit;font-weight:700" fill="#f1e3c6">' + T0('THE END') + '</text></g>' +
          '<path class="la-scr" stroke="#fffaf0" stroke-width=".8" opacity=".5"/><rect class="la-dim" x="1290" y="470" width="155" height="100" fill="#1c0f08" opacity="0"/></g>' +
          '<g class="la-pops">' + POP.map(function () { return '<path d="M-4 1C-6-3-2-6 0-4 2-7 7-4 5-1 8 2 4 6 1 4-1 7-6 5-4 1Z" fill="#fff3cf" stroke="#c9975a" stroke-width=".9" opacity="0"/>'; }).join('') + '</g>';
        var g = function (c) { return v.querySelector('.' + c); }, reels = all(v, '.la-reel'), pops = all(v, '.la-pops path'), num = v.querySelector('.la-count text'), iris = v.querySelector('#laIris circle');
        var A = { sheet: g('la-sheet'), count: g('la-count'), wipe: g('la-wipe'), film: g('la-film'), whale: g('la-whale'), jet: g('la-jet'), boat: g('la-boat'), rod: g('la-rod'), line: g('la-line'), arm: g('la-arm'), hat: g('la-hat'), oh: g('la-oh'), sea: g('la-sea'), end: g('la-end'), scr: g('la-scr'), dim: g('la-dim'), cast: g('la-cast') };
        return function (t) {
          var tick = Math.floor(t * 14), on = bump(t, 0.3, 0.55, 8.7, 9.3), run = bump(t, 0, 0.9, 8.5, 9.4), f = t - FILM[0], i;
          // The reels run up to speed and down again (the angle is the sum of the speeds).
          S.spin = (S.spin || 0) + run * 330 * max(0, min(0.1, t - (S.last || 0))); S.last = t;
          reels.forEach(function (e, k) { var r = REELS[k], q = r[2] / r[3]; e.setAttribute('transform', 'translate(' + r[0] + ' ' + r[1] + ') scale(' + q.toFixed(4) + ' 1) rotate(' + (-S.spin * (k ? 1.15 : 1)).toFixed(1) + ') scale(' + (1 / q).toFixed(4) + ' 1) translate(' + -r[0] + ' ' + -r[1] + ')'); });
          S.beam('rotate(' + S.turn.toFixed(2) + 'deg)', 1 - on * 0.42 * rnd(tick));
          put(A.cast, { opacity: on * (0.2 + 0.14 * rnd(tick + 3)) }); put(A.sheet, { opacity: on }); put(A.dim, { opacity: 0.13 * rnd(tick + 9) });
          var x = 1300 + 134 * rnd(Math.floor(tick / 3)); put(A.scr, { d: 'M' + x.toFixed(1) + ' 470V570M' + (x + 21).toFixed(1) + ' 470V' + (500 + 60 * rnd(tick)).toFixed(0), opacity: rnd(tick + 2) > 0.45 ? 0.5 : 0 });
          var c = (t - 0.7) / 0.68; put(A.count, { opacity: c < 3.02 ? 1 : 0 });
          if (c < 3.02) { var n = max(0, min(2, Math.floor(c))), w = max(0, min(0.999, c - n)) * 2 * PI; if (num.textContent !== String(3 - n)) num.textContent = 3 - n; put(A.wipe, { d: 'M1367 520.5V410A110.500 110.500 0 ' + (w > PI ? 1 : 0) + ' 1 ' + (1367 + 110.5 * sin(w)).toFixed(1) + ' ' + (520.5 - 110.5 * cos(w)).toFixed(1) + 'Z' }); }
          var film = f > 0 && t < 7.5; put(A.film, { opacity: film ? 1 : 0 });
          if (film) {
            // He waits; the line goes tight; up comes the whale, and he rides on her spout.
            var up = ease((f - 1.55) / 0.55), high = 31 * up + 3.2 * sin(f * 9) * up, bx = 1362 + 1.5 * sin(f * 1.6), by = 545 + 1.2 * sin(f * 3.4) * (1 - up) - high, tilt = 3 * sin(f * 3) * (1 - up) + 9 * sin(f * 8.3) * up, pull = bump(f, 0.75, 0.95, 1.5, 1.7);
            put(A.boat, { transform: 'translate(' + bx.toFixed(1) + ' ' + by.toFixed(1) + ') rotate(' + (tilt + 7 * pull).toFixed(1) + ')' });
            put(A.rod, { d: 'M7-9Q' + (16 + 2 * pull).toFixed(1) + ' ' + (-18 + 3 * pull).toFixed(1) + ' ' + (22 + pull).toFixed(1) + ' ' + (-20 + 11 * pull).toFixed(1) }); put(A.line, { d: up > 0.2 ? 'M22-20Q' + (30 + 6 * sin(f * 11)).toFixed(1) + '-14 ' + (27 + 7 * sin(f * 9)).toFixed(1) + '-4' : 'M' + (22 + pull).toFixed(1) + ' ' + (-20 + 11 * pull).toFixed(1) + 'L24 9', opacity: 1 });
            put(A.arm, { d: up > 0.5 ? 'M-2-9L' + (-9 + 2 * sin(f * 16)).toFixed(1) + ' ' + (-17 + 2 * cos(f * 16)).toFixed(1) + 'M0-9L8-10' : 'M0-9L8-10' });
            put(A.whale, { transform: 'translate(1368 ' + (585 - 32 * ease((f - 1.35) / 0.55) + 1.2 * sin(f * 4)).toFixed(1) + ')' }); put(A.jet, { transform: 'translate(' + bx.toFixed(1) + ' 538) scale(' + (1.5 + 0.12 * sin(f * 20)).toFixed(2) + ' ' + (up * (0.95 + 0.08 * sin(f * 17))).toFixed(2) + ')', opacity: up > 0.05 ? 1 : 0 });
            var h = f - 1.75, hx = h < 0 ? bx - 1 : bx - 1 - 17 * min(h, 1.9), hy = h < 0 ? by - 17 : min(by - 17 - 34 * h + 26 * h * h, 546 + 1.5 * sin(f * 4)); put(A.hat, { transform: 'translate(' + hx.toFixed(1) + ' ' + hy.toFixed(1) + ') rotate(' + (h < 0 ? tilt : min(h, 1.5) * -230).toFixed(0) + ')' });
            put(A.oh, { x: bx - 2, y: by - 24, opacity: bump(f, 0.8, 0.86, 1.35, 1.45) });
            var d = 'M1288 572V'; for (i = 0; i <= 16; i++) d += (i ? 'L' + (1288 + i * 10) + ' ' : '') + (549 + 1.7 * sin(i * 1.15 + f * 4.5) + 1.2 * up * sin(i * 2.1 - f * 9)).toFixed(1); put(A.sea, { d: d + 'V572Z' });
            put(iris, { cx: bx, cy: by - 4, r: 5 + 95 * (1 - ease((f - 3.95) / 0.55)) - 5 * ease((f - 4.45) / 0.1) + 0.01 });
          }
          put(A.end, { opacity: t > 7.45 ? ease((t - 7.45) / 0.2) : 0 });
          pops.forEach(function (e, k) { var u = (t - POP[k]) / (0.75 + 0.2 * rnd(k)); if (u < 0 || u > 1) { put(e, { opacity: 0 }); return; } var side = (rnd(k + 14) - 0.5) * 2; put(e, { transform: 'translate(' + (1541 + side * (10 + 34 * u)).toFixed(1) + ' ' + (577 - (150 + 70 * rnd(k + 4)) * u * (1 - u) + 20 * u).toFixed(1) + ') rotate(' + (side * 420 * u).toFixed(0) + ') scale(' + (0.7 + 0.25 * rnd(k)).toFixed(2) + ')', opacity: min(1, (1 - u) * 6) }); });
        };
      }
    };
    return { lighthouse: lighthouse, wtower: wtower, skullrock: skullrock, cinema: cinema };
  })();
  var POP = [1.1, 1.75, 2.3, 2.45, 3.3, 3.9, 4.7, 4.85, 5.0, 5.6, 6.3, 6.45, 7.0];
  function lightAct() {
    var spot = lightSpot(), now = performance.now(); if (!spot || now < lightUntil) return;
    var who = lightOf(), act = LIGHT_ACTS[who], host = spot.parentNode, rect = spot.querySelector('.lightspot, rect'); if (!act || !rect) return;
    track('light_tap', { who: who }); act.sound(); buzz(12); if (!tuneBus && !ended) duckFor(act.len, 0.5);
    if (reduced) { lightUntil = now + 1500; return; }
    lightUntil = now + act.len * 1000 + 100;
    var at = rect.getAttribute('data-at').split(' ').map(Number), m = spot.getScreenCTM(), hb = host.getBoundingClientRect(), k = m.a * at[2], ox = m.a * at[0] + m.e - hb.left, oy = m.d * at[1] + m.f - hb.top, made = [], one = function (c) { return host.querySelector('.mover.' + c); }, sweep = one('sweep');
    // S: what an act works with. k: screen pixels for one of the painting's.
    var S = { k: k, pic: one('lightpic'), hang: one('lighthang'), pulse: one('glowpulse'), turn: 0,
      layer: function (x, y, w, h, before) { var v = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); v.setAttribute('viewBox', [x, y, w, h].join(' ')); v.setAttribute('class', 'lightact'); v.setAttribute('aria-hidden', 'true'); v.style.cssText = 'left:' + (ox + x * k) + 'px;top:' + (oy + y * k) + 'px;width:' + w * k + 'px;height:' + h * k + 'px'; host.insertBefore(v, before || spot); made.push(v); return v; },
      at: function (el, x, y) { return (ox + x * k - parseFloat(el.style.left)).toFixed(1) + 'px ' + (oy + y * k - parseFloat(el.style.top)).toFixed(1) + 'px'; },
      beam: function (how, much) { if (!sweep) return; sweep.style.transform = how; sweep.style.opacity = much.toFixed(3); } };
    // The beam stops where it is, does what the act says, and goes on from there.
    var anim = sweep && sweep.getAnimations && sweep.getAnimations()[0], when = anim ? anim.currentTime : null;
    if (sweep) { try { var q = new DOMMatrix(getComputedStyle(sweep).transform); S.turn = Math.atan2(q.b, q.a) * 180 / Math.PI; } catch (e) {} sweep.style.animationName = 'none'; }
    var run = act.make(S), frame = function () {
      if (!spot.isConnected) { lightUntil = 0; return; }   // another light was chosen, or the screen changed size
      var t = (performance.now() - now) / 1000;
      if (t < act.len) { run(t); requestAnimationFrame(frame); return; }
      made.forEach(function (v) { v.remove(); });
      [S.pic, S.hang].forEach(function (e) { if (e) { e.style.transform = ''; e.style.transformOrigin = ''; } }); if (S.pulse) S.pulse.style.translate = '';
      if (sweep) { sweep.style.transform = ''; sweep.style.opacity = ''; sweep.style.animationName = 'sweepsea'; var back = sweep.getAnimations && sweep.getAnimations()[0]; if (back && when !== null) back.currentTime = when; }
    };
    frame();
  }
