  /* ---------- Guiding Light, the fable ----------
     The last Fable. It opens with a short film (a fisherman lost in a storm sees the lighthouse's light), asks how to
     play (solo, a friend on this device, or a friend online), plays one Medium sea, on Normal, of Guiding Light, and a won game ends
     with a second film: the boat reaches the lighthouse, and the keeper at the light was his wife all along.
     Both films are drawn on a canvas, in the game's night colours, and can be skipped. */
  var GL_STORY = { size: 1, hard: false };
  function glIndex() { for (var i = 0; i < BOARDING.length; i++) if (BOARDING[i].set === 'light3' && !BOARDING[i].hidden) return i; return -1; }
  function glStart() {
    if (DEMO) { demoLocked(function () { levelsSheet('poems'); }); return; }
    if (!lightOpen()) { levelsSheet('poems', false, 'light3'); return; }
    if ($('sheetHost').firstChild) closeSheet();
    glFilm('start', glChoice);
  }
  function glChoice() {
    var html = '<div class="row" id="glChoiceCard"><h2>Guiding Light</h2><button class="close" id="x" aria-label="Close">×</button></div>' +
      '<p class="note">This fable is played by two: the lighthouse keeper, who sees the sea only in flashes of the beam and draws the chart, and the boat\'s captain, who sails by that chart alone. One sea, Medium size, on Normal.</p>' +
      '<div class="modes"><button id="glSolo"><b>Solo</b><span>Play both the keeper and the captain on this device.</span></button>' +
      '<button id="glLocal"><b>With a friend, on this device</b><span>Pass the phone between the keeper and the captain.</span></button>' +
      '<button id="glOnline"><b>With friends, online</b><span>Two to five players, each on your own phone or computer, talking as you play.</span></button></div>' +
      '<div class="chapter">How to play</div><div class="modes"><button id="glHow"><b>How Guiding Light works</b><span>Both roles, the light, the chart and the radar.</span></button></div>' +
      '<button class="tomenu" id="glBack">Back to the Fables</button>';
    var s = $('glChoiceCard') ? sheetInPlace(html) : sheet(html, 'tall lobby');
    s.querySelector('#x').onclick = closeSheet;
    s.querySelector('#glBack').onclick = function () { levelsSheet('poems', false, 'light3'); };
    s.querySelector('#glSolo').onclick = function () { track('gl_story_play', { how: 'solo' }); openGuide3Local(GL_STORY, glIndex(), true); };
    s.querySelector('#glLocal').onclick = function () { track('gl_story_play', { how: 'local' }); openGuide3Local(GL_STORY, glIndex()); };
    s.querySelector('#glOnline').onclick = glOnline;
    s.querySelector('#glHow').onclick = function () { g3Help('all', glChoice); };
  }
  var glPlayers = 2;
  function glOnline() {
    var html = '<div class="row" id="glChoiceCard"><h2>With friends, online</h2><button class="close" id="x" aria-label="Close">×</button></div>' +
      '<p class="note">One of you hosts and sends the room code; the others enter it. Seat 1 keeps the lighthouse, the others sail. Talk to each other while you play, by call or side by side.</p>' +
      '<div class="setting"><span>Players<small>' + G3_PLAYERS_SAY[glPlayers] + '</small></span></div><div class="sizes lseg" role="group" aria-label="Players">' + G3_PLAYERS.map(function (n) { return '<button data-glp="' + n[0] + '" aria-pressed="' + (n[0] === glPlayers) + '">' + n[1] + '</button>'; }).join('') + '</div>' +
      '<button class="obig" id="glHost"><b>Host a room</b><span>Send the room code to whoever is playing.</span></button>' +
      '<button class="obig" id="glCode"><b>Enter a room code</b><span>Your friend sent you a code.</span></button>' +
      '<button class="tomenu" id="glBack">Back</button>';
    var s = sheetInPlace(html);
    s.querySelector('#x').onclick = closeSheet;
    s.querySelector('#glBack').onclick = glChoice;
    s.querySelector('#glHost').onclick = function () { track('gl_story_play', { how: glPlayers === 2 ? 'online' : 'online' + glPlayers }); lobby = null; hostOnline(this, Object.assign(g3Room(glPlayers), { gsize: GL_STORY.size, ghard: GL_STORY.hard })); };
    s.querySelectorAll('[data-glp]').forEach(function (b) { b.onclick = function () { glPlayers = +b.getAttribute('data-glp'); glOnline(); }; });
    s.querySelector('#glCode').onclick = function () { onlineSheet('home', 0, '', true); };
  }

  // The films. kind 'start': the storm and the light. kind 'end': home, and who kept the light.
  // Story music: the game's theme fades out and a piece plays on its own bus (again and again with loop) until stop.
  function storyMusic(piece, gain, loop) {
    var ac0 = audio(), bus = null, timer = null, alive = true;
    if (!ac0 || !audioPrefs.music || !M || !M[piece]) return function () {};
    introMusic = true;
    if (sectionBus) { var oldBus = sectionBus; oldBus.gain.cancelScheduledValues(ac0.currentTime); oldBus.gain.setTargetAtTime(0, ac0.currentTime, 0.2); setTimeout(function () { try { oldBus.disconnect(); } catch (e) {} }, 1500); sectionBus = null; playingTheme = -1; }
    bus = ac0.createGain(); bus.gain.value = gain; bus.connect(duckBus);
    var play = function () { if (!alive) return; var len = M[piece](ac0, bus, ac0.currentTime + 0.1); if (loop) timer = setTimeout(play, len * 1000); };
    play();
    return function (slow) { if (!alive) return; alive = false; clearTimeout(timer); bus.gain.cancelScheduledValues(ac0.currentTime); bus.gain.setTargetAtTime(0, ac0.currentTime, slow ? 0.5 : 0.2); var b = bus; setTimeout(function () { try { b.disconnect(); } catch (e) {} }, 3000); };
  }
  // The game's music comes back only once no story screen is left.
  function storyMusicBack() { setTimeout(function () { if (!document.querySelector('#glFilm:not(.out), #glMsg:not(.out), #poemEnd:not(.out)')) { introMusic = false; musicTick(); } }, 700); }
  // seamless: the next screen (done) opens on top before this one goes, so nothing shows in between.
  function glFilm(kind, done, seamless) {
    var start = kind === 'start';
    var el = document.createElement('div');
    el.id = 'glFilm'; el.className = 'notr';
    el.innerHTML = '<canvas aria-hidden="true"></canvas><p class="glf-cap" role="status"></p><button type="button" class="glf-skip">' + T0('Skip') + '</button>';
    document.body.appendChild(el);
    var cv = el.querySelector('canvas'), g = cv.getContext('2d'), cap = el.querySelector('.glf-cap'), dpr = Math.min(window.devicePixelRatio || 1, 2);
    var CAPS = start ? [[300, 4700, 'A fisherman was caught by a storm, far from home.'], [4900, 9100, 'Night fell. The waves grew, and the shore was nowhere to be seen.'], [9500, 14000, 'Then, through the dark… a light.']]
      : [[300, 4800, 'Following the light, he found his way between the rocks.'], [5100, 9300, 'At last, the boat touched land. Someone was waiting at the door, lantern in hand.'], [9600, 14600, 'It was his wife. She had kept the light burning all night, guiding him home.'], [14900, 18600, 'Guiding Light · The End']];
    var TOTAL = start ? 14800 : 19400, alive = true, t0 = performance.now(), shown = -1;
    var rnd = guideRand(start ? 11 : 23), stars = [], rain = [];
    for (var i = 0; i < 90; i++) stars.push([rnd(), rnd() * 0.5, 0.4 + rnd() * 1.3, rnd() * 6]);
    for (var j = 0; j < 140; j++) rain.push([rnd(), rnd(), 0.6 + rnd() * 0.8]);
    // Each film has its own music; the game's theme fades out first and comes back after.
    var stopMusic = storyMusic(start ? 'glStormPiece' : 'glHomePiece', start ? 0.68 : 0.82, false);
    var finish = function () {
      if (!alive) return; alive = false;
      stopMusic(performance.now() - t0 >= TOTAL - 50);
      if (seamless) { el.classList.add('out-now'); if (done) done(); setTimeout(function () { el.remove(); storyMusicBack(); }, 400); return; }
      el.classList.add('out');
      if (done) done();
      storyMusicBack();
      setTimeout(function () { el.remove(); }, 600);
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
    function lip(W, H, t, hz, amp, col, L, drop) {
      var base = hz + (H - hz) * (0.08 + L * 0.27), a = amp * (0.45 + L * 0.35);
      g.beginPath(); g.moveTo(0, H);
      for (var x = 0; x <= W + 20; x += 10) g.lineTo(x, waveY(x + L * 130, t + L * 900, base, a, 1 + L * 0.15) + drop);
      g.lineTo(W, H); g.closePath(); g.fillStyle = col[L]; g.fill();
    }
    function layerY(H, hz, L) { return hz + (H - hz) * (0.08 + L * 0.27); }
    function lighthouse(x, base, s, lit, beamAng, beamLen, beamA, opt) {
      opt = opt || {}; var quayInfo = null;
      // The island: layered rocks that run down under the water (the sea in front hides their foot), a tuft of grass,
      // and the keeper's cottage beside the tower.
      g.fillStyle = '#0f1736'; g.beginPath(); g.moveTo(x - 92 * s, base + 70 * s); g.lineTo(x - 84 * s, base + 4 * s); g.quadraticCurveTo(x - 70 * s, base - 22 * s, x - 34 * s, base - 26 * s); g.quadraticCurveTo(x + 10 * s, base - 34 * s, x + 46 * s, base - 22 * s); g.quadraticCurveTo(x + 84 * s, base - 12 * s, x + 96 * s, base + 6 * s); g.lineTo(x + 104 * s, base + 70 * s); g.closePath(); g.fill();
      g.fillStyle = '#1a2550'; g.beginPath(); g.moveTo(x - 80 * s, base); g.quadraticCurveTo(x - 66 * s, base - 18 * s, x - 36 * s, base - 22 * s); g.quadraticCurveTo(x - 50 * s, base - 8 * s, x - 56 * s, base + 4 * s); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(x + 40 * s, base - 20 * s); g.quadraticCurveTo(x + 76 * s, base - 12 * s, x + 88 * s, base + 4 * s); g.quadraticCurveTo(x + 66 * s, base - 4 * s, x + 50 * s, base - 8 * s); g.closePath(); g.fill();
      g.fillStyle = '#24402f'; g.beginPath(); g.moveTo(x - 44 * s, base - 25 * s); g.quadraticCurveTo(x, base - 36 * s, x + 40 * s, base - 24 * s); g.quadraticCurveTo(x, base - 30 * s, x - 44 * s, base - 25 * s); g.fill();
      var gy = base - 28 * s;
      var top = gy - 128 * s * (opt.tall || 1), bw = 18 * s, tw = 11 * s, u = tw / 8.5, lampY = top - 9.5 * u;
      if (opt.quay) {
        // A stone quay built into the island's left side, its top level with the pier, its face going down into the
        // sea; steps climb from it, against the rock, up to the tower's plinth, with a rail.
        var q = opt.quay, qTop = q.top, qL = q.x, qR = x - 30 * s, foot = base + 60 * s;
        g.fillStyle = '#4f4b5c'; g.beginPath(); g.moveTo(qL, foot); g.lineTo(qL, qTop); g.lineTo(qR, qTop); g.lineTo(qR + 10 * s, foot); g.closePath(); g.fill();
        g.fillStyle = '#6d6979'; g.fillRect(qL, qTop - 2 * s, qR - qL, 3.2 * s);
        g.strokeStyle = 'rgba(30,26,44,.5)'; g.lineWidth = 1 * s; g.beginPath();
        for (var row = 0; row < 4; row++) { var ry = qTop + 7 * s + row * 9 * s; g.moveTo(qL, ry); g.lineTo(qR + 2 * s, ry); for (var bxq = qL + ((row % 2) ? 8 : 16) * s; bxq < qR; bxq += 16 * s) { g.moveTo(bxq, ry - 9 * s); g.lineTo(bxq, ry); } }
        g.stroke();
        var sx0 = qL + (qR - qL) * 0.45, sx1 = x - bw - 2 * s, sy1 = gy - 8 * s, n = 7;
        for (var k = 0; k < n; k++) { var f0 = k / n, f1 = (k + 1) / n, ax = sx0 + (sx1 - sx0) * f0, ay = qTop + (sy1 - qTop) * f1;
          g.fillStyle = k % 2 ? '#625e6f' : '#5a5668'; g.fillRect(ax, ay, sx1 - ax + 4 * s, qTop - ay + 1 * s); g.fillStyle = '#7c7787'; g.fillRect(ax, ay, sx1 - ax + 4 * s, 1.3 * s); }
        g.strokeStyle = '#3b3346'; g.lineWidth = 1.5 * s; g.beginPath(); g.moveTo(sx0 + 2 * s, qTop - 11 * s); g.lineTo(sx1 + 2 * s, sy1 - 11 * s);
        [0, 0.5, 1].forEach(function (f) { var px = sx0 + 2 * s + (sx1 - sx0) * f, pyy = qTop + (sy1 - qTop) * f; g.moveTo(px, pyy); g.lineTo(px, pyy - 11 * s); }); g.stroke();
        quayInfo = { stepFoot: { x: sx0, y: qTop }, stepTop: { x: sx1, y: sy1 } };
      }
      // beam
      if (beamA > 0) {
        g.save(); g.translate(x, lampY); g.rotate(beamAng);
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
      var doorPath = function () { g.beginPath(); g.moveTo(x - 6 * s, gy - 8 * s); g.lineTo(x - 6 * s, gy - 22 * s); g.quadraticCurveTo(x, gy - 28 * s, x + 6 * s, gy - 22 * s); g.lineTo(x + 6 * s, gy - 8 * s); };
      g.fillStyle = '#3a2f2a'; doorPath(); g.fill();
      if (lit > 1) { g.fillStyle = 'rgba(255,214,130,' + Math.min(1, lit - 1) + ')'; doorPath(); g.fill(); }
      // The top is the game intro's lighthouse (lighthouseArt): its units are u, its tower top (-76) sits at top.
      var X = function (v) { return x + v * u; }, Y = function (v) { return top + (v + 76) * u; };
      var rr = function (x0, y0, w, h, r, col) { g.fillStyle = col; g.beginPath(); if (g.roundRect) g.roundRect(X(x0), Y(y0), w * u, h * u, r * u); else g.rect(X(x0), Y(y0), w * u, h * u); g.fill(); };
      var halo = g.createRadialGradient(x, lampY, 0, x, lampY, 52 * s); halo.addColorStop(0, 'rgba(255,226,150,' + (0.7 * Math.min(1, lit)) + ')'); halo.addColorStop(1, 'rgba(255,226,150,0)');
      g.fillStyle = halo; g.beginPath(); g.arc(x, lampY, 52 * s, 0, 7); g.fill();
      // the gallery: a dark walkway with a railing, wider than the tower top it rests on
      rr(-14, -79, 28, 4.5, 1.5, '#3a3f66');
      g.strokeStyle = '#3a3f66'; g.lineWidth = 1.4 * u; g.lineCap = 'round'; g.beginPath();
      [-13, -6.5, 0, 6.5, 13].forEach(function (v) { g.moveTo(X(v), Y(-79)); g.lineTo(X(v), Y(-84)); }); g.moveTo(X(-13.5), Y(-84)); g.lineTo(X(13.5), Y(-84)); g.stroke();
      // the lamp room: glass with dark frames, sitting on the gallery
      rr(-8.5, -93, 17, 15, 1.5, '#3a3f66'); rr(-6.5, -91.5, 13, 12, 1, lit > 0.05 ? '#ffe9a8' : '#4b4766');
      g.strokeStyle = '#d9b867'; g.lineWidth = 1 * u; g.beginPath(); g.moveTo(X(-2.2), Y(-91.5)); g.lineTo(X(-2.2), Y(-79.5)); g.moveTo(X(2.2), Y(-91.5)); g.lineTo(X(2.2), Y(-79.5)); g.stroke();
      // a rounded red roof with a small vent ball on top, overlapping the lamp room
      g.fillStyle = '#c0394b'; g.beginPath(); g.moveTo(X(-11), Y(-92)); g.quadraticCurveTo(X(-10), Y(-101), X(0), Y(-104)); g.quadraticCurveTo(X(10), Y(-101), X(11), Y(-92)); g.closePath(); g.fill();
      rr(-11.5, -93.5, 23, 3, 1.5, '#9e2c3c');
      g.fillStyle = '#9e2c3c'; g.beginPath(); g.arc(X(0), Y(-106), 2.2 * u, 0, 7); g.fill();
      // the lamp's own glow, as in the intro
      var lamp = g.createRadialGradient(x, lampY, 0, x, lampY, 26 * u); lamp.addColorStop(0, 'rgba(255,233,168,' + (0.6 * Math.min(1, lit)) + ')'); lamp.addColorStop(1, 'rgba(255,233,168,0)');
      g.fillStyle = lamp; g.beginPath(); g.arc(x, lampY, 26 * u, 0, 7); g.fill();
      return { top: top, lamp: lampY, ground: gy, plinth: gy - 8 * s, plinthL: x - bw - 4 * s, quay: quayInfo };
    }
    function fisher(x, y, s, wave, hold) {
      // a fisherman in a yellow raincoat and hat; wave: waving at the light; hold: {x, y, k} a hand reaching to the lantern
      g.fillStyle = '#e2a93b'; g.beginPath(); g.moveTo(x - 7 * s, y); g.lineTo(x - 5 * s, y - 20 * s); g.lineTo(x + 5 * s, y - 20 * s); g.lineTo(x + 7 * s, y); g.closePath(); g.fill();
      g.fillStyle = '#f2c9a0'; g.beginPath(); g.arc(x, y - 25 * s, 5 * s, 0, 7); g.fill();
      g.fillStyle = '#e2a93b'; g.beginPath(); g.ellipse(x, y - 29 * s, 9 * s, 2.6 * s, 0, 0, 7); g.fill(); g.beginPath(); g.arc(x, y - 29 * s, 5.2 * s, Math.PI, 0); g.fill();
      g.strokeStyle = '#b97c1c'; g.lineWidth = 3.2 * s; g.lineCap = 'round';
      if (wave) { g.beginPath(); g.moveTo(x + 4 * s, y - 17 * s); g.lineTo(x + 12 * s, y - 28 * s - 3 * s * Math.sin(wave)); g.stroke(); }
      else if (hold && hold.k > 0) { var rx = x + 6 * s, ry = y - 9 * s; g.beginPath(); g.moveTo(x + 4 * s, y - 17 * s); g.lineTo(rx + (hold.x - rx) * hold.k, ry + (hold.y - ry) * hold.k); g.stroke(); }
    }
    function wife(x, y, s, hold) {
      // the keeper: a long dress, a shawl, hair in a bun; her hand goes to the lantern at hold {x, y}
      g.fillStyle = '#7d3c58'; g.beginPath(); g.moveTo(x - 9 * s, y); g.quadraticCurveTo(x - 6 * s, y - 14 * s, x - 5 * s, y - 22 * s); g.lineTo(x + 5 * s, y - 22 * s); g.quadraticCurveTo(x + 6 * s, y - 14 * s, x + 9 * s, y); g.closePath(); g.fill();
      g.fillStyle = '#3c6e8f'; g.beginPath(); g.moveTo(x - 6 * s, y - 23 * s); g.lineTo(x + 6 * s, y - 23 * s); g.lineTo(x + 4 * s, y - 15 * s); g.lineTo(x - 4 * s, y - 15 * s); g.closePath(); g.fill();
      g.fillStyle = '#f2c9a0'; g.beginPath(); g.arc(x, y - 28 * s, 5 * s, 0, 7); g.fill();
      g.fillStyle = '#5a3424'; g.beginPath(); g.arc(x, y - 30 * s, 5.4 * s, Math.PI * 0.95, Math.PI * 2.05); g.fill(); g.beginPath(); g.arc(x + 1 * s, y - 35 * s, 3 * s, 0, 7); g.fill();
      g.strokeStyle = '#5e2a45'; g.lineWidth = 3 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 4 * s, y - 20 * s); g.lineTo(hold.x, hold.y); g.stroke();
    }
    function lantern(lx, ly, s, glow) {
      // the lantern hangs from its ring at (lx, ly)
      var r = (34 + 20 * glow) * s, cy = ly + 7 * s, lg = g.createRadialGradient(lx, cy, 0, lx, cy, r);
      lg.addColorStop(0, 'rgba(255,214,120,' + (0.7 + 0.25 * glow) + ')'); lg.addColorStop(1, 'rgba(255,214,120,0)');
      g.fillStyle = lg; g.beginPath(); g.arc(lx, cy, r, 0, 7); g.fill();
      g.strokeStyle = '#2b2440'; g.lineWidth = 1 * s; g.beginPath(); g.arc(lx, ly + 1 * s, 1.6 * s, 0, 7); g.moveTo(lx, ly + 2.6 * s); g.lineTo(lx, ly + 3.6 * s); g.stroke();
      g.fillStyle = '#2b2440'; g.fillRect(lx - 3.5 * s, ly + 3.4 * s, 7 * s, 1.6 * s); g.fillStyle = '#ffd27a'; g.fillRect(lx - 3 * s, ly + 5 * s, 6 * s, 6.5 * s); g.fillStyle = '#2b2440'; g.fillRect(lx - 3.5 * s, ly + 11.5 * s, 7 * s, 1.4 * s);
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
      var t = now - t0, W = scrW(), H = scrH();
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
        var stormCols = ['#18235a', '#121b4a', '#0d153c', '#091030'];
        var wav = 17 * s * storm;
        sea(W, H, t, hz, wav, stormCols, 0, 2);
        var amp1 = wav * 0.8, base1 = hz + (H - hz) * 0.35, bx = W * 0.36 + Math.sin(t * 0.0007) * 18 * s * storm;
        var wy = function (x) { return waveY(x + 130, t + 900, base1, amp1, 1.15); };
        var by = wy(bx) + 1 * s, slope = Math.atan2(wy(bx + 30 * s) - wy(bx - 30 * s), 60 * s);
        var ang = slope * 0.85 + Math.sin(t * 0.0047) * 0.045 * storm, lift = (wy(bx) - wy(bx + 4)) * 0.6;
        var lit = span(t, 10200, 11000) * (1 - span(t, 11800, 13000) * 0.5);
        var fl = Math.sin(t * 0.03) * storm + Math.sin(t * 0.071) * 0.5 * storm;
        boat(bx, by - lift, s * 1.1, ang, true, calm > 0.4 ? t / 260 : 0, fl);
        // the near water laps over the foot of the hull, then the nearer waves roll in front
        lip(W, H, t, hz, wav, stormCols, 1, 6 * s);
        sea(W, H, t, hz, wav, stormCols, 2, 4);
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
        // the lighthouse (taller and bigger now) on its island, its foot in the water; a quay on the island meets the pier
        var narrow = W < H, ls = s * 1.3, lxe = W * (narrow ? 0.8 : 0.78), lb = near + 4 * s, door = 1 + span(t, 4900, 5700);
        var py = near - 8 * s, deck = py - 5 * s, p1 = W * (narrow ? 0.28 : 0.48), land0 = lxe - 78 * ls;
        var L2 = lighthouse(lxe, lb, ls, door, -Math.PI + Math.sin(t / 2200) * 0.05, W * 0.85, 1 - dawn * 0.5, { tall: 1.6, quay: { x: land0, top: deck } });
        sea(W, H, t, hz + 6, 5 * s, seaCols, 1, 2);
        // the pier: posts into the water, the deck flush with the quay, a bollard at the end
        g.fillStyle = '#4a3326'; for (var pp = p1 + 6 * s; pp < land0 - 2 * s; pp += 24 * s) g.fillRect(pp, py, 4 * s, 22 * s);
        g.fillStyle = '#6b4a34'; g.fillRect(p1, deck, land0 - p1 + 1 * s, 6 * s);
        g.fillStyle = '#7d5a40'; g.fillRect(p1, deck, land0 - p1 + 1 * s, 1.6 * s);
        g.strokeStyle = 'rgba(40,26,18,.55)'; g.lineWidth = 1 * s; g.beginPath(); for (var pl = p1 + 9 * s; pl < land0; pl += 9 * s) { g.moveTo(pl, deck + 1.6 * s); g.lineTo(pl, deck + 6 * s); } g.stroke();
        g.fillStyle = '#4a3326'; g.fillRect(p1 + 2 * s, deck - 7 * s, 4 * s, 7 * s); g.fillRect(p1 + 1 * s, deck - 8 * s, 6 * s, 2 * s);
        // the boat comes in and ties up at the end of the pier
        var arrive = span(t, 200, 5000), bx2 = -60 * s + (p1 - 44 * s + 60 * s) * arrive, by2 = waveY(bx2 + 130, t + 900, near, 5 * s * 0.8, 1.15) - 1 * s;
        boat(bx2, by2, s * 1.2, Math.sin(t * 0.0018) * 0.05 + (1 - arrive) * Math.sin(t * 0.004) * 0.04, span(t, 5200, 5600) <= 0, 0, 0.15 * Math.sin(t * 0.01) * (1 - arrive));
        lip(W, H, t, hz + 6, 5 * s, seaCols, 1, 5 * s);
        // they walk to each other: she comes out of the door, down the steps, across the quay and along the pier; he
        // steps ashore, waits a moment, then walks to her
        var fs = s * 1.55, meetX = (p1 + land0) / 2 + 8 * s, gap = 24 * s;
        var hop = span(t, 5200, 6000), fGo = span(t, 7400, 9400), fx0 = p1 + 18 * s, fx = p1 - 6 * s + hop * 24 * s + fGo * (meetX - gap - fx0), fy = deck - Math.sin(hop * Math.PI) * 14 * s;
        var Q = L2.quay, path = [{ x: lxe, y: L2.plinth }, Q.stepTop, Q.stepFoot, { x: land0, y: deck }, { x: meetX + gap, y: deck }], plen = 0, segs = [];
        for (var qn = 1; qn < path.length; qn++) { var dl = Math.hypot(path[qn].x - path[qn - 1].x, path[qn].y - path[qn - 1].y); segs.push(dl); plen += dl; }
        var wGo = span(t, 6300, 9400), dd = wGo * plen, wxp = path[0].x, wyp = path[0].y;
        for (qn = 1; qn < path.length; qn++) { if (dd <= segs[qn - 1]) { var u = segs[qn - 1] ? dd / segs[qn - 1] : 0; wxp = path[qn - 1].x + (path[qn].x - path[qn - 1].x) * u; wyp = path[qn - 1].y + (path[qn].y - path[qn - 1].y) * u; break; } dd -= segs[qn - 1]; wxp = path[qn].x; wyp = path[qn].y; }
        var wWalk = wGo > 0 && wGo < 1, fWalk = fGo > 0 && fGo < 1;
        // the meeting: she brings the lantern up between them and they both take hold of it, then lean in
        var lift = span(t, 9300, 10400), grab = span(t, 9900, 10700), lean = span(t, 10500, 11400) * 3 * s;
        var fX = fx + lean, fY = fy - (fWalk ? Math.abs(Math.sin(t / 130)) * 2 * s : 0), wX = wxp - lean, wY = wyp - (wWalk ? Math.abs(Math.sin(t / 140)) * 2 * s : 0);
        var sideX = wX - 11 * fs + Math.sin(t / (wWalk ? 140 : 600)) * 2.2 * fs * (1 - lift), sideY = wY - 17 * fs;
        var midX = (fX + wX) / 2, midY = deck - 27 * fs, lX = sideX + (midX - sideX) * lift, lY = sideY + (midY - sideY) * lift;
        if (hop > 0) fisher(fX, fY, fs, 0, { x: lX - 1.5 * fs, y: lY + 1 * fs, k: grab });
        if (t > 5900) { wife(wX, wY, fs, { x: lX + 1.5 * fs * lift, y: lY + 1 * fs }); lantern(lX, lY, fs, lift); }
        if (t > 10700) { for (var h = 0; h < 3; h++) { var ht = (t - 10700 - h * 800) / 3000; if (ht > 0 && ht < 1) heart(midX + Math.sin(ht * 6 + h) * 9 * s, lY - 18 * s - ht * 80 * s, s * (1 + h * 0.2), Math.min(1, ht * 5) * (1 - ht)); } }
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

  // The closing message, after the ending: a quiet night sea with the lighthouse far away, and a few words from the
  // team, line by line, with its own music. Continue (or Skip) closes it.
  var GL_MESSAGE = ['Life is full of storms and waves', 'Some days are gonna be harder than others', 'But surely there is someone holding out a light for you in the darkness', 'May you find that someone and never lose them to the storms'];
  function glMessage(done) {
    var el = document.createElement('div');
    el.id = 'glMsg'; el.className = 'notr';
    var delay = [1.0, 4.0, 7.0, 10.6];
    el.innerHTML = '<canvas aria-hidden="true"></canvas><div class="glm-text">' + GL_MESSAGE.map(function (ln, i) { return '<p style="animation-delay:' + delay[i] + 's">' + T0(ln) + '</p>'; }).join('') +
      '<p class="glm-sig" style="animation-delay:14.4s">' + T0('From the team') + '</p><p class="glm-team" style="animation-delay:15.4s">Moonlit Glade Games</p>' +
      '<button type="button" class="primary glm-go" style="animation-delay:17s">' + T0('Continue') + '</button></div><button type="button" class="glf-skip">' + T0('Skip') + '</button>';
    document.body.appendChild(el);
    var cv = el.querySelector('canvas'), g = cv.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 2), alive = true, t0 = performance.now();
    var rnd = guideRand(41), stars = []; for (var i = 0; i < 120; i++) stars.push([rnd(), rnd() * 0.62, 0.4 + rnd() * 1.4, rnd() * 6]);
    // fish that leap out of the sea now and then, as in the game's intro: [x along the sea, depth 0..1, direction, start in the cycle]
    var FISH = new Path2D('M-11 0 Q-4 -6 7 -3.2 Q11 -2 12 0 Q11 2 7 3.2 Q-4 6 -11 0 Z M-10 0 L-17 -5 L-15.5 0 L-17 5 Z M-1 -4.4 L3 -8 L5 -3.8 Z'), fishes = [[0.12, 0.25, 1, 0], [0.55, 0.15, -1, 3.1], [0.4, 0.55, 1, 6.3], [0.7, 0.4, -1, 9.2], [0.2, 0.7, 1, 12.4], [0.62, 0.8, -1, 14.6]];
    // its music, played again for as long as the message stays open
    var stopMusic = storyMusic('glMessagePiece', 1.05, true);
    var finish = function () {
      if (!alive) return; alive = false; el.classList.add('out');
      stopMusic(true);
      if (done) done();
      storyMusicBack();
      setTimeout(function () { el.remove(); }, 800);
    };
    el.querySelector('.glf-skip').onclick = finish; el.querySelector('.glm-go').onclick = finish;
    function frame(now) {
      if (!alive && !el.isConnected) return;
      var t = now - t0, W = scrW(), H = scrH();
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      var hz = H * 0.74, s = Math.max(0.8, Math.min(1.4, Math.min(W / 900, H / 640)));
      var sky = g.createLinearGradient(0, 0, 0, hz); sky.addColorStop(0, '#070b20'); sky.addColorStop(0.65, '#141d4a'); sky.addColorStop(1, '#3a2f5a');
      g.fillStyle = sky; g.fillRect(0, 0, W, H);
      stars.forEach(function (st) { g.globalAlpha = 0.3 + 0.55 * Math.abs(Math.sin(now / 1100 + st[3])); g.fillStyle = '#fff'; g.beginPath(); g.arc(st[0] * W, st[1] * H, st[2], 0, 7); g.fill(); });
      g.globalAlpha = 1;
      // the moon
      var mx = W * 0.18, my = H * 0.16, mr = 24 * s, mh = g.createRadialGradient(mx, my, mr * 0.8, mx, my, mr * 4); mh.addColorStop(0, 'rgba(255,244,214,.28)'); mh.addColorStop(1, 'rgba(255,244,214,0)');
      g.fillStyle = mh; g.beginPath(); g.arc(mx, my, mr * 4, 0, 7); g.fill(); g.fillStyle = '#fff4d6'; g.beginPath(); g.arc(mx, my, mr, 0, 7); g.fill();
      // the far lighthouse on the horizon, its beam turning slowly
      var lx = W * 0.86, lb = hz + 2, lu = 0.55 * s, ang = Math.PI - 0.04 + Math.sin(t / 5200) * 0.14;
      g.save(); g.translate(lx, lb - 64 * lu); g.rotate(ang);
      var bg = g.createLinearGradient(0, 0, W * 0.7, 0); bg.addColorStop(0, 'rgba(255,230,160,.32)'); bg.addColorStop(1, 'rgba(255,230,160,0)');
      g.fillStyle = bg; g.beginPath(); g.moveTo(0, -3 * lu); g.lineTo(W * 0.7, -W * 0.06); g.lineTo(W * 0.7, W * 0.06); g.lineTo(0, 3 * lu); g.closePath(); g.fill(); g.restore();
      g.fillStyle = '#0c1230'; g.beginPath(); g.moveTo(lx - 34 * lu, lb + 2); g.quadraticCurveTo(lx, lb - 16 * lu, lx + 38 * lu, lb + 2); g.closePath(); g.fill();
      g.fillStyle = '#0e1536'; g.beginPath(); g.moveTo(lx - 9 * lu, lb - 8 * lu); g.lineTo(lx - 6 * lu, lb - 58 * lu); g.lineTo(lx + 6 * lu, lb - 58 * lu); g.lineTo(lx + 9 * lu, lb - 8 * lu); g.closePath(); g.fill();
      var lamp = g.createRadialGradient(lx, lb - 64 * lu, 0, lx, lb - 64 * lu, 30 * lu); lamp.addColorStop(0, 'rgba(255,233,168,.9)'); lamp.addColorStop(1, 'rgba(255,233,168,0)');
      g.fillStyle = lamp; g.beginPath(); g.arc(lx, lb - 64 * lu, 30 * lu, 0, 7); g.fill();
      // a calm sea with the light's glitter on it, and a little boat resting on it, its lantern lit
      var sea = g.createLinearGradient(0, hz, 0, H); sea.addColorStop(0, '#1b2558'); sea.addColorStop(1, '#0a1030'); g.fillStyle = sea; g.fillRect(0, hz, W, H - hz);
      g.strokeStyle = 'rgba(190,210,255,.12)'; g.lineWidth = 1.2;
      for (var k = 0; k < 6; k++) { var yy = hz + (H - hz) * (0.12 + k * 0.16); g.beginPath(); for (var x = 0; x <= W; x += 16) { var y2 = yy + Math.sin(x * 0.02 + t * 0.0009 + k) * (1.5 + k * 0.6); if (x) g.lineTo(x, y2); else g.moveTo(x, y2); } g.stroke(); }
      var bx = W * 0.3, by = hz + (H - hz) * 0.16 + Math.sin(t / 900) * 1.5 * s, bs = 0.75 * s, ba = Math.sin(t / 1300) * 0.03;
      g.save(); g.translate(bx, by); g.rotate(ba);
      var bl = g.createRadialGradient(-30 * bs, -34 * bs, 0, -30 * bs, -34 * bs, 34 * bs); bl.addColorStop(0, 'rgba(255,210,122,.55)'); bl.addColorStop(1, 'rgba(255,210,122,0)'); g.fillStyle = bl; g.beginPath(); g.arc(-30 * bs, -34 * bs, 34 * bs, 0, 7); g.fill();
      g.strokeStyle = '#3a2618'; g.lineCap = 'round'; g.lineWidth = 2.4 * bs; g.beginPath(); g.moveTo(2 * bs, -8 * bs); g.lineTo(2 * bs, -64 * bs); g.moveTo(2 * bs, -14 * bs); g.lineTo(-24 * bs, -14 * bs); g.stroke();
      g.fillStyle = '#d24a3e'; g.beginPath(); g.moveTo(2 * bs, -64 * bs); g.lineTo(-11 * bs, -60 * bs); g.lineTo(2 * bs, -56 * bs); g.closePath(); g.fill();
      g.fillStyle = '#d9cfb8'; g.beginPath(); g.moveTo(0, -60 * bs); g.quadraticCurveTo(-14 * bs, -38 * bs, -23 * bs, -16 * bs); g.lineTo(0, -16 * bs); g.closePath(); g.fill();
      g.fillStyle = '#e6dcc5'; g.beginPath(); g.moveTo(5 * bs, -58 * bs); g.quadraticCurveTo(22 * bs, -34 * bs, 33 * bs, -12 * bs); g.lineTo(5 * bs, -12 * bs); g.closePath(); g.fill();
      g.strokeStyle = '#3a2618'; g.lineWidth = 2 * bs; g.beginPath(); g.moveTo(-34 * bs, -8 * bs); g.lineTo(-34 * bs, -40 * bs); g.lineTo(-29 * bs, -40 * bs); g.stroke();
      g.fillStyle = '#ffd27a'; g.fillRect(-33 * bs, -38 * bs, 6 * bs, 8 * bs);
      g.fillStyle = '#6e4529'; g.beginPath(); g.moveTo(-38 * bs, -9 * bs); g.lineTo(44 * bs, -11 * bs); g.quadraticCurveTo(36 * bs, 4 * bs, 24 * bs, 10 * bs); g.lineTo(-28 * bs, 10 * bs); g.quadraticCurveTo(-36 * bs, 2 * bs, -38 * bs, -9 * bs); g.closePath(); g.fill();
      g.fillStyle = '#4e2f1c'; g.fillRect(-38 * bs, -11 * bs, 82 * bs, 3 * bs);
      g.restore();
      g.fillStyle = '#16204e'; g.fillRect(bx - 50 * bs, by + 5 * bs, 100 * bs, 8 * bs);
      for (var r = 0; r < 5; r++) { g.fillStyle = 'rgba(255,210,122,' + (0.22 - r * 0.04) + ')'; g.fillRect(bx - 34 * bs + Math.sin(t / 600 + r) * 3, by + (8 + r * 6) * bs, (10 - r) * bs, 1.4); }
      // leaping fish: a ring where each leaves the water and another where it dives back in
      var cyc = (t / 1000) % 16;
      fishes.forEach(function (f) {
        var u = (cyc - f[3] + 16) % 16, k = 0.6 + f[1] * 0.8, fx = f[0] * W, fy = hz + (H - hz) * (0.1 + f[1] * 0.8), span = 56 * k * s, dur = 1.1;
        [[0, fx], [dur, fx + f[2] * span]].forEach(function (rg) { var ru = u - rg[0]; if (ru > 0 && ru < 1.4) { g.strokeStyle = 'rgba(196,208,255,' + (0.5 * (1 - ru / 1.4)) + ')'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(rg[1], fy, (6 + ru * 14) * k * s, (2 + ru * 4) * k * s, 0, 0, 7); g.stroke(); } });
        if (u > 0 && u < dur) { var pr = u / dur, x2 = fx + f[2] * span * pr, y2 = fy - Math.sin(pr * Math.PI) * 26 * k * s, ang2 = Math.atan2(-Math.cos(pr * Math.PI) * 26 * Math.PI, 56); g.save(); g.translate(x2, y2); g.rotate(f[2] * ang2); g.scale(f[2] * 0.9 * k * s, 0.9 * k * s); g.fillStyle = '#05081c'; g.fill(FISH); g.restore(); }
      });
      for (var q = 0; q < 26; q++) { var f = q / 26, gx = lx - 20 * s + Math.sin(q * 12.9898) * (14 + f * 60) * s, gy = hz + 6 + f * (H - hz) * 0.8, a = 0.25 + 0.35 * Math.abs(Math.sin(t / 700 + q)); g.fillStyle = 'rgba(255,226,150,' + (a * (1 - f) * 0.8) + ')'; g.fillRect(gx, gy, (8 + f * 18) * s, 1.6); }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
