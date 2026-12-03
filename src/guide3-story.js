  /* ---------- Guiding Light, the fable ----------
     The last Fable. It opens with a short film (a fisherman lost in a storm sees the lighthouse's light), asks how to
     play (solo, a friend on this device, or a friend online), plays one Hard sea of Guiding Light, and a won game ends
     with a second film: the boat reaches the lighthouse, and the keeper at the light was his wife all along.
     Both films are drawn on a canvas, in the game's night colours, and can be skipped. */
  var GL_STORY = { size: 2, hard: true };
  function glIndex() { for (var i = 0; i < BOARDING.length; i++) if (BOARDING[i].set === 'light3' && !BOARDING[i].hidden) return i; return -1; }
  function glStart() {
    if (!lightOpen()) { levelsSheet('poems', false, 'light3'); return; }
    if ($('sheetHost').firstChild) closeSheet();
    glFilm('start', glChoice);
  }
  function glChoice() {
    var html = '<div class="row" id="glChoiceCard"><h2>Guiding Light</h2><button class="close" id="x" aria-label="Close">×</button></div>' +
      '<p class="note">This fable is played by two: the lighthouse keeper, who sees the sea only in flashes of the beam and draws the chart, and the boat\'s captain, who sails by that chart alone. One sea, on Hard.</p>' +
      '<div class="modes"><button id="glSolo"><b>Solo</b><span>Play both the keeper and the captain on this device.</span></button>' +
      '<button id="glLocal"><b>With a friend, on this device</b><span>Pass the phone between the keeper and the captain.</span></button>' +
      '<button id="glOnline"><b>With a friend, online</b><span>Each on your own phone or computer, talking as you play.</span></button></div>' +
      '<div class="chapter">How to play</div><div class="modes"><button id="glHow"><b>How Guiding Light works</b><span>Both roles, the light, the chart and the radar.</span></button></div>' +
      '<button class="tomenu" id="glBack">Back to the Fables</button>';
    var s = $('glChoiceCard') ? sheetInPlace(html) : sheet(html, 'tall lobby');
    s.querySelector('#x').onclick = closeSheet;
    s.querySelector('#glBack').onclick = function () { levelsSheet('poems', false, 'light3'); };
    s.querySelector('#glSolo').onclick = function () { track('gl_story_play', { how: 'solo' }); openGuide3Local(GL_STORY, glIndex()); };
    s.querySelector('#glLocal').onclick = function () { track('gl_story_play', { how: 'local' }); openGuide3Local(GL_STORY, glIndex()); };
    s.querySelector('#glOnline').onclick = glOnline;
    s.querySelector('#glHow').onclick = function () { g3Help('all', glChoice); };
  }
  function glOnline() {
    var html = '<div class="row" id="glChoiceCard"><h2>With a friend, online</h2><button class="close" id="x" aria-label="Close">×</button></div>' +
      '<p class="note">One of you hosts and sends the room code; the other enters it. Seat 1 keeps the lighthouse, seat 2 sails. Talk to each other while you play, by call or side by side.</p>' +
      '<button class="obig" id="glHost"><b>Host a room</b><span>Send your friend the room code.</span></button>' +
      '<button class="obig" id="glCode"><b>Enter a room code</b><span>Your friend sent you a code.</span></button>' +
      '<button class="tomenu" id="glBack">Back</button>';
    var s = sheetInPlace(html);
    s.querySelector('#x').onclick = closeSheet;
    s.querySelector('#glBack').onclick = glChoice;
    s.querySelector('#glHost').onclick = function () { track('gl_story_play', { how: 'online' }); lobby = null; hostOnline(this, { mode: 'guide', gv: 3, gsize: GL_STORY.size, ghard: GL_STORY.hard }); };
    s.querySelector('#glCode').onclick = function () { onlineSheet('home', 0, '', true); };
  }

  // The films. kind 'start': the storm and the light. kind 'end': home, and who kept the light.
  function glFilm(kind, done) {
    var start = kind === 'start';
    var el = document.createElement('div');
    el.id = 'glFilm'; el.className = 'notr';
    el.innerHTML = '<canvas aria-hidden="true"></canvas><p class="glf-cap" role="status"></p><button type="button" class="glf-skip">' + T0('Skip') + '</button>';
    document.body.appendChild(el);
    var cv = el.querySelector('canvas'), g = cv.getContext('2d'), cap = el.querySelector('.glf-cap'), dpr = Math.min(window.devicePixelRatio || 1, 2);
    var CAPS = start ? [[300, 4700, 'A fisherman was caught by a storm, far from home.'], [4900, 9100, 'Night fell. The waves grew, and the shore was nowhere to be seen.'], [9500, 14000, 'Then, through the dark… a light.']]
      : [[300, 4800, 'Following the light, he found his way between the rocks.'], [5100, 9300, 'At last, the boat touched land. Someone was waiting at the door, lantern in hand.'], [9600, 14600, 'It was his wife. She had kept the light burning all night, guiding him home.'], [14900, 18600, 'Guiding Light · The End']];
    var TOTAL = start ? 14800 : 19400, alive = true, t0 = performance.now(), shown = -1, notes = {};
    var rnd = guideRand(start ? 11 : 23), stars = [], rain = [];
    for (var i = 0; i < 90; i++) stars.push([rnd(), rnd() * 0.5, 0.4 + rnd() * 1.3, rnd() * 6]);
    for (var j = 0; j < 140; j++) rain.push([rnd(), rnd(), 0.6 + rnd() * 0.8]);
    var finish = function () { if (!alive) return; alive = false; el.classList.add('out'); setTimeout(function () { el.remove(); done && done(); }, 600); };
    el.querySelector('.glf-skip').onclick = finish;
    var ease = function (x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    var span = function (t, a, b) { return ease((t - a) / (b - a)); };
    var note = function (key, fn) { if (!notes[key]) { notes[key] = 1; try { fn(); } catch (e) {} } };
    function waveY(x, t, base, amp, k) { return base + amp * (Math.sin(x * 0.012 * k + t * 0.0016) * 0.6 + Math.sin(x * 0.027 * k - t * 0.0023) * 0.4); }
    function sea(W, H, t, hz, amp, col) {
      for (var L = 0; L < 4; L++) {
        var base = hz + (H - hz) * (0.08 + L * 0.27), a = amp * (0.45 + L * 0.35);
        g.beginPath(); g.moveTo(0, H);
        for (var x = 0; x <= W + 20; x += 14) g.lineTo(x, waveY(x + L * 130, t + L * 900, base, a, 1 + L * 0.15));
        g.lineTo(W, H); g.closePath(); g.fillStyle = col[L]; g.fill();
        g.strokeStyle = 'rgba(190,210,255,' + (0.1 + L * 0.05) + ')'; g.lineWidth = 1.5; g.stroke();
      }
    }
    function lighthouse(x, base, s, lit, beamAng, beamLen, beamA) {
      // the rock
      g.fillStyle = '#121a3d'; g.beginPath(); g.moveTo(x - 60 * s, base + 8 * s); g.quadraticCurveTo(x - 40 * s, base - 22 * s, x, base - 20 * s); g.quadraticCurveTo(x + 46 * s, base - 22 * s, x + 66 * s, base + 8 * s); g.closePath(); g.fill();
      var top = base - 150 * s;
      // beam
      if (beamA > 0) {
        g.save(); g.translate(x, top - 14 * s); g.rotate(beamAng);
        var bg = g.createLinearGradient(0, 0, beamLen, 0); bg.addColorStop(0, 'rgba(255,230,160,' + (0.55 * beamA) + ')'); bg.addColorStop(1, 'rgba(255,230,160,0)');
        g.fillStyle = bg; g.beginPath(); g.moveTo(0, -5 * s); g.lineTo(beamLen, -beamLen * 0.12); g.lineTo(beamLen, beamLen * 0.12); g.lineTo(0, 5 * s); g.closePath(); g.fill(); g.restore();
      }
      // tower, white with red bands
      g.fillStyle = '#e9e4da'; g.beginPath(); g.moveTo(x - 20 * s, base - 18 * s); g.lineTo(x - 12 * s, top); g.lineTo(x + 12 * s, top); g.lineTo(x + 20 * s, base - 18 * s); g.closePath(); g.fill();
      g.fillStyle = '#c4473e';
      [[0.25, 0.4], [0.6, 0.75]].forEach(function (b) { var y1 = base - 18 * s - (base - 18 * s - top) * b[0], y2 = base - 18 * s - (base - 18 * s - top) * b[1], w1 = 20 - 8 * b[0], w2 = 20 - 8 * b[1]; g.beginPath(); g.moveTo(x - w1 * s, y1); g.lineTo(x - w2 * s, y2); g.lineTo(x + w2 * s, y2); g.lineTo(x + w1 * s, y1); g.closePath(); g.fill(); });
      // door
      g.fillStyle = lit > 1 ? 'rgba(255,214,130,' + Math.min(1, lit - 1) + ')' : '#3a2f2a'; g.beginPath(); g.moveTo(x - 6 * s, base - 18 * s); g.lineTo(x - 6 * s, base - 34 * s); g.quadraticCurveTo(x, base - 40 * s, x + 6 * s, base - 34 * s); g.lineTo(x + 6 * s, base - 18 * s); g.fill();
      // gallery, lamp room and roof
      g.fillStyle = '#2b2440'; g.fillRect(x - 17 * s, top - 2 * s, 34 * s, 4 * s);
      var glow = g.createRadialGradient(x, top - 14 * s, 0, x, top - 14 * s, 46 * s); glow.addColorStop(0, 'rgba(255,226,150,' + (0.9 * Math.min(1, lit)) + ')'); glow.addColorStop(1, 'rgba(255,226,150,0)');
      g.fillStyle = glow; g.beginPath(); g.arc(x, top - 14 * s, 46 * s, 0, 7); g.fill();
      g.fillStyle = lit > 0.05 ? '#ffe6a0' : '#4b4766'; g.fillRect(x - 9 * s, top - 22 * s, 18 * s, 18 * s);
      g.fillStyle = '#c4473e'; g.beginPath(); g.moveTo(x - 13 * s, top - 22 * s); g.lineTo(x, top - 36 * s); g.lineTo(x + 13 * s, top - 22 * s); g.closePath(); g.fill();
      return { top: top, lamp: top - 14 * s };
    }
    function fisher(x, y, s, wave) {
      // a fisherman in a yellow raincoat and hat
      g.fillStyle = '#e2a93b'; g.beginPath(); g.moveTo(x - 7 * s, y); g.lineTo(x - 5 * s, y - 20 * s); g.lineTo(x + 5 * s, y - 20 * s); g.lineTo(x + 7 * s, y); g.closePath(); g.fill();
      g.fillStyle = '#f2c9a0'; g.beginPath(); g.arc(x, y - 25 * s, 5 * s, 0, 7); g.fill();
      g.fillStyle = '#e2a93b'; g.beginPath(); g.ellipse(x, y - 29 * s, 9 * s, 2.6 * s, 0, 0, 7); g.fill(); g.beginPath(); g.arc(x, y - 29 * s, 5.2 * s, Math.PI, 0); g.fill();
      if (wave) { g.strokeStyle = '#e2a93b'; g.lineWidth = 3 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 4 * s, y - 17 * s); g.lineTo(x + 12 * s, y - 28 * s - 3 * s * Math.sin(wave)); g.stroke(); }
    }
    function wife(x, y, s, lanternSwing, armUp) {
      // the keeper: a long dress, a shawl, hair in a bun, and a lantern
      g.fillStyle = '#7d3c58'; g.beginPath(); g.moveTo(x - 9 * s, y); g.quadraticCurveTo(x - 6 * s, y - 14 * s, x - 5 * s, y - 22 * s); g.lineTo(x + 5 * s, y - 22 * s); g.quadraticCurveTo(x + 6 * s, y - 14 * s, x + 9 * s, y); g.closePath(); g.fill();
      g.fillStyle = '#3c6e8f'; g.beginPath(); g.moveTo(x - 6 * s, y - 23 * s); g.lineTo(x + 6 * s, y - 23 * s); g.lineTo(x + 4 * s, y - 15 * s); g.lineTo(x - 4 * s, y - 15 * s); g.closePath(); g.fill();
      g.fillStyle = '#f2c9a0'; g.beginPath(); g.arc(x, y - 28 * s, 5 * s, 0, 7); g.fill();
      g.fillStyle = '#5a3424'; g.beginPath(); g.arc(x, y - 30 * s, 5.4 * s, Math.PI * 0.95, Math.PI * 2.05); g.fill(); g.beginPath(); g.arc(x + 1 * s, y - 35 * s, 3 * s, 0, 7); g.fill();
      var lx = x - 11 * s + Math.sin(lanternSwing) * 1.5 * s, ly = y - (armUp ? 30 : 14) * s;
      g.strokeStyle = '#7d3c58'; g.lineWidth = 2.6 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 4 * s, y - 20 * s); g.lineTo(lx, ly - 4 * s); g.stroke();
      var lg = g.createRadialGradient(lx, ly, 0, lx, ly, 34 * s); lg.addColorStop(0, 'rgba(255,214,120,.75)'); lg.addColorStop(1, 'rgba(255,214,120,0)');
      g.fillStyle = lg; g.beginPath(); g.arc(lx, ly, 34 * s, 0, 7); g.fill();
      g.fillStyle = '#ffd27a'; g.fillRect(lx - 3 * s, ly - 3 * s, 6 * s, 7 * s); g.fillStyle = '#2b2440'; g.fillRect(lx - 3.5 * s, ly - 5 * s, 7 * s, 2 * s);
    }
    function boat(x, y, s, ang, withFisher, waveArm) {
      g.save(); g.translate(x, y); g.rotate(ang);
      // lantern on the bow
      var lg = g.createRadialGradient(-30 * s, -18 * s, 0, -30 * s, -18 * s, 26 * s); lg.addColorStop(0, 'rgba(255,210,122,.6)'); lg.addColorStop(1, 'rgba(255,210,122,0)');
      g.fillStyle = lg; g.beginPath(); g.arc(-30 * s, -18 * s, 26 * s, 0, 7); g.fill();
      g.strokeStyle = '#3b2a20'; g.lineWidth = 2.4 * s; g.beginPath(); g.moveTo(2 * s, -6 * s); g.lineTo(2 * s, -60 * s); g.stroke();
      g.fillStyle = '#d8d0c0'; g.beginPath(); g.moveTo(4 * s, -58 * s); g.lineTo(28 * s, -14 * s); g.lineTo(4 * s, -14 * s); g.closePath(); g.fill();
      if (withFisher) fisher(-10 * s, -6 * s, s, waveArm);
      g.fillStyle = '#7a4f30'; g.beginPath(); g.moveTo(-36 * s, -8 * s); g.lineTo(38 * s, -8 * s); g.lineTo(26 * s, 8 * s); g.lineTo(-26 * s, 8 * s); g.closePath(); g.fill();
      g.fillStyle = '#5b3a24'; g.fillRect(-32 * s, -8 * s, 66 * s, 3 * s);
      g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(-30 * s, -18 * s, 3 * s, 0, 7); g.fill();
      g.restore();
    }
    function heart(x, y, s, a) {
      g.globalAlpha = a; g.fillStyle = '#ff7a95'; g.beginPath(); g.moveTo(x, y + 6 * s);
      g.bezierCurveTo(x - 12 * s, y - 2 * s, x - 6 * s, y - 12 * s, x, y - 5 * s); g.bezierCurveTo(x + 6 * s, y - 12 * s, x + 12 * s, y - 2 * s, x, y + 6 * s); g.fill(); g.globalAlpha = 1;
    }
    function frame(now) {
      if (!alive) return;
      var t = now - t0, W = window.innerWidth, H = window.innerHeight;
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      var s = Math.max(0.95, Math.min(1.7, Math.min(W / 760, H / 560))), hz = H * (W < H ? 0.6 : 0.56);
      // captions
      var c = -1; CAPS.forEach(function (k, n) { if (t >= k[0] && t < k[1]) c = n; });
      if (c !== shown) { shown = c; cap.classList.remove('on'); if (c >= 0) { cap.textContent = T0(CAPS[c][2]); cap.classList.toggle('title', !start && c === 3); void cap.offsetWidth; cap.classList.add('on'); } }
      if (start) {
        var calm = span(t, 9200, 13200), storm = 1 - calm * 0.7;
        var sky = g.createLinearGradient(0, 0, 0, hz); sky.addColorStop(0, '#070b1e'); sky.addColorStop(1, calm > 0 ? '#1d2a5c' : '#1a2246'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
        // flashes of lightning in the storm
        var flash = t < 9000 && (Math.abs(t - 1900) < 90 || Math.abs(t - 2080) < 60 || Math.abs(t - 6400) < 100) ? 0.35 : 0;
        if (flash) { g.fillStyle = 'rgba(200,215,255,' + flash + ')'; g.fillRect(0, 0, W, hz); note('thunder' + Math.round(t / 1000), function () { pluck(55, 0, 0.09, 1.6); pluck(41.2, 0.05, 0.08, 2); }); }
        // dark clouds
        g.fillStyle = 'rgba(14,18,40,' + (0.45 - calm * 0.25) + ')';
        for (var q = 0; q < 7; q++) { var cx = ((q * 0.19 + t * 0.00002 * (1 + q % 3)) % 1.3 - 0.15) * W, cy = H * (0.06 + (q % 3) * 0.07); for (var pf = 0; pf < 5; pf++) { g.beginPath(); g.arc(cx + (pf - 2) * 34 * s, cy + (pf % 2 ? -10 : 6) * s, (30 + (pf % 3) * 12) * s, 0, 7); g.fill(); } }
        // the lighthouse far away, once the storm eases
        var lhA = span(t, 9000, 10400), lx = W * 0.84, lbase = hz + 4;
        if (lhA > 0) {
          g.globalAlpha = lhA;
          var sweep = -Math.PI + ((t - 9000) / 2600) * Math.PI * 0.9, beamLen = W * 0.9;
          lighthouse(lx, lbase, s * 0.45, lhA, Math.min(sweep, -Math.PI * 0.94 + Math.sin(t / 900) * 0.06), beamLen, lhA);
          g.globalAlpha = 1;
          note('light', function () { pluck(659.25, 0, 0.05, 1.6); pluck(987.77, 0.12, 0.04, 1.8); pluck(1318.5, 0.26, 0.03, 2); });
        }
        sea(W, H, t, hz, 20 * s * storm, ['#18235a', '#121b4a', '#0d153c', '#091030']);
        var bx = W * 0.36, by = waveY(bx + 130, t + 900, hz + (H - hz) * 0.35, 20 * s * storm * 0.8, 1.15) - 4 * s;
        var lit = span(t, 10200, 11000) * (1 - span(t, 11800, 13000) * 0.5);
        boat(bx, by, s, Math.sin(t * 0.0021) * 0.32 * storm, true, calm > 0.4 ? t / 220 : 0);
        if (lit > 0) { var gl = g.createRadialGradient(bx, by - 30 * s, 0, bx, by - 30 * s, 120 * s); gl.addColorStop(0, 'rgba(255,230,160,' + (0.35 * lit) + ')'); gl.addColorStop(1, 'rgba(255,230,160,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H); }
        // rain
        var rainA = 1 - span(t, 9000, 12000);
        if (rainA > 0) { g.strokeStyle = 'rgba(180,200,240,' + (0.35 * rainA) + ')'; g.lineWidth = 1.2; g.beginPath(); rain.forEach(function (r) { var rx = ((r[0] + t * 0.00018 * r[2]) % 1) * (W + 200) - 100, ry = ((r[1] + t * 0.0011 * r[2]) % 1) * H; g.moveTo(rx, ry); g.lineTo(rx - 7, ry + 18); }); g.stroke(); }
      } else {
        var dawn = span(t, 9000, 15000);
        var sky2 = g.createLinearGradient(0, 0, 0, hz); sky2.addColorStop(0, '#0b1233'); sky2.addColorStop(0.75, dawn > 0 ? 'rgb(' + Math.round(38 + 110 * dawn) + ',' + Math.round(48 + 50 * dawn) + ',' + Math.round(100 - 10 * dawn) + ')' : '#26306a'); sky2.addColorStop(1, dawn > 0 ? 'rgb(' + Math.round(60 + 170 * dawn) + ',' + Math.round(60 + 90 * dawn) + ',' + Math.round(110 - 20 * dawn) + ')' : '#33407a');
        g.fillStyle = sky2; g.fillRect(0, 0, W, H);
        stars.forEach(function (st) { g.globalAlpha = (0.35 + 0.5 * Math.abs(Math.sin(now / 900 + st[3]))) * (1 - dawn * 0.8); g.fillStyle = '#fff'; g.beginPath(); g.arc(st[0] * W, st[1] * H, st[2], 0, 7); g.fill(); });
        g.globalAlpha = 1;
        var mx = W * 0.2, my = H * 0.16, mr = 22 * s; var mg = g.createRadialGradient(mx, my, 0, mx, my, mr * 4); mg.addColorStop(0, 'rgba(255,244,214,.25)'); mg.addColorStop(1, 'rgba(255,244,214,0)'); g.fillStyle = mg; g.beginPath(); g.arc(mx, my, mr * 4, 0, 7); g.fill();
        g.fillStyle = '#fff4d6'; g.beginPath(); g.arc(mx, my, mr, 0, 7); g.fill();
        var lxe = W * (W < H ? 0.74 : 0.78), lb = hz + 10 * s, door = 1 + span(t, 5600, 6600);
        var L2 = lighthouse(lxe, lb, s * 1.05, door, -Math.PI + Math.sin(t / 2200) * 0.05, W * 0.85, 1 - dawn * 0.5);
        sea(W, H, t, hz + 6, 5 * s, ['#1c2a63', '#162257', '#111b4a', '#0c143c']);
        // the pier from the lighthouse's rock
        var py = lb - 8 * s, p0 = lxe - 60 * s, p1 = W * (W < H ? 0.36 : 0.5);
        g.fillStyle = '#5b4030'; g.fillRect(p1, py - 4 * s, p0 - p1, 6 * s);
        for (var pp = p1 + 6 * s; pp < p0; pp += 26 * s) g.fillRect(pp, py, 4 * s, 22 * s);
        // the boat comes in
        var arrive = span(t, 200, 5000), bx2 = -60 * s + (p1 - 40 * s + 60 * s) * arrive, by2 = waveY(bx2 + 130, t + 900, hz + 6 + (H - hz) * 0.35, 5 * s * 0.8, 1.15) - 4 * s;
        by2 = Math.min(by2, py + 18 * s);
        var stepped = span(t, 5200, 6400), meet = span(t, 6600, 9400);
        boat(bx2, by2, s * 1.2, Math.sin(t * 0.0018) * 0.06, stepped <= 0, 0);
        var fx = p1 - 8 * s + stepped * 40 * s + meet * 70 * s, fy = py - 4 * s - Math.sin(stepped * Math.PI) * 16 * s;
        var wx = lxe - 10 * s - meet * ((lxe - 10 * s) - (fx + 30 * s)), wy = py - 4 * s;
        if (stepped > 0) fisher(fx, fy, s * 1.55, t > 9600 ? t / 200 : 0);
        if (door > 1.3) wife(wx, wy, s * 1.55, t / 260, t > 9600);
        if (t > 9600) { for (var h = 0; h < 3; h++) { var ht = (t - 9600 - h * 900) / 3000; if (ht > 0 && ht < 1) heart((fx + wx) / 2 + Math.sin(ht * 6 + h) * 10 * s, py - 50 * s - ht * 80 * s, s * (1 + h * 0.2), 1 - ht); } note('reveal', function () { [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { pluck(f, i * 0.14, 0.06, 2); }); }); }
        if (t > 14900) { g.fillStyle = 'rgba(6,9,26,' + (0.55 * span(t, 14900, 16000)) + ')'; g.fillRect(0, 0, W, H); }
      }
      // fade in and out
      var fade = Math.max(1 - span(t, 0, 700), span(t, TOTAL - 800, TOTAL));
      if (fade > 0) { g.fillStyle = 'rgba(4,6,18,' + fade + ')'; g.fillRect(0, 0, W, H); }
      if (t >= TOTAL) { finish(); return; }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
