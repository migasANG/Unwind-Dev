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
    var TOTAL = start ? 14800 : 19400, alive = true, t0 = performance.now(), shown = -1;
    var rnd = guideRand(start ? 11 : 23), stars = [], rain = [], spray = [];
    for (var i = 0; i < 90; i++) stars.push([rnd(), rnd() * 0.5, 0.4 + rnd() * 1.3, rnd() * 6]);
    for (var j = 0; j < 140; j++) rain.push([rnd(), rnd(), 0.6 + rnd() * 0.8]);
    // Each film has its own music; the game's theme fades out first and comes back after.
    var bus = null, ac0 = audio();
    if (ac0 && audioPrefs.music && M && M.glStormPiece) {
      introMusic = true;
      if (sectionBus) { var oldBus = sectionBus; oldBus.gain.cancelScheduledValues(ac0.currentTime); oldBus.gain.setTargetAtTime(0, ac0.currentTime, 0.2); setTimeout(function () { try { oldBus.disconnect(); } catch (e) {} }, 1500); sectionBus = null; playingTheme = -1; }
      bus = ac0.createGain(); bus.gain.value = start ? 0.62 : 0.85; bus.connect(duckBus);
      (start ? M.glStormPiece : M.glHomePiece)(ac0, bus, ac0.currentTime + 0.1);
    }
    var finish = function () {
      if (!alive) return; alive = false; el.classList.add('out');
      if (bus) { var b = bus, natural = performance.now() - t0 >= TOTAL - 50; b.gain.cancelScheduledValues(ac0.currentTime); b.gain.setTargetAtTime(0, ac0.currentTime, natural ? 0.5 : 0.2); setTimeout(function () { try { b.disconnect(); } catch (e) {} }, 3000); bus = null; }
      setTimeout(function () { introMusic = false; musicTick(); }, 500);
      setTimeout(function () { el.remove(); done && done(); }, 600);
    };
    el.querySelector('.glf-skip').onclick = finish;
    var ease = function (x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    var span = function (t, a, b) { return ease((t - a) / (b - a)); };
    function waveY(x, t, base, amp, k) { return base + amp * (Math.sin(x * 0.012 * k + t * 0.0016) * 0.6 + Math.sin(x * 0.027 * k - t * 0.0023) * 0.4); }
    function sea(W, H, t, hz, amp, col, from, to) {
      for (var L = from || 0; L < (to === undefined ? 4 : to); L++) {
        var base = hz + (H - hz) * (0.08 + L * 0.27), a = amp * (0.45 + L * 0.35);
        g.beginPath(); g.moveTo(0, H);
        for (var x = 0; x <= W + 20; x += 14) g.lineTo(x, waveY(x + L * 130, t + L * 900, base, a, 1 + L * 0.15));
        g.lineTo(W, H); g.closePath(); g.fillStyle = col[L]; g.fill();
        g.strokeStyle = 'rgba(190,210,255,' + (0.1 + L * 0.05) + ')'; g.lineWidth = 1.5; g.stroke();
      }
    }
    function layerY(H, hz, L) { return hz + (H - hz) * (0.08 + L * 0.27); }
    function lighthouse(x, base, s, lit, beamAng, beamLen, beamA, opt) {
      opt = opt || {};
      // The island: layered rocks that run down under the water (the sea in front hides their foot), a tuft of grass,
      // and the keeper's cottage beside the tower.
      g.fillStyle = '#0f1736'; g.beginPath(); g.moveTo(x - 92 * s, base + 70 * s); g.lineTo(x - 84 * s, base + 4 * s); g.quadraticCurveTo(x - 70 * s, base - 22 * s, x - 34 * s, base - 26 * s); g.quadraticCurveTo(x + 10 * s, base - 34 * s, x + 46 * s, base - 22 * s); g.quadraticCurveTo(x + 84 * s, base - 12 * s, x + 96 * s, base + 6 * s); g.lineTo(x + 104 * s, base + 70 * s); g.closePath(); g.fill();
      g.fillStyle = '#1a2550'; g.beginPath(); g.moveTo(x - 80 * s, base); g.quadraticCurveTo(x - 66 * s, base - 18 * s, x - 36 * s, base - 22 * s); g.quadraticCurveTo(x - 50 * s, base - 8 * s, x - 56 * s, base + 4 * s); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(x + 40 * s, base - 20 * s); g.quadraticCurveTo(x + 76 * s, base - 12 * s, x + 88 * s, base + 4 * s); g.quadraticCurveTo(x + 66 * s, base - 4 * s, x + 50 * s, base - 8 * s); g.closePath(); g.fill();
      g.fillStyle = '#24402f'; g.beginPath(); g.moveTo(x - 44 * s, base - 25 * s); g.quadraticCurveTo(x, base - 36 * s, x + 40 * s, base - 24 * s); g.quadraticCurveTo(x, base - 30 * s, x - 44 * s, base - 25 * s); g.fill();
      var gy = base - 28 * s;
      // the cottage (only in the far view)
      var hx = x - 50 * s;
      if (!opt.noHouse) {
      g.fillStyle = '#d9d2c4'; g.fillRect(hx - 22 * s, gy - 26 * s, 34 * s, 26 * s);
      g.fillStyle = '#8f3a33'; g.beginPath(); g.moveTo(hx - 27 * s, gy - 24 * s); g.lineTo(hx - 5 * s, gy - 42 * s); g.lineTo(hx + 17 * s, gy - 24 * s); g.closePath(); g.fill();
      g.fillStyle = '#5b3a2a'; g.fillRect(hx + 2 * s, gy - 46 * s, 5 * s, 12 * s);
      g.fillStyle = lit > 0.05 ? '#ffd98a' : '#3a3550'; g.fillRect(hx - 16 * s, gy - 19 * s, 9 * s, 8 * s);
      g.fillStyle = '#5b4636'; g.fillRect(hx - 16 * s, gy - 15.5 * s, 9 * s, 1.2 * s); g.fillRect(hx - 12 * s, gy - 19 * s, 1.2 * s, 8 * s);
      }
      var top = gy - 128 * s * (opt.tall || 1), bw = 18 * s, tw = 11 * s;
      // beam
      if (beamA > 0) {
        g.save(); g.translate(x, top - 15 * s); g.rotate(beamAng);
        var bg = g.createLinearGradient(0, 0, beamLen, 0); bg.addColorStop(0, 'rgba(255,230,160,' + (0.55 * beamA) + ')'); bg.addColorStop(1, 'rgba(255,230,160,0)');
        g.fillStyle = bg; g.beginPath(); g.moveTo(0, -5 * s); g.lineTo(beamLen, -beamLen * 0.12); g.lineTo(beamLen, beamLen * 0.12); g.lineTo(0, 5 * s); g.closePath(); g.fill(); g.restore();
      }
      // the tower: a stone plinth, then white and red bands, lit from the left
      g.fillStyle = '#6f6a78'; g.fillRect(x - bw - 4 * s, gy - 8 * s, (bw + 4 * s) * 2, 9 * s);
      var shade = g.createLinearGradient(x - bw, 0, x + bw, 0); shade.addColorStop(0, '#f4f0e8'); shade.addColorStop(0.6, '#e2dccf'); shade.addColorStop(1, '#b9b2a6');
      g.fillStyle = shade; g.beginPath(); g.moveTo(x - bw, gy - 8 * s); g.lineTo(x - tw, top); g.lineTo(x + tw, top); g.lineTo(x + bw, gy - 8 * s); g.closePath(); g.fill();
      var red = g.createLinearGradient(x - bw, 0, x + bw, 0); red.addColorStop(0, '#d65249'); red.addColorStop(0.6, '#c4473e'); red.addColorStop(1, '#93332c');
      g.fillStyle = red;
      var hgt = gy - 8 * s - top, wAt = function (f) { return bw - (bw - tw) * f; };
      (opt.tall ? [[0.14, 0.24], [0.38, 0.48], [0.62, 0.72], [0.86, 0.95]] : [[0.18, 0.33], [0.5, 0.65], [0.82, 0.94]]).forEach(function (b) { var y1 = gy - 8 * s - hgt * b[0], y2 = gy - 8 * s - hgt * b[1]; g.beginPath(); g.moveTo(x - wAt(b[0]), y1); g.lineTo(x - wAt(b[1]), y2); g.lineTo(x + wAt(b[1]), y2); g.lineTo(x + wAt(b[0]), y1); g.closePath(); g.fill(); });
      // two small windows up the tower
      g.fillStyle = lit > 0.05 ? '#ffd98a' : '#3a3550';
      (opt.tall ? [0.3, 0.55, 0.78] : [0.42, 0.74]).forEach(function (f) { var wy = gy - 8 * s - hgt * f; g.beginPath(); g.moveTo(x - 2.6 * s, wy + 4 * s); g.lineTo(x - 2.6 * s, wy - 2 * s); g.quadraticCurveTo(x, wy - 5 * s, x + 2.6 * s, wy - 2 * s); g.lineTo(x + 2.6 * s, wy + 4 * s); g.closePath(); g.fill(); });
      // the door (it lights up when it opens)
      g.fillStyle = lit > 1 ? 'rgba(255,214,130,' + Math.min(1, lit - 1) + ')' : '#3a2f2a'; g.beginPath(); g.moveTo(x - 6 * s, gy - 8 * s); g.lineTo(x - 6 * s, gy - 22 * s); g.quadraticCurveTo(x, gy - 28 * s, x + 6 * s, gy - 22 * s); g.lineTo(x + 6 * s, gy - 8 * s); g.fill();
      // gallery with its railing
      g.fillStyle = '#2b2440'; g.fillRect(x - tw - 6 * s, top - 2 * s, (tw + 6 * s) * 2, 4 * s);
      g.strokeStyle = '#2b2440'; g.lineWidth = 1.4 * s; g.beginPath(); g.moveTo(x - tw - 5 * s, top - 9 * s); g.lineTo(x + tw + 5 * s, top - 9 * s);
      for (var rp = -3; rp <= 3; rp++) { g.moveTo(x + rp * (tw + 5 * s) / 3, top - 2 * s); g.lineTo(x + rp * (tw + 5 * s) / 3, top - 9 * s); }
      g.stroke();
      // the lamp room: glass with frames, and its glow
      var glow = g.createRadialGradient(x, top - 15 * s, 0, x, top - 15 * s, 52 * s); glow.addColorStop(0, 'rgba(255,226,150,' + (0.9 * Math.min(1, lit)) + ')'); glow.addColorStop(1, 'rgba(255,226,150,0)');
      g.fillStyle = glow; g.beginPath(); g.arc(x, top - 15 * s, 52 * s, 0, 7); g.fill();
      g.fillStyle = lit > 0.05 ? '#ffe6a0' : '#4b4766'; g.fillRect(x - 8 * s, top - 23 * s, 16 * s, 18 * s);
      g.fillStyle = '#2b2440'; [-8, -2.7, 2.7, 8].forEach(function (dx) { g.fillRect(x + dx * s - 0.7 * s, top - 23 * s, 1.4 * s, 18 * s); });
      g.fillRect(x - 9 * s, top - 6 * s, 18 * s, 2 * s);
      // the dome, a ball and a vane
      g.fillStyle = '#c4473e'; g.beginPath(); g.moveTo(x - 11 * s, top - 22 * s); g.quadraticCurveTo(x, top - 40 * s, x + 11 * s, top - 22 * s); g.closePath(); g.fill();
      g.fillStyle = '#2b2440'; g.fillRect(x - 12 * s, top - 24 * s, 24 * s, 2.5 * s);
      g.beginPath(); g.arc(x, top - 34 * s, 2.4 * s, 0, 7); g.fill(); g.fillRect(x - 0.6 * s, top - 42 * s, 1.2 * s, 8 * s);
      return { top: top, lamp: top - 15 * s, ground: gy, plinth: gy - 8 * s, plinthL: x - bw - 4 * s };
    }
    function fisher(x, y, s, wave, reach) {
      // a fisherman in a yellow raincoat and hat; wave: waving at the light; reach (0..1): an arm held out to the right
      g.fillStyle = '#e2a93b'; g.beginPath(); g.moveTo(x - 7 * s, y); g.lineTo(x - 5 * s, y - 20 * s); g.lineTo(x + 5 * s, y - 20 * s); g.lineTo(x + 7 * s, y); g.closePath(); g.fill();
      g.fillStyle = '#f2c9a0'; g.beginPath(); g.arc(x, y - 25 * s, 5 * s, 0, 7); g.fill();
      g.fillStyle = '#e2a93b'; g.beginPath(); g.ellipse(x, y - 29 * s, 9 * s, 2.6 * s, 0, 0, 7); g.fill(); g.beginPath(); g.arc(x, y - 29 * s, 5.2 * s, Math.PI, 0); g.fill();
      g.strokeStyle = '#d29a30'; g.lineWidth = 3 * s; g.lineCap = 'round';
      if (wave) { g.beginPath(); g.moveTo(x + 4 * s, y - 17 * s); g.lineTo(x + 12 * s, y - 28 * s - 3 * s * Math.sin(wave)); g.stroke(); }
      else if (reach) { g.beginPath(); g.moveTo(x + 4 * s, y - 17 * s); g.lineTo(x + (6 + 8 * reach) * s, y - (9 + 9 * reach) * s); g.stroke(); }
    }
    function wife(x, y, s, swing, raise) {
      // the keeper: a long dress, a shawl, hair in a bun, and a lantern that she lifts (raise 0..1) towards him
      g.fillStyle = '#7d3c58'; g.beginPath(); g.moveTo(x - 9 * s, y); g.quadraticCurveTo(x - 6 * s, y - 14 * s, x - 5 * s, y - 22 * s); g.lineTo(x + 5 * s, y - 22 * s); g.quadraticCurveTo(x + 6 * s, y - 14 * s, x + 9 * s, y); g.closePath(); g.fill();
      g.fillStyle = '#3c6e8f'; g.beginPath(); g.moveTo(x - 6 * s, y - 23 * s); g.lineTo(x + 6 * s, y - 23 * s); g.lineTo(x + 4 * s, y - 15 * s); g.lineTo(x - 4 * s, y - 15 * s); g.closePath(); g.fill();
      g.fillStyle = '#f2c9a0'; g.beginPath(); g.arc(x, y - 28 * s, 5 * s, 0, 7); g.fill();
      g.fillStyle = '#5a3424'; g.beginPath(); g.arc(x, y - 30 * s, 5.4 * s, Math.PI * 0.95, Math.PI * 2.05); g.fill(); g.beginPath(); g.arc(x + 1 * s, y - 35 * s, 3 * s, 0, 7); g.fill();
      var lx = x - (10 + 1 * raise) * s + Math.sin(swing) * 2.2 * s * (1 - raise), ly = y - (12 + 30 * raise) * s + Math.abs(Math.cos(swing)) * 1 * s * (1 - raise);
      g.strokeStyle = '#6c3350'; g.lineWidth = 2.6 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 4 * s, y - 20 * s); g.lineTo(lx, ly - 5 * s); g.stroke();
      var r = (34 + 18 * raise) * s, lg = g.createRadialGradient(lx, ly, 0, lx, ly, r); lg.addColorStop(0, 'rgba(255,214,120,' + (0.7 + 0.2 * raise) + ')'); lg.addColorStop(1, 'rgba(255,214,120,0)');
      g.fillStyle = lg; g.beginPath(); g.arc(lx, ly, r, 0, 7); g.fill();
      g.strokeStyle = '#2b2440'; g.lineWidth = 1 * s; g.beginPath(); g.moveTo(lx, ly - 5 * s); g.lineTo(lx, ly - 3 * s); g.stroke();
      g.fillStyle = '#2b2440'; g.fillRect(lx - 3.5 * s, ly - 3.5 * s, 7 * s, 1.6 * s); g.fillStyle = '#ffd27a'; g.fillRect(lx - 3 * s, ly - 2 * s, 6 * s, 6.5 * s); g.fillStyle = '#2b2440'; g.fillRect(lx - 3.5 * s, ly + 4.5 * s, 7 * s, 1.4 * s);
    }
    function boat(x, y, s, ang, withFisher, waveArm, flap) {
      flap = flap || 0;
      // Close to the boat on the chart: a wooden hull with planks, a mainsail and a jib, a red pennant, a lantern on a
      // post at the stern and a coil of rope on deck. The bow points right. flap: how hard the wind shakes the sails.
      g.save(); g.translate(x, y); g.rotate(ang);
      var lx = -30 * s, ly = -34 * s;
      var lg = g.createRadialGradient(lx, ly, 0, lx, ly, 30 * s); lg.addColorStop(0, 'rgba(255,210,122,.6)'); lg.addColorStop(1, 'rgba(255,210,122,0)');
      g.fillStyle = lg; g.beginPath(); g.arc(lx, ly, 30 * s, 0, 7); g.fill();
      // mast, boom, pennant
      g.strokeStyle = '#4a3020'; g.lineCap = 'round'; g.lineWidth = 2.6 * s; g.beginPath(); g.moveTo(2 * s, -8 * s); g.lineTo(2 * s, -66 * s); g.stroke();
      g.lineWidth = 1.8 * s; g.beginPath(); g.moveTo(2 * s, -14 * s); g.lineTo(-24 * s, -14 * s); g.stroke();
      g.fillStyle = '#d24a3e'; g.beginPath(); g.moveTo(2 * s, -66 * s); g.lineTo(-12 * s, (-62 + 2.5 * flap) * s); g.lineTo(2 * s, -58 * s); g.closePath(); g.fill();
      // mainsail (behind the mast) and jib (to the bow)
      g.fillStyle = '#efe6d2'; g.beginPath(); g.moveTo(0, -62 * s); g.quadraticCurveTo(-14 * s, -40 * s, -23 * s, -16 * s); g.lineTo(0, -16 * s); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(160,140,110,.6)'; g.lineWidth = 1 * s; g.beginPath(); g.moveTo(-3 * s, -46 * s); g.quadraticCurveTo(-10 * s, -34 * s, -14 * s, -20 * s); g.stroke();
      g.fillStyle = '#f7f0df'; g.beginPath(); g.moveTo(5 * s, -60 * s); g.quadraticCurveTo((22 + 5 * flap) * s, (-36 + 3 * flap) * s, 34 * s, -12 * s); g.lineTo(5 * s, -12 * s); g.closePath(); g.fill();
      // lantern post at the stern
      g.strokeStyle = '#4a3020'; g.lineWidth = 2 * s; g.beginPath(); g.moveTo(-34 * s, -8 * s); g.lineTo(-34 * s, -40 * s); g.lineTo(-28 * s, -40 * s); g.stroke();
      g.fillStyle = '#2b2440'; g.fillRect(lx - 3.5 * s, ly - 6 * s, 7 * s, 2 * s); g.fillStyle = '#ffd27a'; g.fillRect(lx - 3 * s, ly - 4 * s, 6 * s, 8 * s); g.fillStyle = '#2b2440'; g.fillRect(lx - 3.5 * s, ly + 4 * s, 7 * s, 1.6 * s);
      // on deck: a coil of rope
      g.strokeStyle = '#c9a774'; g.lineWidth = 1.6 * s; g.beginPath(); g.ellipse(-12 * s, -10 * s, 5 * s, 2.2 * s, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(-12 * s, -12 * s, 3.4 * s, 1.5 * s, 0, 0, 7); g.stroke();
      if (withFisher) fisher(-20 * s, -8 * s, s, waveArm);
      // the hull: planks, a rail and two portholes
      g.fillStyle = '#8a5a36'; g.beginPath(); g.moveTo(-38 * s, -9 * s); g.lineTo(44 * s, -11 * s); g.quadraticCurveTo(36 * s, 4 * s, 24 * s, 10 * s); g.lineTo(-28 * s, 10 * s); g.quadraticCurveTo(-36 * s, 2 * s, -38 * s, -9 * s); g.closePath(); g.fill();
      g.strokeStyle = '#6a4228'; g.lineWidth = 1.3 * s; g.beginPath(); g.moveTo(-35 * s, -2 * s); g.quadraticCurveTo(4 * s, 0, 38 * s, -4 * s); g.moveTo(-31 * s, 4 * s); g.quadraticCurveTo(4 * s, 6 * s, 32 * s, 3 * s); g.stroke();
      g.fillStyle = '#5b3a24'; g.beginPath(); g.moveTo(-39 * s, -11 * s); g.lineTo(45 * s, -13 * s); g.lineTo(44 * s, -9.5 * s); g.lineTo(-38 * s, -7.5 * s); g.closePath(); g.fill();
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
        if (flash) { g.fillStyle = 'rgba(200,215,255,' + flash + ')'; g.fillRect(0, 0, W, hz); }
        // dark clouds
        g.fillStyle = 'rgba(14,18,40,' + (0.45 - calm * 0.25) + ')';
        for (var q = 0; q < 7; q++) { var cx = ((q * 0.19 + t * 0.00002 * (1 + q % 3)) % 1.3 - 0.15) * W, cy = H * (0.06 + (q % 3) * 0.07); for (var pf = 0; pf < 5; pf++) { g.beginPath(); g.arc(cx + (pf - 2) * 34 * s, cy + (pf % 2 ? -10 : 6) * s, (30 + (pf % 3) * 12) * s, 0, 7); g.fill(); } }
        // the lighthouse far away, once the storm eases
        var lhA = span(t, 9000, 10400), lx = W * 0.84, lbase = layerY(H, hz, 0) + 6 * s;
        if (lhA > 0) {
          g.globalAlpha = lhA;
          var sweep = -Math.PI + ((t - 9000) / 2600) * Math.PI * 0.9, beamLen = W * 0.9;
          lighthouse(lx, lbase, s * 0.45, lhA, Math.min(sweep, -Math.PI * 0.94 + Math.sin(t / 900) * 0.06), beamLen, lhA);
          g.globalAlpha = 1;
        }
        sea(W, H, t, hz, 20 * s * storm, ['#18235a', '#121b4a', '#0d153c', '#091030']);
        var amp1 = 20 * s * storm * 0.8, base1 = hz + (H - hz) * 0.35, bx = W * 0.36 + Math.sin(t * 0.0007) * 18 * s * storm;
        var wy = function (x) { return waveY(x + 130, t + 900, base1, amp1, 1.15); };
        var by = wy(bx) + 1 * s, slope = Math.atan2(wy(bx + 30 * s) - wy(bx - 30 * s), 60 * s);
        var ang = slope * 1.15 + Math.sin(t * 0.0047) * 0.06 * storm, lift = (wy(bx) - wy(bx + 4)) * 0.6;
        var lit = span(t, 10200, 11000) * (1 - span(t, 11800, 13000) * 0.5);
        var fl = Math.sin(t * 0.03) * storm + Math.sin(t * 0.071) * 0.5 * storm;
        boat(bx, by - lift, s * 1.1, ang, true, calm > 0.4 ? t / 260 : 0, fl);
        // the near water laps over the foot of the hull
        g.save(); g.beginPath(); g.rect(bx - 70 * s, by - 20 * s, 140 * s, H); g.clip();
        var crest = []; for (var wxp = bx - 70 * s; wxp <= bx + 70 * s; wxp += 6) crest.push([wxp, wy(wxp) + 4 * s]);
        g.beginPath(); g.moveTo(bx - 70 * s, H); crest.forEach(function (pt) { g.lineTo(pt[0], pt[1]); }); g.lineTo(bx + 70 * s, H); g.closePath(); g.fillStyle = '#121b4a'; g.fill();
        g.beginPath(); crest.forEach(function (pt, n) { if (n) g.lineTo(pt[0], pt[1]); else g.moveTo(pt[0], pt[1]); }); g.strokeStyle = 'rgba(200,215,255,.2)'; g.lineWidth = 1.5; g.stroke(); g.restore();
        // spray where the bow slams into the waves
        if (storm > 0.4) { var slam = Math.max(0, Math.sin(t * 0.0016 + 1.1)); if (slam > 0.92 && spray.length < 40) for (var sp = 0; sp < 3; sp++) spray.push({ x: bx + 38 * s, y: by - 6 * s, vx: (0.6 + rnd() * 1.6) * s, vy: -(1.6 + rnd() * 2.2) * s, life: 1 }); }
        g.fillStyle = 'rgba(220,230,255,.7)';
        spray = spray.filter(function (d) { d.x += d.vx; d.y += d.vy; d.vy += 0.12 * s; d.life -= 0.025; if (d.life > 0) { g.globalAlpha = d.life * 0.8; g.beginPath(); g.arc(d.x, d.y, 1.8 * s, 0, 7); g.fill(); } return d.life > 0; }); g.globalAlpha = 1;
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
        var seaCols = ['#1c2a63', '#162257', '#111b4a', '#0c143c'], near = layerY(H, hz + 6, 1);
        sea(W, H, t, hz + 6, 5 * s, seaCols, 0, 1);
        // the lighthouse's island sits in the water: the near sea is drawn over its foot
        var ls = s * 1.05, lxe = W * (W < H ? 0.74 : 0.78), lb = near + 4 * s, door = 1 + span(t, 5600, 6600);
        var L2 = lighthouse(lxe, lb, ls, door, -Math.PI + Math.sin(t / 2200) * 0.05, W * 0.85, 1 - dawn * 0.5, { noHouse: true, tall: 1.5 });
        sea(W, H, t, hz + 6, 5 * s, seaCols, 1, 2);
        // the pier: low over the water, out from a stone landing on the island; steps climb from the landing to the door
        var py = near - 8 * s, p1 = W * (W < H ? 0.36 : 0.5), land0 = lxe - 74 * ls, land1 = lxe - 46 * ls, p0 = land0;
        var stTop = { x: L2.plinthL + 2 * ls, y: L2.plinth }, stFoot = { x: land1, y: py - 5 * s };
        g.fillStyle = '#5c5868'; g.beginPath(); g.moveTo(land0, py - 5 * s); g.lineTo(land1 + 4 * ls, py - 5 * s); g.lineTo(land1 + 8 * ls, py + 14 * s); g.lineTo(land0 - 2 * s, py + 14 * s); g.closePath(); g.fill();
        g.fillStyle = '#76717f'; g.fillRect(land0, py - 5 * s, land1 + 4 * ls - land0, 2 * s);
        var nSteps = 6; for (var k = 0; k < nSteps; k++) { var f0 = k / nSteps, f1 = (k + 1) / nSteps, sx0 = stFoot.x + (stTop.x - stFoot.x) * f0, sy1 = stFoot.y + (stTop.y - stFoot.y) * f1;
          g.fillStyle = k % 2 ? '#6a6676' : '#625e6f'; g.fillRect(sx0, sy1, stTop.x - sx0 + 6 * ls, (stFoot.y - sy1)); g.fillStyle = '#7f7a88'; g.fillRect(sx0, sy1, stTop.x - sx0 + 6 * ls, 1.4 * s); }
        g.strokeStyle = '#3b3346'; g.lineWidth = 1.6 * s; g.beginPath(); g.moveTo(stFoot.x - 2 * s, stFoot.y - 12 * s); g.lineTo(stTop.x - 2 * s, stTop.y - 12 * s); g.moveTo(stFoot.x - 2 * s, stFoot.y); g.lineTo(stFoot.x - 2 * s, stFoot.y - 12 * s); g.moveTo(stTop.x - 2 * s, stTop.y); g.lineTo(stTop.x - 2 * s, stTop.y - 12 * s); g.stroke();
        g.fillStyle = '#4a3326'; for (var pp = p1 + 6 * s; pp < p0; pp += 26 * s) g.fillRect(pp, py, 4 * s, 18 * s);
        g.fillStyle = '#6b4a34'; g.fillRect(p1, py - 5 * s, p0 - p1 + 2 * s, 6 * s);
        g.fillStyle = '#7d5a40'; g.fillRect(p1, py - 5 * s, p0 - p1 + 2 * s, 1.6 * s);
        g.fillStyle = '#4a3326'; g.fillRect(p1 + 2 * s, py - 14 * s, 3.4 * s, 10 * s);
        // the boat comes in and ties up at the end of the pier
        var arrive = span(t, 200, 5000), bx2 = -60 * s + (p1 - 44 * s + 60 * s) * arrive, by2 = waveY(bx2 + 130, t + 900, near, 5 * s * 0.8, 1.15) - 2 * s;
        boat(bx2, by2, s * 1.2, Math.sin(t * 0.0018) * 0.05 + (1 - arrive) * Math.sin(t * 0.004) * 0.04, span(t, 5200, 5600) <= 0, 0, 0.15 * Math.sin(t * 0.01) * (1 - arrive));
        // they walk to each other: she comes out, down the steps and along the pier; he steps ashore, waits, then goes to her
        var meetX = (p1 + land0) / 2 + 10 * s, fs = s * 1.55;
        var hop = span(t, 5200, 6000), fGo = span(t, 7400, 9400), fx = p1 - 6 * s + hop * 30 * s + fGo * (meetX - 21 * s - (p1 + 24 * s)), fy = py - 5 * s - Math.sin(hop * Math.PI) * 14 * s;
        var path = [{ x: lxe, y: L2.plinth }, stTop, stFoot, { x: land0, y: py - 5 * s }, { x: meetX + 21 * s, y: py - 5 * s }], plen = 0, segs = [];
        for (var q = 1; q < path.length; q++) { var dl = Math.hypot(path[q].x - path[q - 1].x, path[q].y - path[q - 1].y); segs.push(dl); plen += dl; }
        var wGo = span(t, 6300, 9400), d = wGo * plen, wxp = path[0].x, wyp = path[0].y;
        for (q = 1; q < path.length; q++) { if (d <= segs[q - 1]) { var u = segs[q - 1] ? d / segs[q - 1] : 0; wxp = path[q - 1].x + (path[q].x - path[q - 1].x) * u; wyp = path[q - 1].y + (path[q].y - path[q - 1].y) * u; break; } d -= segs[q - 1]; wxp = path[q].x; wyp = path[q].y; }
        var wWalk = wGo > 0 && wGo < 1, fWalk = fGo > 0 && fGo < 1;
        // the meeting: she lifts the lantern between them, he reaches for her, they lean in
        var lift = span(t, 9300, 10300), lean = span(t, 10100, 11000) * 2.5 * s;
        if (hop > 0) fisher(fx + lean, fy - (fWalk ? Math.abs(Math.sin(t / 130)) * 2 * s : 0), fs, 0, span(t, 9500, 10400));
        if (door > 1.3) wife(wxp - lean, wyp - (wWalk ? Math.abs(Math.sin(t / 140)) * 2 * s : 0), fs, wWalk ? t / 140 : t / 600, lift);
        if (t > 10300) { for (var h = 0; h < 3; h++) { var ht = (t - 10300 - h * 800) / 3000; if (ht > 0 && ht < 1) heart(meetX + Math.sin(ht * 6 + h) * 9 * s, py - 62 * s - ht * 80 * s, s * (1 + h * 0.2), Math.min(1, ht * 5) * (1 - ht)); } }
        sea(W, H, t, hz + 6, 5 * s, seaCols, 2, 4);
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
