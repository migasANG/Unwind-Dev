  /* ---------- Guiding Light (online, two or five players; or one device from the end of the Fables) ----------
     The rules live in guide3.js. Each phone shows only its own role's view:
     - the keeper sees the real sea only in the 7.5 s beam (and the boat, if the beam finds it), and otherwise an old
       paper chart that only holds what they drew;
     - the captain only ever sees a green radar screen: the keeper's chart, the boat, the lighthouse, traps, and the
       flares to pick up inside the radar's circle (never serpents: only the keeper can warn about those).
     The screen uses the game's usual header and footer, and the chart can be zoomed. */
  var G3 = window.UnwindGuide3, g3 = null, g3ctx = null, g3w = 0, g3h = 0, g3dpr = 1;
  var G3_PHASE = { start: 'Get ready', light: 'Light', write: 'Chart', boat: 'Sailing', next: 'Turn over', over: 'Game over' };
  // One small picture per step, for the step banner under the counters.
  var G3_PHICON = {
    start: '<path d="M12 4v4M12 16v4M4 12h4M16 12h4"/><circle cx="12" cy="12" r="3"/>',
    light: '<path d="M4 12l15-6v12z" fill="currentColor" stroke="none" opacity=".55"/><circle cx="4.5" cy="12" r="2.5"/>',
    write: '<path d="M5 19l2-6 9-9 4 4-9 9zM14 6l4 4"/>',
    boat: '<path d="M4 15h16l-2 4H6zM12 4v10M12 4l6 9h-6"/>',
    next: '<path d="M7 4h10M7 20h10M8 4c0 5 8 5 8 8s-8 3-8 8M16 4c0 5-8 5-8 8"/>',
    over: '<path d="M6 4v16M6 5h11l-2 4 2 4H6"/>'
  };
  var G3_PAPER = { bg: '#d9ab68', table: '#24150d', grid: '#dcb072', ink: '#3d2314', red: '#a3291c', line: 'rgba(61,35,20,.42)' };
  var G3_RADAR = { bg: '#020c07', sea: '#03170c', line: 'rgba(90,255,160,.16)', ink: '#7dffb0', glow: 'rgba(90,255,160,' };
  function g3El() { return $('guide3'); }
  // The art's pictures, made once and kept. A picture may still be loading: it is simply skipped until it is ready.
  var g3Pics = {};
  function g3Pic(group, key) {
    var id = group + '.' + key, im = g3Pics[id];
    if (!im) { var src = group ? G3ART[group][key] : G3ART[key]; im = g3Pics[id] = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src); }
    return im;
  }
  function g3PicsLoad() { ['chart', 'radar', 'radarMarks', 'sea', 'map'].forEach(function (g) { Object.keys(G3ART[g]).forEach(function (k) { g3Pic(g, k); }); }); g3Pic('', 'rose'); g3Pic('', 'boat'); g3ChartPic(); g3PaperPic(); g3PiecesPic(); g3SecretPic(); }
  // Draws a square picture centred on cx, cy, size wide, turned by rot.
  function g3Put(c, im, cx, cy, size, rot, alpha) {
    if (!im.complete || !im.naturalWidth) return;
    c.save(); if (alpha !== undefined) c.globalAlpha *= alpha; c.translate(cx, cy); if (rot) c.rotate(rot);
    c.drawImage(im, -size / 2, -size / 2, size, size); c.restore();
  }
  var G3_ROT = { n: -Math.PI / 2, e: 0, s: Math.PI / 2, w: Math.PI };

  /* ---------- The menu (online) ---------- */
  var G3_PLAYERS_SAY = { 2: 'One keeper and one captain', 3: 'One keeper and two captains, each with a boat of their own', 4: 'One keeper and three captains, each with a boat of their own', 5: 'One keeper and four captains, each with a boat of their own' };
  var G3_PLAYERS = [[2, '2'], [3, '3'], [4, '4'], [5, '5']];
  // How often the keeper can throw a trap, by number of players: every 2nd turn for everyone. Online the room carries it (settings.trap).
  var G3_TRAP_EVERY = { 2: 2, 3: 2, 4: 2, 5: 2 };
  var G3_HARD_SAY = ['Four moves a turn, 3 sailors, fewer tall rocks. Serpents swim 2 squares, flares last 3 turns', 'Three moves a turn, 2 sailors, more tall rocks. Serpents swim 3 squares, flares last 2 turns'];
  // Room servers from version 41 on know rooms of version 13, with a cap on flying serpents. Older ones play version 12.
  // From version 42 on, version 14: every serpent moves one square less.
  function g3Gv() { var v = net.room && net.room.version || 0; return v >= 42 ? 14 : v >= 41 ? 13 : 12; }
  function g3Known(gv) { return gv === 12 || gv === 13 || gv === 14; }
  function g3Room(players) { return { mode: 'guide', gv: g3Gv(), players: players, trap: G3_TRAP_EVERY[players] }; }
  function guide3Menu() {
    var o = load('unwind.guide3Opts', { size: 0, hard: false }); if (!G3_PLAYERS_SAY[o.players]) o.players = 2;
    var seg = function (key, opts) { return '<div class="sizes lseg ' + (opts.length === 3 ? 'o3' : '') + '" role="group">' + opts.map(function (v) { return '<button data-g3="' + key + '" data-v="' + v[0] + '" aria-pressed="' + (String(o[key]) === String(v[0])) + '">' + v[1] + '</button>'; }).join('') + '</div>'; };
    var html = '<div class="row" id="g3MenuCard"><h2>Guiding Light</h2><button class="close" id="x" aria-label="Close">×</button></div>' +
      '<p class="note">A game of memory and talk, online, for two to five players. The keeper sees the real sea only in short flashes of the lighthouse beam and draws the chart from memory. The captains never see the sea: only that chart on a radar screen, with the coordinates and flares to pick up. Talk to each other!</p>' +
      '<div class="setting"><span>Players<small>' + G3_PLAYERS_SAY[o.players] + '</small></span></div>' + seg('players', G3_PLAYERS) +
      '<div class="setting"><span>Map size<small>A new map is made every game</small></span></div>' + seg('size', [[0, 'Small'], [1, 'Medium'], [2, 'Large']]) +
      '<div class="setting"><span>Difficulty<small>' + G3_HARD_SAY[+!!o.hard] + '</small></span></div>' + seg('hard', [[false, 'Normal'], [true, 'Hard']]) +
      '<button class="obig" id="g3Host"><b>Host a room</b><span>Send the room code to whoever is playing. Seat 1 keeps the lighthouse, the others sail.</span></button>' +
      '<button class="obig" id="g3Code"><b>Enter a room code</b><span>Your partner sent you a code.</span></button>' +
      '<button class="obig" id="g3One"><b>On one device</b><span>Pass the phone between the keeper and the captain. At the end of the Fables.</span></button>' +
      '<div class="chapter">How to play</div><div class="modes"><button id="g3Tut"><b>How Guiding Light works</b><span>Both roles, the light, the chart and the radar.</span></button></div>';
    var s = $('g3MenuCard') ? sheetInPlace(html) : sheet(html, 'tall lobby');
    s.querySelector('#x').onclick = closeSheet;
    s.querySelectorAll('[data-g3]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-g3'), v = b.getAttribute('data-v'); o[k] = k === 'size' || k === 'players' ? +v : v === 'true'; save('unwind.guide3Opts', o); guide3Menu(); }; });
    s.querySelector('#g3Host').onclick = function () { lobby = null; hostOnline(this, Object.assign(g3Room(o.players), { gsize: o.size, ghard: o.hard })); };
    s.querySelector('#g3Code').onclick = function () { onlineSheet('home', 0, '', true); };
    s.querySelector('#g3Tut').onclick = function () { g3Help('all', guide3Menu); };
    s.querySelector('#g3One').onclick = function () { levelsSheet('poems', false, 'light3'); };
  }

  /* ---------- How to play ----------
     The first time, both roles are explained. In a game, the guide only explains your own role. The pages slide
     sideways, like every other tutorial with more than one card. */
  var G3_PAGES = {
    roles: ['Two roles', 'The keeper has the lighthouse and an empty paper chart, and is the only one who ever sees the real sea. The captain sails the boat but cannot see the sea at all: only a radar screen with the chart the keeper draws. Neither can win alone. You win together, so talk!'],
    turn: ['A turn together', 'Every turn goes the same way. First the keeper\'s light (7.5 seconds), while the captain waits. Then the keeper draws the chart (30 seconds) and the captain watches each drawing appear on the radar. Then the captain plans the moves (30 seconds). The boat sails, the serpents swim, and the captain presses Next turn.'],
    talk: ['Talk to each other', 'Talking is the game. Captain: say your square, and what the radar shows. Keeper: say what you saw and where, and help plan the way. Ask questions! Tap any square to ping it on your partner\'s screen.'],
    light: ['The keeper: the light', 'Each turn starts with the light. Drag to aim the beam: for 7.5 seconds you see the real sea (1.5 more for each player past two). Rocks, tall rocks (they hide what is behind them), whirlpools, gusts of wind, treasure (it glints even behind a tall rock), serpents, and the boat if the beam finds it. Remember all you can! Done ends it early.'],
    chart: ['The keeper: the chart', 'Then the light goes out and you have 30 seconds to draw on your chart from memory. Tap a square and pick what is there. The captain sees your drawings on the radar as you make them. Done ends it early.'],
    trap: ['The keeper: traps', 'While drawing, you can also throw a trap, one every 2 turns: tap a square and pick Trap. Changed your mind? Pick it again on the same turn to take it back. It works as soon as you finish drawing, before the boat sails: a serpent on it or next to it, diagonals too, is stunned for 3 turns, so it sinks and cannot bite. The trap stays afloat for 3 turns and catches every serpent that swims that close. Everyone sees it, and the number on it says how many turns it has left.'],
    radar: ['The captain: the radar', 'You only see the radar: the keeper\'s chart, your boat\'s square (like E7), and what the radar picks up inside its circle, about 3 squares around you: flares to pick up. Sail over one to take it. It cannot see serpents: only the keeper can warn you about those. Tell the keeper where you are, and what you see.'],
    sail: ['The captain: sailing', 'You have 30 seconds to plan up to 4 moves (3 on Hard). Tap a square next to the boat, then the next one. Tap a planned square again to take it back. Pinch or scroll to zoom (on a computer, + and − too). Sail ends it early. Then press Next turn when you are both ready.'],
    flyer: ['Flying serpents', 'Old sailors say that flying serpents sleep far above the clouds, and that only the bright light of a flare draws them down. That is the risk of every flare: one comes to the edge of the circle and hunts there. It flies 2 squares a turn, over rocks and all. No trap can catch it, and only the keeper sees it. Like any serpent, it notices a boat 3 squares away and bites only on the boat\'s own square. After one bite it flies away. It never leaves the light: when the flare burns out, it is gone too. At most 1 flies at a time on a small map, 2 on a medium one and 3 on a large one.'],
    pickup: ['The captain: finding flares', 'You start every voyage with one flare. More of them float on the sea: they show on the captain\'s radar once you are about 3 squares away. Sail over one to pick it up. The flare gun button by Sail shows how many you have.'],
    flare: ['The captain: flares', 'Once the first turn has begun, shoot a flare from where you are, before you sail or between turns. The keeper\'s next 3 lights (2 on Hard) then show the whole circle around that square, even behind tall rocks and wherever the beam points. A flare is only light: it breaks no rocks. Use it when tall rocks hide the way, but think first: the light also draws a flying serpent.'],
    danger: ['Dangers', 'Rocks are there even if nobody drew them: a crash costs a sailor. So does a serpent\'s bite: it bites when it is on your square, unless it is stunned. Serpents swim 2 squares a turn (3 on Hard), sleep through the first turn, and bite a boat once a turn at most. After a bite they dive and come up far away. Whirlpools fling the boat away, and a gust of wind blows it one square further. Lose every sailor and the boat is lost.'],
    win: ['Winning', 'Sail into the lighthouse itself to win: passing next to it is not enough. Treasure floats on the sea, where only the light shows it. Sail over it to find it. Find every one for a perfect game. Tap any square to ping it on your partner\'s screen.']
  };
  function g3Help(which, after) {
    var keys = which === 'keeper' ? ['roles', 'turn', 'light', 'chart', 'trap', 'flare', 'flyer', 'talk', 'danger', 'win'] : which === 'boat' ? ['roles', 'turn', 'radar', 'sail', 'pickup', 'flare', 'flyer', 'talk', 'danger', 'win'] : which === 'flares' ? ['pickup', 'flare', 'flyer'] : ['roles', 'turn', 'light', 'chart', 'trap', 'radar', 'sail', 'pickup', 'flare', 'flyer', 'talk', 'danger', 'win'];
    var i = 0, was = -1, stop = null, done = function () { if (stop) stop(); closeSheet(); if (after) after(); };
    var show = function () {
      var p = G3_PAGES[keys[i]];
      if (stop) { stop(); stop = null; }
      var html = '<div class="row" id="g3HelpCard"><h2>' + p[0] + '</h2><span class="tutcount">' + (i + 1) + ' of ' + keys.length + '</span></div><button class="close" id="x" aria-label="Close">×</button><div class="tutbox"><canvas id="g3TutCanvas" role="img" aria-label="Animated example: ' + p[0] + '"></canvas></div><p class="tutsay" id="g3TutSay" aria-live="off">&nbsp;</p><p>' + p[1] + '</p><div class="tutnav">' + (i ? '<button class="secondary" id="g3Prev">Back</button>' : '') + '<button class="primary" id="g3Next">Understood</button></div>';
      // Like the other tutorials: the cards slide sideways, and back the other way.
      var s = $('sheetHost').firstChild;
      if (was >= 0 && s && s.classList.contains('tut') && !reduced) slideCard(s, html, i < was);
      else { s = sheet(html, 'tutorial'); s.classList.add('tut'); }
      was = i;
      stop = g3Demo(s.querySelector('#g3TutCanvas'), keys[i], s.querySelector('#g3TutSay'));
      liftClose(); s.querySelector('.close').onclick = done;
      s.querySelector('#g3Next').focus({ preventScroll: true });
      s.querySelector('#g3Next').onclick = function () { if (i < keys.length - 1) { i++; show(); } else done(); };
      if (s.querySelector('#g3Prev')) s.querySelector('#g3Prev').onclick = function () { i--; show(); };
    };
    show();
  }

  /* ---------- The video guide ----------
     Each page of How to play has a little film, played on a small made-up sea (7 x 7, the lighthouse in the middle)
     and drawn by the game's own drawing code: the sea in the beam, the keeper's chart, the captain's radar. While a
     frame is drawn, the film's sea briefly stands in for the game's, and the game's comes straight back. */
  function g3DemoSea() {
    var n = 7, c = 3, G = { v: 3, seed: 4242, size: 0, hard: false, n: n, c: c, grid: [] }, set = function (x, y, t) { G.grid[y * n + x] = t; };
    for (var i = 0; i < n * n; i++) G.grid.push(G3.WATER);
    set(1, 1, G3.ROCK); set(2, 1, G3.ROCK); set(4, 5, G3.ROCK); set(5, 2, G3.TALL); set(1, 4, G3.WHIRL); set(c, c, G3.LIGHT);
    G.boat = { x: 0, y: 5 }; G.treasure = [{ x: 5, y: 5, got: false }]; G.pickups = [{ x: 1, y: 6, got: false }]; G.flares = [];
    G.serpents = [{ id: 0, x: 5, y: 0, goal: null }, { id: 1, x: 2, y: 3, goal: null }];
    G.winds = [{ x: 2, y: 5, dir: 'E', until: 99 }]; G.traps = []; G.trapTurn = 0; G.marks = {};
    G.lives = 3; G.maxLives = 3; G.steps = 4; G.phase = 'light'; G.turn = 1; G.plan = ''; G.ended = null; G.got = 0; G.last = null; G.ping = null; G.pings = 0;
    return G;
  }
  // The keeper's drawings, as they would be by the end of the chart.
  var g3DemoSailor = null;
  var G3_DEMO_MARKS = [[1, 1, 'rock'], [2, 1, 'rock'], [1, 4, 'whirl'], [2, 5, 'wind-e'], [5, 5, 'treasure'], [4, 5, 'rock'], [5, 2, 'tall']];
  function g3Demo(canvas, page, sayEl) {
    var tr = window.UnwindI18n ? window.UnwindI18n.t : function (t) { return t; };
    var box = canvas.parentNode.getBoundingClientRect(), W = Math.max(240, Math.min(560, box.width || 320)), H = Math.round(Math.min(300, Math.max(180, W * 0.6))), dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    var c = canvas.getContext('2d'), alive = true, t0 = performance.now(), said = '';
    var mk = function (role) { return { G: g3DemoSea(), seed: 4242, opts: { size: 0, hard: false }, role: role, local: false, zoom: 1, vx: 0, vy: 0, angle: 0, plan: '', pings: [], picker: null, cover: null, anim: null, sheet: null, applied: 0, until: 0, sent: {}, ptrs: {}, crew: -1 }; };
    var panes = { keeper: mk('keeper'), boat: mk('boat') };
    var say = function (txt) { txt = tr(txt); if (txt !== said) { said = txt; sayEl.textContent = txt || ' '; } };
    // Draws one view of the made-up sea into a part of the canvas, with the game's own code.
    var view = function (P, kind, x0, w, h, now, lighting, setup) {
      var keep = [g3, g3w, g3h]; g3 = P; g3w = w; g3h = h;
      try {
        P.G = g3DemoSea(); P.anim = null;
        if (!P.paint) g3Paint();
        if (setup) setup(P.G);
        c.save(); c.translate(x0, 0); c.beginPath(); c.rect(0, 0, w, h); c.clip();
        var cam = g3Cam();
        if (kind === 'radar') g3DrawRadar(c, cam, now); else if (kind === 'paper') g3DrawPaper(c, cam, now); else { g3DrawSea(c, cam, now, lighting); g3Crashes(c, cam); }
        P.cam = cam; P.x0 = x0;
        c.restore();
      } finally { g3 = keep[0]; g3w = keep[1]; g3h = keep[2]; }
    };
    var at = function (P, x, y) { return { x: P.x0 + P.cam.ox + (x + 0.5) * P.cam.cs, y: P.cam.oy + (y + 0.5) * P.cam.cs }; };
    // A finger tapping (a soft dot and a ring), a ping, a label and a speech bubble.
    var finger = function (P, x, y, since) {
      var q = at(P, x, y), u = Math.min(1, since / 500), r = P.cam.cs * (0.25 + u * 0.5);
      c.strokeStyle = 'rgba(255,255,255,' + (1 - u) + ')'; c.lineWidth = 2.5; c.beginPath(); c.arc(q.x, q.y, r, 0, 7); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(q.x + P.cam.cs * 0.12, q.y + P.cam.cs * 0.16, Math.max(6, P.cam.cs * 0.2), 0, 7); c.fill();
      c.strokeStyle = 'rgba(30,30,50,.5)'; c.lineWidth = 1.5; c.stroke();
    };
    var ping = function (P, x, y, since, col) {
      var q = at(P, x, y), cs = P.cam.cs;
      for (var k = 0; k < 2; k++) { var v = ((since / 1300) + k * 0.5) % 1; c.strokeStyle = 'rgba(' + col + ',' + (1 - v) + ')'; c.lineWidth = 2.5; c.beginPath(); c.arc(q.x, q.y, cs * (0.3 + v * 0.9), 0, 7); c.stroke(); }
    };
    var tag = function (txt, x, y, dim, alignRight) {
      txt = tr(txt); c.font = '700 12px Fredoka, system-ui, sans-serif'; var tw = c.measureText(txt).width + 14;
      var bx = alignRight ? x - tw : x;
      c.fillStyle = dim ? 'rgba(10,12,30,.55)' : 'rgba(10,12,30,.85)'; c.beginPath(); if (c.roundRect) c.roundRect(bx, y, tw, 20, 10); else c.rect(bx, y, tw, 20); c.fill();
      c.fillStyle = dim ? 'rgba(255,255,255,.6)' : '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(txt, bx + 7, y + 10.5);
    };
    var bubble = function (txt, cx, y, maxW, right, col) {
      txt = tr(txt); c.font = '600 12px Fredoka, system-ui, sans-serif';
      var words = txt.split(' '), lines = [''], lh = 15;
      words.forEach(function (wd) { var tst = lines[lines.length - 1] ? lines[lines.length - 1] + ' ' + wd : wd; if (c.measureText(tst).width > maxW - 16 && lines[lines.length - 1]) lines.push(wd); else lines[lines.length - 1] = tst; });
      var bw = Math.min(maxW, Math.max.apply(null, lines.map(function (l) { return c.measureText(l).width; })) + 16), bh = lines.length * lh + 10, bx = cx - bw / 2;
      c.fillStyle = col; c.strokeStyle = 'rgba(20,20,40,.55)'; c.lineWidth = 1.5;
      c.beginPath(); if (c.roundRect) c.roundRect(bx, y, bw, bh, 9); else c.rect(bx, y, bw, bh);
      c.moveTo(cx + (right ? bw * 0.25 : -bw * 0.25) - 6, y + bh); c.lineTo(cx + (right ? bw * 0.25 : -bw * 0.25), y + bh + 8); c.lineTo(cx + (right ? bw * 0.25 : -bw * 0.25) + 6, y + bh);
      c.fill(); c.stroke();
      c.fillStyle = '#1d1d2a'; c.textAlign = 'center'; c.textBaseline = 'top'; lines.forEach(function (l, i) { c.fillText(l, cx, y + 6 + i * lh); });
    };
    // The flare gun's button, as it looks by Sail; pressed: how long ago it was tapped, in ms.
    var gunButton = function (cx, cy, count, pressed) {
      var bw = 66, bh = 36, im = g3Pic('', 'flareGun');
      c.fillStyle = '#2b2110'; c.strokeStyle = 'rgba(255,170,80,.75)'; c.lineWidth = 1.5; c.beginPath(); if (c.roundRect) c.roundRect(cx - bw / 2, cy - bh / 2, bw, bh, 18); else c.rect(cx - bw / 2, cy - bh / 2, bw, bh); c.fill(); c.stroke();
      if (im.complete && im.naturalWidth) c.drawImage(im, cx - 28, cy - 16, 32, 32);
      c.fillStyle = '#ffd9a0'; c.font = '700 15px Fredoka, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(count), cx + 16, cy + 1);
      if (pressed >= 0 && pressed < 900) { var u = pressed / 900; c.strokeStyle = 'rgba(255,255,255,' + (1 - u) + ')'; c.lineWidth = 2.5; c.beginPath(); c.arc(cx, cy, 10 + u * 22, 0, 7); c.stroke(); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(cx + 4, cy + 5, 8, 0, 7); c.fill(); }
    };
    var dim = function (x0, w, h, a) { c.fillStyle = 'rgba(6,8,20,' + a + ')'; c.fillRect(x0, 0, w, h); };
    var marks = function (G, upto) { G.marks = {}; G3_DEMO_MARKS.slice(0, upto).forEach(function (m) { G.marks[m[1] * G.n + m[0]] = m[2]; }); };
    var sailFrom = function (P, path, start, now) { P.anim = start <= now ? { path: path, t0: start } : null; };
    var tick = function (now) {
      if (!alive) return;
      if (!canvas.isConnected) { alive = false; return; }
      try { frame(now); } catch (e) { if (window.console) console.warn('guide film', e); }
      requestAnimationFrame(tick);
    };
    var frame = function (now) {
      var t = Math.max(0, now - t0), K = panes.keeper, Bt = panes.boat, half = W / 2;
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
      var sweep = function (a0, a1, per) { return a0 + (a1 - a0) * (0.5 - 0.5 * Math.cos(t / per * Math.PI * 2)); };
      if (page === 'roles') {
        var L = 9000, u = t % L;
        K.angle = sweep(2.0, 3.6, 4500);
        view(K, 'sea', 0, half - 1, H, now, true);
        view(Bt, 'radar', half + 1, half - 1, H, now, false, function (G) { G.phase = 'write'; marks(G, 4); });
        tag('Keeper', 8, 8); tag('Captain', W - 8, 8, false, true);
        c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(half - 1, 0, 2, H);
        say(u < 3000 ? 'The keeper sees the real sea, a little at a time' : u < 6000 ? 'The captain sees only the chart, on a radar' : 'Only together can you bring the boat home');
      } else if (page === 'turn') {
        var L2 = 14000, u2 = t % L2, st = Math.floor(u2 / 3500), su = u2 % 3500, sh = H - 24;
        if (st === 0) { K.angle = sweep(2.2, 3.4, 3000); view(K, 'sea', 0, half - 1, sh, now, true); }
        else view(K, 'paper', 0, half - 1, sh, now, false, function (G) { G.phase = 'write'; marks(G, st === 1 ? Math.min(5, Math.floor(su / 600)) : 5); });
        view(Bt, 'radar', half + 1, half - 1, sh, now, false, function (G) {
          marks(G, st === 0 ? 0 : st === 1 ? Math.min(5, Math.floor(su / 600)) : 5);
          G.phase = st === 2 ? 'boat' : st === 3 ? 'next' : 'write';
          if (st === 2) Bt.plan = 'NNE'.slice(0, Math.min(3, Math.floor(su / 800))); else Bt.plan = '';
          if (st === 3) { G.boat = { x: 1, y: 3 }; sailFrom(Bt, [[0, 5], [0, 4], [0, 3], [1, 3]], now - su + 300, now); }
        });
        if (st === 1 && su > 600) { var mi = Math.min(4, Math.floor(su / 600) - 1), m = G3_DEMO_MARKS[mi]; finger(K, m[0], m[1], su % 600); }
        if (st === 2 && su > 800 && su < 3200) { var pp = G3.planPath(Bt.G, Bt.plan), e2 = pp[pp.length - 1]; finger(Bt, e2[0], e2[1], su % 800); }
        if (st === 0) dim(half + 1, half - 1, sh, 0.45); if (st >= 2) dim(0, half - 1, sh, 0.45);
        c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(half - 1, 0, 2, sh);
        tag(st === 0 ? 'Keeper: the light' : st === 1 ? 'Keeper: draws' : 'Keeper: waits', 8, 8, st >= 2);
        tag(st === 0 ? 'Captain: waits' : st === 1 ? 'Captain: watches' : st === 2 ? 'Captain: plans' : 'The boat sails', W - 8, 8, st === 0, true);
        // The four steps of a turn.
        var names = ['Light 7.5 s', 'Chart 30 s', 'Sail 30 s', 'Next turn'];
        c.fillStyle = '#0a0d22'; c.fillRect(0, sh, W, 24);
        names.forEach(function (nm, i) {
          var x = (i + 0.5) * W / 4; c.fillStyle = i === st ? '#ffe08a' : 'rgba(255,255,255,.45)'; c.font = (i === st ? '700 ' : '600 ') + '11px Fredoka, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tr(nm), x, sh + 12);
          if (i < 3) { c.fillStyle = 'rgba(255,255,255,.3)'; c.fillText('›', (i + 1) * W / 4, sh + 12); }
        });
        say(['The keeper\'s light shows the sea for 7.5 seconds', 'The keeper draws; the captain sees it appear on the radar', 'The captain plans the moves, the keeper can help', 'The boat sails, then Next turn'][st]);
      } else if (page === 'light') {
        var u3 = t % 8000;
        K.angle = u3 < 1200 ? 3.9 : sweep(3.9, 2.1, 6400);
        view(K, 'sea', 0, W, H, now, true);
        var a = K.angle, lc = at(K, 3, 3), r = K.cam.cs * 2.2; if (u3 > 300 && u3 < 7400) { var q = { x: lc.x + Math.cos(a) * r, y: lc.y + Math.sin(a) * r }; c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(q.x, q.y, 8, 0, 7); c.fill(); c.strokeStyle = 'rgba(30,30,50,.5)'; c.lineWidth = 1.5; c.stroke(); }
        // the time left, like the bar in the game
        c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(W * 0.3, H - 9, W * 0.4, 4); c.fillStyle = '#ffe08a'; c.fillRect(W * 0.3, H - 9, W * 0.4 * Math.max(0, 1 - u3 / 7500), 4);
        if (u3 > 7500) dim(0, W, H, Math.min(0.85, (u3 - 7500) / 500));
        tag('Keeper', 8, 8);
        say(u3 < 2600 ? 'Drag to aim the beam' : u3 < 5200 ? 'Rocks, whirlpools, gusts, treasure, serpents, even the boat' : 'Remember them all: the light goes out');
      } else if (page === 'chart') {
        var u4 = t % 9000, n4 = Math.min(G3_DEMO_MARKS.length, Math.floor(u4 / 1000));
        view(K, 'paper', 0, W, H, now, false, function (G) { G.phase = 'write'; marks(G, n4); });
        if (u4 > 1000 && n4 > 0 && n4 <= G3_DEMO_MARKS.length && u4 < 7600) { var m4 = G3_DEMO_MARKS[n4 - 1]; finger(K, m4[0], m4[1], u4 % 1000); }
        tag('Keeper', 8, 8);
        say(u4 < 3000 ? 'Tap a square, then pick what you saw there' : u4 < 6000 ? 'Draw from memory: you have 30 seconds' : 'The captain sees every drawing at once');
      } else if (page === 'trap') {
        var u5 = t % 9000;
        view(K, 'paper', 0, half - 1, H, now, false, function (G) { G.phase = 'write'; marks(G, 3); if (u5 > 1200 && u5 < 4200) G.traps = [{ x: 4, y: 1, until: 3, turn: 1 }]; });
        view(Bt, 'sea', half + 1, half - 1, H, now, false, function (G) {
          G.boat = { x: 0, y: 5 }; if (u5 > 1200) G.traps = u5 > 4200 ? [] : [{ x: 4, y: 1, until: 3, turn: 1 }];
          if (u5 > 4200) G.serpents[0].stun = 3;
        });
        if (u5 > 400 && u5 < 1800) finger(K, 4, 1, u5 - 400);
        c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(half - 1, 0, 2, H);
        tag('Keeper\'s chart', 8, 8); tag('The real sea', W - 8, 8, false, true);
        say(u5 < 3000 ? 'Throw a trap next to a serpent' : u5 < 6000 ? 'It goes off when the drawing is done, before the boat sails' : 'It is stunned for 3 turns: it sinks and cannot bite');
      } else if (page === 'radar') {
        var u6 = t % 9000;
        view(Bt, 'radar', 0, W, H, now, false, function (G) { G.phase = 'write'; marks(G, 5); });
        if (u6 < 3000) { var bq = at(Bt, 0, 5); c.strokeStyle = 'rgba(255,224,138,' + (0.5 + 0.5 * Math.sin(now / 200)) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(bq.x, bq.y, Bt.cam.cs * 0.85, 0, 7); c.stroke(); }
        tag('Captain', 8, 8);
        say(u6 < 3000 ? 'Your boat and its square: A6' : u6 < 6000 ? 'Inside the circle: flares to pick up, but never serpents' : 'The rest is the keeper\'s chart: ask about it!');
      } else if (page === 'sail') {
        var u7 = t % 9000;
        view(Bt, 'radar', 0, W, H, now, false, function (G) {
          marks(G, 5);
          if (u7 < 5000) { G.phase = 'boat'; Bt.plan = 'NNE'.slice(0, Math.min(3, Math.floor(u7 / 1200))); }
          else { G.phase = 'next'; Bt.plan = ''; G.boat = { x: 1, y: 3 }; sailFrom(Bt, [[0, 5], [0, 4], [0, 3], [1, 3]], now - (u7 - 5200), now); }
        });
        if (u7 > 1200 && u7 < 4800) { var pp7 = G3.planPath(Bt.G, Bt.plan), e7 = pp7[pp7.length - 1]; finger(Bt, e7[0], e7[1], u7 % 1200); }
        tag('Captain', 8, 8);
        say(u7 < 2600 ? 'Tap a square next to the boat, then the next one' : u7 < 5000 ? 'Up to 4 moves. Tap a planned square to take it back' : 'Sail! Then Next turn when you are both ready');
      } else if (page === 'pickup') {
        // A flare inside the radar's circle: the boat sails over it, and the button counts one more.
        var up = t % 9000, got = up > 4300;
        view(Bt, 'radar', 0, W, H, now, false, function (G) {
          marks(G, 5); G.phase = 'boat';
          if (up > 3400) { G.boat = { x: 1, y: 6 }; sailFrom(Bt, [[0, 5], [1, 5], [1, 6]], now - (up - 3400), now); }
          G.pickups[0].got = got;
        });
        if (up < 3400) { var pq = at(Bt, 1, 6); c.strokeStyle = 'rgba(255,224,138,' + (0.5 + 0.5 * Math.sin(now / 200)) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(pq.x, pq.y, Bt.cam.cs * 0.85, 0, 7); c.stroke(); }
        gunButton(W - 44, H - 28, got ? 2 : 1, -1);
        tag('Captain', 8, 8);
        say(up < 2600 ? 'A flare floats at B7, inside the circle' : up < 4600 ? 'Sail over it to pick it up' : 'Now there are two to shoot');
      } else if (page === 'flare') {
        // The captain shoots; the keeper's beam looks the other way, and still sees the whole circle.
        var uf = t % 11000, on = uf > 2000, lft = uf < 6000 ? 3 : uf < 7500 ? 2 : uf < 9000 ? 1 : 0;
        var burn = function (G) { G.boat = { x: 1, y: 3 }; G.serpents.length = 1; G.phase = 'light'; G.turn = 1; if (on && lft) G.flares = [{ id: 1, x: 1, y: 3, born: 0, until: lft, fx: 4, fy: 2 }]; };
        K.angle = 2.2;
        view(Bt, 'radar', 0, half - 1, H, now, false, function (G) { marks(G, 4); burn(G); G.pickups = []; });
        view(K, 'sea', half + 1, half - 1, H, now, true, burn);
        gunButton(half / 2, H - 26, on ? 0 : 1, uf - 1500);
        c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(half - 1, 0, 2, H);
        tag('Captain', 8, 8); tag('Keeper', W - 8, 8, false, true);
        say(uf < 2300 ? 'The captain presses the flare gun' : uf < 4600 ? 'At the next light, the keeper sees the whole circle' : uf < 7000 ? 'Rocks stay where they are: a flare only shows them' : uf < 9000 ? 'The number counts the turns it has left' : 'It burned out: the circle is dark again');
      } else if (page === 'flyer') {
        // One flare, seen from the lighthouse: drawn to the light, over the rocks, a bite on the boat's own square, gone.
        var ug = t % 13000, way = [[4, 1], [3, 1], [2, 1], [1, 1], [1, 2]], wi = ug < 3000 ? 0 : Math.min(way.length - 1, 1 + Math.floor((ug - 3000) / 1000)), bit = ug > 7000, gone = ug > 11000;
        view(K, 'sea', 0, W, H, now, true, function (G) {
          K.angle = 2.2; G.boat = { x: 1, y: 2 }; G.serpents = []; G.winds = []; G.phase = 'light'; G.turn = 1;
          if (!gone) G.flares = [{ id: 1, x: 1, y: 2, born: 0, until: ug < 3000 ? 3 : ug < 7000 ? 2 : 1, fx: way[wi][0], fy: way[wi][1], gone: ug > 8600 }];
        });
        if (bit && ug < 8200) { var bq2 = at(K, 1, 2), v2 = (ug - 7000) / 1200; c.strokeStyle = 'rgba(255,90,80,' + (1 - v2) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(bq2.x, bq2.y, K.cam.cs * (0.4 + v2 * 0.7), 0, 7); c.stroke(); }
        say(ug < 3000 ? 'The bright light draws a flying serpent' : ug < 7000 ? 'It flies over rocks, and no trap can catch it' : ug < 9500 ? 'It bites only on your own square, then flies away' : 'When a flare burns out, its serpent leaves too');
      } else if (page === 'danger') {
        var u8 = t % 10500, sc = Math.floor(u8 / 3500), s8 = u8 % 3500;
        view(K, 'sea', 0, W, H, now, false, function (G) {
          if (sc === 0) { G.boat = { x: 0, y: 1 }; if (s8 > 700) { sailFrom(K, [[0, 1], [0.5, 1], [0, 1]], now - (s8 - 700), now); } if (s8 > 1050) { G.last = { events: [{ e: 'rock', x: 1, y: 1 }] }; G.lives = 2; } }
          else if (sc === 1) { G.lives = 2; G.boat = s8 > 700 ? { x: 2, y: 6 } : { x: 0, y: 4 }; if (s8 > 700) sailFrom(K, [[0, 4], [1, 4], [2, 6]], now - (s8 - 700), now); }
          else { G.lives = 2; G.boat = s8 > 700 ? { x: 3, y: 5 } : { x: 2, y: 6 }; if (s8 > 700) sailFrom(K, [[2, 6], [2, 5], [3, 5]], now - (s8 - 700), now); }
        });
        // the crew left
        if (!g3DemoSailor) { g3DemoSailor = new Image(); g3DemoSailor.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(G3ART.sailor.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')); }
        var sl = g3DemoSailor, lives = sc === 0 && s8 < 1050 ? 3 : 2;
        for (var li = 0; li < 3; li++) g3Put(c, sl, W - 16 - li * 24, 18, 22, 0, li < lives ? 1 : 0.25);
        say(['Rocks are there even if nobody drew them: a crash costs a sailor', 'Whirlpools fling the boat away', 'A gust of wind blows it one square further'][sc]);
      } else if (page === 'win') {
        var u9 = t % 9000, path = [[5, 6], [5, 5], [5, 4], [4, 4], [4, 3], [3, 3]], st9 = 1200;
        view(K, 'sea', 0, W, H, now, false, function (G) {
          G.boat = u9 > st9 ? { x: 3, y: 3 } : { x: 5, y: 6 }; if (u9 > st9) sailFrom(K, path, now - (u9 - st9), now);
          if (u9 > st9 + 330) G.treasure[0].got = true;
        });
        if (u9 > st9 + 330 && u9 < st9 + 1500) { var tq = at(K, 5, 5), v9 = (u9 - st9 - 330) / 1170; c.fillStyle = 'rgba(255,224,120,' + (1 - v9) + ')'; for (var sp = 0; sp < 8; sp++) { var aa = sp * Math.PI / 4; c.beginPath(); c.arc(tq.x + Math.cos(aa) * K.cam.cs * (0.3 + v9 * 0.6), tq.y + Math.sin(aa) * K.cam.cs * (0.3 + v9 * 0.6), 2.5, 0, 7); c.fill(); } }
        if (u9 > st9 + 2000) { c.font = '700 22px Fredoka, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(10,12,30,.7)'; var wt = tr('Home safe!'), ww = c.measureText(wt).width + 30; c.fillRect(W / 2 - ww / 2, H * 0.12, ww, 34); c.fillStyle = '#ffe08a'; c.fillText(wt, W / 2, H * 0.12 + 17); }
        say(u9 < st9 + 1500 ? 'Sail over treasure to find it' : u9 < 5500 ? 'Sail into the lighthouse itself to win' : 'Find every treasure for a perfect game');
      } else if (page === 'talk') {
        var u10 = t % 10000, sp10 = Math.floor(u10 / 2500), s10 = u10 % 2500;
        view(K, 'paper', 0, half - 1, H, now, false, function (G) { G.phase = 'write'; marks(G, 5); });
        view(Bt, 'radar', half + 1, half - 1, H, now, false, function (G) { G.phase = 'write'; marks(G, 5); });
        c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(half - 1, 0, 2, H);
        var lines = [['I am at A6. The radar shows a flare at B7!', 1, 6, true], ['Careful: rocks at B2 and C2, a whirlpool at B5', 1, 4, false], ['Then I go up to A4 and east?', 0, 3, true], ['Yes! B4 is clear, the lighthouse is next to it', 1, 3, false]][sp10];
        ping(K, lines[1], lines[2], s10, lines[3] ? '125,255,154' : '163,41,28'); ping(Bt, lines[1], lines[2], s10, lines[3] ? '125,255,154' : '255,214,120');
        bubble(lines[0], lines[3] ? half + half / 2 : half / 2, 30, half - 16, lines[3], lines[3] ? '#d6ffe6' : '#ffe9c4');
        tag('Keeper', 8, 8); tag('Captain', W - 8, 8, false, true);
        say('Tap any square to ping it on your partner\'s screen');
      }
    };
    requestAnimationFrame(tick);
    return function () { alive = false; };
  }
  // In a game: on one device the clock simply stops while the guide is open. Online the clock is the server's, so
  // the guide waits for the end of the turn instead of stopping the game for both players.
  function g3HelpRequest() {
    if (!g3) return;
    var G = g3.G, timed = !!G3.PHASE_MS[G.phase] && !G.ended;
    if (g3.local) {
      var paused = timed && g3.until ? Math.max(0, g3.until - performance.now()) : 0;
      if (paused) g3.until = 0;
      g3.paused = !!paused;
      g3Help(g3.role, function () { if (!g3) return; g3.paused = false; if (paused) g3.until = performance.now() + paused; g3Hud(); });
      return;
    }
    if (timed) { g3.helpQueued = true; g3Toast('Help will open when this turn ends.'); return; }
    g3Help(g3.role);
  }

  /* ---------- Starting ---------- */
  function onGuide3Start(m, you) {
    var S = m.settings, names = [];
    (m.seats || []).forEach(function (p) { if (p.seat > 0) names[p.seat - 1] = p.name; });
    if ($('sheetHost').firstChild) closeSheet();
    g3Init(m.seed, { size: S.gsize || 0, hard: !!S.ghard, boats: S.players - 1, trapEvery: S.trap || G3_TRAP_EVERY[S.players], cap: S.gv >= 13, calm: S.gv >= 14 }, you === 0 ? 'keeper' : 'boat', false, -1, Math.max(0, you - 1), names);
    netSend({ t: 'loaded' });
  }
  function g3Init(seed, opts, role, local, bu, at, names) {
    g3 = { G: G3.create(seed, opts), seed: seed, opts: opts, role: role, local: local, bu: bu, applied: 0, until: 0, angle: 0, picker: null, pickWind: false,
      plan: '', pings: [], anim: null, sent: {}, cover: null, zoom: 1, vx: 0, vy: 0, ptrs: {}, crew: -1, at: at || 0, names: names || [], anims: [], later: [], strikes: [] };
    g3Hush();
    G3.look(g3.G, g3.at);
    var el = g3El();
    el.hidden = false; g3RoleClass();
    el.classList.remove('g3-lit'); el.querySelector('.g3-news').classList.remove('on');
    el.querySelector('.g-cover').hidden = true;
    el.querySelector('.g3-opts').innerHTML = GEAR;
    document.body.classList.add('guideon');
    guideMusic(true);
    g3PicsLoad(); g3Paint(); g3Layout(); g3Hud();
    track('guide3_start', { size: opts.size, hard: !!opts.hard, role: role, local: !!local });
    if (!(progress.tutorials && progress.tutorials.guide3)) { progress.tutorials = progress.tutorials || {}; progress.tutorials.guide3 = progress.tutorials.guide3f = 1; save('unwind.progress2', progress); g3Help('all'); }
    // Whoever learned the game before there were flares sees the pages about them, once.
    else if (!progress.tutorials.guide3f) { progress.tutorials.guide3f = 1; save('unwind.progress2', progress); g3Help('flares'); }
    if (!g3.loop) g3Loop();
  }
  // More than one captain: the fleet.
  function g3Fleet() { return !!g3 && !!g3.G.boats && g3.G.boats.length > 1; }
  function g3Name(i) { return g3.names[i] || 'Boat ' + (i + 1); }
  // A boat that has just been lost stays on the screens until the attack that sank it has been shown.
  function g3Afloat(i, now) { var b = g3.G.boats && g3.G.boats[i]; return !b || G3.atSea(b) || (b.lost && g3.sinks && g3.sinks[i] > now); }
  // Spectators: in a fleet, a captain whose boat is lost (or already home) watches through the radar of a captain still at
  // sea, live, until no boat is left. Everyone sees only what that captain sees. Returns that boat, or -1 for nobody.
  function g3Spectator(now) { return g3Fleet() && g3.role === 'boat' && g3.G.phase !== 'start' && !g3Mine() && !g3Afloat(g3.at, now); }
  function g3Watched(now) {
    if (!g3Spectator(now)) return -1;
    var B = g3.G.boats, w = g3.watch;
    if (w === undefined || !g3Afloat(w, now)) { w = -1; for (var i = 1; i < B.length && w < 0; i++) { var j = (g3.at + i) % B.length; if (g3Afloat(j, now)) w = j; } if (w >= 0) g3.watch = w; }
    return w;
  }
  function g3WatchNext() {
    var B = g3.G.boats, w = g3Watched(performance.now()); if (w < 0) return;
    for (var i = 1; i < B.length; i++) { var j = (w + i) % B.length; if (G3.atSea(B[j])) { g3Watch(j); return; } }
  }
  function g3Watch(i) { if (!g3Spectator(performance.now()) || !G3.atSea(g3.G.boats[i])) return; g3.watch = i; pluck(587.33, 0, 0.03, 0.25); g3Hud(); }
  function g3Mine() { return !g3.G.boats || G3.atSea(g3.G.boats[g3.at]); }
  var G3_FLEET = ['#7dffb0', '#ffd678', '#8fc7ff', '#ff9fd0'];
  function g3RoleClass() { var el = g3El(); el.classList.toggle('g3-fleet', g3Fleet()); el.classList.toggle('g3-keeper', g3.role === 'keeper'); el.classList.toggle('g3-boat', g3.role === 'boat'); }
  function g3Paint() { g3.paint = { n: g3.G.n, grid: g3.G.grid.map(function (t) { return t === G3.ROCK ? Gd.ROCK : t === G3.TALL ? Gd.BIG : t === G3.WHIRL ? Gd.WHIRL : Gd.WATER; }) }; }
  function closeGuide3() {
    if (!g3) return;
    g3 = null; g3El().hidden = true;
    document.body.classList.remove('guideon');
    guideMusic(false);
  }
  // Leaving from the footer or the settings: always asked first.
  function g3Leave(then) {
    if (!g3) { if (then) then(); return; }
    var local = g3.local;
    var s = sheet('<h2>Leave this game?</h2><p>' + (local ? 'This sea will be lost.' : !g3Fleet() ? 'Your partner will be left alone at sea.' : g3.role === 'keeper' ? 'Without the keeper, the voyage ends for everyone.' : 'The others will sail on without you.') + '</p><button class="primary" id="g3Stay">Keep playing</button><button class="secondary" id="g3Go">Leave</button>', 'start');
    s.querySelector('#g3Stay').onclick = closeSheet;
    s.querySelector('#g3Go').onclick = function () { closeSheet(); closeGuide3(); if (!local) { netSend({ t: 'leave' }); netClose(); } if (then) then(); };
  }

  /* ---------- One device: both roles take turns with the phone (offline, from Boarding Up) ---------- */
  // solo: one person plays both roles, so nobody has to pass the phone and the steps follow each other at once.
  function openGuide3Local(opts, bu, solo) {
    if ($('sheetHost').firstChild) closeSheet();
    g3Init(1 + Math.floor(Math.random() * 1e9), Object.assign({ trapEvery: G3_TRAP_EVERY[2], cap: true, calm: true }, opts), 'boat', true, bu);
    g3.solo = !!solo;
  }
  function g3Holder(phase) { return phase === 'light' || phase === 'write' ? 'keeper' : 'boat'; }
  // The step's clock only starts once the right player has the phone and says so.
  function g3Local(act) {
    var G = g3.G, before = G.phase;
    g3Apply(g3.role, act, 0);
    if (!g3 || G.phase === before || G.ended) return;
    var who = g3Holder(G.phase), ms = G3.phaseMs(G, G.phase);
    if (who !== g3.role) { g3.role = who; g3RoleClass(); if (g3.solo) g3.until = ms ? performance.now() + ms : 0; else g3Cover(ms); }
    else if (ms) g3.until = performance.now() + ms;
    g3Hud();
  }
  // The night sea behind the pass-the-phone card, drawn for the screen's own size: stars and a moon, the horizon low
  // down, and below the card the lighthouse on its rock sweeping its beam (keeper) or the boat with its lantern (captain).
  function g3CoverScene(c, keeper) {
    var r = c.getBoundingClientRect(), W = Math.max(280, Math.round(r.width)), H = Math.max(320, Math.round(r.height));
    var hz = Math.round(H * (W < 640 ? 0.9 : 0.84)), k = Math.min(1.25, Math.max(0.5, Math.min(W / 620, H / 720) * (W < 640 ? 0.9 : 1))), rnd = guideRand(7), f = function (v) { return Math.round(v * 10) / 10; };
    var stars = '';
    for (var i = 0; i < Math.round(W * H / 9000) + 20; i++) {
      var sx = rnd() * W, sy = rnd() * hz * 0.9, sr = 0.5 + rnd() * 1.3;
      stars += '<circle cx="' + f(sx) + '" cy="' + f(sy) + '" r="' + f(sr) + '" fill="#fff"' + (i % 4 === 0 ? ' class="g3tw" style="animation-delay:-' + f(rnd() * 3) + 's"' : '') + ' opacity="' + f(0.35 + rnd() * 0.55) + '"/>';
    }
    // on a narrow screen the card fills the width, so the moon sits low on the right, under it
    var narrow = W < 640, mx = narrow ? (keeper ? W * 0.84 : W * 0.16) : W * 0.8, my = narrow ? hz - 46 * k - 24 : Math.min(H * 0.16, 120), mr = (narrow ? 15 : 22) * k;
    var waves = '';
    for (var w = 0; w < 5; w++) {
      var wy = hz + (H - hz) * (0.15 + w * 0.19), amp = 2 + w, d = 'M-120 ' + f(wy);
      for (var x = -120; x < W + 240; x += 60) d += ' q15 ' + (-amp) + ' 30 0 t30 0';
      waves += '<path class="g3wv" style="animation-duration:' + (6 + w * 1.6) + 's" d="' + d + '" fill="none" stroke="rgba(170,200,255,' + f(0.1 + w * 0.03) + ')" stroke-width="' + f(1.2 + w * 0.3) + '"/>';
    }
    var glow = '', hero = '';
    if (keeper) {
      var lx = W * 0.5 - Math.min(W * 0.26, 230), ty = hz - 112 * k, lamp = ty - 10 * k;
      glow = '<g class="g3beam" style="transform-origin:' + f(lx) + 'px ' + f(lamp) + 'px"><path d="M' + f(lx) + ' ' + f(lamp) + ' L' + f(lx + W * 1.2) + ' ' + f(lamp - 90 * k) + ' L' + f(lx + W * 1.2) + ' ' + f(lamp + 70 * k) + 'Z" fill="url(#g3cvBeam)"/></g>';
      hero = '<path d="M' + f(lx - 70 * k) + ' ' + (hz + 2) + ' Q' + f(lx - 40 * k) + ' ' + f(hz - 24 * k) + ' ' + f(lx) + ' ' + f(hz - 22 * k) + ' Q' + f(lx + 48 * k) + ' ' + f(hz - 20 * k) + ' ' + f(lx + 78 * k) + ' ' + (hz + 2) + 'Z" fill="#050a1e"/>' +
        '<path d="M' + f(lx - 13 * k) + ' ' + f(hz - 20 * k) + ' L' + f(lx - 8 * k) + ' ' + f(ty) + ' L' + f(lx + 8 * k) + ' ' + f(ty) + ' L' + f(lx + 13 * k) + ' ' + f(hz - 20 * k) + 'Z" fill="#0a1130"/>' +
        '<path d="M' + f(lx - 11.6 * k) + ' ' + f(hz - 48 * k) + ' L' + f(lx + 11.6 * k) + ' ' + f(hz - 48 * k) + ' L' + f(lx + 10.8 * k) + ' ' + f(hz - 62 * k) + ' L' + f(lx - 10.8 * k) + ' ' + f(hz - 62 * k) + 'Z M' + f(lx - 9.8 * k) + ' ' + f(hz - 80 * k) + ' L' + f(lx + 9.8 * k) + ' ' + f(hz - 80 * k) + ' L' + f(lx + 9 * k) + ' ' + f(hz - 94 * k) + ' L' + f(lx - 9 * k) + ' ' + f(hz - 94 * k) + 'Z" fill="#2a1b3a" opacity=".9"/>' +
        '<circle cx="' + f(lx) + '" cy="' + f(lamp) + '" r="' + f(26 * k) + '" fill="url(#g3cvLamp)"/>' +
        '<rect x="' + f(lx - 8 * k) + '" y="' + f(lamp - 6 * k) + '" width="' + f(16 * k) + '" height="' + f(12 * k) + '" rx="' + f(2 * k) + '" fill="#ffe6a0"/>' +
        '<path d="M' + f(lx - 11 * k) + ' ' + f(lamp - 6 * k) + ' L' + f(lx) + ' ' + f(lamp - 17 * k) + ' L' + f(lx + 11 * k) + ' ' + f(lamp - 6 * k) + 'Z" fill="#0a1130"/>' +
        '<path d="M' + f(lx - 12 * k) + ' ' + f(lamp + 6 * k) + ' h' + f(24 * k) + '" stroke="#0a1130" stroke-width="' + f(2.4 * k) + '"/>';
      hero += '<g opacity=".55">' + [0, 1, 2].map(function (q) { return '<path d="M' + f(lx - 18 * k + q * 6 * k) + ' ' + f(hz + 10 + q * 9) + ' h' + f(36 * k - q * 12 * k) + '" stroke="#ffe6a0" stroke-width="2" stroke-linecap="round" opacity="' + f(0.5 - q * 0.13) + '"/>'; }).join('') + '</g>';
    } else {
      var bx = W * 0.5 + Math.min(W * 0.24, 220), by = hz + 6 * k;
      hero = '<g class="g3bob" style="transform-origin:' + f(bx) + 'px ' + f(by) + 'px">' +
        '<path d="M' + f(bx - 34 * k) + ' ' + f(by - 10 * k) + ' L' + f(bx + 36 * k) + ' ' + f(by - 10 * k) + ' L' + f(bx + 24 * k) + ' ' + f(by + 4 * k) + ' L' + f(bx - 26 * k) + ' ' + f(by + 4 * k) + 'Z" fill="#050a1e"/>' +
        '<path d="M' + f(bx) + ' ' + f(by - 10 * k) + ' V' + f(by - 74 * k) + '" stroke="#050a1e" stroke-width="' + f(2.6 * k) + '"/>' +
        '<path d="M' + f(bx + 2 * k) + ' ' + f(by - 70 * k) + ' L' + f(bx + 30 * k) + ' ' + f(by - 16 * k) + ' L' + f(bx + 2 * k) + ' ' + f(by - 16 * k) + 'Z" fill="#141d48"/>' +
        '<path d="M' + f(bx - 2 * k) + ' ' + f(by - 62 * k) + ' L' + f(bx - 24 * k) + ' ' + f(by - 16 * k) + ' L' + f(bx - 2 * k) + ' ' + f(by - 16 * k) + 'Z" fill="#101840"/>' +
        '<circle cx="' + f(bx - 30 * k) + '" cy="' + f(by - 20 * k) + '" r="' + f(22 * k) + '" fill="url(#g3cvLamp)"/><circle cx="' + f(bx - 30 * k) + '" cy="' + f(by - 20 * k) + '" r="' + f(3.6 * k) + '" fill="#ffd27a"/></g>' +
        '<g opacity=".6">' + [0, 1].map(function (q) { return '<path d="M' + f(bx - 40 * k + q * 10 * k) + ' ' + f(by + 12 + q * 9) + ' h' + f(26 * k - q * 10 * k) + '" stroke="#ffd27a" stroke-width="2" stroke-linecap="round" opacity="' + f(0.45 - q * 0.15) + '"/>'; }).join('') + '</g>' +
        '<circle cx="' + f(bx) + '" cy="' + f(by - 30 * k) + '" r="' + f(70 * k) + '" fill="none" stroke="rgba(125,255,176,.12)" stroke-width="1.5"/><circle cx="' + f(bx) + '" cy="' + f(by - 30 * k) + '" r="' + f(120 * k) + '" fill="none" stroke="rgba(125,255,176,.07)" stroke-width="1.5"/>';
    }
    var svg = '<svg class="g3-coverbg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>' +
      '<linearGradient id="g3cvSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1233"/><stop offset=".7" stop-color="#16225a"/><stop offset="1" stop-color="#26366f"/></linearGradient>' +
      '<linearGradient id="g3cvSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16245a"/><stop offset="1" stop-color="#081128"/></linearGradient>' +
      '<radialGradient id="g3cvMoon"><stop offset="0" stop-color="#fff3cf" stop-opacity=".35"/><stop offset="1" stop-color="#fff3cf" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="g3cvLamp"><stop offset="0" stop-color="#ffe6a0" stop-opacity=".75"/><stop offset="1" stop-color="#ffe6a0" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="g3cvBeam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe6a0" stop-opacity=".32"/><stop offset=".6" stop-color="#ffe6a0" stop-opacity=".06"/><stop offset="1" stop-color="#ffe6a0" stop-opacity="0"/></linearGradient>' +
      '</defs><rect width="' + W + '" height="' + hz + '" fill="url(#g3cvSky)"/>' + stars +
      '<circle cx="' + f(mx) + '" cy="' + f(my) + '" r="' + f(mr * 4) + '" fill="url(#g3cvMoon)"/><circle cx="' + f(mx) + '" cy="' + f(my) + '" r="' + f(mr) + '" fill="#fff3cf"/><circle cx="' + f(mx + mr * 0.4) + '" cy="' + f(my - mr * 0.2) + '" r="' + f(mr * 0.9) + '" fill="#16225a" opacity=".18"/>' +
      glow + '<rect y="' + hz + '" width="' + W + '" height="' + (H - hz) + '" fill="url(#g3cvSea)"/>' +
      '<g opacity=".5">' + [0, 1, 2, 3].map(function (q) { return '<path d="M' + f(mx - (16 - q * 3) * k) + ' ' + f(hz + 8 + q * 11) + ' h' + f((32 - q * 6) * k) + '" stroke="#fff3cf" stroke-width="2" stroke-linecap="round" opacity="' + f(0.55 - q * 0.12) + '"/>'; }).join('') + '</g>' +
      waves + hero + '</svg>';
    var old = c.querySelector('.g3-coverbg'); if (old) old.remove();
    c.insertAdjacentHTML('afterbegin', svg);
  }
  function g3Cover(ms) {
    var c = g3El().querySelector('.g-cover'), keeper = g3.role === 'keeper';
    g3.until = 0; g3.cover = true; g3.picker = null;
    c.querySelector('h2').textContent = keeper ? 'Pass the phone to the keeper' : 'Pass the phone to the captain';
    c.querySelector('p').textContent = keeper ? 'Captain, look away! The light is about to shine on the real sea.' : 'Keeper, hand over. The captain has 30 seconds to plan the route.';
    c.querySelector('.primary').textContent = keeper ? 'I am the keeper' : 'I am the captain';
    c.querySelector('.g-passicon').innerHTML = guideIconSvg(keeper ? 'keeper' : 'boat');
    c.dataset.role = keeper ? 'keeper' : 'boat';
    c.hidden = false;
    g3CoverScene(c, keeper);
    if (!g3.coverResize) { g3.coverResize = function () { if (g3 && g3.cover) g3CoverScene(g3El().querySelector('.g-cover'), g3.role === 'keeper'); }; window.addEventListener('resize', g3.coverResize); }
    c.querySelector('.primary').onclick = function () { if (!g3) return; c.hidden = true; g3.cover = null; if (ms) g3.until = performance.now() + ms; g3Hud(); };
    window.UnwindI18n && window.UnwindI18n.flush && window.UnwindI18n.flush();
  }

  /* ---------- Actions and the server's messages ---------- */
  function g3Apply(role, act, ms, at) {
    var burning = g3.G.flares.slice();
    var G = g3.G, before = G.phase, lives = G.lives, got = G.got, fleet = g3Fleet();
    var res = G3.apply(G, role, act, at);
    if (!res.ok) return;
    if (ms) g3.until = performance.now() + ms;
    if (G.phase !== before) {
      g3.sent = {}; g3.picker = null; g3.flareAsk = false;
      // A new plan every turn: last turn's moves are never carried over.
      if (G.phase === 'boat' || G.phase === 'light') g3.plan = '';
    }
    if (act.a === 'ping') { g3.pings.push({ x: act.x, y: act.y, role: role, at: at || 0, t0: performance.now() }); pluck(role === g3.role ? 880 : 1046.5, 0, 0.04, 0.5); }
    if (act.a === 'flare') {
      var fl = G.flares[G.flares.length - 1], ft = 'A flare over ' + G3.coord(fl.x, fl.y) + (g3.role === 'keeper' ? '! You see its circle from the next light on. It breaks no rocks.' : fl.none ? '! Enough flying serpents are out: no new one comes.' : '! It draws a flying serpent.');
      g3Toast(fleet && !(role === g3.role && (at || 0) === g3.at) ? g3Name(at || 0) + ': ' + tr3(ft) : ft);
      [329.63, 493.88, 739.99, 1108.73].forEach(function (f, i) { pluck(f, i * 0.07, 0.05, 0.9); });
    }
    if (act.a === 'mark') pluck(587.33, 0, 0.03, 0.25);
    if (G.phase === 'light' && before !== 'light') { g3Hush(); if (g3.role !== 'boat') g3.strikes = []; pluck(659.25, 0, 0.05, 1.2); pluck(987.77, 0.08, 0.04, 1.4); }
    // The keeper's traps go off as the drawing ends.
    if (before === 'write' && G.phase === 'boat' && G.caught.length) {
      G.caught.forEach(function (q, i) { g3Later(function () { g3Toast('Trap at ' + G3.coord(q.x, q.y) + ': serpent stunned for 3 turns!'); }, 250 + i * 1500); });
      [392, 587.33, 783.99].forEach(function (f, i) { pluck(f, 0.1 + i * 0.09, 0.05, 0.6); });
    }
    if (before === 'boat' && G.phase !== 'boat') {
      var t0 = performance.now(), lines = [];
      G.boats.forEach(function (b, i) { g3.anims[i] = b.last && b.last.path.length > 1 ? { t0: t0, path: b.last.path } : null; });
      g3.anim = g3.anims[g3.at];
      var plain = 0;   // the same without the cards
      var busy = 0;   // how long this turn's story takes to show, in ms
      G.boats.forEach(function (b, i) { if (!b.last) return;
      var losses = b.last.events.filter(function (e) { return e.e === 'bite' || e.e === 'rock'; }).length, sail = (b.last.path.length - 1) * 330;
      busy = Math.max(busy, sail + 900); plain = Math.max(plain, sail + 900);
      // The keeper hears about every boat. A captain hears about their own, and of the others only who got home or sank.
      var own = g3.role === 'boat' && i === g3.at, tell = own || g3.role === 'keeper' || !fleet, who = fleet && !own ? g3Name(i) + ': ' : '';
      if (fleet && b.last.events.some(function (e) { return e.e === 'home'; })) lines.push([own ? 'You are home!' : g3Name(i) + ' is home!', false]);
      b.last.events.forEach(function (e) {
        // The attack plays out on every screen, on the losing turn too, and only then comes the news of it.
        var swim = e.e === 'bite' ? 520 : 0;
        if (e.e === 'bite') { g3.strikes.push({ e: e, t0: t0 + sail, at: i }); busy = Math.max(busy, sail + swim + 1900); plain = Math.max(plain, sail + swim + 1900); }
        if (b.lost && (e.e === 'bite' || e.e === 'rock')) { g3.sinks = g3.sinks || []; g3.sinks[i] = t0 + sail + swim + 1500; }
        if (e.e === 'bite' || e.e === 'rock') {
          losses--;
          var kind = e.e === 'rock' ? 'rock' : e.fly ? 'flyer' : 'serpent', spot = G3.coord(e.x, e.y);
          // Every lost sailor is told to every player, by the captain's name; where it happened, only to that captain.
          {
            var hitWhat = own ? (kind === 'rock' ? 'You hit a rock at ' + spot + '!' : kind === 'flyer' ? 'A flying serpent attacked you at ' + spot + '!' : 'A serpent attacked you at ' + spot + '!')
              : (kind === 'rock' ? 'hit a rock!' : kind === 'flyer' ? 'was attacked by a flying serpent!' : 'was attacked by a serpent!');
            hitWhat = own ? tr3(hitWhat) : (fleet ? g3Name(i) : tr3('The boat')) + ' ' + tr3(hitWhat);
            busy = Math.max(busy, g3News(hitWhat, g3Fate(i, Math.max(0, b.lives) + losses, kind) + (b.lost && !losses ? ' ' + tr3(own ? 'Your boat is lost.' : fleet ? 'That was the last sailor on board.' : 'The boat is lost.') : ''), kind, sail + swim + (e.e === 'bite' ? 700 : 100)) - 900);
          }
          return;
        }
        if (!tell) return;
        var where = e.x !== undefined ? G3.coord(e.x, e.y) : '';
        var text = e.e === 'flare' ? 'A flare found at ' + where + '!' : e.e === 'whirl' ? 'A whirlpool at ' + where + ' spun the boat away!' : e.e === 'wind' ? 'A gust at ' + where + ' blew the boat on!' : e.e === 'treasure' ? 'Treasure found at ' + where + '!' : e.e === 'edge' ? 'That is the edge of the map.' : e.e === 'home' ? 'Home! The boat reached the lighthouse.' : e.e === 'stun' ? 'A serpent swam into the trap at ' + where + ' and sank, stunned!' : '';
        if (text) lines.push([who ? who + tr3(text) : text, false]);
      });
});
      G.snared.forEach(function (q) { lines.push(['Trap at ' + G3.coord(q.x, q.y) + ': serpent stunned for 3 turns!', false]); });
      burning.forEach(function (f) { if (!G.ended && G.flares.indexOf(f) < 0) lines.push(['The flare over ' + G3.coord(f.x, f.y) + (f.gone ? ' burned out.' : ' burned out. Its flying serpent is gone.'), false]); });
      lines.forEach(function (l, i) { g3Later(function () { g3Toast(l[0], l[1]); }, 400 + i); });
      if (lines.length) { busy = Math.max(busy, 400 + Math.min(2, lines.length) * G3_TOAST_MS); plain = Math.max(plain, 400 + Math.min(2, lines.length) * G3_TOAST_MS); }
      // The end of the voyage waits until all of that has been seen and read.
      g3.endAt = performance.now() + Math.min(14000, Math.max(2200, busy)); g3.endMin = performance.now() + Math.max(2200, plain);
      if (G.lives < lives) { pluck(130.8, 0.3, 0.08, 0.6); pluck(110, 0.42, 0.08, 0.7); }
      if (G.got > got) { [783.99, 987.77, 1174.66].forEach(function (f, i) { pluck(f, 0.3 + i * 0.08, 0.05, 0.6); }); }
    }
    g3Hud();
    if (act.a === 'drop') g3Toast(g3Name(at) + ' left. Their boat sails home without them.');
    if (g3.helpQueued && !G3.PHASE_MS[G.phase]) { g3.helpQueued = false; g3Later(function () { if (!G.ended) g3Help(g3.role); }, G.last ? 1800 : 0); }
    if (G.ended && !g3.endShown) { g3.endShown = true; g3EndLater(Math.max(2200, (g3.endAt || 0) - performance.now())); }
  }
  /* ---------- A sailor is lost: who was it, and what became of them ---------- */
  // Everyone on the voyage reads the same name and the same line: both come from the voyage's seed. No name comes twice
  // in one voyage. {n} is the sailor.
  var G3_CREW = {
    en: ['Old Dave', 'One-Eyed Pete', 'Salty Sue', 'Barnacle Bob', 'Peg-Leg Meg', 'Captain Crumbs', 'Soggy Jim', 'Two-Tooth Tom', 'Mad Marge', 'Squinty Will', 'Rum-Belly Ron', 'Lazy Larry', 'Fishbreath Fred', 'Grumpy Gus', 'Nervous Ned', 'Bilge-Rat Billy', 'Big Bertha', 'Tiny Hank', 'Scurvy Steve', 'Lucky Lou', 'Anchor Annie', 'Half-Asleep Al', 'Moustache Mo', 'Seasick Sid', 'Loud Linda', 'Cook Clement', 'Parrot Paul', 'Butterfingers Ben', 'Wobbly Walt', 'Old Dave’s Cousin', 'Sock-Eating Sam'],
    pt: ['O Velho Zé', 'O Tó Perna-de-Pau', 'A Maria Salgada', 'O Quim Craca', 'O Chico Zarolho', 'O Capitão Migalhas', 'O Tino Encharcado', 'O Zeca Dois-Dentes', 'A Doida da Amélia', 'O Barriga-de-Rum', 'O Manel Preguiças', 'O Bafo-de-Bacalhau', 'O Rabugento Gusmão', 'O Nervoso Nando', 'O Ratazana do Porão', 'A Grande Berta', 'O Pequeno Hilário', 'O Escorbuto Silva', 'O Sortudo Luís', 'A Ana da Âncora', 'O Meio-a-Dormir Al', 'O Bigodes', 'O Enjoado Sidónio', 'A Linda Gritos', 'O Cozinheiro Clemente', 'O Paulo Papagaio', 'O Mãos-de-Manteiga', 'O Valdemar Cambaleante', 'O Primo do Velho Zé', 'A Rosa dos Ventos', 'O Samuel Come-Meias']
  };
  var G3_FATES = {
    en: {
      serpent: ['{n} tried to pet the serpent. It was not that kind of serpent.', '{n} did not escape Davy Jones’ locker after all.', '{n} went down shouting “it is more afraid of me!” It was not.', '{n} is today’s catch. The wrong way round.', '{n} always wanted to see the sea from the inside.', 'The serpent asked for a snack. {n} was nearest.', '{n} said “that is just seaweed”. Famous last words.', '{n} still owes everyone money. Convenient.', '{n} has left the crew to work in digestion.'],
      flyer: ['{n} looked up and said “what a big seagull!”', '{n} always dreamed of flying. Not like this.', '{n} got a free flight home. No landing included.', 'Something with wings took {n}, and the last biscuit too.', '{n} waved at it. It waved back, with its teeth.'],
      rock: ['{n} was on lookout. Looking the other way.', '{n} swore that rock was a whale. It was a rock.', '{n} went to complain to the rock, and never came back.', '{n} kissed the rock goodbye. Very hard.', '{n} said “left!” and meant the other left.', '{n} forgot to say one small thing: cannot swim.', '{n} now has a rock named in their honour. That one.']
    },
    pt: {
      serpent: ['{n} tentou fazer festinhas à serpente. Não era dessas.', '{n} afinal não escapou ao baú de Davy Jones.', '{n} foi ao fundo a gritar “ela tem mais medo de mim!” Não tinha.', '{n} é a pescaria do dia. Mas ao contrário.', '{n} sempre quis ver o mar por dentro.', 'A serpente pediu um petisco. {n} estava mais perto.', '{n} disse “isso é só uma alga”. Últimas palavras célebres.', '{n} ainda devia dinheiro a toda a gente. Que jeito que deu.', '{n} deixou a tripulação para trabalhar em digestão.'],
      flyer: ['{n} olhou para cima e disse “que grande gaivota!”', '{n} sempre sonhou voar. Não era assim.', '{n} ganhou um voo grátis. A aterragem não estava incluída.', 'Uma coisa com asas levou {n}, e a última bolacha também.', '{n} acenou-lhe. Ela acenou de volta, com os dentes.'],
      rock: ['{n} estava de vigia. A olhar para o outro lado.', '{n} jurava que a rocha era uma baleia. Era uma rocha.', '{n} foi reclamar com a rocha e nunca mais voltou.', '{n} deu um beijo de despedida à rocha. Com muita força.', '{n} gritou “esquerda!” mas era a outra esquerda.', '{n} esqueceu-se de um pormenor: não sabe nadar.', '{n} já tem uma rocha com o seu nome. Aquela.']
    }
  };
  // The nth sailor this voyage loses from boat i (left: how many are still on it).
  function g3Fate(i, left, kind) {
    var lang = window.UnwindI18n && window.UnwindI18n.lang() === 'pt' ? 'pt' : 'en', G = g3.G, names = G3_CREW[lang], lines = G3_FATES[lang][kind], id = i * G.maxLives + (G.maxLives - 1 - left), s = g3.seed % 9973;
    return lines[(s + id * 5 + G.turn * 3) % lines.length].replace('{n}', names[(s + id * 7) % names.length]);
  }
  // Bad news gets a card of its own, over the sea and on every screen: what hit whom, and the sailor's story. Cards wait
  // for one another, and only a tap on them hides them early. During the keeper's light they wait (g3NewsTick).
  var G3_TOAST_MS = 3500;   // the little messages at the top: each is shown this long, one after the other
  var G3_NEWS_MS = 9200;
  function g3News(title, story, kind, wait) {
    var at = Math.max(performance.now() + wait, g3.newsFree || 0);
    g3.newsFree = at + G3_NEWS_MS;
    (g3.news = g3.news || []).push({ at: at, min: performance.now() + wait, title: title, story: story, kind: kind });
    return at + G3_NEWS_MS - performance.now();
  }
  function g3NewsShow(title, story, kind) {
    var el = g3El().querySelector('.g3-news');
    el.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true">' + (kind === 'rock' ? '<path d="M5 38L14 18L22 25L30 9L43 38Z" fill="#7d8798" stroke="#2a3040" stroke-width="2" stroke-linejoin="round"/><path d="M14 18L17 30M30 9L31 26" stroke="#c4ccd9" stroke-width="2"/>' : (kind === 'flyer' ? '<path d="M22 24Q8 4 2 14Q12 16 14 27ZM27 24Q38 4 46 14Q36 16 34 27Z" fill="#ff9ccf" stroke="#7a2458" stroke-width="2" stroke-linejoin="round"/>' : '') + '<path d="M6 37Q11 27 16 35T27 34Q34 31 31 22Q28 12 37 11Q45 12 43 19L36 21Q39 35 29 41Q17 45 6 37Z" fill="' + (kind === 'flyer' ? '#e8639f' : '#4fae6c') + '" stroke="#1f3a2a" stroke-width="2" stroke-linejoin="round"/><circle cx="37" cy="15.500" r="1.800" fill="#1a1418"/>') + '</svg><div><b class="notr"></b><p class="notr"></p></div>';
    el.querySelector('b').textContent = title; el.querySelector('p').textContent = story;
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    el.onclick = g3NewsNext;
  }
  // A tap on a card closes it, and what was waiting for it comes at once: the next card, or the end of the voyage.
  function g3NewsNext() {
    g3El().querySelector('.g3-news').classList.remove('on');
    if (!g3) return;
    var now = performance.now(), at = now;
    (g3.news || []).forEach(function (n) { n.at = Math.max(at, n.min); at = n.at + G3_NEWS_MS; });
    g3.newsFree = at;
    if (!g3.G.ended || g3.endTold || !(g3.endAt > now)) return;
    // The boats' last moves and the serpents' attacks are still seen to their end.
    g3.endAt = Math.min(g3.endAt, Math.max(now + 250, g3.endMin || 0, g3.news && g3.news.length ? at - 900 : 0));
    clearTimeout(g3.endTimer); g3EndLater(g3.endAt - now);
  }
  function g3EndLater(ms) { g3Later(g3End, ms); g3.endTimer = g3.later[g3.later.length - 1]; }
  // While the keeper's light shines, nothing may lie over the sea: a card or a pop-up there would hide rocks.
  // The cards stand still and the pop-ups wait; both go on when the light is out.
  function g3Lit() { return !!g3 && g3.role === 'keeper' && g3.G.phase === 'light' && !g3.cover && !g3.G.ended; }
  function g3NewsTick(now) {
    var lit = g3Lit(), dt = g3.newsAt ? Math.min(1000, now - g3.newsAt) : 0, el = g3El(); g3.newsAt = now;
    if (lit !== !!g3.wasLit) {
      g3.wasLit = lit; el.classList.toggle('g3-lit', lit);
      var t = el.querySelector('.g-toast');
      if (lit && t.classList.contains('on') && now - (g3.toastAt || 0) < 2300) { (g3.toasts = g3.toasts || []).unshift([t.textContent, t.classList.contains('bad')]); t.classList.remove('on'); g3.toastEnd = 0; }
    }
    if (lit) { if (g3.newsFree) g3.newsFree += dt; (g3.news || []).forEach(function (n) { n.at += dt; }); return; }
    if (g3.toasts && g3.toasts.length && now >= (g3.toastEnd || 0)) { var tq = g3.toasts.shift(); g3ToastShow(tq[0], tq[1]); }
    if (g3.news && g3.news.length && now >= g3.news[0].at) { var n = g3.news.shift(); if (!g3.endTold) g3NewsShow(n.title, n.story, n.kind); }
  }
  function onGuide3Event(m) {
    if (!g3) return;
    if (m.t === 'gact') { if (m.n === undefined || m.n === g3.applied) { g3.applied++; g3Apply(m.role, m.act, m.ms, m.at); } return; }
    if (m.t === 'log') {
      (m.events || []).filter(function (e) { return e.t === 'gact'; }).forEach(function (e) { if (e.n >= g3.applied) { g3.applied = e.n + 1; G3.apply(g3.G, e.role, e.act, e.at); } });
      g3.until = m.phaseLeft ? performance.now() + m.phaseLeft : 0;
      g3.anim = null; g3.anims = []; g3.plan = g3.G.plan || ''; g3Hud();
      if (g3.G.ended && !g3.endShown) { g3.endShown = true; g3End(); }
      return;
    }
    if (m.t === 'nope') {
      if (m.why === 'early' && m.left > 0) { var p = g3.G.phase; setTimeout(function () { if (g3 && g3.G.phase === p) { g3.sent[p] = 0; } }, m.left + 200); }
      return;
    }
    if (m.t === 'left') {
      if (g3.G.ended) return;
      var lt = sheet('<h2>Your partner left</h2><p>' + (m.name || 'Your partner') + ' left the game, so this sea is closed.</p><button class="primary" id="g3Lobby">Back to the room</button><button class="secondary" id="g3Menu">Back to the menu</button>', 'start');
      lt.querySelector('#g3Lobby').onclick = function () { netSend({ t: 'lobby' }); closeSheet(); closeGuide3(); };
      lt.querySelector('#g3Menu').onclick = function () { closeSheet(); closeGuide3(); netSend({ t: 'leave' }); netClose(); guide3Menu(); };
      return;
    }
    if (m.t === 'offline') { showToast(m.name + ' lost connection. Waiting for them to come back…'); return; }
    if (m.t === 'back') { showToast(m.name + ' is back.'); return; }
  }
  function g3Send(act) { if (g3.local) g3Local(act); else netSend({ t: 'gact', act: act }); }
  function tr3(t) { return window.UnwindI18n ? window.UnwindI18n.t(t) : t; }
  // When a timed step runs out, its owner's phone asks the server to move on (once; the server checks the clock).
  function g3Clock(now) {
    var G = g3.G, p = G.phase;
    if (!G3.PHASE_MS[p] || G.ended || !g3.until || now < g3.until + 150 || g3.sent[p]) return;
    var owner = p === 'boat' ? 'boat' : 'keeper';
    if (g3.role !== owner && now < g3.until + 2500) return;   // the other phone steps in if the owner's is slow
    g3.sent[p] = 1;
    if (p === 'boat' && g3.role === 'boat' && g3Mine() && !G.boat.ready && g3.plan !== G.plan) g3Send({ a: 'route', steps: g3.plan });
    g3Send({ a: 'advance', p: p });
  }

  /* ---------- Around the chart: the header, the pills and the buttons ---------- */
  // The crew counter's sailor: a round badge, a sailor in a striped shirt and a peaked cap.
  var G3_SAILOR = G3ART.sailor;
  function g3Hud() {
    var G = g3.G, el = g3El(), me = g3.role, eye = g3Watched(performance.now()), sailors = eye >= 0 ? G.boats[eye].lives : G.lives;
    g3.eyeShown = eye;
    el.querySelector('.g3-where').textContent = 'Guiding Light · ' + (me === 'keeper' ? 'Lighthouse keeper' : eye >= 0 ? 'Spectator' : 'Boat captain') + (g3.local ? ' · one device' : '');
    var crew = el.querySelector('.g3-crew');
    if (!crew.querySelector('.g3-sailor').firstChild) crew.querySelector('.g3-sailor').innerHTML = G3_SAILOR;
    if (g3.crew !== sailors || g3.crewOf !== eye) {
      if (g3.crew > sailors && g3.crewOf === eye) { crew.classList.remove('hit'); void crew.offsetWidth; crew.classList.add('hit'); }
      g3.crew = sailors; g3.crewOf = eye;
      crew.querySelector('b').textContent = Math.max(0, sailors) + '/' + G.maxLives;
      crew.setAttribute('aria-label', 'Sailors: ' + Math.max(0, sailors) + ' of ' + G.maxLives);
    }
    g3FleetRow();
    el.querySelector('.g3-turn b').textContent = String(Math.max(1, G.turn));
    el.querySelector('.g3-gold b').textContent = G.got + '/' + G.treasure.length;
    var shown = G.ended && g3.endAt > performance.now() ? 'boat' : G.phase;   // the voyage is not over until its last story is told
    if (g3.shownPhase !== shown) {
      g3.shownPhase = shown;
      var ph = el.querySelector('.g3-phase');
      ph.querySelector('.g3-phicon').innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + (G3_PHICON[shown] || '') + '</svg>';
      ph.querySelector('b').textContent = G3_PHASE[shown] || '';
      ph.className = 'g3-phase ' + shown;
    }
    var msg = '', btns = '';
    var fleet = g3Fleet(), mine = g3Mine(), asea = fleet ? G.boats.filter(G3.atSea) : [], set = asea.filter(function (b) { return b.ready; }).length;
    if (G.ended && g3.endAt > performance.now()) msg = '…';
    else if (G.ended) msg = fleet ? (G.ended === 'won' ? 'The voyage is over: ' + G.boats.filter(function (b) { return b.home; }).length + ' of ' + G.boats.length + ' boats made it home.' : 'Every boat is lost.') : G.ended === 'won' ? 'Home! The boat reached the lighthouse.' : 'The boat is lost.';
    else if (fleet && me === 'boat' && !mine && G.phase !== 'start') {
      // The turns belong to the captains still at sea. A spectator watches, picks whom to watch, and can ping.
      msg = eye < 0 ? '…' : tr3(G.boat.home ? 'You are home!' : 'Your boat is lost.') + ' ' + tr3('You are watching') + ' ' + g3Name(eye) + '. ' + tr3('Tap a square to ping it.');
      if (eye >= 0 && asea.length > 1) btns = '<button class="primary" id="g3Eye">Watch another boat</button>';
    }
    else if (G.phase === 'start' || G.phase === 'next') {
      if (me === 'boat') { msg = G.phase === 'start' ? (fleet ? 'When everyone is ready, any captain starts the first turn.' : 'When you are both ready, start the first turn.') : 'Talk it over, then start the next turn.'; btns = '<button class="primary" id="g3NextBtn">' + (G.phase === 'start' ? 'Start' : 'Next turn') + '</button>'; }
      else msg = G.phase === 'start' ? (fleet ? 'Waiting for a captain to start. Get ready to look hard!' : 'Waiting for the captain to start. Get ready to look hard!') : (fleet ? 'Waiting for a captain to start the next turn.' : 'Waiting for the captain to start the next turn.');
    } else if (G.phase === 'light') {
      if (me === 'keeper') { msg = 'Drag to aim the light. Remember everything you see!'; btns = '<button class="primary" id="g3LightDone">Done</button>'; }
      else msg = 'The keeper is studying the sea…';
    }
    else if (G.phase === 'write') {
      if (me === 'keeper') { msg = 'Tap a square to draw what you saw.'; btns = '<button class="primary" id="g3Done">Done</button>'; }
      else msg = 'The keeper is drawing the chart. Tap a square to ping it.';
    } else if (G.phase === 'boat') {
      if (me === 'boat' && G.boat.ready) msg = 'Ready! Waiting for the other captains (' + set + ' of ' + asea.length + ').';
      else if (me === 'boat') {
        msg = g3.plan ? G3.planPath(G, g3.plan).map(function (p) { return G3.coord(p[0], p[1]); }).join(' → ') : 'Tap a square next to the boat. Up to ' + G.steps + ' moves.';
        btns = '<button id="g3Undo"' + (g3.plan ? '' : ' disabled') + '>Undo</button><button class="primary" id="g3Ready">' + (fleet ? 'Ready' : 'Sail') + '</button>';
      } else msg = fleet ? 'The captains are planning (' + set + ' of ' + asea.length + ' ready). Tap a square to ping it.' : 'The captain is planning the route. Tap a square to ping it.';
    }
    // The captain's flares: a button by the others, then a question, as each one wakes a flying serpent.
    var canShoot = me === 'boat' && !G.ended && mine && G.boat.flares > 0 && (G.phase === 'next' || (G.phase === 'boat' && !G.boat.ready));
    if (!canShoot) g3.flareAsk = false;
    if (g3.flareAsk) { msg = 'Show this circle to the keeper in the next ' + G3.FLARE.turns[+G.hard] + ' lights? It breaks no rocks, and draws a flying serpent.'; btns = '<button id="g3FlareNo">Cancel</button><button class="primary" id="g3FlareYes">Shoot the flare</button>'; }
    else if (canShoot) btns = '<button class="g3-flarebtn" id="g3Flare" aria-label="Shoot a flare (' + G.boat.flares + ' left)"><span>' + G3ART.flareGun + '</span><b class="notr">' + G.boat.flares + '</b></button>' + btns;
    if (g3.cover) { msg = ''; btns = ''; }
    el.querySelector('.g-msg').textContent = msg;
    var bt = el.querySelector('.g-btns'); bt.innerHTML = btns;
    var q = function (id) { return bt.querySelector(id); };
    if (q('#g3NextBtn')) q('#g3NextBtn').onclick = function () { this.disabled = true; g3Send({ a: 'next' }); };
    if (q('#g3LightDone')) q('#g3LightDone').onclick = function () { this.disabled = true; g3.sent.light = 1; g3Send({ a: 'done' }); };
    if (q('#g3Done')) q('#g3Done').onclick = function () { this.disabled = true; g3.sent.write = 1; g3Send({ a: 'done' }); };
    if (q('#g3Ready')) q('#g3Ready').onclick = function () { this.disabled = true; g3.sent.boat = 1; g3Send({ a: 'route', steps: g3.plan }); g3Send({ a: 'ready' }); };
    if (q('#g3Flare')) q('#g3Flare').onclick = function () { g3.flareAsk = true; pluck(587.33, 0, 0.03, 0.25); g3Hud(); };
    if (q('#g3FlareNo')) q('#g3FlareNo').onclick = function () { g3.flareAsk = false; g3Hud(); };
    if (q('#g3FlareYes')) q('#g3FlareYes').onclick = function () { this.disabled = true; g3.flareAsk = false; g3Send({ a: 'flare' }); };
    if (q('#g3Eye')) q('#g3Eye').onclick = g3WatchNext;
    if (q('#g3Undo')) q('#g3Undo').onclick = function () { g3SetPlan(g3.plan.slice(0, -1)); };
    if (!g3.picker) el.querySelector('.g3-picker').hidden = true;
  }
  // The fleet: every boat's captain, their sailors, and who is home or lost. Only with four captains.
  function g3FleetRow() {
    var row = g3El().querySelector('.g3-fleetrow'), G = g3.G;
    row.hidden = !g3Fleet();
    if (row.hidden) return;
    var html = G.boats.map(function (b, i) {
      var st = b.home ? 'home' : b.left || b.lost ? 'gone' : G.phase === 'boat' && b.ready ? 'set' : '';
      return '<span class="' + st + (g3.role === 'boat' && i === g3.at ? ' me' : '') + (i === g3.eyeShown ? ' eye' : '') + '" data-boat="' + i + '"><i style="background:' + G3_FLEET[i] + '"></i><b class="notr">' + g3Name(i).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</b><em class="notr">' + (b.home ? '⚓' : b.left || b.lost ? '×' : '♥'.repeat(b.lives)) + (st === 'set' ? ' ✓' : '') + '</em></span>';
    }).join('');
    if (row.dataset.now !== html) { row.dataset.now = html; row.innerHTML = html; }
    row.onclick = function (ev) { var s = ev.target.closest('[data-boat]'); if (s) g3Watch(+s.dataset.boat); };   // spectators: tap a captain to watch them
  }
  function g3SetPlan(p) { g3.plan = p; g3Send({ a: 'route', steps: p }); pluck(523.25, 0, 0.03, 0.2); g3Hud(); }
  // Messages and other things a moment later belong to this voyage only: a new one never hears them. The next light
  // hushes what is still waiting, so last turn's news never covers the sea.
  function g3Later(fn, ms) { var mine = g3; g3.later.push(setTimeout(function () { if (g3 === mine) fn(); }, ms)); }
  function g3Hush() { g3.later.forEach(clearTimeout); g3.later = []; g3.toasts = null; g3.toastEnd = 0; var t = g3El().querySelector('.g-toast'); t.classList.remove('on', 'bad'); t.textContent = ''; }
  // The little messages at the top wait for one another: each is shown for its whole time (g3NewsTick brings the next).
  function g3Toast(text, bad) {
    if (!g3) return;
    var now = performance.now(), q = g3.toasts = g3.toasts || [];
    if (g3Lit() || q.length || now < (g3.toastEnd || 0)) { if (!q.length || q[q.length - 1][0] !== text) q.push([text, bad]); return; }
    g3ToastShow(text, bad);
  }
  function g3ToastShow(text, bad) {
    var t = g3El().querySelector('.g-toast'), now = performance.now(); g3.toastAt = now; g3.toastEnd = now + G3_TOAST_MS;
    t.textContent = text; t.classList.toggle('bad', !!bad); t.classList.remove('on'); void t.offsetWidth; t.classList.add('on');
    window.UnwindI18n && window.UnwindI18n.flush && window.UnwindI18n.flush();
  }
  function g3Layout() {
    if (!g3) return;
    var cv = g3El().querySelector('canvas'), r = cv.getBoundingClientRect();
    g3dpr = Math.min(2, window.devicePixelRatio || 1); g3w = r.width; g3h = r.height;
    cv.width = Math.round(g3w * g3dpr); cv.height = Math.round(g3h * g3dpr);
    g3ctx = cv.getContext('2d');
  }
  window.addEventListener('resize', function () { if (g3) g3Layout(); });
  if (window.ResizeObserver) new ResizeObserver(function () { if (g3) g3Layout(); }).observe(g3El().querySelector('canvas'));

  /* ---------- The camera: fits the chart, or zooms in on part of it ---------- */
  // The Old Keeper's Chart: a painted parchment (scroll rolls, ship, serpent, roses, title ribbon, key card) for wide
  // screens, cleaned of its grid so the game draws the squares for any map size. KC is where the squares sit in it.
  var KC = { w: 1703, h: 924, gx: 460, gy: 84, gw: 793, gh: 774 }, g3ChartIm = null, g3PaperIm = null;
  function g3ChartPic() { if (!g3ChartIm) { g3ChartIm = new Image(); g3ChartIm.src = 'bg/keeper-chart-2.webp'; } return g3ChartIm; }
  // Painted pieces cut from the chart (scroll rolls, ribbon, roses, ship, serpent, anchor, key card) for the other layouts.
  var KP = {"rollL":[0,0,250,1848],"rollR":[254,0,262,1848],"card":[520,0,534,996],"rose2":[1058,0,488,464],"ship":[1550,0,510,420],"rose":[0,1852,388,376],"serpent":[392,1852,520,276],"rollB":[0,2232,1848,262],"rollT":[0,2498,1848,250],"ribbon":[0,2752,620,196],"anchor":[624,2752,508,180],"waves":[1136,2752,156,88]}, g3PiecesIm = null;
  function g3PiecesPic() { if (!g3PiecesIm) { g3PiecesIm = new Image(); g3PiecesIm.src = 'bg/keeper-pieces-2.webp'; } return g3PiecesIm; }
  function g3PiecesOk() { var im = g3PiecesPic(); return im.complete && im.naturalWidth > 0; }
  // Draws a piece into a box (w wide; h from its own shape when left out), centred on cx, cy.
  function g3Piece(c, name, cx, cy, w, h, rot) {
    var im = g3PiecesPic(), r = KP[name]; if (!im.complete || !im.naturalWidth || !r) return;
    if (h === undefined) h = w * r[3] / r[2];
    c.save(); c.translate(cx, cy); if (rot) c.rotate(rot); c.drawImage(im, r[0], r[1], r[2], r[3], -w / 2, -h / 2, w, h); c.restore();
  }
  // The key card, stretched without stretching its torn corners.
  function g3Card(c, x, y, w, h) {
    var im = g3PiecesPic(), r = KP.card; if (!im.complete || !im.naturalWidth) return;
    var k = 60, d = Math.min(k * h / 300, w / 3, h / 3), sx = [0, k, r[2] - k, r[2]], sy = [0, k, r[3] - k, r[3]], dx = [x, x + d, x + w - d, x + w], dy = [y, y + d, y + h - d, y + h];
    for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) c.drawImage(im, r[0] + sx[i], r[1] + sy[j], sx[i + 1] - sx[i], sy[j + 1] - sy[j], dx[i], dy[j], dx[i + 1] - dx[i] + 0.5, dy[j + 1] - dy[j] + 0.5);
  }
  function g3PaperPic() { if (!g3PaperIm) { g3PaperIm = new Image(); g3PaperIm.src = 'bg/keeper-paper.webp'; } return g3PaperIm; }
  // Wide screens show the whole painted chart, for the keeper (and on one device); the camera then fits the picture.
  function g3PicMode() { return !!g3 && (g3.local || g3.role === 'keeper') && g3h > 0 && g3w / g3h >= 1.62; }
  // Where the squares sit when not zoomed. On a tall screen the chart leaves room above for the title ribbon and below
  // for a key big enough to read (the squares get a little smaller for it).
  function g3Fit(n) {
    var base = Math.min(g3w / (n + 1.1), g3h / (n + 1.1)), ox = (g3w - n * base) / 2 + base * 0.3, oy = (g3h - n * base) / 2 + base * 0.3;
    if (g3h > g3w * 1.15) {
      var bw = g3w / (n + 1.1), topArt = 68, botArt = 104, bh = (g3h - topArt - botArt) / (n + 0.95);
      if (bh >= bw * 0.78) {
        base = Math.min(bw, bh); ox = (g3w - n * base) / 2 + base * 0.3;
        oy = topArt + base * 0.75 + Math.max(0, g3h - (n + 0.95) * base - topArt - botArt) / 2;
      }
    }
    return { base: base, ox: ox, oy: oy };
  }
  function g3Cam() {
    var n = g3.G.n, pic = g3PicMode(), base = pic ? Math.min(g3h / (n * KC.h / KC.gh * 0.965), g3w / (n * KC.w / KC.gw)) : g3Fit(n).base, cs = base * g3.zoom, ox, oy;
    if (g3.zoom <= 1.001) {
      g3.zoom = 1; cs = base;
      if (pic) { ox = g3w / 2 - n * cs * (KC.w / 2 - KC.gx) / KC.gw; oy = g3h / 2 - n * cs * (KC.h / 2 - KC.gy) / KC.gh; }
      else { var ft = g3Fit(n); ox = ft.ox; oy = ft.oy; }
      g3.vx = (g3w / 2 - ox) / cs; g3.vy = (g3h / 2 - oy) / cs;
    }
    else {
      ox = g3w / 2 - g3.vx * cs; oy = g3h / 2 - g3.vy * cs;
      var fit = function (o, view) { var size = n * cs; if (size + cs * 1.1 <= view) return (view - size) / 2 + cs * 0.3; return Math.min(cs * 0.8, Math.max(view - size - cs * 0.15, o)); };
      // The painted chart pans over the whole picture, not only the squares, so the margins can be reached sideways too.
      var fitPic = function (o, view, a, b) { var size = (b - a) * cs; if (size <= view) return (view - (a + b) * cs) / 2; return Math.min(-a * cs, Math.max(view - b * cs, o)); };
      if (pic) { ox = fitPic(ox, g3w, -n * KC.gx / KC.gw, n * (KC.w - KC.gx) / KC.gw); oy = fitPic(oy, g3h, -n * KC.gy / KC.gh, n * (KC.h - KC.gy) / KC.gh); }
      else { ox = fit(ox, g3w); oy = fit(oy, g3h); }
      g3.vx = (g3w / 2 - ox) / cs; g3.vy = (g3h / 2 - oy) / cs;
    }
    return { cs: cs, ox: ox, oy: oy, base: base };
  }
  function g3Zoom(f, px, py) {
    var cam = g3Cam(), tx = (px - cam.ox) / cam.cs, ty = (py - cam.oy) / cam.cs;
    var z = Math.max(1, Math.min(4, g3.zoom * f)), cs = cam.base * z;
    g3.zoom = z; g3.vx = tx - (px - g3w / 2) / cs; g3.vy = ty - (py - g3h / 2) / cs;
    if (g3.picker) g3PlacePicker();
  }

  /* ---------- Drawing ---------- */
  function g3Loop() {
    g3.loop = true;
    var tick = function (now) { if (!g3) { return; } g3Clock(now); g3NewsTick(now); g3Draw(now); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }
  function g3Draw(now) {
    var c = g3ctx, G = g3.G, el = g3El();
    c.setTransform(g3dpr, 0, 0, g3dpr, 0, 0);
    var left = G3.PHASE_MS[G.phase] && g3.until ? Math.max(0, g3.until - now) : 0;
    var timed = G3.PHASE_MS[G.phase] && (g3.until || g3.paused), secs = timed ? (g3.paused ? '❚❚' : Math.ceil(left / 1000) + 's') : '', ph = el.querySelector('.g3-phase');
    if (ph.dataset.secs !== secs) { ph.dataset.secs = secs; ph.querySelector('span').textContent = secs; ph.classList.toggle('timed', !!secs); ph.classList.toggle('low', !!secs && !g3.paused && left < 5000); }
    ph.querySelector('.g3-bar i').style.transform = 'scaleX(' + (timed ? (g3.paused ? 1 : left / G3.phaseMs(G, G.phase)) : 0) + ')';
    var cam = g3Cam(), view;
    if (G.ended && !(g3.endAt > now)) view = 'sea';
    else if (g3.role === 'boat') view = 'radar';
    else view = G.phase === 'light' && !g3.cover ? 'light' : 'paper';
    // The step's own words stay until the story of the last turn is over.
    if (G.ended && g3.endAt && now > g3.endAt && !g3.endTold) { g3.endTold = true; g3Hud(); }
    var around = view === 'radar' ? G3_RADAR.bg : view === 'paper' ? (g3PicMode() && g3ChartPic().naturalWidth ? '#160e08' : G3_PAPER.table) : '#060a1c';
    if (!el.querySelector('.g-cover').hidden) around = 'linear-gradient(180deg,#0b1233 0 50%,#081128 50% 100%)';   // the pass-the-phone screens: their sky above, their sea below
    if (el.dataset.bg !== around) { el.dataset.bg = around; el.style.background = around; }
    if (view !== 'paper') g3.toyBox = {};
    if (view === 'radar') {
      // A spectator's radar is drawn as the watched captain's own, plan and all, then everything is put back.
      var eye = G.ended ? (g3Spectator(now) && g3.watch !== undefined ? g3.watch : -1) : g3Watched(now);
      if (!G.ended && eye !== g3.eyeShown) g3Hud();
      if (eye >= 0) {
        var own = g3.at, ownPlan = g3.plan, ownAnim = g3.anim;
        G3.look(G, eye); g3.at = eye; g3.plan = G.boat.plan || ''; g3.anim = g3.anims[eye]; g3.eyeOn = true;
        try { g3DrawRadar(c, cam, now); } finally { G3.look(G, own); g3.at = own; g3.plan = ownPlan; g3.anim = ownAnim; g3.eyeOn = false; }
      } else g3DrawRadar(c, cam, now);
    }
    else if (view === 'paper') g3DrawPaper(c, cam, now);
    else g3DrawSea(c, cam, now, view === 'light');
    if (view === 'paper' && g3.balloon) g3Sass.apply(null, [c].concat(g3.balloon));
    g3Strikes(c, cam, now, view === 'paper' || view === 'radar' ? view : 'sea');
    // Pings, on every view.
    var X = function (x) { return cam.ox + x * cam.cs; }, Y = function (y) { return cam.oy + y * cam.cs; }, cs = cam.cs;
    g3.pings = g3.pings.filter(function (p) { return now - p.t0 < 2600; });
    g3.pings.forEach(function (p) {
      var u = Math.max(0, now - p.t0) / 2600, px2 = X(p.x) + cs / 2, py2 = Y(p.y) + cs / 2, col = view === 'paper' ? '163,41,28' : p.role === 'keeper' ? '255,214,120' : g3Fleet() ? [parseInt(G3_FLEET[p.at].slice(1, 3), 16), parseInt(G3_FLEET[p.at].slice(3, 5), 16), parseInt(G3_FLEET[p.at].slice(5), 16)].join() : '125,255,154';
      for (var q = 0; q < 2; q++) { var v = (u * 2 + q * 0.5) % 1; c.strokeStyle = 'rgba(' + col + ',' + (1 - v) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(px2, py2, cs * (0.3 + v * 0.9), 0, 7); c.stroke(); }
    });
    if (g3.picker) { c.strokeStyle = view === 'paper' ? '#a3291c' : '#ffe9a8'; c.lineWidth = 2.5; c.strokeRect(X(g3.picker[0]) + 1, Y(g3.picker[1]) + 1, cs - 2, cs - 2); }
  }
  // Coordinates along the top and the left. When zoomed in they stay pinned to the edges of the screen.
  function g3Labels(c, cam, ink, band, serif) {
    var G = g3.G, cs = cam.cs, X = function (x) { return cam.ox + x * cs; }, Y = function (y) { return cam.oy + y * cs; };
    var ty = Math.max(Y(0) - cs * 0.38, Math.min(cs * 0.36, 14)), lx = Math.max(X(0) - cs * 0.42, Math.min(cs * 0.42, 14));
    var fs = Math.max(9, Math.min(18, Math.round(cs * 0.36)));
    if (ty > Y(0) - cs * 0.38 + 0.5) { c.fillStyle = band; c.fillRect(0, 0, g3w, ty + fs * 0.75); }
    if (lx > X(0) - cs * 0.42 + 0.5) { c.fillStyle = band; c.fillRect(0, 0, lx + fs * 1.1, g3h); }
    c.fillStyle = ink; c.font = serif ? 'italic 600 ' + fs + 'px Georgia, \'Times New Roman\', serif' : '600 ' + fs + 'px Fredoka, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (var i = 0; i < G.n; i++) {
      if (X(i) + cs > 0 && X(i) < g3w) c.fillText(String.fromCharCode(65 + i), X(i) + cs / 2, ty);
      if (Y(i) + cs > 0 && Y(i) < g3h) c.fillText(String(i + 1), lx, Y(i) + cs / 2);
    }
  }
  function g3Lighthouse(c, cam, glowA) {
    var G = g3.G, cs = cam.cs, lx = cam.ox + (G.c + 0.5) * cs, ly = cam.oy + G.c * cs, img = lighthouseImage(), lk = cs * 1.15 / 85;
    if (img.complete && img.naturalWidth) c.drawImage(img, lx - 20 * lk, ly + cs * 0.85 - 110 * lk, 40 * lk, 126 * lk);
    if (glowA) {
      var gy = ly + cs * 0.5 - cs * 0.62, glow = c.createRadialGradient(lx, gy, 0, lx, gy, cs * 0.6);
      glow.addColorStop(0, 'rgba(255,233,168,' + glowA + ')'); glow.addColorStop(1, 'rgba(255,233,168,0)');
      c.fillStyle = glow; c.beginPath(); c.arc(lx, gy, cs * 0.6, 0, 7); c.fill();
    }
  }
  // The real sea: in the keeper's beam, or all of it once the game is over.
  function g3DrawSea(c, cam, now, lighting) {
    var G = g3.G, cs = cam.cs, X = function (x) { return cam.ox + x * cs; }, Y = function (y) { return cam.oy + y * cs; };
    c.fillStyle = '#060a1c'; c.fillRect(0, 0, g3w, g3h);
    var lit = {};
    var glint = {}, beam = {};
    if (lighting) {
      G3.litCells(G, g3.angle).forEach(function (k) { lit[k] = beam[k] = 1; });
      G3.litCells(G, g3.angle, true).forEach(function (k) { glint[k] = 1; });   // floating treasure shows past tall rocks
      if (G.flares.length) for (var kf = 0; kf < G.n * G.n; kf++) if (G3.flareLit(G, kf % G.n, Math.floor(kf / G.n))) lit[kf] = 1;
    } else for (var k0 = 0; k0 < G.n * G.n; k0++) lit[k0] = 1;
    for (var y = 0; y < G.n; y++) for (var x = 0; x < G.n; x++) {
      var k = y * G.n + x;
      c.fillStyle = lighting ? (beam[k] ? '#2b3c74' : lit[k] ? '#33457c' : ((x + y) % 2 ? '#0e1735' : '#101a3b')) : '#1f2d5e';
      c.fillRect(X(x), Y(y), cs + 0.5, cs + 0.5);
    }
    c.strokeStyle = 'rgba(160,180,255,.1)'; c.lineWidth = 1;
    for (var gl = 1; gl < G.n; gl++) { c.beginPath(); c.moveTo(X(gl), Y(0)); c.lineTo(X(gl), Y(G.n)); c.moveTo(X(0), Y(gl)); c.lineTo(X(G.n), Y(gl)); c.stroke(); }
    c.strokeStyle = 'rgba(255,214,140,.35)'; c.lineWidth = 2; c.strokeRect(X(0), Y(0), G.n * cs, G.n * cs);
    if (lighting) {
      // The glow falls only on squares the keeper can really see. Behind a tall rock it stays dark:
      // a rock hidden there must never look like open water.
      c.save(); c.beginPath(); c.rect(X(G.c), Y(G.c), cs, cs);
      Object.keys(lit).forEach(function (kl) { c.rect(X(+kl % G.n), Y(Math.floor(+kl / G.n)), cs + 0.5, cs + 0.5); });
      c.clip(); g3Beam(c, X(G.c) + cs / 2, Y(G.c) + cs / 2, g3.angle, cs * G.n * 1.5); c.restore();
      c.save();
      Object.keys(glint).forEach(function (kg) {
        if (lit[kg]) return;
        var hx = X(+kg % G.n), hy = Y(Math.floor(+kg / G.n));
        c.fillStyle = 'rgba(3,5,16,.5)'; c.fillRect(hx, hy, cs + 0.5, cs + 0.5);
      });
      c.restore();
    }
    g3Flares(c, cam, now, 'sea');
    for (var yy = 0; yy < G.n; yy++) for (var xx = 0; xx < G.n; xx++) {
      var kk = yy * G.n + xx, t = G.grid[kk];
      if (!lit[kk]) continue;
      if (t === G3.ROCK || t === G3.TALL) g3Rock(c, xx, yy, X(xx), Y(yy), cs, t === G3.TALL);
      else if (t === G3.WHIRL) guideTerrain(c, g3.paint, xx, yy, X(xx), Y(yy), cs, now, 1);
      var w = G3.windAt(G, xx, yy);
      if (w) g3Wind(c, X(xx) + cs / 2, Y(yy) + cs / 2, cs, w.dir, now, 1);
    }
    G.treasure.forEach(function (t) { var kt = t.y * G.n + t.x; if (t.got || !(lit[kt] || glint[kt])) return; g3Chest(c, X(t.x) + cs / 2, Y(t.y) + cs / 2, cs, now); });
    // The flares nobody picked up, once the fog has lifted.
    if (!lighting && G.ended) G.pickups.forEach(function (p) { if (!p.got) g3Put(c, g3Pic('', 'flare'), X(p.x) + cs / 2, Y(p.y) + cs / 2, cs * 0.95, 0, 0.8); });
    g3Traps(c, cam, now, 'sea');
    G.serpents.forEach(function (s) {
      if (!lit[s.y * G.n + s.x]) return; if (s.stun) guideBubbles(c, X(s.x) + cs / 2, Y(s.y) + cs / 2, cs, now, s.id); else g3SeeThrough(c, cam, s.x, s.y, lit, glint, now, function (o) { g3SeaSerpent(o, X(s.x) + cs / 2, Y(s.y) + cs / 2, cs, now, s.id); }); });
    g3Lighthouse(c, cam, lighting ? 0.9 : 0.45);
    var flyers = function () { G.flares.forEach(function (f) { if (f.gone) return; g3SeeThrough(c, cam, f.fx, f.fy, lit, glint, now, function (o) { g3Flyer(o, f, X(f.fx) + cs / 2, Y(f.fy) + cs / 2, cs, now); }); }); };
    (g3Fleet() ? G.boats : [null]).forEach(function (b, i) {
      if (b && (b.left || !g3Afloat(i, now) && b.lost)) return;
      var bp = b ? g3BoatPos(now, i) : g3BoatPos(now); if (!lit[Math.round(bp.y) * G.n + Math.round(bp.x)]) return;
      if (b && b.home) bp = { x: bp.x + (i - 1.5) * 0.5, y: bp.y };
      if (b) { c.fillStyle = G3_FLEET[i]; c.globalAlpha = 0.35; c.beginPath(); c.arc(X(bp.x) + cs / 2, Y(bp.y) + cs / 2, cs * 0.46, 0, 7); c.fill(); c.globalAlpha = 1; }
      g3Boat(c, X(bp.x) + cs / 2, Y(bp.y) + cs / 2, cs, now);
      if (b) { c.font = '700 ' + Math.max(9, Math.round(cs * 0.3)) + 'px Fredoka, system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 3; c.strokeStyle = 'rgba(6,10,28,.85)'; var nm = g3Name(i).slice(0, 8), ny = Y(bp.y) + cs * 1.02; c.strokeText(nm, X(bp.x) + cs / 2, ny); c.fillStyle = G3_FLEET[i]; c.fillText(nm, X(bp.x) + cs / 2, ny); }
    });
    flyers();
    g3Labels(c, cam, 'rgba(238,240,255,.7)', '#060a1c');
  }
  // A serpent goes see-through where, and only where, something lies behind it: a rock, a whirlpool, a gust, a treasure.
  // It is drawn on a layer of its own, the shapes behind it are partly rubbed out of that, and the rest goes on the sea.
  // Only what the keeper can see is rubbed out, so nothing hidden is given away.
  var g3Layers = null;
  function g3SeeThrough(c, cam, x, y, lit, glint, now, draw) {
    var G = g3.G, cs = cam.cs, n = G.n, x0 = cam.ox + (x - 1.5) * cs, y0 = cam.oy + (y - 1.5) * cs, size = Math.ceil(cs * 4 * g3dpr), any = false;
    if (!g3Layers) g3Layers = [document.createElement('canvas'), document.createElement('canvas')];
    var two = g3Layers.map(function (v) { if (v.width !== size) v.width = v.height = size; var o = v.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; o.clearRect(0, 0, size, size); o.setTransform(g3dpr, 0, 0, g3dpr, -x0 * g3dpr, -y0 * g3dpr); return o; });
    for (var yy = Math.max(0, y - 1); yy <= Math.min(n - 1, y + 1); yy++) for (var xx = Math.max(0, x - 1); xx <= Math.min(n - 1, x + 1); xx++) {
      var k = yy * n + xx, t = G.grid[k], px = cam.ox + xx * cs, py = cam.oy + yy * cs, w = lit[k] && G3.windAt(G, xx, yy);
      if (lit[k] && (t === G3.ROCK || t === G3.TALL)) { any = true; g3Rock(two[1], xx, yy, px, py, cs, t === G3.TALL); }
      else if (lit[k] && t === G3.WHIRL) { any = true; guideTerrain(two[1], g3.paint, xx, yy, px, py, cs, now, 1); }
      if (w) { any = true; g3Wind(two[1], px + cs / 2, py + cs / 2, cs, w.dir, now, 1); }
      if ((lit[k] || glint[k]) && G.treasure.some(function (q) { return !q.got && q.x === xx && q.y === yy; })) { any = true; g3Chest(two[1], px + cs / 2, py + cs / 2, cs, now); }
    }
    if (!any) { draw(c); return; }
    draw(two[0]);
    two[0].setTransform(1, 0, 0, 1, 0, 0); two[0].globalCompositeOperation = 'destination-out'; two[0].globalAlpha = 0.52;
    two[0].drawImage(g3Layers[1], 0, 0);
    c.drawImage(g3Layers[0], x0, y0, size / g3dpr, size / g3dpr);
  }
  // A sea serpent, like the one in the chart's margin come to life: humps and a tall neck, bobbing in the waves.
  function g3SeaSerpent(c, cx, cy, cs, now, id) {
    var bob = reducedMotion() ? 0 : Math.sin(now / 520 + id * 1.7) * cs * 0.035;
    g3Put(c, g3Pic('sea', 'serpent'), cx, cy - cs * 0.06 + bob, cs * 1.2);
  }
  // The real sea's rocks: one of several pictures per square, always the same one for the same square.
  var G3_LOW = ['boulders', 'mossy', 'gull', 'barnacle', 'seaweed'], G3_TALL = ['stack', 'arch', 'nest', 'twin'];
  function g3Rock(c, x, y, px, py, cs, tall) {
    var h = ((x * 73856093) ^ (y * 19349663) ^ (g3.seed | 0)) >>> 0, list = tall ? G3_TALL : G3_LOW;
    g3Put(c, g3Pic('sea', list[h % list.length]), px + cs / 2, py + cs * 0.42, cs * 1.3);
  }
  // The boat: a little sailboat, the captain at the stern and a lantern on its post.
  function g3Boat(c, cx, cy, cs, now) {
    var im = g3Pic('', 'boat'); if (!im.complete || !im.naturalWidth) return;
    var w = cs * 1.3, h = w * 84 / 128, bob = reducedMotion() ? 0 : Math.sin(now / 650) * cs * 0.025;
    c.drawImage(im, cx - w / 2, cy + cs * 0.3 - h * 76 / 84 + bob, w, h);
  }
  // The keeper's chart, like the old map: torn, worn parchment filling the screen, the squares in a checkered border,
  // rhumb lines from the compass roses, a title ribbon, a key to the symbols, and ships and monsters in the margins.
  // The margin art is laid out in squares around the chart, from the room there is when the chart is not zoomed,
  // so it zooms and pans with the squares.
  function g3Sheet() {
    var n = g3.G.n, ft = g3Fit(n), base = ft.base, ox = ft.ox, oy = ft.oy;
    var L = ox / base, T = oy / base, R = g3w / base - L - n, B = g3h / base - T - n, key = [n, L.toFixed(2), T.toFixed(2), R.toFixed(2), B.toFixed(2)].join();
    if (g3.sheet && g3.sheet.key === key) return g3.sheet;
    // The sheet reaches the screen's edges, and always past the squares, their letters and the border (it may run off screen there).
    // On a wide screen the paper keeps modest margins beside the squares and ends in a rolled-up scroll on each side,
    // the paper running on into the roll; the table shows beyond.
    var wide = L + R > 6, RW = 1.3, rollL = wide && L - 0.14 - RW * 0.6 >= 2.6, rollR = wide && R - 0.14 - RW * 0.6 >= 2.6;
    var Lm = wide ? Math.min(L - 0.14 - (rollL ? RW * 0.6 : 0), 5) : L - 0.14, Rm = wide ? Math.min(R - 0.14 - (rollR ? RW * 0.6 : 0), 5) : R - 0.14;
    var x0 = Math.min(-Lm, -0.8), y0 = Math.min(-T + 0.14, -0.8), x1 = Math.max(n + Rm, n + 0.36), y1 = Math.max(n + B - 0.14, n + 0.36), rnd = guideRand((g3.seed % 99991) + 7), pts = [];
    var ph = [rnd() * 6, rnd() * 6, rnd() * 6];
    var side = function (ax, ay, bx, by, nx, ny, flat) {
      var len = Math.hypot(bx - ax, by - ay), k = Math.max(10, Math.round(len * 7)), tear = 0, depth = 0;
      for (var i = 0; i < k; i++) {
        var t = i / k, x = ax + (bx - ax) * t, y = ay + (by - ay) * t, u = (x + y) * 7;
        if (flat) { pts.push([x, y]); continue; }
        var d = 0.07 + 0.045 * Math.sin(u / 5.3 + ph[0]) + 0.03 * Math.sin(u / 1.9 + ph[1]) + rnd() * 0.035;
        if (tear > 0) { d += depth * (tear % 2 ? 1 : 0.65); tear--; } else if (rnd() < 0.035) { tear = 3; depth = 0.12 + rnd() * 0.18; }
        [[x1, y1, 0.9], [x0, y0, 0.55]].forEach(function (cn) { var dd = Math.hypot(x - cn[0], y - cn[1]); if (dd < cn[2]) d += (cn[2] - dd) * 0.85; });
        pts.push([x + nx * d, y + ny * d]);
      }
    };
    // On a tall screen the scroll is rolled up at the top and the bottom instead (when there is room for it).
    var rollT = !wide && T >= 1.9, rollB = !wide && B * base >= 150 + base * 0.9;
    side(x0, y0, x1, y0, 0, 1, rollT); side(x1, y0, x1, y1, -1, 0, rollR); side(x1, y1, x0, y1, 0, -1, rollB); side(x0, y1, x0, y0, 1, 0, rollL);
    var rolls = [rollL ? { x: x0, w: RW } : null, rollR ? { x: x1, w: RW } : null], hrolls = [rollT ? { y: y0 + 0.1, h: 0.95 } : null, rollB ? { y: y1 - 0.1, h: 0.95 } : null];
    // Where the margin art goes: beside the chart on a wide screen, above and below it on a tall one.
    var d = { ship: null, serpent: null, anchor: null, ribbon: null, rose: null, small: null, key: null, mare: null, waves: [] };
    if (wide) {
      // (a roll covers the outer 0.65 squares of each margin)
      var lw = Lm - 0.95 - (rollL ? 0.65 : 0), lx = -Lm / 2 - 0.3 + (rollL ? 0.32 : 0), rw = Rm - 0.5 - (rollR ? 0.65 : 0), rx = n + Rm / 2 + 0.05 - (rollR ? 0.32 : 0);
      d.ribbon = { x: lx, y: 0.55, w: lw + 0.3, tall: true };
      d.small = { x: lx, y: 1.75, r: Math.min(0.62, lw * 0.16) };
      d.ship = { x: lx + 0.2, y: n * 0.45, w: Math.min(lw, 3.5) };
      d.anchor = { x: lx - lw * 0.33, y: n * 0.72, w: Math.min(1.05, lw * 0.26) };
      d.mare = { x: lx + lw * 0.14, y: n * 0.72, s: Math.min(0.42, lw * 0.105) };
      d.serpent = { x: lx, y: n - 0.95, w: Math.min(lw, 3.3) };
      d.key = { x: rx, y: 0.15, cols: 1, compact: true };
      d.rose = { x: rx, y: n - Math.min(1.35, rw * 0.33), r: Math.min(1.15, rw * 0.28) };
      d.waves = [[lx + lw * 0.3, n * 0.26], [lx - lw * 0.3, n * 0.86], [rx - rw * 0.3, n * 0.6], [rx + rw * 0.32, n * 0.52]];
    } else {
      var top = y0 + 0.62, room = -0.72 - top, ry = top + room / 2;
      if (T >= 1.9 && room >= 0.75) {
        // between the top roll and the letters: a compass rose, the title ribbon, and the ship from the old chart
        d.ribbon = { x: n / 2, y: ry, w: Math.min(n * 0.58, 8, room * 0.92 * 620 / 196), painted: true };
        var side2 = (n / 2 - d.ribbon.w / 2) / 2;
        d.small = { x: Math.max(0.2, side2 - 0.15), y: ry, r: Math.min(0.85, room * 0.5, side2 * 0.9) };
        var shH = room * 0.95, shW = Math.min(shH * 510 / 420, side2 * 1.9);
        d.topShip = { x: n - Math.max(0.35, side2 - 0.1), y: ry, w: shW };
      }
      if (B >= 1.5) { var kb = rollB ? y1 - 0.55 : n + B - 0.2; d.key = { x: 0, y: n + 0.36, w: n, cols: 3, h: Math.min(kb - n - 0.42, 150 / base), painted: true }; }
      if (B * base >= 300 && d.key) d.key.h = Math.min(d.key.h, 120 / base);
      if (B * base >= 300) { d.serpent = { x: n * 0.3, y: n + 3.4, w: Math.min(4, n * 0.36) }; d.anchor = { x: n * 0.78, y: n + 3.3, w: 1.1 }; d.waves = [[n * 0.55, n + 3.3], [n * 0.08, n + 3.5]]; }
    }
    var hl = [[x1 - 0.7, y0 + 0.5, 0.12], [x0 + 0.6, y1 - 0.45, 0.09]];
    g3.sheet = { key: key, pts: pts, x0: x0, y0: y0, x1: x1, y1: y1, deco: d, holes: rollT || rollB ? [] : hl, rolls: rolls, hrolls: hrolls };
    return g3.sheet;
  }
  function g3DrawPaper(c, cam, now) {
    g3.toyBox = {}; g3.balloon = null;
    var G = g3.G, cs = cam.cs, X = function (x) { return cam.ox + x * cs; }, Y = function (y) { return cam.oy + y * cs; }, n = G.n, P = G3_PAPER;
    var tr = window.UnwindI18n ? window.UnwindI18n.t : function (t) { return t; };
    if (g3PicMode()) { var cim = g3ChartPic(); if (cim.complete && cim.naturalWidth) { g3DrawChartPic(c, cam, now, cim, tr); return; } }
    var sh = g3Sheet(), d = sh.deco;
    c.fillStyle = P.table; c.fillRect(0, 0, g3w, g3h);
    var sheet = function () { c.beginPath(); sh.pts.forEach(function (p, i) { c[i ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1])); }); c.closePath(); };
    c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = cs * 0.25; c.shadowOffsetY = cs * 0.12; sheet(); c.fillStyle = P.bg; c.fill(); c.restore();
    var W = (sh.x1 - sh.x0) * cs, H = (sh.y1 - sh.y0) * cs, SX = X(sh.x0), SY = Y(sh.y0);
    c.save(); sheet(); c.clip();
    // The same worn parchment as the painted chart, when its texture has loaded; else a drawn one.
    var ppic = g3PaperPic(), tex = ppic.complete && ppic.naturalWidth;
    if (tex) {
      if (!g3.paperPat || g3.paperPatCtx !== c) { g3.paperPat = c.createPattern(ppic, 'repeat'); g3.paperPatCtx = c; }
      var pk = cs * 18 / ppic.naturalWidth; if (g3.paperPat.setTransform) g3.paperPat.setTransform(new DOMMatrix([pk, 0, 0, pk, X(0), Y(0)]));
      c.fillStyle = g3.paperPat; c.fillRect(SX - cs, SY - cs, W + cs * 2, H + cs * 2);
    } else {
    var pg = c.createLinearGradient(SX, SY, SX + W, SY + H); pg.addColorStop(0, '#e2b877'); pg.addColorStop(0.5, '#d9ab68'); pg.addColorStop(1, '#cc9a58');
    c.fillStyle = pg; c.fillRect(SX - cs, SY - cs, W + cs * 2, H + cs * 2);
    }
    var rs = guideRand(g3.seed % 100000);
    for (var st = 0; st < (tex ? 0 : 6); st++) { var sx = SX + rs() * W, sy = SY + rs() * H, sr = cs * (1 + rs() * 2.2), sg = c.createRadialGradient(sx, sy, 0, sx, sy, sr); sg.addColorStop(0, 'rgba(138,90,34,.16)'); sg.addColorStop(0.82, 'rgba(138,90,34,.09)'); sg.addColorStop(0.94, 'rgba(107,67,22,.2)'); sg.addColorStop(1, 'rgba(107,67,22,0)'); c.fillStyle = sg; c.fillRect(sx - sr, sy - sr, sr * 2, sr * 2); }
    // Fold creases.
    var fold = function (x, y, w, h, vert) { var g = vert ? c.createLinearGradient(x, 0, x + w, 0) : c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(74,44,12,0)'); g.addColorStop(0.47, 'rgba(74,44,12,.15)'); g.addColorStop(0.53, 'rgba(255,242,204,.17)'); g.addColorStop(1, 'rgba(255,242,204,0)'); c.fillStyle = g; c.fillRect(x, y, w, h); };
    if (!tex) { fold(SX + W / 2 - cs * 0.4, SY, cs * 0.8, H, true); fold(SX, SY + H / 2 - cs * 0.35, W, cs * 0.7, false); }
    // Rhumb lines fanning out from the roses.
    var rose = d.rose || (d.topShip ? null : { x: 1.25, y: n - 1.25, r: 1.15, faint: true });
    var fan = function (x, y, k, a) { c.strokeStyle = 'rgba(61,35,20,' + a + ')'; c.lineWidth = 0.8; c.beginPath(); for (var rl = 0; rl < k; rl++) { var ra = rl * Math.PI * 2 / k; c.moveTo(X(x), Y(y)); c.lineTo(X(x) + Math.cos(ra) * cs * 60, Y(y) + Math.sin(ra) * cs * 60); } c.stroke(); };
    if (rose) fan(rose.x, rose.y, 32, tex ? 0.13 : 0.24); if (d.small) fan(d.small.x, d.small.y, 16, tex ? 0.1 : 0.17);
    // Wave strokes, the ships and monsters.
    var painted = g3PiecesOk();
    var put = function (key, x, y, w, ratio) {
      if (painted && (key === 'ship' || key === 'serpent')) { g3ToyPiece(c, key, X(x), Y(y), w * cs * 1.08, now); return; }
      if (painted && KP[key]) { g3Piece(c, key, X(x), Y(y), w * cs * (key === 'ship' ? 1.08 : key === 'serpent' ? 1.08 : key === 'waves' ? 0.9 : 1)); return; }
      var im = g3Pic('map', key); if (im.complete && im.naturalWidth) c.drawImage(im, X(x) - w * cs / 2, Y(y) - w * cs * ratio / 2, w * cs, w * cs * ratio);
    };
    d.waves.forEach(function (wv) { put('waves', wv[0], wv[1], 0.75, 66 / 84); });
    if (d.ship) put('ship', d.ship.x, d.ship.y, d.ship.w, 280 / 320);
    if (d.serpent) put('serpent', d.serpent.x, d.serpent.y, d.serpent.w, 120 / 288);
    // (the painted anchor carries its own 'Mare Ignotum')
    if (d.anchor) { if (painted) g3Piece(c, 'anchor', X(d.mare ? (d.anchor.x + d.mare.x) / 2 + 0.25 : d.anchor.x), Y(d.anchor.y), cs * (d.mare ? Math.abs(d.mare.x - d.anchor.x) * 2.6 + 1.2 : 2.6)); else put('anchor', d.anchor.x, d.anchor.y, d.anchor.w, 124 / 120); }
    if (d.mare && !painted) { c.save(); c.translate(X(d.mare.x), Y(d.mare.y)); c.rotate(-0.1); c.fillStyle = P.ink; c.font = 'italic ' + Math.round(cs * (d.mare.s || 0.5)) + 'px Georgia, \'Times New Roman\', serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Mare Ignotum', 0, 0); c.restore(); }
    // The squares sit on slightly lighter paper.
    c.fillStyle = tex ? 'rgba(236,204,150,.3)' : 'rgba(220,176,114,.86)'; c.fillRect(X(0) - cs * 0.16, Y(0) - cs * 0.16, n * cs + cs * 0.32, n * cs + cs * 0.32);
    // Holes, a darker worn rim and age at the edges.
    sh.holes.forEach(function (h) { c.fillStyle = 'rgba(90,52,16,.45)'; c.beginPath(); c.arc(X(h[0]), Y(h[1]), h[2] * cs * 1.7, 0, 7); c.fill(); c.fillStyle = P.table; c.beginPath(); c.arc(X(h[0]), Y(h[1]), h[2] * cs, 0, 7); c.fill(); });
    // The paper curls up into each roll: a soft shadow on it, just inside the roll.
    sh.rolls.forEach(function (r, fi) { if (!r) return; var xe = X(r.x) + (fi ? -1 : 1) * r.w * cs * 0.5, dir = fi ? -1 : 1, fg = c.createLinearGradient(xe, 0, xe + dir * cs * 0.8, 0); fg.addColorStop(0, 'rgba(60,34,8,.45)'); fg.addColorStop(1, 'rgba(60,34,8,0)'); c.fillStyle = fg; c.fillRect(Math.min(xe, xe + dir * cs * 0.8), 0, cs * 0.8, g3h); });
    c.strokeStyle = 'rgba(74,40,8,.28)'; c.lineWidth = cs * 0.7; sheet(); c.stroke();
    c.strokeStyle = 'rgba(58,30,6,.35)'; c.lineWidth = cs * 0.22; sheet(); c.stroke();
    c.restore();
    c.strokeStyle = '#1d0f06'; c.lineWidth = 2.2; sheet(); c.stroke();
    c.save(); c.translate(-1, -1); c.strokeStyle = 'rgba(122,74,26,.7)'; c.lineWidth = 1; sheet(); c.stroke(); c.restore();
    // The rolled-up ends of the scroll, over the paper's side edges, a little taller than the sheet.
    if (painted) {
      sh.rolls.forEach(function (r, fi) { if (r) g3Piece(c, fi ? 'rollR' : 'rollL', X(r.x), (Y(sh.y0) + Y(sh.y1)) / 2, r.w * cs * 1.35, (sh.y1 - sh.y0 + 0.6) * cs); });
      (sh.hrolls || []).forEach(function (r, fi) { if (r) g3Piece(c, fi ? 'rollB' : 'rollT', (X(sh.x0) + X(sh.x1)) / 2, Y(r.y), (sh.x1 - sh.x0 + 0.5) * cs, r.h * cs); });
    }
    else (sh.hrolls || []).forEach(function (r) { if (!r) return; var g = c.createLinearGradient(0, Y(r.y) - r.h * cs / 2, 0, Y(r.y) + r.h * cs / 2); g.addColorStop(0, '#4a2c0e'); g.addColorStop(0.4, '#e2b877'); g.addColorStop(1, '#4a2c0e'); c.fillStyle = g; c.fillRect(X(sh.x0) - cs * 0.2, Y(r.y) - r.h * cs / 2, (sh.x1 - sh.x0 + 0.4) * cs, r.h * cs); });
    sh.rolls.forEach(function (r) {
      if (!r || painted) return;
      var xr = X(r.x), w = r.w * cs, xl = xr - w / 2, top = Y(sh.y0) - cs * 0.3, bot = Y(sh.y1) + cs * 0.3, ry = w * 0.2;
      var g = c.createLinearGradient(xl, 0, xl + w, 0);
      g.addColorStop(0, '#4a2c0e'); g.addColorStop(0.12, '#8a5a26'); g.addColorStop(0.38, '#e2b877'); g.addColorStop(0.55, '#d2a464'); g.addColorStop(0.82, '#9a6a30'); g.addColorStop(1, '#4a2c0e');
      var body = function () { c.beginPath(); c.moveTo(xl, top); c.lineTo(xl, bot); c.ellipse(xr, bot, w / 2, ry, 0, Math.PI, 0, true); c.lineTo(xl + w, top); c.closePath(); };
      c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = cs * 0.3; c.shadowOffsetY = cs * 0.12; body(); c.fillStyle = g; c.fill(); c.restore();
      c.save(); body(); c.clip(); c.strokeStyle = 'rgba(74,44,12,.18)'; c.lineWidth = 1;
      for (var vl = 1; vl < 6; vl++) { var vx = xl + w * vl / 6 + Math.sin(vl * 2.3) * w * 0.03; c.beginPath(); c.moveTo(vx, top); c.lineTo(vx, bot + ry); c.stroke(); }
      c.restore();
      c.strokeStyle = '#2a1608'; c.lineWidth = 1.4; body(); c.stroke();
      // The top end shows the paper's turns.
      c.beginPath(); c.ellipse(xr, top, w / 2, ry, 0, 0, Math.PI * 2); c.fillStyle = '#c99a58'; c.fill(); c.strokeStyle = '#2a1608'; c.lineWidth = 1.4; c.stroke();
      c.strokeStyle = 'rgba(74,44,12,.75)'; c.lineWidth = 1;
      [0.78, 0.58, 0.4, 0.24].forEach(function (k, ki) { c.beginPath(); c.ellipse(xr + (ki % 2 ? -1 : 1) * w * 0.02, top, w / 2 * k, ry * k, 0, 0, Math.PI * 2); c.stroke(); });
      c.fillStyle = '#3d240c'; c.beginPath(); c.ellipse(xr, top, w * 0.06, ry * 0.12 + 0.6, 0, 0, Math.PI * 2); c.fill();
    });
    // The compass roses.
    if (d.topShip) { if (painted) g3ToyPiece(c, 'ship', X(d.topShip.x), Y(d.topShip.y), d.topShip.w * cs, now); else put('ship', d.topShip.x, d.topShip.y, d.topShip.w, 280 / 320); }
    if (!rose) {}
    else if (rose.faint && painted) { c.save(); c.globalAlpha = 0.45; g3Piece(c, 'rose2', X(rose.x), Y(rose.y), cs * rose.r * 2.1); c.restore(); }
    else if (rose.faint) g3Put(c, g3Pic('', 'rose'), X(rose.x), Y(rose.y) - cs * 0.06, cs * rose.r * 2, 0, 0.3);
    else if (painted) g3Piece(c, 'rose2', X(rose.x), Y(rose.y), cs * rose.r * 2.3);
    else g3Put(c, g3Pic(rose.noFleur ? 'map' : '', rose.noFleur ? 'roseSmall' : 'rose'), X(rose.x), Y(rose.y) - (rose.noFleur ? 0 : cs * rose.r * 0.06), cs * rose.r * (rose.noFleur ? 2.25 : 2.5));
    if (d.small) { if (painted) g3Piece(c, 'rose', X(d.small.x), Y(d.small.y), cs * d.small.r * 2.3); else g3Put(c, g3Pic('map', 'roseSmall'), X(d.small.x), Y(d.small.y), cs * d.small.r * 2.25); }
    // The title ribbon.
    if (d.ribbon) {
      var title = tr('The keeper\'s chart');
      if (painted) {
        var prw = d.ribbon.w * cs, prh = prw * 196 / 620;
        g3Piece(c, 'ribbon', X(d.ribbon.x), Y(d.ribbon.y), prw, prh);
        c.save(); c.translate(X(d.ribbon.x) + prw * 0.017, Y(d.ribbon.y) - prh * 0.15); c.rotate(-0.025);
        c.fillStyle = P.ink; c.font = 'italic 600 ' + Math.round(prh * 0.27) + 'px Georgia, \'Times New Roman\', serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(title, 0, 0, prw * 0.64); c.restore();
      } else {
      var rb = g3Pic('map', d.ribbon.tall ? 'ribbonTall' : 'ribbon'), rw = d.ribbon.w * cs, rh = rw * (d.ribbon.tall ? 132 : 96) / 780;
      if (rb.complete && rb.naturalWidth) c.drawImage(rb, X(d.ribbon.x) - rw / 2, Y(d.ribbon.y) - rh / 2, rw, rh);
      var fs = Math.min(rh * (d.ribbon.tall ? 0.48 : 0.56), rw * 0.72 / Math.max(8, title.length) * 1.9);
      c.fillStyle = P.ink; c.font = '600 ' + Math.round(fs) + 'px Georgia, \'Times New Roman\', serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(title, X(d.ribbon.x), Y(d.ribbon.y) + rh * 0.04);
      }
    }
    // The key to the symbols.
    if (d.key) {
      var k = d.key, rows = [['light', 'Lighthouse'], ['rock', 'Rock'], ['tall', 'Tall rock'], ['whirl', 'Whirlpool'], ['wind', 'Gust'], ['treasure', 'Treasure'], ['serpent', 'Serpent'], ['flyer', 'Flying serpent'], ['trap', 'Trap']];
      if (k.compact) {
        // Snug: one column, as wide as its longest word.
        var fsz = Math.round(cs * 0.36), hsz = Math.round(cs * 0.4), ic = cs * 0.56, pad = cs * 0.24, rh = cs * 0.58, longest = 0;
        c.font = 'italic ' + fsz + 'px Georgia, \'Times New Roman\', serif'; rows.forEach(function (r) { longest = Math.max(longest, c.measureText(tr(r[1])).width); });
        c.font = '600 ' + hsz + 'px Georgia, \'Times New Roman\', serif'; var hw = c.measureText(tr('Key to the chart')).width;
        var kw2 = Math.max(hw + pad * 2, pad * 2 + ic * 1.3 + longest), kh2 = pad * 1.2 + hsz * 1.5 + rows.length * rh, kx2 = X(k.x) - kw2 / 2, ky2 = Y(k.y);
        c.fillStyle = 'rgba(230,196,138,.95)'; c.fillRect(kx2, ky2, kw2, kh2); c.strokeStyle = P.ink; c.lineWidth = 1.5; c.strokeRect(kx2, ky2, kw2, kh2); c.lineWidth = 0.8; c.strokeRect(kx2 + 4, ky2 + 4, kw2 - 8, kh2 - 8);
        c.fillStyle = P.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tr('Key to the chart'), kx2 + kw2 / 2, ky2 + pad * 0.6 + hsz * 0.75);
        c.font = 'italic ' + fsz + 'px Georgia, \'Times New Roman\', serif'; c.textAlign = 'left';
        rows.forEach(function (r, i) { var cy = ky2 + pad * 0.6 + hsz * 1.5 + (i + 0.5) * rh; g3Put(c, g3Pic('chart', r[0]), kx2 + pad + ic / 2, cy, ic * 1.05); c.fillStyle = P.ink; c.fillText(tr(r[1]), kx2 + pad + ic * 1.3, cy + 1); });
      } else {
      var kx = X(k.x), ky = Y(k.y), kw = k.w * cs, kh = k.h * cs;
      if (painted) { g3Card(c, kx, ky, kw, kh); kx += cs * 0.12; ky += cs * 0.06; kw -= cs * 0.24; kh -= cs * 0.12; }
      else { c.fillStyle = 'rgba(230,196,138,.95)'; c.fillRect(kx, ky, kw, kh); c.strokeStyle = P.ink; c.lineWidth = 1.5; c.strokeRect(kx, ky, kw, kh); c.lineWidth = 0.8; c.strokeRect(kx + 4, ky + 4, kw - 8, kh - 8); }
      var head = Math.min(26, kh * 0.24), per = Math.ceil(rows.length / k.cols), rowH = (kh - head - 8) / per, colW = (kw - 8) / k.cols;
      c.fillStyle = P.ink; c.font = (painted ? 'italic ' : '') + '600 ' + Math.round(head * 0.66) + 'px Georgia, \'Times New Roman\', serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(tr('Key to the chart'), kx + kw / 2, ky + 4 + head * 0.55);
      rows.forEach(function (rw2, i) {
        var col = Math.floor(i / per), row = i % per, cx = kx + 4 + col * colW, cy = ky + 4 + head + row * rowH + rowH / 2, isz = Math.min(rowH * 0.95, 24);
        g3Put(c, g3Pic('chart', rw2[0]), cx + isz * 0.62, cy, isz);
        c.fillStyle = P.ink; c.textAlign = 'left'; c.font = 'italic ' + Math.round(Math.min(rowH * 0.58, 16)) + 'px Georgia, \'Times New Roman\', serif';
        c.fillText(tr(rw2[1]), cx + isz * 1.25, cy + 1, colW - isz * 1.35);
      });
      }
    }
    g3PaperTop(c, cam, now, '#d9ab68');
  }
  // On top of either chart: the squares, a checkered border, the drawings, traps, crashes, the lighthouse and the coordinates.
  function g3PaperTop(c, cam, now, band) {
    var G = g3.G, cs = cam.cs, X = function (x) { return cam.ox + x * cs; }, Y = function (y) { return cam.oy + y * cs; }, n = G.n, P = G3_PAPER;
    c.strokeStyle = P.line; c.lineWidth = 1;
    for (var gl = 1; gl < n; gl++) { c.beginPath(); c.moveTo(X(gl), Y(0)); c.lineTo(X(gl), Y(n)); c.moveTo(X(0), Y(gl)); c.lineTo(X(n), Y(gl)); c.stroke(); }
    // A checkered border, like the scale bars round an old chart.
    var o = Math.max(4, cs * 0.16), half = cs / 2;
    c.fillStyle = P.ink;
    for (var b = 0; b < n * 2; b += 2) {
      c.fillRect(X(0) + b * half, Y(0) - o, half, o); c.fillRect(X(0) + b * half, Y(n), half, o);
      c.fillRect(X(0) - o, Y(0) + b * half, o, half); c.fillRect(X(n), Y(0) + b * half, o, half);
    }
    c.strokeStyle = P.ink; c.lineWidth = 1.4; c.strokeRect(X(0), Y(0), n * cs, n * cs); c.strokeRect(X(0) - o, Y(0) - o, n * cs + o * 2, n * cs + o * 2);
    g3Marks(c, cam, now);
    g3Flares(c, cam, now, 'paper');
    g3Traps(c, cam, now, 'paper');
    g3Crashes(c, cam);
    g3Put(c, g3Pic('chart', 'light'), X(G.c) + cs / 2, Y(G.c) + cs / 2, cs * 48 / 44);
    g3Labels(c, cam, P.ink, band, true);
  }
  // The painted Old Keeper's Chart, the squares laid over where its own grid was. The title and the key are written by
  // the game, so they follow the language.
  function g3DrawChartPic(c, cam, now, im, tr) {
    var n = g3.G.n, cs = cam.cs, P = G3_PAPER, sx = n * cs / KC.gw, sy = n * cs / KC.gh, px = cam.ox - KC.gx * sx, py = cam.oy - KC.gy * sy;
    c.fillStyle = '#160e08'; c.fillRect(0, 0, g3w, g3h);
    c.drawImage(im, px, py, KC.w * sx, KC.h * sy);
    ['serpent', 'ship'].forEach(function (k) { g3Toy(c, k, { x: px, y: py, sx: sx / 2, sy: sy / 2 }, now, true); });
    g3Shots(c, now);
    var serif = 'px Georgia, \'Times New Roman\', serif';
    c.fillStyle = P.ink; c.textAlign = 'center'; c.textBaseline = 'middle';
    // The title ribbon.
    c.save(); c.translate(px + 266 * sx, py + 121 * sy); c.rotate(-0.025);
    c.font = 'italic 600 ' + Math.round(27 * sy) + serif; c.fillText(tr('The keeper\'s chart'), 0, 0, 205 * sx); c.restore();
    // The key card.
    c.font = 'italic 600 ' + Math.round(29 * sy) + serif; c.fillText(tr('Key to the chart'), px + 1451 * sx, py + 120 * sy, 214 * sx);
    c.strokeStyle = 'rgba(61,35,20,.55)'; c.lineWidth = Math.max(1, 1.2 * sy); c.beginPath(); c.moveTo(px + 1350 * sx, py + 145 * sy); c.lineTo(px + 1552 * sx, py + 145 * sy); c.stroke();
    var rows = [['light', 'Lighthouse'], ['rock', 'Rock'], ['tall', 'Tall rock'], ['whirl', 'Whirlpool'], ['wind', 'Gust'], ['treasure', 'Treasure'], ['serpent', 'Serpent'], ['flyer', 'Flying serpent'], ['trap', 'Trap']];
    c.font = 'italic ' + Math.round(26 * sy) + serif; c.textAlign = 'left';
    rows.forEach(function (r, i) { var cy = py + (174 + i * 40.5) * sy; g3Put(c, g3Pic('chart', r[0]), px + 1372 * sx, cy, 39 * sy); c.fillStyle = P.ink; c.fillText(tr(r[1]), px + 1414 * sx, cy + 1, 132 * sx); });
    g3PaperTop(c, cam, now, '#d6aa68');
  }
  // The captain's radar screen: crisp squares, the keeper's drawings in green, the lighthouse, traps, and a round reach
  // around the boat with a sweep.
  function g3DrawRadar(c, cam, now) {
    var G = g3.G, cs = cam.cs, X = function (x) { return cam.ox + x * cs; }, Y = function (y) { return cam.oy + y * cs; }, n = G.n;
    c.fillStyle = G3_RADAR.bg; c.fillRect(0, 0, g3w, g3h);
    c.fillStyle = G3_RADAR.sea; c.fillRect(X(0), Y(0), n * cs, n * cs);
    c.strokeStyle = 'rgba(90,255,158,.3)'; c.lineWidth = 1;
    for (var gl = 1; gl < n; gl++) { var gx = Math.round(X(gl)) + 0.5, gy = Math.round(Y(gl)) + 0.5; c.beginPath(); c.moveTo(gx, Y(0)); c.lineTo(gx, Y(n)); c.moveTo(X(0), gy); c.lineTo(X(n), gy); c.stroke(); }
    c.strokeStyle = G3_RADAR.glow + '.55)'; c.lineWidth = 1.5; c.strokeRect(X(0), Y(0), n * cs, n * cs);
    var bp = g3BoatPos(now), bx = X(bp.x) + cs / 2, by = Y(bp.y) + cs / 2;
    g3Marks(c, cam, now, 'radarMarks');
    g3Flares(c, cam, now, 'radar');
    if (g3.flareAsk) g3FlareRing(c, cam, now, 'radar', G.boat.x, G.boat.y);
    g3Traps(c, cam, now, 'radar');
    g3Crashes(c, cam);
    g3Put(c, g3Pic('radar', 'light'), X(G.c) + cs / 2, Y(G.c) + cs / 2, cs * 48 / 40);
    if (G.phase !== 'start' && (G.ended ? g3Afloat(g3.at, now - 1500) : g3Mine() || g3Afloat(g3.at, now))) {
      var R = G3.RADAR, rr = R * 1.05 * cs, sweep = (now / 2400) % 1 * Math.PI * 2;
      c.save(); c.beginPath(); c.rect(X(0), Y(0), n * cs, n * cs); c.clip();
      c.save(); c.beginPath(); c.arc(bx, by, rr, 0, 7); c.clip();
      var rg = c.createRadialGradient(bx, by, 0, bx, by, rr); rg.addColorStop(0, G3_RADAR.glow + '.14)'); rg.addColorStop(1, G3_RADAR.glow + '.05)');
      c.fillStyle = rg; c.fillRect(bx - rr, by - rr, rr * 2, rr * 2);
      if (c.createConicGradient) { var sg = c.createConicGradient(sweep - 0.9, bx, by); sg.addColorStop(0, G3_RADAR.glow + '0)'); sg.addColorStop(0.14, G3_RADAR.glow + '.36)'); sg.addColorStop(0.145, G3_RADAR.glow + '0)'); c.fillStyle = sg; c.fillRect(bx - rr, by - rr, rr * 2, rr * 2); }
      c.strokeStyle = '#b8ffd2'; c.lineWidth = 2; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + Math.cos(sweep + 0.03) * rr, by + Math.sin(sweep + 0.03) * rr); c.stroke();
      c.restore();
      c.strokeStyle = G3_RADAR.glow + '.28)'; c.lineWidth = 1; for (var q = 1; q < Math.floor(R); q++) { c.beginPath(); c.arc(bx, by, (q + 0.5) * cs, 0, 7); c.stroke(); }
      c.strokeStyle = 'rgba(125,255,176,.9)'; c.lineWidth = 2; c.beginPath(); c.arc(bx, by, rr, 0, 7); c.stroke();
      c.lineWidth = 1.5; c.beginPath(); c.moveTo(bx, by - rr); c.lineTo(bx, by - rr - 7); c.moveTo(bx, by + rr); c.lineTo(bx, by + rr + 7); c.moveTo(bx - rr, by); c.lineTo(bx - rr - 7, by); c.moveTo(bx + rr, by); c.lineTo(bx + rr + 7, by); c.stroke();
      c.restore();
      if (!g3.anim) G3.radar(G).forEach(function (b) {
        var cx = X(b.x) + cs / 2, cy = Y(b.y) + cs / 2;
        var a = Math.atan2(cy - by, cx - bx), since = ((sweep - a) % (Math.PI * 2) + Math.PI * 4) % (Math.PI * 2), glow = Math.max(0.45, 1 - since / (Math.PI * 2));
        g3Put(c, g3Pic('radar', 'flare'), cx, cy, cs * 0.98, 0, Math.max(0.75, glow));
      });
      // The route being planned, and the squares that can come next.
      if (G.phase === 'boat' && g3Mine() && !(G.boat.ready)) {
        var pp = G3.planPath(G, g3.plan), end = pp[pp.length - 1];
        if (g3.plan.length < G.steps && !g3.eyeOn) [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(function (d) { var ax = end[0] + d[0], ay = end[1] + d[1]; if (G3.inside(G, ax, ay)) { c.fillStyle = G3_RADAR.glow + (0.1 + 0.06 * Math.sin(now / 300)) + ')'; c.fillRect(X(ax) + 2, Y(ay) + 2, cs - 4, cs - 4); c.strokeStyle = G3_RADAR.glow + '.45)'; c.lineWidth = 1; c.strokeRect(X(ax) + 2.5, Y(ay) + 2.5, cs - 5, cs - 5); } });
        if (pp.length > 1) {
          c.strokeStyle = '#b8ffd2'; c.lineWidth = Math.max(2, cs * 0.07); c.setLineDash([cs * 0.14, cs * 0.11]); c.lineJoin = 'round';
          c.beginPath(); pp.forEach(function (p, j) { c[j ? 'lineTo' : 'moveTo'](X(p[0]) + cs / 2, Y(p[1]) + cs / 2); }); c.stroke(); c.setLineDash([]);
          pp.slice(1).forEach(function (p, j) { c.fillStyle = 'rgba(90,255,158,.14)'; c.fillRect(X(p[0]) + 1, Y(p[1]) + 1, cs - 2, cs - 2); c.strokeStyle = '#b8ffd2'; c.lineWidth = 1.5; c.strokeRect(X(p[0]) + 1, Y(p[1]) + 1, cs - 2, cs - 2); c.fillStyle = '#d6ffe6'; c.beginPath(); c.arc(X(p[0]) + cs / 2, Y(p[1]) + cs / 2, cs * 0.19, 0, 7); c.fill(); c.fillStyle = '#03170c'; c.font = '700 ' + Math.round(cs * 0.26) + 'px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(j + 1), X(p[0]) + cs / 2, Y(p[1]) + cs / 2 + 0.5); });
        }
      }
    }
    // The other captains' boats: always on the screen, each in its colour, with its name and square.
    if (g3Fleet()) G.boats.forEach(function (b, i) {
      if (i === g3.at && g3.role === 'boat' || !g3Afloat(i, now)) return;
      var q = g3BoatPos(now, i), ox2 = X(q.x) + cs / 2, oy2 = Y(q.y) + cs / 2, nm = g3Name(i).slice(0, 8) + ' ' + G3.coord(b.x, b.y);
      c.strokeStyle = G3_FLEET[i]; c.lineWidth = 2; c.beginPath(); c.arc(ox2, oy2, cs * 0.44, 0, 7); c.stroke();
      g3Put(c, g3Pic('radar', 'boat'), ox2, oy2, cs * 0.95);
      c.font = '700 ' + Math.max(9, Math.round(cs * 0.28)) + 'px Fredoka, system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
      var w2 = c.measureText(nm).width + 8, h2 = Math.max(12, cs * 0.36), ly2 = oy2 + cs * 0.5 + h2 / 2; if (ly2 + h2 / 2 > Y(n)) ly2 = oy2 - cs * 0.5 - h2 / 2;
      var tx2 = Math.max(X(0) + w2 / 2, Math.min(X(n) - w2 / 2, ox2));
      c.fillStyle = 'rgba(2,20,10,.88)'; c.fillRect(tx2 - w2 / 2, ly2 - h2 / 2, w2, h2); c.fillStyle = G3_FLEET[i]; c.fillText(nm, tx2, ly2);
    });
    if (g3Mine() || g3Afloat(g3.at, now)) {
    // The boat, with brackets round its square.
    var k = cs * 0.18, x0 = X(bp.x) + 1, y0 = Y(bp.y) + 1, x1 = x0 + cs - 2, y1 = y0 + cs - 2;
    c.strokeStyle = '#b8ffd2'; c.lineWidth = 2; c.beginPath();
    c.moveTo(x0, y0 + k); c.lineTo(x0, y0); c.lineTo(x0 + k, y0); c.moveTo(x1 - k, y0); c.lineTo(x1, y0); c.lineTo(x1, y0 + k);
    c.moveTo(x0, y1 - k); c.lineTo(x0, y1); c.lineTo(x0 + k, y1); c.moveTo(x1 - k, y1); c.lineTo(x1, y1); c.lineTo(x1, y1 - k); c.stroke();
    g3Put(c, g3Pic('radar', 'boat'), bx, by, cs * 48 / 40);
    if (!G.ended) {
      var lab = (g3.eyeOn ? g3Name(g3.at).slice(0, 8) + ' ' : '') + G3.coord(G.boat.x, G.boat.y);
      c.font = '700 ' + Math.max(11, Math.round(cs * 0.34)) + 'px Fredoka, system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
      var tw = c.measureText(lab).width + 12, ly = Y(bp.y) + cs * 1.08;
      if (ly + cs * 0.3 > Y(n)) ly = Y(bp.y) - cs * 0.32;
      c.fillStyle = 'rgba(2,20,10,.9)'; c.fillRect(bx - tw / 2, ly - cs * 0.22, tw, cs * 0.44);
      c.strokeStyle = G3_RADAR.glow + '.6)'; c.lineWidth = 1; c.strokeRect(bx - tw / 2, ly - cs * 0.22, tw, cs * 0.44);
      c.fillStyle = G3_RADAR.ink; c.fillText(lab, bx, ly);
    }
    }
    g3Labels(c, cam, G3_RADAR.ink, G3_RADAR.bg);
    // Scan lines and a darker rim, like an old screen.
    c.fillStyle = 'rgba(0,0,0,.16)'; for (var sl = 0; sl < g3h; sl += 3) c.fillRect(0, sl, g3w, 1);
    var vg = c.createRadialGradient(g3w / 2, g3h / 2, Math.min(g3w, g3h) * 0.4, g3w / 2, g3h / 2, Math.max(g3w, g3h) * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)');
    c.fillStyle = vg; c.fillRect(0, 0, g3w, g3h);
  }
  // The keeper's drawings, in brown ink. Gusts point the way they blow.
  function g3Sprite(c, icon, cx, cy, cs, group) {
    var wind = icon.indexOf('wind-') === 0, key = wind ? 'wind' : icon;
    if (!G3ART.chart[key]) return;
    g3Put(c, g3Pic(group || 'chart', key), cx, cy, cs * 48 / 44, wind ? G3_ROT[icon.charAt(5)] : 0);
  }
  function g3Marks(c, cam, now, group) {
    var G = g3.G, cs = cam.cs;
    Object.keys(G.marks).forEach(function (kk) {
      var mx = +kk % G.n, my = Math.floor(+kk / G.n), px = cam.ox + mx * cs, py = cam.oy + my * cs;
      if (px > g3w || py > g3h || px + cs < 0 || py + cs < 0) return;
      g3Sprite(c, G.marks[kk], px + cs / 2, py + cs / 2, cs, group);
    });
  }
  // Where the boat crashed last turn: a red burst on the captains' radar, never on the keeper's chart.
  function g3Crashes(c, cam) {
    var G = g3.G, cs = cam.cs;
    if (g3 && g3.G === G && g3.role === 'keeper' && !G.ended) return;   // it would give the boat's square away
    if (!G.boats && (!G.last || !G.last.events)) return;
    (G.boats || [G]).forEach(function (b) { if (b.last && b.last.events) b.last.events.forEach(function (e) {
      if (e.e !== 'rock') return;
      var bx = cam.ox + (e.x + 0.5) * cs, by = cam.oy + (e.y + 0.5) * cs;
      c.save(); c.translate(bx, by); c.beginPath();
      for (var k = 0; k < 16; k++) { var r = (k % 2 ? 0.17 : 0.4) * cs, a = k * Math.PI / 8; c[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
      c.closePath(); c.fillStyle = 'rgba(255,90,90,.22)'; c.fill(); c.strokeStyle = '#e8463c'; c.lineWidth = Math.max(1.5, cs * 0.05); c.lineJoin = 'round'; c.stroke(); c.restore();
    }); });
  }
  // Burning flares: the circle each one lights and the turns it has left.
  function g3Flares(c, cam, now, style) {
    var G = g3.G, cs = cam.cs, R = G3.RADAR * 1.05 * cs;
    (G.flares || []).forEach(function (f) { g3FlareRing(c, cam, now, style, f.x, f.y);
      var cx = cam.ox + (f.x + 0.5) * cs, cy = cam.oy + (f.y + 0.5) * cs, left = G3.flareLeft(G, f);
      var br = Math.max(6.5, cs * 0.26); g3Clock3(c, cx, Math.max(cam.oy + br + 3, cy - R), br, left, G3.FLARE.turns[+!!G.hard], style, now);
    });
  }
  // A little clock on a trap or a flare: the turns left as a number, in a ring that empties. On its last turn it pulses.
  function g3Clock3(c, cx, cy, r, left, of, style, now) {
    if (left < 1) return;
    var col = style === 'paper' ? '#a3291c' : style === 'radar' ? '#b8ffd2' : '#ffd678', bg = style === 'paper' ? '#f3dcae' : style === 'radar' ? '#03170c' : '#0b1233', last = left === 1;
    if (last) { col = style === 'paper' ? '#d0301f' : '#ff8a6a'; if (!reducedMotion()) r *= 1 + 0.1 * Math.sin(now / 170); }
    c.save(); c.fillStyle = bg; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill();
    c.lineWidth = Math.max(1.4, r * 0.26); c.lineCap = 'butt'; c.strokeStyle = col; c.globalAlpha = 0.28; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke();
    c.globalAlpha = 1; c.beginPath(); c.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, left / of)); c.stroke();
    c.fillStyle = col; c.font = '700 ' + Math.max(8, Math.round(r * 1.45)) + 'px Fredoka, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(left), cx, cy + r * 0.08);
    c.restore();
  }
  function g3FlareRing(c, cam, now, style, x, y) {
    var G = g3.G, cs = cam.cs, R = G3.RADAR * 1.05 * cs, cx = cam.ox + (x + 0.5) * cs, cy = cam.oy + (y + 0.5) * cs, col = style === 'paper' ? '163,41,28' : style === 'radar' ? '255,170,80' : '255,190,110';
    c.save(); c.beginPath(); c.rect(cam.ox, cam.oy, G.n * cs, G.n * cs); c.clip();
    var g = c.createRadialGradient(cx, cy, 0, cx, cy, R), k = style === 'sea' ? 0.26 : style === 'radar' ? 0.16 : 0.1;
    g.addColorStop(0, 'rgba(' + col + ',' + k + ')'); g.addColorStop(1, 'rgba(' + col + ',' + k * 0.35 + ')');
    c.fillStyle = g; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill();
    c.strokeStyle = 'rgba(' + col + ',.8)'; c.lineWidth = Math.max(1.3, cs * 0.05); c.setLineDash([cs * 0.22, cs * 0.14]); c.lineDashOffset = reducedMotion() ? 0 : -now / 70; c.stroke(); c.setLineDash([]);
    c.restore();
  }
  // A bite, shown on every screen: the serpent comes along the way it swam, a red splash on the square, and it is gone.
  // Every attack looks the same, whatever made it: two squares of rushing in, then the hit. If the boat ran into the beast
  // itself there is no way it came, so it comes from the side with room.
  function g3StrikePath(e) {
    var p = (e.path || []).slice(-3), n = g3.G.n; if (!p.length) p = [[e.x, e.y]];
    while (p.length < 3) { var q = p[0]; p = [[q[0] + (e.x < n / 2 ? 1 : -1), q[1]]].concat(p); }
    return p;
  }
  function g3Strikes(c, cam, now, style) {
    var cs = cam.cs;
    if (style === 'paper') return;   // the keeper is only told in words: the chart never gives a boat away
    (g3.strikes || []).forEach(function (k) {
      var u = now - k.t0; if (u < 0 || u > 2600) return;
      var p = g3StrikePath(k.e), f = Math.min(p.length - 1, u / 260), i = Math.min(p.length - 2, Math.floor(f)), v = f - i, hit = u - (p.length - 1) * 260;
      var x = p.length > 1 ? p[i][0] + (p[i + 1][0] - p[i][0]) * v : k.e.x, y = p.length > 1 ? p[i][1] + (p[i + 1][1] - p[i][1]) * v : k.e.y;
      var cx = cam.ox + (x + 0.5) * cs, cy = cam.oy + (y + 0.5) * cs, a = Math.min(1, u / 150) * Math.max(0, Math.min(1, (2600 - u) / 700));
      if (hit > 0) for (var q = 0; q < 2; q++) { var w = Math.max(0, Math.min(1, (hit - q * 260) / 900)); if (!w || w === 1) continue; c.strokeStyle = 'rgba(' + (style === 'paper' ? '190,30,20' : '255,96,84') + ',' + (1 - w) + ')'; c.lineWidth = Math.max(2, cs * 0.09); c.beginPath(); c.arc(cx, cy, cs * (0.35 + w * 0.9), 0, 7); c.stroke(); }
      c.save(); c.globalAlpha = a;
      if (style !== 'sea') { c.fillStyle = style === 'paper' ? 'rgba(243,220,174,.85)' : 'rgba(3,23,12,.8)'; c.beginPath(); c.arc(cx, cy, cs * 0.62, 0, 7); c.fill(); }
      if (style === 'sea') { if (k.e.fly) g3Put(c, g3Pic('sea', 'flyerBody'), cx, cy, cs * 1.4); else g3SeaSerpent(c, cx, cy, cs, now, 0); }
      else g3Put(c, g3Pic(style === 'paper' ? 'chart' : 'radarMarks', k.e.fly ? 'flyer' : 'serpent'), cx, cy, cs * 1.25);
      c.restore();
    });
  }
  /* ---------- Secrets on the keeper's chart: tap the painted ship or the painted serpent ---------- */
  // bg/keeper-secret-2.webp: for each of the two, a patch of clean paper and its ink alone (tools: lifted from the chart).
  // Places are in the painted chart's own pixels (3406 wide). Below the waterline (w) the paint stays as it is, so the
  // ship rocks and the serpent dives behind the waves.
  var KT = { ship: { x: 236, y: 552, iw: 590, ih: 428, at: 0, w: 966, piece: [222, 551, 612, 504] }, serpent: { x: 262, y: 1440, iw: 520, ih: 220, at: 430, w: 1634, piece: [272, 1424, 520, 276] } }, g3SecretIm = null;
  var G3_TOY_MS = { ship: 3600, serpent: 4600, duck: 5000 };
  function g3SecretPic() { if (!g3SecretIm) { g3SecretIm = new Image(); g3SecretIm.src = 'bg/keeper-secret-2.webp'; } return g3SecretIm; }
  function g3ToyRun(key, now) { var r = g3.toys && g3.toys[key]; return r && now - r.t0 < G3_TOY_MS[r.mode] ? r : null; }
  // Up and out of the water with a little overshoot (0 to 1), and down into it.
  function g3Rise(u) { u = Math.max(0, Math.min(1, u)); return 1 + 2.4 * Math.pow(u - 1, 3) + 1.4 * Math.pow(u - 1, 2); }
  function g3Fall(u) { u = Math.max(0, Math.min(1, u)); return 1 - u * u; }
  function g3Splash(c, x, y, s, u) {
    if (u <= 0 || u >= 1) return;
    c.save(); c.strokeStyle = c.fillStyle = 'rgba(61,35,20,' + (1 - u) + ')'; c.lineWidth = 3 * s;
    for (var i = -2; i <= 2; i++) { var a = i * 0.42, d = (26 + 52 * u) * s; c.beginPath(); c.arc(x + Math.sin(a) * d, y - Math.cos(a) * d * (1.7 - u * 1.1) + 60 * u * u * s, (6 - Math.abs(i)) * s * (1 - u * 0.5), 0, 7); c.fill(); }
    c.beginPath(); c.ellipse(x, y, (18 + 60 * u) * s, (4 + 9 * u) * s, 0, Math.PI, 0); c.stroke(); c.restore();
  }
  // T places the chart's pixels on the screen. baked: the drawing is part of the picture under it, so clean paper first.
  function g3Toy(c, key, T, now, baked) {
    var k = KT[key], im = g3SecretPic(), X = function (x) { return T.x + x * T.sx; }, Y = function (y) { return T.y + y * T.sy; }, s = T.sy;
    g3.toyBox[key] = { x: X(k.x), y: Y(k.y), w: k.iw * T.sx, h: (k.ih + 40) * T.sy, T: T };
    var run = g3ToyRun(key, now); if (!run || !im.complete || !im.naturalWidth) return false;
    var t = now - run.t0;
    if (baked) c.drawImage(im, 0, k.at, k.iw, k.ih, X(k.x), Y(k.y), k.iw * T.sx, k.ih * T.sy);
    c.save(); c.beginPath(); c.rect(X(k.x) - 400 * T.sx, Y(k.y) - 400 * s, (k.iw + 800) * T.sx, (k.w - k.y + 400) * s); c.clip();
    // A slice of the ink (x0 to x1, in the drawing), dropped by dy, maybe facing the other way.
    var ink = function (x0, x1, dy, flipAt) { c.save(); if (flipAt !== undefined) { c.translate(X(flipAt) * 2, 0); c.scale(-1, 1); } c.drawImage(im, 592 + x0, k.at, x1 - x0, k.ih, X(k.x + x0), Y(k.y + dy), (x1 - x0) * T.sx, k.ih * T.sy); c.restore(); };
    if (key === 'ship') {
      // She rolls on the swell, and kicks back at every shot.
      var calm = Math.min(1, t / 250) * Math.max(0, 1 - Math.max(0, t - 2200) / 1400), kick = 0;
      [500, 760, 1020].forEach(function (q) { if (t > q) kick += Math.exp(-(t - q) / 160) * 0.03; });
      var px = X(k.x + 270), py = Y(k.w);
      c.translate(px, py); c.rotate(calm * (Math.sin(t / 290) * 0.06 - kick)); c.translate(-px, -py + (Math.sin(t / 210) * 7 + 5) * calm * s);
      ink(0, k.iw, 0);
      c.restore(); return true;
    }
    var parts = [[20, 164], [170, 303], [303, 520]], deep = 215, back = run.mode === 'duck' ? 1450 : 3500, sass = run.mode === 'duck' ? t - 2350 : -1, cheek = sass > 0 && sass < 2300 ? Math.min(1, sass / 200) * Math.min(1, (2300 - sass) / 250) : 0;
    parts.forEach(function (p, i) {
      var out = (2 - i) * 110, u = t < back ? g3Fall((t - out) / 420) : g3Rise((t - back - i * 130) / 560);
      if (i === 2 && cheek) {
        // Missed! It waggles its head at the ship with its tongue right out.
        var nx = X(k.x + 325), ny = Y(k.w), ts = T.sx, tipX = X(k.x + 500), tipY = Y(k.y + 58), long = 46 * cheek;
        c.save(); c.translate(nx, ny); c.rotate(cheek * (Math.sin(t / 95) * 0.09 - 0.05)); c.translate(-nx, -ny);
        // The painted tongue itself grows: its straight part is cut in slices and stretched, the fork rides on the end. At
        // rest every slice sits where it was painted, so it starts and ends without a jump.
        var lift = 0, sway = function (f) { return lift + Math.sin(f * 8.8 - t / 38) * f * 13 * cheek; };
        c.save(); c.beginPath(); c.rect(X(k.x + p[0]), Y(k.y - 60), (p[1] - p[0]) * ts, (k.ih + 80) * s);
        c.rect(X(k.x + 456), Y(k.y + 53 + lift), 24 * ts, 13 * s); c.rect(X(k.x + 480), Y(k.y + 42 + lift), 34 * ts, 34 * s); c.clip('evenodd');
        ink(p[0], p[1], lift); c.restore();
        var grow = 1 + long / 24;
        for (var q = 0; q < 24; q++) c.drawImage(im, 592 + 456 + q, k.at + 53, 1, 13, X(k.x + 456 + q * grow), Y(k.y + 53 + sway(q / 24)), grow * ts + 0.6, 13 * s);
        var fx = X(k.x + 480 + long), fy = Y(k.y + 59.5 + sway(1));
        c.save(); c.translate(fx, fy); c.rotate(Math.cos(8.8 - t / 38) * 0.35 * cheek); c.drawImage(im, 592 + 480, k.at + 42, 34, 34, 0, -17.5 * s, 34 * ts, 34 * s); c.restore();
        c.fillStyle = 'rgba(61,35,20,.7)'; for (var d = 0; d < 4; d++) { var dv = ((t / 420 + d * 0.27) % 1); c.beginPath(); c.arc(tipX + (long + dv * 60) * ts, tipY + (-14 + (d - 1.5) * 26 * dv + 30 * dv * dv) * s, 3.4 * (1 - dv) * s, 0, 7); c.fill(); }
        c.restore(); return;
      }
      ink(p[0], p[1], (1 - u) * deep + (u > 0.98 ? Math.sin(t / 160 + i) * 2 : 0));
    });
    // Up it comes somewhere else, looking the other way, very pleased with itself.
    if (run.mode === 'serpent' && t > 950 && t < 3150) { var v = t < 2700 ? g3Rise((t - 950) / 520) : g3Fall((t - 2700) / 400); ink(303, 520, (1 - v) * deep + Math.sin(t / 130) * 4 * v, k.x + 300); }
    c.restore();
    [[430, 340], [540, 236], [650, 92]].forEach(function (q) { g3Splash(c, X(k.x + q[1]), Y(k.w), s, (t - q[0]) / 520); });
    [[back + 60, 92], [back + 190, 236], [back + 320, 340]].forEach(function (q) { g3Splash(c, X(k.x + q[1]), Y(k.w), s, (t - q[0]) / 520); });
    if (cheek) g3.balloon = [run, X(k.x + 330), Y(k.y - 10), X(k.x + 402), Y(k.y + 4), s, cheek];   // drawn last, over the squares
    if (run.mode === 'serpent') [[1000, 262], [3080, 262]].forEach(function (q) { g3Splash(c, X(k.x + q[1]), Y(k.w), s, (t - q[0]) / 560); });
    return true;
  }
  // What it says to the ship, in a little ink balloon with its tail towards the head.
  var G3_SASS = ['Missed me!', 'Is that all?', 'Nice splash!', 'Ha! Try again!', 'My turn soon…'];
  function g3Sass(c, run, x, y, hx, hy, s, a) {
    var tr = window.UnwindI18n ? window.UnwindI18n.t : function (t) { return t; }, text = tr(G3_SASS[run.say || 0]), size = Math.max(11, 45 * s);
    c.save(); c.globalAlpha = a; c.font = 'italic 700 ' + Math.round(size) + 'px Georgia, \'Times New Roman\', serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    var w = c.measureText(text).width + size * 1.1, h = size * 1.75, x0 = Math.max(4, Math.min(g3w - w - 4, x - w / 2)), y0 = y - h - size * 0.35, tx = Math.max(x0 + size, Math.min(x0 + w - size, hx));
    c.fillStyle = '#f6e2b8'; c.strokeStyle = '#3d2314'; c.lineWidth = Math.max(1.3, 3.4 * s); c.lineJoin = 'round';
    c.beginPath(); c.moveTo(tx - size * 0.35, y0 + h); c.lineTo(hx, hy); c.lineTo(tx + size * 0.35, y0 + h);
    c.lineTo(x0 + w - h / 2, y0 + h); c.arc(x0 + w - h / 2, y0 + h / 2, h / 2, Math.PI / 2, -Math.PI / 2, true); c.lineTo(x0 + h / 2, y0); c.arc(x0 + h / 2, y0 + h / 2, h / 2, -Math.PI / 2, Math.PI / 2, true); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#3d2314'; c.fillText(text, x0 + w / 2, y0 + h / 2 + 1); c.restore();
  }
  // The same two where the chart is put together from pieces: the waves stay, the rest comes from the ink.
  function g3ToyPiece(c, key, cx, cy, w, now) {
    var k = KT[key], q = k.piece, h = w * KP[key][3] / KP[key][2], T = { sx: w / q[2], sy: h / q[3] }; T.x = cx - w / 2 - q[0] * T.sx; T.y = cy - h / 2 - q[1] * T.sy;
    if (!g3ToyRun(key, now) || !g3SecretPic().naturalWidth) { g3Piece(c, key, cx, cy, w); g3Toy(c, key, T, now); return; }
    c.save(); c.beginPath(); c.rect(cx - w / 2, T.y + k.w * T.sy, w, h); c.clip(); g3Piece(c, key, cx, cy, w); c.restore();
    g3Toy(c, key, T, now); if (key === 'ship') g3Shots(c, now);
  }
  // One cannon: a sharp crack, a boom that falls in pitch, a rumble rolling away, and the ball's splash (760 ms in the air).
  // The three guns sound a little different, so it is a broadside and not an echo.
  function g3Cannon(when, i) {
    if (!audioPrefs.sound) return;
    var a = audio(); if (!a) return;
    g3CannonOn(a, sfxBus, a.currentTime + when, i);
  }
  function g3CannonOn(a, out, t, i) {
    var k = [1, 1.12, 0.92][i % 3];
    var noise = function (at, dur, type, f0, f1, vol, q) {
      var len = Math.ceil(a.sampleRate * dur), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
      for (var n = 0; n < len; n++) d[n] = Math.random() * 2 - 1;
      var src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); src.buffer = buf; f.type = type; f.Q.value = q || 0.7;
      f.frequency.setValueAtTime(f0, at); f.frequency.exponentialRampToValueAtTime(f1, at + dur);
      g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(vol, at + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      src.connect(f); f.connect(g); g.connect(out); src.start(at); src.onended = function () { g.disconnect(); };
    };
    noise(t, 0.07, 'highpass', 1800 * k, 900, 0.22);
    noise(t, 0.42, 'lowpass', 2100 * k, 160, 0.62);
    noise(t + 0.05, 1.1, 'lowpass', 420 * k, 90, 0.3);
    var o = a.createOscillator(), g = a.createGain(); o.type = 'triangle';
    o.frequency.setValueAtTime(190 * k, t); o.frequency.exponentialRampToValueAtTime(44 * k, t + 0.3);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.5, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.55); o.onended = function () { g.disconnect(); };
    noise(t + 0.76, 0.34, 'bandpass', 700 * k, 2400, 0.17, 0.8);
  }
  // The ship's three shots: smoke at the gun ports, and cannonballs that splash down by the serpent if it is about.
  function g3Shots(c, now) {
    var run = g3ToyRun('ship', now), b = g3.toyBox.ship; if (!run || !b) return;
    var T = b.T, t = now - run.t0, s = T.sy, sea = g3.toyBox.serpent, X = function (x) { return T.x + x * T.sx; }, Y = function (y) { return T.y + y * T.sy; };
    [[500, 354, 40], [760, 244, 0], [1020, 136, -60]].forEach(function (q, i) {
      var u = t - q[0]; if (u < 0) return;
      var x0 = X(236 + q[1]), y0 = Y(552 + 386), end = sea ? [sea.x + sea.w * (0.82 - i * 0.28), sea.y + (KT.serpent.w - KT.serpent.y) * sea.T.sy] : [X(790 + i * 26), Y(980)];
      for (var p = 0; p < 4; p++) { var v = (u - p * 70) / 1100; if (v <= 0 || v >= 1) continue; c.fillStyle = 'rgba(246,226,184,' + 0.85 * (1 - v) + ')'; c.strokeStyle = 'rgba(61,35,20,' + 0.75 * (1 - v) + ')'; c.lineWidth = 2.6 * s; c.beginPath(); c.arc(x0 + (p - 1.2) * 16 * s + v * 34 * s, y0 + (8 - v * 62 - p * 7) * s, (9 + 26 * Math.sqrt(v)) * s, 0, 7); c.fill(); c.stroke(); }
      var f = u / 760;
      if (f < 1) { c.fillStyle = '#3d2314'; c.beginPath(); c.arc(x0 + (end[0] - x0) * f, y0 + (end[1] - y0) * f * f - Math.sin(f * Math.PI) * 60 * s, 8.5 * s, 0, 7); c.fill(); }
      else g3Splash(c, end[0], end[1], s * 1.25, (u - 760) / 620);
    });
  }
  function g3ToyTap(x, y) {
    var now = performance.now(), hit = ['ship', 'serpent'].filter(function (k) { var b = g3.toyBox && g3.toyBox[k]; return b && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h; })[0];
    if (!hit || g3ToyRun(hit, now)) return;
    if (hit === 'ship' && g3ToyRun('serpent', now)) return;   // busy with its own act, the serpent would ignore the shots
    g3.toys = g3.toys || {};
    g3.toys[hit] = { t0: now, mode: hit };
    if (hit === 'ship') {
      [0.5, 0.76, 1.02].forEach(function (w, i) { g3Cannon(w, i); });
      // The serpent knows what is coming.
      if (g3.toyBox.serpent && !g3ToyRun('serpent', now + 700)) {
        g3.sassed = (g3.sassed === undefined ? Math.floor(Math.random() * G3_SASS.length) : g3.sassed + 1) % G3_SASS.length;
        g3.toys.serpent = { t0: now + 700, mode: 'duck', say: g3.sassed };
        // Up again, and a long wet raspberry.
        [[392, 2.2], [523.25, 2.33], [783.99, 2.46]].forEach(function (n) { pluck(n[0], n[1], 0.05, 0.4); });
        for (var z = 0; z < 16; z++) pluck(z % 2 ? 138.6 : 123.5, 3.15 + z * 0.055, 0.05, 0.09);
      }
    } else [[659.25, 0], [523.25, 0.12], [392, 0.24], [392, 1], [523.25, 1.1], [659.25, 1.2], [987.77, 1.34], [440, 2.75], [392, 3.6], [523.25, 3.75], [783.99, 3.9]].forEach(function (n) { pluck(n[0], n[1], 0.05, 0.45); });
  }
  // Traps the keeper threw: the trap itself, and the squares around it where serpents get caught.
  function g3Traps(c, cam, now, style) {
    var G = g3.G, cs = cam.cs;
    G.traps.forEach(function (t) {
      var x0 = cam.ox + (t.x - 1) * cs, y0 = cam.oy + (t.y - 1) * cs, cx = cam.ox + (t.x + 0.5) * cs, cy = cam.oy + (t.y + 0.5) * cs;
      var col = style === 'paper' ? '163,41,28' : style === 'radar' ? '120,255,180' : '255,200,110';
      c.save(); c.beginPath(); c.rect(cam.ox, cam.oy, G.n * cs, G.n * cs); c.clip();
      c.fillStyle = 'rgba(' + col + ',' + (style === 'paper' ? 0.08 : 0.07) + ')'; c.fillRect(x0 + 2, y0 + 2, cs * 3 - 4, cs * 3 - 4);
      c.strokeStyle = 'rgba(' + col + ',.6)'; c.lineWidth = 1.5; c.setLineDash([cs * 0.14, cs * 0.1]); c.lineDashOffset = reducedMotion() ? 0 : -now / 60;
      c.strokeRect(x0 + 2, y0 + 2, cs * 3 - 4, cs * 3 - 4); c.setLineDash([]);
      c.restore();
      if (style === 'paper') g3Put(c, g3Pic('chart', 'trap'), cx, cy, cs * 48 / 44);
      else if (style === 'radar') g3Put(c, g3Pic('radar', 'trap'), cx, cy, cs * 48 / 40);
      else g3Trap(c, cx, cy, cs, now);
      // How many turns it has left.
      g3Clock3(c, cx + cs * 0.36, cy - cs * 0.36, Math.max(6.5, cs * 0.25), G3.trapLeft(G, t), G3.TRAP.turns, style, now);
    });
  }
  // A trap: a ring of iron spikes around a glowing lantern float.
  function g3Trap(c, cx, cy, cs, now) {
    var s = cs / 24, pulse = reducedMotion() ? 0.8 : 0.65 + 0.35 * Math.sin(now / 300);
    c.save(); c.translate(cx, cy);
    var g = c.createRadialGradient(0, 0, 0, 0, 0, 9 * s); g.addColorStop(0, 'rgba(255,220,120,' + (0.55 * pulse) + ')'); g.addColorStop(1, 'rgba(255,220,120,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 9 * s, 0, 7); c.fill();
    c.strokeStyle = '#5a5f73'; c.lineWidth = Math.max(1.2, 1.6 * s); c.lineCap = 'round';
    for (var k = 0; k < 8; k++) { var a = k * Math.PI / 4; c.beginPath(); c.moveTo(Math.cos(a) * 5 * s, Math.sin(a) * 5 * s); c.lineTo(Math.cos(a) * 8 * s, Math.sin(a) * 8 * s); c.stroke(); }
    c.strokeStyle = '#8a8fa6'; c.lineWidth = Math.max(1.4, 2 * s); c.beginPath(); c.arc(0, 0, 5 * s, 0, 7); c.stroke();
    c.fillStyle = '#e8504a'; c.beginPath(); c.arc(0, 0, 3.2 * s, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,236,170,' + pulse + ')'; c.beginPath(); c.arc(0, -0.6 * s, 1.6 * s, 0, 7); c.fill();
    c.restore();
  }
  function g3BoatPos(now, i) {
    var G = g3.G, B = i === undefined ? G.boat : G.boats[i], a = i === undefined ? g3.anim : g3.anims[i];
    var at = function (x, y) { return { x: x, y: y + Math.max(0, 1 - Math.hypot(x - G.c, y - G.c)) * 0.45 }; };   // docks in front of the lighthouse
    if (!a || a.path.length < 2) return at(B.x, B.y);
    var segs = a.path.length - 1, f = Math.max(0, (now - a.t0) / 330);
    if (f >= segs) { if (i === undefined) g3.anim = null; else g3.anims[i] = null; return at(B.x, B.y); }
    var k = Math.floor(f), u = f - k, p = a.path[k], q = a.path[k + 1];
    return at(p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u);
  }
  function g3Beam(c, cx, cy, angle, len) {
    c.save();
    var half = 20 * Math.PI / 180, a0 = angle - Math.PI / 2 - half, a1 = angle - Math.PI / 2 + half;
    var g = c.createRadialGradient(cx, cy, 0, cx, cy, len);
    g.addColorStop(0, 'rgba(255,240,190,.5)'); g.addColorStop(0.6, 'rgba(255,225,150,.16)'); g.addColorStop(1, 'rgba(255,225,150,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, len, a0, a1); c.closePath(); c.fill();
    c.restore();
  }
  // A gust of wind in the light: crescents streaming across the square the way it blows. Each one appears at the back,
  // small, picks up speed and size, and fades out at the front. The chart and the radar use the same sign, standing still.
  function g3Wind(c, cx, cy, cs, dir, now, alpha) {
    var rot = { N: -Math.PI / 2, E: 0, S: Math.PI / 2, W: Math.PI }[dir] || 0, s = cs / 24, still = reducedMotion();
    c.save(); c.translate(cx, cy); c.rotate(rot); c.lineCap = 'round'; c.lineJoin = 'round';
    for (var i = 0; i < 3; i++) {
      var u = still ? [0.22, 0.5, 0.78][i] : (now / 3700 + i / 3) % 1, run = 0.55 * u + 0.45 * u * u;
      var x = -11.5 + 18.5 * run, h = 5.2 + 3.4 * run, a = still ? 0.4 + 0.6 * u : Math.min(1, u / 0.3) * Math.min(1, (1 - u) / 0.22);
      var trace = function () { c.beginPath(); c.moveTo((x - 3) * s, -h * s); c.quadraticCurveTo((x + 5.4) * s, -h * 0.25 * s, (x + 5) * s, 0); c.quadraticCurveTo((x + 5.4) * s, h * 0.25 * s, (x - 3) * s, h * s); };
      trace(); c.globalAlpha = alpha * a * 0.6; c.strokeStyle = '#14285a'; c.lineWidth = 4 * s; c.stroke();
      trace(); c.globalAlpha = alpha * a; c.strokeStyle = '#f0f9ff'; c.lineWidth = 2.4 * s; c.stroke();
    }
    c.restore();
  }
  // The flying serpent: far wing, body, near wing, the wings beating from the shoulder, and its shadow on the water.
  function g3Flyer(c, f, cx, cy, cs, now) {
    var still = reducedMotion(), t = now / 210 + f.id * 2.1, beat = still ? 0.15 : 0.5 - 0.5 * Math.cos(t), rise = still ? 0 : Math.sin(t - 0.9) * cs * 0.05, z = cs * 1.5;
    c.save(); c.translate(cx, cy);
    c.fillStyle = 'rgba(4,8,26,.38)'; c.beginPath(); c.ellipse(0, cs * 0.44, cs * (0.34 - 0.05 * beat), cs * 0.08, 0, 0, 7); c.fill();
    c.translate(0, -cs * 0.12 + rise); if (f.fx > f.x) c.scale(-1, 1);   // it faces the middle of its circle
    var wing = function (key, dx, rot, sx, sy) { var im = g3Pic('sea', key); if (!im.complete || !im.naturalWidth) return; c.save(); c.translate(z * (0.06 + dx), z * 0.22); c.rotate(rot); c.scale(sx, sy); c.drawImage(im, -z * 0.56, -z * 0.72, z, z); c.restore(); };
    wing('flyerWingFar', 0.06, 0.56 + beat * 0.14, 0.84, 0.84 * (1 - beat * 0.35));
    g3Put(c, g3Pic('sea', 'flyerBody'), 0, 0, z);
    wing('flyerWing', 0, -beat * 0.24, 1, 1 - beat * 0.4);
    c.restore();
  }
  function reducedMotion() { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  // Treasure: a chest bobbing on the water.
  function g3Chest(c, cx, cy, cs, now, deep) {
    var s = cs / 24, bob = deep || reducedMotion() ? 0 : Math.sin(now / 520 + cx) * 1.2 * s;
    c.save(); c.translate(cx, cy + bob); if (deep) c.globalAlpha = 0.55;
    c.fillStyle = 'rgba(255,214,90,.22)'; c.beginPath(); c.arc(0, 1 * s, 10.5 * s, 0, 7); c.fill();
    c.fillStyle = '#7b4e2c'; c.fillRect(-7 * s, -1 * s, 14 * s, 8 * s);
    c.fillStyle = '#9c6537'; c.beginPath(); c.moveTo(-7 * s, -1 * s); c.quadraticCurveTo(0, -8.5 * s, 7 * s, -1 * s); c.closePath(); c.fill();
    c.fillStyle = '#ffd23f'; c.fillRect(-7 * s, 0, 14 * s, 1.8 * s); c.fillRect(-1.4 * s, -1.5 * s, 2.8 * s, 4.5 * s);
    if (!deep) { c.strokeStyle = 'rgba(200,225,255,.55)'; c.lineWidth = Math.max(1, s); c.beginPath(); c.ellipse(0, 7.5 * s, 9 * s, 1.8 * s, 0, 0, 7); c.stroke(); }
    c.restore();
    if (deep) guideBubbles(c, cx, cy, cs, now, 3);
  }

  /* ---------- The keeper's picker: tap a square, then what is there ---------- */
  var G3_PICKS = [['rock', 'Rock'], ['tall', 'Tall rock'], ['whirl', 'Whirlpool'], ['wind', 'Gust'], ['treasure', 'Treasure'], ['serpent', 'Serpent'], ['flyer', 'Flying serpent'], ['trap', 'Trap'], ['erase', 'Erase'], ['ping', 'Ping']];
  var G3_WINDS = [['wind-n', 'North'], ['wind-e', 'East'], ['wind-s', 'South'], ['wind-w', 'West'], ['back', 'Back']];
  function g3PickerFill() {
    var pk = g3El().querySelector('.g3-picker'), list = g3.pickWind ? G3_WINDS : G3_PICKS;
    pk.classList.toggle('winds', !!g3.pickWind);
    pk.innerHTML = list.map(function (p) { return '<button type="button" data-icon="' + p[0] + '"><canvas width="56" height="56" aria-hidden="true"></canvas><span>' + p[1] + '</span></button>'; }).join('');
    pk.setAttribute('aria-label', g3.pickWind ? 'Which way the gust blows' : 'Draw on the chart');
    pk.querySelectorAll('button').forEach(function (b) {
      var icon = b.getAttribute('data-icon'), cv = b.querySelector('canvas'), c = cv.getContext('2d');
      c.setTransform(2, 0, 0, 2, 0, 0);
      if (icon === 'erase' || icon === 'ping' || icon === 'back') {
        c.strokeStyle = icon === 'ping' ? '#a3291c' : '#3d2314'; c.fillStyle = c.strokeStyle; c.lineWidth = 2.4; c.lineCap = 'round';
        if (icon === 'erase') { c.beginPath(); c.moveTo(8, 8); c.lineTo(20, 20); c.moveTo(20, 8); c.lineTo(8, 20); c.stroke(); }
        else if (icon === 'ping') { c.beginPath(); c.arc(14, 14, 3, 0, 7); c.fill(); c.lineWidth = 2; c.beginPath(); c.arc(14, 14, 8, 0, 7); c.stroke(); }
        else { c.beginPath(); c.moveTo(17, 7); c.lineTo(10, 14); c.lineTo(17, 21); c.stroke(); }
      } else {
        var paint = function () { c.clearRect(0, 0, 28, 28); g3Sprite(c, icon === 'wind' ? 'wind-e' : icon, 14, 14, 26); };
        try { paint(); } catch (e) {}
        var im = g3Pic('chart', icon.indexOf('wind') === 0 ? 'wind' : icon); if (!im.complete) im.addEventListener('load', paint, { once: true });
      }
      if (icon === 'trap' && g3TrapHere()) b.querySelector('span').textContent = 'Take back';
      else if (icon === 'trap' && !G3.trapReady(g3.G)) { b.disabled = true; var wait = g3.G.trapTurn + g3.G.trapEvery - g3.G.turn; b.querySelector('span').textContent = wait === 1 ? 'In 1 turn' : 'In ' + wait + ' turns'; b.setAttribute('aria-label', wait === 1 ? 'The next trap is ready next turn' : 'The next trap is ready in ' + wait + ' turns'); }
      // A trap from an earlier turn stays where it is: it cannot be erased, and a second one cannot go on top of it.
      if ((icon === 'erase' || icon === 'trap') && g3OldTrapHere()) b.disabled = true;
      b.onclick = function () {
        if (!g3 || !g3.picker) return;
        var p = g3.picker;
        if (icon === 'wind') { g3.pickWind = true; g3PickerFill(); g3PlacePicker(); return; }
        if (icon === 'back') { g3.pickWind = false; g3PickerFill(); g3PlacePicker(); return; }
        if (icon === 'ping') g3Send({ a: 'ping', x: p[0], y: p[1] });
        else if (icon === 'trap' && g3TrapHere()) { g3Send({ a: 'untrap', x: p[0], y: p[1] }); pluck(523.25, 0, 0.04, 0.4); pluck(392, 0.06, 0.04, 0.5); }
        else if (icon === 'trap') { g3Send({ a: 'trap', x: p[0], y: p[1] }); pluck(392, 0, 0.05, 0.4); pluck(523.25, 0.06, 0.04, 0.5); }
        else { if (icon === 'erase' && g3TrapHere()) g3Send({ a: 'untrap', x: p[0], y: p[1] }); g3Send({ a: 'mark', x: p[0], y: p[1], icon: icon }); }
        g3.picker = null; g3.pickWind = false; g3Hud();
      };
    });
    window.UnwindI18n && window.UnwindI18n.flush && window.UnwindI18n.flush();
  }
  // This turn's trap, on the picked square (it can still be taken back).
  function g3OldTrapHere() { var p = g3.picker, G = g3.G; return !!p && G.traps.some(function (t) { return t.x === p[0] && t.y === p[1] && t.turn !== G.turn; }); }
  function g3TrapHere() { var p = g3.picker, G = g3.G; return !!p && G.traps.some(function (t) { return t.x === p[0] && t.y === p[1] && t.turn === G.turn; }); }
  function g3PlacePicker() {
    var pk = g3El().querySelector('.g3-picker'), cam = g3Cam();
    pk.hidden = false;
    pk.style.left = '0px'; pk.style.width = Math.min(g3w - 12, g3.pickWind ? 330 : 384) + 'px';
    var w = pk.offsetWidth || 300, h = pk.offsetHeight || 64;
    var left = Math.max(6, Math.min(g3w - w - 6, cam.ox + (g3.picker[0] + 0.5) * cam.cs - w / 2)), top = cam.oy + (g3.picker[1] + 1) * cam.cs + 6;
    if (top + h > g3h - 4) top = Math.max(4, cam.oy + g3.picker[1] * cam.cs - h - 6);
    pk.style.left = left + 'px'; pk.style.top = top + 'px';
  }

  /* ---------- Input: taps, the keeper's aim, zooming and moving the chart ---------- */
  function g3Pos(ev) { var r = g3El().querySelector('canvas').getBoundingClientRect(); return { px: ev.clientX - r.left, py: ev.clientY - r.top }; }
  function g3Aim(ev) {
    var p = g3Pos(ev), cam = g3Cam(), G = g3.G, lx = cam.ox + (G.c + 0.5) * cam.cs, ly = cam.oy + (G.c + 0.5) * cam.cs;
    if (Math.hypot(p.px - lx, p.py - ly) < cam.cs * 0.4) return;
    g3.angle = Math.atan2(p.px - lx, -(p.py - ly));
  }
  function g3Tap(ev) {
    if (!g3 || g3.G.ended || g3.cover) return;
    var G = g3.G, p = g3Pos(ev), cam = g3Cam(), x = Math.floor((p.px - cam.ox) / cam.cs), y = Math.floor((p.py - cam.oy) / cam.cs);
    if (g3.role === 'keeper' && G.phase === 'light') return;
    if (!G3.inside(G, x, y)) { if (g3.picker) { g3.picker = null; g3Hud(); } g3ToyTap(p.px, p.py); return; }
    if (g3.role === 'keeper' && G.phase === 'write') {
      if (x === G.c && y === G.c) return;
      g3.picker = [x, y]; g3.pickWind = false; g3PickerFill(); g3PlacePicker(); return;
    }
    if (g3.role === 'boat' && G.phase === 'boat' && g3Mine() && !G.boat.ready) {
      var path = G3.planPath(G, g3.plan), end = path[path.length - 1];
      for (var j = 0; j < path.length; j++) if (path[j][0] === x && path[j][1] === y) { g3SetPlan(j === path.length - 1 ? g3.plan.slice(0, -1) : g3.plan.slice(0, j)); return; }
      var dx = x - end[0], dy = y - end[1];
      if (Math.abs(dx) + Math.abs(dy) === 1 && g3.plan.length < G.steps) { g3SetPlan(g3.plan + (dx === 1 ? 'E' : dx === -1 ? 'W' : dy === 1 ? 'S' : 'N')); return; }
    }
    g3Send({ a: 'ping', x: x, y: y });
  }
  (function () {
    var el = g3El(); if (!el) return;
    var cv = el.querySelector('canvas'), pinch = null, drag = null;
    cv.addEventListener('pointerdown', function (ev) {
      if (!g3) return;
      audio();
      try { cv.setPointerCapture(ev.pointerId); } catch (e) {}
      g3.ptrs[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      var ids = Object.keys(g3.ptrs);
      if (ids.length === 2) {
        var a = g3.ptrs[ids[0]], b = g3.ptrs[ids[1]];
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1 }; drag = null; g3.aiming = false; return;
      }
      drag = { x: ev.clientX, y: ev.clientY, moved: false };
      if (g3.role === 'keeper' && g3.G.phase === 'light' && !g3.cover && !g3.G.ended) { g3.aiming = true; g3Aim(ev); }
    });
    cv.addEventListener('pointermove', function (ev) {
      if (!g3 || !g3.ptrs[ev.pointerId]) return;
      var prev = g3.ptrs[ev.pointerId];
      g3.ptrs[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      var ids = Object.keys(g3.ptrs);
      if (pinch && ids.length >= 2) {
        var a = g3.ptrs[ids[0]], b = g3.ptrs[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y) || 1, r = cv.getBoundingClientRect();
        g3Zoom(d / pinch.d, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top); pinch.d = d; return;
      }
      if (g3.aiming) { g3Aim(ev); return; }
      if (!drag) return;
      if (Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) > 8) drag.moved = true;
      if (drag.moved && g3.zoom > 1) { var cam = g3Cam(); g3.vx -= (ev.clientX - prev.x) / cam.cs; g3.vy -= (ev.clientY - prev.y) / cam.cs; if (g3.picker) g3PlacePicker(); }
    });
    var up = function (ev) {
      if (!g3 || !g3.ptrs[ev.pointerId]) return;
      delete g3.ptrs[ev.pointerId];
      var was = drag; drag = null;
      if (pinch) { if (!Object.keys(g3.ptrs).length) pinch = null; return; }
      if (g3.aiming) { g3.aiming = false; return; }
      if (was && !was.moved && ev.type === 'pointerup') g3Tap(ev);
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', function (ev) { if (!g3) return; ev.preventDefault(); var p = g3Pos(ev); g3Zoom(Math.exp(-ev.deltaY * 0.0015), p.px, p.py); }, { passive: false });
    el.querySelector('.g3-zin').onclick = function () { if (g3) g3Zoom(1.4, g3w / 2, g3h / 2); };
    el.querySelector('.g3-zout').onclick = function () { if (g3) g3Zoom(1 / 1.4, g3w / 2, g3h / 2); };
    el.querySelector('.g3-zfit').onclick = function () { if (g3) { g3.zoom = 1; if (g3.picker) g3PlacePicker(); } };
    // The usual footer and settings button, for this game.
    el.querySelector('[data-g3nav="menu"]').onclick = function () { audio(); g3Leave(startMenu); };
    el.querySelector('[data-g3nav="help"]').onclick = function () { audio(); g3HelpRequest(); };
    el.querySelector('[data-g3nav="levels"]').onclick = function () { audio(); var local = g3 && g3.local; g3Leave(function () { levelsSheet(local ? 'poems' : 'online', false, local ? 'light3' : ''); }); };
    el.querySelector('.g3-opts').onclick = function () { audio(); settingsSheet(); };
  })();

  /* ---------- The end ---------- */
  function g3End() {
    if (!g3) return;
    g3.endTold = true; g3.endAt = 0; g3Hud(); g3El().querySelector('.g3-news').classList.remove('on');
    var G = g3.G, fleet = g3Fleet(), homeN = G.boats.filter(function (b) { return b.home; }).length, won = G.ended === 'won', perfect = won && G.got === G.treasure.length && homeN === G.boats.length;
    // A won voyage first plays the fable's ending: the boat reaches the lighthouse.
    if (won && !g3.filmDone && lightOpen()) { g3.filmDone = true; glFilm('end', function () { glMessage(g3End); }, true); return; }
    if (won) [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { pluck(f, i * 0.12, 0.07, 1.6); });
    else { pluck(220, 0, 0.08, 1.2); pluck(174.6, 0.2, 0.07, 1.4); }
    track('guide3_end', { result: G.ended, turns: G.turn, treasure: G.got, sailors: G.lives, role: g3.role, local: !!g3.local, perfect: perfect });
    var head = '<div class="g-end"><h2>' + (perfect ? 'Perfect voyage!' : won ? 'Home safe!' : 'Lost at sea') + '</h2><p>' + (fleet ? (perfect ? 'Every boat is home, with every treasure on board.' : won ? homeN + ' of ' + G.boats.length + ' boats made it home.' : 'Every boat ran out of sailors.') : perfect ? 'Home with every treasure on board.' : won ? 'The boat reached the lighthouse.' : 'The boat ran out of sailors.') + '</p><p>' + (g3.local || fleet ? 'The fog has lifted: now you can see the whole sea.' : 'The fog has lifted: now you can both see the whole sea.') + '</p>' +
      '<div class="lsum"><span>Turns<b class="notr">' + G.turn + '</b></span><span>Treasure<b class="notr">' + G.got + ' / ' + G.treasure.length + '</b></span><span>' + (fleet ? 'Home' : 'Sailors') + '<b class="notr">' + (fleet ? homeN + ' / ' + G.boats.length : Math.max(0, G.lives)) + '</b></span></div>';
    var look = function () { closeSheet(); var bt = g3El().querySelector('.g-btns'); bt.innerHTML = '<button class="primary" id="g3Back">Done</button>'; bt.querySelector('#g3Back').onclick = g3End; };
    if (g3.local) {
      var bu = g3.bu, opts = g3.opts, solo = g3.solo, id = 'bu-' + (bu + 1);
      if (won && bu >= 0) { progress.done[id] = true; if (perfect) progress.perfect[id] = true; save('unwind.progress2', progress); }
      var ls = sheet(head + (won && !perfect ? '<p class="note">Find every treasure for a perfect voyage.</p>' : '') + '<button class="primary" id="g3New">New map</button><button class="secondary" id="g3Look">Look at the sea</button><button class="secondary" id="g3Levels">' + (bu === glIndex() ? 'Back to the Fables' : 'Back to levels') + '</button></div>', 'start');
      ls.querySelector('#g3New').onclick = function () { closeSheet(); openGuide3Local(opts, bu, solo); };
      ls.querySelector('#g3Look').onclick = look;
      ls.querySelector('#g3Levels').onclick = function () { closeSheet(); closeGuide3(); levelsSheet('poems', false, 'light3'); };
      if (ls.querySelector('#g3New') && bu === glIndex()) ls.querySelector('#g3New').textContent = 'Play again';
      return;
    }
    var s = sheet(head + '<button class="primary" id="again">Play again</button><button class="secondary" id="g3Look">Look at the sea</button><button class="secondary" id="g3Lobby">Back to the room</button></div>', 'start');
    voteWire(s.querySelector('#again'), 'Play again', fleet ? 'Waiting for the others…' : 'Waiting for your partner…');
    if (G.boats.some(function (b) { return b.left; })) s.querySelector('#again').hidden = true;   // someone left: back to the room to fill the seat
    s.querySelector('#g3Look').onclick = look;
    s.querySelector('#g3Lobby').onclick = function () { netSend({ t: 'lobby' }); closeSheet(); closeGuide3(); };
  }
