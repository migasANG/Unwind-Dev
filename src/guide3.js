/* Guiding Light 3.8: the rules, shared by the phones and the room server (there: guide5.js, the same file).
   One keeper and one captain, or online one keeper and two to four captains. The keeper (seat 0) has an empty sea chart
   and the lighthouse: each turn the beam shows the real sea for 7.5 seconds, then the keeper draws what they remember.
   The captains (seats 1 to 4) never see the sea itself: only the chart the keeper drew, and a radar with their own boat's
   coordinates, flares to pick up (never serpents: only the keeper can warn about those), and where the other boats are.
   Rocks are there whether or not anyone drew them. Gusts of wind come and go: a boat sailing into one is blown one
   tile further. Only the keeper's light shows them. Lives are sailors, and every boat has its own: a crash or a bite
   costs one.
   Treasure floats: the light shows it, even behind a tall rock, if the beam points that way. It is shared: any of it
   counts if any boat sails over it. A boat is home when it sails into the lighthouse itself. The voyage ends when no
   boat is left at sea, and it is won if at least one of them made it home.
   Flares: every captain starts with one, and finds more on the radar. Shot from where the boat is, a flare lights a
   circle as big as the radar's for the next lights (3, or 2 on Hard), tall rocks or not, wherever the beam points. It
   also draws a flying serpent to one of the circle's farthest squares. It moves 3 squares a turn, over rocks
   and all, notices a boat from as near as the others do (3 squares) and bites only on the boat's own square. It cannot
   be trapped, never leaves the circle, and is gone when the flare burns out. It waits out the turn it came. After
   one bite it flies off for good: a flare never draws a second one, though circles can overlap, each with its own. No flares before the first turn starts.
   Normal: fewer tall rocks, 4 moves, 3 sailors, serpents swim 3 squares. Hard: more tall rocks, 3 moves, 2 sailors,
   serpents swim 4.
   Traps: while drawing, the keeper can throw a trap, one every few turns (the room says how often: trapEvery). It goes
   off when the drawing is done, before the boats sail: a serpent on it or next to it (diagonals too) sinks, stunned, and
   cannot bite for 3 turns. It stays afloat for 3 whole turns, whatever it catches: every serpent already
   there when a drawing ends, and every one that swims that close while it floats, before it can bite.
   Fair play: serpents sleep through the first turn, so the first light tells the truth. A boat is bitten at most once a
   turn. A serpent that bit dives, comes up far from every boat and waits for the next turn. Neither it nor a flying
   serpent that has just come can bite before the keeper has had a light to see it. None surfaces under a boat.
   A turn: a captain presses Next turn -> light (7.5 s) -> the keeper writes (30 s, or Done) -> traps go off -> the
   captains plan up to 4 moves (3 on Hard) and sail (30 s, or once all are Ready) -> the boats sail, the serpents swim.
   Plain functions on a plain object: the server replays the same actions to check them. Timing is the server's job:
   it only lets a timed step end ('advance') once its time is up.
   G.boats holds every boat. G.boat, G.lives, G.plan and G.last always mean the boat in view (G.me): see look(). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.UnwindGuide3 = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var WATER = 0, ROCK = 1, TALL = 2, WHIRL = 3, LIGHT = 4;
  var SIZES = [11, 13, 15], SIZE_NAMES = ['Small', 'Medium', 'Large'];
  var PHASE_MS = { light: 7500, write: 30000, boat: 30000 };
  var ICONS = ['rock', 'tall', 'whirl', 'wind-n', 'wind-e', 'wind-s', 'wind-w', 'treasure', 'serpent', 'flyer', 'clear', 'danger'];
  var WIND = { chance: [0.4, 0.55], max: [2, 3], turns: 3 };
  var SERPENTS = [2, 3, 5], TREASURES = [4, 6, 9], PICKUPS = [2, 3, 4];   // by map size, on Normal and on Hard
  var SWIM = [3, 4];                // squares a serpent moves a turn: Normal, Hard
  // Rooms of version 14, and games on one device, are calmer: every serpent moves one square less (2 on Normal, 3 on Hard, 2 flying).
  var FLY = [3, 3];                 // squares a flying serpent moves a turn
  var FLYERS = [1, 2, 3];           // flying serpents out at once, at most, by map size, on Normal and on Hard (rooms of version 13)
  var NOTICE = 3;                   // from how far any serpent notices a boat
  var FLARE = { start: 1, turns: [3, 2] };   // lights a flare lasts: Normal, Hard
  var TRAP = { turns: 3, stun: 3, every: 3 };
  var CREW_LIGHT_MS = 1500;    // and this much more light for each player past two (rooms of version 13)
  var CREW_WRITE_MS = 45000;   // with more than one boat to guide, the keeper gets longer to draw
  var DIRS = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
  var RADAR = 3.5;          // the captain's radar: a circle this many squares wide around the boat; a square counts if its middle is inside
  var BEAM_HALF = 20 * Math.PI / 180;

  function rngFor(seed, salt) {
    var a = (seed ^ Math.imul(salt + 1, 0x9E3779B1)) >>> 0;
    return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function inside(G, x, y) { return x >= 0 && y >= 0 && x < G.n && y < G.n; }
  function cell(G, x, y) { return inside(G, x, y) ? G.grid[y * G.n + x] : -1; }
  function cheb(ax, ay, bx, by) { return Math.max(Math.abs(ax - bx), Math.abs(ay - by)); }
  function sailable(t) { return t === WATER || t === WHIRL; }
  function coord(x, y) { return String.fromCharCode(65 + x) + (y + 1); }
  // A straight line of sight: only tall rocks (and the lighthouse itself) stop light.
  function lineClear(G, ax, ay, bx, by) {
    var n = Math.max(Math.abs(bx - ax), Math.abs(by - ay)) * 3;
    for (var i = 1; i < n; i++) {
      var x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
      if ((x !== ax || y !== ay) && (x !== bx || y !== by) && cell(G, x, y) === TALL) return false;
    }
    return true;
  }
  // The tiles the beam lights when aimed at an angle (radians, 0 = north, clockwise).
  // through: tall rocks do not matter (floating treasure glints past them).
  function litCells(G, angle, through) {
    var ux = Math.sin(angle), uy = -Math.cos(angle), out = [];
    for (var y = 0; y < G.n; y++) for (var x = 0; x < G.n; x++) {
      var dx = x - G.c, dy = y - G.c, along = dx * ux + dy * uy, across = Math.abs(dx * uy - dy * ux);
      if (along <= 0.3) continue;
      if ((Math.atan2(across, along) <= BEAM_HALF || across <= 0.8) && (through || lineClear(G, G.c, G.c, x, y))) out.push(y * G.n + x);
    }
    return out;
  }
  function serpentAt(G, x, y) { for (var i = 0; i < G.serpents.length; i++) if (G.serpents[i].x === x && G.serpents[i].y === y) return G.serpents[i]; return null; }
  function trapNear(G, x, y) { for (var i = 0; i < G.traps.length; i++) if (cheb(G.traps[i].x, G.traps[i].y, x, y) <= 1) return G.traps[i]; return null; }
  function treasureAt(G, x, y) { for (var i = 0; i < G.treasure.length; i++) if (!G.treasure[i].got && G.treasure[i].x === x && G.treasure[i].y === y) return G.treasure[i]; return null; }
  function pickupAt(G, x, y) { for (var i = 0; i < G.pickups.length; i++) if (!G.pickups[i].got && G.pickups[i].x === x && G.pickups[i].y === y) return G.pickups[i]; return null; }
  function flyerAt(G, x, y) { for (var i = 0; i < G.flares.length; i++) if (!G.flares[i].gone && G.flares[i].fx === x && G.flares[i].fy === y) return G.flares[i]; return null; }
  function windAt(G, x, y) { for (var i = 0; i < G.winds.length; i++) if (G.winds[i].x === x && G.winds[i].y === y) return G.winds[i]; return null; }
  // The first step of a shortest route over open water (whirlpools are avoided), or null.
  function firstStep(G, fx, fy, tx, ty, avoid) {
    var q = [[tx, ty]], seen = {}; seen[ty * G.n + tx] = 1;
    while (q.length) {
      var p = q.shift();
      for (var d = 0; d < 4; d++) {
        var x = p[0] + [0, 1, 0, -1][d], y = p[1] + [-1, 0, 1, 0][d], k = y * G.n + x;
        if (seen[k] || !inside(G, x, y)) continue;
        if (x === fx && y === fy) return p;
        if (cell(G, x, y) !== WATER || (avoid && avoid(x, y))) continue;
        seen[k] = 1; q.push([x, y]);
      }
    }
    return null;
  }
  function reach(G, fx, fy) {
    var dist = {}, q = [[fx, fy]]; dist[fy * G.n + fx] = 0;
    while (q.length) {
      var p = q.shift();
      for (var d = 0; d < 4; d++) {
        var x = p[0] + [0, 1, 0, -1][d], y = p[1] + [-1, 0, 1, 0][d], k = y * G.n + x;
        if (!inside(G, x, y) || dist[k] !== undefined || cell(G, x, y) !== WATER) continue;
        dist[k] = dist[p[1] * G.n + p[0]] + 1; q.push([x, y]);
      }
    }
    return dist;
  }

  function tryMap(seed, size, hard, attempt, boats) {
    var r = rngFor(seed + attempt * 7919, 1), n = SIZES[size] || 13, c = (n - 1) / 2, G = { v: 12, seed: seed, size: size, hard: !!hard, n: n, c: c, grid: [] };
    for (var i = 0; i < n * n; i++) G.grid.push(WATER);
    var area = n * n, put = function (t, count) {
      for (var k = 0, tries = 0; k < count && tries < 5000; tries++) {
        var x = Math.floor(r() * n), y = Math.floor(r() * n);
        if (cheb(x, y, c, c) <= 1 || G.grid[y * n + x] !== WATER) continue;
        G.grid[y * n + x] = t; k++;
        // Rocks like company: a low rock often has a neighbour.
        if (t === ROCK && r() < 0.45) { var d = Math.floor(r() * 4), xx = x + [0, 1, 0, -1][d], yy = y + [-1, 0, 1, 0][d]; if (inside(G, xx, yy) && cheb(xx, yy, c, c) > 1 && G.grid[yy * n + xx] === WATER) { G.grid[yy * n + xx] = ROCK; k++; } }
      }
    };
    put(ROCK, Math.round(area * (hard ? 0.15 : 0.12)));
    put(TALL, Math.round(area * (hard ? 0.06 : 0.035)));
    put(WHIRL, Math.round(area * (hard ? 0.03 : 0.02)) + 1);
    G.grid[c * n + c] = LIGHT;
    // The boat starts out in the far half of the sea, somewhere it can still sail home from.
    var home = reach(G, c, c - 2), starts = [];
    var dock = function (dist) { var best = Infinity; for (var yy = c - 1; yy <= c + 1; yy++) for (var xx = c - 1; xx <= c + 1; xx++) { var v = dist[yy * n + xx]; if (v !== undefined && v < best) best = v; } return best; };
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
      if (G.grid[y * n + x] !== WATER || cheb(x, y, c, c) < Math.ceil(c * 0.65)) continue;
      if (dock(reach(G, x, y)) < Infinity) starts.push([x, y]);
    }
    if (!starts.length) return null;
    var s = starts[Math.floor(r() * starts.length)];
    // More boats start spread out over the sea, each somewhere it can sail home from.
    var spots = [s];
    for (var gap = Math.ceil(n / 2.2); spots.length < boats && gap >= 2; gap--) for (var sq = 0; sq < 60 && spots.length < boats; sq++) {
      var cand = starts[Math.floor(r() * starts.length)];
      if (spots.every(function (o) { return cheb(o[0], o[1], cand[0], cand[1]) >= gap; })) spots.push(cand);
    }
    if (spots.length < boats) return null;
    G.boats = spots.map(function (p, i) { return { id: i, x: p[0], y: p[1], plan: '', ready: false, home: false, lost: false, left: false, last: null }; });
    var fromBoat = reach(G, s[0], s[1]);
    var free = function (x, y, far, strict) { return G.grid[y * n + x] === WATER && fromBoat[y * n + x] !== undefined && spots.every(function (o) { return cheb(x, y, o[0], o[1]) >= (strict ? far : Math.min(far, boats > 1 ? 4 : far)); }) && cheb(x, y, c, c) > 1; };
    // Scatters things over the reachable sea, gap squares apart. The gaps close a little when the sea is crowded.
    var scatter = function (count, far, gap, bad, add, least) {
      for (var k = 0, tries = 0; k < count && tries < 6000; tries++) {
        var x = Math.floor(r() * n), y = Math.floor(r() * n), ease = tries > 4000 ? 2 : tries > 2000 ? 1 : 0;
        if (!free(x, y, Math.max(least || 2, far - ease), !!least) || bad(x, y, Math.max(1, gap - ease))) continue;
        add(x, y, k); k++;
      }
      return k === count;
    };
    G.treasure = []; G.pickups = []; G.serpents = [];
    var near = function (list, x, y, d) { return list.some(function (q) { return cheb(q.x, q.y, x, y) < d; }); };
    if (!scatter(TREASURES[size], 2, 3, function (x, y, d) { return near(G.treasure, x, y, d); }, function (x, y) { G.treasure.push({ x: x, y: y, got: false }); })) return null;
    if (!scatter(PICKUPS[size], 2, 4, function (x, y, d) { return near(G.pickups, x, y, d) || treasureAt(G, x, y); }, function (x, y) { G.pickups.push({ x: x, y: y, got: false }); })) return null;
    if (!scatter(SERPENTS[size], 6, 1, function (x, y) { return serpentAt(G, x, y) || treasureAt(G, x, y); }, function (x, y, k) { G.serpents.push({ id: k, x: x, y: y, goal: null, stun: 0, rest: 0 }); }, boats > 2 ? 4 : 5)) return null;
    return G;
  }
  function create(seed, opts) {
    opts = opts || {};
    var G = null, boats = Math.max(1, Math.min(4, opts.boats | 0));
    for (var a = 0; a < 200 && !G; a++) G = tryMap(seed >>> 0, opts.size | 0, !!opts.hard, a, boats);
    G.maxLives = G.hard ? 2 : 3; G.steps = G.hard ? 3 : 4; G.boats.forEach(function (b) { b.lives = G.maxLives; b.flares = FLARE.start; }); G.caught = []; G.snared = [];
    G.trapEvery = opts.trapEvery >= 1 && opts.trapEvery <= 3 ? opts.trapEvery | 0 : TRAP.every;   // rooms of version 4 never say: 3
    G.flares = []; G.shot = 0; G.flyCap = opts.cap ? FLYERS[opts.size | 0] || 1 : 99; G.crewLight = !!opts.cap; G.calm = !!opts.calm;
    G.winds = []; G.traps = []; G.trapTurn = 0; G.marks = {}; G.phase = 'start'; G.turn = 0; G.ended = null; G.got = 0; G.ping = null; G.pings = 0;
    look(G, 0);
    return G;
  }
  // The boat this player is looking after: the one G.boat, G.lives, G.plan and G.last stand for.
  function look(G, i) { G.me = i === undefined ? G.me || 0 : i; var b = G.boats[G.me]; G.boat = b; G.lives = b.lives; G.plan = b.plan; G.last = b.last; return G; }
  function atSea(b) { return !b.home && !b.lost && !b.left; }
  function phaseMs(G, phase) {
    if (phase === 'light' && G.crewLight) return PHASE_MS.light + CREW_LIGHT_MS * (G.boats.length - 1);
    return phase === 'write' && G.boats.length > 1 ? CREW_WRITE_MS : PHASE_MS[phase] || 0; }
  function trapReady(G) { return !G.trapTurn || G.turn - G.trapTurn >= (G.trapEvery || TRAP.every); }
  // How many turns a trap or a flare still has, counting the one in progress until it has done its work.
  function trapLeft(G, t) { return t.until - G.turn + (G.phase === 'light' || G.phase === 'write' || G.phase === 'boat' ? 1 : 0); }
  function flareLeft(G, f) { return f.until - G.turn + (G.turn > f.born && (G.phase === 'light' || G.phase === 'write' || G.phase === 'boat') ? 1 : 0); }
  // The drawing is done: the traps go off, before any boat sails.
  function toBoats(G) {
    G.phase = 'boat'; G.caught = [];
    G.serpents.forEach(function (s) {
      if (s.stun) return;
      var t = trapNear(G, s.x, s.y); if (!t) return;
      s.stun = TRAP.stun; s.goal = null; G.caught.push({ x: s.x, y: s.y });
    });
  }

  // role: keeper, boat (which one: at, 0 to 3), or server (only to say that a captain left).
  function apply(G, role, act, at) { var res = act1(G, role, act, at | 0); look(G); return res; }
  function act1(G, role, act, at) {
    if (!act || typeof act !== 'object') return { ok: false, why: 'bad' };
    if (G.ended) return { ok: false, why: 'ended' };
    var a = act.a, B = G.boats[at] || G.boats[0];
    if (a === 'drop') {
      if (role !== 'server') return { ok: false, why: 'bad' };
      B.left = true; B.ready = true;
      if (!G.boats.some(atSea)) finish(G); else if (G.phase === 'boat') allReady(G);
      return { ok: true };
    }
    if (a === 'ping') {
      if (!inside(G, act.x | 0, act.y | 0)) return { ok: false, why: 'bad' };
      G.pings++; G.ping = { role: role, at: at, x: act.x | 0, y: act.y | 0, n: G.pings };
      return { ok: true };
    }
    if (a === 'next') {
      if (role !== 'boat' || (G.phase !== 'start' && G.phase !== 'next')) return { ok: false, why: 'turn' };
      G.turn++; G.phase = 'light'; G.caught = []; G.boats.forEach(function (b) { b.plan = ''; b.last = null; b.ready = false; });
      gusts(G);
      G.traps = G.traps.filter(function (t) { return t.until >= G.turn; });
      return { ok: true };
    }
    if (a === 'advance') {
      // Time is up for the step in progress (the server checks the clock). Anyone may call it, once.
      if (act.p !== G.phase || !PHASE_MS[G.phase]) return { ok: false, why: 'stale' };
      if (G.phase === 'light') G.phase = 'write';
      else if (G.phase === 'write') toBoats(G);
      else sail(G);
      return { ok: true };
    }
    if (a === 'mark') {
      if (role !== 'keeper' || G.phase !== 'write') return { ok: false, why: 'turn' };
      var x = act.x | 0, y = act.y | 0, k = y * G.n + x;
      if (!inside(G, x, y) || (x === G.c && y === G.c)) return { ok: false, why: 'bad' };
      if (act.icon === 'erase') delete G.marks[k];
      else if (ICONS.indexOf(act.icon) >= 0) G.marks[k] = act.icon;
      else return { ok: false, why: 'bad' };
      return { ok: true };
    }
    if (a === 'trap') {
      // One trap every G.trapEvery turns, thrown while drawing. It lands on any square but the lighthouse.
      if (role !== 'keeper' || G.phase !== 'write') return { ok: false, why: 'turn' };
      var tx = act.x | 0, ty = act.y | 0;
      if (!inside(G, tx, ty) || (tx === G.c && ty === G.c) || !trapReady(G)) return { ok: false, why: 'bad' };
      G.traps.push({ x: tx, y: ty, until: G.turn + TRAP.turns - 1, turn: G.turn }); G.trapBefore = G.trapTurn; G.trapTurn = G.turn;
      return { ok: true };
    }
    if (a === 'untrap') {
      // A trap can be taken back on the turn it was thrown, and thrown again somewhere else.
      if (role !== 'keeper' || G.phase !== 'write') return { ok: false, why: 'turn' };
      for (var ti = 0; ti < G.traps.length; ti++) {
        var tr = G.traps[ti];
        if (tr.x === (act.x | 0) && tr.y === (act.y | 0) && tr.turn === G.turn) { G.traps.splice(ti, 1); G.trapTurn = G.trapBefore || 0; return { ok: true }; }
      }
      return { ok: false, why: 'bad' };
    }
    if (a === 'done') {
      // The keeper may end the light or the chart early.
      if (role !== 'keeper' || (G.phase !== 'write' && G.phase !== 'light')) return { ok: false, why: 'turn' };
      if (G.phase === 'light') { G.phase = 'write'; return { ok: true }; }
      toBoats(G);
      return { ok: true };
    }
    if (a === 'flare') {
      // Any time but during the keeper's steps. It burns over the square the boat is on.
      if (role !== 'boat' || !(G.phase === 'next' || (G.phase === 'boat' && !B.ready)) || !atSea(B)) return { ok: false, why: 'turn' };
      if (!B.flares) return { ok: false, why: 'bad' };
      B.flares--; G.shot++;
      var f = { id: G.shot, by: at, x: B.x, y: B.y, born: G.turn, until: G.turn + FLARE.turns[G.hard ? 1 : 0], fx: 0, fy: 0, gone: false };
      perch(G, f, rngFor(G.seed, 3000 + G.shot));
      // Enough of them out already: this flare draws no new one.
      if (G.flares.filter(function (o) { return !o.gone; }).length >= G.flyCap) f.gone = f.none = true;
      G.flares.push(f);
      return { ok: true };
    }
    if (a === 'route') {
      if (role !== 'boat' || G.phase !== 'boat' || B.ready || !atSea(B)) return { ok: false, why: 'turn' };
      var steps = String(act.steps || '').toUpperCase().replace(/[^NESW]/g, '').slice(0, G.steps);
      B.plan = steps;
      return { ok: true };
    }
    if (a === 'ready') {
      if (role !== 'boat' || G.phase !== 'boat' || B.ready || !atSea(B)) return { ok: false, why: 'turn' };
      B.ready = true; allReady(G);
      return { ok: true };
    }
    return { ok: false, why: 'bad' };
  }

  // Gusts of wind come and go at the start of each turn. Each blows one way and lasts a few turns.
  function gusts(G) {
    var h = G.hard ? 1 : 0, r = rngFor(G.seed, 2000 + G.turn);
    G.winds = G.winds.filter(function (w) { return w.until >= G.turn; });
    if (G.winds.length >= WIND.max[h] || r() >= WIND.chance[h]) return;
    for (var t = 0; t < 200; t++) {
      var x = Math.floor(r() * G.n), y = Math.floor(r() * G.n);
      if (G.grid[y * G.n + x] !== WATER || cheb(x, y, G.c, G.c) <= 1 || G.boats.some(function (b) { return atSea(b) && cheb(x, y, b.x, b.y) < 2; }) || windAt(G, x, y) || treasureAt(G, x, y)) continue;
      G.winds.push({ x: x, y: y, dir: 'NESW'.charAt(Math.floor(r() * 4)), until: G.turn + WIND.turns - 1 });
      return;
    }
  }
  function allReady(G) { if (G.boats.every(function (b) { return !atSea(b) || b.ready; })) sail(G); }
  function finish(G) { G.ended = G.boats.some(function (b) { return b.home; }) ? 'won' : 'lost'; G.phase = 'over'; }
  // Each boat follows its captain's plan, tile by tile. Rocks are there whether drawn or not: a rock stops the boat
  // there. Reaching the lighthouse ends that boat's trip. Boats can pass each other. Then the serpents swim.
  function sail(G) {
    var r = rngFor(G.seed, 100 + G.turn);
    G.boats.forEach(function (b) {
      var log = b.last = { path: [[b.x, b.y]], events: [], bumped: null };
      if (!atSea(b)) return;
      for (var i = 0; i < b.plan.length && atSea(b); i++) {
        var d = DIRS[b.plan.charAt(i)];
        if (!enter(G, b, log, b.x + d[0], b.y + d[1], r, 0)) break;
      }
      b.plan = '';
    });
    if (G.boats.some(atSea)) { swim(G); fly(G); }
    G.flares = G.flares.filter(function (f) { return f.until > G.turn; });
    G.traps = G.traps.filter(function (t) { return t.until > G.turn; });
    if (G.boats.some(atSea)) G.phase = 'next'; else finish(G);
  }
  // Can a serpent bite this boat now? Never on the first turn, and once a turn at most.
  function fair(G, b) { return atSea(b) && G.turn > 1 && b.bit !== G.turn; }
  function hurt(b) { b.lives--; if (b.lives <= 0) b.lost = true; }
  // Moves a boat onto a tile. False when its trip ends there.
  function enter(G, b, log, nx, ny, r, depth) {
    var t = cell(G, nx, ny);
    if (t < 0) { log.events.push({ e: 'edge', x: nx, y: ny }); return false; }
    if (t === LIGHT) {
      // Home: only by sailing into the lighthouse itself, not by passing next to it.
      b.x = nx; b.y = ny; log.path.push([nx, ny]);
      b.home = true; log.events.push({ e: 'home' });
      return false;
    }
    if (t === ROCK || t === TALL) {
      hurt(b); log.events.push({ e: 'rock', x: nx, y: ny, tall: t === TALL }); log.bumped = [nx, ny];
      return false;
    }
    b.x = nx; b.y = ny; log.path.push([nx, ny]);
    if (bite(G, b, log)) return false;
    collect(G, b, log);
    if (t === WHIRL) {
      // Spun away: up to three tiles in a random direction, stopping short of rocks and the edge.
      var dir = Math.floor(r() * 8), ddx = [0, 1, 1, 1, 0, -1, -1, -1][dir], ddy = [-1, -1, 0, 1, 1, 1, 0, -1][dir];
      log.events.push({ e: 'whirl', x: nx, y: ny });
      for (var k = 0; k < 3; k++) {
        var wx = b.x + ddx, wy = b.y + ddy;
        if (cell(G, wx, wy) !== WATER) break;
        b.x = wx; b.y = wy; log.path.push([wx, wy]);
        if (bite(G, b, log)) break;
        collect(G, b, log);
      }
      return false;
    }
    var w = windAt(G, nx, ny);
    if (w && depth < 3) {
      var wd = DIRS[w.dir];
      log.events.push({ e: 'wind', x: nx, y: ny, dir: w.dir });
      return enter(G, b, log, nx + wd[0], ny + wd[1], r, depth + 1);
    }
    return true;
  }
  function collect(G, b, log) {
    var p = pickupAt(G, b.x, b.y);
    if (p) { p.got = true; b.flares++; log.events.push({ e: 'flare', x: p.x, y: p.y }); }
    var t = treasureAt(G, b.x, b.y);
    if (t) { t.got = true; G.got++; log.events.push({ e: 'treasure', x: t.x, y: t.y }); }
  }
  function bite(G, b, log) {
    if (!fair(G, b)) return false;
    var f = flyerAt(G, b.x, b.y);
    if (f && f.born !== G.turn) { b.bit = G.turn; hurt(b); log.events.push({ e: 'bite', x: b.x, y: b.y, fly: true, ran: true }); f.gone = true; return true; }
    var s = serpentAt(G, b.x, b.y);
    if (!s || s.stun || s.rest === G.turn) return false;
    b.bit = G.turn; hurt(b); log.events.push({ e: 'bite', x: s.x, y: s.y, ran: true });
    respawn(G, s);
    return true;
  }
  // It dives, and comes up at least six squares from every boat (nearer only if the sea has no such square left).
  function respawn(G, s) {
    var r = rngFor(G.seed, 500 + G.turn * 13 + s.id);
    s.goal = null; s.stun = 0; s.rest = G.turn;
    for (var far = 6; far > 1; far--) {
      var list = [];
      for (var y = 0; y < G.n; y++) for (var x = 0; x < G.n; x++) {
        if (G.grid[y * G.n + x] !== WATER || cheb(x, y, G.c, G.c) <= 1 || serpentAt(G, x, y)) continue;
        if (G.boats.every(function (b) { return !atSea(b) || cheb(x, y, b.x, b.y) >= far; })) list.push([x, y]);
      }
      if (list.length) { var p = list[Math.floor(r() * list.length)]; s.x = p[0]; s.y = p[1]; return; }
    }
  }
  // The squares a flare lights: the same circle as the radar's, around where it was shot.
  function inFlare(G, f, x, y) { var dx = x - f.x, dy = y - f.y; return inside(G, x, y) && dx * dx + dy * dy <= RADAR * RADAR; }
  function flareLit(G, x, y) { return G.flares.some(function (f) { return inFlare(G, f, x, y); }); }
  // Open water with nothing on it: no gust, treasure, flare to pick up, trap or serpent of either kind.
  function bare(G, x, y) {
    var on = function (q) { return q.x === x && q.y === y; };
    return G.grid[y * G.n + x] === WATER && !windAt(G, x, y) && !G.treasure.some(function (t) { return !t.got && on(t); }) && !G.pickups.some(function (t) { return !t.got && on(t); }) &&
      !G.traps.some(on) && !G.serpents.some(on) && !flyerAt(G, x, y);
  }
  // The flying serpent's perch: one of the circle's farthest squares, away from the boats.
  function perch(G, f, r) {
    var best = -1, list = [], free = [], far = 0;
    for (var y = f.y - 3; y <= f.y + 3; y++) for (var x = f.x - 3; x <= f.x + 3; x++) {
      if (!inFlare(G, f, x, y) || (x === G.c && y === G.c)) continue;
      var d = (x - f.x) * (x - f.x) + (y - f.y) * (y - f.y);
      if (G.boats.some(function (b) { return atSea(b) && cheb(x, y, b.x, b.y) < 2; })) continue;
      if (d > best) { best = d; list = []; }
      if (d === best) list.push([x, y]);
      // On the circle's edge (every square 8 or more away has the dark next to it), over nothing at all.
      if (d < 8 || !bare(G, x, y)) continue;
      if (d > far) { far = d; free = []; }
      if (d === far) free.push([x, y]);
    }
    if (G.flyCap < 99 && free.length) list = free;   // rooms of version 13: an empty square whenever there is one
    var p = list.length ? list[Math.floor(r() * list.length)] : [f.x, f.y];
    f.fx = p[0]; f.fy = p[1];
  }
  // The nearest boat a serpent at x, y could bite: within three squares, and allowed by the rules of fair play.
  function preyOf(G, x, y, ok) {
    var prey = null, near = 99;
    G.boats.forEach(function (b) {
      if (!fair(G, b) || cheb(x, y, b.x, b.y) > NOTICE || (ok && !ok(b))) return;
      var d = Math.abs(b.x - x) + Math.abs(b.y - y); if (d < near) { near = d; prey = b; }
    });
    return prey;
  }
  function boatOn(G, x, y) { return G.boats.some(function (b) { return atSea(b) && b.x === x && b.y === y; }); }
  // Flying serpents hunt like the others, only over anything in the way and never out of their circle. Otherwise they
  // wander about. They bite once they are on the boat's own square.
  function fly(G) {
    var steps = FLY[G.hard ? 1 : 0] - (G.calm ? 1 : 0);
    G.flares.forEach(function (f) {
      if (f.gone || f.born === G.turn) return;
      var r = rngFor(G.seed, 5000 + G.turn * 31 + f.id), path = [[f.fx, f.fy]], inside1 = function (b) { return inFlare(G, f, b.x, b.y); };
      for (var i = 0; i <= steps; i++) {
        var prey = preyOf(G, f.fx, f.fy, inside1);
        if (prey && prey.x === f.fx && prey.y === f.fy) { prey.bit = G.turn; hurt(prey); prey.last.events.push({ e: 'bite', x: f.fx, y: f.fy, fly: true, path: path }); f.gone = true; return; }
        if (i === steps) return;
        var opts = [[0, -1], [1, 0], [0, 1], [-1, 0]].map(function (d) { return [f.fx + d[0], f.fy + d[1]]; }).filter(function (p) { return inFlare(G, f, p[0], p[1]) && (!boatOn(G, p[0], p[1]) || (prey && prey.x === p[0] && prey.y === p[1])); });
        if (!opts.length) return;
        var p = opts[Math.floor(r() * opts.length)];
        if (prey) opts.forEach(function (q) { var dq = Math.abs(prey.x - q[0]) + Math.abs(prey.y - q[1]), dp = Math.abs(prey.x - p[0]) + Math.abs(prey.y - p[1]); if (dq < dp) p = q; });
        f.fx = p[0]; f.fy = p[1]; path.push(p);
      }
    });
  }
  // Serpents swim three squares a turn (four on Hard). Within three tiles of a boat they hunt it; otherwise they roam.
  function swim(G) {
    var steps = SWIM[G.hard ? 1 : 0] - (G.calm ? 1 : 0), r = rngFor(G.seed, 900 + G.turn);
    G.snared = [];
    if (G.turn === 1) return;   // still asleep
    G.serpents.forEach(function (s) {
      // A stunned serpent stays down, out of reach, for its turns, and never comes up under a boat or another serpent.
      if (s.stun) { s.stun--; if (!s.stun && (boatOn(G, s.x, s.y) || G.serpents.some(function (o) { return o !== s && o.x === s.x && o.y === s.y; }))) s.stun = 1; return; }
      if (s.rest === G.turn) return;
      var path = [[s.x, s.y]];
      for (var i = 0; i <= steps; i++) {
        var prey = preyOf(G, s.x, s.y);
        if (prey && prey.x === s.x && prey.y === s.y) { prey.bit = G.turn; hurt(prey); prey.last.events.push({ e: 'bite', x: s.x, y: s.y, path: path }); respawn(G, s); return; }
        if (i === steps) return;
        var target = prey ? [prey.x, prey.y] : s.goal;
        if (!prey && (!target || (target[0] === s.x && target[1] === s.y))) {
          target = null;
          for (var t = 0; t < 40; t++) { var gx = Math.floor(r() * G.n), gy = Math.floor(r() * G.n); if (G.grid[gy * G.n + gx] === WATER && cheb(gx, gy, G.c, G.c) > 1 && !(gx === s.x && gy === s.y)) { target = s.goal = [gx, gy]; break; } }
        }
        if (!target) return;
        var step = firstStep(G, s.x, s.y, target[0], target[1], function (x, y) { var o = serpentAt(G, x, y); return (o && o !== s) || (boatOn(G, x, y) && !(prey && prey.x === x && prey.y === y)); });
        // The last square of a route is never checked on the way, so it is here.
        var other = step && serpentAt(G, step[0], step[1]);
        if (!step || (other && other !== s) || (boatOn(G, step[0], step[1]) && !(prey && prey.x === step[0] && prey.y === step[1]))) { s.goal = null; return; }
        s.x = step[0]; s.y = step[1]; path.push(step);
        var trap = trapNear(G, s.x, s.y);
        if (trap) { s.stun = TRAP.stun; s.goal = null; G.snared.push({ x: s.x, y: s.y }); return; }
      }
    });
  }
  // Is this square inside the radar's circle around the boat? (37 squares: the 7 x 7 block without its corners.)
  function inRadar(G, x, y) { var dx = x - G.boat.x, dy = y - G.boat.y; return dx * dx + dy * dy <= RADAR * RADAR; }
  // What the captain's radar shows inside its circle: flares to pick up. Serpents never show up on it.
  function radar(G) {
    return G.pickups.filter(function (t) { return !t.got && inRadar(G, t.x, t.y); }).map(function (t) { return { kind: 'flare', x: t.x, y: t.y }; });
  }
  function replay(seed, opts, actions) {
    var G = create(seed, opts);
    (actions || []).forEach(function (x) { apply(G, x.role, x.act, x.at); });
    return G;
  }
  // The tiles a plan would pass through, from the boat (for drawing the planned route).
  function planPath(G, steps) {
    var x = G.boat.x, y = G.boat.y, out = [[x, y]];
    String(steps || '').split('').forEach(function (ch) { var d = DIRS[ch]; if (!d) return; x += d[0]; y += d[1]; out.push([x, y]); });
    return out;
  }

  return { create: create, apply: apply, look: look, atSea: atSea, phaseMs: phaseMs, trapReady: trapReady, replay: replay, litCells: litCells, radar: radar, inRadar: inRadar, inFlare: inFlare, flareLit: flareLit, planPath: planPath, windAt: windAt, trapNear: trapNear, coord: coord, cell: cell, inside: inside, cheb: cheb,
    WATER: WATER, ROCK: ROCK, TALL: TALL, WHIRL: WHIRL, LIGHT: LIGHT, SIZES: SIZES, SIZE_NAMES: SIZE_NAMES, PHASE_MS: PHASE_MS, ICONS: ICONS, RADAR: RADAR, DIRS: DIRS, TRAP: TRAP, trapLeft: trapLeft, flareLeft: flareLeft, FLARE: FLARE, SERPENTS: SERPENTS, FLYERS: FLYERS };
});
