(function () {
  'use strict';
  // The itch.io demo is the same game with a few modes locked (set by tools/build-public.js with DEMO=1, or ?demo=1 while testing).
  var PRIVACY_URL = 'https://migasang.github.io/unwind-game/privacy.html';
  // Holiday event build: the full game until UNWIND_DEMO_AFTER, then it becomes the demo again by itself.
  var EVENT_ENDS = window.UNWIND_DEMO_AFTER || 0;
  var DEMO = !!window.UNWIND_DEMO || /[?&]demo=1\b/.test(location.search) || (EVENT_ENDS && Date.now() >= EVENT_ENDS);
  var EVENT_ON = !DEMO && EVENT_ENDS && Date.now() < EVENT_ENDS;
  // CrazyGames build only: their SDK is told when a board is being played and when play stops (menus, results, cut-scenes).
  var CG = { sdk: null, playing: false };
  if (window.UNWIND_CG && window.CrazyGames && window.CrazyGames.SDK) {
    try {
      window.CrazyGames.SDK.init().then(function () {
        var env = window.CrazyGames.SDK.environment;
        if (env === 'crazygames' || env === 'local') { CG.sdk = window.CrazyGames.SDK; setInterval(cgSync, 400); }
      }).catch(function () {});
    } catch (e) {}
  }
  function cgSync() {
    var sh = document.getElementById('sheetHost').firstChild;
    var playing = !!current && !ended && (!sh || !!sh.querySelector('.card.tutorial')) &&
      !document.querySelector('#glFilm, #glMsg, #poemEnd') && !document.getElementById('tapBegin');
    if (playing === CG.playing) return;
    CG.playing = playing;
    try { CG.sdk.game[playing ? 'gameplayStart' : 'gameplayStop'](); } catch (e) {}
  }
  var CALM_SECTIONS = [['First steps', 0, 6], ['Twins', 6, 12], ['Compass', 12, 18], ['Sleepers', 18, 24], ['Mirrors', 24, 30], ['Patient', 30, 36], ['Ghost', 36, 42], ['Phase', 42, 48], ['Red card', 48, 54], ['Reverse', 54, 60], ['Trigger-happy', 60, 66], ['Everything together', 66, 72]];
  var DEMO_TABS = ['poems', 'online', 'boarding'], DEMO_CHALLENGES = 3, DEMO_LEVELS = 3;
  var E = window.UnwindEngine, M = window.UnwindMusic, SETS = window.UNWIND_LEVELS;
  Object.keys(SETS).forEach(function (k) { SETS[k].forEach(E.prepare); });
  var SET_INFO = {
    calm: { label: 'Calm', prefix: 'L', title: 'Level ' },
    hard: { label: 'Hard', prefix: 'H', title: 'Hard ' },
    timed: { label: 'Timed', prefix: 'T', title: 'Timed ' },
    winter: { label: 'Winter', prefix: 'W', title: 'Winter ', season: true },
    spring: { label: 'Spring', prefix: 'S', title: 'Spring ', season: true },
    summer: { label: 'Summer', prefix: 'U', title: 'Summer ', season: true },
    autumn: { label: 'Autumn', prefix: 'A', title: 'Autumn ', season: true }
  };
  // Level numbers run on from one set to the next, so each set starts after all the levels before it.
  (function () { var n = 0; ['calm', 'hard', 'timed', 'winter', 'spring', 'summer', 'autumn'].forEach(function (k) { SET_INFO[k].offset = n; n += SETS[k].length; }); })();
  var SEASON_ORDER = ['winter', 'spring', 'summer', 'autumn'];
  var SET_FLOW = ['calm', 'hard', 'timed', 'winter', 'spring', 'summer', 'autumn'];
  var HEART = '<path d="M12 20.500s-7.800-4.700-9.300-9.700C1.600 7.200 3.800 4.200 7 4.200c2 0 3.700 1 5 3 1.300-2 3-3 5-3 3.200 0 5.400 3 4.300 6.600-1.500 5-9.300 9.700-9.300 9.700Z"/>';
  function heartSvg(cls) { return '<svg viewBox="0 0 24 24" aria-hidden="true"' + (cls ? ' class="' + cls + '"' : '') + '>' + HEART + '</svg>'; }
  var $ = function (id) { return document.getElementById(id); };
  // The settings symbol: a gear with eight teeth.
  var GEAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.27 4.80L10.48 1.81L13.52 1.81L13.73 4.80L15.87 5.69L18.13 3.72L20.28 5.87L18.31 8.13L19.20 10.27L22.19 10.48L22.19 13.52L19.20 13.73L18.31 15.87L20.28 18.13L18.13 20.28L15.87 18.31L13.73 19.20L13.52 22.19L10.48 22.19L10.27 19.20L8.13 18.31L5.87 20.28L3.72 18.13L5.69 15.87L4.80 13.73L1.81 13.52L1.81 10.48L4.80 10.27L5.69 8.13L3.72 5.87L5.87 3.72L8.13 5.69Z"/><circle cx="12" cy="12" r="3.3"/></svg>';
  // Less movement is the player's own choice (Play your way). The phone's Reduce Motion no longer decides: with it on,
  // bees, launches, new boards and whole backgrounds jumped into place or stood still, and the game looked broken.
  var reduced = false;
  // The size of the page itself. When an iPhone zooms in on a text box, window.innerWidth shrinks but the page does not,
  // so the board would be drawn for one size and shown at another: cut off, with taps landing next to the arrows.
  function scrW() { return document.documentElement.clientWidth || window.innerWidth; }
  function scrH() { return document.documentElement.clientHeight || window.innerHeight; }
  // iPhones zoom in on small text boxes and then stay zoomed. Pinching still works there with this set.
  var IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  if (IOS) (function () { var m = document.querySelector('meta[name=viewport]'); if (m && !/maximum-scale/.test(m.content)) m.content += ',maximum-scale=1'; })();
  // The on-screen keyboard pushes the page up and shrinks it. Once it is gone, everything goes back to its place.
  function settlePage() {
    var a = document.activeElement; if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.type !== 'range') return;
    if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0; document.body.scrollTop = 0;
    window.dispatchEvent(new Event('resize'));
  }
  function settleSoon() { [60, 350, 900].forEach(function (t) { setTimeout(settlePage, t); }); }
  document.addEventListener('focusout', function (ev) { if (/^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName) && ev.target.type !== 'range') settleSoon(); });
  window.addEventListener('orientationchange', settleSoon);
  window.addEventListener('pageshow', settleSoon);

  // One day on the lake. Sun height (percent of screen) moves with progress.
  var CHAPTERS = [
    { name: 'Dawn', a: '#f6d9cf', b: '#c9c6e6', ink: '#3d2f5b', twin: '#b83563', compass: '#0f6a79', sun: '#ffeccf', card: '#fff6f0', hint: '#e85d04', music: 0, mirror: '#1f6fd6', twins: ['#b83563', '#0a7d55', '#8f5200', '#5a3fc0', '#4d7c0f', '#0369a1', '#9d174d'] },
    { name: 'Morning', a: '#c3e6e4', b: '#e5f2d8', ink: '#123f4a', twin: '#c23c3c', compass: '#6a3fb0', sun: '#fff9dc', card: '#f6fcf8', hint: '#e85d04', music: 1, mirror: '#1f6fd6', twins: ['#c23c3c', '#a8127a', '#7d5200', '#2f6f1f', '#4d7c0f', '#0369a1', '#9d174d'] },
    { name: 'Noon', a: '#a9d8ef', b: '#e8f6ee', ink: '#10385a', twin: '#c0392b', compass: '#7a3aa8', sun: '#fffdf0', card: '#f4fbff', hint: '#e85d04', music: 8, mirror: '#1f6fd6', twins: ['#c0392b', '#a8127a', '#7d5200', '#2f6f1f', '#4d7c0f', '#0369a1', '#9d174d'] },
    { name: 'Dusk', a: '#4f4580', b: '#b4688a', ink: '#fff1e0', twin: '#ffcb77', compass: '#94ece6', sun: '#ffab76', card: '#3f3768', hint: '#ffe14d', music: 2, mirror: '#8fd0ff', twins: ['#ffcb77', '#ff9ecb', '#a8f08a', '#a9d4ff', '#c4b5fd', '#f0abfc', '#7ef0d0'] },
    { name: 'Night', a: '#111737', b: '#27335f', ink: '#e7ecff', twin: '#ffa6b8', compass: '#8ee8c6', sun: '#dfe6ff', card: '#1b2348', hint: '#ffe14d', music: 3, mirror: '#7cc4ff', twins: ['#ffa6b8', '#ffd479', '#a8f08a', '#a9d4ff', '#c4b5fd', '#f0abfc', '#7ef0d0'] }
  ];
  var SEASONS = {
    winter: { name: 'Winter', a: '#bfdcf0', b: '#eef6fb', ink: '#12365a', twin: '#b83563', compass: '#5a3fc0', sun: '#ffffff', card: '#f6fbff', hint: '#e85d04', music: 4, mirror: '#1f6fd6', twins: ['#b83563', '#0a7d55', '#8f5200', '#5a3fc0', '#4d7c0f', '#0369a1', '#9d174d'] },
    spring: { name: 'Spring', a: '#bfe6f5', b: '#a8d982', ink: '#143c24', twin: '#b83563', compass: '#6a3fb0', sun: '#fff7c9', card: '#f7fcef', hint: '#e85d04', music: 5, mirror: '#1f6fd6', twins: ['#b83563', '#a8127a', '#7d5200', '#5a3fc0', '#4d7c0f', '#0369a1', '#9d174d'] },
    summer: { name: 'Summer', a: '#8fd8f2', b: '#f7e3ac', ink: '#0d3555', twin: '#b83563', compass: '#5a3fc0', sun: '#fff0a8', card: '#fffaf0', hint: '#8a4b1c', music: 6, mirror: '#1f6fd6', twins: ['#b83563', '#0a7d55', '#7d5200', '#5a3fc0', '#4d7c0f', '#0369a1', '#9d174d'] },
    coast: { name: 'Coast', a: '#0f1736', b: '#26315c', ink: '#e7ecff', twin: '#ffa6b8', compass: '#8ee8c6', sun: '#dfe6ff', card: '#1b2348', hint: '#ffe14d', music: 9, mirror: '#7cc4ff', twins: ['#ffa6b8', '#ffd479', '#a8f08a', '#a9d4ff', '#c4b5fd', '#f0abfc', '#7ef0d0'] },
    autumn: { name: 'Autumn', a: '#e8b070', b: '#b5763c', ink: '#311705', twin: '#a01f4b', compass: '#2f4f8f', sun: '#ffd892', card: '#fff4e3', hint: '#0f6a79', music: 7, mirror: '#1f4fa6', twins: ['#a01f4b', '#14603f', '#2f4f8f', '#6a2fa0', '#4d7c0f', '#0369a1', '#9d174d'] }
  };
  // The alternative painted scenes share their season's colours and music.
  SEASON_ORDER.forEach(function (k) { SEASONS[k + '-alt'] = Object.assign({}, SEASONS[k], { name: SEASONS[k].name + ' - Alternative' }); });
  // Matchday is played on its own painted pitch.
  SEASONS.pitch = Object.assign({}, SEASONS.spring, { name: 'Matchday', a: '#5fc0ff', b: '#9ad94a', ink: '#0f3320', card: '#f6fdf0' });
  // Fowl Play's farm, Counter-Snipe's prison and Golden ticket's fair (event-scenes.js).
  SEASONS.farm = Object.assign({}, SEASONS.spring, { name: 'Fowl Play', a: '#8fd2fb', b: '#a5d153', ink: '#1f3a17', card: '#fffbef' });
  SEASONS.prison = Object.assign({}, CHAPTERS[4], { name: 'Counter-Snipe', a: '#143463', b: '#34647f', ink: '#eaf3ff', card: '#172a4c', music: 9 });
  SEASONS.fair = Object.assign({}, CHAPTERS[3], { name: 'Golden ticket', a: '#23237f', b: '#7a4690', ink: '#fff1d9', card: '#2a1c5a' });
  // Dark scenes (Dusk, Night, Coast, Counter-Snipe, Golden ticket) write in light ink: everything that picks between a light
  // and a dark colour asks this, so a new background only has to choose its ink.
  function isDark(ch) { if (ch._dark === undefined) { var v = parseInt(ch.ink.slice(1), 16); ch._dark = (v >> 16) * 0.3 + (v >> 8 & 255) * 0.59 + (v & 255) * 0.11 > 140; } return ch._dark; }
  function chapterFor(i, total) { return CHAPTERS[Math.min(4, Math.floor(i / total * 5))]; }

  // Storage can throw in private windows, so every access is guarded.
  function load(key, fallback) { try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; } }
  function save(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {} }

  var progress = load('unwind.progress2', { last: { set: 'calm', index: 0 }, done: {}, perfect: {}, best: {}, endlessBy: {}, endlessOpts: { hard: false, timed: false }, daily: null });
  // An older or partly written save may lack some parts: fill them in so nothing reads from a missing one.
  (function () { var d = { last: { set: 'calm', index: 0 }, done: {}, perfect: {}, best: {}, endlessBy: {}, endlessOpts: { hard: false, timed: false } }; if (!progress || typeof progress !== 'object') progress = {}; Object.keys(d).forEach(function (k) { if (!progress[k] || typeof progress[k] !== 'object') progress[k] = d[k]; }); })();
  // Levels that were remade (trigger-happy arrows, Nov 2026) lose their old moon, star and best time, once.
  (function () {
    if (progress.remade === '2026-11-30') return;
    ["L34", "L35", "L36", "L37", "L38", "L39", "H2", "H3", "H4", "H5", "H6", "H7", "H8", "H9", "H10", "H11", "H12", "T5", "T7", "T9", "T10", "T11", "T12", "W4", "W5", "W6", "W7", "S4", "S5", "S6", "S7", "U4", "U5", "U6", "U7", "A4", "A5", "A6", "A7"].forEach(function (id) { delete progress.done[id]; delete progress.perfect[id]; if (progress.records) delete progress.records[id]; if (progress.best) delete progress.best[id]; });
    progress.remade = '2026-11-30';
    try { localStorage.setItem('unwind.progress2', JSON.stringify(progress)); } catch (e) {}
  })();
  // Six levels per idea (Nov 2026): Calm levels moved to new numbers and keep their marks; each season lost its 7th level.
  (function () {
    if (progress.sixes === '2026-11-30') return;
    var moved = {"L10": "L13", "L11": "L14", "L12": "L15", "L13": "L19", "L14": "L20", "L15": "L21", "L16": "L25", "L17": "L26", "L18": "L27", "L19": "L31", "L20": "L32", "L21": "L33", "L22": "L37", "L23": "L38", "L24": "L39", "L25": "L43", "L26": "L44", "L27": "L45", "L28": "L49", "L29": "L50", "L30": "L51", "L31": "L55", "L32": "L56", "L33": "L57", "L34": "L61", "L35": "L62", "L36": "L63", "L37": "L67", "L38": "L68", "L39": "L69"};
    ['done', 'perfect', 'records', 'best'].forEach(function (k) {
      var m = progress[k]; if (!m) return;
      var copy = Object.assign({}, m);
      Object.keys(moved).forEach(function (o) { delete m[o]; });
      Object.keys(moved).forEach(function (o) { if (copy[o] !== undefined) m[moved[o]] = copy[o]; });
      ['W7', 'S7', 'U7', 'A7'].forEach(function (id) { delete m[id]; });
    });
    progress.sixes = '2026-11-30';
    try { localStorage.setItem('unwind.progress2', JSON.stringify(progress)); } catch (e) {}
  })();
  // A few trigger-happy levels were remade again when set-off arrows stopped counting as moves.
  (function () {
    if (progress.remade2 === '2026-11-30b') return;
    ["H5","H7","W5","W7","S4","U6"].forEach(function (id) { delete progress.done[id]; delete progress.perfect[id]; if (progress.records) delete progress.records[id]; if (progress.best) delete progress.best[id]; });
    progress.remade2 = '2026-11-30b';
    try { localStorage.setItem('unwind.progress2', JSON.stringify(progress)); } catch (e) {}
  })();
  // The background moved out of the Open Waters menu into the in-game button: everyone starts again on Default once.
  if (!progress.bgMoved) { progress.bgMoved = true; if (progress.endlessOpts) delete progress.endlessOpts.background; }
  // Older builds kept one best time for all levels on several boards. Nobody can tell which level it came from.
  if (progress.records) Object.keys(progress.records).forEach(function (k) { if (/^coop-\d+$/.test(k)) delete progress.records[k]; });
  var audioPrefs = load('unwind.audio', { music: true, sound: true, theme: 'auto' });
  // Music and sound start at 35% until the player moves a volume slider; after that their own setting is kept.
  if (audioPrefs.musicVol === undefined) audioPrefs.musicVol = 0.35;
  if (audioPrefs.soundVol === undefined) audioPrefs.soundVol = 0.35;
  // Every session starts on Follow the level, while music and sound on/off are remembered.
  audioPrefs.theme = 'auto';
  // How the game plays, set under Settings. follow: the view goes along with a sniper arrow to the board it lands on.
  // followMatch: the same for Matchday's tacklers. It starts as the other one was.
  var playPrefs = load('unwind.play', { follow: true });
  if (playPrefs.followMatch === undefined) playPrefs.followMatch = playPrefs.follow;
  function applyMotion() { reduced = !!playPrefs.less; document.documentElement.classList.toggle('lessmove', reduced); }
  applyMotion();
  var events = load('unwind.events', []);

  // Every analytics event goes through here. Connect a real service in this one function.
  function track(name, props) {
    var e = Object.assign({ e: name, t: Date.now(), level: current ? current.id : null }, props || {});
    events.push(e);
    if (events.length > 2000) events = events.slice(-2000);
    save('unwind.events', events);
  }

  /* ---------- Sound: everything is a short note. There is no drone, and silence is true silence. ---------- */
  var colors = CHAPTERS[0], audioUnlocked = false;
  var ac = null, master = null, dryBus = null, sfxBus = null, musicBus = null, duckBus = null, sectionBus = null, jingleBus = null, sfxDry = null, analyser = null, musicBar = 0, nextBarAt = 0, playingTheme = -1;
  var ARROW_SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  // Volume bars: each is 0 to 1, on top of the game's own balance between music and sounds.
  // Levels sit near -20 dB so players don't crank the phone volume (cheap Bluetooth earphones hiss when they do); the master limiter keeps the sum from clipping.
  function musicLevel() { return audioPrefs.music ? 2.4 * (audioPrefs.musicVol === undefined ? 1 : audioPrefs.musicVol) : 0; }
  function soundVol() { return audioPrefs.sound ? (audioPrefs.soundVol === undefined ? 1 : audioPrefs.soundVol) : 0; }
  function soundLevel() { return 1.2 * soundVol(); }
  function sampleLevel() { return 0.7 * soundVol(); }
  function audio() {
    if (!audioPrefs.music && !audioPrefs.sound) return null;
    if (!ac) {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ac = new C();
      master = ac.createDynamicsCompressor();
      master.threshold.value = -3; master.knee.value = 0; master.ratio.value = 20; master.attack.value = 0.003; master.release.value = 0.25;
      master.connect(ac.destination);
      sfxBus = ac.createGain(); musicBus = ac.createGain(); duckBus = ac.createGain(); dryBus = ac.createGain(); sfxDry = ac.createGain();
      // The end-of-level pieces: the Sound volume, without the echo.
      sfxDry.gain.value = soundLevel(); sfxDry.connect(master);
      // Recorded sounds skip the echo the synth sounds use.
      dryBus.gain.value = sampleLevel(); dryBus.connect(master);
      sfxBus.gain.value = soundLevel(); musicBus.gain.value = musicLevel(); duckBus.gain.value = 1;
      var delay = ac.createDelay(1), fb = ac.createGain(), wet = ac.createGain();
      delay.delayTime.value = 0.34; fb.gain.value = 0.38; wet.gain.value = 0.3;
      duckBus.connect(musicBus); sfxBus.connect(master); musicBus.connect(master);
      sfxBus.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(master);
      analyser = ac.createAnalyser(); analyser.fftSize = 2048; musicBus.connect(analyser);
      setInterval(musicTick, 200);
    }
    if (ac.state !== 'running' && !document.hidden) ac.resume();
    if (!audioUnlocked) {
      // Phones only allow sound once a real tap has started some. A silent blip inside that tap satisfies them.
      audioUnlocked = true;
      try { var blip = ac.createBufferSource(); blip.buffer = ac.createBuffer(1, 1, 22050); blip.connect(ac.destination); blip.start(0); } catch (e) {}
    }
    return ac;
  }
  var introMusic = false, guideTheme = false;
  function wantedTheme() {
    // Guiding Light plays at night by the lighthouse.
    if (guideTheme) return M.THEMES.map(function (t) { return t.id; }).indexOf('moonlit-coast');
    if (audioPrefs.theme !== 'auto') {
      var i = M.THEMES.map(function (t) { return t.id; }).indexOf(audioPrefs.theme);
      if (i >= 0) return i;
    }
    return colors.music;
  }
  /* ---------- Open Water's default background: each song plays once, then the scene fades to the next ---------- */
  var CYCLE = ['0', '1', '2', '3', '4', 'coast', 'winter', 'spring', 'summer', 'autumn', 'winter-alt', 'spring-alt', 'summer-alt', 'autumn-alt'].concat(DEMO ? [] : ['pitch', 'prison', 'farm', 'fair']), CYCLE_GAP = 2000;
  // The next one in the rotation. Secret backgrounds take part once they are open, and are skipped until then.
  function nextInCycle() { var i = bgCycle.i, q; do { i = (i + 1) % CYCLE.length; q = secretState(CYCLE[i]); } while (q && !q.open); return i; }
  // waiting: when the rotation moved on, until the new background is really on screen. Its song only starts then, and Next
  // Theme does nothing more until then, so list, picture and song can never drift apart.
  var bgCycle = { i: 0, gapUntil: 0, endAt: 0, waiting: 0 };
  function cycleWaiting() { return !!bgCycle.waiting && performance.now() - bgCycle.waiting < 8000; }
  function moveCycle(gap) {
    var now = performance.now();
    bgCycle.i = nextInCycle(); bgCycle.waiting = now; bgCycle.gapUntil = now + gap;
    $('bNextTheme').classList.add('busy');
    applyBackgroundNow();
  }
  function cycleShown() {
    bgCycle.waiting = 0; $('bNextTheme').classList.remove('busy');
    // Fetch the one after it now, so the next change is instant.
    if (cycleOn()) setTimeout(function () { var n = CYCLE[nextInCycle()]; if (photoSeason(n)) photoLoad(n); else if (EVENT_SCENES[n]) eventLoad(n); }, 300);
  }
  // Games where the backgrounds and songs rotate (and Next Theme can skip ahead): Open Waters, multi-board play,
  // Boarding Up and the challenges.
  // Moonlight's Shine always plays at night, so its background never changes.
  // Matchday has its own pitch.
  function roomScene(room) { return room.scene || (room.kind === 'football' ? 'pitch' : room.kind === 'sling' ? 'farm' : null); }
  function rotating() { return !!current && current.goal !== 'moon' && !current.scene && (current.mode === 'endless' || current.mode === 'poem' || current.mode === 'challenge' || current.mode === 'daily' || !!current.coop); }
  // Poems and challenges have no Rewind: Restart is the way back.
  function noRewind() { return !!current && (current.mode === 'challenge' || current.mode === 'daily'); }
  function cycleOn() { return rotating() && backgroundChoice() === 'default'; }
  function shownBackground() { var b = backgroundChoice(); return b === 'default' ? CYCLE[bgCycle.i] : b; }
  function cycleSeconds() { return M.patternSeconds(colors.music); }
  function startCycleSection() {
    bgCycle.endAt = performance.now() + cycleSeconds() * 1000;
    if (ac && audioPrefs.theme === 'auto') {
      if (wantedTheme() === playingTheme) { musicBar = 0; nextBarAt = ac.currentTime + 0.05; }
    }
  }
  function resetCycle() { bgCycle.i = 0; bgCycle.gapUntil = 0; bgCycle.waiting = 0; $('bNextTheme').classList.remove('busy'); playingTheme = -1; bgCycle.endAt = performance.now() + M.patternSeconds(CHAPTERS[0].music) * 1000; }
  function cycleTick() {
    if (!cycleOn()) return;
    var now = performance.now();
    if (bgCycle.gapUntil) {
      if (now >= bgCycle.gapUntil && !cycleWaiting()) { bgCycle.gapUntil = 0; startCycleSection(); musicTick(); }
      return;
    }
    var songDriven = ac && ac.state === 'running' && audioPrefs.music && audioPrefs.theme === 'auto' && playingTheme === wantedTheme();
    // The scene gets ready just before the song's last bar is over, so the fade fills the whole gap.
    var finished = songDriven ? musicBar >= M.patternBars(playingTheme) && ac.currentTime >= nextBarAt - 0.25 : now >= bgCycle.endAt;
    if (!finished) return;
    nextFade = CYCLE_GAP - 100;
    moveCycle(CYCLE_GAP + (songDriven ? 250 : 0));
    track('background_cycle', { to: CYCLE[bgCycle.i] });
  }
  setInterval(cycleTick, 150);
  function seasonSound(fn) { if (!audioPrefs.sound) return; var c = audio(); if (c) M[fn](c, sfxBus, c.currentTime + 0.01); }
  function fadeSection() {
    if (!sectionBus) return;
    var old = sectionBus; sectionBus = null; playingTheme = -1;
    old.gain.cancelScheduledValues(ac.currentTime);
    old.gain.setTargetAtTime(0, ac.currentTime, 0.18);
    setTimeout(function () { try { old.disconnect(); } catch (e) {} }, 1500);
  }
  function musicTick() {
    if (!ac || ac.state !== 'running' || !audioPrefs.music) return;
    // The intro has its own piece, written to its length; the themes wait until it ends.
    if (introMusic) return;
    var want = wantedTheme(), cycling = cycleOn() && audioPrefs.theme === 'auto';
    // Open Water's rotation: silent during the gap, and nothing plays past the end of the song.
    if (cycling && (bgCycle.gapUntil || (want === playingTheme && musicBar >= M.patternBars(playingTheme)))) return;
    if (want !== playingTheme) {
      // Fade the old theme out at once, including notes already queued, and start the new one straight away.
      fadeSection();
      sectionBus = ac.createGain(); sectionBus.gain.value = M.THEMES[want].trim || 1; sectionBus.connect(duckBus);
      playingTheme = want; musicBar = 0; nextBarAt = ac.currentTime + 0.25;
    }
    if (ac.currentTime + 0.6 < nextBarAt) return;
    var at = Math.max(nextBarAt, ac.currentTime + 0.1);
    nextBarAt = at + M.scheduleBar(ac, sectionBus, playingTheme, musicBar++, at);
  }
  // The arrow sound: a sine with a little triangle an octave up, through a soft echo.
  // While a tune is being written out, its notes go through a tap of their own, so it can be cut off at once.
  var tuneOut = null, tuneBus = null, tuneEnd = null;
  function pluck(freq, when, vol, decay) {
    if (!audioPrefs.sound) return;
    var c = audio(); if (!c) return;
    var t = c.currentTime + (when || 0), d = decay || 1.3, o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), g2 = c.createGain();
    o.type = 'sine'; o2.type = 'triangle'; o.frequency.value = freq; o2.frequency.value = freq * 2.001;
    g2.gain.value = 0.12;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || 0.2, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(tuneOut || sfxBus);
    o.start(t); o2.start(t); o.stop(t + d + 0.05); o2.stop(t + d + 0.05);
    o.onended = function () { g.disconnect(); g2.disconnect(); };
  }
  function noteFor(step) {
    var seq = tuneBase + step * 3 + (step % 2 ? 2 : 0);
    return 196 * Math.pow(2, ARROW_SCALE[seq % ARROW_SCALE.length] / 12);
  }
  // Each move is written down next to the note it played: which way the arrow left, and when. The song uses them.
  function tuneNote(f, dir, len) { tune.push({ f: f, dir: dir, len: len, at: activeMs, hits: collisions }); }
  function tuneSeed(c) {
    var k = (c.mode === 'endless' ? c.id : bestKey(c)) + (coop && c.coop && coop.room.seed ? ':' + coop.room.seed : ''), h = 2166136261;
    for (var i = 0; i < k.length; i++) h = Math.imul(h ^ k.charCodeAt(i), 16777619);
    h ^= h >>> 13; h = Math.imul(h, 1540483477); return (h ^ (h >>> 15)) >>> 0;
  }
  function thud() { pluck(82.4, 0, 0.22, 0.34); }
  // Two recorded sounds: the rescue voice (old 8-bit, 11 kHz radio sound) and a close sniper shot for a lost hostage.
  var SAMPLES = { woof: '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aaMCR7DSguS/XkT0mpmqqqqqqqqqqqqqqqqqqqoBRYVNkpY2SlmBUuSkTYpOHyI6eIlyURIyVMlIi5kiRhkBiATELhUXPIk2iFgmOnhUuZIUAoSgAhIYBGBQKQChKAUJTCShwKgFGoESlkTBwKgFFLIlLImDgU8JOWRKWRKw6yJSyJSR1onWiUsi6J1onaROhJ5ODRpVFMNJopioNCmKoru7///////////+xqYqimKNopiqWFMVQ7BAlFKSSgU9TEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/7gsSkg9RVGNYEpMvIAAA0gAAABFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/7gsRTA8AAAaQAAAAgAAA0gAAABFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVQ==',
    whale: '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',
    spout: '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qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqv/7QsTUg8mBWJRAgHIIAAA0gAAABKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqv/7QsSug8AAAaQAAAAgAAA0gAAABKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqg==',
    plunge: 'SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//tAwAAAAAAAAAAAAAAAAAAAAAAASW5mbwAAAA8AAAA3AAAn/wAJDQ0SEhYWGxsfJCQpKS0tMjI2Ozs/P0RESUlNTVJWVltbX19kZGltbXJydnZ7e39/hImJjY2SkpaWm5+fpKSpqa2tsrK2u7u/v8TEycnN0tLW1tvb39/k5Ont7fLy9vb7+/8AAAAATGF2YzYwLjMxAAAAAAAAAAAAAAAAJAQVAAAAAAAAJ/8KIbscAAAAAAD/+0DEAAAGNBcvtJGAAYuXa/cykAAAAAKAEASS7ggCAIBhguCYbkKycLAg6XeIHAhJ+IBoIOy7/+Xf9E+UcCH//w/yjv/w+AITmNAyQAQARCQgIQBF8QIO2wJoYjEJ6bisra5d7J+S/8UIwUUKdduZIUVJGfObfMrqI10kUZQb59A5FxO9pBvh/+xqOD7RmVk4Rn57OsqX3JY4NgiX9JsPqScGmnfsYodWpQEAJkYfrIX1hmxG8//7QsQGAIpYpWC9lIABPxUufPYMMJe9EMyON/ft/qUGk6WQWusIVsZEBGYJlScLyD5HKSrzh1GKiSaLBUknRyDbXaSj22+zNn9qb3VJsVIRd0EKZ9OlL1VcdWikCRDRaQwctEIQwZMlw1Vjw2WFpOKqNaNyy5A5s4gGEJgmD6dOAypJonUMXRECVnvT8+nMz53/zlDCCHDBlqhWROAiD4WFc000fNr+u5BSrqUDJERJQhAAJUvhTv/7QsQFgApIlXXmsGGBQZUv9PSMurgODzFGNyIWDM8JVrj/SHEKDEYG5kowaEm5kQjPF0slLDALKOjZVZ9cNbvQZB6XHrnpu0PamirbEncpS2UFaWWSNmpZoapKjEnJG0ECU3Jx+IFTIbYCScUjYcFciUTBiE46khgDDzcuS5rZQ3RkRgogC7elpN/lIjfQ0tt+//IHrkORTnh5l6oBOldgHjXJkRZHJKTf/7tKGqSfQAAACdGAkf/7QsQFAAloV3OnpMMBXY3u/MSNiJgJ8jJSgYKoDJ8nOrAo0Y6k4eWoysvDGtYvDsarNGiQLmg8DixYWAISGBUWOjaSgo9nm1VC122n9Pe5dNL1PerkgRSQ0lSAAEqW/QEIY7YDQQTU2Ege0ZgVLhlsavCFOgAKN0EzDmJwcY8+aBSTGnQQIA8Jh4uIz4QQZrConMscP54c8Gw+sUz5wkLjGvOyd75lvZF/96/obRJE5UQAAA3uoP/7QsQEgAoMfXOksGGBN4lvNMYMMioHVgNwGF1EuTkpMKn/NvyUZDSQWwMzMzQNhUOsgo8UuoiHabQjxMCjUANRZPGzTDOoLsxx+VdRxSy7mQZeUOgcCR2lGr99qSbbySIBJScHoJ3yWdCkfQ5EkKXRJHIdiyHxbxQYuvEDiskUAclcQ4KvAQLFRM4QIFAYBIGEIITAdKy/+h4+w89513r7dSXox9NevR3bFQ025YwAAS5e3jyYj//7QsQGAAo4ZXWnpGdBNJAtsPYYiKbEyozIBEgDaig2hWjsmlSY8vHBi9BMyM2OMS4Ok2GWKQlNiUQBlxkGwOGiqBVM+blaA8Pra5yRnNl3ZxV9bqfsRlZJKKx6yFWAAAUEBHAPE6isNEF0Qn+OWHTIAtpGn8uMRq6pNnEpJYxSsIpsk6bHm3VaOVahsyXjoGywWKg8oFAmDLjZlspfQmzX75Ja0dC30BiwmyQTIKpYWiIuDfFLb//7QsQHgIi0f2yIPMEJCxBuOPGZ0GNWJUGsHG6XDHGaGZ3ljwaxqbm6QG6iY+iYVZC0VwmvUWxTqVdBDhBwTKyQvy5Xcr/39S3f/+g5QJoxCCwGYE4iiXp6yeSacqwsR/4kZY7XOKSBI62GvdXAFLyYZtp+kYbPjbeotf9YULDzhkTActc9pAWQo8jeW/0VCranZAAAKlAaFPiSSnRamKHTWCJe30ckQUZU5GERSIyUSDwmDIJAmP/7QMQUAAgkTXWmJGbBHRFutMMNUIgZKETCZMaWcp2RJChGnucvTHV6xn/76MgJI2/SAACnMBMJh0DxNHInGpUKhOdHo0Eq1BNAomOx0pqcQuK5iKxUl8mR/1S7SHTMGUK2KZnHG75YaVHsZRfFUpp62+pqssoRqGZoAAAOUBoCM0ACZEkoHw5F85Wig4XKUbf3YbMqKDHNmfZ0VtpR4XH6yEis6AAklohwT9h+pu6to/RtWNJG//tCxCAAiPx9caawYcETDu2kwxkokb3dqf3LatYsrqFYCxLWFQ3Lo+EoRBLgQcetezHrduZJPj4OJMQSTZn+GmGMt5QzUC86OlAAHQXJGTweeoyL4u469VU87aw8t/b/HU0Bgl9EAAAFQDmLPEMsDUoLJ0VCodH5SSIiALu1JoGVW3PjmvAcZjOYyj4FqYnP0OqERXSpm45te1obFLzJ1m+h9P+xnZ+aupQYAgJe6F9QhPKE+kwr//tCxCqAiPCLbaYYbYEYFazU9I14z1wiQyR5BWbnVeJKQQkp8wqnTWJM0kSnpUzWOkm4UiKFCB4wcoHMeAyomuM86jLDzEgD5lWr9n7VBSSmQAAAKYwSC7jMVk0yRHpmrYgNnx8kJaAkoRAR9PwgMXoMhfBIQkzyDOhUKGhooTGBcVVcpp1+6iwBMnSi90hp0+7//OUXggoQpKCAABDFAPMvEIzHJWZoBsfrwnP7jQ8a8F9zD0jj//tCxDSACQR1baYYbEEABq48xhiYRQHFAEChkeGBKdDrHjrxwbDsmurs/ArC6Wt//9H9VCpxqQ6gAAFOUH4SD0VDIpF8rGLpBXmzGFr9LAFffc6Q7FUnVgtXENVvHCIfA8SlWm2oaHER5I0gk8jIOFh6vn9wYor/farUaoiolKIgAlzABQG8CQyAAMljJCiCyMkZKkAkmjkhj6hqKQ+ur02/gEYCExiMPWRFLfp3+i0z7XH6up5z//tCxEEACLxpcaYYbgEbhe68lIA5rO3//Prvevdz5ZYWC4AACAVFkricsKgqWLDpKOb58jysDMF2GYXqKoVRfayNLSxz0nCGzTlPp1zW+O72R1LlQdM8xYiCyRzUFEW7HJPfpm2uvIqqKiLDCAABcuBLDoBYG5RFouGAlJD0yPnWvQmlTJQq0uKIJnhCNDaA6YteLGwyH3E2heJd4OchabtCaQ4oVb1la3Ef/Uv31XkzV2gAAU3A//tCxEuACPSZaSYYVMEaBW58xLAAXQhVhWbIBibnMRnaI1oPCuzYozlrQrIzc3MvFUxmRhrMXHuS1JIZCiCDQptFRq0WvLKMFlWWb0Vf7eg9lpeAFSAF3AfopAkEAKI1BSS4mfEBo4pAFze4cGGRcGlVyhIMIgIDZA6RW9R8eCbgUtAKnNzDXvzVPV0MA7CdPto2qlEQ1GQAACXQTQwHESSQWjovnzhWXBdWNv0Rshie3aNxCOaB//tCxFUAiGBtcaYYTUEMiu30lIww4wl7wxkajD0wxxK7ngsRLFgILn1bD0g1qUV/UrEif9HcxKCexupWNK5gKSgTF7pWJ6ghMl5WiZODBcPfZXtVfs9sLRZyylakhGqbgoEQSVpnSwu3SLpSl8fRNBUrqAY1pJXgNa0TVTrx+5uutDrniAAATcBPHwcRqERabEgpKi6pVExsOP32Ks+SdEaOhybg5R2KlcjWIW6ioeBg+dGFVCoE//tAxGKAiSB/baYYawEXDS30ww2YDRSwmUi970PDLkrSbT9Dby36fpTJJWQA2KUZr0upM3pIA44ZLGECJSx5NG0wvZO3nnNFx1U5xUkybl7HoyzMVr4VYEX6Sm5Z46yryLT0UvWBnS5ZSp8a9tx+na9iaVSKO37aSERTalMWQU3eGoyBzF6M84gHHQGKQEA2aKDcFFrZ6UVGxjWWo4ZzQjYUJEaBGPFhR4JHUihprKk7XigDucz/+0LEa4CJMHNtphhsgTwR7PD0mIhO3o5X1syVaVqPvmn2N1KJNqogAAlKSQvp+jmLYQguVisP5svVIEIlKNRlCzoO6wY4ppANEgFMB8nApWF4fmx4x9pZxjWpO4Ur3WxllT/y5MKAU4PQbFLntPz1SXvmqm00lmSQSknIJgIGRiXSsWB3TAcYCg8ddEBMYNVfcbu3gdxh6OgvNc7FMxaoHADYipF6Gp53YCNrGjxOLlxYBw0A7fb/+0LEcAAJlFdz56RlgT6H7jT2DGoLY7EQTHSbXoRn4gMhVTX7UoXGOQZkBDEGAAAAp0F4e0MIyu1cnKz4yAmiB0KIDcRkUTxK5gw7IMtsID0T9HSfZzpuihzPrYhZsOe+llgeU5APphILsAzHtovJ/joDePv/raGTLKKW1W2UnYwAAClQhAoVAaCsYXFxyfnJbKkK8t1/IMDJmZOF8sy3TKDW057+3NJqk40WFQweLMHm0G2AZjH/+0LEcoAK7ItzpghyEUsQbTzHmUDB0jqRPTLlmbUXPel3/ckVYpKNGmEAgVAFYYAkbwKlIdRwNyocB2PxIagGzZyukaagudmJ7pEptWXIjyZGdEkTR20i8Rntp9lEyjHFGiyHVEi7tCRYJAMLOBdDiYL9lP9spSpjEjAoQxAAJU3JwqZC8GtB4QhLS8HIDETJW1LrtHlrDdrUMGtUGKHHEIdXc2t6YYyA+w40FCziJVovelmqxzX/+0LEbgCJyGdppjDBgTiQbLD2GCi7Fe9lvo4ZveN9PVQ/6XIkNFpjEAFOXgUqrhwRTLwPQmjo5etM2URfcFk3rs8qldb9cGCYAIGjABPPagSkUEaWCMoE3jx6x69SXlRBUTsjS2q67vpnWbSG5VVlA0ApUgAAKk4cEJcJCJIoLBvitOeY0LVD1U3p2Jhy7lewaFNEcxBMKxgHU0YhPJ3LBs0flsT2vnqKZY9rOeSa1dXpLCxEglf/+0LEcIAJoG1t5jBjwSyJrjzDDchuTaKQeQAAABdHh4pJRVbMR8JqciqUxqyEq7IMZ44h8MrmoS3AmDIwEobQhYQ0Wg23YGpxwaj44HUVBV58889q3sUuj0IvS2/098hRrdG3ZswAAXJgQxbGNJRMnSCpJZ0qKSJo+rCpMKkFHK2H6HspLt0o+jDNN0W8mR91fvMz3ps461kXUABpxk0xSlvffAGv7B1ujolVSvwBVwSLKqFCGk3/+0LEdQAJOM1t5gRVQSwQ7PTBDciP0+iGheY2FvWRVxZiKUhlLGHIYDiMeCp8coEDYSAAaeEUD6mpCZojUnc7Vdpq3OIBJ5oiv3ImUuofU+iUtN+kAAAuUcgBwKRPJrwliI6GUI+9MIKTYq0bEjNpGyEtDKERmpo2OYgEJERO5h8kTF7qXLEDfLoQT6LIGseggp37F9gIGEBirNF+PwtDdPPa8pWNQjRkNimLsk2ERbHGUEIZ5UH/+0DEe4CJEKttpgxPgSIIbXTzDYhHyDj9sEApAZyQIYW2QDDgnaPubWoJSwqwomAAkhIbHtHtFWMYiLCp+z5FjRKdRIABSEhTGA8hUWRBInHyIxH0RtRj7CQoIGakZYSDzB6HTzHkigQSlZ1oopz2CRa4keXquFHoSgTD02f/6zRy5YEc+Tvos7kwhmRqxgAAALe5VJJXXnpNLQxIgwQDLIWOBNVnQbXur+7W3iodbq5h0KgnhP/7QsSDgIh8Y2umJGcBM5OsLPMNeAvJi4CcZWteii9Dd4TMiJjXi739t/d4AGLQ1Err8XchUxJTSEAAACncKCKMDIPiAERCwAyqYYPOA2J3KwVSXJA44w7nUKrkaA7IZFgihqgUDh0FjYGc3Gnw2FHblim9LaF4cDIFFEIc5rcqu5djKkyWnSQAAE5gwTpqZEAK1YiAk0XkRaaMr+sgoZCmGFRx4I3DA/JNQhp1asgMzFuEZVhsev/7QsSMAAlMP2+mCG5RLYqtPMSY0IhNJhEeIBYgxggdD5ACtdYum3RrRy2MuKhCneqDJiFXQAAAJTvAY6IxoGwUBODzLQUHnGBzO5ObFj1QMoyEmcGThmCVRtw0syJa1zz2rRGHcFWxyUpSMkrLnmN2Im6O+pvxu5XkDsfh8dzOiWc1ILeDBGEkYjiXE4+FkxMCwtK603tMjD63rmdUlKLuxqlAzB46JzZEcZDjwGERWA0kzw0Dtf/7QsSSAAngaWnkiHBBOY6s9GYMMHZXiISvk0en6e7QPlRe5ukU+ILLQAAABVxSHc9CsPuHoAAGJ4ZNgAlY94xMzNLnCTZ0TDUUIs3DJ5VqCbhDUqtQwfIINNHoLpc77fS+9/60dn7GpIc710KrVr7JBWIBUgTIDg8E07PBQEKAuMwGZA1AG+OflQvY8GoRt3yGInH602ZT1KVxrPw/bl2e0h3eVWYF60G8XXKi9Brnz88px7+S9v/7QsSUAInUl2XkjFEBIYss9MMNwCbREKxgAAFOfFwPUwJREkjkIwHhR1KsqOhEJDjPRTjPGIkp7UhmTKyUAGD6wLnQgfIkgziEHwmrKybyVzeOTb3e5JH20EHA7A5FQ7FA79drRU0SIBJJMTB0oWpj5VCtXl0sxxuk6I2+H8MGaMoUQdOmkh5waY8TKIUDiw0DEkrE7TTFE2D59DQFF6kiAio9JMkBdn/nq/+VA0vKYCXVhRBCIP/7QsSZgIkwfWOmGGuBIRKsdMMNeAAFYmLbTKIdH+gLlANy6CJMQAu/SUNTmnzryYnp1r3TEVAZbMkZpVyOIGpSiUVWVVIUyqTogxJYWWpFh7MvFB92pFfnP7tNwICjAXAiAZkfyG6PJoDEDDIMzwxLIUlR2MfjEfBcaiinit1pTLc42oiWMek3OoomHHnhCQNnxJWNDZQqLCJzzC3aL7MQSYrfWRkUKuygjaAAAU3suUdBOpOtC//7QsShgAm8Z2WmYGhBOQWutPSZhqVxVjneJRRSMw4k451m1peYY+CkjKKNBMdgWVw0xOprupU7SuGI2EFC1LCJZKJuND9K260+6z8UcdGCrZ6ljP0fMgKIhSbHAlh2sbIhBPiugD+yJGmjGmKOxsMODRI6ogm/ZUcmgkJnVBcgH1sWLChk0xLDjkajZiWSGAEWvU9aVb+7tNq5pz/JaWVEIRkgAAgqXBIOggIxqQlDDwmqD4OE8v/7QMSkAIlUj1+HsMhBLg5r8JYYKCC1rnGQsPI5KYQypfnbCDyBYQc4qNISAwCXnlRR44OKchSy5IJiqnudegWcHMZntJ61tjJCIIhVAAATkFJHMAohNIlOK1OHUcrWjm94u62ognjYyNTB5sis02CqhRRE+AarIhuV2EMdZBag5Ac8TCIqsCBiPEhDUreixANdH/1tWmqwJBNkAAlJuLwuQwtQNCYfxIJMBgLievJ187jzalcr//tCxKkAieyLY6eYbIEmi+y0ww1YLcvkIv85z7uYYuECCih2kZWiDSSgssAmwYc/Gku5yAWaCkXK6yjVdn2J2E6PauwtA9oEEpNwLalgPAs8SiymEZgvgwn+L558VVsDLPWe6tHNNeRuoOZz/S+hrPW+7xdZcszVOh9X0mOZStp405Q8Bj+T7/l7aKEVyiAGRAAAKeEYmpB6Vh8TsTiCfF0Uh5QKqiw79COFbykQc6QLpGND4KLB//tCxK2ACZhlZeSYaoEyEWuw8w3gx6DYPjRpNY9IFAKWuXop/Clu9jrPs1FlsWtL1PtrskAjKGQSAVJuGZQYU5wAGRSXGRWSCIwuEAYFSu6gVcYUtaKpVr3JuRWtMvfbSEKLfv+n4lCWLYkE9gntWsXGLaBFaGPma12rgI8r+6hCe3MRWWQyGpd+K83R4EyGMXNcskJM2OlpojrgrxlEMFPdjeyLz+W0iDi1yijZi9lNyJSP85nK//tCxLGACahvZ6YYTlEkm+10wYpq0kLm9K6X379d3ttyKJJaa+6Tqvl+qiHAAAWQQABvJyCHmHCqlWOF0rT+QpOSAXAZM4/rQZVu5tSqaF7I5rZU4d4JA+DLC4KAAPAIVDAkcQ3vEyRJa1+/MXb7riffTv01qAAOQACSKgaisPwjF4ijiSIQRGqRBhiTHwmadOSgJxCkqTQPWKYuRgsatYp3vKHknJqXB+rNTqe7dL+a2qeACD2u//tCxLcACQBjYaYYbAE2kmz89IzgB5Z9U8qK702L/poAAUADW/6GH4LGoeOCE6DZMRqnUSr9zXOSKUYrQuF5yQSVhYEIIghI+ReIYHYspi0kicMr2fAZBJr2kiQ7OkFOa4y+M2o+pfSqwAcAAKsdjztJlmYg1zjfG5Io0a1VFW8PT4yBXh2Wkl8go7B4wiaLpRjBjwt1MCynMnZlmQ+bbSkGSh4FQXNJNsNdFvpcQABCjAAonSC4//tCxL0ACYhha+ekZskki+v495hYWmEap0INwHhsyEteIwUUO3isJYiuP8fAYlclashiNNIxz3lmiQYzfjFjVBsS3E2ENg1ca9jHu/4t0Hlu9dW1gARAAAUGOAuF5pEqH0XhtBUCYHguFmgQ1Jmw9FPLmjBxI+2GHNYwYwrGZ06p4ocbnXm1TAUxVq9Fdrnp0Uw5sRq6aJNUABdiEkFO2hIWvokzxUEHZiteGihRM2fKNxED1gEN//tCxMMAyZCZV2YZK0EikOrQ9JigUuqGpiUUW7bew47FFrCoql1AwLMFqhlIq1rXyqUIRgyRO3Cw5u/0rdZCn9JVW2Nh+Lsk5fy2GCVQCIFg08RMQccxTBA018U2jTnakoi3eGtWk3iqqx6gAsyoPqIPBY+kaI1Hrf7FPrQr/FqTFgYF0QAATgoofyeL+GaJQzxwj0oQjHQcBSAskOtGDKtpMlQyLeEKBV65ZuYIwg4MrAkTw48P//tAxMkAiIiRVww8xMEbj6s49JjgqOrKLoNzhJrCQVcpDOn//X616AATbAABTtGT3yYFQvTnWToGaXVgKdlVIImendqLpll5NFtB4kJvYrGICGiXzH34dzXR8/TDZl/258u3sTrmqltWPBdUpbTcvVKYh3xeb9IpXfqb3f/fQiT4SAClLgyNCoUB3EIRBKwSB5kETrh5HBS0KUqggxuIDRCZUB6kfBDGREEITmQKsyZTqZchzPX/+0LE04AIgHFbhj0DAR8LbHxnjDA8rGpIdueRp5hvWeAkyosVlt16sigba0/LqoQAADdREABJzCVSzl2HuWwcyIAsSmx4LDB8ZYmsvWQkNCgN0GYicHTUQx1TKmE82NhdLhZqTYcNosLsPMg2m55YsWIrttw4CuLoPa6V2NUePABStfgICzQIALdwo3q0n70ZjAfwULhZQCLaINTytUglTq9QhJEp/smLChcNMLGxswIygkDEQvP/+0LE3oAIjHF5h6RncRyMq/T2DUgE2kJ0wk5UWrbKn+tNyLaFX8Ogosjp6LEQXmkAVg7CJYOQIiGsNi0VTEsg2HYPCiS07JlcKh1FZdAcsNEBBvRIhLZi6qkqQnK3jbeRkggpXFCeFvZ55svlO7CyLDi6oytA6Ylb7GoISHay2Y7aMeSRBScGGo2BpK4TCqExFKgokVfEgWvkDWJDhsIFr8MVVd0K/TRLMwsEMVGCkQLHKhoMJOD/+0LE6YAK0JVZp6RsiUaZK7TEjRjiR1Z1p+RVqqZ//SrSkW0VeQMFWEESCU5MIJ2mCLuMD8AMnAktKwtFq8rmpwQ0rzpnYIJwNSgMegw6UhhVCsHNUcRCKhyMF33pM7lQ4LCcQoGA6WihlkoJRIZQQW5YoMqoNSbHP8DrKNbV5ZNiQX1YIASlwmqEKiieFQ5Ib5gKy0LEnADpqkEyN0xJ612ktg4ZENosEgSGsMvTix0JFSFz1xv/+0LE5gAKhHNb57BlQSuLK7T0jOB7UIetiT710s2AeKdvtEOimjqV6EBnjAABcvFlpfK0AkgmB2AQSySQRLZ2UVblJ1PSEm6swqC9qQzgjRHbsjEhzsh0ms27mmvQ3lZG2EPFngUAnTgZPpMTOBmX4ohXOKS46BlzroxbKZgiWwgAQXLhFISb5RI9cH+mWlCzPKZNYPhGKYQACEHq5mjjlnhBjSYPMQVDVyEK3xss7f41+5EX3XP/+0LE54AKkNVhZhhusRePK7TBieDU6Vu2f6VkaEHSYlnnVBMXFHMcd35yXUsqWffSscTmqQqqwaGg2hBMJYgkErsHYeh40Vzz2k/H4DAoKkHPSoybcONkAERMnWuixE0ITewcwWrajWfdQ1Dr6v/kg6hz0Y9VEkA5UgABSl4ywGCLKykmJc9eI9SsSjYYTKp05SB4hcCF4U90ixwzOezuQotSC9Z6pELhNftqpJmZ5mtzJbnYSN//+0LE6wALfI9Z57BjgSGIq3THmUD7aEfGeVe0z+bSu1u8/S/7+eMF3HFIeWc7TWdlNmllRNttiD5JkcpO0XGV0sRMMgnTLySfGTjTCY1QXPh3nmhhNTBGcKcsJy2pXP7mlJpcwynJ1tUxhc2kaYWkUml//1qqU+pciJ9tgABS4fRdxun6f5wsqGISjzkO7SwmXKLXBx4sMyJ4STWkd0uGsNBqMhjUCFNw0U1ZgAKpzhk+SfzP51b/+0DE6YAKdLVZpgxRAV0aqvwnjDA2uTwm87DUPLDGsaLIUxgdih8Rbs32Q/kGrfePuj9xVUiQJygAACnRLkgUPgITkIJgICQbAklSBokRUtbNCVZawysFBFF2DirqOZQMYSFKxniAgEUSSbcetSvhoWWi51rPqb14/bsT0EwkIFBAJAJctHbTqPg4znZCZl6eIpnOxCH6GsN3JoWrLGDlJOKShQKLaOcSUUs1xIYGRDBaIY1cbP/7QsTkgAiALWeApYAxbqRqPPMNyJ4WU+xm8voxx5x+ZqpdkW/DgzhU0UQhBc6lg0Wamgj6Pmk9JF5oEApygfQfZYTJRyHJkK2hJKQ2VjgL03w5E5A07FCEqCWDEowYVTeOxIS5GxrVhy9hdSGzYXHPekCnx+9xpYyZ1X64SFVo6XZG360rNQfCVM03ijMBsWUqo5TRWbK5pXbjR9ejymVuKVIr0alXxIlGcc2kNwExtASVjfHfrv/7QsTlgAkgm3HnsGVxeRlpNPMN4c8sZezs4uLIXG8aZlqF/dc/ikGAASH9ZE3IwARaQrU5C7ktI2rbBbS6VFWYUq1aOpJLw8wKSUrElSsYRHRkNReX8lHXzt5LV3aRtGKKBlg8MYdc38hIt6zYlusR9LI73uxrlgwRAKodAZiBhz9x7uAJqlcGJNGi9MXISOKyIIW1cFTW8hWbFzo7AeUJZScZQsMCQhBk2jTOEwiAzMuXKkH8Wv/7QsTigAj8eUmkJGPBa5sovPQN4HOLT6BpoWKkWECrGOMCUzO+0sRnqgQ+GoaVACloWgEDQwFtaC4S7SX0NWyY9OLyolH8kNhPhHD0vjwNhxuZi8fzEOxoPwMioOFwNsQCobLMswIcHoKRTOZDwRK3DgLtXvyqhx7Ss7xgVbZAbm4EibYk1S2sGhcxgabBt1W2/ETWP2qe8sWwlEjEkRjICJZTWKCAHpiYDsFyopqyocR4JxLskf/7QsTiAAlAl0WnsGdBHYvqsPMNz2DwoqdwdBOqhJNAeB4LhITFH1TItyX5yPraBSx8JyEXFCLHUKbidg9J7XtxqBc4UymmLxsFEYglUfw5ACLA/JCunEqFXCfBKZn8SU+EE4f4pNtJrQBVF1hnRK6O0XkVXw9SjWqperUrchTQmIW/SJARQKNmTtBcD8wMMo2pjW43ShkPxILZ2OIWFs9OUAnPD4FqUSCbwInxbKp0LzA5XpFqiP/7QsTqAMuwyy7MMG3BGw9llYYlCAsHJGTJbv33FGKMoOgcqyZRuQIcqAKb2+nVtgnEkdwAwOL2Q7D25Oi+M21sR+xwFOtgpnpMN4Zx3avVySAYhOhoyWEwjFj6TdLLvvZbUy32I/o+Mp17/6wAAS493bUVL2t0U3JBQYmKjayJkOFpBPXSImmpRGhEhfrAIuNWGCc6QjR8mJJs/UgqgI0UtOlCcALY07UsUaF1rROmXpq1OsZ/Rv/7QsTogoqcoyIsMM2JOBBkFYYZsCLRzSqXKQqhtKur6VOSxweCLJTuCXkL7A3UYS+CAMPgJ0oMZTHcBSMSnKAeLi6lMBXGQ7RqDZ0fBEyOjgHIUzyIuDSSjLldJOk2mriXyDxdYTYOafL08bV7P+r3//d/VACiU25f3i0RynOwJMft1QbD687IHK51+I1mjlTWiXhjxtnwEwmBToNGnbF+q7sb69eLf1ouZ23e5bUa0+4CVcrsO//7QMToA8nsoxwMMM2BOZIjQYYZsDKDQdtVBE5PNe5a6LDE6tW161WNNGzi+Yo3C20YlInIj4rOj7AyvT9EYrrHypcfbIVRDQzDzM+3CsOBVIRFxAKnWueQ7QqlAuNH3tXdnSsSpCs0sUosLKJEHMhxNrupc5dMrdIIegqO42Nj3XaFQrAI44wZUZYcdEB0UPKJSai64aSeDr22Km44g5gsNMhIiAXIKvMqVBYKQmIsV2zJ0sWw//tCxOmACLhxKUYgbMFgkWLNhJmom4VPMUpOdqKOWmezO4O231qQAgCCCk44puSacay4li6E+M/oKwCuhPjP1NwF8K+/+C8FcO/g3EVkK4d/P6KydL/8GxXDf78s/u/7d+F5zoXRoKiONi5HAvXf8FwU/EIglZUtllllsssstln///ZZLLLLJWsssllllgKhgYKgdFVVVVNNNNFX///9VdNNNNVVVVcGmmmqqqJXTTTTVVVVXT////tCxOuBCjSLDgwxLQD6DOMc8Zlw//TRVVVETEFNRTMuMTAwqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqpMQU1FMy4xMDCqqqqqqqqqqqqqqqqqqqqq//tCxPQDzEyTBgwwa8FJEaBAwaGgqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//tCxOqACagA/UGEa8knE48AEIwBqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//tCxK6DwAABpAAAACAAADSAAAAEqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq',
    spirits: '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',
    shot: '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' };
  var sampleBufs = {};
  function playSample(name, vol, when) {
    if (!audioPrefs.sound || !SAMPLES[name]) return;
    var c = audio(); if (!c) return;
    var go = function (buf) {
      // Boosted above full level, a fast limiter keeps the peaks from clipping.
      var s = c.createBufferSource(), g = c.createGain(), lim = c.createDynamicsCompressor(); s.buffer = buf; g.gain.value = vol || 0.8;
      lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.12;
      s.connect(g); g.connect(lim); lim.connect(dryBus); s.start(c.currentTime + (when || 0));
    };
    if (sampleBufs[name]) { go(sampleBufs[name]); return; }
    try {
      var bin = atob(SAMPLES[name]), u = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      c.decodeAudioData(u.buffer, function (b) { sampleBufs[name] = b; go(b); }, function () {});
    } catch (e) {}
  }
  // Lowers the music by 90% while the victory piece or a tune plays, then brings it back.
  var duckTimer = null;
  function setDuck(level) {
    if (!ac || !duckBus) return;
    clearTimeout(duckTimer);
    var now = ac.currentTime, g = duckBus.gain;
    g.cancelScheduledValues(now);
    if (level === 1) { g.setTargetAtTime(1, now, 0.35); return; }
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(level, now + 0.25);
  }
  function duck(on) { setDuck(on ? 0.1 : 1); }
  function duckFor(seconds, level) {
    setDuck(level === undefined ? 0.1 : level);
    duckTimer = setTimeout(function () { setDuck(1); }, seconds * 1000);
  }
  function stopTune() {
    if (!tuneBus) return;
    var b = tuneBus, now = ac.currentTime; tuneBus = null; clearTimeout(tuneEnd);
    b.gain.cancelScheduledValues(now); b.gain.setValueAtTime(b.gain.value, now); b.gain.linearRampToValueAtTime(0, now + 0.03);
    setTimeout(function () { try { b.disconnect(); } catch (e) {} }, 60);
    setDuck(1);
  }
  // Anything pressed while a tune plays ends it: any button, or the board. The volume sliders do not.
  document.addEventListener('click', function (ev) { var b = tuneBus && ev.target.closest && ev.target.closest('button,a,summary'); if (b && b.id !== 'replayTune') stopTune(); }, true);
  document.addEventListener('pointerdown', function (ev) { if (tuneBus && ev.target.id === 'board') stopTune(); }, true);
  function stopJingle() {
    stopTune();
    if (!jingleBus || !ac) return;
    var j = jingleBus; jingleBus = null;
    j.gain.setTargetAtTime(0, ac.currentTime, 0.12);
    setTimeout(function () { try { j.disconnect(); } catch (e) {} }, 900);
  }
  var lastVictory = -1;
  function victoryMusic(perfect) {
    // An end-of-level sound: it follows the Sound volume, like every other effect.
    if (!audioPrefs.sound) return;
    var c = audio(); if (!c) return;
    stopJingle();
    jingleBus = c.createGain(); jingleBus.gain.value = 2; jingleBus.connect(sfxDry);
    // A random cozy piece, never the same one twice in a row.
    var piece = lastVictory;
    while (piece === lastVictory) piece = Math.floor(Math.random() * M.VICTORIES.length);
    lastVictory = piece;
    // The background music goes fully silent for the victory piece, then returns when it ends.
    duckFor(M.victory(c, jingleBus, piece, perfect, c.currentTime + 0.05), 0);
  }
  /* The run, set as a small lullaby. It is always a real song: a phrase, its answer, a middle and the phrase again, over
     slow chords, moving in small steps and coming home. Inside that shape everything comes from the level and the solve:
     - the level picks the chords, the first note and how the accompaniment rocks;
     - the launches, in order, draw the line: up and right climb, down and left fall. A long run shares its launches
       out over the notes, so every one of them counts;
     - the pace of each part picks its rhythm, from two long notes to three; the whole pace sets the tempo a little;
     - more launches make the full eight bars, a short level gets four;
     - a run without hits has a second voice when the phrase returns, and a fuller last chord.
     The same run always gives the same song: [frequency, when, volume, ring]. */
  var TUNE_PENT = [0, 2, 4, 7, 9];
  function composeTune(moves, seed) {
    var out = [], put = function (f, t, v, d) { out.push([f, t, v, d]); }, N = moves.length, clean = !moves[N - 1].hits;
    var pcOf = function (deg) { return TUNE_PENT[((deg % 5) + 5) % 5]; }, hz = function (deg) { return 196 * Math.pow(2, (Math.floor(deg / 5) * 12 + pcOf(deg)) / 12); };
    // G, E minor, C and D: the bass, its fifth and tenth for the accompaniment, and the melody notes at rest on it.
    var CH = { G: [98, 146.83, 246.94, [0, 4, 7]], e: [82.41, 123.47, 196, [9, 0, 4]], C: [130.81, 196, 329.63, [9, 0]], D: [73.42, 110, 220, [7, 2]] };
    var FIRST = ['GeCD', 'GCGD', 'GDeC', 'GCeD'], MIDDLE = ['eCGD', 'CGeD', 'CDeC', 'eDCD'];
    var one = FIRST[seed % 4], two = MIDDLE[(seed >>> 3) % 4], full = N > 7;
    // Eight bars: phrase (2), answer (2), middle (2), phrase again and home (2). Four bars: phrase and home.
    var chords = (full ? one + two.slice(0, 2) + one.charAt(0) + 'G' : one.slice(0, 2) + one.charAt(3) + 'G').split(''), bars = chords.length;
    // Pace.
    var gap = moves.map(function (m, i) { return i ? Math.max(0, m.at - moves[i - 1].at) : null; }), sorted = gap.slice(1).sort(function (x, y) { return x - y; }), mid = sorted.length ? Math.max(1, sorted[sorted.length >> 1]) : 1500;
    var beat = Math.max(0.34, Math.min(0.41, 0.33 + mid / 55000)), bar = beat * 4;
    var paceOf = function (from, to) { var g = gap.slice(Math.floor(from * N), Math.max(Math.floor(from * N) + 1, Math.ceil(to * N))).filter(function (x) { return x !== null; }); return g.length ? g.reduce(function (x, y) { return x + Math.min(y, mid * 3); }, 0) / g.length / mid : 1; };
    var RH = { slow: [2, 2], calm: [3, 1], even: [2, 1, 1], quick: [1, 1, 2] };
    var rhythm = function (from, to, k) { var p = paceOf(from, to); return RH[p > 1.4 ? 'slow' : p < 0.75 ? 'quick' : (seed >>> (5 + k)) & 1 ? 'even' : 'calm']; };
    // The phrase and its answer share a rhythm, which is what makes them sound like a pair.
    var r1 = rhythm(0, 0.25, 0), r2 = rhythm(0.25, 0.5, 1), r3 = rhythm(0.5, 0.75, 2), r4 = rhythm(0.75, 1, 3), LAST = [4];
    var plan = full ? [r1, r2, r1, r2, r3, r4, r1, LAST] : [r1, r2, r1, LAST];
    var fresh = 0, total = plan.reduce(function (n, r, i) { return n + (r === LAST || (full && i === 6) ? 0 : r.length); }, 0);
    // The move of the line for one note: the launches that fall to it, added up and kept to a small step.
    var stepFor = function (k) {
      var from = Math.floor(k * N / total), to = Math.max(from + 1, Math.floor((k + 1) * N / total)), sum = 0;
      for (var i = from; i < to; i++) sum += [2, 1, -2, -1][moves[i % N].dir] || 0;
      return Math.max(-2, Math.min(2, sum));
    };
    // On a strong beat the line rests on the chord: the nearest such note, on the side it was heading for.
    var LOW = 3, HIGH = 9, rest = function (deg, ch, way) {
      for (var d = 0; d < 6; d++) { var tries = [deg + d * (way < 0 ? -1 : 1), deg - d * (way < 0 ? -1 : 1)]; for (var j = 0; j < 2; j++) if (tries[j] >= LOW && tries[j] <= HIGH && ch[3].indexOf(pcOf(tries[j])) >= 0) return tries[j]; }
      return 5;
    };
    var deg = 4 + (seed >>> 9) % 3, line = [];
    for (var b = 0; b < bars; b++) {
      var ch = CH[chords[b]], t = 0.05 + b * bar, at = 0, notes = [];
      if (plan[b] === LAST) notes.push([5, 0, 4]);
      else if (full && b === 6) line[0].forEach(function (n) { notes.push(n); });
      else plan[b].forEach(function (d, k) {
        var way = stepFor(fresh++), to = deg + way;
        if (to < LOW || to > HIGH) to = deg - way;
        if (k === 0) to = b === 0 ? rest(deg, ch, way) : rest(to, ch, way);
        deg = to; notes.push([deg, at, d]); at += d;
      });
      line.push(notes);
      // The accompaniment: a soft bass on one, and the chord rocking above it.
      put(ch[0], t, 0.17, bar * 1.05);
      if (b < bars - 1) ((seed >>> 11) & 1 ? [[1, 1], [2, 2], [1, 3]] : [[2, 1], [1, 2], [2, 3]]).forEach(function (p) { put(ch[p[0]], t + p[1] * beat, 0.07, beat * 2.4); });
      notes.forEach(function (n, k) {
        put(hz(n[0]), t + n[1] * beat, k ? 0.25 : 0.3, Math.max(0.9, n[2] * beat * 1.9));
        // The second voice: the chord note below, very quiet.
        if (clean && full && b === 6 && k === 0) { var low = n[0] - 1; while (low > 0 && ch[3].indexOf(pcOf(low)) < 0) low--; put(hz(low), t + n[1] * beat, 0.1, Math.max(0.9, n[2] * beat * 1.8)); }
      });
    }
    // Home: the last note sits on a slow, soft roll of the G chord.
    var end = 0.05 + (bars - 1) * bar;
    (clean ? [146.83, 246.94, 293.66, 587.33, 783.99] : [146.83, 246.94]).forEach(function (f, j) { put(f, end + beat * (0.5 + j * 0.5), j > 2 ? 0.07 : 0.1, 2.6); });
    return { notes: out, seconds: end + bar + 1.4, line: line };
  }
  function playTune() {
    // Started over while it still plays: a short breath of silence first.
    var lead = tuneBus ? 0.35 : 0;
    stopJingle();
    if (!tune.length || !audioPrefs.sound || !audio()) return;
    tuneBus = tuneOut = ac.createGain();
    // Mostly without the echo, which would repeat every note on top of the next ones.
    var hall = ac.createGain(); hall.gain.value = 0.15; tuneBus.connect(sfxDry); tuneBus.connect(hall); hall.connect(sfxBus);
    var song = composeTune(tune, tuneSeed(current));
    song.notes.forEach(function (n) { pluck(n[0], lead + n[1], n[2], n[3]); });
    tuneOut = null;
    duckFor(lead + song.seconds, 0);
    tuneEnd = setTimeout(stopTune, (lead + song.seconds) * 1000);
  }
  function timeUpSound() {
    if (!audioPrefs.sound) return;
    var c = audio(); if (!c) return;
    duckFor(M.timeUp(c, sfxBus, c.currentTime + 0.02));
    buzz(180);
  }
  function tickSound(urgent) {
    if (!audioPrefs.sound) return;
    var c = audio(); if (c) M.tick(c, sfxBus, urgent, c.currentTime + 0.01);
  }
  function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }
  // Phones can suspend sound (a call, or switching apps). Any later touch brings it back.
  ['touchend', 'click', 'keydown'].forEach(function (name) {
    document.addEventListener(name, function () { if (ac && ac.state !== 'running' && !document.hidden) ac.resume(); }, { passive: true, capture: true });
  });
  document.addEventListener('visibilitychange', function () {
    if (!ac) return;
    if (document.hidden) ac.suspend(); else ac.resume();
  });

  /* ---------- Level state ---------- */
  // Challenges give unlimited hints: the count never runs out and the button shows no number.
  var UNLIMITED_HINTS = 1e9;
  // The master switch for hints in every challenge, Matchday and Fowl Play included. All the hint logic is still here:
  // set this to true to bring the button back (and put 'unlimited hints' back in the challenge notes).
  var CHALLENGE_HINTS = false;
  function hintsOff() { return !CHALLENGE_HINTS && !!current && (current.mode === 'challenge' || specialHints()); }
  var current = null, state = null, hintsLeft = 1, hintArrow = -1, stuckShown = false, blockerGlow = {};
  var flights = [], bounces = {}, ripples = [], angles = {}, introStart = 0, collisions = 0, ended = false;
  var lastHintAmt = 0, wakes = [], HINT_IN = 500, HINT_HOLD = 3000, HINT_OUT = 800, cards = [], embers = [], bee = null, beesLeaving = [], ambience = [], windAt = 0, hintStart = 0, tune = [], tuneBase = 3, hintsUsed = 0, rewinds = 0, activeMs = 0, lastFrame = 0, timeLeft = null, lastSecond = -1, nudges = {};

  // The last game played, whatever kind it was, so that Continue brings it back after the game was closed. (progress.last
  // only knows the numbered levels.) Online games are never kept.
  var resumeLater = false;
  function rememberGame(o) { progress.lastGame = o; save('unwind.progress2', progress); }
  function resumeGame() {
    var o = progress.lastGame || {}, i = o.i;
    if (o.k === 'board') { if (o.id !== undefined) BOARDING.forEach(function (b, n) { if ((b.special || b.title) === o.id) i = n; }); if (BOARDING[i]) return openBoarding(i); }
    else if (o.k === 'challenge') { if (CHALLENGES[i]) return openChallenge(i); }
    else if (o.k === 'open') return openEndless();
    else if (o.k === 'daily') return openDaily();
    else if (o.k === 'poem') { if (POEMS[i]) return openPoem(undefined, i); }
    var l = progress.last || { set: 'calm', index: 0 }; openLevel(SETS[l.set] ? l.set : 'calm', Math.min(l.index || 0, (SETS[l.set] || SETS.calm).length - 1));
  }
  function resumeName() {
    var o = progress.lastGame || {}, c = CHALLENGES[o.i];
    if (DEMO && (o.k === 'board' || o.k === 'poem' || (o.k === 'challenge' && !demoChallengeOk(o.i)))) return null;
    if (o.k === 'board') { var hit = null; BOARDING.forEach(function (b, n) { if (o.id !== undefined ? (b.special || b.title) === o.id : n === o.i) hit = b.title || 'Boarding Up ' + (n + 1); }); return hit; }
    if (o.k === 'challenge') return c ? challengeGroup(c).name + ' ' + CHALLENGES.slice(0, o.i + 1).filter(function (x) { return x.goal === c.goal; }).length : null;
    if (o.k === 'open') return 'Open Waters';
    if (o.k === 'daily') return progress.daily === todayKey() ? null : 'Daily puzzle';
    if (o.k === 'poem') return POEMS[o.i] ? POEMS[o.i].title : null;
    return null;
  }
  // In the demo only the first few levels of each set can be played. Calm is a row of small sets, as the levels menu shows it.
  function setStart(set, i) { var at = 0; if (set === 'calm') CALM_SECTIONS.forEach(function (x) { if (i >= x[1]) at = x[1]; }); return at; }
  function demoLevelOk(set, i) { return !DEMO || i - setStart(set, i) < DEMO_LEVELS; }
  // The next level of the same set that can be played, or -1 at its end.
  function nextLevel(set, i) { for (var n = i + 1; n < SETS[set].length; n++) if (demoLevelOk(set, n)) return n; return -1; }
  function openLevel(set, index) {
    if (!demoLevelOk(set, index)) index = setStart(set, index) + DEMO_LEVELS - 1;
    var list = SETS[set], info = SET_INFO[set], lvl = list[index];
    progress.last = { set: set, index: index }; rememberGame({ k: 'level' });
    begin({ id: info.prefix + (index + 1), set: set, index: index, mode: 'levels', level: lvl, title: info.title + (index + 1 + (info.offset || 0)),
      chapter: info.season ? SEASONS[set] : chapterFor(index, list.length), sunY: 72 - Math.sin(Math.min(index / (list.length - 1), 1) * Math.PI) * 58 });
  }
  // Where the sun (or moon) stands at each time of day, so it rises and sets when the background changes.
  var SUN_AT = [64, 40, 17, 66, 28];
  function sunFor(ch) { var i = CHAPTERS.indexOf(ch); return i < 0 ? 34 : SUN_AT[i]; }
  function timeChapter() { var h = new Date().getHours(); return h < 6 ? 4 : h < 10 ? 0 : h < 14 ? 1 : h < 18 ? 2 : h < 21 ? 3 : 4; }
  // Open water keeps the usual sky unless the player picks another background.
  var BACKGROUNDS = [['default', 'Default'], ['0', 'Dawn'], ['1', 'Morning'], ['2', 'Noon'], ['3', 'Dusk'], ['4', 'Night'], ['coast', 'Coast'], ['winter', 'Winter'], ['spring', 'Spring'], ['summer', 'Summer'], ['autumn', 'Autumn']];
  // Listed under their own heading: the other paintings of each season, and the challenges' own scenes (not in the demo).
  var SECRET_BACKGROUNDS = [['winter-alt', 'Winter - Alternative'], ['spring-alt', 'Spring - Alternative'], ['summer-alt', 'Summer - Alternative'], ['autumn-alt', 'Autumn - Alternative']].concat(DEMO ? [] : [['pitch', 'Matchday'], ['farm', 'Fowl Play'], ['prison', 'Counter-Snipe'], ['fair', 'Golden ticket']]);
  // A secret background opens once every level it belongs to is cleared: the season's own levels, or that challenge's.
  var SECRET_OF = { 'winter-alt': ['set', 'winter', 'Winter'], 'spring-alt': ['set', 'spring', 'Spring'], 'summer-alt': ['set', 'summer', 'Summer'], 'autumn-alt': ['set', 'autumn', 'Autumn'], pitch: ['board', 'match', 'Matchday'], farm: ['board', 'wood', 'Fowl Play'], prison: ['goal', 'snipe', 'Counter-Snipe'], fair: ['goal', 'golden', 'Golden ticket'] };
  function secretState(b) {
    var q = SECRET_OF[b], ids = []; if (!q) return null;
    if (q[0] === 'set') SETS[q[1]].forEach(function (_, i) { ids.push(SET_INFO[q[1]].prefix + (i + 1)); });
    else if (q[0] === 'board') BOARDING.forEach(function (x, i) { if (boardingSet(x) === q[1] && !x.hidden) ids.push('bu-' + (i + 1)); });
    else CHALLENGES.forEach(function (c, i) { if (c.goal === q[1]) ids.push('ch-' + (i + 1)); });
    var done = ids.filter(function (id) { return progress.done[id]; }).length;
    return { done: done, of: ids.length, open: devLight || done >= ids.length, name: q[2] };
  }
  function backgroundChoice() { var b = endlessOpts().background; if (b === 'canyon') b = 'prison'; var q = b && secretState(b); return !b || (q && !q.open) ? 'default' : b; }
  function backgroundPalette() {
    var b = shownBackground();
    return SEASONS[b] || CHAPTERS[+b];
  }
  function setBackground(b) {
    var o = endlessOpts(); o.background = b; progress.endlessOpts = o; save('unwind.progress2', progress);
    track('background', { background: b });
  }
  // The next background is built out of sight first. Only once it is fully drawn does it fade in over the old one.
  var bgRequest = 0;
  function applyBackgroundNow() {
    if (!rotating()) return;
    var ask = ++bgRequest, choice = shownBackground(), next = SEASONS[choice] ? choice : null, old = $('seasonBg');
    if ((old.getAttribute('data-season') || null) === next && !old.hidden === !!next) { commitBackground(ask, null, next); return; }
    // A painted season fades in only once its picture has loaded.
    if (next && photoSeason(next) && !photoReady(next)) { photoLoad(next, function () { if (ask === bgRequest) applyBackgroundNow(); }); return; }
    if (EVENT_SCENES[next] && !eventReady(next)) { eventLoad(next, function () { if (ask === bgRequest) applyBackgroundNow(); }); return; }
    var fresh = document.createElement('div');
    fresh.className = 'scenebg pending';
    old.parentNode.insertBefore(fresh, old.nextSibling);
    if (next) { fresh.setAttribute('data-season', next); bakeScene(fresh, next); }
    // Give the browser time to finish painting the new scene, so it never fades in half drawn.
    requestAnimationFrame(function () { requestAnimationFrame(function () { setTimeout(function () { requestAnimationFrame(function () {
      // A newer choice replaced this one while it was getting ready.
      if (ask !== bgRequest || !rotating()) { fresh.remove(); return; }
      commitBackground(ask, fresh, next);
    }); }, next ? 90 : 0); }); });
  }
  // A gentle crossfade: the scene, sky, sun, board and menus all drift to the new colours together.
  var BG_FADE = 1400, nextFade = 1400, oldBoard = null;
  // The faded copy still shows the arrows as they were. The moment anything moves it has to go, or it leaves ghosts.
  function dropOldBoard() {
    if (!oldBoard) return;
    var c = oldBoard; oldBoard = null;
    c.remove();
  }
  function commitBackground(ask, fresh, next) {
    BG_FADE = nextFade; nextFade = 1400;
    document.documentElement.style.setProperty('--bgfade', (BG_FADE / 1000) + 's');
    var old = $('seasonBg'), sun = $('sun'), board = $('board'), sunWasOn = !sun.hidden;
    document.body.classList.add('bgswap');
    // A copy of the board as it looks now fades out while the real one draws in the new colours.
    dropOldBoard();
    if (!reduced && !flights.length && !Object.keys(bounces).length) {
      var copy = oldBoard = document.createElement('canvas');
      copy.className = 'boardfade'; copy.width = board.width; copy.height = board.height;
      var cg = copy.getContext('2d');
      cg.drawImage(board, 0, 0);
      // Compass arrows keep turning through the fade: cut them out of the old picture, so only the live
      // board shows them, instead of a frozen copy over a turning one.
      if (current && current.level && state) {
        cg.globalCompositeOperation = 'destination-out';
        current.level.arrows.forEach(function (a) {
          if (a.kind !== 'compass' || state.removed[a.id]) return;
          var c = px(a.cells[0]);
          cg.beginPath(); cg.arc(c.x * boardDpr, c.y * boardDpr, cs * 0.56 * boardDpr, 0, 7); cg.fill();
        });
        cg.globalCompositeOperation = 'source-over';
      }
      board.parentNode.insertBefore(copy, board.nextSibling);
      requestAnimationFrame(function () { copy.style.opacity = '0'; });
      setTimeout(function () { if (oldBoard === copy) oldBoard = null; copy.remove(); }, BG_FADE + 60);
    }
    if (fresh) {
      old.removeAttribute('id');
      fresh.id = 'seasonBg';
      if (!next) { fresh.hidden = true; old.classList.add('leaving'); }
      requestAnimationFrame(function () { fresh.classList.remove('pending'); });
      setTimeout(function () { old.remove(); }, BG_FADE + 60);
    }
    current.chapter = backgroundPalette();
    applyChapter(current.chapter, sunFor(current.chapter));
    applySeason(next); cycleShown();
    // The screen may have changed size while this one was getting ready: build it again for the size it has now.
    if (fresh && next) { var fb = fresh.getBoundingClientRect(); if (fresh._box && fresh._box !== fb.width + 'x' + fb.height) bakeScene(fresh, next); }
    // The sun stays until the new scene has covered it.
    if (next && sunWasOn && !reduced) {
      sun.hidden = false;
      setTimeout(function () { if (ask === bgRequest) sun.hidden = true; }, BG_FADE + 60);
    }
    ambience = [];
    refresh(); layout();
    lastDrawn = 0;
    musicTick();
    setTimeout(function () { if (ask === bgRequest) document.body.classList.remove('bgswap'); }, BG_FADE + 60);
  }
  function effectChoice() {
    var o = endlessOpts();
    if (o.seasonChoice && !o.effectList) { o.effectList = SEASON_ORDER.indexOf(o.seasonChoice) >= 0 ? [o.seasonChoice] : []; o.effectRandom = o.seasonChoice === 'random'; delete o.seasonChoice; }
    // An old 'random' choice now means all four effects.
    if (o.effectRandom) return { list: SEASON_ORDER.slice(), random: false };
    return { list: o.effectList || [], random: false };
  }
  var BG_AUTO_NOTE = 'The backgrounds will change with the music: when a song ends, the next scene fades in.';
  function bgNote(plain) { return backgroundChoice() === 'default' ? BG_AUTO_NOTE : plain; }
  function backgroundButtons(cls) {
    var group = function (list, label, extra) { return '<div class="sizes bgs ' + (cls || '') + extra + '" role="group" aria-label="' + label + '">' + list.map(function (x) { var q = secretState(x[0]); if (q && !q.open) return '<button type="button" disabled><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2.400"/><rect x="4.500" y="11" width="15" height="10" rx="2.500" fill="currentColor"/></svg><span>' + x[1] + '</span>' + (DEMO ? '<small>Full game only</small>' : '<small>Clear every ' + q.name + ' level</small><small class="notr">' + q.done + ' / ' + q.of + '</small>') + '</button>'; return '<button data-bg="' + x[0] + '" aria-pressed="' + (backgroundChoice() === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>'; };
    return group(BACKGROUNDS, 'Background', '') + '<h3 class="bgsecret">Secret Backgrounds</h3>' + (!DEMO && SECRET_BACKGROUNDS.some(function (x) { return !secretState(x[0]).open; }) ? '<p class="note">Each one opens once you have cleared every level of its season or challenge.</p>' : '') + group(SECRET_BACKGROUNDS, 'Secret Backgrounds', ' secret');
  }
  function wireBackgrounds(s, onPick) {
    s.querySelectorAll('[data-bg]').forEach(function (b) {
      b.onclick = function () {
        setBackground(b.getAttribute('data-bg'));
        s.querySelectorAll('[data-bg]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        s.querySelectorAll('[data-bgnote]').forEach(function (n) { n.textContent = bgNote(n.getAttribute('data-bgnote')); });
        if (onPick) onPick();
      };
    });
  }
  // Focus background: everything but the background fades away until the player taps.
  // With a scene, that background is shown even when another one is playing; after runs when the player comes back.
  function focusBackground(scene, after) {
    closeSheet();
    var now = $('seasonBg'), extra = null;
    if (scene && (now.hidden || now.getAttribute('data-season') !== scene)) {
      extra = document.createElement('div'); extra.className = 'scenebg pending bgpreview'; extra.setAttribute('data-season', scene);
      now.parentNode.insertBefore(extra, now.nextSibling); bakeScene(extra, scene);
      requestAnimationFrame(function () { requestAnimationFrame(function () { extra.classList.remove('pending'); }); });
    }
    var hint = document.createElement('div');
    hint.id = 'bgFocusHint'; hint.textContent = 'Tap anywhere to come back';
    document.body.appendChild(hint); document.body.classList.add('bgfocus');
    window.UnwindI18n && window.UnwindI18n.flush && window.UnwindI18n.flush();
    setTimeout(function () { hint.classList.add('gone'); }, 2600);
    var back = function (e) {
      if (e && e.type === 'keydown' && e.key !== 'Escape' && e.key !== 'Enter' && e.key !== ' ') return;
      if (e && e.type === 'pointerdown' && flagAt(e.clientX, e.clientY) >= 0) return;   // something in the scene plays instead
      if (e) { e.preventDefault(); e.stopPropagation(); }
      document.body.classList.remove('bgfocus'); hint.remove();
      if (extra) { extra.classList.add('pending'); setTimeout(function () { extra.remove(); }, 1500); }
      if (after) after();
      ['pointerdown', 'keydown'].forEach(function (t) { document.removeEventListener(t, back, true); });
      // Swallow the click that follows this tap, so it does not reach the board.
      var eat = function (ev) { ev.stopPropagation(); ev.preventDefault(); document.removeEventListener('click', eat, true); };
      document.addEventListener('click', eat, true); setTimeout(function () { document.removeEventListener('click', eat, true); }, 500);
    };
    setTimeout(function () { ['pointerdown', 'keydown'].forEach(function (t) { document.addEventListener(t, back, true); }); }, 250);
    track('background_focus', {});
  }
  /* What the player has chosen to see inside a background: { coast: who is out fishing }. */
  var skins = load('unwind.skins', {});
  function skinOf(scene) { var k = skins[scene]; return ANGLERS[k] ? k : ANGLER_ORDER[0]; }
  var FOCUS_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5"/><circle cx="12" cy="12" r="3.2"/></svg>';
  // Every background that can be customised, each with a small live view of how it looks now.
  var CUSTOM_SCENES = [{ key: 'coast', name: 'Coast', view: function () { return coastScene().replace('viewBox="0 0 1000 800"', 'viewBox="190 300 640 370"'); }, now: function () { return ANGLERS[skinOf('coast')].name; }, open: function () { coastSheet(); } }];
  function customSheet() {
    var s = sheet('<div class="row"><h2>Customise your backgrounds</h2><button class="close" id="x" aria-label="Close">×</button></div>' +
      '<p class="note">Choose a background to customise.</p>' +
      '<div class="scenes">' + CUSTOM_SCENES.map(function (c, i) { return '<button type="button" data-scene="' + i + '">' + c.view() + '<span><b>' + c.name + '</b><small>' + c.now() + '</small><i aria-hidden="true">›</i></span></button>'; }).join('') + '</div>' +
      '<button class="primary" id="skinBack" type="button">Back</button>');
    s.querySelector('#x').onclick = closeSheet;
    s.querySelector('#skinBack').onclick = backgroundSheet;
    s.querySelectorAll('[data-scene]').forEach(function (b) { b.onclick = CUSTOM_SCENES[+b.getAttribute('data-scene')].open; });
  }
  function coastSheet() {
    var s = sheet('<div class="row"><h2>Coast</h2><button class="close" id="x" aria-label="Close">×</button></div>' +
      '<button class="bgfocusbtn" id="skinFocus" type="button">' + FOCUS_ICON + 'Focus background</button>' +
      '<p class="note">Choose who is out fishing by the lighthouse.</p>' +
      '<div class="skins" role="group" aria-label="Who is out fishing">' + ANGLER_ORDER.map(function (k) { return '<button type="button" data-skin="' + k + '" aria-pressed="' + (k === skinOf('coast')) + '">' + anglerPicture(k) + '<span>' + ANGLERS[k].name + '<small>' + ANGLERS[k].boat + '</small></span></button>'; }).join('') + '</div>' +
      '<button class="primary" id="skinBack" type="button">Back</button>');
    s.querySelector('#x').onclick = closeSheet;
    s.querySelector('#skinBack').onclick = customSheet;
    // Coming back returns to this menu, so the next one is a tap away.
    s.querySelector('#skinFocus').onclick = function () { focusBackground('coast', coastSheet); };
    s.querySelectorAll('[data-skin]').forEach(function (b) {
      b.onclick = function () {
        skins.coast = b.getAttribute('data-skin'); save('unwind.skins', skins); track('skin', { coast: skins.coast });
        s.querySelectorAll('[data-skin]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        var bg = $('seasonBg'); if (!bg.hidden && bg.getAttribute('data-season') === 'coast') bakeScene(bg, 'coast');
      };
    });
  }
  function backgroundSheet() {
    // Focusing works everywhere; choosing a background only where the backgrounds rotate.
    var pick = rotating();
    var s = sheet('<div class="row"><h2>Background</h2><button class="close" id="x" aria-label="Close">×</button></div>' +
      '<button class="typesbtn" id="bgCustom" type="button"><span>Customise your backgrounds<small>Change who and what you see in them</small></span><b>›</b></button>' +
      '<button class="bgfocusbtn" id="bgFocus" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5"/><circle cx="12" cy="12" r="3.2"/></svg>Focus background</button>' +
      '<p class="note">Hides everything but the background, so you can enjoy it. Tap anywhere to come back.</p>' +
      (pick ? '<p class="note" data-bgnote="Change it any time. Your board stays as it is.">' + bgNote('Change it any time. Your board stays as it is.') + '</p>' + backgroundButtons('inlevel') : ''));
    s.querySelector('#bgCustom').onclick = customSheet;
    s.querySelector('#x').onclick = closeSheet;
    s.querySelector('#bgFocus').onclick = function () { focusBackground(); };
    if (pick) wireBackgrounds(s, function () { bgCycle.waiting = 0; bgCycle.gapUntil = backgroundChoice() === 'default' ? performance.now() + 1 : 0; applyBackgroundNow(); refresh(); });
  }
  function endlessOpts() {
    var o = progress.endlessOpts || { hard: false, timed: false };
    // Demo: only basic Open Waters (normal, no timer, one board at 1x, every arrow type). The chosen background stays.
    if (DEMO) { o = { hard: false, timed: false }; if (progress.endlessOpts && progress.endlessOpts.background) o.background = progress.endlessOpts.background; progress.endlessOpts = o; }
    return o;
  }
  function endlessPlan() {
    var o = Object.assign({}, endlessOpts()), scale = o.scale || 1, picked = effectChoice();
    if ((o.boards || 1) > 1) { scale = Math.min(5, scale); o.scale = scale; }
    // Random uses a random number of effects (1 to 4) for each board.
    if (picked.random) {
      var pool = SEASON_ORDER.slice().sort(function () { return Math.random() - 0.5; });
      o.effects = pool.slice(0, 1 + Math.floor(Math.random() * 4));
    } else o.effects = picked.list.slice();
    o.effects = SEASON_ORDER.filter(function (k) { return o.effects.indexOf(k) >= 0; });
    var key = ((o.hard ? 'h' : '') + (o.timed ? 't' : '') || 'free') + ((o.boards || 1) > 1 ? 'b' + o.boards : '') + (scale > 1 ? scale + 'x' : '') + (o.effects.length ? '-' + o.effects.join('') : '') + (o.moon ? '-moon' : '');
    progress.endlessBy = progress.endlessBy || {};
    var n = progress.endlessBy[key] || 0, seed = 500000 + n * 101 + (o.hard ? 70001 : 0) + (o.timed ? 3001 : 0) + scale * 1009 + o.effects.join('').length * 977;
    // Every game gets its own board: a fresh salt changes the layout and which arrow types appear.
    o.salt = 1 + Math.floor(Math.random() * 1e6); seed += o.salt * 7;
    return { o: o, scale: scale, key: key, n: n, seed: seed };
  }
  function startEndless(plan, lvl) {
    // Arriving in Open Water starts the rotation at Dawn. Moving to the next board keeps it going.
    if (!rotating()) resetCycle();
    var o = plan.o, scale = plan.scale;
    lvl.lives = o.hard ? 2 : null;
    E.prepare(lvl);
    // Big boards get extra time, since the player also has to move around them.
    if (o.timed) lvl.timeLimit = Math.round(E.timeLimitFor(lvl.solution.length) * (scale > 1 ? 1.3 : 1));
    var tags = (o.effects.length === 1 ? ' · ' + SET_INFO[o.effects[0]].label : o.effects.length ? ' · ' + o.effects.length + ' effects' : '') + (scale > 1 ? ' · ' + scale + 'x' : '') + (o.hard ? ' · Harder' : '') + (o.timed ? ' · Timed' : '');
    begin({ id: 'open-' + plan.key + '-' + (plan.n + 1), endlessKey: plan.key, mode: 'endless', goal: o.moon ? 'moon' : undefined, level: lvl, title: 'Open Waters ' + (plan.n + 1) + tags + (o.moon ? ' · Moonlight' : ''), chapter: o.moon ? CHAPTERS[4] : backgroundPalette(), sunY: 34, background: !o.moon });
  }
  // A tangled, well-filled board plays better than one with many arrows free at the start.
  // A big map is judged by how full it is, how few arrows are free at the start, and how many special arrows it has,
  // so a plainer fallback layout never wins just by being a little denser.
  // The heaviest maps take a while to make on slower phones and computers, so the menu says so before Play.
  function slowNote() {
    var o = endlessOpts(), n = o.boards || 1, x = n > 1 ? Math.min(5, o.scale || 1) : o.scale || 1;
    return '<p class="slowmap" role="status"' + (x >= 25 || (n === 4 && x >= 5) ? '' : ' hidden') + '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10M7 20h10M8 4c0 5 8 5 8 8s-8 3-8 8M16 4c0 5-8 5-8 8"/></svg><span>This is a huge map. Making it can take a while on slower devices.</span></p>';
  }
  function boardQuality(lvl) {
    var n = Math.max(1, lvl.arrows.length), special = lvl.arrows.filter(function (a) { return a.kind !== 'plain' || a.trigger || a.uno !== undefined || a.phase || a.ghostPhase !== undefined || a.wait || a.red || a.key !== undefined; }).length;
    return lvl.density * 100 - 30 * E.legalMoves(lvl, E.newState(lvl)).length / n + 120 * Math.min(0.35, special / n);
  }
  // Big maps build on a loading screen: try several boards, keep the best, and only reveal it once it is ready to draw.
  // Open Waters on 2 or 4 linked boards, played alone. Lives follow Open Waters: none on Normal, 2 shared on Hard.
  function openEndlessBoards(plan) {
    var o = plan.o, spec = Object.assign(E.endlessSpec(plan.n, o), { n: o.boards, lives: o.hard ? 2 : null, off: o.off || {}, portals: o.boards > 2 ? 2 : 1, couriers: o.boards > 2 ? 2 : 1, envelopes: o.boards > 2 ? 2 : 1, hostages: o.boards > 2 ? 3 : 2, atLeast: o.hard ? 5 : 0 });
    withLoading(function () {
      if (o.effects.indexOf('summer') >= 0) fireSprites();
      openCoopRoom(function () {
        var room = E.coopRoom(plan.seed, spec), total = 0;
        room.title = 'Open Waters ' + (plan.n + 1); room.endless = plan.key; room.moon = !!o.moon; room.caption = 'Open Waters on ' + spec.n + ' boards. You play every one of them.';
        // Each board rolls its own season effects, from its own seed.
        room.boards.forEach(function (l) { l.effects = o.effects.slice(); l.big = spec.big; total += E.timeLimitFor(l.solution.length) * (plan.scale > 1 ? 1.3 : 1); });
        // One clock for the whole room: the time of every board added up.
        if (o.timed) room.boards.forEach(function (l) { l.timeLimit = Math.round((total + 10 * (spec.n - 1)) * 2 / 5) * 5; });
        return room;
      }, BOARD_NAMES);
    });
  }
  // Big maps are made in a background worker, so the loading screen never freezes. Without one, they are made right here.
  var grower = null;
  function growBoard(n, o, seed, cb) {
    var here = function () { grower = false; cb(E.endlessBoard(n, o, seed)); };
    if (grower === false || !window.Worker || !E.source) { here(); return; }
    try {
      if (!grower) grower = new Worker(URL.createObjectURL(new Blob(['var E=(' + E.source.toString() + ')();onmessage=function(m){postMessage(E.endlessBoard(m.data[0],m.data[1],m.data[2]))};'], { type: 'text/javascript' })));
      grower.onmessage = function (m) { grower.onmessage = grower.onerror = null; cb(m.data); };
      grower.onerror = function (ev) { if (ev.preventDefault) ev.preventDefault(); here(); };
      grower.postMessage([n, JSON.parse(JSON.stringify(o)), seed]);
    } catch (e) { here(); }
  }
  function openEndless(ready) {
    rememberGame({ k: 'open' });
    var plan = endlessPlan();
    if ((plan.o.boards || 1) > 1) { openEndlessBoards(plan); return; }
    if (ready === true || plan.scale < 5) { if (plan.scale >= 3 && ready !== true) withLoading(function () { startEndless(plan, E.endlessBoard(plan.n, plan.o, plan.seed)); }, 'Loading board…'); else startEndless(plan, E.endlessBoard(plan.n, plan.o, plan.seed)); return; }
    var tries = plan.scale >= 50 ? 1 : 2, done = 0, best = null, bestScore = -Infinity, started = performance.now(), STEPS = tries + 2;
    var s = sheet('<h2>Growing the map</h2><p id="loadLine">Planting arrows</p><div class="lantern-bar"><i id="loadBar" style="width:6%;transition:width .25s ease"></i></div>');
    var mark = function (text, stepsDone) {
      var line = s.querySelector('#loadLine'), bar = s.querySelector('#loadBar');
      if (line) line.textContent = text;
      if (bar) bar.style.width = Math.round(stepsDone / STEPS * 100) + '%';
    };
    var step = function () {
      growBoard(plan.n, plan.o, plan.seed + done * 911, grown);
    };
    var grown = function (lvl) {
      if ($('sheetHost').firstChild !== s) return;   // the player left while the map was growing
      var q = boardQuality(lvl);
      if (q > bestScore) { bestScore = q; best = lvl; }
      done++;
      mark(done < tries ? 'Choosing the best layout' : 'Painting the board', done);
      if (done < tries) { setTimeout(step, 20); return; }
      var fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
      fonts.then(function () {
        fireSprites();
        setTimeout(function () {
          holdTutorials = true;
          startEndless(plan, best);
          holdTutorials = false;
          // Keep the screen up while the first frames draw, then start the map's intro from a clean slate.
          var c = current, cover = sheet('<h2>Growing the map</h2><p>Almost ready</p><div class="lantern-bar"><i style="width:100%"></i></div>');
          requestAnimationFrame(function () { requestAnimationFrame(function () {
            if (current !== c) return;
            if ($('sheetHost').firstChild === cover) closeSheet();
            maybeTutorials();
            introStart = performance.now(); prepareIntro(c.level);
            if (c.level.flowers && c.level.flowers.length) sendBee(state.launches, performance.now() + 900);
          }); });
        }, Math.max(30, 900 - (performance.now() - started)));
      });
    };
    setTimeout(step, 60);
  }
  /* ---------- Co-op test: four boards, cross-board twins and snipers, all on one device ---------- */
  var COOP_NAMES = ['Ana', 'Bruno', 'Carla', 'Duarte'];
  var coop = null, FX_KEYS = ['flights', 'bounces', 'nudges', 'blockerGlow', 'angles', 'unoFlip', 'wakes', 'ripples', 'embers', 'praises'];
  function stashFx() { return { flights: flights, bounces: bounces, nudges: nudges, blockerGlow: blockerGlow, angles: angles, unoFlip: unoFlip, wakes: wakes, ripples: ripples, embers: embers, praises: praises }; }
  function restoreFx(f) { flights = f.flights; bounces = f.bounces; nudges = f.nudges; blockerGlow = f.blockerGlow; angles = f.angles; unoFlip = f.unoFlip; wakes = f.wakes; ripples = f.ripples; embers = f.embers; praises = f.praises; }
  // The big test room has three times the area per board, so each side grows by about the square root of 3.
  var COOP_BIG = { w: 12, h: 16, minLen: 2, maxLen: 8, depth: 9, twins: 2, mirrors: 3, big: true };
  // Board size multiplies the area, so each side grows by its square root.
  // Every board also gets the regular special arrows (compass, moon and star, patient, ghost, phase, red card, reverse).
  // The server has the same function in match.js; both must stay the same.
  function coopSpec(k) {
    var r = Math.sqrt(k), m = Math.max(1, Math.round(k / 2));
    var s = k === 3 ? Object.assign({}, COOP_BIG) : { w: Math.round(7 * r), h: Math.round(9 * r), minLen: 2, maxLen: 6 + Math.round((r - 1) * 2.5), depth: 7 + Math.round((r - 1) * 3), twins: Math.max(1, Math.round(k / 1.5)), mirrors: 2 + Math.round(k / 2), big: k >= 3 };
    return Object.assign(s, { compass: m, sleepers: m, patient: m, ghosts: m, unos: m, phases: m, reds: 1, redSlack: k > 1 ? 0.12 : 0 });
  }
  function openCoop(seed, big, spec) {
    seed = seed || 1 + Math.floor(Math.random() * 1e6);
    withLoading(function () { openCoopRoom(function () { var room = E.coopRoom(seed, spec || Object.assign(coopSpec(big ? 3 : 1), localNew(2))); if (spec && spec.effects && spec.effects.length) room.boards.forEach(function (l) { l.effects = spec.effects.slice(); }); return room; }, spec && spec.names); if (spec && spec.after) spec.after(); });
  }
  // The newer arrows, for rooms made on this device (online rooms follow the server, which has its own copy of
  // coopSpec): trigger-happy arrows, portals, codelocks, envelopes and hostages.
  function localNew(n) { var k = n > 2 ? 2 : 1; return { triggers: k, portals: k, couriers: k, envelopes: k, hostages: k + 1 }; }
  // make() builds a fresh room, so Restart and Play again can rebuild it from the start.
  function openCoopRoom(make, names) {
    if (coop && coop.online && !(names && names.keepOnline)) { netSend({ t: 'leave' }); netClose(); }
    var room = make();
    // Open Waters rooms roll fresh fire, ice, wind and flowers every game, like a single Open Waters board.
    if (room.endless) room.boards.forEach(function (l) { l.seed = Math.floor(Math.random() * 1e9); });
    room.names = names || room.names || COOP_NAMES;
    coopZoomK = 1; coopFocus = -1;
    coop = { room: room, make: make, n: room.boards.length, idx: 0, lives: room.lives === null ? null : room.lives || 12, burners: [], effects: [], poemDone: 0, boards: room.boards.map(function (l) { return { level: l, state: null, fx: null, queue: [], drops: [] }; }) };
    numberLocks(room.boards);
    var twinBase = 0;
    // Twin pairs are lettered across the whole room (board 1 A, B; board 2 C…), every board now, not just the first.
    room.boards.forEach(function (l) {
      l.pairBase = twinBase;
      l.arrows.forEach(function (a) { if (a.kind === 'twin' && a.twin > a.id) { a.pair = twinBase; l.arrows[a.twin].pair = twinBase; twinBase++; } });
    });
    propAnims = []; specialFx = []; aim = null; specialBusy = 0; ballHiddenUntil = 0; kissQueue = [];
    coop.boards.forEach(function (B, i) {
      if (i === 0) return;
      E.resetBoard(B.level);
      B.state = E.newState(B.level); B.state.safe = !room.tutorial && !room.kind; B.state.rescueEarly = !!room.endless;
    });
    if (!rotating()) resetCycle();
    begin({ id: 'coop-0', mode: 'coop', coop: true, goal: room.moon ? 'moon' : undefined, level: room.boards[0], title: coopWhere(0), chapter: room.moon ? CHAPTERS[4] : roomScene(room) ? SEASONS[roomScene(room)] : backgroundPalette(), sunY: 34, background: !room.moon && !roomScene(room), scene: roomScene(room) });
    state.safe = !room.tutorial && !room.kind; state.rescueEarly = !!room.endless;
    coop.boards[0].state = state;
    coopSyncLives();
    setCaption(room.caption ? room.caption : room.tutorial ? room.boards[0].caption : coop.n === 2 ? 'Co-op test: clear both boards. Use the arrow at the edge to switch boards.' : 'Co-op test: clear all four boards. Use the arrows at the edges to switch boards.');
    layout(); refresh();
    track('coop_open', { seed: room.seed, n: coop.n, tutorial: room.tutorial || '' });
  }
  function coopName(b) { return (coop && coop.room.names || COOP_NAMES)[b] || COOP_NAMES[b]; }
  function coopWhere(i) { return (coop.room.title || 'Co-op test') + (coop.n > 1 ? ' · Board ' + (i + 1) + ' of ' + coop.n : '') + (coop.room.kind ? '' : ' · ' + coopName(i)); }
  // Where a board sits: a 2 x 2 grid, or a single row for Matchday, Fowl Play and The Poem.
  function coopPos(i) { return coop && coop.room.layout === 'row' ? { c: i, r: 0 } : { c: i & 1, r: i >> 1 }; }
  function coopBoardCaption(i) {
    var B = coop.boards[i];
    if (B.queue.length) return 'A sniper is coming in!';
    if (coop.room.kind === 'poem') return B.done ? 'This line is written.' : B.level.caption;
    if (coop.room.kind && coop.n === 1) return B.level.caption;
    if (B.state && E.isWon(B.state) && coop.room.kind !== 'football') return 'Board ' + (i + 1) + ' is cleared.';
    return coop.room.tutorial ? B.level.caption : 'Board ' + (i + 1) + ' of ' + coop.n;
  }
  /* Boarding Up: solo levels on several linked boards. Fixed seeds, so every player gets the same boards. */
  var BOARD_NAMES = ['Pier', 'Reeds', 'Isle', 'Cove'];
  var BOARDING = [
    { caption: 'Two boards at once! Clear them both. The arrow button at the edge takes you to the other one.', spec: { n: 2, w: 5, h: 6, minLen: 2, maxLen: 4, depth: 4, twins: 0, mirrors: 0, noSnipers: true, noTwins: true, lives: 5 } },
    { caption: 'Two boards again, now with a mirror in the way.', spec: { n: 2, w: 5, h: 6, minLen: 2, maxLen: 4, depth: 4, twins: 0, mirrors: 1, noSnipers: true, noTwins: true, lives: 5 } },
    { caption: 'Bigger boards, with twins that leave together.', spec: { n: 2, w: 6, h: 7, minLen: 2, maxLen: 5, depth: 5, twins: 1, mirrors: 1, noSnipers: true, noTwins: true, lives: 5 } },
    { caption: 'Four boards now, in two rows.', spec: { n: 4, w: 5, h: 6, minLen: 2, maxLen: 4, depth: 4, twins: 0, mirrors: 1, noSnipers: true, noTwins: true, lives: 6 } },
    { caption: 'Special arrows join in: compass, patient and moon and star.', spec: { n: 4, w: 6, h: 7, minLen: 2, maxLen: 5, depth: 5, twins: 1, mirrors: 1, compass: 1, patient: 1, sleepers: 1, noSnipers: true, noTwins: true, lives: 6 } },
    { caption: 'Ghost, phase and reverse arrows on every board.', spec: { n: 4, w: 6, h: 8, minLen: 2, maxLen: 5, depth: 6, twins: 1, mirrors: 2, ghosts: 1, phases: 1, unos: 1, noSnipers: true, noTwins: true, lives: 6 } },
    { hidden: true, caption: 'The big one: four full boards and every kind of arrow.', spec: { n: 4, w: 7, h: 9, minLen: 2, maxLen: 6, depth: 7, twins: 1, mirrors: 2, compass: 1, sleepers: 1, patient: 1, ghosts: 1, phases: 1, unos: 1, reds: 1, lives: 6 } },
    // Hand-made specials, each with its own rules. set groups them in the level list.
    { set: 'match', title: 'Matchday 1', special: 'fb1', caption: 'Kick the ball into the goal on the right. The goal on the left is your own.' },
    { set: 'match', title: 'Matchday 2', special: 'fb2', caption: 'Red cards that run out stay on the pitch for good. Clear the way in time.' },
    { set: 'match', title: 'Matchday 3', special: 'fb3', caption: 'Five boards. Sometimes the way forward starts by going back.' },
    { set: 'match', title: 'Matchday 4', special: 'fb4', caption: 'Tacklers! They slide from board to board until they meet a defender or the ball. They can kick the ball on any board in their row.' },
    { set: 'match', title: 'Matchday 5', special: 'fb5', caption: 'Five big boards full of defenders. Plan which tackler clears the way, and which one hits the ball.' },
    { set: 'wood', title: 'Fowl Play 1', special: 'sl1', caption: 'Push the bird onto the slingshot, then throw it at the wooden wall.' },
    { set: 'wood', title: 'Fowl Play 2', special: 'sl2', caption: 'A thrown bird breaks the first wall or arrow it hits. Birds can slide to other boards.' },
    { set: 'wood', title: 'Fowl Play 3', special: 'sl3', caption: 'A nest! A bird that slides into it rests there. Stop the bird in the nest, then steer it onto the slingshot.' },
    { set: 'wood', title: 'Fowl Play 4', special: 'sl4', caption: 'Walls stop arrows, and birds that are pushed too. Only a bird thrown from the slingshot breaks wood.' },
    { set: 'wood', title: 'Fowl Play 5', special: 'sl5', caption: 'Five walls in the way. A thrown bird flies straight past an arrow that is see-through.' },
    { set: 'wood', title: 'Fowl Play 6', special: 'sl6', caption: 'Three boards and six walls, and every wall is in the way. Plan each throw before you spend a bird.' },
    // Guiding Light 2.0: a solo keeper's puzzle on its own screen (guide2.js). Kept at the end, so saved progress
    // of the levels above keeps its numbers.
    { set: 'light', title: 'Guiding Light 2.0 1', guide2: 0, hidden: true },
    { set: 'light', title: 'Guiding Light 2.0 2', guide2: 1, hidden: true },
    { set: 'light', title: 'Guiding Light 2.0 3', guide2: 2, hidden: true },
    // Guiding Light, the last Fable: one Hard sea, framed by a short film at each end (guide3-story.js). Its first two
    // seas are retired (hidden) so saved progress ids stay the same. Guiding Light 2.0
    // above is retired (hidden), kept only so saved progress ids stay the same.
    { set: 'light3', title: 'Guiding Light 1', guide3: { size: 0, hard: false }, hidden: true },
    { set: 'light3', title: 'Guiding Light 2', guide3: { size: 1, hard: false }, hidden: true },
    { set: 'light3', title: 'Guiding Light', guide3: { size: 1, hard: false } },
    // Board hoppers, one set each: portals, codelocks and envelopes.
    { set: 'portal', title: 'Portal Arrows 1', caption: 'Portal arrows go through a portal into the next board: clear their way on both boards.', spec: { n: 2, w: 5, h: 6, minLen: 2, maxLen: 4, depth: 4, twins: 0, mirrors: 0, noSnipers: true, noTwins: true, portals: 2, lives: 5 } },
    { set: 'portal', title: 'Portal Arrows 2', caption: 'Four boards. A portal arrow can only cross into the board it points at.', spec: { n: 4, w: 5, h: 6, minLen: 2, maxLen: 4, depth: 4, twins: 0, mirrors: 1, noSnipers: true, noTwins: true, portals: 3, lives: 6 } },
    { set: 'portal', title: 'Portal Arrows 3', caption: 'Portal arrows with twin-linked arrows and snipers. Clear the far board first.', spec: { n: 4, w: 6, h: 7, minLen: 2, maxLen: 5, depth: 5, twins: 1, mirrors: 1, portals: 4, lives: 6 } },
    { set: 'lock', title: 'Codelocks 1', caption: 'A locked arrow waits for the code arrow from the board on its padlock.', spec: { n: 2, w: 5, h: 6, minLen: 2, maxLen: 4, depth: 4, twins: 0, mirrors: 1, noSnipers: true, noTwins: true, couriers: 2, lives: 5 } },
    { set: 'lock', title: 'Codelocks 2', caption: 'Four boards and their locks. Work out which board has to go first.', spec: { n: 4, w: 5, h: 6, minLen: 2, maxLen: 4, depth: 4, twins: 0, mirrors: 1, noSnipers: true, noTwins: true, couriers: 3, lives: 6 } },
    { set: 'lock', title: 'Codelocks 3', caption: 'Codelocks and portal arrows together, with twin-linked arrows and snipers.', spec: { n: 4, w: 6, h: 7, minLen: 2, maxLen: 5, depth: 5, twins: 1, mirrors: 1, portals: 2, couriers: 3, lives: 6 } },
    { set: 'mail', title: 'Envelopes 1', caption: 'An envelope arrow posts a letter to another board. Open it to find the arrow inside.', spec: { n: 2, w: 5, h: 6, minLen: 2, maxLen: 4, depth: 4, twins: 0, mirrors: 1, noSnipers: true, noTwins: true, envelopes: 2, lives: 5 } },
    { set: 'mail', title: 'Envelopes 2', caption: 'Four boards. Bump an arrow into an envelope to open it for free.', spec: { n: 4, w: 5, h: 6, minLen: 2, maxLen: 4, depth: 4, twins: 0, mirrors: 1, noSnipers: true, noTwins: true, envelopes: 3, couriers: 1, lives: 6 } },
    { set: 'mail', title: 'Envelopes 3', caption: 'Every board hopper at once: envelopes, codelocks, portals, twins and snipers.', spec: { n: 4, w: 6, h: 7, minLen: 2, maxLen: 5, depth: 5, twins: 1, mirrors: 1, portals: 2, couriers: 2, envelopes: 3, lives: 7 } },
    { set: 'mail', title: 'Love Letters', kiss: true, hidden: true, caption: 'A test of the Valentine\u2019s Day surprise: every envelope here holds a kiss.', spec: { n: 2, w: 5, h: 6, minLen: 2, maxLen: 4, depth: 4, twins: 0, mirrors: 1, noSnipers: true, noTwins: true, envelopes: 3, lives: 5 } },
    { set: 'hostage', title: 'Escapees 1', caption: 'An escapee arrow: every arrow you launch on the other board counts it down. Free it and launch it before it reaches 0.', spec: { n: 2, w: 5, h: 6, minLen: 2, maxLen: 4, depth: 4, twins: 0, mirrors: 1, noSnipers: true, noTwins: true, hostages: 1, hostageSlack: 4, lives: 5 } },
    { set: 'hostage', title: 'Escapees 2', caption: 'Two escapees, one on each board. Moves on an escapee\u2019s own board are free.', spec: { n: 2, w: 6, h: 7, minLen: 2, maxLen: 5, depth: 5, twins: 1, mirrors: 1, noSnipers: true, hostages: 2, hostageSlack: 3, lives: 5 } },
    { set: 'hostage', title: 'Escapees 3', caption: 'Four boards, with a codelock and an envelope in the way. Catch them both.', spec: { n: 4, w: 5, h: 6, minLen: 2, maxLen: 4, depth: 4, twins: 0, mirrors: 1, noSnipers: true, couriers: 1, envelopes: 1, hostages: 2, hostageSlack: 3, lives: 6 } },
    // Twin-Linked and sniper arrows get sets of their own too (added at the end, so saved progress keeps its numbers).
    { set: 'twin', title: 'Twin-Linked 1', caption: 'Twin-Linked arrows leave together with their twins on the other board. Clear the way on both.', spec: { n: 2, w: 5, h: 6, minLen: 2, maxLen: 4, depth: 4, twins: 0, mirrors: 0, noSnipers: true, lives: 5 } },
    { set: 'twin', title: 'Twin-Linked 2', caption: 'Bigger boards and more twins. Hold one to see where its twin is.', spec: { n: 2, w: 6, h: 7, minLen: 2, maxLen: 5, depth: 5, twins: 0, mirrors: 1, noSnipers: true, lives: 5 } },
    { set: 'twin', title: 'Twin-Linked 3', caption: 'Four boards. Some twins are on three or four of them at once.', spec: { n: 4, w: 5, h: 6, minLen: 2, maxLen: 4, depth: 4, twins: 0, mirrors: 1, noSnipers: true, lives: 6 } },
    { set: 'sniper', title: 'Snipers 1', caption: 'A sniper arrow flies on to the next board and knocks out the first arrow it hits.', spec: { n: 2, w: 5, h: 6, minLen: 2, maxLen: 4, depth: 4, twins: 0, mirrors: 0, noTwins: true, lives: 5 } },
    { set: 'sniper', title: 'Snipers 2', caption: 'Mirrors bend a sniper\u2019s path too. Hold one to see what it would hit.', spec: { n: 2, w: 6, h: 7, minLen: 2, maxLen: 5, depth: 5, twins: 0, mirrors: 2, noTwins: true, lives: 5 } },
    { set: 'sniper', title: 'Snipers 3', caption: 'Four boards: snipers fly sideways and up and down.', spec: { n: 4, w: 5, h: 6, minLen: 2, maxLen: 4, depth: 4, twins: 0, mirrors: 1, noTwins: true, lives: 6 } },
    // Six levels per set (Nov 2026): three more for each board-hopper set, added at the end so saved progress keeps its numbers.
    { set: 'twin', title: 'Twin-Linked 4', caption: 'Bigger boards, and twins on three boards at once.', spec: { n: 4, w: 6, h: 7, minLen: 2, maxLen: 5, depth: 5, twins: 0, mirrors: 1, noSnipers: true, lives: 6 } },
    { set: 'twin', title: 'Twin-Linked 5', caption: 'Twins and compass arrows: a twin only leaves if every one of its paths is clear right now.', spec: { n: 4, w: 6, h: 8, minLen: 2, maxLen: 5, depth: 6, twins: 1, mirrors: 1, compass: 1, noSnipers: true, lives: 6 } },
    { set: 'twin', title: 'Twin-Linked 6', caption: 'Four big boards full of twins. Plan the order across all of them.', spec: { n: 4, w: 7, h: 8, minLen: 2, maxLen: 6, depth: 6, twins: 1, mirrors: 2, ghosts: 1, noSnipers: true, lives: 7 } },
    { set: 'sniper', title: 'Snipers 4', caption: 'Bigger boards. A sniper\u2019s shot can clear the arrow you could not reach.', spec: { n: 4, w: 6, h: 7, minLen: 2, maxLen: 5, depth: 5, twins: 0, mirrors: 1, noTwins: true, lives: 6 } },
    { set: 'sniper', title: 'Snipers 5', caption: 'Snipers with mirrors and patient arrows. Hold one to see where the shot lands.', spec: { n: 4, w: 6, h: 8, minLen: 2, maxLen: 5, depth: 6, twins: 0, mirrors: 2, patient: 1, noTwins: true, lives: 6 } },
    { set: 'sniper', title: 'Snipers 6', caption: 'Four big boards and many snipers. Every shot changes the board it lands on.', spec: { n: 4, w: 7, h: 8, minLen: 2, maxLen: 6, depth: 6, twins: 0, mirrors: 2, ghosts: 1, noTwins: true, lives: 7 } },
    { set: 'portal', title: 'Portal Arrows 4', caption: 'More portals, bigger boards. Clear the way on both sides of each one.', spec: { n: 4, w: 6, h: 8, minLen: 2, maxLen: 5, depth: 6, twins: 0, mirrors: 1, noSnipers: true, noTwins: true, portals: 4, lives: 6 } },
    { set: 'portal', title: 'Portal Arrows 5', caption: 'Portals with twins: some arrows leave on two boards and travel through a third.', spec: { n: 4, w: 6, h: 8, minLen: 2, maxLen: 5, depth: 6, twins: 1, mirrors: 1, noSnipers: true, portals: 4, lives: 6 } },
    { set: 'portal', title: 'Portal Arrows 6', caption: 'Big boards, many portals, snipers too.', spec: { n: 4, w: 7, h: 8, minLen: 2, maxLen: 6, depth: 6, twins: 1, mirrors: 2, portals: 5, lives: 7 } },
    { set: 'lock', title: 'Codelocks 4', caption: 'Locks that wait on each other. Find the board that starts the chain.', spec: { n: 4, w: 6, h: 8, minLen: 2, maxLen: 5, depth: 6, twins: 0, mirrors: 1, noSnipers: true, noTwins: true, couriers: 4, lives: 6 } },
    { set: 'lock', title: 'Codelocks 5', caption: 'Codelocks with twins: a twin cannot leave while any of its boards is still locked.', spec: { n: 4, w: 6, h: 8, minLen: 2, maxLen: 5, depth: 6, twins: 1, mirrors: 1, noSnipers: true, couriers: 4, lives: 6 } },
    { set: 'lock', title: 'Codelocks 6', caption: 'Big boards with locks, portals and snipers.', spec: { n: 4, w: 7, h: 8, minLen: 2, maxLen: 6, depth: 6, twins: 1, mirrors: 2, portals: 2, couriers: 4, lives: 7 } },
    { set: 'mail', title: 'Envelopes 4', caption: 'More envelopes. The arrow inside can block the way you were planning.', spec: { n: 4, w: 6, h: 8, minLen: 2, maxLen: 5, depth: 6, twins: 0, mirrors: 1, noSnipers: true, noTwins: true, envelopes: 4, lives: 6 } },
    { set: 'mail', title: 'Envelopes 5', caption: 'Envelopes and codelocks: some letters can only be posted once a lock is open.', spec: { n: 4, w: 6, h: 8, minLen: 2, maxLen: 5, depth: 6, twins: 1, mirrors: 1, noSnipers: true, couriers: 2, envelopes: 4, lives: 7 } },
    { set: 'mail', title: 'Envelopes 6', caption: 'Big boards with every board hopper and a lot of post.', spec: { n: 4, w: 7, h: 8, minLen: 2, maxLen: 6, depth: 6, twins: 1, mirrors: 2, portals: 2, couriers: 2, envelopes: 4, lives: 7 } },
    { set: 'hostage', title: 'Escapees 4', caption: 'Two escapees on bigger boards. Catch the one with less time first.', spec: { n: 4, w: 6, h: 7, minLen: 2, maxLen: 5, depth: 5, twins: 0, mirrors: 1, noSnipers: true, hostages: 2, hostageSlack: 3, lives: 6 } },
    { set: 'hostage', title: 'Escapees 5', caption: 'Escapees behind codelocks: the code has to come from another board first.', spec: { n: 4, w: 6, h: 8, minLen: 2, maxLen: 5, depth: 6, twins: 1, mirrors: 1, noSnipers: true, couriers: 2, hostages: 2, hostageSlack: 2, lives: 6 } },
    { set: 'hostage', title: 'Escapees 6', caption: 'Three escapees on four big boards, with portals and envelopes in the way.', spec: { n: 4, w: 7, h: 8, minLen: 2, maxLen: 6, depth: 6, twins: 1, mirrors: 1, noSnipers: true, portals: 2, envelopes: 2, couriers: 1, hostages: 3, hostageSlack: 2, lives: 7 } },
    { set: 'match', title: 'Matchday 6', special: 'fb6', caption: 'Long-range tacklers. The one you need can be several boards away from the defender, or from the ball.' }
  ];
  var BOARDING_SETS = [['', 'Double Trouble', 'Solo levels on several boards at once. You play every board, and each one only has arrows that stay on their own board.'],
    ['twin', 'Twin-Linked', 'Twin-Linked arrows leave together with their twins on the other boards, so every path must be clear. The +number shows how many other boards have its twins.'],
    ['sniper', 'Snipers', 'A sniper arrow flies on to the next board and knocks out the first arrow it hits there. The hit does not count as a move.'],
    ['portal', 'Portal Arrows', 'A portal arrow does not leave for good: a portal opens, and it comes out of another one on the next board, and on the next, for as long as boards lie in its way. Its way must be clear on all of them. Blocked anywhere, it comes all the way back.'],
    ['lock', 'Codelocks', 'A code arrow carries the code to a padlock on another board. Send it, and that lock opens at once.'],
    ['mail', 'Envelopes', 'An envelope arrow posts a letter to another board. Tap the envelope, or bump an arrow into it, and the arrow hidden inside comes out.'],
    ['hostage', 'Escapees', 'An escapee arrow will try to run away while you are not looking: it counts down every time you launch an arrow by hand on another board. Free it and launch it before it reaches 0, or it is gone and costs a life.'],
    ['light3', 'Guiding Light', 'A fisherman lost in a storm, and a light on the shore. A fable for two roles, the lighthouse keeper and the boat\'s captain: play both yourself, pass the phone to a friend, or play with a friend online.']];
  // Matchday and Fowl Play are listed under Challenges.
  var CHALLENGE_SETS = [['match', 'Matchday', 'A football and a row of boards. An arrow that hits the ball kicks it. Score in the goal on the right; the left one is your own. Red cards that run out stay for good, and from level 4 tacklers slide from board to board: they take out a defender, or kick the ball on any board in their row. No lives to lose.'], ['wood', 'Fowl Play', 'Push birds onto the slingshot with arrows, then throw them. A thrown bird breaks the first wooden wall or arrow it hits. Nests stop birds, but never let an arrow hit an empty one. Clear every arrow to win.']];
  function boardingSet(b) { return b.set || ''; }
  // The order the challenge sets are listed in (Matchday and Fowl Play sit among them).
  var CH_ORDER = ['golden', 'thaw', 'red', 'trigger', 'hostage', 'match', 'wood', 'snipe', 'moon'];
  // The next challenge in the order the menu lists them (new levels sit with their own group). -1 at the end of a group.
  // In the demo only the first few Golden ticket challenges can be played.
  function demoChallengeOk(i) {
    var c = CHALLENGES[i]; if (!DEMO) return true; if (!c || c.goal !== 'golden') return false;
    return CHALLENGES.slice(0, i + 1).filter(function (x) { return x.goal === 'golden'; }).length <= DEMO_CHALLENGES;
  }
  var DEMO_LOCK_TEXT = 'This is part of the full game. The demo has the first 3 levels of each set in Calm, Trials and Seasons, basic Open Waters, the Daily puzzle and the first Golden ticket challenges.';
  function demoLockBox() { return '<div class="lockbox demolock" role="note"><b>Full game only</b><span>' + DEMO_LOCK_TEXT + '</span></div>'; }
  var DEMO_LOCK_BUTTON = '<button class="locked" type="button" data-demolock="1" aria-label="Full game only"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2.400"/><rect x="4.500" y="11" width="15" height="10" rx="2.500" fill="currentColor"/></svg></button>';
  function demoLocked(back) {
    var s = sheet('<div class="row"><h2>Full game only</h2><button class="close" id="x" aria-label="Close">×</button></div><p class="note">' + DEMO_LOCK_TEXT + '</p><p class="note">Follow the game and hear about the full release on our Discord.</p>' +
      '<a class="tomenu discord" href="' + DISCORD_INVITE + '" target="_blank" rel="noopener"><span>Join our Discord</span></a><button class="tomenu" id="dBack">Back</button>');
    var go = function () { if (back) back(); else levelsSheet(); };
    s.querySelector('#x').onclick = go; s.querySelector('#dBack').onclick = go;
  }
  function nextChallenge(i) {
    var g = CHALLENGES[i].goal, same = [];
    CHALLENGES.forEach(function (c, j) { if (c.goal === g) same.push(j); });
    var at = same.indexOf(i);
    var nx = at + 1 < same.length ? same[at + 1] : -1;
    return nx >= 0 && !demoChallengeOk(nx) ? -1 : nx;
  }
  // The level after this one, in the order the menu lists them: on through its set, then into the next Boarding Up set
  // (Matchday and Fowl Play stop at the end of their own set). -1 when there is none.
  function nextBoarding(i) {
    var key = boardingSet(BOARDING[i]), keys = BOARDING_SETS.map(function (x) { return x[0]; });
    var order = (keys.indexOf(key) >= 0 ? keys : [key]).reduce(function (o, k) { BOARDING.forEach(function (b, j) { if (boardingSet(b) === k && !b.hidden) o.push(j); }); return o; }, []);
    var at = order.indexOf(i);
    return at >= 0 && at + 1 < order.length ? order[at + 1] : -1;
  }
  // Each board-hopper set opens with its own tutorial: a hands-on board for twins and snipers, a short film for the rest.
  var SET_TUTORIALS = { twin: ['twinshared', 'Twin-Linked arrows', 'A short animated example.'], sniper: ['sniper', 'Sniper arrows', 'A short animated example.'], portal: ['portal', 'Portal arrows', 'A short animated example.'], lock: ['courier', 'Codelock arrows', 'A short animated example.'], mail: ['envelope', 'Envelope arrows', 'A short animated example.'], hostage: ['hostage', 'Escapee arrows', 'A short animated example.'] };
  // A tutorial button in the levels menu: it plays one short film, then brings you back to the same tab.
  var FILM_SUB = 'A short animated example.';
  function filmButton(key, title) { var d = tutDef(key); return d ? '<div class="modes">' + tutButton('mFilm-' + key, key, title || d.title, FILM_SUB) + '</div>' : ''; }
  var CALM_FILMS = { 'First steps': 'goal', Twins: 'twin', Compass: 'compass', Sleepers: 'sleeper', Mirrors: 'mirror', Patient: 'patient', Ghost: 'ghost', Phase: 'phase', 'Red card': 'red', Reverse: 'uno', 'Trigger-happy': 'trigger' };
  var SEASON_FILMS = { winter: 'ice', spring: 'flower', summer: 'fire', autumn: 'wind' };
  // The film that opens the first level of each challenge: how it is won.
  var CHALLENGE_FILMS = { golden: 'chgolden', thaw: 'chthaw', red: 'chred', trigger: 'chtrigger', moon: 'chmoon', hostage: 'chhostage', snipe: 'chsnipe', match: 'chmatch', wood: 'chwood' };
  function firstOfGoal(i) { return CHALLENGES[i] && !CHALLENGES.slice(0, i).some(function (c) { return c.goal === CHALLENGES[i].goal; }); }
  // The level buttons of one Boarding Up set (also used for Matchday and Fowl Play under Challenges).
  function boardingGrid(key, locked) {
    var shown = 0;
    return '<div class="lv' + (key === 'poem' ? ' wide' : '') + '">' + BOARDING.map(function (b, i) {
      if (boardingSet(b) !== key || b.hidden) return '';
      var id = 'bu-' + (i + 1); shown++;
      var label = key === 'poem' ? 'The Poem' : String(shown);
      return '<button data-bu="' + i + '"' + (locked ? ' disabled' : '') + ' class="' + (progress.done[id] ? 'done ' : '') + (progress.perfect[id] ? 'perfect' : '') + '" aria-label="' + (b.title || 'Boarding Up ' + (i + 1)) + '">' + label + (progress.done[id] ? MOON_MARK : '') + (progress.perfect[id] ? STAR_MARK : '') + '</button>';
    }).join('') + '</div>';
  }
  function openBoarding(i) {
    if (DEMO) { demoLocked(); return; }
    var b = BOARDING[i];
    rememberGame({ k: 'board', i: i, id: b.special || b.title });
    if (b.guide2 !== undefined) { openGuide2(b.guide2, i); return; }
    if (b.guide3) { openGuide3Local(b.guide3, i); return; }
    if (b.special) {
      withLoading(function () {
        openCoopRoom(function () {
          var def = E.SPECIALS[b.special], kicks = def.kicks ? def.kicks.length : 1;
          var room = E.specialRoom(b.special, window.UnwindI18n.lang(), null, { kick: Math.floor(Math.random() * kicks) });
          room.title = b.title; room.boarding = i; room.caption = b.caption;
          room.boards.forEach(function (l, k) { l.caption = room.kind === 'poem' ? (k ? 'Line ' + (k + 1) + ' of ' + room.n + ': fill every slot to write it.' : b.caption) : b.caption; });
          return room;
        }, []);
        setCaption(b.caption);
      });
      return;
    }
    withLoading(function () {
      openCoopRoom(function () { var room = E.coopRoom(7001 + i * 131, b.spec); room.title = b.title || 'Boarding Up ' + (i + 1); room.boarding = i; room.caption = b.caption; room.boards.forEach(function (l) { l.caption = b.caption; }); return room; }, BOARD_NAMES);
      setCaption(b.caption);
    });
  }

  /* ---------- Boarding Up specials: Matchday (a football), Fowl Play (birds and a slingshot) and The Poem ---------- */
  // Moving balls, birds and letters are drawn from these, so a prop slides along its real path, board by board.
  var propAnims = [], specialFx = [], aim = null, specialBusy = 0, trips = [], poemUndo = [], ballHiddenUntil = 0;
  function special() { return current && current.level && current.level.special ? current.level.special : ''; }
  function inRoom() { return !!(current && current.coop && coop); }
  function roomLevels() { return inRoom() ? coop.boards.map(function (B) { return B.level; }) : [current.level]; }
  function roomStates() { if (!inRoom()) return [state]; coop.boards[coop.idx].state = state; return coop.boards.map(function (B) { return B.state; }); }
  function curIdx() { return inRoom() ? coop.idx : 0; }
  function anyProp(id) { var st = roomStates(); for (var i = 0; i < st.length; i++) { var p = E.findProp(st[i], id); if (p) return p; } return null; }
  function pathCells(pts) { var d = 0; for (var i = 1; i < pts.length; i++) d += Math.abs(pts[i][0] - pts[i - 1][0]) + Math.abs(pts[i][1] - pts[i - 1][1]); return d; }
  // Queues a prop's trip across one or more boards. Returns when it ends.
  function animTrip(segs, p, start, perCell, opts) {
    var t = start;
    segs.forEach(function (sg, i) {
      var len = pathCells(sg.path), dur = Math.max(140, len * perCell), last = i === segs.length - 1;
      propAnims.push({ b: sg.b, id: p.id, kind: p.kind, color: p.color, ch: p.ch, pts: sg.path, start: t, dur: dur, fast: opts && opts.fast, easeOut: last && !(opts && opts.linear), fadeOut: last && opts && opts.fadeOut, gravity: opts && opts.gravity, fly: p.kind === 'bird' && opts && opts.fly, hold: i === 0 && opts && opts.hold, edgeOut: !last && opts && opts.edges, edgeIn: i > 0 && opts && opts.edges });
      // Between boards the prop is gone for a moment before it comes in on the next one.
      t += dur + (!last && opts && opts.gap ? opts.gap : 0);
    });
    return t;
  }
  function animAt(an, now) {
    var t = Math.max(0, Math.min(1, (now - an.start) / an.dur));
    var e = an.gravity ? t * t : an.easeOut ? 1 - Math.pow(1 - t, 2.2) : t;
    var total = pathCells(an.pts), want = e * total, acc = 0;
    for (var i = 1; i < an.pts.length; i++) {
      var a = an.pts[i - 1], b = an.pts[i], seg = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]);
      if (acc + seg >= want && seg > 0) { var k = (want - acc) / seg; return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, t: t, dist: want }; }
      acc += seg;
    }
    var end = an.pts[an.pts.length - 1];
    return { x: end[0], y: end[1], t: t, dist: total };
  }
  /* A trip moves a ball, bird or letter along its path, one board at a time. When the next part of the path is
     on another board, the view moves there first, and the prop only carries on once that board is in view. */
  function startTrip(o) { o.i = 0; o.segStart = performance.now() + (o.delay || 0); o.done = false; trips.push(o); return o; }
  function segDur(o, sg) { return o.durFn ? o.durFn(sg) : Math.max(140, pathCells(sg.path) * o.perCell); }
  function tickTrips(now) {
    trips.forEach(function (o) {
      if (o.done || now < o.segStart + segDur(o, o.segs[o.i])) return;
      if (o.i + 1 < o.segs.length) {
        o.i++;
        var nb = o.segs[o.i].b;
        if (inRoom() && nb !== coop.idx) { coopSwitch(nb); o.segStart = now + 440; } else o.segStart = now;
      } else { o.done = true; if (o.onEnd) o.onEnd(now); }
    });
    trips = trips.filter(function (o) { return !o.done; });
  }
  // What the trips look like on board b right now, in the same shape as timed animations.
  function tripAnims(now, b) {
    return trips.filter(function (o) { return o.kind !== 'tackle' && o.segs[o.i].b === b; }).map(function (o) {
      var sg = o.segs[o.i], last = o.i === o.segs.length - 1, waiting = now < o.segStart;
      return { b: b, id: o.id, kind: o.kind, color: o.color, ch: o.ch, pts: sg.path, start: waiting ? now : o.segStart, dur: waiting ? 1e9 : segDur(o, sg), easeOut: last && !o.linear && !o.gravity, fadeOut: last && o.fadeOut, gravity: o.gravity, fly: o.fly, fast: o.fast };
    });
  }
  function busy() { return performance.now() < specialBusy || trips.length > 0; }
  function whenIdle(fn) { var c = current; var tick = function () { if (current !== c || ended) return; if (busy()) setTimeout(tick, 80); else fn(); }; setTimeout(tick, 60); }

  /* Drawing */
  var LETTER_INK = '#5a3a18';
  function drawBall(x, y, r, turn) {
    ctx.save(); ctx.translate(x, y);
    ctx.globalAlpha = 0.22; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(r * 0.12, r * 0.95, r * 0.8, r * 0.22, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = 1; ctx.rotate(turn || 0);
    ctx.fillStyle = '#fbfbf7'; ctx.strokeStyle = '#26262e'; ctx.lineWidth = Math.max(1.2, r * 0.1);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.clip();
    ctx.fillStyle = '#26262e';
    var penta = function (cx, cy, s, rot) { ctx.beginPath(); for (var i = 0; i < 5; i++) { var q = rot + i * Math.PI * 2 / 5; ctx[i ? 'lineTo' : 'moveTo'](cx + Math.cos(q) * s, cy + Math.sin(q) * s); } ctx.closePath(); ctx.fill(); };
    penta(0, 0, r * 0.36, -Math.PI / 2);
    for (var i = 0; i < 5; i++) { var q = -Math.PI / 2 + i * Math.PI * 2 / 5; penta(Math.cos(q) * r * 0.98, Math.sin(q) * r * 0.98, r * 0.3, q + Math.PI / 5); }
    ctx.strokeStyle = '#26262e'; ctx.lineWidth = Math.max(0.8, r * 0.06);
    for (var j = 0; j < 5; j++) { var a = -Math.PI / 2 + j * Math.PI * 2 / 5; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36); ctx.lineTo(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72); ctx.stroke(); }
    ctx.restore();
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
    ctx.globalAlpha = 0.5; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(-r * 0.35, -r * 0.42, r * 0.22, r * 0.12, -0.6, 0, 7); ctx.fill();
    ctx.restore(); ctx.globalAlpha = 1;
  }
  // A little round bird drawn like the bees: flat colours, no outlines. A fan of tail feathers, a big beak,
  // a dark eye and orange feet. In flight both wings beat and the feet tuck in.
  function drawBird(x, y, s, color, face, flap, now) {
    var k = s / 24;
    // Flapping: a quick downstroke and a slower upstroke, about three beats a second. The body rises a little on
    // each downstroke, as a small bird does.
    var wing = 0, bob = 0;
    if (flap && !reduced) {
      // Thrown birds (flap === 2) beat their wings faster still.
      var ph = (now / (flap === 2 ? 170 : 250)) % 1, ez = function (u) { return u * u * (3 - 2 * u); };
      wing = ph < 0.38 ? 1 - ez(ph / 0.38) : ez((ph - 0.38) / 0.62);
      bob = ph < 0.38 ? -ez(ph / 0.38) * 1.4 : -1.4 + ez((ph - 0.38) / 0.62) * 1.4;
    }
    ctx.save(); ctx.translate(x, y); ctx.scale(face < 0 ? -k : k, k); ctx.translate(0, bob);
    var rest = reduced ? 0 : Math.sin(now / 700) * 0.08;
    var dark = mixColor(color, '#1d1d2a', 0.28), light = mixColor(color, '#ffffff', 0.62);
    // A wing in flight: a rounded wing with three feather tips, hinged at the shoulder. Up is wing = 1, down is 0.
    var flyWing = function (fill, dx, dy, lift, sc) {
      // Hinged at the shoulder, behind the eyes; it sweeps from below the body (down) to raised back (up).
      var a = -0.8 + lift * 2.05;
      ctx.fillStyle = fill; ctx.save(); ctx.translate(dx, dy); ctx.rotate(a); ctx.scale(sc, sc * (0.6 + 0.4 * Math.abs(Math.cos(a))));
      ctx.beginPath(); ctx.moveTo(2, -3.4);
      ctx.bezierCurveTo(-4, -7.2, -11, -6.4, -15.5, -2.6);
      ctx.quadraticCurveTo(-13, -1.2, -15.2, 0.4); ctx.quadraticCurveTo(-12.4, 1.2, -13.6, 2.8); ctx.quadraticCurveTo(-10.4, 3, -10.6, 4.6);
      ctx.bezierCurveTo(-6, 5, -1.5, 4.4, 2, 3); ctx.closePath(); ctx.fill();
      ctx.restore();
    };
    // Far wing, behind the body, only while flying; it beats a touch behind the near one.
    if (flap) flyWing(mixColor(dark, '#1d1d2a', 0.2), -1, -4, reduced ? 0.5 : Math.min(1, wing * 1.05 + 0.05), 0.95);
    // A fan of three tail feathers.
    ctx.fillStyle = dark;
    [[-0.55, 8.5], [-0.15, 9.5], [0.25, 8.5]].forEach(function (f) { ctx.save(); ctx.translate(-8, 0); ctx.rotate(Math.PI + f[0]); ctx.beginPath(); ctx.ellipse(f[1] * 0.55, 0, f[1] * 0.62, 2.9, 0, 0, 7); ctx.fill(); ctx.restore(); });
    // Feet: standing with three toes each, or tucked in while flying.
    ctx.strokeStyle = '#e8902a'; ctx.lineWidth = 1.7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    [-3.5, 3].forEach(function (fx) {
      ctx.beginPath();
      if (flap) { ctx.moveTo(fx, 8.5); ctx.lineTo(fx - 2.5, 11); }
      else { ctx.moveTo(fx, 8); ctx.lineTo(fx, 12.5); ctx.moveTo(fx - 2.6, 13.6); ctx.lineTo(fx, 12.5); ctx.lineTo(fx + 2.8, 13.6); ctx.moveTo(fx, 12.5); ctx.lineTo(fx + 0.4, 14.4); }
      ctx.stroke();
    });
    // A round body and a pale tummy.
    ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(0, 0, 11.5, 10.2, 0, 0, 7); ctx.fill();
    ctx.fillStyle = light; ctx.beginPath(); ctx.ellipse(2.5, 4.2, 7.2, 5, 0, 0, 7); ctx.fill();
    // Near wing: folded at rest, beating in flight.
    if (flap) flyWing(dark, -3, -1.5, reduced ? 0.5 : wing, 1.12);
    else { ctx.fillStyle = dark; ctx.save(); ctx.translate(-2, -1); ctx.rotate(-0.3 - rest); ctx.beginPath(); ctx.ellipse(-2, 0, 6.8, 4.4, 0.2, 0, 7); ctx.fill(); ctx.restore(); }
    // A big two-part beak.
    ctx.fillStyle = '#f5a524'; ctx.beginPath(); ctx.moveTo(9.5, -4); ctx.quadraticCurveTo(15, -3.6, 19, 0); ctx.lineTo(9.5, 0.6); ctx.closePath(); ctx.fill();
    // the lower half shuts flush against the upper one
    ctx.fillStyle = '#e08a1a'; ctx.beginPath(); ctx.moveTo(9.3, 0.6); ctx.lineTo(18.2, 0.08); ctx.quadraticCurveTo(13.4, 3.4, 9.3, 3); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(150,80,10,.55)'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(9.6, 0.58); ctx.lineTo(18.4, 0.05); ctx.stroke();
    // One eye, as a bird seen from the side has: dark, round, with a single small shine.
    ctx.fillStyle = '#1a1a24'; ctx.beginPath(); ctx.ellipse(6.4, -3.8, 2.1, 2.3, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(7.1, -4.7, 0.85, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(5.8, -3.1, 0.38, 0, 7); ctx.fill();
    ctx.restore();
  }
  // A twig nest with speckled eggs. A bird sitting in it covers the eggs.
  function drawNest(c, sitting, now) {
    var s = cs;
    ctx.save(); ctx.translate(c.x, c.y + s * 0.12);
    ctx.globalAlpha = 0.22; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(0, s * 0.18, s * 0.42, s * 0.1, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = '#7a5230'; ctx.beginPath(); ctx.ellipse(0, s * 0.04, s * 0.4, s * 0.18, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#5c3b1f'; ctx.beginPath(); ctx.ellipse(0, -s * 0.02, s * 0.3, s * 0.11, 0, 0, 7); ctx.fill();
    if (!sitting) [[-0.12, -0.06, -0.3], [0.1, -0.07, 0.25], [0, -0.1, 0]].forEach(function (e, i) {
      ctx.save(); ctx.translate(e[0] * s, e[1] * s); ctx.rotate(e[2]);
      ctx.fillStyle = ['#e8f2ff', '#cde7f7', '#f4ecd8'][i]; ctx.beginPath(); ctx.ellipse(0, 0, s * 0.085, s * 0.11, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(90,110,140,.45)'; [[-0.03, -0.03], [0.03, 0.02], [0, 0.05]].forEach(function (d) { ctx.beginPath(); ctx.arc(d[0] * s, d[1] * s, s * 0.012, 0, 7); ctx.fill(); });
      ctx.restore();
    });
    ctx.strokeStyle = '#a8763f'; ctx.lineWidth = Math.max(1, s * 0.03); ctx.lineCap = 'round';
    for (var i = 0; i < 7; i++) { var a = i * 0.9 + 0.3; ctx.beginPath(); ctx.moveTo(Math.cos(a) * s * 0.36, s * 0.04 + Math.sin(a) * s * 0.15); ctx.lineTo(Math.cos(a + 0.5) * s * 0.42, s * 0.05 + Math.sin(a + 0.5) * s * 0.17); ctx.stroke(); }
    ctx.restore();
  }
  function drawLetter(x, y, s, ch, glow, now) {
    ctx.save(); ctx.translate(x, y);
    if (glow) { var pulse = reduced ? 0.6 : 0.5 + 0.25 * Math.sin(now / 260); ctx.globalAlpha = pulse; ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.roundRect(-s * 0.53, -s * 0.53, s * 1.06, s * 1.06, s * 0.24); ctx.fill(); }
    ctx.globalAlpha = 0.2; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.roundRect(-s * 0.42, -s * 0.38, s * 0.9, s * 0.9, s * 0.18); ctx.fill();
    ctx.globalAlpha = 1; ctx.fillStyle = '#fff6df'; ctx.strokeStyle = glow ? '#c98a12' : '#b89566'; ctx.lineWidth = Math.max(1.2, s * 0.06);
    ctx.beginPath(); ctx.roundRect(-s * 0.45, -s * 0.45, s * 0.9, s * 0.9, s * 0.18); ctx.fill(); ctx.stroke();
    ctx.fillStyle = LETTER_INK; ctx.font = '700 ' + Math.round(s * 0.62) + 'px Georgia,"Times New Roman",serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(ch, 0, s * 0.04);
    ctx.restore();
  }
  function drawProp(p, x, y, now, extra) {
    if (p.kind === 'ball') drawBall(x, y, cs * 0.3, extra && extra.turn);
    // The bird fills as much of its tile as it can (beak to tail is about 0.95 of a tile) without spilling over.
    else if (p.kind === 'bird') drawBird(x, y - cs * 0.05, cs * 0.6, p.color || '#3d8bf2', extra && extra.face || 1, extra && extra.fly ? (extra.fast ? 2 : 1) : false, now);
    else drawLetter(x, y, cs, p.ch, extra && extra.glow, now);
  }
  function wallSeg(key) {
    var v = key.charAt(0) === 'v', xy = key.slice(1).split('_').map(Number);
    return v ? { x: ox + (xy[0] + 1) * cs, y: oy + (xy[1] + 0.5) * cs, v: true } : { x: ox + (xy[0] + 0.5) * cs, y: oy + (xy[1] + 1) * cs, v: false };
  }
  function drawWall(key, alpha) {
    var g = wallSeg(key), len = cs * 0.96, th = Math.max(4, cs * 0.17);
    ctx.save(); ctx.translate(g.x, g.y); if (!g.v) ctx.rotate(Math.PI / 2);
    ctx.globalAlpha = alpha === undefined ? 1 : alpha;
    ctx.fillStyle = '#9a6234'; ctx.strokeStyle = '#5e3818'; ctx.lineWidth = Math.max(1, cs * 0.03);
    ctx.beginPath(); ctx.roundRect(-th / 2, -len / 2, th, len, th * 0.3); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#c48a54'; ctx.lineWidth = Math.max(1, cs * 0.025);
    ctx.beginPath(); ctx.moveTo(-th * 0.12, -len * 0.4); ctx.lineTo(-th * 0.12, len * 0.05); ctx.moveTo(th * 0.15, -len * 0.1); ctx.lineTo(th * 0.15, len * 0.4); ctx.stroke();
    ctx.fillStyle = '#3a2410'; [-0.36, 0.36].forEach(function (k) { ctx.beginPath(); ctx.arc(0, len * k, th * 0.14, 0, 7); ctx.fill(); });
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function drawSling(L, S) {
    var c = px([L.sling.x, L.sling.y]), s = cs;
    ctx.save(); ctx.translate(c.x, c.y);
    ctx.globalAlpha = 0.18; ctx.fillStyle = colors.ink; ctx.beginPath(); ctx.arc(0, 0, s * 0.46, 0, 7); ctx.fill();
    ctx.globalAlpha = 1; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = '#6a4220'; ctx.lineWidth = Math.max(3, s * 0.12);
    ctx.beginPath(); ctx.moveTo(0, s * 0.42); ctx.lineTo(0, s * 0.08); ctx.lineTo(-s * 0.26, -s * 0.3); ctx.moveTo(0, s * 0.08); ctx.lineTo(s * 0.26, -s * 0.3); ctx.stroke();
    ctx.strokeStyle = '#a8703c'; ctx.lineWidth = Math.max(1, s * 0.04);
    ctx.beginPath(); ctx.moveTo(-s * 0.02, s * 0.36); ctx.lineTo(-s * 0.02, s * 0.12); ctx.stroke();
    var loaded = S.loaded !== -1;
    ctx.strokeStyle = '#3a2c34'; ctx.lineWidth = Math.max(1.5, s * 0.045);
    ctx.beginPath(); ctx.moveTo(-s * 0.26, -s * 0.3); ctx.quadraticCurveTo(0, loaded ? s * 0.02 : -s * 0.22, s * 0.26, -s * 0.3); ctx.stroke();
    ctx.restore();
  }
  function drawGoal(L, g, now) {
    var y0 = oy + g.ys[0] * cs, y1 = oy + (g.ys[g.ys.length - 1] + 1) * cs, d = cs * 0.55, x0 = g.side === 1 ? ox + L.w * cs + cs * 0.08 : ox - cs * 0.08, dir = g.side === 1 ? 1 : -1;
    var net = g.own ? '#5b8fd8' : '#e0574a';
    ctx.save();
    ctx.globalAlpha = 0.18; ctx.fillStyle = net; ctx.fillRect(Math.min(x0, x0 + d * dir), y0, d, y1 - y0);
    ctx.globalAlpha = 0.5; ctx.strokeStyle = net; ctx.lineWidth = 1;
    for (var k = 1; k < 5; k++) { var xx = x0 + dir * d * k / 5; ctx.beginPath(); ctx.moveTo(xx, y0); ctx.lineTo(xx, y1); ctx.stroke(); }
    for (var yy = y0 + cs * 0.2; yy < y1; yy += cs * 0.2) { ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x0 + d * dir, yy); ctx.stroke(); }
    ctx.globalAlpha = 1; ctx.lineCap = 'round'; ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(3, cs * 0.1);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + d * dir, y0); ctx.lineTo(x0 + d * dir, y1); ctx.lineTo(x0, y1); ctx.stroke();
    ctx.strokeStyle = mixColor(net, '#000', 0.25); ctx.lineWidth = Math.max(1, cs * 0.03);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y1); ctx.stroke();
    // A small label over the goal: yours, or the one to score in.
    ctx.fillStyle = colors.ink; ctx.globalAlpha = 0.85; ctx.font = '700 ' + Math.max(10, Math.round(cs * 0.22)) + 'px Figtree,system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    ctx.fillText(window.UnwindI18n.t(g.own ? 'Your goal' : 'Score here'), x0 + dir * d / 2, y0 - cs * 0.12);
    if (!g.own) {
      var bob = reduced ? 0 : Math.sin(now / 300) * cs * 0.06, ax = x0 + dir * d / 2, ay = y0 - cs * 0.5;
      ctx.globalAlpha = 0.8; ctx.strokeStyle = '#e0574a'; ctx.lineWidth = Math.max(2, cs * 0.06);
      ctx.beginPath(); ctx.moveTo(ax - cs * 0.18 + bob, ay - cs * 0.1); ctx.lineTo(ax + cs * 0.02 + bob, ay - cs * 0.1); ctx.moveTo(ax - cs * 0.06 + bob, ay - cs * 0.2); ctx.lineTo(ax + cs * 0.04 + bob, ay - cs * 0.1); ctx.lineTo(ax - cs * 0.06 + bob, ay); ctx.stroke();
    }
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function drawSlot(sl, filled) {
    var c = px([sl.x, sl.y]), s = cs * 0.86;
    ctx.save();
    ctx.globalAlpha = filled ? 0.25 : 0.55; ctx.strokeStyle = colors.ink; ctx.lineWidth = Math.max(1.5, cs * 0.04); ctx.setLineDash([cs * 0.1, cs * 0.08]);
    ctx.beginPath(); ctx.roundRect(c.x - s / 2, c.y - s / 2, s, s, cs * 0.16); ctx.stroke(); ctx.setLineDash([]);
    if (!filled) { ctx.globalAlpha = 0.28; ctx.fillStyle = colors.ink; ctx.font = '700 ' + Math.round(cs * 0.5) + 'px Georgia,"Times New Roman",serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(sl.ch, c.x, c.y + cs * 0.03); }
    ctx.restore(); ctx.globalAlpha = 1;
  }
  // Under the arrows: slots, goals and the slingshot.
  function drawSpecialsUnder(now, L, S) {
    (L.slots || []).forEach(function (sl) { var i = E.propAt(L, S, sl.y * L.w + sl.x); drawSlot(sl, i >= 0); });
    (L.nests || []).forEach(function (n) { drawNest(px(n), E.propAt(L, S, n[1] * L.w + n[0]) >= 0, now); });
    (L.goals || []).forEach(function (g) { drawGoal(L, g, now); });
    if (L.sling) drawSling(L, S);
  }
  // Over the arrows: walls, props (resting or on the move) and effects. b is the board on screen.
  function drawSpecialsOver(now, L, S, b, anims, fx) {
    Object.keys(L.wallAt || {}).forEach(function (k) { if (!S.broken[k]) drawWall(k); });
    var moving = {};
    anims.forEach(function (an) { if (now < an.start + an.dur + 30) moving[an.id] = 1; });
    if (anims === propAnims || anims.live) trips.forEach(function (o) { moving[o.id] = 1; });
    var hideBall = anims === propAnims || anims.live ? performance.now() < ballHiddenUntil : false;
    (S.props || []).forEach(function (p) {
      if (p.gone || moving[p.id] || (hideBall && p.kind === 'ball')) return;
      var c = px([p.x, p.y]), held = p.kind === 'letter' && L.slotAt && L.slotAt[p.y * L.w + p.x] === p.ch;
      // A bird on the slingshot sits small in its band, so the slingshot stays easy to see.
      if (p.kind === 'bird' && p.loaded) { drawBird(c.x, c.y - cs * 0.2, cs * 0.36, p.color || '#3d8bf2', 1, false, now); return; }
      drawProp(p, c.x, c.y, now, { glow: held, face: p.face || 1 });
    });
    anims.forEach(function (an) {
      // A part of a trip is drawn only while it runs: once the prop moves to the next board it is gone from this one.
      // A prop that waits for its turn (knocked out of a nest) stays where it is until then.
      if (an.b !== b || now > an.start + an.dur + 30) return;
      if (now < an.start && !an.hold) return;
      var at = animAt(an, now), c = px([at.x, at.y]), total = pathCells(an.pts), alpha = 1;
      // Fades go by distance: the last stretch of a prop leaving, the first stretch of one arriving.
      if (an.fadeOut) alpha = Math.min(alpha, Math.max(0, Math.min(1, (total - at.dist) / 0.7)));
      var dx = an.pts[an.pts.length - 1][0] - an.pts[0][0];
      ctx.save(); ctx.globalAlpha = alpha;
      // A prop crossing to another board is cut off exactly at the board's edge, so it slides out (and in) bit by bit.
      var edgeClip = an.edgeOut || an.edgeIn, m = edgeClip ? 0.15 : 1.2;
      ctx.beginPath(); ctx.rect(ox - cs * m, oy - cs * m, L.w * cs + cs * m * 2, L.h * cs + cs * m * 2); ctx.clip();
      if (an.kind === 'ball' && !reduced) {
        // A short streak behind a rolling ball.
        var back = animAt({ pts: an.pts, start: an.start, dur: an.dur, easeOut: an.easeOut }, now - 70), bc = px([back.x, back.y]);
        ctx.globalAlpha = 0.25 * alpha; ctx.strokeStyle = '#fff'; ctx.lineWidth = cs * 0.3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bc.x, bc.y); ctx.lineTo(c.x, c.y); ctx.stroke(); ctx.globalAlpha = alpha;
      }
      drawProp({ kind: an.kind, color: an.color, ch: an.ch }, c.x, c.y - (an.fly ? cs * Math.sin(at.t * Math.PI) * 0.18 : 0), now, { turn: at.dist * 1.9 * (dx < 0 ? -1 : 1), face: dx < 0 ? -1 : 1, fly: an.fly, fast: an.fast });
      ctx.restore();
    });
    fx.forEach(function (f) { if (f.b === b || f.kind === 'goal' || f.kind === 'flyaway') drawSpecialFx(f, now); });
    if (aim && aim.b === b && S.loaded !== -1 && L.sling) drawAim(now, L, S);
  }
  /* A bird that leaves the play area does not just vanish: it flies off over the whole screen, big and flapping,
     along one of several flight paths picked at random. Each path takes the time t (0 to 1) and returns where the
     bird is, in screen pixels, and how big it is. */
  var FLIGHTS = [
    // A swoop: out, a wide turn, and across the screen to the far side.
    function (f, t) {
      var o = flyOut(f), right = f.dir === 1 || (f.dir !== 3 && f.x0 < vw / 2);
      return bez4(t, [f.x0, f.y0], [f.x0 + o[0] * vw * 0.3, f.y0 + o[1] * vh * 0.2 - vh * 0.18], [vw * (right ? 0.55 : 0.45), vh * 0.12], [right ? -vw * 0.25 : vw * 1.25, vh * 0.3]);
    },
    // A loop the loop, then away up past the top corner.
    function (f, t) {
      var o = flyOut(f), cx = Math.max(vw * 0.25, Math.min(vw * 0.75, f.x0 + o[0] * vw * 0.12)), cy = Math.max(vh * 0.3, f.y0 - vh * 0.22), r = Math.min(vw, vh) * 0.17;
      if (t < 0.22) { var u = t / 0.22; return [f.x0 + (cx - f.x0) * u, f.y0 + (cy + r - f.y0) * u]; }
      if (t < 0.68) { var a = Math.PI / 2 + (t - 0.22) / 0.46 * Math.PI * 2 * (o[0] < 0 ? 1 : -1); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }
      var v = (t - 0.68) / 0.32, side = o[0] < 0 ? -1 : 1;
      return [cx + side * v * vw * 0.8, cy + r - v * v * (cy + r + vh * 0.25)];
    },
    // A happy flutter straight up, weaving from side to side.
    function (f, t) {
      var x = f.x0 + Math.sin(t * Math.PI * 5) * vw * 0.08 * Math.min(1, t * 3), y = f.y0 - t * t * (f.y0 + vh * 0.25) - t * vh * 0.1;
      return [Math.max(vw * 0.1, Math.min(vw * 0.9, x)), y];
    },
    // A widening spiral up and away.
    function (f, t) {
      var cx = vw * 0.5 + (f.x0 - vw * 0.5) * (1 - t), cy = f.y0 - t * (f.y0 + vh * 0.2), r = Math.min(vw, vh) * (0.05 + t * 0.32), a = t * Math.PI * 4.5;
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.45];
    },
    // A dip towards the water, then a long glide up across the screen.
    function (f, t) {
      var right = f.dir === 3 ? false : f.dir === 1 ? true : f.x0 < vw / 2;
      return bez4(t, [f.x0, f.y0], [f.x0 + (right ? -1 : 1) * vw * 0.1, Math.min(vh * 0.92, f.y0 + vh * 0.3)], [vw * (right ? 0.6 : 0.4), vh * 0.75], [right ? vw * 1.25 : -vw * 0.25, -vh * 0.1]);
    }
  ];
  function flyOut(f) { return [[0, -1], [1, 0], [0, 1], [-1, 0]][f.dir]; }
  function bez4(t, p0, p1, p2, p3) {
    var e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, u = 1 - e;
    return [0, 1].map(function (k) { return u * u * u * p0[k] + 3 * u * u * e * p1[k] + 3 * u * e * e * p2[k] + e * e * e * p3[k]; });
  }
  function drawFlyaway(f, now) {
    var t = (now - f.start) / f.dur;
    if (t < 0 || t > 1) return;
    var path = FLIGHTS[f.pattern || 0], p = path(f, t), q = path(f, Math.min(1, t + 0.01));
    var size = cs * (0.45 + Math.sin(Math.min(1, t * 1.6) * Math.PI / 2) * 1.5);
    ctx.save(); ctx.globalAlpha = t < 0.06 ? t / 0.06 : 1;
    drawBird(p[0], p[1], size, f.color || '#3d8bf2', q[0] >= p[0] ? 1 : -1, true, now);
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function drawSpecialFx(f, now) {
    var t = (now - f.start) / f.dur;
    if (t < 0 || t > 1) return;
    if (f.kind === 'flyaway') { drawFlyaway(f, now); return; }
    var e = 1 - Math.pow(1 - t, 3);
    if (f.cell) f = Object.assign({}, f, { p: px(f.cell) });
    ctx.save();
    if (f.kind === 'splinters') {
      var g = wallSeg(f.key);
      drawWall(f.key, Math.max(0, 1 - t * 2.5));
      for (var i = 0; i < 9; i++) {
        var a = i * 0.7 + 0.4, d = cs * (0.1 + e * 0.9);
        ctx.globalAlpha = 1 - t; ctx.fillStyle = i % 2 ? '#9a6234' : '#c48a54';
        ctx.save(); ctx.translate(g.x + Math.cos(a) * d, g.y + Math.sin(a) * d + e * e * cs * 0.4); ctx.rotate(a + t * 5); ctx.fillRect(-cs * 0.09, -cs * 0.025, cs * 0.18, cs * 0.05); ctx.restore();
      }
    } else if (f.kind === 'eggs') {
      // Cracked eggs and a splash of yolk.
      ctx.globalAlpha = 1 - t * 0.6;
      ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.ellipse(f.p.x, f.p.y + cs * 0.1, cs * (0.18 + e * 0.25), cs * (0.08 + e * 0.1), 0, 0, 7); ctx.fill();
      for (var sh = 0; sh < 8; sh++) { var a5 = sh * 0.8, d5 = cs * (0.1 + e * 0.6); ctx.fillStyle = sh % 2 ? '#e8f2ff' : '#cde7f7'; ctx.save(); ctx.translate(f.p.x + Math.cos(a5) * d5, f.p.y - Math.abs(Math.sin(a5)) * d5 * 0.8 + e * e * cs * 0.3); ctx.rotate(a5 + t * 4); ctx.beginPath(); ctx.moveTo(-cs * 0.06, 0); ctx.lineTo(0, -cs * 0.07); ctx.lineTo(cs * 0.06, 0); ctx.closePath(); ctx.fill(); ctx.restore(); }
    } else if (f.kind === 'doomedWall') {
      if (!f.trip.done) drawWall(f.key);
    } else if (f.kind === 'doomed') {
      // An arrow a bird is about to break stays in sight until the bird reaches it.
      if (f.trip ? !f.trip.done : now < f.hitAt) { arrowRim(f.pts, 0, f.len, 0, 1); setStroke(f.color, Math.max(3, cs * 0.17), 1); var res = strokeWindow(f.pts, 0, f.len); chevron(res.end, res.tan, cs * 0.24); }
    } else if (f.kind === 'tackle') {
      // A tackler crossing the board: a red arrow with grass flying up behind it.
      if (f.trip.i === f.leg && !f.trip.done && now >= f.trip.segStart) {
        var tq = Math.min(1, (now - f.trip.segStart) / segDur(f.trip, f.trip.segs[f.leg])), far = pathCells(f.pts) * tq, tw = Math.max(3, cs * 0.17), tl = 1.3;
        for (var gi = 0; gi < 7; gi++) { var gb = pointAlong(f.pts, Math.max(0, far - gi * 0.35)); ctx.globalAlpha = 0.55 - gi * 0.07; ctx.fillStyle = gi % 2 ? '#3f8f2a' : '#7cc23c'; ctx.beginPath(); ctx.ellipse(gb.x, gb.y + cs * (0.16 + 0.05 * Math.sin(now / 40 + gi)), cs * 0.09, cs * 0.05, gi, 0, 7); ctx.fill(); }
        sniperGlow(f.pts, Math.max(0, far - tl), far, tw, now);
        setStroke(arrowColor({ sniper: true }), tw, 1);
        var tr2 = strokeWindow(f.pts, Math.max(0, far - tl), far); chevron(tr2.end, tr2.tan, cs * 0.24);
        sniperSparks(f.pts, Math.max(0, far - tl), far, tr2, now);
      }
    } else if (f.kind === 'impact') {
      ctx.globalAlpha = 1 - t; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(f.p.x, f.p.y, cs * (0.2 + e * 0.7), 0, 7); ctx.fill();
      for (var k = 0; k < 10; k++) { var a4 = k * 0.63 + 0.3, d4 = cs * (0.2 + e * 1.2); ctx.fillStyle = k % 2 ? (f.color || '#d4161f') : colors.ink; ctx.save(); ctx.translate(f.p.x + Math.cos(a4) * d4, f.p.y + Math.sin(a4) * d4); ctx.rotate(a4 + t * 6); ctx.fillRect(-cs * 0.06, -cs * 0.03, cs * 0.12, cs * 0.06); ctx.restore(); }
    } else if (f.kind === 'pop') {
      ctx.globalAlpha = (1 - t) * 0.8; ctx.strokeStyle = f.color || '#fff'; ctx.lineWidth = Math.max(2, cs * 0.06);
      ctx.beginPath(); ctx.arc(f.p.x, f.p.y, cs * (0.25 + e * 0.6), 0, 7); ctx.stroke();
    } else if (f.kind === 'goal') {
      // GOAL! in big letters, with confetti.
      var sc = 0.6 + Math.min(1, t * 4) * 0.5 - Math.max(0, t - 0.8) * 1.5;
      ctx.globalAlpha = Math.min(1, (1 - t) * 4);
      ctx.translate(vw / 2, oy + current.level.h * cs / 2); ctx.scale(sc, sc);
      ctx.font = '900 ' + Math.round(Math.min(vw * 0.2, 96)) + 'px Figtree,system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 10; ctx.strokeStyle = '#1d1d2a'; ctx.strokeText(window.UnwindI18n.t('GOAL!'), 0, 0);
      ctx.fillStyle = '#ffd23f'; ctx.fillText(window.UnwindI18n.t('GOAL!'), 0, 0);
      ctx.setTransform(boardDpr, 0, 0, boardDpr, 0, 0);
      for (var c2 = 0; c2 < 40; c2++) {
        var cx = (c2 * 97) % vw, cy = -20 + e * (vh + 40) * (0.6 + (c2 % 5) * 0.12) - (c2 % 7) * 30;
        ctx.globalAlpha = 1 - t * 0.6; ctx.fillStyle = ['#ffd23f', '#e0574a', '#5b8fd8', '#4fb06d', '#fff'][c2 % 5];
        ctx.save(); ctx.translate(cx + Math.sin(now / 200 + c2) * 12, cy); ctx.rotate(now / 150 + c2); ctx.fillRect(-4, -2, 8, 4); ctx.restore();
      }
    }
    ctx.restore(); ctx.globalAlpha = 1;
  }
  // Aiming: four chevrons round the slingshot, and a dashed line showing where each throw would go.
  function drawAim(now, L, S) {
    var c = px([L.sling.x, L.sling.y]), pulse = reduced ? 1 : 0.85 + 0.15 * Math.sin(now / 160);
    for (var d = 0; d < 4; d++) {
      var pv = aim.preview && aim.preview[d];
      if (pv && pv.pts.length > 1) {
        ctx.save(); ctx.globalAlpha = 0.55; ctx.strokeStyle = colors.hint; ctx.lineWidth = Math.max(2, cs * 0.06); ctx.setLineDash([cs * 0.12, cs * 0.12]); ctx.lineDashOffset = -now / 40; ctx.lineCap = 'round';
        ctx.beginPath(); pv.pts.forEach(function (q, i) { var p = px(q); ctx[i ? 'lineTo' : 'moveTo'](p.x, p.y); }); ctx.stroke(); ctx.restore();
      }
      var lit = aim.hint === d, cx = c.x + E.DX[d] * cs * 0.95, cy = c.y + E.DY[d] * cs * 0.95, r = cs * (lit ? 0.38 : 0.3) * pulse;
      if (lit) { ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(cx, cy, r * 1.5, 0, 7); ctx.fill(); ctx.restore(); }
      ctx.save(); ctx.globalAlpha = aim.hint === undefined || lit ? 0.95 : 0.4; ctx.fillStyle = colors.hint; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
      ctx.strokeStyle = colors.card; ctx.lineWidth = Math.max(2, cs * 0.07); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      chevron({ x: cx + E.DX[d] * r * 0.35, y: cy + E.DY[d] * r * 0.35 }, [E.DX[d], E.DY[d]], r * 0.7);
      ctx.restore();
    }
  }
  function keeperTag(c) {
    var r = Math.max(6.5, cs * 0.17), x = c.x + cs * 0.24, y = c.y - cs * 0.22;
    ctx.save(); ctx.globalAlpha = 1; ctx.fillStyle = '#fff6d6'; ctx.strokeStyle = '#1d1d2a'; ctx.lineWidth = Math.max(1, r * 0.14);
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1d1d2a'; ctx.font = '800 ' + Math.round(r * 1.05) + 'px Figtree,system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('GK', x, y + r * 0.06);
    ctx.restore();
  }

  /* Playing */
  function specialSound(kind) {
    if (kind === 'kick') { pluck(196, 0, 0.16, 0.25); pluck(98, 0, 0.18, 0.3); }
    else if (kind === 'chirp') { pluck(1567.98, 0, 0.06, 0.25); pluck(1975.53, 0.07, 0.05, 0.25); }
    else if (kind === 'throw') { pluck(523.25, 0, 0.08, 0.3); pluck(783.99, 0.05, 0.07, 0.3); pluck(1046.5, 0.1, 0.06, 0.4); }
    else if (kind === 'crack') { thud(); pluck(130.8, 0.02, 0.14, 0.2); }
    else if (kind === 'slide') pluck(392, 0, 0.07, 0.25);
    else if (kind === 'slot') { pluck(880, 0, 0.09, 0.8); pluck(1318.5, 0.08, 0.07, 0.9); }
    else if (kind === 'whistle') whistle(0.42);
    else if (kind === 'out') { whistle(0.18); setTimeout(function () { whistle(0.18); }, 260); }
  }
  // A referee's whistle: a high note with a fast trill.
  function whistle(len) {
    var c = audio(); if (!c || !audioPrefs.sound || !sfxBus) return;
    var t = c.currentTime + 0.01, o = c.createOscillator(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
    o.type = 'sine'; o.frequency.value = 2350; lfo.frequency.value = 38; lg.gain.value = 120; lfo.connect(lg); lg.connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.02); g.gain.setValueAtTime(0.12, t + len - 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(sfxBus); o.start(t); lfo.start(t); o.stop(t + len + 0.05); lfo.stop(t + len + 0.05);
  }
  function specialFxAdd(f) { f.start = f.start || performance.now(); f.dur = f.dur || 600; specialFx.push(f); }
  // A push: the arrow nudges forward and back, and the prop slides, rolls or steps. No life is lost.
  function specialPushed(rt, res, now) {
    var l = current.level, b = curIdx();
    res.results.forEach(function (r) {
      var m = l.arrows[r.id];
      bounces[r.id] = { start: now, reach: Math.max(0.14, r.check.dist - 0.62), pts: m.kind === 'compass' ? null : trackOf(m, r.check) };
    });
    var moved = res.pushed.some(function (pu) { return pu.moved; });
    if (!moved) {
      var pu0 = res.pushed[0], p0 = anyProp(pu0.id) || {};
      nudges[res.results[0].id] = now + 360; pluck(220, 0, 0.07, 0.3);
      setCaption(p0.kind === 'letter' && (res.results[0].check.endDir === 0 || res.results[0].check.endDir === 2) ? 'Letters only move sideways.' : p0.kind === 'bird' && pu0.wall ? 'Only a bird thrown from the slingshot can break wood.' : 'Something is in the way: it cannot move there.');
      return;
    }
    var birdTrips = (rt && rt.birds || []).slice(), chainDelay = 140;
    res.pushed.forEach(function (pu, pi) {
      var p = anyProp(pu.id) || {};
      if (pu.kind === 'ball') {
        var segs = rt && rt.ball ? rt.ball.segs : [{ b: b, path: pu.path }], last = rt && rt.ball ? rt.ball.result : 'moved', spot = rt && rt.ballSpot;
        if (last === 'out') {
          // A ball kicked off the pitch rolls on until it is fully out of sight.
          segs = segs.slice(); var ls = segs[segs.length - 1], lp = ls.path, e1 = lp[lp.length - 1], e0 = lp[lp.length - 2] || e1;
          segs[segs.length - 1] = { b: ls.b, path: lp.concat([[e1[0] + (e1[0] - e0[0]) * 1.2, e1[1] + (e1[1] - e0[1]) * 1.2]]), exit: ls.exit };
        }
        specialSound('kick'); buzz(12);
        startTrip({ segs: segs, kind: 'ball', id: pu.id, perCell: 62, delay: 140, fadeOut: last === 'out', onEnd: function (t) { ballLanded(last, t, spot); } });
        return;
      }
      if (pu.kind === 'bird') {
        var tr = pu.exit ? birdTrips.shift() : null, delay = pi === 0 ? 140 : chainDelay;
        // A bird knocked out of a nest moves once the newcomer has reached the nest.
        chainDelay = delay + Math.max(140, pathCells(pu.path) * 80);
        specialSound('slide');
        startTrip({ segs: tr ? tr.segs : [{ b: b, path: pu.path }], kind: 'bird', id: pu.id, color: p.color, perCell: 80, delay: delay, fly: true, fadeOut: !!(tr && tr.result === 'lost'), onEnd: function (t) {
          if (tr && tr.result === 'lost') { setCaption('The bird flew away.'); birdFlyaway(tr.segs, p.color, t); }
          else if (pu.nest) nestCaption();
          else if (pu.loaded || (tr && tr.loaded)) { specialSound('chirp'); setCaption('The bird is on the slingshot. Tap the slingshot to throw it.'); }
          else if (pu.wall) setCaption('Only a bird thrown from the slingshot can break wood.');
          refresh(); if (inRoom()) coopNav();
        } });
        return;
      }
      // A letter steps one tile sideways, and may then fall.
      specialSound('slide');
      startTrip({ segs: [{ b: b, path: pu.path }], kind: 'letter', id: pu.id, ch: p.ch, perCell: 150, delay: 140, onEnd: function () { animFalls(0); } });
    });
  }
  // Where the last part of a trip leaves its board, in screen pixels, and in which direction.
  function birdFlyaway(segs, color, now) {
    var sg = segs[segs.length - 1], pts = sg.path, end = pts[pts.length - 1], prev = pts[pts.length - 2] || end;
    var dir = end[0] > prev[0] ? 1 : end[0] < prev[0] ? 3 : end[1] < prev[1] ? 0 : 2, c = px(end);
    specialFxAdd({ kind: 'flyaway', b: curIdx(), x0: c.x, y0: c.y, dir: dir, color: color, start: now, dur: 2400, pattern: Math.floor(Math.random() * FLIGHTS.length) });
    [1567.98, 1975.53, 2349.3].forEach(function (f, i) { pluck(f, i * 0.09, 0.05, 0.3); });
  }
  function nestCaption() {
    progress.tutorials = progress.tutorials || {};
    setCaption(progress.tutorials.nestSeen ? 'The bird rests in the nest.' : 'The bird rests in the nest. Never let an arrow hit an empty nest: the eggs would break.');
    progress.tutorials.nestSeen = 1; save('unwind.progress2', progress);
    pluck(1318.5, 0, 0.06, 0.4);
  }
  function ballLanded(last, now, spot) {
    if (last === 'goal') {
      specialSound('whistle'); specialFxAdd({ kind: 'goal', b: curIdx(), dur: 1800 });
      [1, 1.25, 1.5, 2].forEach(function (x, i) { pluck(523.25 * x, 0.1 + i * 0.09, 0.1, 1.2); });
      specialBusy = now + 2400;
      setTimeout(function () { if (!ended) finish(true); }, 1500);
      return;
    }
    if (last === 'out' || last === 'own') {
      collisions++;
      specialSound('out'); buzz(30);
      setCaption(last === 'own' ? 'Own goal! The ball goes back to where it was kicked from.' : 'Out! The ball goes back to where it was kicked from.');
      if (inRoom()) coopSyncLives(); refresh();
      if (state.lives === 0) { finish(false, 'lives'); return; }
      // The message shows first; a second later the ball comes back where it was kicked from.
      var k = spot || coop.room.kick, c = current;
      ballHiddenUntil = Infinity; specialBusy = now + 1600;
      setTimeout(function () {
        if (current !== c || ended) return;
        var wait = 0;
        if (coop.idx !== k.b) { coopSwitch(k.b); wait = 440; }
        var at = performance.now() + wait;
        ballHiddenUntil = at; specialBusy = at + 450;
        specialFxAdd({ kind: 'pop', b: k.b, cell: [k.x, k.y], start: at, dur: 700 });
        setTimeout(function () { if (current === c) pluck(659.25, 0, 0.07, 0.4); }, wait);
      }, 1000);
    }
    whenIdle(specialCheck);
  }
  // Letters that lost their support drop. delay is in milliseconds from now.
  function animFalls(delay) {
    var falls = state.falls || [], b = curIdx();
    falls.forEach(function (f) {
      var p = E.findProp(state, f.id); if (!p) return;
      var dist = f.to[1] - f.from[1], to = f.to;
      startTrip({ segs: [{ b: b, path: [f.from, f.to] }], kind: 'letter', id: p.id, ch: p.ch, delay: delay, gravity: true, durFn: function () { return 220 + dist * 70; }, onEnd: function () {
        pluck(330, 0, 0.08, 0.25);
        if (current.level.slotAt && current.level.slotAt[to[1] * current.level.w + to[0]] !== undefined) specialSound('slot');
      } });
    });
    state.falls = [];
  }
  function aimPreview() {
    var out = [];
    for (var d = 0; d < 4; d++) {
      var states = roomStates().map(function (S) { return { removed: S.removed.slice(), launches: S.launches, lives: S.lives, props: S.props.map(function (p) { return Object.assign({}, p); }), broken: Object.assign({}, S.broken), loaded: S.loaded, ghostFlip: S.ghostFlip, frozen: {}, burning: {}, arrowsRef: S.arrowsRef }; });
      var r = E.throwBird(roomLevels(), states, curIdx(), d);
      var pts = r && r.segs && r.segs[0] ? r.segs[0].path.slice() : [];
      if (r && r.impact && r.impact.b === curIdx() && (!r.segs[1])) pts.push(r.impact.p);
      if (r && r.gone && pts.length) { var lp = pts[pts.length - 1]; pts.push([lp[0] + E.DX[d], lp[1] + E.DY[d]]); }
      out.push({ pts: pts, noop: !r || r.noop });
    }
    return out;
  }
  function specialTapCode(id) {
    var now = performance.now();
    if (id === -9) { aim = null; setCaption(inRoom() ? coopBoardCaption(coop.idx) : baseCaption()); return; }
    if (id === -10) {
      if (state.loaded === -1) { setCaption('Push a bird onto the slingshot with an arrow.'); pluck(220, 0, 0.07, 0.3); return; }
      if (aim) { aim = null; setCaption(inRoom() ? coopBoardCaption(coop.idx) : baseCaption()); return; }
      aim = { b: curIdx(), start: now, preview: aimPreview() };
      specialSound('chirp'); setCaption('Choose where to throw the bird.');
      return;
    }
    if (id <= -11 && id >= -14) throwFrom(-11 - id, now);
  }
  function throwFrom(d, now) {
    var b = curIdx(), levels = roomLevels(), states = roomStates();
    var loadedBird = E.findProp(state, state.loaded), color = loadedBird && loadedBird.color;
    var r = E.throwBird(levels, states, b, d);
    if (aim && aim.hint !== undefined) setCaption(inRoom() ? coopBoardCaption(coop.idx) : baseCaption());
    aim = null;
    if (!r) return;
    if (r.noop) { setCaption('Something is right in front of it.'); pluck(220, 0, 0.07, 0.3); return; }
    specialSound('throw'); buzz(10);
    // A bird resting in the nest it lands in waits there until the thrown bird arrives, then is knocked on.
    var chainTrip = null;
    if (r.chain) {
      var ch = r.chain, q = anyProp(ch.slide.id) || {}, csegs = ch.trip ? ch.trip.segs : [{ b: ch.b, path: ch.slide.path }];
      chainTrip = startTrip({ segs: csegs, kind: 'bird', id: ch.slide.id, color: q.color, perCell: 80, delay: 1e9, fly: true, fadeOut: !!(ch.trip && ch.trip.result === 'lost'), onEnd: function (t2) { if (ch.trip && ch.trip.result === 'lost') birdFlyaway(csegs, q.color, t2); else if (ch.slide.loaded) specialSound('chirp'); refresh(); } });
    }
    var trip = startTrip({ segs: r.segs, kind: 'bird', id: r.id, color: color, perCell: 60, delay: 60, fly: true, fast: true, linear: true, fadeOut: r.gone, onEnd: function (t) {
      if (r.broke) { specialFxAdd({ kind: 'splinters', b: r.broke.b, key: r.broke.key, start: t, dur: 700 }); specialSound('crack'); buzz(20); }
      if (r.destroyed) {
        var m2 = levels[r.destroyed.b].arrows[r.destroyed.id];
        specialFxAdd({ kind: 'impact', b: r.destroyed.b, cell: m2.cells[m2.cells.length >> 1], color: '#b3122e', start: t, dur: 600 });
        sniperBlast();
        progress.tutorials = progress.tutorials || {};
        if (!progress.tutorials.birdHit) { progress.tutorials.birdHit = 1; save('unwind.progress2', progress); setCaption('A thrown bird breaks the first arrow it hits.'); }
      } else if (r.impact && !r.broke) specialFxAdd({ kind: 'pop', b: r.impact.b, cell: r.impact.p, dur: 500, start: t });
      if (r.gone) { setCaption('The bird flew away.'); birdFlyaway(r.segs, color, t); }
      if (r.nest) nestCaption();
      if (r.loaded) specialSound('chirp');
      // The bird that was resting in the nest is knocked on now.
      if (chainTrip) chainTrip.segStart = t;
      refresh(); if (inRoom()) coopNav();
      if (inRoom() && coopAllWon()) { finish(true); return; }
      whenIdle(specialCheck);
    } });
    if (r.broke) specialFxAdd({ kind: 'doomedWall', b: r.broke.b, key: r.broke.key, trip: trip, start: now, dur: 1e9 });
    if (r.destroyed) {
      var m = levels[r.destroyed.b].arrows[r.destroyed.id];
      specialFxAdd({ kind: 'doomed', b: r.destroyed.b, pts: m.cells.concat([[E.headOf(m)[0] + E.DX[m.dir] * 2, E.headOf(m)[1] + E.DY[m.dir] * 2]]), len: lengthOf(m), color: arrowColor(m), trip: trip, start: now, dur: 1e9 });
    }
  }
  // Anything left to do? Matchday and Fowl Play look at every board. A poem line is lost as soon as it can no
  // longer be finished.
  function specialCheck() {
    if (ended || !current) return;
    var kind = special(), levels = roomLevels(), states = roomStates();
    if (kind === 'poem') { poemCheck(); return; }
    if (kind === 'sling' && inRoom() && coopAllWon()) return;
    // A tackler still on its way may change everything.
    if (inRoom() && (coop.tackling || coop.boards.some(function (B) { return B.queue.length; }))) return;
    var any = levels.some(function (L, i) { return E.anyMove(L, states[i]); });
    if (!any) stuckSoon(kind === 'football' ? 'No moves left: the ball can no longer reach the goal.' : 'No moves left: some arrows can never leave now.');
  }
  function stuckSoon(why) {
    var c = current;
    whenIdle(function () { setTimeout(function () { if (current === c && !ended) { setCaption(why); finish(false, 'stuck'); } }, 600); });
  }

  /* Poems of the sea: a challenge played one line at a time, each line on its own board with the normal level
     controls. Losing a line retries that line. The hint button can also go back to an earlier line. */
  var POEMS = [{ id: 'po-1', key: 'poem', title: 'The Way Home' }, { id: 'po-2', key: 'poem2', title: 'Among the Stars' }];
  function poemProgress(id) {
    if (!progress.poems || typeof progress.poems !== 'object') progress.poems = {};
    var pr = progress.poems[id];
    if (!pr || typeof pr !== 'object') pr = progress.poems[id] = { written: [], at: 0, hits: 0 };
    // Progress saved by older builds (or for boards that have since changed) is repaired, never trusted.
    if (!Array.isArray(pr.written)) pr.written = [];
    if (typeof pr.at !== 'number' || !(pr.at >= 0)) pr.at = 0;
    if (typeof pr.hits !== 'number') pr.hits = 0;
    return pr;
  }
  function openPoem(line, idx) {
    if (DEMO) { demoLocked(function () { levelsSheet('poems'); }); return; }
    idx = idx || 0;
    var P = POEMS[idx], pr = poemProgress(P.id);
    rememberGame({ k: 'poem', i: idx });
    if (pr.finished) { pr.written = []; pr.at = 0; pr.hits = 0; pr.rewound = false; pr.finished = false; }
    var room = E.specialRoom(P.key, window.UnwindI18n.lang()), n = room.boards.length;
    if (line === undefined) line = pr.at || 0;
    line = Math.max(0, Math.min(n - 1, line));
    var L = room.boards[line];
    // Fables have no lives: bumps only cost the star.
    L.lives = null; L.hints = 1;
    L.caption = line === 1 && !(progress.tutorials && progress.tutorials.poemBackTip) ? 'Line 2 of ' + n + ': tap this message to go back to line 1.' : 'Line ' + (line + 1) + ' of ' + n + ': push the letters into their slots.';
    save('unwind.progress2', progress);
    begin({ id: P.id, mode: 'poem', poem: idx, line: line, n: n, lines: room.boards.map(function (B) { return B.line; }), level: L, title: P.title + ' · Line ' + (line + 1) + ' of ' + n, chapter: CHAPTERS[timeChapter()], sunY: 40 });
    state.safe = false; poemUndo = []; trips = []; propAnims = []; specialFx = []; aim = null; specialBusy = 0; ballHiddenUntil = 0;
    boardLayer = null; refresh();
  }
  function lineHtml(line, glow) {
    var esc = function (t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
    return esc(line).replace(/\{([^}]*)\}/, function (_, w) { return '<b class="' + (glow ? 'glow' : '') + '">' + esc(w) + '</b>'; });
  }
  function poemCheck() {
    if (ended || current.mode !== 'poem') return;
    if (E.slotsDone(current.level, state)) { poemLineDone(); return; }
  }
  function poemLineDone() {
    var c = current, P = POEMS[c.poem], pr = poemProgress(P.id), i = c.line;
    ended = true; refresh();
    pr.written[i] = true; pr.hits = (pr.hits || 0) + collisions;
    // Each line keeps its own moon (written) and star (written without a single bump), like a level.
    progress.done[P.id + '-' + (i + 1)] = true; if (collisions === 0 && !c.rewound) progress.perfect[P.id + '-' + (i + 1)] = true;
    // Back on an earlier line, finishing it returns to the furthest line; otherwise the next unwritten one.
    var next = -1;
    if (i < pr.at && !pr.written[pr.at]) next = pr.at;
    else for (var k = i + 1; k < c.n; k++) if (!pr.written[k]) { next = k; break; }
    if (next < 0) for (var k2 = 0; k2 < c.n; k2++) if (!pr.written[k2]) { next = k2; break; }
    if (next >= 0) pr.at = Math.max(pr.at, next);
    save('unwind.progress2', progress);
    [0, 4, 7, 12].forEach(function (s, k) { pluck(392 * Math.pow(2, s / 12), 0.15 + k * 0.12, 0.09, 1.6); });
    var host = $('poemCard') || (function () { var d = document.createElement('div'); d.id = 'poemCard'; d.className = 'poemcard notr'; d.setAttribute('aria-live', 'polite'); document.body.appendChild(d); return d; })();
    host.innerHTML = '<div class="pc-in">' + c.lines.map(function (ln, k) { return pr.written[k] ? '<p class="' + (k === i ? 'new' : 'old') + '">' + lineHtml(ln, k === i) + '</p>' : ''; }).join('') + '</div>';
    host.hidden = false; host.classList.remove('out');
    void host.offsetWidth; host.classList.add('on');
    setTimeout(function () {
      host.classList.add('out');
      setTimeout(function () { host.hidden = true; host.classList.remove('on', 'out'); }, 500);
      if (current !== c) return;
      // The poem counts as cleared the moment its last line is written, even if the finale is never closed.
      if (next < 0) { pr.finished = true; progress.done[P.id] = true; if (!pr.hits && !pr.rewound) progress.perfect[P.id] = true; save('unwind.progress2', progress); poemFinale(function () { ended = false; finish(true); }, c.lines); }
      else openPoem(next, c.poem);
    }, 3600);
  }
  /* ---------- Challenge hints: unlimited, and they aim at the challenge's goal, not at clearing the board ---------- */
  function roomChallenge() { return !!(current && current.mode === 'challenge' && current.coop && coop && !coop.online); }
  // A copy of a board state that the search can play on without touching the real one.
  function hintFlat(v) {
    if (Array.isArray(v)) { for (var i = 0; i < v.length; i++) if (v[i] && typeof v[i] === 'object') return false; return true; }
    for (var k in v) if (v[k] && typeof v[k] === 'object') return false;
    return true;
  }
  function hintClone(S) {
    var o = {};
    for (var k in S) {
      var v = S[k];
      if (k === 'arrowsRef') o[k] = v;
      else if (k === 'history' || k === 'snaps') o[k] = [];
      else if (!v || typeof v !== 'object') o[k] = v;
      else if (hintFlat(v)) o[k] = Array.isArray(v) ? v.slice() : Object.assign({}, v);
      else o[k] = JSON.parse(JSON.stringify(v));
    }
    return o;
  }
  // Wind turns arrows on the level itself: the search must not turn the real ones.
  function hintLevel(l) { return E.hasEffect && E.hasEffect(l, 'autumn') ? null : l; }
  function hintGoalMet(g, l, S) {
    if (g === 'golden') return !!(S.freed && Object.keys(S.freed).length);
    if (g === 'thaw') return Object.keys(S.frozen || {}).length === 0;
    if (g === 'red') { var reds = l.arrows.filter(function (a) { return a.red !== undefined; }); return reds.length > 0 && reds.every(function (a) { return S.removed[a.id]; }); }
    return E.isWon(S);
  }
  // Ways a single-board challenge is lost: a life gone, a red card run out, or the board cleared before the goal.
  function hintGoalLost(g, l, S) {
    if (S.lives < 99) return true;
    if (g === 'red' && l.arrows.some(function (a) { return a.red !== undefined && !S.removed[a.id] && E.hasRedCard(S, a); })) return true;
    return E.isWon(S) && !hintGoalMet(g, l, S);
  }
  function hintKey(S) {
    var burn = Object.keys(S.burning || {}).filter(function (k) { return S.burning[k] > S.launches; }).sort().join(',');
    return S.removed.map(Number).join('') + '|' + (S.launches % 4) + '|' + Object.keys(S.frozen || {}).sort().join(',') + '|' + Object.keys(S.freed || {}).join(',') + '|' + ((S.ghostFlip || 0) % 2) + '|' + burn + '|' + JSON.stringify(S.hostage || 0);
  }
  // Plays one move on a copied state the way the game would. False if it costs a life, does nothing or loses the challenge.
  function hintPlay(g, l, S, id) {
    if (S.removed[id] || !E.isReady(S, l.arrows[id])) return false;
    var before = hintKey(S), res = E.tap(l, S, id);
    // A blocked arrow is still a move if it changed the board for free, like thawing the frozen arrow it hit.
    if (!res.ok && (S.lives < 99 || hintKey(S) === before)) return false;
    // (On windy boards the search skips the season step, since wind would turn the real arrows.)
    if (res.ok && !res.won && hintLevel(l)) E.seasonStep(l, S);
    return !hintGoalLost(g, l, S);
  }
  // Every one-board challenge comes with a known solution. While the board matches a point on it, its next move is the hint.
  function hintFromSolution() {
    var c = CHALLENGES[current.index], l = current.level, g = current.goal, now = hintKey(state);
    if (!c || !c.solution) return -1;
    var S = E.newState(l);
    S.lives = 99; S.safe = state.safe; S.keepIce = state.keepIce;
    (c.frozen || []).forEach(function (id) { S.frozen[id] = 9999; });
    for (var i = 0; i < c.solution.length; i++) {
      if (hintKey(S) === now) return g === 'moon' && moonHides(l.arrows[c.solution[i]]) ? -1 : c.solution[i];
      if (!hintPlay(g, l, S, c.solution[i])) return -1;
    }
    return -1;
  }
  // Off the known solution: play on at random from here, many times, and keep a run that reaches the goal.
  function hintByPlaying(until) {
    var l = current.level, g = current.goal;
    while (performance.now() < until) {
      var S = hintClone(state), first = -1;
      S.lives = 99;
      for (var n = 0; n < 150; n++) {
        var ids = l.arrows.filter(function (a) { return !S.removed[a.id] && E.isReady(S, a) && !(first < 0 && g === 'moon' && moonHides(a)); }).map(function (a) { return a.id; }), done = false;
        while (ids.length && !done) {
          var id = ids.splice(Math.floor(Math.random() * ids.length), 1)[0], T = hintClone(S);
          if (hintPlay(g, l, T, id)) { S = T; done = true; if (first < 0) first = id; }
        }
        if (!done) break;
        if (hintGoalMet(g, l, S)) return first;
      }
    }
    return -1;
  }
  // Shortest way to the goal on one board. Returns the first arrow of it, -1 if none was found.
  function challengeHintSingle() {
    var known = hintFromSolution();
    if (known >= 0) return { id: known, exhausted: true };
    var l = current.level, g = current.goal, start = hintClone(state), t0 = performance.now();
    start.lives = 99;
    var seen = {}, queue = [{ S: start, first: -1 }], head = 0;
    seen[hintKey(start)] = 1;
    while (head < queue.length) {
      var cur = queue[head++];
      for (var i = 0; i < l.arrows.length; i++) {
        var a = l.arrows[i];
        if (cur.S.removed[a.id] || !E.isReady(cur.S, a)) continue;
        // Under the moon, only point at an arrow the player can see.
        if (cur.first === -1 && g === 'moon' && moonHides(a)) continue;
        if (performance.now() - t0 > 700) return { id: hintByPlaying(t0 + 2200), exhausted: false };
        var S = hintClone(cur.S);
        if (!hintPlay(g, l, S, a.id)) continue;
        var first = cur.first === -1 ? a.id : cur.first;
        if (hintGoalMet(g, l, S)) return { id: first, exhausted: true };
        var k = hintKey(S);
        if (seen[k]) continue;
        seen[k] = 1; queue.push({ S: S, first: first });
      }
    }
    return { id: -1, exhausted: true };
  }
  // The same on several boards: twins leave together, hostages count down, envelopes post and sniper shots land.
  function challengeHintRoom() {
    var levels = coop.boards.map(function (B) { return B.level; }), g = current.goal, groups = coop.room.groups, n = coop.n, until = performance.now() + 2500, exhausted = true;
    var met = function (sts) {
      return hostagesSafe(levels, sts);
    };
    var apply = function (sts, b, id) {
      var L = levels[b], S = sts[b], a = L.arrows[id], res = E.tap(L, S, id);
      if (res.opened !== undefined) return true;
      if (!res.ok) return false;
      if (a.coopGroup !== undefined && groups[a.coopGroup]) groups[a.coopGroup].members.forEach(function (m) { if (m[0] !== b && !sts[m[0]].removed[m[1]]) E.tap(levels[m[0]], sts[m[0]], m[1]); });
      var lost = E.hostageTick(levels, sts, b);
      if (lost && lost.length) return false;
      E.roomMail(levels, sts);
      for (var k = 0; k < res.results.length; k++) {
        var r = res.results[k], m = L.arrows[r.id];
        if (!m.sniper) continue;
        var to = E.coopNeighbour(b, r.check.endDir, n);
        if (to < 0) continue;
        var corner = r.check.path && r.check.path.length ? r.check.path[r.check.path.length - 1] : E.headOf(m);
        var T = levels[to], TS = sts[to], hit = coopWalk(T, TS, coopEntry(T, r.check.endDir, corner), r.check.endDir);
        var target = T.arrows.some(function (x) { return x.hostage && !TS.removed[x.id]; });
        if (g === 'snipe' && target && !(hit.kind === 'arrow' && T.arrows[hit.id].hostage)) return false;
        if (hit.kind === 'arrow') { TS.removed[hit.id] = true; delete TS.frozen[hit.id]; }
      }
      return !sts.some(function (Q) { return Q.lives !== null && Q.lives < 99; });
    };
    var start = roomStates().map(function (S) { var c = hintClone(S); c.lives = 99; return c; }), dead = {};
    var rkey = function (sts) { return sts.map(hintKey).join('/'); };
    var dfs = function (sts, depth) {
      if (met(sts)) return { b: -2 };
      var key = rkey(sts);
      if (dead[key]) return null;
      if (depth > 80) { exhausted = false; return null; }
      var moves = E.roomMoves(levels, sts, groups);
      for (var i = 0; i < moves.length; i++) {
        // In Counter-Snipe the hostage is tied up: tapping it does nothing.
        if (g === 'snipe' && levels[moves[i][0]].arrows[moves[i][1]].hostage) continue;
        if (performance.now() > until) { exhausted = false; return null; }
        var copy = sts.map(hintClone);
        if (!apply(copy, moves[i][0], moves[i][1])) continue;
        if (dfs(copy, depth + 1)) return { b: moves[i][0], id: moves[i][1] };
        if (!exhausted) return null;
      }
      dead[key] = true;
      return null;
    };
    // While the room matches a point on its known solution, the next move of it is the hint.
    if (coop.room.solution) {
      var now = rkey(start), at = levels.map(function (L, b) { var S = E.newState(L); S.lives = 99; S.safe = start[b].safe; return S; });
      for (var q = 0; q < coop.room.solution.length; q++) {
        var mv = coop.room.solution[q];
        if (rkey(at) === now) return { b: mv[0], id: mv[1], exhausted: true };
        if (!apply(at, mv[0], mv[1])) break;
      }
    }
    // Off that way: play what is left of it in order, skipping what is gone or cannot leave yet. If it still wins, use it.
    if (coop.room.solution) {
      var sts2 = start.map(hintClone), rest = coop.room.solution.filter(function (m) { return !start[m[0]].removed[m[1]]; }), lead = null;
      while (rest.length) {
        var did = -1;
        for (var z = 0; z < rest.length && did < 0; z++) {
          var try2 = sts2.map(hintClone);
          if (sts2[rest[z][0]].removed[rest[z][1]]) { rest.splice(z--, 1); continue; }
          if (apply(try2, rest[z][0], rest[z][1])) { did = z; sts2 = try2; lead = lead || { b: rest[z][0], id: rest[z][1], exhausted: true }; }
        }
        if (did < 0) break;
        rest.splice(did, 1);
        if (met(sts2)) return lead;
      }
    }
    // The shortest way, if it is near enough to find quickly.
    var line = [{ sts: start, first: null }], seen = {}, soon = performance.now() + 900;
    for (var h = 0; h < line.length && performance.now() < soon; h++) {
      var ms = E.roomMoves(levels, line[h].sts, groups);
      for (var w = 0; w < ms.length; w++) {
        if (g === 'snipe' && levels[ms[w][0]].arrows[ms[w][1]].hostage) continue;
        var nx = line[h].sts.map(hintClone);
        if (!apply(nx, ms[w][0], ms[w][1])) continue;
        var first = line[h].first || { b: ms[w][0], id: ms[w][1], exhausted: true };
        if (met(nx)) return first;
        var nk = rkey(nx);
        if (!seen[nk]) { seen[nk] = 1; line.push({ sts: nx, first: first }); }
      }
    }
    until = performance.now() + 2500;
    var found = dfs(start, 0);
    return found && found.b >= 0 ? { b: found.b, id: found.id, exhausted: true } : { b: -1, id: -1, exhausted: exhausted };
  }
  function challengeHint() {
    if (ended || busy()) return;
    var pick = null, sure = true;
    if (roomChallenge()) {
      // A shot is still on its way to a board: it lands once that board is in view, so go and watch it first.
      var waiting = -1;
      coop.boards.forEach(function (B, b) { if (waiting < 0 && B.queue && B.queue.some(function (q) { return !q.pass; })) waiting = b; });
      if (waiting >= 0) {
        if (waiting !== coop.idx) coopSwitch(waiting);
        setCaption('A shot is landing on this board. Watch it, then ask for a hint again.');
        return;
      }
      var rh = challengeHintRoom();
      sure = rh.exhausted;
      if (rh.id >= 0) pick = rh;
      if (pick && pick.b !== coop.idx) coopSwitch(pick.b);
    } else {
      var sh = challengeHintSingle();
      sure = sh.exhausted && !!hintLevel(current.level);
      if (sh.id >= 0) pick = { id: sh.id };
    }
    if (!pick) { setCaption(sure ? 'The goal can no longer be reached from here. Restart to try again.' : 'No sure way found from here. You can play on, or restart.'); refresh(); return; }
    hintArrow = pick.id; hintStart = performance.now(); hintsLeft--; hintsUsed++;
    track('hint_used', { challenge: current.goal });
    pluck(M.hz(M.THEMES[wantedTheme()].pent[7]), 0, 0.12, 1);
    focusArrow(hintArrow);
    refresh();
  }
  // Matchday and Fowl Play sit among the challenges, so they give hints without limit too.
  function specialHints() { return !!(current && current.coop && coop && !coop.online && (coop.room.kind === 'football' || coop.room.kind === 'sling')); }
  function roomKey(sts) { return sts.map(function (S) { return S.removed.map(Number).join('') + S.launches + '|' + (S.props || []).filter(function (p) { return !p.gone; }).map(function (p) { return p.id + ':' + p.x + ',' + p.y + (p.loaded ? 'L' : ''); }).sort().join(';') + Object.keys(S.broken || {}).sort().join(); }).join('/'); }
  // Plays a found way on copies, and notes which move belongs to each position on it.
  function rememberWay(levels, states, path) {
    var T = states.map(function (S) { return Object.assign({}, S, { removed: S.removed.slice(), props: (S.props || []).map(function (p) { return Object.assign({}, p); }), broken: Object.assign({}, S.broken), history: [], snaps: [], lives: S.lives === null ? null : 99 }); });
    coop.way = {};
    path.forEach(function (m) {
      if (Array.isArray(m)) m = { b: m[0], id: m[1] };
      coop.way[roomKey(T)] = m;
      if (m.aim !== undefined) E.throwBird(levels, T, m.b, m.aim); else E.roomTap(levels, T, m.b, m.id, coop.room.kick || { b: 0, x: 0, y: 0 });
    });
  }
  function specialHint() {
    if (ended || busy() || coop.tackling) return;
    var due = -1;
    coop.boards.forEach(function (B, b) { if (due < 0 && B.queue.some(function (q) { return !q.pass; })) due = b; });
    if (due >= 0) { if (due !== coop.idx) coopSwitch(due); setCaption('A shot is landing on this board. Watch it, then ask for a hint again.'); return; }
    var levels = roomLevels(), states = roomStates(), t0 = performance.now(), pick = null, sure = true, sol;
    // While the last way found is still being followed, its next move is ready at once.
    var here = roomKey(states), known = coop.way && coop.way[here];
    if (known) pick = known;
    else if (coop.room.kind === 'football') {
      sol = E.solveMatch(levels, states, { shortest: true, until: t0 + 1800 });
      if (!sol.solved && !sol.exhausted) sol = E.solveMatch(levels, states, { until: t0 + 3200 });
      if (sol.solved) pick = { b: sol.path[0][0], id: sol.path[0][1] };
    } else {
      sol = E.solveSling(levels, states, t0 + 4500);
      if (sol.solved) pick = sol.first;
    }
    if (!known) { sure = sol.exhausted; if (sol.solved) rememberWay(levels, states, sol.path); }
    if (!pick) { setCaption(sure ? 'The goal can no longer be reached from here. Restart to try again.' : 'No sure way found from here. You can play on, or restart.'); return; }
    if (pick.b !== coop.idx) coopSwitch(pick.b);
    hintsUsed++; track('hint_used', { special: coop.room.kind });
    pluck(M.hz(M.THEMES[wantedTheme()].pent[7]), 0, 0.12, 1);
    if (pick.aim !== undefined) {
      // Throw the bird: the slingshot opens with the right way lit up.
      aim = { b: curIdx(), start: performance.now(), preview: aimPreview(), hint: pick.aim };
      hintArrow = -1; setCaption('Throw the bird this way: tap the lit chevron.');
    } else { aim = null; hintArrow = pick.id; hintStart = performance.now(); focusArrow(hintArrow); }
    refresh();
  }
  // The hint button shows a move straight away, like on any other level.
  function poemHint() {
    if (ended || busy()) return;
    if (hintsLeft <= 0) { setCaption('No hints left on this line.'); return; }
    var sol = E.solveSpecial(current.level, state, 40000);
    if (sol.solved && sol.first >= 0) {
      hintArrow = sol.first; hintStart = performance.now(); hintsLeft--; hintsUsed++;
      pluck(M.hz(M.THEMES[wantedTheme()].pent[7]), 0, 0.12, 1); focusArrow(hintArrow); track('hint_used', { poem: true });
    } else setCaption('This line cannot be finished from here. Rewind a few moves.');
    refresh();
  }
  // Tapping the line's message: watch how it works, or go back to a line already written.
  function poemCaptionSheet() {
    var c = current, pr = poemProgress(POEMS[c.poem].id);
    var html = '<div class="row"><h2>Line ' + (c.line + 1) + ' of ' + c.n + '</h2><button class="close" id="x" aria-label="Close">×</button></div>' +
      '<div class="modes"><button id="phWatch"><b>▶ Watch how it works</b><span>The video for letters, slots and compass arrows.</span></button></div>';
    if (c.line > 0 && pr.written.slice(0, c.line).some(Boolean)) {
      html += '<div class="chapter">Go back to an earlier line</div><p class="note">The lines you have written stay written. Once you finish it, you come back here.</p><div class="modes">';
      for (var k = 0; k < c.line; k++) if (pr.written[k]) html += '<button data-pl="' + k + '"><b>Line ' + (k + 1) + '</b><span class="notr">' + c.lines[k].replace(/[{}]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span></button>';
      html += '</div>';
    }
    var s = sheet(html);
    s.querySelector('#x').onclick = closeSheet;
    s.querySelector('#phWatch').onclick = function () { closeSheet(); showTutorial(levelDemos(), 0, false, 'play'); };
    s.querySelectorAll('[data-pl]').forEach(function (b) { b.onclick = function () { closeSheet(); openPoem(+b.getAttribute('data-pl'), c.poem); }; });
  }
  // Undo for a poem line: letters move, so the whole line is remembered before each move.
  function poemSnap() { poemUndo.push({ removed: state.removed.slice(), launches: state.launches, history: state.history.slice(), snaps: (state.snaps || []).slice(), props: state.props.map(function (p) { return Object.assign({}, p); }), ghostFlip: state.ghostFlip }); }
  function poemRewind() {
    var u = poemUndo.pop(); if (!u) return;
    tune.length = Math.min(tune.length, u.launches);
    state.removed = u.removed; state.launches = u.launches; state.history = u.history; state.snaps = u.snaps; state.props = u.props; state.ghostFlip = u.ghostFlip; state.falls = [];
    trips = []; bounces = {}; flights = [];
    current.level.arrows.forEach(function (a) { if (a.kind === 'compass') { angles[a.id] = E.dirOf(a, state) * 90; a.vis = angles[a.id]; } });
    rewinds++; boardLayer = null; hintArrow = -1;
    pluck(146.8, 0, 0.12, 0.7); refresh();
  }
  /* A calm voice for the finished poem. It uses the device's own speech voices, in the game's language,
     and prefers the most natural one installed. */
  var poemVoice = null;
  function pickVoice() {
    var ss = window.speechSynthesis; if (!ss) return null;
    var want = window.UnwindI18n.lang() === 'pt' ? 'pt' : 'en', vs = ss.getVoices().filter(function (v) { return v.lang && v.lang.toLowerCase().indexOf(want) === 0; });
    if (!vs.length) return null;
    var score = function (v) {
      var n = v.name.toLowerCase(), l = v.lang.toLowerCase(), sc = 0;
      if (/natural|neural|premium|enhanced/.test(n)) sc += 6;
      if (/google|microsoft|siri|samantha|daniel|serena|karen|moira|joana|catarina|raquel|duarte/.test(n)) sc += 3;
      if (want === 'pt' && l === 'pt-pt') sc += 4;
      if (want === 'en' && /en-gb|en-us/.test(l)) sc += 1;
      if (v.localService) sc += 1;
      return sc;
    };
    return vs.sort(function (a, b) { return score(b) - score(a); })[0];
  }
  try { if (window.speechSynthesis) { window.speechSynthesis.onvoiceschanged = function () { poemVoice = pickVoice(); }; poemVoice = pickVoice(); } } catch (e) {}
  function readAloud(text) {
    if (!audioPrefs.sound || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
    try {
      var u = new SpeechSynthesisUtterance(text), v = poemVoice || pickVoice();
      if (v) u.voice = v;
      u.lang = v ? v.lang : window.UnwindI18n.lang() === 'pt' ? 'pt-PT' : 'en-GB';
      u.rate = 0.78; u.pitch = 0.92; u.volume = Math.min(1, soundVol());
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }
  // Waves on a quiet shore: soft filtered noise that swells and falls, with a low, slow chord under it.
  function seaAmbience() {
    var c = audio(); if (!c || (!audioPrefs.music && !audioPrefs.sound)) return function () {};
    var out = c.createGain(), t = c.currentTime, nodes = [];
    out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(audioPrefs.music ? 1 : 0.7, t + 3);
    out.connect(audioPrefs.music ? musicBus : sfxBus);
    var len = c.sampleRate * 4, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0), last = 0;
    // Brown-ish noise: smoother and warmer than plain hiss.
    for (var i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.2; }
    [[420, 0.11, 0.075, 0], [1500, 0.05, 0.11, 2.1]].forEach(function (w) {
      var src = c.createBufferSource(); src.buffer = buf; src.loop = true;
      var f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = w[0];
      var g = c.createGain(); g.gain.value = w[1] * 0.6;
      var lfo = c.createOscillator(), depth = c.createGain(); lfo.frequency.value = w[2]; depth.gain.value = w[1] * 0.5;
      lfo.connect(depth); depth.connect(g.gain);
      src.connect(f); f.connect(g); g.connect(out);
      src.start(t, w[3]); lfo.start(t);
      nodes.push(src, lfo);
    });
    [130.81, 196, 246.94, 329.63].forEach(function (fq, k) {
      var o = c.createOscillator(), g = c.createGain(), trem = c.createOscillator(), td = c.createGain();
      o.type = 'sine'; o.frequency.value = fq; g.gain.value = 0.012 - k * 0.002;
      trem.frequency.value = 0.07 + k * 0.03; td.gain.value = 0.006; trem.connect(td); td.connect(g.gain);
      o.connect(g); g.connect(out); o.start(t); trem.start(t);
      nodes.push(o, trem);
    });
    return function () {
      var e = c.currentTime;
      out.gain.cancelScheduledValues(e); out.gain.setValueAtTime(out.gain.value, e); out.gain.linearRampToValueAtTime(0, e + 1.2);
      setTimeout(function () { nodes.forEach(function (n) { try { n.stop(); } catch (er) {} }); try { out.disconnect(); } catch (er) {} }, 1400);
    };
  }
  // The finished poem, read out line by line over a night sea, with its own music.
  function poemFinale(done, replay) {
    var lines = replay;
    var el = document.createElement('div');
    el.id = 'poemEnd'; el.className = 'poemend notr';
    var GAP = 3.6;
    el.innerHTML = '<canvas aria-hidden="true"></canvas><div class="pe-text">' + lines.map(function (ln, k) { return '<p style="animation-delay:' + (1.2 + k * GAP) + 's">' + lineHtml(ln, true) + '</p>'; }).join('') + '<button class="primary" id="poemOk" style="animation-delay:' + (1.6 + lines.length * GAP) + 's">' + window.UnwindI18n.t('Continue') + '</button></div><button id="poemSkip" type="button">' + window.UnwindI18n.t('Skip') + '</button>';
    document.body.appendChild(el);
    progress.tutorials = progress.tutorials || {}; progress.tutorials.poemRead = 1; save('unwind.progress2', progress);
    var cv = el.querySelector('canvas'), g = cv.getContext('2d'), alive = true, t0 = performance.now(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    var stars = []; for (var s = 0; s < 70; s++) stars.push([Math.random(), Math.random() * 0.55, Math.random() * 1.4 + 0.4, Math.random() * 6]);
    var draw = function (now) {
      if (!alive) return;
      var W = scrW(), H = scrH();
      if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      var sea = H * 0.62, sky = g.createLinearGradient(0, 0, 0, sea); sky.addColorStop(0, '#0b1230'); sky.addColorStop(1, '#2a3566');
      g.fillStyle = sky; g.fillRect(0, 0, W, sea);
      stars.forEach(function (st) { g.globalAlpha = 0.4 + 0.5 * Math.abs(Math.sin(now / 900 + st[3])); g.fillStyle = '#fff'; g.beginPath(); g.arc(st[0] * W, st[1] * H, st[2], 0, 7); g.fill(); });
      var mx = W * 0.72, my = H * 0.2, mr = Math.min(W, H) * 0.07;
      var halo = g.createRadialGradient(mx, my, mr * 0.8, mx, my, mr * 3); halo.addColorStop(0, 'rgba(255,244,200,.35)'); halo.addColorStop(1, 'rgba(255,244,200,0)');
      g.fillStyle = halo; g.beginPath(); g.arc(mx, my, mr * 3, 0, 7); g.fill();
      g.globalAlpha = 1; g.fillStyle = '#fff4d6'; g.beginPath(); g.arc(mx, my, mr, 0, 7); g.fill();
      var water = g.createLinearGradient(0, sea, 0, H); water.addColorStop(0, '#1d2650'); water.addColorStop(1, '#0a1028');
      g.fillStyle = water; g.fillRect(0, sea, W, H - sea);
      for (var y = sea + 4; y < H; y += 7) {
        var k = (y - sea) / (H - sea), wob = Math.sin(now / 700 + y * 0.09) * (4 + k * 10), half = mr * (0.7 + k * 1.8);
        g.globalAlpha = 0.5 * (1 - k * 0.7); g.fillStyle = '#fff4d6'; g.fillRect(mx - half + wob, y, half * 2 * (0.6 + 0.4 * Math.abs(Math.sin(y * 0.3 + now / 500))), 2);
      }
      g.globalAlpha = 1;
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
    // A slow chord for each line as it appears.
    var timers = [];
    // Under it, a small quiet piece of music (no voice).
    var stopSea = storyMusic('glMessagePiece', 0.55, true);
    el.querySelector('#poemSkip').onclick = function () { el.querySelector('#poemOk').onclick(); };
    el.querySelector('#poemOk').onclick = function () {
      if (!alive) return;
      alive = false; timers.forEach(clearTimeout); stopSea(true); storyMusicBack();
      try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {}
      el.classList.add('out'); setTimeout(function () { el.remove(); }, 600);
      if (done) done();
    };
  }

  /* ---------- Challenges: a goal other than clearing the board ---------- */
  var CHALLENGES = window.UNWIND_CHALLENGES || [];
  var CHALLENGE_GROUPS = [
    { goal: 'golden', name: 'Golden ticket', note: 'Get the board truly stuck, with no arrow able to leave, so the safety net hands you a golden arrow. Two lives. Each level adds more arrow types.', caption: 'Challenge: make a golden arrow appear. Get the board stuck on purpose.' },
    { goal: 'thaw', name: 'Break the Ice', note: 'Free every frozen arrow. Hit a frozen arrow with another arrow to thaw it. The ice never melts by itself here. Two lives. Each level adds more arrow types.', caption: 'Challenge: thaw every frozen arrow. Hit them with other arrows.' },
    { goal: 'trigger', name: 'Trigger Happy', note: 'Every arrow is trigger-happy: the moment another arrow crosses its line of sight, it fires too, clear or not. Clear the board. Two lives.', caption: 'Challenge: every arrow is trigger-happy. Mind their lines of sight.' },
    { goal: 'moon', name: 'Moonlight\u2019s Shine', note: 'Night falls on the board. Only arrows the moonlight reaches can be seen: those touching open water joined to the sea, or one tile from it. Clear the board. Three lives.', caption: 'Challenge: only what the moonlight reaches can be seen. Clear the edges to light up further in.' },
    { goal: 'hostage', name: 'Jailbreak', note: 'Several boards, and escapee arrows on them. An escapee will try to run away while you are not looking: every arrow you launch by hand on one board counts down the escapees on the others (sniper hits and trigger-happy reactions are not moves). Catch each one by launching it before its count reaches 0. Catch them all and you win. If one gets away, the challenge is over.', caption: 'Challenge: catch every escapee before its count runs out.' },
    { goal: 'snipe', name: 'Counter-Snipe', note: 'Here the escapees are your targets. They are too quick to launch by hand: stop each one with a sniper shot from another board before its count reaches 0 and it gets away. Clear the arrows in the shot\u2019s way first: a shot that lands on an escapee\u2019s board and misses loses the challenge. From level 3 on there are four boards and several escapees. Two lives.', caption: 'Challenge: stop every escapee with a sniper shot before its count runs out.' },
    { goal: 'red', name: 'Red Card Rush', note: 'Send off all the red card arrows before they expire', caption: 'Send off all the red card arrows before they expire' }
  ];
  function challengeGroup(c) { return CHALLENGE_GROUPS.filter(function (g) { return g.goal === c.goal; })[0]; }
  function openChallenge(i) {
    if (!demoChallengeOk(i)) { demoLocked(function () { levelsSheet('extra'); }); return; }
    var c = CHALLENGES[i];
    if (!c) { levelsSheet('extra'); return; }
    rememberGame({ k: 'challenge', i: i });
    var g = challengeGroup(c), n = CHALLENGES.slice(0, i + 1).filter(function (x) { return x.goal === c.goal; }).length;
    if (c.room) {
      // A challenge on several linked boards: the same room every time, from its seed.
      withLoading(function () {
        openCoopRoom(function () {
          var room = E.coopRoom(c.room.seed, Object.assign({}, c.room.spec));
          room.solution = c.room.solution; room.chId = 'ch-' + (i + 1); if (c.goal === 'snipe') room.scene = 'prison'; if (c.goal === 'golden') room.scene = 'fair';
          if (firstOfGoal(i)) room.film = CHALLENGE_FILMS[c.goal];
          // Placed hostages: [board, arrow, count].
          (c.room.hostages || []).forEach(function (h) { room.boards[h[0]].arrows[h[1]].hostage = h[2]; });
          room.title = g.name + ' ' + n; room.caption = g.caption;
          return room;
        }, BOARD_NAMES);
        current.mode = 'challenge'; current.chId = 'ch-' + (i + 1); current.index = i; current.goal = c.goal;
        hintsLeft = UNLIMITED_HINTS;
        state.safe = true;
        // Counter-Snipe: no golden arrow, so a tied-up hostage can never turn into a free one.
        if (c.goal === 'snipe') coop.boards.forEach(function (B) { if (B.state) B.state.safe = false; });
        setCaption(g.caption);
        refresh();
      });
      return;
    }
    // Challenges use Hard lives (2 lives) with unlimited hints. Levels 1 and 2 are 1x, level 3 is 2x.
    var lvl = E.prepare(JSON.parse(JSON.stringify({ w: c.w, h: c.h, big: !!c.big, mirrors: c.mirrors || [], flowers: null, arrows: c.arrows, lives: c.goal === 'moon' ? 3 : 2, hints: UNLIMITED_HINTS, timeLimit: null, season: null, caption: g.caption })));
    begin({ id: 'ch-' + (i + 1), mode: 'challenge', index: i, goal: c.goal, level: lvl, title: g.name + ' ' + n, chapter: c.goal === 'moon' ? CHAPTERS[4] : c.goal === 'golden' ? SEASONS.fair : CHAPTERS[timeChapter()], sunY: 40, scene: c.goal === 'golden' ? 'fair' : null });
    state.safe = c.goal === 'golden'; state.keepIce = c.goal === 'thaw';
    (c.frozen || []).forEach(function (id) { state.frozen[id] = 9999; });
    boardLayer = null; refresh();
  }
  // Every hostage has left its board, and none by its clock running out.
  function hostagesSafe(levels, sts) {
    return levels.every(function (L, b) { return L.arrows.every(function (a) { return !a.hostage || (sts[b].removed[a.id] && !(sts[b].hostageLost && sts[b].hostageLost[a.id])); }); });
  }
  // The radio line starts 0.25 s after the rescue; the end of the level starts 0.1 s after its last word.
  var RADIO_LAST_WORD = 1.74;
  function rescueWait() { return Math.round((0.25 + RADIO_LAST_WORD + 0.1) * 1000); }
  function challengeMet() {
    var g = current.goal, l = current.level;
    if (g === 'golden') return !!(state.freed && Object.keys(state.freed).length);
    if (g === 'thaw') return Object.keys(state.frozen).length === 0;
    if (g === 'trigger' || g === 'moon') return E.isWon(state);
    if (g === 'snipe') return hostagesSafe(coop.boards.map(function (B) { return B.level; }), coop.boards.map(function (B) { return B.state; }));
    // Jailbreak is won the moment the last hostage is free; the other arrows can stay.
    if (g === 'hostage') return hostagesSafe(coop.boards.map(function (B) { return B.level; }), coop.boards.map(function (B) { return B.state; }));
    // Sent off: won the moment the last red card arrow leaves the board.
    if (g === 'red') { var reds = l.arrows.filter(function (a) { return a.red !== undefined; }); return reds.length > 0 && reds.every(function (a) { return state.removed[a.id]; }); }
    return false;
  }
  function challengeCheck() {
    if (ended || !current || current.mode !== 'challenge') return;
    if (state.lives !== null && state.lives <= 0) return;
    if (challengeMet()) {
      if (current.goal === 'hostage') {
        // The win waits for the radio line, and nothing more can be played meanwhile.
        if (coop.saved) return;
        coop.saved = true;
        setCaption('Every escapee is caught!');
        setTimeout(function () { if (!ended) finish(true, 'saved'); }, rescueWait());
        return;
      }
      setTimeout(function () { if (!ended) finish(true); }, current.goal === 'snipe' ? 0 : 500);
      return;
    }
    // Sent off is lost as soon as any red card runs out while its arrow is still on the board.
    if (current.goal === 'red' && current.level.arrows.some(function (a) { return a.red !== undefined && !state.removed[a.id] && E.hasRedCard(state, a); })) { setTimeout(function () { if (!ended) finish(false, 'expired'); }, 700); return; }
    if (E.isWon(state) && current.goal !== 'hostage' && current.goal !== 'snipe') finish(false, 'goal');
  }

  /* Co-op tutorials: two hand-made boards each, where the new arrow is the only way to win. */
  function coopArrow(id, cells, extra) {
    var n = cells.length, h = cells[n - 1], p = cells[n - 2], dir = h[1] < p[1] ? 0 : h[0] > p[0] ? 1 : h[1] > p[1] ? 2 : 3;
    return Object.assign({ id: id, kind: 'plain', dir: dir, cells: cells }, extra || {});
  }
  function coopBoard(arrows, caption) {
    return E.prepare({ w: 5, h: 5, lives: 6, hints: 0, timeLimit: null, season: null, flowers: null, mirrors: [], caption: caption, arrows: arrows.map(function (a, i) { return coopArrow(i, a[0], a[1]); }) });
  }
  var COOP_TUTORIALS = {
    sniper: function () {
      return {
        tutorial: 'sniper', title: 'Sniper arrows', seed: 0, lives: 6, groups: [],
        boards: [
          coopBoard([[[[2, 2], [3, 2], [4, 2]], { sniper: true }], [[[0, 0], [1, 0]]], [[[1, 4], [1, 3]]]],
            'The red arrow with a sight is a sniper. When it leaves, it flies on to the next board and destroys the first arrow it hits. Hold it to see where it would land.'),
          coopBoard([[[[0, 2], [1, 2]]], [[[4, 2], [3, 2]]], [[[2, 4], [2, 3]]], [[[4, 0], [4, 1]]]],
            'The two middle arrows block each other. Only Ana\'s sniper arrow can break them free.')
        ]
      };
    },
    twins: function () {
      return {
        tutorial: 'twins', title: 'Twin-Linked arrows', seed: 0, lives: 6, groups: [{ id: 0, members: [[0, 0], [1, 0]] }],
        boards: [
          coopBoard([[[[2, 4], [2, 3]], { coopGroup: 0 }], [[[1, 1], [2, 1], [3, 1]]], [[[0, 3], [1, 3]]], [[[4, 4], [3, 4]]]],
            'The X+ arrow has a twin on Bruno\'s board. They leave together, so both paths must be clear.'),
          coopBoard([[[[2, 0], [2, 1]], { coopGroup: 0 }], [[[0, 3], [1, 3], [2, 3], [3, 3]]], [[[4, 1], [3, 1]]]],
            'Clear the way for X+ here too. Hold an X+ arrow to see its twin on the other board.')
        ]
      };
    }
  };
  function openCoopTutorial(key) { markTut(key); openCoopRoom(COOP_TUTORIALS[key], ['Ana', 'Bruno']); }
  function coopRestart() { if (current && current.mode === 'challenge') { openChallenge(current.index); return; } var make = coop.make, names = coop.room.names, you = coop.you; withLoading(function () { openCoopRoom(make, names); if (you) { coop.you = you; coopSwitch(you); } }); }
  // Building boards can take a moment, so a loading card shows first. Its spinner runs on the compositor, so it keeps turning.
  var loadingSync = false, loadingHold = false;
  function withLoading(fn, text) {
    if (loadingSync) { fn(); return; }
    var el = $('loading');
    el.querySelector('p').textContent = text || 'Loading boards…';
    el.hidden = false; el.classList.remove('out');
    requestAnimationFrame(function () { requestAnimationFrame(function () { setTimeout(function () {
      try { fn(); } finally {
        // An online game keeps the loader up until every phone has its boards ready.
        if (loadingHold) el.querySelector('p').textContent = 'Waiting for every player to load…';
        else hideLoading();
      }
    }, 30); }); });
  }
  function hideLoading() {
    var el = $('loading');
    loadingHold = false;
    el.classList.add('out'); setTimeout(function () { if (el.classList.contains('out')) el.hidden = true; }, 320);
  }
  function coopSyncLives() {
    if (!coop) return;
    coop.lives = state.lives;
    coop.boards.forEach(function (B) { if (B.state) B.state.lives = coop.lives; });
  }
  // Hostages whose clock ran out: the shot, a short overscreen, and the cost. In a challenge it ends the game; with
  // lives it costs one shared life; on boards without lives it costs the perfect run.
  function hostagesLost(lost) {
    if (!lost.length || ended) return;
    lost.forEach(function (h) { var B = coop.boards[h[0]]; B.fx = null; });
    boardLayer = null;
    // Counter-Snipe: a count that runs out means the hostage got away (no shot).
    if (current.goal === 'snipe') { collisions++; setCaption('It got away: the count ran out before your shot landed.'); ended = true; setTimeout(function () { ended = false; finish(false, 'hostage'); }, 1200); return; }
    // Quick little feet, getting quieter.
    for (var ft = 0; ft < 14; ft++) pluck(ft % 2 ? 196 : 164.8, 0.25 + ft * 0.11, 0.13 * (1 - ft / 16), 0.07);
    pluck(880, 0, 0.07, 0.15); pluck(1174.7, 0.08, 0.07, 0.2); buzz(60);
    overscreen('flee', { title: lost.length > 1 ? 'THEY ESCAPED!' : 'IT ESCAPED!', sub: 'Board ' + lost.map(function (h) { return h[0] + 1; }).join(' & ') });
    collisions++;
    if (current.mode === 'challenge') { ended = true; setTimeout(function () { ended = false; finish(false, 'hostage'); }, 4000); return; }
    if (state.lives !== null) {
      state.lives = Math.max(0, state.lives - 1);
      coopSyncLives();
      if (state.lives <= 0) { setTimeout(function () { if (!ended) finish(false, 'lives'); }, 4000); return; }
    }
    setCaption(lost.length > 1 ? 'Two escapees got away. You blinked!' : 'The escapee on board ' + (lost[0][0] + 1) + ' ran off while you were not looking!');
    refresh();
    // A lost hostage can be the last arrow on its board, so the room may be clear now.
    setTimeout(function () { if (!ended && current && current.coop && !(coop && coop.online) && coopAllWon()) finish(true); }, 4100);
  }
  function coopAllWon() { return !!coop && coop.boards.every(function (B) { return B.state && E.isWon(B.state); }); }
  // Twins that span boards can lock each other (one copy is clear, the other blocked by fire or an arrow).
  // When nothing in the whole room can move, fire and ice go and, if needed, a golden arrow comes.
  function coopRoomRescue() {
    if (!coop || coop.online || ended) return;
    var levels = coop.boards.map(function (B) { return B.level; }), states = coop.boards.map(function (B) { return B.state; });
    if (states.some(function (S) { return !S || !S.safe; })) return;
    // An envelope still on its way down is a move waiting to happen: no golden arrow for that.
    if (coop.boards.some(function (B) { return B.drops && B.drops.length; })) return;
    if (!E.roomRescue(levels, states, coop.room.groups)) return;
    boardLayer = null;
    takeEarlyFlowers(performance.now());
    var here = goldAlive();
    setCaption(here ? 'Every board was stuck, so a golden arrow came to help.' : 'Every board was stuck: a golden arrow is waiting on another board.', 'gold');
    capMode = here ? 'gold' : '';
    refresh(); coopNav();
  }
  function coopMember(b, id) { var B = coop.boards[b]; return { b: b, B: B, a: B.level.arrows[id], st: B.state, l: B.level }; }
  // Before a tap: a sniper on its way may hold the board, and a cross-board twin needs its partners ready and clear.
  function coopAllow(id) {
    var now = performance.now(), B = coop.boards[coop.idx], q = B.queue[0], l = current.level, a = l.arrows[id];
    // While a portal arrow is away on another board, the room waits for it.
    if (coop.lockUntil && now < coop.lockUntil) return false;
    if (q && !q.pass) {
      if (q.extra > 0 && id !== q.targetId) q.extra--;
      else { nudges[id] = now + 360; pluck(220, 0, 0.07, 0.3); setCaption('Wait: a sniper is coming in.'); return false; }
    }
    var gold = state.freed && state.freed[id];
    if (a.sealFrom && !gold && sealedNowA(a)) { nudges[id] = now + 360; pluck(220, 0, 0.07, 0.3); setCaption('Locked: code ' + (a.pairNo || 1) + ' is on board ' + (a.sealFrom[0] + 1) + '.'); return false; }
    if (a.portal && !gold && E.isReady(state, a) && coopBusy(coop.idx, 'portal')) { nudges[id] = now + 360; pluck(220, 0, 0.07, 0.3); setCaption('Wait: something is still happening on this board.'); return false; }
    if (a.portal && !gold && E.isReady(state, a)) {
      var pw = E.portalWay(coop.boards.map(function (Q) { return Q.level; }), coop.boards.map(function (Q) { return Q.state; }), coop.idx, a);
      if (!pw.own && !pw.clear) {
        // Its way across the next board is blocked: it flies over, hits, comes all the way back and costs a shared life.
        if (state.lives !== null) state.lives--;
        coopSyncLives(); collisions++;
        if (coop.online || reduced) {
          bounces[id] = { start: now, reach: 0.18, pts: trackOf(a, E.check(l, state, a)) };
          thud(); buzz(26);
          setCaption('No can do! Its way across board ' + ((pw.blockedTo !== undefined ? pw.blockedTo : pw.to) + 1) + ' is blocked.');
          refresh();
          if (state.lives === 0) finish(false, 'lives'); else setTimeout(coopRoomRescue, 700);
        } else portalRun(id, a, pw, now);
        return false;
      }
    }
    if (a.coopGroup === undefined || !E.isReady(state, a)) return true;
    var others = coop.room.groups[a.coopGroup].members.filter(function (m) { return m[0] !== coop.idx; }).map(function (m) { return coopMember(m[0], m[1]); }).filter(function (m) { return !m.st.removed[m.a.id]; });
    var sleepy = others.filter(function (m) { return !E.isReady(m.st, m.a); })[0];
    if (sleepy) { nudges[id] = now + 360; pluck(220, 0, 0.07, 0.3); setCaption('Its twin on board ' + (sleepy.b + 1) + ' is not ready yet.'); return false; }
    var blocked = others.filter(function (m) { return !E.check(m.l, m.st, m.a).clear; })[0];
    if (blocked && E.check(l, state, a).clear) {
      // Its twin on another board is blocked: it bounces back and costs a shared life.
      if (state.lives !== null) state.lives--;
      coopSyncLives(); collisions++;
      bounces[id] = { start: now, reach: 0.18, pts: trackOf(a, E.check(l, state, a)) };
      thud(); buzz(26);
      setCaption('Its twin on board ' + (blocked.b + 1) + ' is blocked.');
      refresh();
      if (state.lives === 0) finish(false, 'lives');
      else setTimeout(coopRoomRescue, 700);
      return false;
    }
    return true;
  }
  // After a launch: twins on the other boards leave too, and a sniper heads for the next board once it has left this one.
  function coopAfterLaunch(id, res, now) {
    var l = current.level, a = l.arrows[id], from = coop.idx;
    // A move by hand on this board: hostages on every other board count down.
    if (!coop.online) hostagesLost(E.hostageTick(coop.boards.map(function (B) { return B.level; }), roomStates(), from));
    if (a.coopGroup !== undefined) {
      coop.room.groups[a.coopGroup].members.forEach(function (m) {
        if (m[0] === from) return;
        var o = coopMember(m[0], m[1]);
        if (o.st.removed[o.a.id]) return;
        o.st.lives = coop.lives;
        var tr = E.tap(o.l, o.st, o.a.id);
        if (tr.ok && !tr.won && E.effectsOf(o.l).length) E.seasonStep(o.l, o.st);
      });
    }
    setTimeout(coopRoomRescue, 900);
    coopPost();
    res.results.forEach(function (r, k) {
      var m = l.arrows[r.id];
      if (m.portal) {
        var cp = r.check, to4 = E.coopNeighbour(from, cp.endDir, coop.n), flp = flights[flights.length - res.results.length + k];
        var pwc = to4 >= 0 ? E.portalWay(coop.boards.map(function (Q) { return Q.level; }), roomStates(), from, m) : null;
        if (to4 >= 0 && !coop.online) { var nowW = performance.now(), flw = flights[flights.length - res.results.length + k]; warpPortal(from, exitEdgeOf(current.level, m, r.check), r.check.endDir, nowW, nowW + flw.duration * 0.75); }
        var qp = Math.min(1, (flp.rayCells + flp.len + 0.4) / flp.travel), tp = (-0.28 + Math.sqrt(0.0784 + 2.88 * qp)) / 1.44;
        setTimeout(function () {
          if (!coop) return;
          if (to4 < 0 || coop.online) coopEffect('portal', from, flp.edge, cp.endDir, performance.now());
          pluck(587.3, 0, 0.1, 0.5); pluck(880, 0.08, 0.09, 0.6); pluck(1174.7, 0.16, 0.08, 0.7);
          if (to4 >= 0) setCaption('The portal arrow came out on board ' + (to4 + 1) + '.');
          if (to4 >= 0 && pwc && pwc.clear && !coop.online && !reduced) portalCross(from, to4, m, pwc);
        }, Math.max(0, tp * flp.duration));
      }
      if (!m.sniper) return;
      var held = (res.held || []).filter(function (h) { return h.by === m.id; })[0];
      if (held) { queueTackle(from, m, held, flights[flights.length - res.results.length + k]); return; }
      if (l.goals) { tackleRun(from, m, (res.tackles || []).filter(function (t) { return t.by === m.id; })[0], flights[flights.length - res.results.length + k]); return; }
      var c = r.check, corner = c.path && c.path.length ? c.path[c.path.length - 1] : E.headOf(m), to = E.coopNeighbour(from, c.endDir, coop.n);
      var fl = flights[flights.length - res.results.length + k];
      var q = Math.min(1, (fl.rayCells + fl.len + 0.4) / fl.travel), t = (-0.28 + Math.sqrt(0.0784 + 2.88 * q)) / 1.44;
      setTimeout(function () {
        if (!coop) return;
        coopEffect('exit', from, fl.edge, c.endDir, performance.now());
        pluck(987.8, 0, 0.1, 0.35); pluck(740, 0.05, 0.09, 0.35); pluck(493.9, 0.1, 0.08, 0.4);
        if (!coop.online) coopShotLeft(from, to, c.endDir, corner);
      }, Math.max(0, t * fl.duration));
    });
    coopNav();
  }
  /* Matchday's tacklers: once the sniper arrow has left its board, the view follows it to the next one, where it takes
     a defender off the pitch or kicks the ball. The rules have already been played; this only shows them. */
  function tackleRun(from, m, t, fl) {
    // fl: the arrow's flight off its own board. Without one the tackler is already here, and only its last board is shown.
    var q = fl ? Math.min(1, (fl.rayCells + fl.len + 0.4) / fl.travel) : 0, leave = fl ? (-0.28 + Math.sqrt(0.0784 + 2.88 * q)) / 1.44 * fl.duration : 0, t0 = performance.now();
    if (!t || t.kind === 'none') { setCaption(t ? 'The tackler slid across every board and hit nothing.' : 'The tackler slid off the pitch.'); return; }
    var L = coop.boards[t.b].level, last0 = t.segs.length - 1, out = t.path[t.path.length - 1];
    // Every board it crosses is shown in turn. It comes in from outside each one, and stops just before what it hits.
    var legs = t.segs.map(function (sg, i) {
      var p0 = sg.path[0], p1 = sg.path[sg.path.length - 1];
      return { b: sg.b, path: [[p0[0] - E.DX[t.dir] * 1.5, p0[1]], i === last0 ? [out[0] - E.DX[t.dir] * 0.55, out[1]] : [p1[0] + E.DX[t.dir] * 1.5, p1[1]]] };
    });
    if (!fl) legs = legs.slice(-1);
    var ballTrip = null;
    if (t.push && t.push.moved !== false) {
      var segs = t.ball ? t.ball.segs : [{ b: t.b, path: t.push.path }], last = t.ball ? t.ball.result : 'moved';
      if (last === 'out') { segs = segs.slice(); var ls = segs[segs.length - 1], lp = ls.path, e1 = lp[lp.length - 1], e0 = lp[lp.length - 2] || e1; segs[segs.length - 1] = { b: ls.b, path: lp.concat([[e1[0] + (e1[0] - e0[0]) * 1.2, e1[1]]]), exit: ls.exit }; }
      ballTrip = startTrip({ segs: segs, kind: 'ball', id: t.id, perCell: 62, delay: 1e9, fadeOut: last === 'out', onEnd: function (now) { ballLanded(last, now, t.ballSpot); } });
    }
    var trip = startTrip({ segs: [{ b: from, path: [[0, 0], [0, 0]] }].concat(legs), kind: 'tackle', id: 'tackle' + m.id, perCell: 70, delay: Math.max(0, leave - 140), linear: true, onEnd: function (now) {
      specialFxAdd({ kind: 'impact', b: t.b, cell: out, color: '#b3122e', start: now, dur: 600 });
      if (t.kind === 'arrow') { sniperBlast(); setCaption('Tackled! That defender is off the pitch.'); }
      else if (t.kind === 'keeper') { thud(); setCaption('The goalkeeper stops the tackler.'); }
      else if (ballTrip) { specialSound('kick'); buzz(16); setCaption('The tackler hits the ball!'); ballTrip.segStart = now; }
      else { thud(); setCaption('Something is in the way: it cannot move there.'); }
      refresh(); coopNav();
    } });
    legs.forEach(function (g, i) { specialFxAdd({ kind: 'tackle', b: g.b, pts: g.path, leg: i + 1, trip: trip, start: t0, dur: 1e9 }); });
    if (t.kind === 'arrow') {
      var a = L.arrows[t.id], h = E.headOf(a);
      specialFxAdd({ kind: 'doomed', b: t.b, pts: a.cells.concat([[h[0] + E.DX[a.dir] * 2, h[1] + E.DY[a.dir] * 2]]), len: lengthOf(a), color: arrowColor(a), trip: trip, start: t0, dur: 1e9 });
    }
  }
  /* After anything leaves a board: codelocks whose code arrow has gone open with a big unlock, and envelope arrows
     that have gone post their envelope. */
  function coopPost() {
    if (!coop || !coop.boards) return;
    var now = performance.now(), sts = roomStates(), lv = coop.boards.map(function (B) { return B.level; });
    // A hostage that left its board, any way but its clock running out, is rescued.
    coop.rescued = coop.rescued || {};
    coop.boards.forEach(function (B, b) {
      B.level.arrows.forEach(function (a) {
        var k = b + ':' + a.id;
        if (!a.hostage || coop.rescued[k] || !sts[b].removed[a.id] || (sts[b].hostageLost && sts[b].hostageLost[a.id])) return;
        coop.rescued[k] = 1;
        var left = 0;
        coop.boards.forEach(function (Q, q) { Q.level.arrows.forEach(function (x) { if (x.hostage && !sts[q].removed[x.id]) left++; }); });
        if (current.goal === 'snipe') { playSample('shot', 2.8, 0.05); overscreen('bang', { title: T0('TARGET DOWN'), sub: '', short: true }); setCaption('Target down!'); if (current.mode === 'challenge') setTimeout(challengeCheck, 2950); return; }
        [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { pluck(f, i * 0.07, 0.08, 0.5); }); pluck(2093, 0.3, 0.04, 0.3); pluck(1661.2, 0.36, 0.04, 0.3);
        setCaption(left ? 'Escapee caught! ' + left + ' to go.' : 'Escapee caught!');
        if (current.mode === 'challenge') challengeCheck();
      });
    });
    coop.unlocked = coop.unlocked || {};
    coop.boards.forEach(function (B, b) {
      B.level.arrows.forEach(function (a) {
        if (!a.courier) return;
        var k = b + ':' + a.id;
        if (!sts[b].removed[a.id]) { delete coop.unlocked[k]; return; }
        if (coop.unlocked[k]) return;
        coop.unlocked[k] = 1;
        // The unlock plays on the lock's own board: now if someone is looking at it, or when they get there.
        var T = coop.boards[a.courier.b], t = T.level.arrows[a.courier.id];
        if (t) t.unlockAt = Infinity;
        (T.unlocks = T.unlocks || []).push({ id: a.courier.id, code: lockCode(b, a.id), pair: a.pairNo || 1 });
        if (a.courier.b === coop.idx) coopMaybeUnlock(a.courier.b);
        else { pluck(880, 0, 0.06, 0.25); pluck(1174.7, 0.08, 0.06, 0.25); }
      });
    });
    if (coop.online) { E.roomMail(lv, sts).forEach(function (m) { envLand[m[0] + ':' + m[1]] = now; }); return; }
    // Airdrops: an envelope parachutes onto its board, but only while someone is watching that board. Until then the
    // board's button flashes, as it does for a sniper on its way.
    coop.boards.forEach(function (B, b) {
      B.level.arrows.forEach(function (a) {
        if (!a.mail || !sts[b].removed[a.id]) return;
        var T = coop.boards[a.mail.b];
        if (!T.state.hidden || T.state.hidden[a.mail.id] !== 1 || T.drops.some(function (d) { return d.id === a.mail.id; })) return;
        T.drops.push({ id: a.mail.id, from: b, start: 0 });
        pluck(659.3, 0.2, 0.08, 0.4); pluck(987.8, 0.3, 0.08, 0.5);
        if (a.mail.b === coop.idx) coopMaybeDrop(a.mail.b);
        else setTimeout(function () {
          if (!coop || ended || a.mail.b === coop.idx) return;
          setCaption('Something is happening on board ' + (a.mail.b + 1) + '.');
          $('caption').setAttribute('data-goto', a.mail.b); $('caption').classList.add('goto');
        }, 450);
      });
    });
    coopNav();
    boardLayer = null;
  }
  /* The big moments on a board take turns: a sniper coming in, parachutes, a codelock opening and a portal arrow's
     trip never play at the same time. skip: the kind asking, which does not wait for its own kind. */
  function coopBusy(b, skip) {
    if (!coop) return false;
    var B = coop.boards[b], now = performance.now();
    if (skip !== 'sniper' && B.queue.some(function (q) { return !q.pass && (q.flying || q.waiting); })) return true;
    if (skip !== 'drop' && (B.drops || []).some(function (d) { return d.start; })) return true;
    if (skip !== 'unlock' && coop.unlockUntil && now < coop.unlockUntil) return true;
    if (skip !== 'portal' && coop.lockUntil && now < coop.lockUntil) return true;
    return false;
  }
  function coopMaybeUnlock(b) {
    if (!coop || ended || b !== coop.idx) return;
    var B = coop.boards[b], list = B.unlocks || [];
    if (!list.length) return;
    clearTimeout(B.unlockTimer);
    if (coopBusy(b, 'unlock')) { B.unlockTimer = setTimeout(function () { coopMaybeUnlock(b); }, 400); return; }
    B.unlocks = [];
    // The padlocks show open as soon as you arrive; then each lock gets its own code animation, one after another.
    var now0 = performance.now(), gap = reduced ? 900 : 2100;
    list.forEach(function (u) { var t = B.level.arrows[u.id]; if (t) t.unlockAt = now0; });
    boardLayer = null;
    coop.unlockUntil = now0 + 400 + gap * list.length;
    list.forEach(function (u, k) {
      setTimeout(function () {
        if (!coop || ended) return;
        overscreen('unlock', { code: u.code, title: T0('UNLOCKED'), sub: T0('Lock ' + u.pair + ' is open.') });
        pluck(880, 0, 0.06, 0.25); pluck(1174.7, 0.08, 0.06, 0.25); pluck(1568, 0.6, 0.1, 0.6); pluck(2093, 0.68, 0.08, 0.7); buzz(16);
      }, 380 + k * gap);
    });
  }
  // Starts the parachutes waiting for this board, all together, once no sniper is coming in or about to.
  function coopMaybeDrop(b) {
    if (!coop || ended || b !== coop.idx) return;
    var B = coop.boards[b], wait = B.drops.filter(function (d) { return !d.start; });
    if (!wait.length) return;
    clearTimeout(B.dropTimer);
    if (coopBusy(b, 'drop')) { B.dropTimer = setTimeout(function () { coopMaybeDrop(b); }, 400); return; }
    var now = performance.now();
    wait.forEach(function (d, k) { d.start = now + 650 + k * 220; d.dur = reduced ? 300 : 1500; });
    setCaption(wait.length > 1 ? 'Envelopes are parachuting in.' : 'An envelope is parachuting in.');
    coopNav();
  }
  // The parachute lands: the envelope is now on the board, ready to open.
  function coopLand(B, d) {
    var b = coop.boards.indexOf(B), L = B.level, S = B === coop.boards[coop.idx] ? state : B.state;
    B.drops = B.drops.filter(function (x) { return x !== d; });
    if (!E.mailArrive(L, S, d.id)) return;
    envLand[b + ':' + d.id] = performance.now() - 400;
    if (b === coop.idx) { addRipple(px(E.headOf(L.arrows[d.id])), '#c8283a', 1.4); pluck(392, 0, 0.08, 0.3); pluck(587.3, 0.07, 0.08, 0.4); buzz(10); setCaption('An envelope landed. Tap it, or bump an arrow into it.'); }
    boardLayer = null; coopNav();
  }
  // A striped canopy on four lines, with the envelope hanging under it. t: 0 high above, 1 landed.
  function drawChute(x, y, r, t, now) {
    var sway = reduced ? 0 : Math.sin(now / 260) * 0.16 * (1 - t);
    ctx.save(); ctx.translate(x, y); ctx.rotate(sway);
    var cy = -r * 2.7, cw = r * 1.9;
    ctx.strokeStyle = 'rgba(60,50,40,.7)'; ctx.lineWidth = Math.max(0.8, r * 0.06);
    ctx.beginPath(); [-1, -0.4, 0.4, 1].forEach(function (k) { ctx.moveTo(k * cw, cy); ctx.lineTo(k * r * 0.5, -r * 0.55); }); ctx.stroke();
    var cols = ['#e8457a', '#fbf6ea'];
    for (var i = 0; i < 6; i++) {
      var a0 = Math.PI + i * Math.PI / 6, a1 = a0 + Math.PI / 6;
      ctx.fillStyle = cols[i % 2]; ctx.beginPath(); ctx.moveTo(0, cy); ctx.arc(0, cy, cw, a0, a1); ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = '#8a3a52'; ctx.lineWidth = Math.max(1, r * 0.08); ctx.beginPath(); ctx.arc(0, cy, cw, Math.PI, 0);
    for (var q = 0; q < 6; q++) { var bx = cw - (q + 1) * cw / 3; ctx.quadraticCurveTo(bx + cw / 6, cy + r * 0.32, bx, cy); }
    ctx.stroke();
    ctx.restore();
    drawMailLetter(x, y, r, now, 0);
  }
  function T0(str) { return window.UnwindI18n ? window.UnwindI18n.t(str) : str; }
  /* Portal arrows are seen on the board they cross. The view goes there, the arrow flies through, and the view
     comes back. A blocked one flies to whatever is in its way, hits it, and comes all the way back home. */
  function portalVisitor(to, m, pw, back, start) {
    var pts = pw.pts.map(function (p) { return p.slice(); }), len = lengthOf(m), first = pts[0];
    var ent = [first[0] - E.DX[pw.dir] * (len + 1), first[1] - E.DY[pw.dir] * (len + 1)];
    pts.unshift(ent);
    var total = pathCells(pts) - (back ? 0.55 : 0);
    if (!back) { var e = pts[pts.length - 1], pr = pts[pts.length - 2], dx = Math.sign(e[0] - pr[0]), dy = Math.sign(e[1] - pr[1]); pts.push([e[0] + dx * (len + 3), e[1] + dy * (len + 3)]); total = pathCells(pts); }
    var v = { b: to, pts: pts, len: len, total: total, back: back, start: start, dur: back ? 2 * (240 + total * 55) : 300 + total * 60, color: arrowColor(m), hitAt: back ? pw.at : null, hit: false };
    (coop.visitors = coop.visitors || []).push(v);
    return v;
  }
  /* Warp portals: one opens where a warp arrow leaves its board, and its twin opens on the next board where the
     arrow comes in. The arrow is hidden past a portal's mouth, so it seems to go into one and out of the other. */
  function exitEdgeOf(l, a, c) {
    var p = c.path && c.path.length ? c.path[c.path.length - 1] : E.headOf(a), x = p[0], y = p[1], d = c.endDir, g = 0;
    while (g++ < 200 && x >= 0 && y >= 0 && x < l.w && y < l.h) { x += E.DX[d]; y += E.DY[d]; }
    return [x - E.DX[d] * 0.5, y - E.DY[d] * 0.5];
  }
  function warpPortal(b, at, hide, start, end) { (coop.portalFx = coop.portalFx || []).push({ b: b, at: at, hide: hide, start: start, end: end }); }
  function warpLive(now) { return (coop && coop.portalFx || []).filter(function (f) { return f.b === coop.idx && now < f.end + 320; }); }
  // Hides whatever is past the mouth of each open portal on this board (a band as wide as one row or column).
  function portalClip(now) {
    var live = warpLive(now);
    if (!live.length) return false;
    ctx.save(); ctx.beginPath(); ctx.rect(-1e5, -1e5, 2e5, 2e5);
    live.forEach(function (f) {
      var p = px(f.at), d = f.hide, far = cs * 80, hw = cs * 0.62;
      if (d === 1) ctx.rect(p.x, p.y - hw, far, hw * 2); else if (d === 3) ctx.rect(p.x - far, p.y - hw, far, hw * 2);
      else if (d === 2) ctx.rect(p.x - hw, p.y, hw * 2, far); else ctx.rect(p.x - hw, p.y - far, hw * 2, far);
    });
    ctx.clip('evenodd');
    return true;
  }
  function drawPortals(now) {
    if (!coop || !coop.portalFx) return;
    coop.portalFx = coop.portalFx.filter(function (f) { return now < f.end + 320; });
    warpLive(now).forEach(function (f) {
      var o = now < f.start ? 0 : now < f.end ? Math.min(1, (now - f.start) / 260) : Math.max(0, 1 - (now - f.end) / 320);
      if (o <= 0) return;
      var e = o * o * (3 - 2 * o), p = px(f.at), vert = f.hide === 1 || f.hide === 3, ra = cs * 0.62 * e, rb = cs * 0.24 * e;
      ctx.save(); ctx.translate(p.x, p.y); if (!vert) ctx.rotate(Math.PI / 2);
      var g = ctx.createRadialGradient(0, 0, 0, 0, 0, ra);
      g.addColorStop(0, 'rgba(20,10,50,.95)'); g.addColorStop(0.55, 'rgba(70,40,160,.9)'); g.addColorStop(0.85, 'rgba(60,220,210,.85)'); g.addColorStop(1, 'rgba(60,220,210,0)');
      ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, rb * 1.25, ra * 1.12, 0, 0, 7); ctx.fill();
      // Swirling rings.
      for (var k = 0; k < 3; k++) {
        ctx.strokeStyle = k === 1 ? '#c9a6ff' : '#5fe0d0'; ctx.lineWidth = Math.max(1, cs * 0.05); ctx.globalAlpha = 0.85 * e;
        ctx.setLineDash([cs * 0.18, cs * 0.12]); ctx.lineDashOffset = -now / (18 + k * 9) * (k % 2 ? -1 : 1);
        ctx.beginPath(); ctx.ellipse(0, 0, rb * (1 - k * 0.25), ra * (1 - k * 0.22), 0, 0, 7); ctx.stroke();
      }
      ctx.setLineDash([]); ctx.restore();
    });
  }
  /* The whole trip of a portal arrow, board by board. On each board a portal opens where it comes in (and another
     where it goes on to the next board); the view follows it. A blocked one hits, then goes back the way it came,
     through every portal, home. start: when the view first leaves home. Returns when the view is back home. */
  function portalTrip(from, m, pw, start, blocked) {
    var legs = pw.legs || [], t = start, now = performance.now(), plan = [];
    var at = function (when, fn) { plan.push([when, fn]); };
    var entryOf = function (L) { return [L.pts[0][0] + E.DX[L.dir] * 0.5, L.pts[0][1] + E.DY[L.dir] * 0.5]; };
    legs.forEach(function (L, i) {
      var last = i === legs.length - 1, back = blocked && last;
      at(t, function () { coopSwitch(L.to); });
      var v = portalVisitor(L.to, m, L, back, t + 400);
      warpPortal(L.to, entryOf(L), (L.dir + 2) % 4, t + 180, v.start + v.dur * (back ? 1 : 0.7) + 80);
      if (L.exitAt && !back) {
        // It goes on: a portal opens where it leaves this board too.
        warpPortal(L.to, L.exitAt, L.exitDir, v.start + v.dur * 0.3, v.start + v.dur + 60);
      }
      t = v.start + v.dur + 140;
    });
    if (blocked) for (var j = legs.length - 2; j >= 0; j--) (function (L) {
      // On the way home it slides back through the boards it crossed, tail first.
      at(t, function () { coopSwitch(L.to); });
      var v = portalVisitor(L.to, m, L, false, t + 400); v.rev = true; v.dur = 260 + v.total * 50;
      warpPortal(L.to, entryOf(L), (L.dir + 2) % 4, t + 180, v.start + v.dur + 60);
      warpPortal(L.to, L.exitAt, L.exitDir, t + 180, v.start + v.dur * 0.4);
      t = v.start + v.dur + 140;
    })(legs[j]);
    at(t, function () { coopSwitch(from); });
    plan.forEach(function (p) { setTimeout(function () { if (coop && !ended) p[1](); }, Math.max(0, p[0] - now)); });
    return t;
  }
  function portalCross(from, to, m, pw) {
    if (!coop || ended) return;
    var home = portalTrip(from, m, pw, performance.now(), false);
    coop.lockUntil = home + 420;
  }
  function portalRun(id, a, pw, now) {
    var l = current.level, c = E.check(l, state, a), from = coop.idx, len = lengthOf(a);
    var reach = len + c.dist + 0.4, out = 180 + reach * 45, home = 340 + reach * 40;
    var back = portalTrip(from, a, pw, now + out - 40, true), hold = back + 60 - (now + out);
    warpPortal(from, exitEdgeOf(l, a, c), c.endDir, now, now + out + hold + home * 0.8);
    bounces[id] = { start: now, reach: reach, pts: trackOf(a, c), dur: out + hold + home, out: out, hold: hold };
    coop.lockUntil = now + out + hold + home + 120;
    pluck(587.3, 0, 0.08, 0.4); pluck(880, 0.06, 0.08, 0.5);
    setTimeout(function () {
      if (!coop || ended) return;
      nudges[id] = performance.now() + 360;
      setCaption('No can do! Its way across board ' + ((pw.blockedTo !== undefined ? pw.blockedTo : pw.to) + 1) + ' is blocked.');
      refresh();
      if (state.lives === 0) finish(false, 'lives'); else setTimeout(coopRoomRescue, 300);
    }, out + hold + home);
  }
  function drawVisitors(now, w) {
    if (!coop.visitors || !coop.visitors.length) return;
    coop.visitors = coop.visitors.filter(function (v) {
      var t = (now - v.start) / v.dur;
      if (t >= 1) return false;
      if (v.b !== coop.idx || t < 0) return true;
      var travel;
      if (v.back) {
        var u = t < 0.5 ? t * 2 : (1 - t) * 2; travel = v.total * (t < 0.5 ? 1 - Math.pow(1 - u, 2) : u * u * (3 - 2 * u));
        if (t >= 0.5 && !v.hit) { v.hit = true; if (v.hitAt) coopEffect('impact', coop.idx, px(v.hitAt), 0, now); thud(); buzz(26); }
      } else if (v.rev) travel = v.total * (1 - t * t * (3 - 2 * t));
      else travel = v.total * (0.25 * t + 0.75 * t * t);
      arrowRim(v.pts, Math.max(0, travel - v.len), Math.max(0.001, travel), 0, 1, w);
      setStroke(v.color, w, 1);
      var res = strokeWindow(v.pts, Math.max(0, travel - v.len), Math.max(0.001, travel));
      chevron(res.end, res.tan, cs * 0.24);
      return true;
    });
  }
  // What a sniper meets first on a board, entering from outside along its row or column.
  function coopWalk(L, S, entry, dir) {
    var x = entry[0], y = entry[1], d = dir, pts = [[x - E.DX[d] * 2.5, y - E.DY[d] * 2.5]], guard = 0;
    while (guard++ < 400) {
      x += E.DX[d]; y += E.DY[d];
      if (x < 0 || y < 0 || x >= L.w || y >= L.h) { pts.push([x + E.DX[d] * 2, y + E.DY[d] * 2]); return { kind: 'none', pts: pts }; }
      var k = y * L.w + x;
      if (L.mirrorAt[k]) { d = E.TURN[L.mirrorAt[k]][d]; pts.push([x, y]); continue; }
      if (S.burning[k] > S.launches) { pts.push([x, y]); return { kind: 'fire', k: k, pts: pts }; }
      if (L.flowerAt && L.flowerAt[k] >= S.launches && !(S.picked && S.picked[k])) { pts.push([x, y]); return { kind: 'flower', k: k, pts: pts }; }
      var o = L.grid[k];
      if (o !== -1 && !S.removed[o] && !E.isGhost(S, L.arrows[o])) { pts.push([x, y]); return { kind: 'arrow', id: o, pts: pts }; }
    }
    return { kind: 'none', pts: pts };
  }
  function coopEntry(L, dir, corner) {
    return dir === 1 ? [-1, corner[1]] : dir === 3 ? [L.w, corner[1]] : dir === 2 ? [corner[0], -1] : [corner[0], L.h];
  }
  // The sniper has left the shooter's board: the target is worked out now, and the warning goes up.
  function coopShotLeft(from, to, dir, corner) {
    if (!coop || ended || to < 0) return;
    var B = coop.boards[to], entry = coopEntry(B.level, dir, corner), hit = coopWalk(B.level, B.state, entry, dir);
    if (hit.kind === 'none' && to !== coop.idx) return;
    var item = { from: from, dir: dir, entry: entry, extra: 1, targetId: hit.kind === 'arrow' ? hit.id : -1, pass: hit.kind === 'none', flying: null, waiting: false };
    B.queue.push(item);
    if (!item.pass) { pluck(659.3, 0, 0.12, 0.5); pluck(523.3, 0.14, 0.12, 0.6); buzz(18); }
    if (to === coop.idx) coopMaybeStart(to);
    else if (following()) followShots();
    else {
      setCaption('Something is happening on board ' + (to + 1) + '.');
      $('caption').setAttribute('data-goto', to); $('caption').classList.add('goto');
    }
    coopNav();
  }
  function following() { return !(coop && coop.online) && !!(coop && coop.room.kind === 'football' ? playPrefs.followMatch : playPrefs.follow); }
  // Follow snipers: the view goes to the board a shot is about to land on. Several shots are watched one after another,
  // and the view never leaves a board where something is still coming in.
  var followTimer = 0;
  function followShots() {
    clearTimeout(followTimer);
    if (!coop || ended || !following()) return;
    var live = function (q) { return !q.pass; }, next = -1;
    coop.boards.forEach(function (B, b) { if (next < 0 && b !== coop.idx && B.queue.some(live)) next = b; });
    if (next < 0) return;
    if (coop.boards[coop.idx].queue.some(live) || coopBusy(coop.idx) || coopHold || $('sheetHost').firstChild) { followTimer = setTimeout(followShots, 300); return; }
    coop.boards[next].queue.forEach(function (q) { q.followed = true; });
    coopSwitch(next);
    followTimer = setTimeout(followShots, 300);
  }
  // Without following, a tackler waits like any other sniper: it plays once its board is in view.
  function queueTackle(from, m, h, fl) {
    var q = Math.min(1, (fl.rayCells + fl.len + 0.4) / fl.travel), leave = (-0.28 + Math.sqrt(0.0784 + 2.88 * q)) / 1.44 * fl.duration, room = coop;
    coop.tackling = (coop.tackling || 0) + 1;
    setTimeout(function () { room.tackling--; if (coop === room && !ended) sendTackle({ from: from, dir: h.dir, y: h.y, m: m }); }, Math.max(0, leave));
  }
  function sendTackle(k) {
    var t = E.tackle(roomLevels(), roomStates(), k.from, k.dir, k.y, true);
    if (!t || t.kind === 'none') { setCaption(t ? 'The tackler slid across every board and hit nothing.' : 'The tackler slid off the pitch.'); whenIdle(specialCheck); return; }
    var B = coop.boards[t.b];
    B.queue.push({ from: k.from, dir: k.dir, entry: [k.dir === 1 ? -1 : B.level.w, k.y], extra: 1, targetId: t.kind === 'arrow' ? t.id : -1, pass: false, flying: null, waiting: false, tackle: k });
    pluck(659.3, 0, 0.12, 0.5); pluck(523.3, 0.14, 0.12, 0.6); buzz(18);
    if (t.b === coop.idx) coopMaybeStart(t.b);
    else { setCaption('Something is happening on board ' + (t.b + 1) + '.'); $('caption').setAttribute('data-goto', t.b); $('caption').classList.add('goto'); }
    coopNav();
  }
  function landTackle(B, b, q) {
    B.queue = B.queue.filter(function (x) { return x !== q; });
    var k = q.tackle, look = E.tackle(roomLevels(), roomStates(), k.from, k.dir, k.y, true);
    // The pitch may have changed since: what it meets now can be on another board.
    if (!look || look.kind === 'none' || look.b !== b) { sendTackle(k); return; }
    tackleRun(b, k.m, E.tackle(roomLevels(), roomStates(), k.from, k.dir, k.y), null);
    setCaption(coopBoardCaption(b)); coopNav();
  }
  // Every sniper on its way to a board warns and flies in on its own, so several can come in at the same time.
  function coopMaybeStart(b) {
    var B = coop.boards[b];
    if (b !== coop.idx) return;
    B.queue.forEach(function (q) { coopStartOne(B, b, q); });
  }
  function coopStartOne(B, b, q) {
    if (!q || q.flying || q.waiting) return;
    q.waiting = true;
    setTimeout(function () {
      q.waiting = false;
      if (!coop || ended || coop.idx !== b || B.queue.indexOf(q) < 0) return;
      // Never at the same time as a parachute.
      if (coopBusy(b, 'sniper')) { setTimeout(function () { coopStartOne(B, b, q); }, 450); return; }
      if (q.tackle) { if (busy()) setTimeout(function () { coopStartOne(B, b, q); }, 300); else landTackle(B, b, q); return; }
      var hit = coopWalk(B.level, B.state, q.entry, q.dir), dist = 0;
      for (var i = 1; i < hit.pts.length; i++) dist += Math.abs(hit.pts[i][0] - hit.pts[i - 1][0]) + Math.abs(hit.pts[i][1] - hit.pts[i - 1][1]);
      if (hit.kind !== 'none') dist -= 0.55;
      var nowF = performance.now();
      q.flying = { start: nowF + 380, hit: hit, dist: dist, duration: Math.min(1200, 260 + dist * 65) };
      coopEffect('enter', b, px(q.entry), q.dir, nowF);
      pluck(329.6, 0, 0.09, 0.4); pluck(493.9, 0.08, 0.09, 0.4); pluck(659.3, 0.16, 0.1, 0.5);
    }, q.pass ? 60 : q.followed || q.tackle ? 1100 : 2000);
    q.waitStart = performance.now();
  }
  function coopResolve(B, q, now) {
    var L = B.level, S = B.state, hit = q.flying.hit, b = coop.boards.indexOf(B);
    B.queue = B.queue.filter(function (x) { return x !== q; });
    if (coop.online) {
      // The server applies the hit for everyone once this board's player has watched it arrive.
      if (b === coop.you) netSend({ t: 'hit', b: b, qid: q.qid });
      coopMaybeStart(b); coopNav();
      return;
    }
    if (hit.kind === 'arrow' && S.removed[hit.id]) hit = coopWalk(L, S, q.entry, q.dir);
    // Counter-Snipe: a shot that reaches the hostage's board and hits anything but the hostage (or nothing) is a miss.
    if (current.goal === 'snipe' && L.arrows.some(function (x) { return x.hostage && !S.removed[x.id]; }) && !(hit.kind === 'arrow' && L.arrows[hit.id].hostage)) {
      collisions++; setCaption('Missed! The shot never reached the escapee.'); buzz(40);
      ended = true; setTimeout(function () { ended = false; finish(false, 'missed'); }, 900);
    }
    if (hit.kind === 'arrow') {
      var a = L.arrows[hit.id], ids = [a.id];
      ids.forEach(function (id) {
        var m = L.arrows[id];
        S.removed[id] = true; delete S.frozen[id];
        addRipple(px(m.cells[m.cells.length >> 1]), '#b3122e', 2.6);
      });
      sniperBlast();
    } else if (hit.kind === 'flower') {
      S.picked = Object.assign({}, S.picked); S.picked[hit.k] = true;
      addRipple(px([hit.k % L.w, Math.floor(hit.k / L.w)]), '#f06ca8', 2.2); pluck(784, 0, 0.1, 0.6);
    } else if (hit.kind === 'fire') {
      // It flies into the flames and burns, like any arrow that hits fire.
      var pts = hit.pts, end = pts[pts.length - 1], prev = pts[pts.length - 2], dx = Math.sign(end[0] - prev[0]), dy = Math.sign(end[1] - prev[1]);
      var fake = { id: -100 - now, cells: [[end[0] - dx * 1.5, end[1] - dy * 1.5], [end[0] - dx * 0.55, end[1] - dy * 0.55]] };
      igniteArrow(fake, now, px(end));
      coop.burners.push({ b: b, a: fake });
      seasonSound('fireSound');
    }
    coopPost();
    // A hit is not a move: only the golden arrow check runs, in case the board can no longer be cleared.
    if (S.safe && E.isStuck(L, S)) E.ensurePlay(L, S);
    setTimeout(coopRoomRescue, 700);
    refresh();
    // Counter-Snipe checks for the win only once its TARGET DOWN screen is over.
    if (current.mode === 'challenge') { if (current.goal !== 'snipe') challengeCheck(); }
    else if (coopAllWon()) { finish(true); return; }
    if (!B.queue.length && b === coop.idx) setCaption(coopBoardCaption(b));
    coopMaybeStart(b); coopNav();
  }
  function drawCoop(now, w) {
    var B = coop.boards[coop.idx];
    // Danger symbols where snipers will come in.
    B.queue.forEach(function (item, i) {
      if (item.pass || item.flying) return;
      var p = px(item.entry), pulse = reduced ? 1 : 0.85 + 0.15 * Math.sin(now / 120), r = cs * 0.42 * pulse;
      ctx.save(); ctx.translate(p.x, p.y); ctx.globalAlpha = 1;
      ctx.fillStyle = '#d4161f'; ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(1.5, cs * 0.05); ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * 0.95, r * 0.72); ctx.lineTo(-r * 0.95, r * 0.72); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = '800 ' + Math.round(r * 1.05) + 'px Figtree,system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('!', 0, r * 0.18);
      if (item.waiting && item.waitStart) { var cd = Math.min(1, (now - item.waitStart) / (item.followed || item.tackle ? 1100 : 2000)); ctx.strokeStyle = '#d4161f'; ctx.lineWidth = Math.max(2, cs * 0.06); ctx.beginPath(); ctx.arc(0, r * 0.1, r * 1.45, -Math.PI / 2, -Math.PI / 2 + cd * Math.PI * 2); ctx.stroke(); }
      ctx.restore();
    });
    // Snipers flying in, all at once.
    B.queue.filter(function (q) { return q.flying; }).forEach(function (q) {
      var f = q.flying, t = Math.max(0, Math.min(1, (now - f.start) / f.duration)), travel = f.dist * t, len = 1.2;
      var col = arrowColor({ sniper: true });
      if (now >= f.start) {
        // A fading streak behind it.
        for (var tr = 1; tr <= 5; tr++) { setStroke('#ff8a65', w * (1 - tr * 0.15), 0.32 - tr * 0.05); strokeWindow(f.hit.pts, Math.max(0, travel - len - tr * 0.45), Math.max(0, travel - len - (tr - 1) * 0.45)); }
        sniperGlow(f.hit.pts, Math.max(0, travel - len), travel, w, now);
        arrowRim(f.hit.pts, Math.max(0, travel - len), travel, 0, 1, w);
        setStroke(col, w, 1);
        var res = strokeWindow(f.hit.pts, Math.max(0, travel - len), travel);
        chevron(res.end, res.tan, cs * 0.24);
        sniperSparks(f.hit.pts, Math.max(0, travel - len), travel, res, now);
      }
      if (t >= 1 && f.hit.kind !== 'none') coopEffect('impact', coop.idx, px(f.hit.pts[f.hit.pts.length - 1]), q.dir, now);
      if (t >= 1) coopResolve(B, q, now);
    });
    var vclip = portalClip(now);
    drawVisitors(now, w);
    if (vclip) ctx.restore();
    drawPortals(now);
    drawCoopEffects(now);
    // The forecast of a held sniper: its path in, dashed, and a sight on what it would hit.
    if (coop.preview && coop.preview.b === coop.idx && coop.preview.mark) {
      // Where an envelope will land: a pulsing envelope outline on that tile.
      var mk = px(coop.preview.mark), mp = 1 + 0.1 * Math.sin(now / 140);
      ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#c8283a'; ctx.beginPath(); ctx.arc(mk.x, mk.y, cs * 0.6 * mp, 0, 7); ctx.fill();
      ctx.globalAlpha = 0.55 + 0.25 * Math.sin(now / 140); drawMailLetter(mk.x, mk.y, cs * 0.34 * mp, now, 0); ctx.restore();
    } else if (coop.preview && coop.preview.b === coop.idx) {
      var pv = coop.preview, pcol = pv.color || arrowColor({ sniper: true }), pp = pv.pts.map(px);
      ctx.save(); ctx.globalAlpha = 0.85; ctx.strokeStyle = pcol; ctx.lineWidth = Math.max(2.5, cs * 0.09); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.setLineDash([cs * 0.18, cs * 0.16]); ctx.lineDashOffset = -now / 40;
      ctx.beginPath(); pp.forEach(function (q2, n) { if (n) ctx.lineTo(q2.x, q2.y); else ctx.moveTo(q2.x, q2.y); }); ctx.stroke();
      ctx.restore();
      if (pv.kind !== 'none') {
        var end = pp[pp.length - 1], pulse = 1 + 0.12 * Math.sin(now / 140);
        ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = pcol; ctx.beginPath(); ctx.arc(end.x, end.y, cs * 0.62 * pulse, 0, 7); ctx.fill(); ctx.restore();
        drawCrosshair(end, cs * 0.34 * pulse, pcol);
      }
    }
    // Snipers burning in fire.
    coop.burners = coop.burners.filter(function (x) {
      var bu = x.a.burn;
      if (!bu || now > bu.until + 400) return false;
      if (x.b !== coop.idx) return true;
      var bt = (now - bu.start) / bu.dur;
      setStroke(bt < 0.72 ? '#e8321a' : mixColor('#e8321a', '#3a2a28', (bt - 0.72) / 0.28), w, Math.max(0, 1 - Math.max(0, bt - 0.8) * 5));
      var res2 = strokeWindow(x.a.cells, 0, 0.95);
      chevron(res2.end, res2.tan, cs * 0.24);
      drawArrowFlames(x.a, now);
      return true;
    });
    ctx.globalAlpha = 1;
  }
  // Holding a cross-board twin shows its partners' boards one after another, and letting go comes back.
  var coopHold = null, coopFocus = -1;
  // Holding a sniper shows where its shot would go: the board it lands on, its path there and what it would hit.
  function sniperForecast(id) {
    var l = current.level, a = l.arrows[id], from = coop.idx;
    var c = E.check(l, state, a);
    if (!c.clear) return { why: 'This sniper is blocked on this board.' };
    if (l.goals) {
      var tk = E.tackle(roomLevels(), roomStates(), from, c.endDir, E.headOf(a)[1], true);
      if (!tk) return { why: 'No board that way: this tackler would just leave.' };
      return { b: tk.b, pts: tk.path, kind: tk.kind, target: tk.kind === 'arrow' ? tk.id : -1 };
    }
    var corner = c.path && c.path.length ? c.path[c.path.length - 1] : E.headOf(a), to = E.coopNeighbour(from, c.endDir, coop.n);
    if (to < 0) return { why: 'No board that way: this shot would fly off.' };
    var B = coop.boards[to], hit = coopWalk(B.level, B.state, coopEntry(B.level, c.endDir, corner), c.endDir);
    return { b: to, pts: hit.pts, kind: hit.kind, target: hit.kind === 'arrow' ? hit.id : -1 };
  }
  // What holding a board-hopper shows, as a list of { b (board), focus (arrow to light up), preview, say }.
  function hopForecast(a, from) {
    var out = [], sts = roomStates(), lv = coop.boards.map(function (B) { return B.level; });
    if (a.portal) {
      var pw = E.portalWay(lv, sts, from, a);
      if (pw.own) return [{ say: 'This portal arrow is blocked on this board.' }];
      if (pw.to < 0) return [{ say: 'No board that way: it would just leave.' }];
      (pw.legs || []).forEach(function (L, i) {
        var last = i === pw.legs.length - 1, blocked = last && !pw.clear;
        var pts = L.pts.slice(); if (!blocked) { var e = pts[pts.length - 1]; pts = pts.concat([[e[0] + E.DX[L.exitDir || L.dir], e[1] + E.DY[L.exitDir || L.dir]]]); }
        out.push({ b: L.to, preview: { b: L.to, pts: pts, kind: blocked ? 'arrow' : 'none', color: arrowColor(a) },
          say: blocked ? 'Its portal opens on board ' + (L.to + 1) + ', but this is in its way.' : 'Its portal opens on board ' + (L.to + 1) + (last ? ', and the way is clear.' : ', and it carries on to the next board.') });
      });
    }
    if (a.courier) { var lk = coop.boards[a.courier.b]; if (lk && !lk.state.removed[a.courier.id]) out.push({ b: a.courier.b, focus: a.courier.id, say: 'Code ' + (a.pairNo || 1) + ' opens this lock on board ' + (a.courier.b + 1) + '.' }); }
    if (a.sealFrom) { var ky = coop.boards[a.sealFrom[0]]; if (ky && !ky.state.removed[a.sealFrom[1]]) out.push({ b: a.sealFrom[0], focus: a.sealFrom[1], say: 'Its code arrow is this one, on board ' + (a.sealFrom[0] + 1) + '.' }); }
    if (a.mail) {
      var T = coop.boards[a.mail.b], h = T && T.level.arrows[a.mail.id];
      if (h && T.state.hidden && T.state.hidden[a.mail.id] === 1) out.push({ b: a.mail.b, preview: { b: a.mail.b, mark: E.headOf(h) }, say: 'Its envelope will land here, on board ' + (a.mail.b + 1) + '.' });
    }
    return out;
  }
  function coopHoldStart(id, pid) {
    coopHoldEnd(false);
    if (current.level.arrows[id].sniper && current.level.arrows[id].coopGroup === undefined) {
      var from0 = coop.idx;
      coopHold = { id: id, from: from0, partners: [], peeking: false, step: 0 };
      coopHold.timer = setTimeout(function () {
        if (!coopHold) return;
        var fc = sniperForecast(id);
        coopHold.peeking = true;
        if (fc.why) { setCaption(fc.why); return; }
        coop.preview = fc; coopHold.shownAt = performance.now();
        coopSwitch(fc.b);
        setCaption(current.level.goals ? (fc.kind === 'arrow' ? 'Your tackler would take this defender off board ' + (fc.b + 1) + '.' : fc.kind === 'ball' ? 'Your tackler would hit the ball on board ' + (fc.b + 1) + '.' : fc.kind === 'keeper' ? 'The goalkeeper would stop this tackler.' : 'Your tackler would slide across every board and hit nothing.') : fc.kind === 'arrow' ? 'Your sniper would hit this arrow on board ' + (fc.b + 1) + '.' : fc.kind === 'none' ? 'Your sniper would fly straight across board ' + (fc.b + 1) + '.' : 'Your sniper would stop here on board ' + (fc.b + 1) + '.');
      }, 420);
      return;
    }
    var ha = current.level.arrows[id];
    if (ha.coopGroup === undefined || !stillLinked(ha)) {
      // Portal, codelock and envelope arrows: holding shows what they do on the other board.
      var from1 = coop.idx;
      coopHold = { id: id, from: from1, partners: [], peeking: false, step: 0 };
      coopHold.timer = setTimeout(function () {
        if (!coopHold) return;
        coopHold.peeking = true;
        var shows = hopForecast(ha, from1), k = 0;
        if (!shows.length) return;
        var show = function () {
          if (!coopHold) return;
          var v = shows[k % shows.length]; k++;
          coop.preview = v.preview || null;
          coopSwitch(v.b, v.focus);
          setCaption(v.say);
          coopHold.shownAt = performance.now();
          if (shows.length > 1) coopHold.timer = setTimeout(show, 3000);
        };
        if (shows[0].b === undefined) { setCaption(shows[0].say); return; }
        show();
      }, 420);
      return;
    }
    var from = coop.idx, partners = coop.room.groups[current.level.arrows[id].coopGroup].members.filter(function (m) { return m[0] !== from && !coop.boards[m[0]].state.removed[m[1]]; });
    coopHold = { id: id, from: from, partners: partners, peeking: false, step: 0 };
    coopHold.timer = setTimeout(function peek() {
      if (!coopHold || !partners.length) return;
      var m = partners[coopHold.step % partners.length];
      coopHold.peeking = true; coopHold.step++; coopHold.shownAt = performance.now();
      coopSwitch(m[0], m[1]);
      // With several twins, each one is shown for 3 seconds before moving to the next.
      if (partners.length > 1) coopHold.timer = setTimeout(peek, 3000);
    }, 420);
  }
  function coopHoldEnd(released) {
    if (!coopHold) return;
    var h = coopHold; coopHold = null;
    clearTimeout(h.timer);
    if (coop) { h.keepPreview = coop.preview; coop.preview = null; }
    if (h.peeking) {
      // Letting go goes straight back to the board the hold started on.
      var wait = 0, at = coop && coop.idx;
      var back = function () { if (coop && !coopHold && coop.idx === at) { coop.preview = null; coopSwitch(h.from); refresh(); } };
      if (coop && wait > 0 && !ended) { coop.preview = h.keepPreview; setTimeout(back, wait); } else back();
    }
    else if (released) onTap(h.id);
  }
  function coopEffect(kind, b, p, dir, now) { coop.effects.push({ kind: kind, b: b, p: p, dir: dir, start: now }); }
  function drawCoopEffects(now) {
    coop.effects = coop.effects.filter(function (f) {
      var dur = f.kind === 'impact' ? 600 : 650, t = (now - f.start) / dur;
      if (t >= 1) return false;
      if (f.b !== coop.idx || t < 0) return true;
      var ang = Math.atan2(E.DY[f.dir], E.DX[f.dir]), e2 = 1 - Math.pow(1 - t, 3);
      ctx.save(); ctx.lineCap = 'round';
      if (f.kind === 'exit') {
        // Leaving: a flash and a burst of streaks thrown forward.
        ctx.globalAlpha = (1 - t) * 0.9; ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(f.p.x, f.p.y, cs * (0.25 + e2 * 0.5), 0, 7); ctx.fill();
        ctx.strokeStyle = '#d4161f'; ctx.lineWidth = Math.max(2, cs * 0.08);
        ctx.beginPath(); ctx.arc(f.p.x, f.p.y, cs * (0.3 + e2 * 1.5), 0, 7); ctx.stroke();
        for (var i = 0; i < 11; i++) {
          var a2 = ang + (i - 5) * 0.18, r0 = cs * (0.3 + e2 * 0.8), r1 = r0 + cs * (0.5 + (i % 3) * 0.25) * (1 - t);
          ctx.strokeStyle = i % 2 ? '#ff8a65' : '#d4161f'; ctx.lineWidth = Math.max(1.5, cs * 0.05);
          ctx.beginPath(); ctx.moveTo(f.p.x + Math.cos(a2) * r0, f.p.y + Math.sin(a2) * r0); ctx.lineTo(f.p.x + Math.cos(a2) * r1, f.p.y + Math.sin(a2) * r1); ctx.stroke();
        }
      } else if (f.kind === 'portal') {
        // Into the portal: rings swirling inwards at the edge it leaves through.
        var pc = isDark(colors) ? '#5fe0d0' : '#0f8a8a';
        for (var pr2 = 0; pr2 < 3; pr2++) {
          var u2 = Math.max(0, Math.min(1, t * 1.3 - pr2 * 0.15));
          ctx.globalAlpha = (1 - u2) * 0.9; ctx.strokeStyle = pr2 === 1 ? '#fff' : pc; ctx.lineWidth = Math.max(1.5, cs * (0.09 - pr2 * 0.02));
          ctx.beginPath(); ctx.arc(f.p.x, f.p.y, cs * (1.3 - u2 * 1.1), now / 140 + pr2, now / 140 + pr2 + 4.4); ctx.stroke();
        }
      } else if (f.kind === 'enter') {
        // Arriving: a ring closing in on the point it comes through, with sparks pulled inwards.
        ctx.globalAlpha = Math.sin(t * Math.PI); ctx.strokeStyle = '#d4161f'; ctx.lineWidth = Math.max(2, cs * 0.09);
        ctx.beginPath(); ctx.arc(f.p.x, f.p.y, cs * (1.5 - e2 * 1.2), 0, 7); ctx.stroke();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(1, cs * 0.04);
        ctx.beginPath(); ctx.arc(f.p.x, f.p.y, cs * (1.1 - e2 * 0.9), now / 120, now / 120 + 4); ctx.stroke();
        for (var j = 0; j < 8; j++) {
          var a3 = j * Math.PI / 4 + now / 300, rr = cs * (1.4 - e2 * 1.2);
          ctx.fillStyle = j % 2 ? '#ffd23f' : '#ff8a65';
          ctx.beginPath(); ctx.arc(f.p.x + Math.cos(a3) * rr, f.p.y + Math.sin(a3) * rr, cs * 0.06, 0, 7); ctx.fill();
        }
      } else {
        // Impact: a flash and shards.
        ctx.globalAlpha = 1 - t; ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(f.p.x, f.p.y, cs * (0.2 + e2 * 0.7), 0, 7); ctx.fill();
        for (var k = 0; k < 10; k++) {
          var a4 = k * 0.63 + 0.3, d4 = cs * (0.2 + e2 * 1.3);
          ctx.fillStyle = k % 2 ? '#d4161f' : colors.ink;
          ctx.save(); ctx.translate(f.p.x + Math.cos(a4) * d4, f.p.y + Math.sin(a4) * d4); ctx.rotate(a4 + t * 6);
          ctx.fillRect(-cs * 0.06, -cs * 0.03, cs * 0.12, cs * 0.06); ctx.restore();
        }
      }
      ctx.restore();
      return true;
    });
    ctx.globalAlpha = 1;
  }
  // The board steps back a little while a sniper is on its way, so there is room for it to come in.
  var coopZoomK = 1;
  function coopZoomTick() {
    if (!coop || cam) return;
    var want = coop.boards[coop.idx].queue.some(function (q) { return !q.pass && (q.waiting || q.flying); }) ? 0.82 : 1;
    if (Math.abs(coopZoomK - want) < 0.002) { if (coopZoomK !== want) { coopZoomK = want; coopNav(); } return; }
    coopZoomK += (want - coopZoomK) * (reduced ? 1 : stepOf(0.12));
    var l = current.level;
    cs = fitCs * coopZoomK; ox = (vw - cs * l.w) / 2; oy = viewTop + (viewBottom - viewTop - cs * l.h) / 2;
    if (Math.abs(coopZoomK - want) < 0.002) coopNav();
  }
  // Moves the view to another board, with a short slide.
  function coopSwitch(i, focusId) {
    if (!coop || i === coop.idx || i < 0 || i >= coop.n) return;
    dropOldBoard();
    var from = coop.idx, dx = Math.sign(coopPos(i).c - coopPos(from).c), dy = Math.sign(coopPos(i).r - coopPos(from).r);
    aim = null;
    if (!reduced) {
      var copy = document.createElement('canvas');
      copy.className = 'boardfade'; copy.width = canvas.width; copy.height = canvas.height;
      copy.getContext('2d').drawImage(canvas, 0, 0);
      copy.style.transition = 'transform .32s ease, opacity .32s ease';
      canvas.parentNode.insertBefore(copy, canvas.nextSibling);
      requestAnimationFrame(function () { copy.style.transform = 'translate(' + (-dx * 35) + '%,' + (-dy * 35) + '%)'; copy.style.opacity = '0'; });
      setTimeout(function () { copy.remove(); }, 380);
      canvas.style.transition = 'none'; canvas.style.transform = 'translate(' + (dx * 35) + '%,' + (dy * 35) + '%)'; canvas.style.opacity = '0';
      requestAnimationFrame(function () { requestAnimationFrame(function () { canvas.style.transition = 'transform .32s ease, opacity .32s ease'; canvas.style.transform = ''; canvas.style.opacity = ''; }); });
    }
    coop.boards[from].fx = stashFx(); coop.boards[from].state = state; coop.boards[from].bee = bee;
    coop.boards[from].drops.filter(function (d) { return d.start; }).forEach(function (d) { coopLand(coop.boards[from], d); });
    coop.idx = i;
    var B = coop.boards[i];
    current.level = B.level; current.id = 'coop-' + i; state = B.state;
    // Each board has its own flowers, so its own bee.
    bee = null; if (B.level.flowers && B.level.flowers.length) sendBee(state.launches, performance.now() + 500);
    // A bee the player already watched fly in is still sitting on its flower: no second entrance.
    if (bee && B.bee && B.bee.index === bee.index) bee = B.bee;
    if (B.fx) restoreFx(B.fx);
    else {
      flights = []; bounces = {}; nudges = {}; blockerGlow = {}; wakes = []; ripples = []; embers = []; praises = []; unoFlip = {}; angles = {};
      B.level.arrows.forEach(function (a) { angles[a.id] = E.dirOf(a, state) * 90; });
    }
    hintArrow = -1; coopFocus = -1; boardLayer = null; cam = null; introStart = performance.now() - 10000; coopZoomK = 1;
    prepareIntro(B.level);
    layout(); refresh();
    $('where').textContent = coopWhere(i);
    capMode = '';
    setCaption(coopBoardCaption(i));
    if (focusId !== undefined) { coopFocus = focusId; coopFocusStart = performance.now(); boardLayer = null; setCaption('Holding: this is its twin on ' + coopName(i) + "'s board."); }
    coopMaybeStart(i);
    coopMaybeDrop(i);
    coopMaybeUnlock(i);
    pluck(523.3, 0, 0.06, 0.4);
  }
  // Buttons at the edges and corners of the board, each pointing to a neighbouring board.
  function coopNav() {
    var el = $('coopNav');
    if (!current || !current.coop || !coop || ended) { el.hidden = true; boardMap(); return; }
    el.hidden = false;
    var b = coop.idx, W = cs * current.level.w, H = cs * current.level.h, html = '', wide = vw >= 760, ic = vw < 760 ? 18 : 22;
    var GLYPH = { '1,0': '→', '-1,0': '←', '0,1': '↓', '0,-1': '↑', '1,1': '↘', '-1,1': '↙', '1,-1': '↗', '-1,-1': '↖' };
    var near = coop.room.layout === 'row' ? [b - 1, b + 1] : [b ^ 1, b ^ 2, b ^ 3];
    near.filter(function (t) { return t >= 0 && t < coop.n && !(coop.left && coop.left[t]) && !(coop.room.kind === 'poem' && t > coop.poemDone); }).forEach(function (t) {
      var dx = Math.sign(coopPos(t).c - coopPos(b).c), dy = Math.sign(coopPos(t).r - coopPos(b).r);
      var x = dx > 0 ? ox + W + 24 : dx < 0 ? ox - 24 : ox + W / 2, y = dy > 0 ? oy + H + 24 : dy < 0 ? oy - 24 : oy + H / 2;
      // Wide screens: the buttons sit at the edges and corners of the play area, out of the way of the board.
      if (wide) { x = dx > 0 ? vw - 44 : dx < 0 ? 44 : vw / 2; y = dy > 0 ? viewBottom - 18 : dy < 0 ? viewTop + 18 : (viewTop + viewBottom) / 2; }
      var alert = coop.boards[t].queue.some(function (q) { return !q.pass; }) || (coop.boards[t].drops || []).some(function (d) { return !d.start; }), done = coop.room.kind === 'poem' ? !!coop.boards[t].done : coop.room.kind === 'football' ? false : !!coop.boards[t].state && E.isWon(coop.boards[t].state);
      html += '<button class="cnav' + (alert ? ' alert' : '') + (done ? ' done' : '') + '" data-board="' + t + '" style="left:' + Math.round(x) + 'px;top:' + Math.round(y) + 'px" aria-label="Go to board ' + (t + 1) + '"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" style="width:' + ic + 'px;height:' + ic + 'px;transform:rotate(' + Math.round(Math.atan2(dy, dx) * 180 / Math.PI) + 'deg)"><path d="M5 12h13M13 6.5L18.5 12L13 17.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>' + (t + 1) + '</span></button>';
    });
    el.innerHTML = html;
    el.querySelectorAll('[data-board]').forEach(function (btn) { btn.onclick = function () { audio(); coopSwitch(+btn.getAttribute('data-board')); }; });
    boardMap();
  }
  // Boarding Up only: a small map in the lower left with every board as a circle, joined by lines,
  // so the player sees how many boards there are on each side and which one they are on.
  function boardMap() {
    var el = $('boardMap');
    var show = current && current.coop && coop && !ended && !coop.online && coop.room.boarding !== undefined && coop.room.kind !== 'poem' && coop.n > 1;
    if (!show) { el.hidden = true; el.innerHTML = ''; return; }
    var row = coop.room.layout === 'row', gap = 26, pad = 13, pos = [], i;
    for (i = 0; i < coop.n; i++) { var q = coopPos(i); pos.push([pad + q.c * gap, pad + q.r * gap]); }
    var w = pad * 2 + (row ? (coop.n - 1) * gap : gap), h = pad * 2 + (row ? 0 : (Math.ceil(coop.n / 2) - 1) * gap);
    var trail = '', dots = '';
    // A dotted trail between neighbouring boards, like a path on a little map.
    for (i = 0; i < coop.n; i++) for (var j = i + 1; j < coop.n; j++) {
      var a = coopPos(i), b = coopPos(j);
      if (Math.abs(a.c - b.c) + Math.abs(a.r - b.r) === 1) trail += '<line class="trail" x1="' + pos[i][0] + '" y1="' + pos[i][1] + '" x2="' + pos[j][0] + '" y2="' + pos[j][1] + '"/>';
    }
    var STAR = 'M0 -4.6l1.35 2.75 3.05.45-2.2 2.15.52 3.03L0 2.95l-2.72 1.43.52-3.03-2.2-2.15 3.05-.45Z';
    for (i = 0; i < coop.n; i++) {
      var here = i === coop.idx, done = coop.room.kind === 'football' ? false : !!coop.boards[i].state && E.isWon(coop.boards[i].state);
      var ball = coop.room.kind === 'football' && coop.boards[i].state && coop.boards[i].state.props && coop.boards[i].state.props.some(function (p) { return p.kind === 'ball' && !p.gone; });
      var x = pos[i][0], y = pos[i][1];
      if (here) dots += '<circle class="halo" cx="' + x + '" cy="' + y + '" r="11"/><circle class="here" cx="' + x + '" cy="' + y + '" r="8.5"/><circle class="heredot" cx="' + x + '" cy="' + y + '" r="3"/>';
      else if (done) dots += '<circle class="done" cx="' + x + '" cy="' + y + '" r="7.5"/><path class="star" transform="translate(' + x + ' ' + (y + 0.3) + ')" d="' + STAR + '"/>';
      else dots += '<circle class="todo" cx="' + x + '" cy="' + y + '" r="7"/>';
      if (ball && !here) dots += '<circle class="ballDot" cx="' + (x + 6) + '" cy="' + (y - 6) + '" r="3.4"/>';
    }
    el.innerHTML = '<span class="bm-label">' + (coop.idx + 1) + ' / ' + coop.n + '</span><svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" aria-hidden="true">' + trail + dots + '</svg>';
    el.setAttribute('aria-label', 'Board ' + (coop.idx + 1) + ' of ' + coop.n);
    el.hidden = false;
    placeBoardMap();
  }
  function placeBoardMap() {
    var el = $('boardMap'), cap = $('caption');
    if (!el || el.hidden) return;
    if (vw >= 760) { el.style.top = el.style.bottom = el.style.right = ''; return; }
    // On phones it sits in the row under the title, beside the background button, so it never covers a board or its buttons.
    var row = viewTop - 41; if (document.body.classList.contains('bgup')) row = viewTop - 35;
    el.style.bottom = 'auto'; el.style.top = Math.round(row) + 'px'; el.style.right = document.body.classList.contains('bgup') ? '12px' : '56px';
  }
  /* Pausing in a room: when half or more of the players pause, the game and clock stop for everyone until all are back.
     The host can end it when only one player is still paused. The other players are simulated here. */
  var coopPaused = null;
  function coopPause() {
    if (!coop || ended || coopPaused) return;
    if (coop.online) { coopPaused = { set: [coop.you], you: coop.you, frozen: false, timers: [], online: true }; netSend({ t: 'pause' }); coopPauseSheet(); return; }
    var you = coop.you || 0, others = []; for (var i = 0; i < coop.n; i++) if (i !== you) others.push(i);
    coopPaused = { set: [you], you: you, frozen: false, timers: [] };
    coopPauseSheet();
    // Simulated: another player pauses too, and comes back on their own later.
    var other = others[Math.floor(Math.random() * others.length)];
    coopPaused.timers.push(setTimeout(function () { if (!coopPaused) return; coopPaused.set.push(other); coopPauseSheet(); }, 1400));
    coopPaused.timers.push(setTimeout(function () { if (!coopPaused) return; coopPaused.set = coopPaused.set.filter(function (x) { return x !== other; }); coopPauseSheet(); }, 16000));
  }
  function coopPauseSheet() {
    var P = coopPaused;
    if (!P) return;
    if (!P.online && P.set.length * 2 >= coop.n) P.frozen = true;
    if (!P.set.length) { P.timers.forEach(clearTimeout); coopPaused = null; closeSheet(); setCaption('Everyone is back. Game on!'); return; }
    var youPaused = P.set.indexOf(P.you) >= 0;
    if (!P.frozen && !youPaused) { P.timers.forEach(clearTimeout); coopPaused = null; closeSheet(); return; }
    var names = P.set.map(function (b) { return b === P.you ? 'You' : coopName(b); });
    var html = '<div class="row"><h2>' + (P.frozen ? 'Game paused' : 'You paused') + '</h2></div>';
    html += P.frozen ? '<p>' + (P.set.length === 1 ? 'This player has paused the game:' : 'These people have paused the game:') + '</p>' : '<p>Only you are paused, so the game keeps going for the others. It stops for everyone when half or more of the players pause.</p>';
    html += '<ul class="lplayers">' + Array.apply(null, Array(coop.n)).map(function (_, b) { var on = P.set.indexOf(b) >= 0; return '<li><span class="dot" style="background:' + colors.twins[b % colors.twins.length] + '">' + coopName(b).charAt(0) + '</span><span class="nm">' + coopName(b) + (b === P.you ? ' <em>(you)</em>' : '') + '</span><span class="st ' + (on ? '' : 'on') + '">' + (on ? 'Paused' : 'Playing') + '</span></li>'; }).join('') + '</ul>';
    if (P.frozen) html += '<p class="note">The game and the clock are stopped for everyone until all players are back.</p>';
    if (youPaused) html += '<button class="primary" id="pResume">Resume</button>';
    else if (P.set.length === 1 && (!P.online || (net.room && net.room.host === netPid()))) html += '<p class="note">Only ' + names[0] + ' is still paused. As the host, you can carry on without them.</p><button class="primary" id="pOverride">Resume for everyone</button>';
    else html += '<p class="lwait">Waiting for ' + names.join(' and ') + '…</p>';
    if (!P.online) html += '<p class="note" style="text-align:center">Preview: the other players are simulated.</p>';
    var host = $('sheetHost').firstChild, card = host && host.querySelector('.card.pausecard');
    if (card) card.innerHTML = html; else { sheet(html, 'pausecard'); card = $('sheetHost').querySelector('.card'); }
    var r = card.querySelector('#pResume'), o = card.querySelector('#pOverride');
    if (r) r.onclick = function () { if (P.online) { netSend({ t: 'resume' }); return; } P.set = P.set.filter(function (x) { return x !== P.you; }); coopPauseSheet(); };
    if (o) o.onclick = function () { if (P.online) { netSend({ t: 'resumeAll' }); return; } P.set = []; coopPauseSheet(); };
  }
  /* ---------- Co-op room preview: what the host sees before a game. Players other than you are simulated. ---------- */
  var LOBBY_ADJ = ['Sleepy', 'Brave', 'Quiet', 'Lucky', 'Gentle', 'Swift', 'Misty', 'Sunny', 'Cozy', 'Clever', 'Mellow', 'Bright'];
  var LOBBY_ANIMAL = ['Otter', 'Heron', 'Fox', 'Badger', 'Owl', 'Crab', 'Lynx', 'Robin', 'Turtle', 'Hare', 'Squirrel', 'Bee'];
  var lobby = null;
  function lobbyName() {
    var taken = lobby ? lobby.players.map(function (p) { return p.name; }) : [], n;
    do { n = LOBBY_ADJ[Math.floor(Math.random() * LOBBY_ADJ.length)] + ' ' + LOBBY_ANIMAL[Math.floor(Math.random() * LOBBY_ANIMAL.length)]; } while (taken.indexOf(n) >= 0);
    return n;
  }
  function lobbyCode() { var A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', o = ''; for (var i = 0; i < 6; i++) o += A.charAt(Math.floor(Math.random() * A.length)); return o.slice(0, 3) + '-' + o.slice(3); }
  function lobbyLater(fn, ms) { var t = setTimeout(function () { if (lobby && $('lobbyCard')) fn(); }, ms); lobby.timers.push(t); }
  function lobbyJoin(delay) {
    lobbyLater(function () {
      if (lobby.players.length >= lobby.settings.players) return;
      var p = { name: lobbyName(), ready: false };
      lobby.players.push(p); pluck(659.3, 0, 0.06, 0.3); lobbySheet(true);
      lobbyLater(function () { if (lobby.players.indexOf(p) >= 0) { p.ready = true; pluck(784, 0, 0.05, 0.3); lobbySheet(true); } }, 1800 + Math.random() * 3200);
    }, delay);
  }
  function lobbyFill() { for (var i = lobby.players.length, k = 0; i < lobby.settings.players; i++, k++) lobbyJoin(900 + k * 900 + Math.random() * 500); }
  // Seats: which player plays which board. New players take the free boards; the host can swap them.
  function lobbySeats() {
    var L = lobby;
    L.seats = L.seats.filter(function (p) { return L.players.indexOf(p) >= 0; });
    L.players.forEach(function (p) { if (L.seats.indexOf(p) < 0) L.seats.push(p); });
    L.seats.length = Math.min(L.seats.length, L.settings.players);
  }
  function lobbyClose() { if (lobby) lobby.timers.forEach(clearTimeout); lobby = null; closeSheet(); }
  function lobbyLeave() { if (lobby) { lobby.timers.forEach(clearTimeout); if (lobby.online) { netSend({ t: 'leave' }); netClose(); } } lobby = null; if (onlineOrigin) onlineOrigin(); else levelsSheet(); }
  /* Play online: host a room, browse public rooms, or join a private one with its code. */
  var publicRooms = null;
  function makePublicRooms() {
    var out = [], n = 5 + Math.floor(Math.random() * 3);
    for (var i = 0; i < n; i++) {
      var players = Math.random() < 0.6 ? 4 : 2;
      out.push({ host: lobbyName(), players: players, count: 1 + Math.floor(Math.random() * players), size: [1, 1, 2, 3, 5][Math.floor(Math.random() * 5)], hard: Math.random() < 0.3, snipers: Math.random() < 0.8, twins: Math.random() < 0.8, timed: Math.random() < 0.3, public: true });
    }
    return out;
  }
  // Where closing the online screen leads: the menu it was opened from, if any.
  var onlineBack = null, onlineOrigin = null;
  function onlineSheet(screen, filter, notice, openCode) {
    if (DEMO) { demoLocked(startMenu); return; }
    var mine = load('unwind.onlineName', '') || '', html;
    if (screen === 'public' && !publicRooms) {
      // Fetch the real list first, then draw it.
      if (!filter) filter = 0;
      publicRooms = 'loading';
      netFetch('/rooms/public').then(function (list) {
        publicRooms = list.map(function (r) { return { code: r.code, host: r.host, players: r.players, count: r.count, size: r.size, hard: r.hard, timed: r.timed, snipers: !(r.off && r.off.sniper), twins: !(r.off && r.off.twinshared) }; });
        if ($('sheetHost').querySelector('.card.online')) onlineSheet('public', filter);
      }).catch(function () { publicRooms = 'error'; if ($('sheetHost').querySelector('.card.online')) onlineSheet('public', filter); });
    }
    if (screen === 'public') {
      filter = filter || 0;
      var list = Array.isArray(publicRooms) ? publicRooms.filter(function (r) { return !filter || r.players === filter; }) : [];
      html = '<div class="orow"><button class="oback" id="oBack">‹ Back</button><button class="close" id="x" aria-label="Close">×</button></div><h2>Public rooms</h2>' +
        '<div class="ofilter"><div class="sizes lseg o3" role="group" aria-label="Players">' + [[0, 'All'], [2, '2 players'], [4, '4 players']].map(function (f) { return '<button data-filter="' + f[0] + '" aria-pressed="' + (filter === f[0]) + '">' + f[1] + '</button>'; }).join('') + '</div><button id="oRefresh" aria-label="Refresh" title="Refresh">&#x21bb;</button></div>' +
        (list.length ? '<ul class="orooms">' + list.map(function (r) {
          var full = r.count >= r.players, i = publicRooms.indexOf(r);
          return '<li><div class="oinfo"><b>' + r.host + '\'s room</b><span>' + r.count + ' / ' + r.players + ' players · ' + r.size + 'x boards · ' + (r.hard ? 'Hard' : 'Normal') + '</span><span class="otags">' + (r.snipers ? '<i>Snipers</i>' : '') + (r.twins ? '<i>Twin-Linked</i>' : '') + (r.timed ? '<i>Timed</i>' : '') + '</span></div><button class="ojoin" data-room="' + i + '"' + (full ? ' disabled' : '') + '>' + (full ? 'Full' : 'Join') + '</button></li>';
        }).join('') + '</ul>' : '<p class="note">' + (publicRooms === 'loading' ? 'Looking for rooms…' : publicRooms === 'error' ? '' : 'No public rooms right now. Try again soon, or host one.') + '</p>') + (publicRooms === 'error' ? serverDownBox() : '');
    } else {
      html = '<div class="row"><h2>Play online</h2><button class="close" id="x" aria-label="Close">×</button></div>' +
        (notice ? (/online server/.test(notice) ? serverDownBox() : '<p class="lstatus">' + notice + '</p>') : '') +
        '<div class="chapter">Your online name</div><div class="lname"><input id="oName" maxlength="16" value="' + (mine || lobbyName()).replace(/"/g, '&quot;') + '" placeholder="Pick a name" aria-label="Your online name"><button id="oNameRnd" aria-label="Random name" title="Random name">&#x21bb;</button></div><p class="note">The name your friends will see. No account needed.</p>' +
        (load('unwind.lastRoom', '') ? '<button class="obig orejoin" id="oRejoin" hidden><b>Back to your game</b><span>Room ' + load('unwind.lastRoom', '') + ' is still going. Jump back onto your board.</span></button>' : '') +
        // The same choices, in the same order, as the Online tab of the levels menu.
        '<div class="chapter strong">Play with friends</div><div class="modes"><button id="oPublic"><b>Public rooms</b><span>Browse open rooms and jump in.</span></button><button id="oHost"><b>Host a room</b><span>Pick the settings and invite friends with a code, or open it to everyone.</span></button><button id="oCode"><b>Enter a room code</b><span>A friend sent you a code for a private room.</span></button></div>' +
        '<div class="chapter">Dev tests</div><div class="modes"><button id="mCoop"><b>Co-op test: 4 boards</b><span>Temporary. You control all four boards.</span></button><button id="mCoopBig"><b>Co-op test: big boards</b><span>Same test, each board three times the size.</span></button><button id="mSimRoom"><b>Room preview (simulated)</b><span>The room screen with pretend players, no server needed.</span></button></div>' +
        '<p class="note" style="text-align:center" id="oVer">Version ' + VERSION + '</p>' +
        '<div class="ocodebox" id="oBox" hidden><div class="obox" role="dialog" aria-label="Enter a room code"><h3>Enter a room code</h3><div class="otp" id="oOtp" role="group" aria-label="Room code">' + [0, 1, 2, 3, 4, 5].map(function (i) { return (i === 3 ? '<span class="otpdash" aria-hidden="true">-</span>' : '') + '<input class="otpc" data-i="' + i + '" maxlength="1" autocomplete="off" autocapitalize="characters" spellcheck="false" inputmode="text" aria-label="Character ' + (i + 1) + '">'; }).join('') + '</div><p class="oerr" id="oErr"></p><div class="obtns"><button id="oCancel">Cancel</button><button class="primary" id="oJoin" disabled>Join</button></div></div></div>';
    }
    var host = $('sheetHost').firstChild, card = host && host.querySelector('.card.online');
    if (card) card.innerHTML = html; else { sheet(html, 'tall online'); card = $('sheetHost').querySelector('.card'); }
    card.scrollTop = 0;
    $('sheetHost').querySelector('#x').onclick = function () { var back = onlineBack; onlineBack = null; if (back) back(); else if (onlineOrigin) onlineOrigin(); else levelsSheet(); };
    var saveName = function () { var n = card.querySelector('#oName'); if (n && n.value.trim()) save('unwind.onlineName', n.value.trim()); };
    if (screen === 'public') {
      card.querySelector('#oBack').onclick = function () { onlineSheet('home'); };
      card.querySelector('#oRefresh').onclick = function () { publicRooms = null; onlineSheet('public', filter); };
      wireServerDown(card, function () { publicRooms = null; onlineSheet('public', filter); });
      card.querySelectorAll('[data-filter]').forEach(function (b) { b.onclick = function () { onlineSheet('public', +b.getAttribute('data-filter')); }; });
      card.querySelectorAll('[data-room]').forEach(function (b) { b.onclick = function () { var r = publicRooms[+b.getAttribute('data-room')]; b.disabled = true; joinOnline(r.code, function (err) { if (err) { publicRooms = null; onlineSheet('public', filter); } else publicRooms = null; }); }; });
      return;
    }
    wireServerDown(card, function () { onlineSheet('home'); });
    var nameIn = card.querySelector('#oName');
    nameIn.oninput = saveName;
    card.querySelector('#oNameRnd').onclick = function () { nameIn.value = lobbyName(); saveName(); };
    card.querySelector('#oHost').onclick = function () { saveName(); lobby = null; hostOnline(this); };
    fetch(netBase() + '/').then(function (r) { return r.text(); }).then(function (t) { var v = t.match(/Version (\d+)/), el = card.querySelector('#oVer'); if (el) el.textContent = 'Version ' + VERSION + ' · Server ' + (v ? 'version ' + v[1] : 'version 1–5') ; }).catch(function () { var el = card.querySelector('#oVer'); if (el) el.textContent = 'Version ' + VERSION + ' · Server not reachable'; if (card.isConnected && !card.querySelector('.srvdown')) { var row = card.querySelector('.row'); if (row) { row.insertAdjacentHTML('afterend', serverDownBox()); wireServerDown(card, function () { onlineSheet('home'); }); window.UnwindI18n && window.UnwindI18n.flush && window.UnwindI18n.flush(); } }; });
    var rj = card.querySelector('#oRejoin');
    if (rj) {
      var lr = load('unwind.lastRoom', '');
      netFetch('/rooms/' + lr).then(function (info) { if (info.exists && info.started && rj.isConnected) rj.hidden = false; else save('unwind.lastRoom', ''); }).catch(function () {});
      rj.onclick = function () { rj.disabled = true; joinOnline(lr, function (e) { if (e) { rj.hidden = true; save('unwind.lastRoom', ''); onlineSheet('home', 0, e); } }); };
    }
    card.querySelector('#mSimRoom').onclick = function () { lobby = null; lobbySheet(); };
    card.querySelector('#oPublic').onclick = function () { saveName(); publicRooms = null; onlineSheet('public'); };
    card.querySelector('#mCoop').onclick = function () { openCoop(); };
    card.querySelector('#mCoopBig').onclick = function () { openCoop(0, true); };
    var box = card.querySelector('#oBox'), cells = [].slice.call(card.querySelectorAll('.otpc')), join = card.querySelector('#oJoin'), err = card.querySelector('#oErr');
    var clean = function () { return cells.map(function (c) { return c.value; }).join('').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); };
    var sync = function () { join.disabled = clean().length !== 6; err.textContent = ''; };
    // Each box takes one character; typing moves on, Backspace moves back, and a pasted code fills them all.
    cells.forEach(function (c, i) {
      c.oninput = function () {
        var v = c.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (v.length > 1) { for (var k = 0; k < v.length && i + k < 6; k++) cells[i + k].value = v.charAt(k); var nx = Math.min(5, i + v.length); cells[nx].focus(); }
        else { c.value = v; if (v && i < 5) cells[i + 1].focus(); }
        sync();
      };
      c.onkeydown = function (ev) {
        if (ev.key === 'Backspace' && !c.value && i > 0) { cells[i - 1].value = ''; cells[i - 1].focus(); ev.preventDefault(); sync(); }
        else if (ev.key === 'ArrowLeft' && i > 0) cells[i - 1].focus();
        else if (ev.key === 'ArrowRight' && i < 5) cells[i + 1].focus();
        else if (ev.key === 'Enter' && !join.disabled) join.onclick();
      };
      c.onfocus = function () { c.select(); };
    });
    card.querySelector('#oCode').onclick = function () { saveName(); box.hidden = false; cells.forEach(function (c) { c.value = ''; }); err.textContent = ''; join.disabled = true; setTimeout(function () { cells[0].focus(); }, 30); };
    card.querySelector('#oCancel').onclick = function () { box.hidden = true; };
    box.onclick = function (ev) { if (ev.target === box) box.hidden = true; };
    if (openCode) card.querySelector('#oCode').onclick();
    join.onclick = function () {
      var c = clean();
      if (c.length !== 6) { err.textContent = 'Room codes have 6 letters and numbers.'; return; }
      join.disabled = true; join.textContent = 'Looking…';
      joinOnline(c.slice(0, 3) + '-' + c.slice(3), function (e) { if (e && card.isConnected) { err.textContent = e; join.disabled = false; join.textContent = 'Join'; } });
    };
  }
  /* ---------- Online: the room server (Cloudflare Worker + Durable Objects) ---------- */
  var NET_DEFAULT = 'https://unwind-rooms.miguelima.workers.dev';
  // Shown in the main menu, to check that a phone has the newest page and not a cached one.
  // VERSION is the number players see. BUILD is ours: it goes along with bug reports.
  // VERSION goes up by 0.0.0.1 with every update of the dev page. For the other pages Miguel names it: VERSION=… node tools/build-public.js
  var VERSION = '0.9.1.48', BUILD = '2026.12.30-b110';
  var net = { ws: null, code: '', leaving: false, retries: 0, timer: null, ping: null };
  function netBase() { var b = ''; try { b = localStorage.getItem('unwind.server') || ''; } catch (e) {} return (b || NET_DEFAULT).replace(/\/+$/, ''); }
  function netPid() {
    var id = load('unwind.pid', '');
    if (!id) { id = 'p' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); save('unwind.pid', id); }
    return id;
  }
  function netName() { return load('unwind.onlineName', '') || lobbyName(); }
  function netFetch(path, opts) {
    return fetch(netBase() + path, opts).then(function (r) { return r.json(); });
  }
  function netSend(msg) { if (net.ws && net.ws.readyState === 1) net.ws.send(JSON.stringify(msg)); }
  // Playing the same room again needs everyone's vote. One press is enough: the vote is kept here and sent again every few
  // seconds until the new game starts (the server counts each player once), so a dropped connection cannot lose it.
  var vote = { mine: false, count: 0, total: 0, timer: 0 };
  function voteReset() { clearInterval(vote.timer); vote = { mine: false, count: 0, total: 0, timer: 0 }; }
  function voteSend() {
    if (!net.code || net.leaving) { clearInterval(vote.timer); return; }
    if (!net.ws || net.ws.readyState > 1) { net.retries = 0; netConnect(net.code); }
    else netSend({ t: 'again' });
  }
  // The button on the end screen: label before the press, wait after it. It is drawn from the vote, so it stays right
  // when the screen is opened again.
  function voteWire(btn, label, wait) {
    btn.dataset.vote = label; btn.dataset.wait = wait;
    btn.onclick = function () { if (vote.mine) return; vote.mine = true; voteSend(); clearInterval(vote.timer); vote.timer = setInterval(voteSend, 2500); voteDraw(); };
    voteDraw();
  }
  function voteDraw() {
    var b = $('sheetHost').querySelector('[data-vote]'), R = net.room; if (!b) return;
    // Somebody went home after the game: it cannot start without them.
    var gone = R && R.started && R.players.filter(function (p) { return !p.left; }).length < R.settings.players;
    b.disabled = vote.mine || !!gone;
    b.textContent = gone ? 'Someone left the room' : (vote.mine ? b.dataset.wait : b.dataset.vote) + (vote.count && vote.total ? ' (' + vote.count + '/' + vote.total + ')' : '');
  }
  // Closing or leaving the page: the server gives a short grace time instead of the usual 90 seconds.
  window.addEventListener('pagehide', function () { if (coop && coop.online && !ended) netSend({ t: 'away' }); });
  function netClose() {
    if (coop && coop.online) save('unwind.lastRoom', '');
    net.leaving = true; clearTimeout(net.timer); clearInterval(net.ping);
    if (net.ws) { try { net.ws.close(1000, 'bye'); } catch (e) {} }
    net.ws = null; net.code = '';
  }
  function netConnect(code) {
    if (net.code && net.code !== code && coop && coop.online) netSend({ t: 'leave' });
    clearTimeout(net.timer); clearInterval(net.ping);
    if (net.ws) { try { net.ws.onclose = null; net.ws.close(); } catch (e) {} }
    net.code = code; net.leaving = false;
    var url = netBase().replace(/^http/, 'ws') + '/rooms/' + code + '/ws?pid=' + encodeURIComponent(netPid()) + '&name=' + encodeURIComponent(netName());
    var ws;
    try { ws = new WebSocket(url); } catch (e) { onlineError('Could not reach the online server.'); return; }
    net.ws = ws;
    ws.onopen = function () { net.retries = 0; net.ping = setInterval(function () { netSend({ t: 'ping' }); }, 15000); if (lobby && lobby.online) { lobby.status = ''; if ($('lobbyCard')) lobbySheet(true); } };
    ws.onmessage = function (ev) {
      var m; try { m = JSON.parse(ev.data); } catch (e) { return; }
      // Every keep-alive answer carries the shared clock, so a phone that slept catches up.
      if (m.t === 'pong') { if (m.left !== undefined && m.left !== null && timeLeft !== null && coop && coop.online && coopGo) { timeLeft = m.left; drawTimer(); } return; }
      if (m.t === 'room') onServerRoom(m.room);
      else if (m.t === 'start') onServerStart(m);
      else if (GAME_EVENTS[m.t]) netGame(m);
      else if (m.t === 'kicked') { netClose(); lobby = null; onlineSheet('home', 0, 'The host removed you from the room.'); }
      else if (m.t === 'error') {
        if (m.code === 'full' || m.code === 'started' || m.code === 'left') { netClose(); lobby = null; onlineSheet('home', 0, m.message); }
        else if (lobby && lobby.online) { lobby.status = m.message; if ($('lobbyCard')) lobbySheet(true); }
      }
    };
    ws.onclose = function () {
      clearInterval(net.ping);
      if (net.leaving || ws !== net.ws) return;
      // Dropped connection: try again a few times. The server keeps your seat.
      if (net.retries++ < 6) {
        if (lobby && lobby.online && $('lobbyCard')) { lobby.status = 'Connection lost. Reconnecting…'; lobbySheet(true); }
        net.timer = setTimeout(function () { netConnect(code); }, 1200 * net.retries);
      } else if (lobby && lobby.online) { lobby = null; onlineSheet('home', 0, 'Lost the connection to the room.'); }
    };
  }
  function onlineError(msg) { lobby = null; onlineSheet('home', 0, msg); }
  // A loud, hard-to-miss notice for when the online server cannot be reached, with a way to try again.
  function serverDownBox() {
    return '<div class="srvdown" role="alert"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2 21h20Z"/><path d="M12 10v5M12 18v.5"/></svg><div><b>Can\'t reach the online server</b><span>Check your connection, then try again. If it keeps failing, the server may be down for a moment.</span></div><button class="oretry" type="button">Try again</button></div>';
  }
  function wireServerDown(card, retry) { card.querySelectorAll('.oretry').forEach(function (b) { b.onclick = retry; }); }
  // The server's room becomes the lobby screen: you first, then the others; seats say who plays which board.
  function onServerRoom(room) {
    net.room = room;
    if (!room.started) voteReset();
    voteDraw();
    var me = netPid(), fresh = !lobby || !lobby.online;
    if (fresh) lobby = { online: true, timers: [], pick: -1, status: '', askName: !load('unwind.onlineName', '') };
    var L = lobby, mine = null;
    // Guiding Light's newer rules live on both sides, so the room has to speak the same version.
    if (room.settings.mode === 'guide' && !g3Known(room.settings.gv)) { netSend({ t: 'leave' }); netClose(); onlineError((room.version || 0) < 39 ? 'Guiding Light online needs the newest room server. It is being updated: try again a little later.' : 'That room was opened with an older version of the game. Ask the host to reload the page.'); return; }
    if (room.settings.mode === 'guide' && g3Known(room.settings.gv) && room.settings.gv < g3Gv() && room.host === me && !room.started && net.raised !== room.code + g3Gv()) { net.raised = room.code + g3Gv(); netSend({ t: 'settings', settings: { gv: g3Gv() } }); }
    L.code = room.code; L.settings = room.settings; L.started = room.started;
    L.players = room.players.map(function (p) { var o = { pid: p.pid, name: p.name, ready: p.ready, seat: p.seat, online: p.online, host: p.pid === room.host, you: p.pid === me }; if (o.you) mine = o; return o; });
    if (mine) { L.players.splice(L.players.indexOf(mine), 1); L.players.unshift(mine); }
    L.seats = []; L.players.forEach(function (p) { if (p.seat >= 0) L.seats[p.seat] = p; });
    L.amHost = room.host === me; L.view = L.amHost ? 'host' : 'guest'; L.joined = !L.amHost;
    if (room.started) return;
    if (guide && guide.online) { closeGuide(); if ($('sheetHost').firstChild) closeSheet(); fresh = true; }
    if (fresh || !$('lobbyCard')) sheet('<div id="lobbyCard"></div>', 'tall lobby');
    lobbySheet(true);
  }
  function onServerStart(m) {
    onlineBack = null;
    // A reconnect during the same game: keep playing, only the missed events are applied.
    if (coop && coop.online && coop.online.seed === m.seed && current && current.coop) return;
    if (!(g3 && g3.seed === m.seed)) voteReset();   // the same seed is only a reconnect: a vote already given still stands
    net.ready = false; net.pending = [];
    if ($('sheetHost').firstChild && !(g3 && g3.seed === m.seed)) closeSheet();
    var S = m.settings, me = netPid(), names = [], you = 0;
    m.seats.forEach(function (p) { names[p.seat] = p.name; if (p.pid === me) you = p.seat; });
    if (S.mode === 'guide' && g3Known(S.gv)) {
      if (lobby) lobby.timers.forEach(clearTimeout);
      lobby = null; save('unwind.lastRoom', net.code);
      if (g3 && g3.seed === m.seed) return;
      onGuide3Start(m, you); net.ready = true;
      return;
    }
    if (S.mode === 'guide') {
      if (lobby) lobby.timers.forEach(clearTimeout);
      lobby = null; save('unwind.lastRoom', net.code);
      // A reconnect during the same game keeps the board; the log fills in what was missed.
      if (guide && guide.online && guide.seed === m.seed) return;
      onGuideStart(m, you); guide.seed = m.seed; net.ready = true;
      return;
    }
    var spec = Object.assign(coopSpec(S.size), { n: S.players, lives: (S.hard ? 1 : 3) * S.players, off: S.off || {}, names: names, combos: S.hard ? 2 : 0, atLeast: S.hard ? 5 : 0, effects: (S.effects || []).filter(function (e) { return SEASON_ORDER.indexOf(e) >= 0; }) });
    if (lobby) lobby.timers.forEach(clearTimeout);
    lobby = null;
    loadingHold = true; timeLeft = null;
    clearTimeout(net.goWait);
    // If the server never says go (an old server), stop waiting after a while.
    net.goWait = setTimeout(function () { if (loadingHold) { hideLoading(); coopGo = true; } }, 30000);
    coopGo = false;
    spec.after = function () {
      coop.you = you; coop.online = { code: net.code, seed: m.seed, applied: 0 }; save('unwind.lastRoom', net.code); coop.room.title = 'Online room ' + net.code;
      if (you > 0) coopSwitch(you);
      $('where').textContent = coopWhere(coop.idx);
      var others = names.filter(function (n, i) { return i !== you && n; });
      setCaption('Playing a game with ' + others.join(', '));
      refresh();
      net.ready = true;
      netSend({ t: 'loaded' });
      var queued = net.pending; net.pending = [];
      queued.forEach(netGame);
    };
    // Every phone builds the same boards from the server's seed.
    spec.names.keepOnline = true;
    openCoop(m.seed, false, spec);
  }
  /* ---------- Online game: every phone applies the server's events in the same order ---------- */
  var GAME_EVENTS = { tap: 1, bounce: 1, shot: 1, hit: 1, end: 1, paused: 1, log: 1, nope: 1, left: 1, offline: 1, back: 1, votes: 1, go: 1, clock: 1, gact: 1 };
  var coopGo = true;
  // Every phone is ready: the loader lifts on all of them together, and a timed room starts its shared clock.
  function onlineGo(m) {
    clearTimeout(net.goWait);
    coopGo = true;
    var fresh = loadingHold;
    if (loadingHold || !$('loading').hidden) hideLoading();
    if (m.limit) {
      coop.boards.forEach(function (B) { B.level.timeLimit = m.limit / 1000; });
      timeLeft = m.left; lastSecond = -1;
      $('timer').hidden = false; $('timebar').hidden = false;
      drawTimer();
    }
    if (fresh) { introStart = performance.now(); prepareIntro(current.level); }
    refresh();
  }
  var netApplying = false;
  function netGame(m) {
    if (m.t === 'votes') { vote.count = m.count; vote.total = m.total; voteDraw(); return; }
    if (g3) { onGuide3Event(m); return; }
    if (guide && guide.online) { onGuideEvent(m); return; }
    if (!net.ready || !coop || !coop.online) { (net.pending = net.pending || []).push(m); return; }
    if (m.t === 'log') {
      var evs = m.events || [];
      for (var i = coop.online.applied; i < evs.length; i++) applyEvent(evs[i], true);
      boardLayer = null; coopNav(); refresh();
      coop.boards.forEach(function (B, b) { coopMaybeStart(b); });
      return;
    }
    if (m.t === 'paused') { onlinePaused(m); return; }
    if (m.t === 'go') { onlineGo(m); return; }
    if (m.t === 'clock') { if (timeLeft !== null) { timeLeft = m.left; drawTimer(); } return; }
    if (m.t === 'offline') {
      if (m.b === coop.you) return;
      coop.away = coop.away || {};
      clearTimeout(coop.away[m.b]);
      coop.away[m.b] = setTimeout(function () { coop.away[m.b] = 'shown'; showToast(m.name + ' lost connection. Waiting for them to come back…'); }, 8000);
      return;
    }
    if (m.t === 'back') {
      if (m.b === coop.you || !coop.away) return;
      if (coop.away[m.b] === 'shown') showToast(m.name + ' is back.');
      else clearTimeout(coop.away[m.b]);
      delete coop.away[m.b];
      return;
    }
    if (m.t === 'nope') { onlineNope(m); return; }
    applyEvent(m, false);
  }
  function onlineNope(m) {
    if (m.b === coop.idx && m.id !== undefined) { nudges[m.id] = performance.now() + 360; pluck(220, 0, 0.07, 0.3); }
    var say = { sniper: 'Wait: a sniper is coming in.', paused: 'The game is paused.', notyours: 'You can only play your own board.', ended: 'This game is over.' }[m.why];
    if (m.why === 'sleepy') say = 'Its twin on board ' + (m.board + 1) + ' is not ready yet.';
    if (say) setCaption(say);
  }
  function onlinePaused(m) {
    var set = m.seats || [];
    if (!set.length) {
      if (coopPaused) { coopPaused = null; if ($('sheetHost').querySelector('.card.pausecard')) closeSheet(); setCaption('Everyone is back. Game on!'); }
      return;
    }
    if (!m.frozen && set.indexOf(coop.you) < 0) { if (coopPaused) { coopPaused = null; if ($('sheetHost').querySelector('.card.pausecard')) closeSheet(); } return; }
    coopPaused = { set: set, you: coop.you, frozen: !!m.frozen, timers: [], online: true };
    coopPauseSheet();
  }
  function quietTap(b, id) {
    var B = coop.boards[b], L = B.level, S = B.state, a = L.arrows[id];
    S.lives = coop.lives;
    var res = E.tap(L, S, id);
    if (res.ok && a.coopGroup !== undefined) {
      coop.room.groups[a.coopGroup].members.forEach(function (m) {
        if (m[0] === b) return;
        var O = coop.boards[m[0]];
        if (O.state.removed[m[1]]) return;
        O.state.lives = coop.lives;
        var tq = E.tap(O.level, O.state, m[1]);
        if (tq.ok && !tq.won && E.effectsOf(O.level).length) E.seasonStep(O.level, O.state);
        if (m[0] === coop.idx) { var oa = O.level.arrows[m[1]]; addRipple(px(oa.cells[oa.cells.length >> 1]), arrowColor(oa), 2.2); }
      });
    }
    // Season effects move on after every launch, on every phone and on the server alike.
    if (res.ok && !res.won && E.effectsOf(L).length) E.seasonStep(L, S);
    return res;
  }
  function applyEvent(ev, quiet) {
    if (ev.t !== 'nope' && ev.t !== 'paused') coop.online.applied++;
    var now = performance.now(), B;
    if (ev.t === 'tap') {
      if (!quiet && ev.b === coop.idx && !ended) { netApplying = true; try { onTap(ev.id); } finally { netApplying = false; } }
      else quietTap(ev.b, ev.id);
      coop.lives = ev.lives; coopSyncLivesTo(ev.lives);
      boardLayer = null;
    } else if (ev.t === 'bounce') {
      coop.lives = ev.lives; coopSyncLivesTo(ev.lives);
      if (!quiet && ev.b === coop.idx) {
        var ba = coop.boards[ev.b].level.arrows[ev.id];
        bounces[ev.id] = { start: now, reach: 0.18, pts: trackOf(ba, E.check(coop.boards[ev.b].level, state, ba)) };
        thud(); buzz(26); collisions++;
        setCaption('Its twin on board ' + (ev.blocked + 1) + ' is blocked.');
      } else if (!quiet) setCaption(coopName(ev.b) + '\'s twin-linked arrow bounced. A shared life is gone.');
    } else if (ev.t === 'shot') {
      B = coop.boards[ev.to];
      B.queue.push({ qid: ev.qid, from: ev.from, dir: ev.dir, entry: ev.entry, extra: 1, targetId: ev.targetId, pass: false, flying: null, waiting: false });
      if (!quiet) {
        pluck(659.3, 0, 0.12, 0.5); pluck(523.3, 0.14, 0.12, 0.6); buzz(18);
        if (ev.to === coop.idx) coopMaybeStart(ev.to);
        else { setCaption('Something is happening on board ' + (ev.to + 1) + '.'); $('caption').setAttribute('data-goto', ev.to); $('caption').classList.add('goto'); }
      }
    } else if (ev.t === 'hit') {
      B = coop.boards[ev.b];
      var L = B.level, S = B.state;
      B.queue = B.queue.filter(function (q) { return q.qid !== ev.qid; });
      (ev.ids || []).forEach(function (id) {
        S.removed[id] = true; delete S.frozen[id];
        if (!quiet && ev.b === coop.idx) { var m = L.arrows[id]; addRipple(px(m.cells[m.cells.length >> 1]), '#b3122e', 2.6); }
      });
      if (ev.kind === 'flower') { S.picked = Object.assign({}, S.picked); S.picked[ev.k] = true; }
      if (S.safe && E.isStuck(L, S)) E.ensurePlay(L, S);
      if (!quiet) setTimeout(coopRoomRescue, 300);
      if (!quiet && ev.b === coop.idx && ev.ids && ev.ids.length) sniperBlast();
      boardLayer = null;
      if (!quiet) coopMaybeStart(ev.b);
    } else if (ev.t === 'left') {
      // A player left: their board is cleared and no longer part of the game.
      B = coop.boards[ev.b];
      B.level.arrows.forEach(function (a) { B.state.removed[a.id] = true; });
      B.state.frozen = {}; B.queue = [];
      coop.left = coop.left || {}; coop.left[ev.b] = true;
      if (coop.away && coop.away[ev.b]) { clearTimeout(coop.away[ev.b]); delete coop.away[ev.b]; }
      if (!quiet) {
        showToast(coopName(ev.b) + ' left the game. Their board was cleared.');
        pluck(392, 0, 0.1, 0.5); pluck(311.1, 0.12, 0.1, 0.6);
        if (coop.idx === ev.b) coopSwitch(coop.you);
      }
      boardLayer = null;
    } else if (ev.t === 'end') {
      save('unwind.lastRoom', '');
      if (ev.result === 'time') { timeLeft = 0; drawTimer(); if (!ended) timeUpSound(); }
      if (!ended) finish(ev.result === 'win', ev.result === 'win' ? undefined : ev.result === 'time' ? 'time' : 'lives');
    }
    if (!quiet) { coopNav(); refresh(); }
  }
  function showToast(text) {
    var t = document.createElement('div');
    t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = text;
    document.body.appendChild(t);
    setTimeout(function () { t.classList.add('out'); }, 3600);
    setTimeout(function () { t.remove(); }, 4100);
  }
  // A sniper's hit: a sharp crack, a burst of noise and a low thump.
  function sniperBlast() {
    var c = audio();
    if (!c || !audioPrefs.sound || !sfxBus) return;
    var t = c.currentTime + 0.01, len = Math.floor(c.sampleRate * 0.5), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2);
    var n = c.createBufferSource(); n.buffer = buf;
    var bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.9; bp.frequency.setValueAtTime(2600, t); bp.frequency.exponentialRampToValueAtTime(320, t + 0.45);
    var ng = c.createGain(); ng.gain.setValueAtTime(0.33, t); ng.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
    n.connect(bp); bp.connect(ng); ng.connect(sfxBus); n.start(t); n.stop(t + 0.52);
    var o = c.createOscillator(), og = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.35);
    og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(0.42, t + 0.012); og.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
    o.connect(og); og.connect(sfxBus); o.start(t); o.stop(t + 0.45);
    var k = c.createOscillator(), kg = c.createGain();
    k.type = 'triangle'; k.frequency.setValueAtTime(1760, t); k.frequency.exponentialRampToValueAtTime(880, t + 0.08);
    kg.gain.setValueAtTime(0.15, t); kg.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    k.connect(kg); kg.connect(sfxBus); k.start(t); k.stop(t + 0.14);
    buzz(30);
  }
  function coopSyncLivesTo(n) { coop.lives = n; coop.boards.forEach(function (B) { if (B.state) B.state.lives = n; }); }
  function hostOnline(btn, extra) {
    if (btn) { btn.disabled = true; btn.querySelector('b').textContent = 'Creating room…'; }
    netFetch('/rooms', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ settings: Object.assign({ players: 2 }, extra || {}) }) })
      .then(function (r) { if (!r.code) throw new Error('no code'); netConnect(r.code); })
      .catch(function () { onlineError('Could not reach the online server. Check your connection and try again.'); });
  }
  function joinOnline(code, done) {
    netFetch('/rooms/' + code).then(function (info) {
      if (!info.exists) return done('There is no room with that code.');
      // A full or started room is still worth asking: you may already have a seat there. The server says no otherwise.
      netConnect(code); done('');
    }).catch(function () { done('Could not reach the online server.'); });
  }
  // Joining someone else's room (from the public list or a code) puts you in as a guest, next to the host.
  function lobbyCreate(join) {
    var mine = load('unwind.onlineName', '') || '';
    var me = { name: mine || lobbyName(), you: true, host: !join, ready: false };
    lobby = { code: join ? join.code || '' : lobbyCode(), view: join ? 'guest' : 'host', joined: !!join, timers: [], askName: !mine, pick: -1, seats: [], players: [me],
      settings: join ? { players: join.players, hard: join.hard, size: join.size, off: { sniper: !join.snipers, twinshared: !join.twins }, timed: join.timed, public: !!join.public } : { players: 2, hard: false, size: 1, off: {}, timed: false, public: false } };
    if (join) {
      lobby.players.push({ name: join.host, host: true, ready: true });
      for (var i = 2; i < join.count + 1 && i < join.players; i++) lobby.players.push({ name: lobbyName(), ready: Math.random() < 0.6 });
      lobby.players.forEach(function (p) { if (!p.you && !p.ready) lobbyLater(function () { if (lobby.players.indexOf(p) >= 0) { p.ready = true; lobbySheet(true); } }, 2000 + Math.random() * 3000); });
    }
    sheet('<div id="lobbyCard"></div>', 'tall lobby');
    lobbyFill();
  }
  function lobbySheet(inPlace, join) {
    if (!lobby) lobbyCreate(join);
    var L = lobby, S = L.settings, host = L.online ? L.amHost : L.view === 'host' && !L.joined, me = L.players[0], card = $('sheetHost').querySelector('.card');
    if (!card) return;
    if (!L.online) lobbySeats();
    var perLife = S.hard ? 1 : 3, lives = perLife * S.players, all = L.players.length === S.players && L.players.every(function (p) { return p.ready; });
    var waitingFor = S.players - L.players.length, notReady = L.players.filter(function (p) { return !p.ready; }).length;
    var seg = function (key, opts) { return '<div class="sizes lseg" role="group">' + opts.map(function (o) { return '<button data-set="' + key + '" data-v="' + o[0] + '" aria-pressed="' + (String(S[key]) === String(o[0])) + '"' + (host ? '' : ' disabled') + '>' + o[1] + '</button>'; }).join('') + '</div>'; };
    var gameSeg = function () { return '<div class="sizes lseg" role="group">' + [['coop', 'Co-op boards'], ['guide3', 'Guiding Light']].map(function (o) { return '<button data-set="mode" data-v="' + o[0] + '" aria-pressed="' + (gkind === o[0]) + '"' + (host ? '' : ' disabled') + '>' + o[1] + '</button>'; }).join('') + '</div>'; };
    var sw = function (key, label, small) { return '<div class="setting"><span>' + label + '<small>' + small + '</small></span><button class="switch" role="switch" data-sw="' + key + '" aria-checked="' + !!S[key] + '"' + (host ? '' : ' disabled') + '></button></div>'; };
    var gm = S.mode === 'guide', g3 = gm && g3Known(S.gv), crew = S.players > 2, gkind = S.mode !== 'guide' ? 'coop' : g3 ? 'guide3' : 'guide';
    var html = '<div class="row"><h2>' + (gm ? 'Guiding Light room' : 'Co-op room') + '</h2><button class="close" id="x" aria-label="Leave room">' + '&times;' + '</button></div>';
    if (L.status) html += '<p class="lstatus">' + L.status + '</p>';
    if (!L.joined && !L.online) html += '<div class="lview" role="group" aria-label="Preview as"><span>Preview as</span><div class="sizes lseg"><button data-view="host" aria-pressed="' + host + '">Host</button><button data-view="guest" aria-pressed="' + !host + '">Player</button></div></div>';
    html += S.public ? '<div class="lcode lpublic"><small>Public room</small><b>' + (L.online ? (L.players.filter(function (q) { return q.host; })[0] || me).name : L.joined ? L.players[1].name : me.name) + '\'s room</b><p>' + (host ? 'Anyone can find and join it in Public rooms. No code needed.' : 'You joined from Public rooms.') + '</p></div>'
      : '<div class="lcode"><small>Room code</small><b id="lCode">' + L.code + '</b><button id="lCopy">Copy</button><p>' + (host ? 'Share this code with your friends so they can join.' : 'You joined with this code.') + '</p></div>';
    html += '<div class="chapter">Your online name</div><div class="lname"><input id="lName" maxlength="16" value="' + me.name.replace(/"/g, '&quot;') + '" aria-label="Your online name"><button id="lNameRnd" aria-label="Random name" title="Random name">&#x21bb;</button></div><p class="note">' + (L.askName ? 'First online room: pick the name your friends will see. You can change it in Settings later.' : 'You can change it until the game starts.') + '</p>';
    html += '<div class="chapter">Players ' + L.players.length + ' / ' + S.players + '</div><ul class="lplayers">';
    for (var i = 0; i < S.players; i++) {
      var p = L.players[i];
      if (!p) { html += '<li class="empty"><span class="dot"></span><span class="nm">Waiting for a player…</span></li>'; continue; }
      var isHost = host || L.joined ? p.host : i === 1, you = host || L.joined ? p.you : i === 0;
      html += '<li><span class="dot" style="background:' + colors.twins[i % colors.twins.length] + '">' + p.name.charAt(0) + '</span><span class="nm"><b>' + p.name + '</b>' + (you ? ' <em>(you)</em>' : '') + '<small>' + (gm ? (lobby.seats.indexOf(p) === 0 ? 'Lighthouse keeper' : crew ? 'Boat captain ' + lobby.seats.indexOf(p) : 'Boat captain') : 'Board ' + (lobby.seats.indexOf(p) + 1)) + (isHost ? ' · <i class="crown" title="Host">♛ Host</i>' : '') + '</small></span><span class="st ' + (p.ready ? 'on' : '') + '">' + (p.ready ? 'Ready' : 'Not ready') + '</span>' + (host && !p.you ? '<button class="kick" data-kick="' + i + '" aria-label="Remove ' + p.name + '">&times;</button>' : '') + '</li>';
    }
    html += '</ul>';
    if (gm) {
      // Guiding Light: two roles instead of boards. Tap one, then the other, to swap who plays which.
      html += '<div class="chapter">Roles' + (host ? ' · tap both to swap' : '') + '</div><div class="lboards n2 lroles' + (crew ? ' crew' : '') + '">' + [['Lighthouse keeper', 'keeper']].concat(crew ? [1, 2, 3, 4].slice(0, S.players - 1).map(function (q) { return ['Boat captain ' + q, 'boat']; }) : [['Boat captain', 'boat']]).map(function (rl, i) { var p = L.seats[i]; return '<button data-seat="' + i + '" class="' + (L.pick === i ? 'pick' : '') + '"' + (host ? '' : ' disabled') + '><span class="lroleicon">' + guideIconSvg(rl[1]) + '</span><b>' + rl[0] + '</b><small>' + (p ? p.name : 'Free') + '</small></button>'; }).join('') + '</div>';
      html += '<div class="chapter">Room settings' + (host ? '' : ' · set by the host') + '</div>';
      if (host) html += '<div class="setting"><span>Game<small>Co-op boards or Guiding Light</small></span></div>' + gameSeg();
      html += '<div class="setting"><span>Room type<small>' + (S.public ? 'Listed in Public rooms for anyone to join' : 'Only people with the code can join') + '</small></span></div>' + seg('public', [[false, 'Private'], [true, 'Public']]);
      html += '<div class="setting"><span>Players<small>' + G3_PLAYERS_SAY[S.players] + '</small></span></div>' + seg('players', G3_PLAYERS);
      html += '<div class="setting"><span>Map size<small>A new map is made every game</small></span></div>' + seg('gsize', [[0, 'Small'], [1, 'Medium'], [2, 'Large']]);
      html += '<div class="setting"><span>Difficulty<small>' + (g3 ? G3_HARD_SAY[+!!S.ghard] : S.ghard ? 'Tall rocks, wind and sail, a faulty lamp and faster serpents' : 'Rocks, whirlpools, barrels and serpents') + '</small></span></div>' + seg('ghard', [[false, 'Normal'], [true, 'Hard']]);
      html += '<div class="lsum"><span>' + (crew ? 'Lives per boat' : 'Lives') + '<b class="notr">' + (g3 && S.ghard ? 2 : 3) + '</b></span><span>Players<b class="notr">' + S.players + '</b></span><span>Win<b>' + (crew ? 'At least one boat reaches the lighthouse' : 'The boat reaches the lighthouse') + '</b></span></div>';
    } else {
    html += '<div class="chapter">Boards</div><div class="lboards n' + S.players + '">' + Array.apply(null, Array(S.players)).map(function (_, i) { var p = L.seats[i]; return '<button data-seat="' + i + '" class="' + (L.pick === i ? 'pick' : '') + '"' + (host ? '' : ' disabled') + '><b>' + (i + 1) + '</b><span>' + (p ? p.name : '—') + '</span></button>'; }).join('') + '</div><p class="note">' + (S.players === 2 ? 'Side by side.' : 'Two rows of two.') + (host ? ' Tap two boards, or drag one onto another, to swap their players.' : ' The host chooses who plays each board.') + '</p>';
    html += '<div class="chapter">Room settings' + (host ? '' : ' · set by the host') + '</div>';
    if (host && L.online) html += '<div class="setting"><span>Game<small>Co-op boards or Guiding Light</small></span></div>' + gameSeg();
    // The same order as Open Waters: difficulty, timer, boards, arrow types, map size. Then who can join.
    html += '<div class="setting"><span>Difficulty<small>' + (S.hard ? '1 life for each player and combo arrows that mix up to 3 effects' : '3 lives for each player and extra time') + '</small></span></div>' + seg('hard', [[false, 'Normal'], [true, 'Hard']]);
    html += '<div class="setting"><span>Timer<small>' + (S.timed ? 'One shared clock for every board' : 'No clock: take your time') + '</small></span></div>' + seg('timed', [[false, 'No timer'], [true, 'Timed']]);
    html += '<div class="setting"><span>Boards<small>One board for each player: 2 or 4</small></span></div>' + seg('players', [[2, '2 boards'], [4, '4 boards']]);
    html += '<button class="typesbtn" id="lTypes"><span>Arrow types<small>' + typesLabel(S.off, true) + '</small><small>' + seasonsLabel(S.effects || []) + '</small></span><b>›</b></button>';
    html += '<div class="setting"><span>Map size<small>The same for every board. Bigger maps can be zoomed and moved around.</small></span></div><div class="sizes maps" role="group" aria-label="Map size">' + [1, 2, 3, 5].map(function (x) { return '<button data-set="size" data-v="' + x + '" aria-pressed="' + (+S.size === x) + '"' + (host ? '' : ' disabled') + '>' + x + 'x</button>'; }).join('') + '</div>';
    html += '<div class="setting"><span>Room type<small>' + (S.public ? 'Listed in Public rooms for anyone to join' : 'Only people with the code can join') + '</small></span></div>' + seg('public', [[false, 'Private'], [true, 'Public']]);
    html += '<div class="lsum"><span>Shared lives<b>' + lives + '</b></span><span>Shared timer<b>' + (S.timed ? 'Yes' : 'No') + '</b></span><span>Win<b>All boards cleared</b></span></div>';
    }
    html += '<button class="lready' + (me.ready ? ' on' : '') + '" id="lReady">' + (me.ready ? 'Ready ✓ (tap to cancel)' : 'I\'m ready') + '</button>';
    if (host) html += '<button class="primary" id="lStart"' + (all ? '' : ' disabled') + '>' + (all ? 'Start game' : waitingFor > 0 ? 'Waiting for ' + waitingFor + (waitingFor === 1 ? ' player to join' : ' players to join') : 'Waiting for ' + notReady + (notReady === 1 ? ' player to be ready' : ' players to be ready')) + '</button>';
    else html += '<p class="lwait">' + (all ? 'Everyone is ready. Waiting for the host to start…' : 'The game starts when everyone is ready and the host starts it.') + '</p>';
    if (L.joined && !L.online && all && !L.starting) { L.starting = true; lobbyLater(lobbyStart, 2200); }
    if (!all) L.starting = false;
    html += '<button class="lleave" id="lLeave">Leave room</button>' + (L.online ? '' : '<p class="note" style="text-align:center">Preview only: the other players are simulated.</p>');
    var top = card.scrollTop;
    card.innerHTML = '<div id="lobbyCard"></div>' + html; card.scrollTop = top;
    $('sheetHost').querySelector('#x').onclick = lobbyLeave; card.querySelector('#lLeave').onclick = lobbyLeave;
    card.querySelectorAll('[data-view]').forEach(function (b) { b.onclick = function () { L.view = b.getAttribute('data-view'); lobbySheet(true); }; });
    if (card.querySelector('#lCopy')) card.querySelector('#lCopy').onclick = function () {
      var btn = this;
      try { navigator.clipboard.writeText(L.code).then(function () { btn.textContent = 'Copied'; }, function () { btn.textContent = 'Select it'; }); } catch (e) { btn.textContent = 'Select it'; }
    };
    var nameIn = card.querySelector('#lName');
    nameIn.oninput = function () { var v = nameIn.value.replace(/\s+/g, ' ').trimStart(); me.name = v || me.name; if (v.trim()) save('unwind.onlineName', v.trim()); };
    nameIn.onchange = function () { if (!nameIn.value.trim()) nameIn.value = me.name; L.askName = false; if (L.online) netSend({ t: 'name', name: me.name }); lobbySheet(true); };
    card.querySelector('#lNameRnd').onclick = function () { me.name = lobbyName(); save('unwind.onlineName', me.name); L.askName = false; if (L.online) netSend({ t: 'name', name: me.name }); lobbySheet(true); };
    card.querySelectorAll('[data-set]').forEach(function (b) { b.onclick = function () {
      var k = b.getAttribute('data-set'), v = b.getAttribute('data-v');
      if (L.online) { var ch = {}; ch[k] = k === 'players' || k === 'size' || k === 'gsize' ? +v : k === 'mode' ? v : v === 'true'; if (k === 'mode') ch = v === 'coop' ? { mode: 'coop', gv: 1, players: 2 } : g3Room(2); else if (k === 'players' && g3) ch = g3Room(+v); netSend({ t: 'settings', settings: ch }); return; }
      S[k] = k === 'players' || k === 'size' ? +v : v === 'true';
      if (k === 'public') { me.ready = me.ready; lobbySheet(true); return; }
      if (k === 'players') { while (L.players.length > S.players) L.players.pop(); lobbyFill(); }
      // Changing a setting asks everyone to confirm again.
      L.players.forEach(function (p) { if (!p.you && p.ready) { p.ready = false; lobbyLater(function () { if (L.players.indexOf(p) >= 0) { p.ready = true; lobbySheet(true); } }, 1200 + Math.random() * 2000); } });
      me.ready = false;
      lobbySheet(true);
    }; });
    if (card.querySelector('#lTypes')) card.querySelector('#lTypes').onclick = function () { arrowTypesBox(S.off, true, function (off, seas) { if (L.online) { netSend({ t: 'settings', settings: { off: off, effects: seas || [] } }); return; } S.off = off; S.effects = seas || []; me.ready = false; lobbySheet(true); }, !host, S.effects || []); };
    card.querySelectorAll('[data-sw]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-sw'); S[k] = !S[k]; me.ready = false; lobbySheet(true); }; });
    // Dragging a board onto another swaps their players too.
    if (host) card.querySelectorAll('[data-seat]').forEach(function (b) {
      b.onpointerdown = function (ev) {
        var from = +b.getAttribute('data-seat'), r0 = b.getBoundingClientRect(), sx = ev.clientX, sy = ev.clientY, ghost = null;
        var move = function (e) {
          if (!ghost && Math.hypot(e.clientX - sx, e.clientY - sy) < 8) return;
          if (!ghost) { ghost = b.cloneNode(true); ghost.className = 'seatghost'; ghost.style.width = r0.width + 'px'; ghost.style.height = r0.height + 'px'; document.body.appendChild(ghost); b.classList.add('dragging'); L.dragging = true; }
          ghost.style.left = (e.clientX - r0.width / 2) + 'px'; ghost.style.top = (e.clientY - r0.height / 2) + 'px';
          card.querySelectorAll('[data-seat]').forEach(function (o) { var q = o.getBoundingClientRect(); o.classList.toggle('over', o !== b && e.clientX > q.left && e.clientX < q.right && e.clientY > q.top && e.clientY < q.bottom); });
        };
        var up = function (e) {
          window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
          if (!ghost) return;
          ghost.remove(); b.classList.remove('dragging');
          var over = card.querySelector('[data-seat].over');
          setTimeout(function () { L.dragging = false; }, 0);
          if (over && L.online) { netSend({ t: 'swap', a: from, b: +over.getAttribute('data-seat') }); pluck(587.3, 0, 0.06, 0.3); }
          else if (over) { var to = +over.getAttribute('data-seat'), t = L.seats[from]; L.seats[from] = L.seats[to]; L.seats[to] = t; L.seats = L.seats.filter(function (x) { return x; }); pluck(587.3, 0, 0.06, 0.3); }
          L.pick = -1; lobbySheet(true);
        };
        window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
      };
    });
    card.querySelectorAll('[data-seat]').forEach(function (b) { b.onclick = function () {
      if (L.dragging) return;
      var i = +b.getAttribute('data-seat');
      if (L.pick < 0) { L.pick = i; lobbySheet(true); return; }
      if (L.pick !== i && L.online) { netSend({ t: 'swap', a: L.pick, b: i }); pluck(587.3, 0, 0.06, 0.3); }
      else if (L.pick !== i) { var t = L.seats[L.pick]; L.seats[L.pick] = L.seats[i]; L.seats[i] = t; L.seats = L.seats.filter(function (x) { return x; }); pluck(587.3, 0, 0.06, 0.3); }
      L.pick = -1; lobbySheet(true);
    }; });
    card.querySelectorAll('[data-kick]').forEach(function (b) { b.onclick = function () { if (L.online) { netSend({ t: 'kick', pid: L.players[+b.getAttribute('data-kick')].pid }); return; } L.players.splice(+b.getAttribute('data-kick'), 1); lobbySheet(true); lobbyJoin(2500); }; });
    card.querySelector('#lReady').onclick = function () { if (L.online) { netSend({ t: 'ready', ready: !me.ready }); pluck(!me.ready ? 784 : 392, 0, 0.06, 0.3); return; } me.ready = !me.ready; pluck(me.ready ? 784 : 392, 0, 0.06, 0.3); lobbySheet(true); };
    var st = card.querySelector('#lStart');
    if (st) st.onclick = function () { if (!all) return; if (L.online) netSend({ t: 'start' }); else lobbyStart(); };
  }
  function lobbyStart() {
    var L = lobby;
    if (!L || !$('lobbyCard')) return;
    var S = L.settings, me = L.players[0], lives = (S.hard ? 1 : 3) * S.players;
    var names = L.seats.map(function (p) { return p.name; }), you = L.seats.indexOf(me);
    var spec = Object.assign(coopSpec(S.size), localNew(S.players), { n: S.players, lives: lives, off: S.off, names: names, combos: S.hard ? 2 : 0, atLeast: S.hard ? 5 : 0 });
    lobby.timers.forEach(clearTimeout); lobby = null;
    spec.after = function () { coop.you = you; if (you > 0) coopSwitch(you); };
    openCoop(0, false, spec);
  }
  function todayKey() { var d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
  function openDaily() {
    var k = todayKey();
    rememberGame({ k: 'daily' });
    var lvl = E.generate({ w: 7, h: 9, minLen: 2, maxLen: 6, depth: 7, twins: 1, compass: 1, trap: [0.05, 0.45] }, k, 40);
    E.prepare(lvl); lvl.hints = 0;
    // The daily puzzle has the rotating backgrounds and songs, like Open Waters.
    if (!rotating()) resetCycle();
    begin({ id: 'daily-' + k, mode: 'daily', level: lvl, title: "Today's puzzle", chapter: backgroundPalette(), sunY: 34, background: true });
  }
  function begin(c) {
    if (started) resumeLater = false;
    if (coop && coop.online && !c.coop) { netSend({ t: 'leave' }); netClose(); }
    if (!c.coop) coop = null;
    current = c; cam = null; boardLayer = null;
    duck(false); stopJingle();
    tuneBase = c.mode === 'levels' ? c.index : 3;
    closeSheet();
    // Open water rolls fresh, unpredictable events for every game, including restarts.
    if (c.mode === 'endless') c.level.seed = Math.floor(Math.random() * 1e9);
    E.resetBoard(c.level);
    state = E.newState(c.level);
    state.safe = true;
    // Open Waters: once a board can no longer be cleared, the golden arrow comes at once instead of after every other move.
    state.rescueEarly = c.mode === 'endless';
    if (c.setup) c.setup(state);
    bee = null; beesLeaving = []; ambience = []; windAt = 0; embers = []; cards = [];
    c.level.arrows.forEach(function (a) { delete a.burn; delete a.burnUntil; delete a.rot; });
    hintsLeft = c.level.hints === undefined ? 1 : c.level.hints; hintArrow = -1; stuckShown = false; ended = false; collisions = 0;
    hintsUsed = 0; rewinds = 0; activeMs = 0; lastFrame = 0; tune = []; nudges = {}; unoFlip = {}; praises = []; capMode = '';
    wakes = []; flights = []; bounces = {}; ripples = []; blockerGlow = {}; angles = {};
    numberPairs(c.level);
    // On linked boards the letters carry on from board to board, so no two pairs in the room share a letter.
    var pairNo = c.level.pairBase || 0;
    c.level.arrows.forEach(function (a) {
      delete a.vis; angles[a.id] = E.dirOf(a, state) * 90;
      if (a.kind === 'twin' && a.twin > a.id) { a.pair = pairNo; c.level.arrows[a.twin].pair = pairNo; pairNo++; }
    });
    introStart = performance.now();
    prepareIntro(c.level);
    timeLeft = c.level.timeLimit ? c.level.timeLimit * 1000 : null; lastSecond = -1;
    $('timer').hidden = timeLeft === null; $('timebar').hidden = timeLeft === null;
    $('timer').classList.remove('low');
    applyChapter(c.chapter, c.mode === 'levels' ? c.sunY : sunFor(c.chapter));
    applySeason(c.scene || (c.background ? (SEASONS[shownBackground()] ? shownBackground() : null) : c.level.season));
    $('where').textContent = c.mode === 'endless' || c.mode === 'daily' || c.coop || c.scene || c.level.season ? c.title : c.title + ' · ' + c.chapter.name;
    if (c.level.flowers && c.level.flowers.length) sendBee(0, performance.now() + 900);
    var rec = progress.records && progress.records[bestKey(c)];
    if (rec) $('where').textContent += ' · Best ' + recordText(rec);
    setCaption(baseCaption());
    if (c.index === 0 && c.mode === 'levels' && c.set === 'calm') { hintArrow = E.legalMoves(c.level, state)[0]; hintStart = performance.now() + 700; }
    if (timeLeft !== null) drawTimer();
    maybeTutorials();
    refresh(); layout();
    track('level_start', { mode: c.mode, set: c.set });
  }
  var HARD_FIRST = 'Hard boards: two lives, no hints, and combo arrows that mix up to 3 effects.';
  function baseCaption() {
    if (current.level.caption) return current.level.caption;
    if (current.level.big) { var left = state.removed.filter(function (x) { return !x; }).length; return left + (left === 1 ? ' arrow left' : ' arrows left'); }
    if (current.mode === 'endless') return current.level.lives === null && !current.level.timeLimit && !E.effectsOf(current.level).length ? 'No lives to lose out here.' : '';
    if (current.set === 'hard' && current.index === 0) return HARD_FIRST;
    if (current.set === 'timed' && current.index === 0) return 'Clear the board before the time runs out.';
    return '';
  }
  // Big boards bloom outwards from the centre, so the whole map grows in together.
  var introEnd = 0;
  function prepareIntro(l) {
    var mx = (l.w - 1) / 2, my = (l.h - 1) / 2, far = Math.hypot(mx, my) || 1, spread = l.big ? 1400 : 0;
    var delay = function (c) { return Math.hypot(c[0] - mx, c[1] - my) / far * spread; };
    l.arrows.forEach(function (a, i) {
      a.introDelay = l.big ? delay(a.cells[a.cells.length >> 1]) : Math.min(i, 26) * 45;
    });
    (l.mirrors || []).forEach(function (m, i) { m.introDelay = l.big ? delay([m.x, m.y]) : 200; });
    introEnd = introStart + (l.big ? spread + INTRO_BIG : 26 * 45 + INTRO_SMALL);
  }
  var INTRO_BIG = 800, INTRO_SMALL = 520;
  function introOf(item, now) {
    if (reduced) return 1;
    // An arrow that just came out of an envelope grows in on its own.
    if (item.appearAt) { var ap = Math.min(1, Math.max(0, (now - item.appearAt) / 520)); if (ap >= 1) delete item.appearAt; return ap; }
    var d = current.level.big ? INTRO_BIG : INTRO_SMALL;
    return Math.min(1, Math.max(0, (now - introStart - item.introDelay) / d));
  }
  // Draws something scaled about its own centre, so badges and icons grow with their arrows.
  function scaled(c, k, draw) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(c.x, c.y); ctx.scale(k, k); ctx.translate(-c.x, -c.y);
    draw();
    ctx.restore();
  }
  function setCaption(text, style) {
    var cap = $('caption'), lvl = current && current.level, watch = !style && !!text && !!lvl && (text === lvl.caption || text === HARD_FIRST) && levelDemos().length > 0;
    cap.removeAttribute('data-goto'); cap.classList.remove('goto');
    cap.textContent = text; cap.classList.toggle('on', !!text); cap.classList.toggle('watchable', watch);
    placeBoardMap();
    if (watch) captionTipSoon(); else hideCaptionTip();
    cap.classList.toggle('icewarn', style === 'ice'); cap.classList.toggle('goldwarn', style === 'gold');
    if (style) for (var i = 0; i < 10; i++) {
      var f = document.createElement('i');
      f.className = 'capfx'; f.textContent = style === 'ice' ? '❄' : '✦'; f.setAttribute('aria-hidden', 'true');
      f.style.left = (4 + i * 10) + '%'; f.style.animationDelay = (-i * 0.53) + 's'; f.style.fontSize = (11 + (i * 7) % 8) + 'px';
      cap.appendChild(f);
    }
  }
  function drawTimer() {
    var secs = Math.ceil(timeLeft / 1000);
    $('timer').textContent = Math.floor(secs / 60) + ':' + ('0' + (secs % 60)).slice(-2);
    $('timer').classList.toggle('low', secs <= 10);
    $('timebar').style.transform = 'scaleX(' + (timeLeft / (current.level.timeLimit * 1000)) + ')';
    if (secs !== lastSecond) {
      if (secs <= 10 && secs > 0 && lastSecond !== -1) tickSound(secs <= 5);
      lastSecond = secs;
    }
  }
  // With either aid on, the big sun or moon of a dark scene steps back, so light arrows do not cross a pale disc.
  function clearView() { document.body.classList.toggle('dimsun', isDark(colors) && !!(playPrefs.colours || playPrefs.rim || (playPrefs.dimMoon && current && current.goal === 'moon'))); }
  function applyChapter(ch, sunY) {
    var r = document.documentElement.style;
    r.setProperty('--ink', ch.ink); r.setProperty('--twin', ch.twin); r.setProperty('--compass', ch.compass);
    r.setProperty('--card', ch.card); r.setProperty('--sun', ch.sun); r.setProperty('--sky-a', ch.a); r.setProperty('--sky-b', ch.b);
    r.setProperty('--sun-y', sunY + '%');
    r.setProperty('color-scheme', 'light');
    r.setProperty('--gold-ink', isDark(ch) ? '#ffd23f' : '#a86a00');
    // Level marks: the pale moon only reads on dark cards, so light themes get a deeper blue and a deeper gold.
    var darkCard = isDark(ch);
    r.setProperty('--mark-moon', darkCard ? '#9fd8ff' : '#2f86d6'); r.setProperty('--mark-star', darkCard ? '#ffc21f' : '#f0a000');
    // Crossfade two gradient layers, since gradients themselves cannot transition.
    var show = $('sky2').style.opacity === '1' ? $('sky') : $('sky2'), hide = show.id === 'sky' ? $('sky2') : $('sky');
    show.style.background = 'linear-gradient(180deg,' + ch.a + ',' + ch.b + ')';
    show.style.opacity = '1'; hide.style.opacity = show.id === 'sky' ? '0' : '1';
    if (show.id === 'sky') $('sky2').style.opacity = '0';
    colors = ch; clearView();
  }

  var shownLives = null, capMode = '';
  function goldAlive() {
    if (!state || !state.freed) return false;
    return Object.keys(state.freed).some(function (id) { return !state.removed[id]; });
  }
  function refresh() {
    var max = current.level.lives, lives = state.lives, hearts = $('hearts');
    if (lives !== null && max > 5) {
      // Large shared pools show one heart and a count, so the header stays tidy.
      hearts.innerHTML = heartSvg(lives ? '' : 'gone') + '<b class="lifecount">' + lives + '</b>';
      $('livesLabel').textContent = lives === 1 ? '1 life left' : lives + ' lives left';
      $('lives').setAttribute('aria-label', lives + ' of ' + max + ' lives left');
    } else if (lives !== null) {
      var html = '';
      for (var i = 0; i < max; i++) {
        var cls = i >= lives ? (shownLives !== null && i === lives && shownLives > lives ? 'gone lost' : 'gone') : '';
        html += heartSvg(cls);
      }
      hearts.innerHTML = html;
      $('livesLabel').textContent = lives === 1 ? '1 life left' : lives + ' lives left';
      $('lives').setAttribute('aria-label', lives + ' of ' + max + ' lives left');
    } else {
      hearts.innerHTML = ''; $('livesLabel').textContent = current.level.timeLimit ? 'No lives' : 'Free play';
      $('lives').setAttribute('aria-label', 'Free play, no lives to lose');
    }
    shownLives = lives;
    drawBadge();
    $('bNextTheme').hidden = !cycleOn();
    $('bRewind').disabled = current.coop ? ended : current.mode === 'poem' ? !poemUndo.length || ended : !state.history.length || ended;
    var wantPause = !!current.coop;
    if ($('bRewind').getAttribute('data-pause') !== String(wantPause)) {
      $('bRewind').setAttribute('data-pause', wantPause);
      $('bRewind').innerHTML = wantPause ? '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>Pause' : '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5"/></svg>Rewind';
    }
    $('bHint').disabled = (hintsLeft <= 0 && !specialHints() && !(current.mode === 'poem' && current.line > 0)) || ended;
    var onlineGame = !!(current.coop && coop && coop.online);
    $('bHint').hidden = $('bRestart').hidden = $('bRewind').hidden = onlineGame;
    // Boards that give no hints at all (Hard, multi-board play) leave the button out; challenges always have them.
    if (current.mode === 'challenge' || specialHints()) hintsLeft = UNLIMITED_HINTS;
    if ((current.level.hints === 0 && current.mode !== 'challenge' && !specialHints()) || (current.coop && !roomChallenge() && !specialHints()) || hintsOff()) $('bHint').hidden = true;
    // Solo multi-board play has no one else to pause with.
    if (current.coop && coop && !coop.online && (coop.room.boarding !== undefined || coop.room.endless)) $('bRewind').hidden = true;
    if (noRewind()) $('bRewind').hidden = true;
    $('hintLabel').textContent = hintsLeft >= 1e6 ? 'Hint' : 'Hint ' + hintsLeft;
    var stuck = !special() && E.isStuck(current.level, state);
    $('bRewind').classList.toggle('call', stuck);
    $('bRestart').classList.toggle('call', stuck && noRewind());
    if (stuck && !stuckShown) {
      stuckShown = true;
      setCaption(current.coop ? (coop && coop.room.tutorial ? current.level.caption : 'Nothing can move here yet. Check the other boards.') : current.level.arrows.some(function (x) { return !state.removed[x.id] && E.isRedCarded(state, x); }) ? (noRewind() ? 'Red cards are blocking the board. Restart and play them in time.' : 'Red cards are blocking the board. Rewind and play them in time.') : noRewind() ? 'Nothing can move. Restart to try again.' : 'Nothing can move. Rewind one step.');
      track('stuck', { launches: state.launches });
    }
    // No launch right now, but cracking ice leads to one: say so, since it looks like a dead end.
    var iceOnly = !special() && !stuck && !ended && !E.isWon(state) && E.legalMoves(current.level, state).length === 0 && Object.keys(state.frozen || {}).length > 0 && E.iceHits(current.level, state).length > 0;
    var want = iceOnly ? 'ice' : goldAlive() && !ended ? 'gold' : '';
    if (want !== capMode) {
      if (want === 'ice') setCaption('Hit a frozen arrow with another arrow to open the way. It costs nothing.', 'ice');
      else if (want === 'gold') setCaption('A golden arrow! It can fly through anything.', 'gold');
      else if (!stuck) setCaption(baseCaption());
      capMode = want;
    }
    if (!want) {
      if (!stuck && stuckShown) { stuckShown = false; setCaption(baseCaption()); }
      if (!stuck && current.level.big) setCaption(baseCaption());
    }
    $('mute').innerHTML = GEAR;
  }

  /* ---------- Board geometry ---------- */
  var canvas = $('board'), ctx = canvas.getContext('2d'), vw = 0, vh = 0, cs = 40, ox = 0, oy = 0;
  var cam = null, fitCs = 40, viewTop = 0, viewBottom = 0, MIN_TAP = 38, MAX_ZOOM = 64;
  function l0season() { return current && (E.effectsOf(current.level).length || current.mode === 'endless' || current.coop); }
  function layout() {
    // Big boards draw at a lower resolution, which keeps them smooth on phones.
    var bigBoard = current && current.level.big, area = current ? current.level.w * current.level.h : 0;
    var dpr = Math.min(window.devicePixelRatio || 1, area > 700 ? 1.5 : bigBoard ? 2 : 3);
    vw = scrW(); vh = scrH();
    boardDpr = dpr;
    // Setting a canvas size wipes it, so it is only touched when the size really changes.
    var cw = Math.round(vw * dpr), ch = Math.round(vh * dpr);
    if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!current) return;
    viewTop = document.querySelector('header.ui').getBoundingClientRect().bottom + 10;
    // The background button is always there; where the board has no row of effect chips, it gets a row of its own.
    $('bgButton').hidden = !!current.scene;
    var chips = E.effectsOf(current.level).length, up = vh < 620 && !chips;
    document.body.classList.toggle('bgup', up && !current.scene);
    if (up) { $('seasonBadge').style.top = viewTop + 'px'; $('bgButton').style.top = (viewTop - 10 - 42) + 'px'; if (current.coop && vw < 760) viewTop += 34; }   // short screens: up in the header, beside the settings
    else if (l0season()) { $('seasonBadge').style.top = viewTop + 'px'; $('bgButton').style.top = viewTop + 'px'; viewTop += chips > 3 && vw < 340 ? 76 : 44; }
    else { $('bgButton').style.top = viewTop + 'px'; viewTop += 44; }
    viewBottom = document.querySelector('nav.ui').getBoundingClientRect().top - (vh < 620 ? 46 : current.coop ? 72 : 58);
    var l = current.level, sideW = vw - 32 - (current.coop ? 92 : 0), padY = current.coop ? (vh < 620 ? 64 : 84) : 0;
    fitCs = Math.min(sideW / l.w, (viewBottom - viewTop - padY) / l.h, 68);
    // Boards too big to tap at full view open zoomed in, and can be moved around.
    if (!cam && l.big && fitCs < MIN_TAP) {
      // Start on the whole map, then glide in to a size that is easy to tap.
      cam = { cs: reduced ? MIN_TAP : fitCs, cx: l.w / 2, cy: l.h / 2, anim: null, zoom: reduced ? null : { from: fitCs, to: MIN_TAP } };
    }
    document.body.classList.toggle('bigmap', !!cam);
    $('zoomctl').hidden = !cam;
    canvas.style.touchAction = cam ? 'none' : 'manipulation';
    if (cam) applyCam();
    else {
      cs = fitCs;
      if (current.coop) cs = fitCs * coopZoomK;
      ox = (vw - cs * l.w) / 2; oy = viewTop + (viewBottom - viewTop - cs * l.h) / 2;
    }
    coopNav(); placeBoardMap();
  }
  function applyCam() {
    var l = current.level;
    cam.cs = Math.max(fitCs, Math.min(MAX_ZOOM, cam.cs));
    cs = cam.cs;
    var viewH = viewBottom - viewTop, halfW = vw / 2 / cs, halfH = viewH / 2 / cs;
    // While the mini-map is showing, extra room lets the bottom rows slide clear of it.
    var slack = cam.cs > fitCs * 1.04 ? (miniRect().h + 12) / cs : 0;
    var minX = Math.min(l.w / 2, halfW - 1), maxX = Math.max(l.w / 2, l.w - halfW + 1), minY = Math.min(l.h / 2, halfH - 1), maxY = Math.max(l.h / 2, l.h - halfH + 1) + slack;
    cam.limits = { minX: minX, maxX: maxX, minY: minY, maxY: maxY };
    // While dragging, the map can be pulled a little past its edge, with growing resistance. It glides back on release.
    if (cam.free || cam.settling) {
      var soft = function (v, lo, hi, room) {
        if (!cam.free) return v;
        if (v > hi) return hi + room * (1 - 1 / (1 + (v - hi) / room));
        if (v < lo) return lo - room * (1 - 1 / (1 + (lo - v) / room));
        return v;
      };
      cam.cx = soft(cam.cx, minX, maxX, halfW * 0.7); cam.cy = soft(cam.cy, minY, maxY, halfH * 0.5);
    } else {
      cam.cx = Math.max(minX, Math.min(maxX, cam.cx));
      cam.cy = Math.max(minY, Math.min(maxY, cam.cy));
    }
    ox = vw / 2 - cam.cx * cs; oy = viewTop + viewH / 2 - cam.cy * cs;
  }
  // Arrows that animate are always drawn live. The rest can sit in the cached board.
  var boardLayer = null, layerBuilding = false, boardDpr = 2, unoFlip = {};
  // A held twin's partner swells and shrinks like a hint does, but keeps its own colour.
  var coopFocusStart = 0;
  function focusAmt(now) {
    var t = now - coopFocusStart;
    if (t < HINT_IN) { var x = Math.max(0, t / HINT_IN); return x * x * (3 - 2 * x); }
    return 0.75 + 0.25 * Math.cos((t - HINT_IN) / 1000 * 2 * Math.PI);
  }
  function staticArrow(a, now) {
    if (current && current.goal === 'moon') return false;
    if (state.removed[a.id] || a.kind === 'compass' || a.isKey || a.phase || a.ghostPhase !== undefined || a.uno !== undefined || a.red || (state.freed && state.freed[a.id]) || a.rot || state.frozen[a.id] !== undefined || (a.wait && state.launches < a.wait) || introOf(a, now) < 1) return false;
    if (a.key !== undefined && !state.removed[a.key]) return false;
    // Padlocks open and hostage counts change from other boards, so these are always drawn live.
    if (a.sealFrom || a.hostage) return false;
    if (bounces[a.id] || (nudges[a.id] && now < nudges[a.id]) || (blockerGlow[a.id] && now < blockerGlow[a.id]) || (a.burnUntil && now < a.burnUntil)) return false;
    if (hintArrow === a.id || (hintArrow >= 0 && a.kind === 'twin' && a.twin === hintArrow)) return false;
    if (coop && coopFocus === a.id) return false;
    return true;
  }
  function zoomAt(x, y, factor) {
    if (!cam) return;
    var gx = (x - ox) / cs, gy = (y - oy) / cs;
    cam.anim = null; cam.zoom = null; cam.lastZoom = performance.now(); cam.cs *= factor; applyCam();
    cam.cx += gx - (x - ox) / cs; cam.cy += gy - (y - oy) / cs; applyCam();
  }
  // Glides the view to an arrow if it is out of sight.
  function focusArrow(id) {
    if (!cam) return;
    cam.zoom = null;
    var h = E.tipOf(current.level.arrows[id], state), p = px(h), m = cs;
    if (p.x < m || p.x > vw - m || p.y < viewTop + m || p.y > viewBottom - m) cam.anim = { cx: h[0] + 0.5, cy: h[1] + 0.5 };
  }
  function px(c) { return { x: ox + (c[0] + 0.5) * cs, y: oy + (c[1] + 0.5) * cs }; }
  function screenCells() { return Math.ceil(Math.max(vw, vh) / cs) + 4 + (current && current.level.big ? current.level.w + current.level.h : 0); }

  // Builds a path through the arrow's cells, around any mirrors, then on past the screen edge.
  // How far a bouncing arrow has moved along its path. Most bounce out and back in 440 ms; a portal arrow that is
  // blocked on the next board goes right out (out), stays away (hold), and comes all the way back.
  function bounceShift(b, now) {
    var D = b.dur || 440, bt = (now - b.start) / D;
    if (bt >= 1) return null;
    if (bt < 0) return 0;
    if (!b.hold) return Math.sin(bt * Math.PI) * b.reach;
    var o = b.out / D, h = b.hold / D;
    if (bt < o) { var u = bt / o; return b.reach * u * u; }
    if (bt < o + h) return b.reach;
    var v = (bt - o - h) / (1 - o - h); return b.reach * (1 - v * v * (3 - 2 * v));
  }
  function trackOf(a, c) {
    var pts = a.kind === 'compass' ? [a.cells[0].slice()] : a.cells.map(function (x) { return x.slice(); });
    if (c.fromTail) pts.reverse();
    (c.path || []).forEach(function (m) { pts.push(m.slice()); });
    var last = pts[pts.length - 1], far = screenCells() + a.cells.length;
    pts.push([last[0] + E.DX[c.endDir] * far, last[1] + E.DY[c.endDir] * far]);
    return pts;
  }
  function lengthOf(a) { return a.kind === 'compass' ? 0.62 : a.cells.length - 1; }

  // Draws the part of a polyline between two distances (in cells) and returns the end tangent.
  function strokeWindow(pts, from, to) {
    var dist = 0, started = false, end = null, tan = [0, -1];
    ctx.beginPath();
    for (var i = 0; i < pts.length - 1; i++) {
      var ax = pts[i][0], ay = pts[i][1], bx = pts[i + 1][0], by = pts[i + 1][1];
      var seg = Math.abs(bx - ax) + Math.abs(by - ay);
      if (!seg) continue;
      var s0 = Math.max(from, dist), s1 = Math.min(to, dist + seg);
      if (s1 >= s0 && s1 >= dist && s0 <= dist + seg) {
        var ux = (bx - ax) / seg, uy = (by - ay) / seg;
        var p0 = px([ax + ux * (s0 - dist) - 0.5 + 0.5, ay + uy * (s0 - dist)]), p1 = px([ax + ux * (s1 - dist), ay + uy * (s1 - dist)]);
        if (!started) { ctx.moveTo(p0.x, p0.y); started = true; } else ctx.lineTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        end = p1; tan = [ux, uy];
      }
      dist += seg;
    }
    ctx.stroke();
    return { end: end, tan: tan };
  }
  function chevron(p, tan, size) {
    if (!p) return;
    var a = Math.atan2(tan[1], tan[0]), s = size;
    ctx.beginPath();
    ctx.moveTo(p.x - Math.cos(a - 0.72) * s, p.y - Math.sin(a - 0.72) * s);
    ctx.lineTo(p.x + Math.cos(a) * s * 0.22, p.y + Math.sin(a) * s * 0.22);
    ctx.lineTo(p.x - Math.cos(a + 0.72) * s, p.y - Math.sin(a + 0.72) * s);
    ctx.stroke();
  }
  function ready(a) { return E.isReady(state, a); }
  // An arrow with several effects shows the most important one: frozen, then phase, twins, reverse.
  // Is this twin or twin-linked arrow still part of a set? Once every partner is gone it is a normal arrow.
  function stillLinked(a) {
    if (a.kind === 'twin') return !(state && state.removed[a.twin]);
    if (a.coopGroup === undefined) return false;
    var grp = coop && coop.room && coop.room.groups && coop.room.groups[a.coopGroup];
    if (!grp || !coop.boards) return true;
    return grp.members.some(function (m) { var B = coop.boards[m[0]]; return B && B.level.arrows[m[1]] !== a && !(B.state && B.state.removed[m[1]]); });
  }
  var sealBoards = null;
  // A padlock is drawn while it is locked, and until its opening has played.
  var LOCK_OPEN = 700;
  function lockShows(a, now) { return sealedNowA(a) || (a.unlockAt !== undefined && now < a.unlockAt + LOCK_OPEN); }
  function sealedNowA(a) {
    if (!a.sealFrom) return false;
    var bs = sealBoards || (coop && coop.boards); if (!bs) return false;
    var B = bs[a.sealFrom[0]]; return !!(B && B.state && !B.state.removed[a.sealFrom[1]]);
  }
  // litMode: Moonlight's Shine draws each lit arrow in its own night colour.
  var litMode = false, paintAlpha = 1;
  function arrowColor(a) {
    var dark = litMode || isDark(colors);
    if (a.sniper && !(state && state.frozen && state.frozen[a.id] !== undefined)) return dark ? '#ff6b6b' : '#b3122e';
    if (a.coopGroup !== undefined && stillLinked(a)) return colors.twins[colors.twins.length - 1 - a.coopGroup % colors.twins.length];
    if (state && state.frozen && state.frozen[a.id] !== undefined) return dark ? '#8fd3ff' : '#2f8fd0';
    if (a.portal) return dark ? '#5fe0d0' : '#0f8a8a';
    if (a.hostage) return dark ? '#e0a070' : '#8a4b1c';
    if (a.trigger) return dark ? '#ffe14a' : '#b08d00';
    if (a.phase) return dark ? '#d7b4ff' : '#7a3fd0';
    if (a.kind === 'twin' && stillLinked(a)) { var tw = litMode ? CHAPTERS[3].twins : colors.twins; return tw[(a.pair || 0) % tw.length]; }
    if (litMode) return a.kind === 'compass' ? '#c9b5ff' : MOON_INKS[a.id % MOON_INKS.length];
    if (a.uno !== undefined) return dark ? '#ffc069' : '#c85a00';
    return a.kind === 'compass' ? colors.compass : visColor(a);
  }
  /* Play your way, Colourful arrows: arrows without a colour of their own get different ones, so arrows close together do
     not run into each other for the eye (visual crowding). The colours keep away from every colour an arrow type uses. */
  // On dark scenes every colour is light, on light scenes every colour is dark (scratch palette.py works them out from
  // what is really behind the board), so the arrows stand out for blurry eyes as well: astigmatism, for one.
  var VIS = { Dawn: ['#046756', '#3616f2', '#9e3809', '#043308', '#910aa9'], Morning: ['#7c4389', '#520df6', '#1e0198', '#14711d', '#6a1003'], Noon: ['#295b00', '#043def', '#62059e', '#4b0007', '#824863'], Dusk: ['#f1c6fb', '#fec92f', '#a0e3be', '#f6fe2a', '#0bf982'], Night: ['#77ec17', '#c1febf', '#f6fe2a', '#fdc39b', '#febffb'], Winter: ['#6e3238', '#2f0bd9', '#183703', '#71089b', '#3e0e2e'], Spring: ['#6713a4', '#2f0bd9', '#001478', '#3d083d', '#643459'], Summer: ['#6713a4', '#264e0a', '#2f0bd9', '#4b0007', '#1a0888'], Autumn: ['#320653', '#2f0bd9', '#06450c', '#7d1750', '#054083'], Matchday: ['#001478', '#2f0bd9', '#673353', '#3c0048', '#6713a4'], Fowl: ['#400637', '#2f0bd9', '#140271', '#7d1750', '#354280'], 'Counter-Snipe': ['#92defa', '#77ec17', '#f6fe2a', '#fbda8b', '#3efac3'], Golden: ['#fea91e', '#fd9bfa', '#f6fe2a', '#9dcd9b', '#4dfd91'], Coast: ['#77ec17', '#c1febf', '#f6fe2a', '#fdc39b', '#febffb'] };
  // Everything without a colour of its own: plain arrows, and also ghosts, red cards, numbers, stars and moons, locks and
  // letters, which only carry a symbol. (arrowColor answers for snipers, twins, portals and the rest before it asks here.)
  function visPlain(a) { return a.kind !== 'compass'; }
  function visIndex(level) {
    if (level._vis) return level._vis;
    var at = {}, idx = level._vis = {}, used = [0, 0, 0, 0, 0, 0];
    level.arrows.forEach(function (a) { a.cells.forEach(function (c) { at[c[1] * level.w + c[0]] = a.id; }); });
    level.arrows.forEach(function (a) {
      // Neighbours never share a colour if it can be helped; arrows two squares away only if there is none left.
      var cost = used.map(function (u) { return u * 0.35; });
      a.cells.forEach(function (c) { for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) { var x = c[0] + dx, y = c[1] + dy; if (x < 0 || y < 0 || x >= level.w || y >= level.h) continue; var o = at[y * level.w + x]; if (o === undefined || o === a.id || idx[o] === undefined) continue; cost[idx[o]] += Math.max(Math.abs(dx), Math.abs(dy)) === 1 ? 40 : 6; } });
      var best = 0; for (var i = 1; i < cost.length; i++) if (cost[i] < cost[best]) best = i;
      idx[a.id] = best; used[best]++;
    });
    return idx;
  }
  function visColor(a) {
    if (!playPrefs.colours || !visPlain(a)) return colors.ink;
    var L = drawnLevel || (current && current.level), v = VIS[String(colors.name).split(' ')[0]];
    if (!v || !L || L.arrows[a.id] !== a) return colors.ink;
    var i = visIndex(L)[a.id]; return i ? v[i - 1] : colors.ink;
  }
  var drawnLevel = null;
  /* Play your way, Outlined arrows: a second colour around every arrow, near-white round light arrows on dark scenes and
     near-black round dark arrows on light ones. It is on the arrow's own side on purpose: astigmatism smears the edge,
     and an edge in the opposite tone smears into the arrow and washes it out (tools/tests/rimlab.py has the numbers).
     This way the arrow is also wider, and what smears still stands out from the background. */
  function rimColor() { var ch = litMode ? CHAPTERS[4] : colors; return isDark(ch) ? mixColor('#ffffff', ch.card, 0.06) : mixColor(ch.ink, '#000000', 0.6); }
  function rimPad() { return Math.max(1.6, cs * 0.068); }
  // Drawn before the arrow itself, along the same stretch of its path.
  function arrowRim(pts, from, to, head, alpha, width) {
    if (!playPrefs.rim) return;
    ctx.save(); ctx.shadowBlur = 0;
    setStroke(rimColor(), (width || Math.max(3, cs * 0.17)) + 2 * rimPad(), alpha);
    var rr = strokeWindow(pts, from, to); ctx.setLineDash([]); chevron(rr.end, rr.tan, head || cs * 0.24);
    ctx.restore();
  }
  // A compass only gets it round the outside: inside, the disc is too small and would fill up.
  function compassRim(c, r, alpha) {
    if (!playPrefs.rim) return;
    var ring = Math.max(1.5, cs * 0.05), pad = rimPad();
    ctx.save(); ctx.shadowBlur = 0; setStroke(rimColor(), pad, alpha);
    ctx.beginPath(); ctx.arc(c.x, c.y, r + (ring + pad) / 2, 0, 7); ctx.stroke(); ctx.restore();
  }
  /* The effects an arrow shows, in the same order drawTraits draws their symbols, each with its own colour (effects
     without one of their own use the arrow's plain colour). Returns null unless at least two colours differ. */
  function sectionColors(a) {
    var dark = litMode || isDark(colors), left = state.launches, out = [];
    var plain = litMode ? (a.kind === 'compass' ? '#c9b5ff' : MOON_INKS[a.id % MOON_INKS.length]) : a.kind === 'compass' ? colors.compass : visColor(a);
    var linked = (a.kind === 'twin' || a.coopGroup !== undefined) && stillLinked(a);
    var tw = litMode ? CHAPTERS[3].twins : colors.twins;
    if (a.kind === 'twin' && linked) out.push(tw[(a.pair || 0) % tw.length]);
    if (a.coopGroup !== undefined && linked) out.push(colors.twins[colors.twins.length - 1 - a.coopGroup % colors.twins.length]);
    if (a.sniper) out.push(dark ? '#ff6b6b' : '#b3122e');
    if (a.portal) out.push(dark ? '#5fe0d0' : '#0f8a8a');
    if (a.trigger) out.push(dark ? '#ffe14a' : '#b08d00');
    if (a.courier) out.push(plain);
    if (a.sealFrom && lockShows(a, performance.now())) out.push(plain);
    if (a.mail) out.push(plain);
    if (a.hostage && !state.removed[a.id]) out.push(dark ? '#e0a070' : '#8a4b1c');
    if (a.wait && left < a.wait) out.push(plain);
    if (a.ghostPhase !== undefined) out.push(plain);
    if (a.uno !== undefined) out.push(dark ? '#ffc069' : '#c85a00');
    if (a.phase) out.push(dark ? '#d7b4ff' : '#7a3fd0');
    if (a.keeper || (a.red && left < a.red)) out.push(plain);
    if (a.red && !a.keeper && left >= a.red && !(state.redLift && state.redLift[a.id])) out.push(plain);
    if (out.length < 2 || out.every(function (c) { return c === out[0]; })) return null;
    return out;
  }
  // Strokes the body in coloured sections. Each section is centred where its symbol sits; neighbours blend over a
  // short stretch with a diagonal gradient, so the seam runs across the body at an angle.
  function strokeSections(pts, shift, len, drawn, palette, width, alpha) {
    var n = palette.length, body = len, mid = [], res = null;
    // Section centres match where drawTraits puts each symbol.
    for (var i = 0; i < n; i++) mid.push(len * (i + 1) / (n + 1));
    var cuts = [0]; for (var k = 0; k < n - 1; k++) cuts.push((mid[k] + mid[k + 1]) / 2); cuts.push(len);
    var fade = Math.min(0.32, body / (n + 1) / 2);
    for (var j = 0; j < n; j++) {
      var a0 = j ? cuts[j] + fade : 0, a1 = j < n - 1 ? cuts[j + 1] - fade : len;
      a1 = Math.min(a1, drawn);
      if (a1 > a0) { setStroke(palette[j], width, alpha); res = strokeWindow(pts, shift + a0, shift + a1); }
      if (j < n - 1 && cuts[j + 1] - fade < drawn) {
        var d = cuts[j + 1], p1 = pointAlong(pts, shift + d - 0.05), p2 = pointAlong(pts, shift + d + 0.05), p = pointAlong(pts, shift + d);
        var tx = p2.x - p1.x, ty = p2.y - p1.y, tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
        var gx = (tx - ty) / Math.SQRT2, gy = (tx + ty) / Math.SQRT2, R = fade * cs * Math.SQRT2;
        var g = ctx.createLinearGradient(p.x - gx * R, p.y - gy * R, p.x + gx * R, p.y + gy * R);
        g.addColorStop(0, palette[j]); g.addColorStop(1, palette[j + 1]);
        setStroke(palette[j], width, alpha); ctx.strokeStyle = g;
        var e1 = Math.min(d + fade, drawn);
        if (e1 > d - fade) res = strokeWindow(pts, shift + d - fade, shift + e1);
      }
    }
    return res || strokeWindow(pts, shift, shift + Math.max(0.01, drawn));
  }
  function setStroke(color, width, alpha) {
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.globalAlpha = (alpha === undefined ? 1 : alpha) * paintAlpha;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  }

  /* ---------- Frame loop ---------- */
  var lastDrawn = 0;
  // While a golden arrow is on the board: a soft, steady shimmer of sound, little chimes and a ring of light.
  var GOLDEN = { body: '#f5b800', rim: '#4a2f00', glow: '#ffcc33' };
  var goldHum = null, nextChime = 0, nextBeacon = 0, GOLD_NOTES = [1046.5, 1174.7, 1318.5, 1568, 1760, 2093];
  function setGoldHum(on) {
    if (on && !goldHum && audioPrefs.sound) {
      var c = audio(); if (!c) return;
      var g = c.createGain(), lfo = c.createOscillator(), depth = c.createGain(), oscs = [523.25, 526.4, 784.9].map(function (hz) { var o = c.createOscillator(); o.type = 'sine'; o.frequency.value = hz; o.connect(g); o.start(); return o; });
      g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(0.022, c.currentTime + 0.5);
      lfo.frequency.value = 3.2; depth.gain.value = 0.008; lfo.connect(depth); depth.connect(g.gain); lfo.start();
      g.connect(sfxBus);
      goldHum = { g: g, parts: oscs.concat([lfo]) };
    } else if (goldHum && (!on || !audioPrefs.sound)) {
      var h = goldHum, cc = audio(); goldHum = null;
      h.g.gain.cancelScheduledValues(cc.currentTime); h.g.gain.setTargetAtTime(0, cc.currentTime, 0.12);
      h.parts.forEach(function (o) { o.stop(cc.currentTime + 0.6); });
      setTimeout(function () { h.g.disconnect(); }, 800);
    }
  }
  function goldTick(now) {
    var live = goldAlive() && !ended && !$('sheetHost').firstChild;
    setGoldHum(live);
    if (!live) return;
    if (now > nextChime) { pluck(GOLD_NOTES[Math.floor(Math.random() * GOLD_NOTES.length)], 0, 0.045, 1.1); nextChime = now + 520 + Math.random() * 420; }
    if (now > nextBeacon) {
      nextBeacon = now + 1300;
      Object.keys(state.freed).forEach(function (id) { if (state.removed[id]) return; var m = current.level.arrows[id], rp = px(m.cells[m.cells.length >> 1]); addRipple(rp, GOLDEN.rim, 4.2); addRipple(rp, GOLDEN.body, 4); });
    }
  }
  var flowersInLayer = false;
  var turnStep = 0.11, lastTurn = 0, frameK = 1;
  // The share of the way to go in this frame, so easing takes as long at 30 or 120 frames a second as at 60.
  function stepOf(k) { return 1 - Math.pow(1 - k, frameK); }
  function settledCs(c, size) { return !!c && size < 26; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function frame(now) {
    requestAnimationFrame(frame);
    if (!current) return;
    if (trips.length) tickTrips(now);
    var dt = lastFrame ? Math.min(100, now - lastFrame) : 0; lastFrame = now;
    frameK = Math.max(0.06, Math.min(6, dt / 16.7));
    // Compass arrows turn by time, not by frame, so they are just as quick on a fast screen as on a slow one.
    turnStep = 1 - Math.pow(0.89, Math.max(1, now - lastTurn) / 16.7); if (now - lastTurn > 200) turnStep = 0.11; lastTurn = now;
    var paused = ended || document.hidden || !!$('sheetHost').firstChild;
    // Online, the clock is shared: it only stops when the whole room is paused, never for one player's menu.
    var online = current.coop && coop && coop.online;
    var clockStopped = online ? ended || !coopGo || (coopPaused && coopPaused.frozen) : paused;
    if (!paused) activeMs += dt;
    if (!clockStopped) {
      // On big boards the clock starts once the map has finished growing and settling.
      if (timeLeft !== null && !(cam && !online && (now < introEnd || cam.zoom))) {
        timeLeft -= dt;
        if (timeLeft <= 0) { timeLeft = 0; drawTimer(); if (!online) { timeUpSound(); finish(false, 'time'); } } else drawTimer();
      }
    }
    if (cam && cam.zoom && now > introEnd + 200) {
      var zt = Math.min(1, (now - introEnd - 200) / 1100);
      cam.cs = cam.zoom.from + (cam.zoom.to - cam.zoom.from) * ease(zt);
      if (zt >= 1) cam.zoom = null;
      applyCam();
    }
    if (cam && cam.anim) {
      cam.cx += (cam.anim.cx - cam.cx) * stepOf(0.14); cam.cy += (cam.anim.cy - cam.cy) * stepOf(0.14);
      if (Math.abs(cam.anim.cx - cam.cx) + Math.abs(cam.anim.cy - cam.cy) < 0.03) { cam.anim = null; cam.settling = false; }
      applyCam();
    }
    goldTick(now);
    // Behind an open menu the board is covered and blurred, so it can draw less often.
    // Behind a menu the board only ticks over, and behind a tutorial it rests, so all the power goes to what is on top.
    var over = $('sheetHost').firstChild;
    if (over && now - lastDrawn < (over.classList.contains('tut') ? 1000 : 250)) return;
    lastDrawn = now;
    if (current.coop) coopZoomTick();
    if (oldBoard && (flights.length || trips.length || Object.keys(bounces).length)) dropOldBoard();
    ctx.clearRect(0, 0, vw, vh);
    var l = current.level, w = Math.max(3, cs * 0.17);
    if (activeScene) {
      drawAmbience(now, String(activeScene).replace(/-alt$/, ''));
      // A soft panel keeps the arrows easy to read over the scenery.
      ctx.globalAlpha = (activeScene === 'pitch' || EVENT_SCENES[activeScene] ? 0.62 : 0.5) * (reduced ? 1 : Math.min(1, (now - introStart) / 500)); ctx.fillStyle = colors.card;
      ctx.beginPath(); ctx.roundRect(ox - cs * 0.2, oy - cs * 0.2, cs * (l.w + 0.4), cs * (l.h + 0.4), cs * 0.4); ctx.fill();
      ctx.globalAlpha = 1;
    }
    // Big boards only draw what is near the screen.
    var offscreen = function (a) {
      if (!cam || layerBuilding || bounces[a.id] || nudges[a.id]) return false;
      return a.cells.every(function (c) { var p = px(c); return p.x < -cs * 2 || p.x > vw + cs * 2 || p.y < -cs * 2 || p.y > vh + cs * 2; });
    };

    // Arrows at rest, or bouncing. A hinted arrow fades to a new colour and size, holds for 3 seconds, then fades back.
    var hintAmt = 0;
    if (hintArrow >= 0) {
      var ht = now - hintStart;
      if (ht >= HINT_IN + HINT_HOLD + HINT_OUT) hintArrow = -1;
      else if (ht > 0) {
        var smooth = function (x) { return x * x * (3 - 2 * x); };
        if (ht < HINT_IN) hintAmt = smooth(ht / HINT_IN);
        // During the 3 seconds the hint swings between 100% and 50%, three full swings, and ends on 100%.
        else if (ht < HINT_IN + HINT_HOLD) hintAmt = 0.75 + 0.25 * Math.cos((ht - HINT_IN) / 1000 * 2 * Math.PI);
        else hintAmt = smooth(1 - (ht - HINT_IN - HINT_HOLD) / HINT_OUT);
      }
      lastHintAmt = hintAmt;
    }
    var hinted = {};
    if (hintArrow >= 0) { hinted[hintArrow] = 1; if (l.arrows[hintArrow].kind === 'twin') hinted[l.arrows[hintArrow].twin] = 1; }
    var paintArrow = function (a, i) {
      if (state.removed[a.id] || offscreen(a)) return;
      var intro = introOf(a, now);
      if (intro <= 0) return;
      var f = ease(intro), shift = 0, b = bounces[a.id], amt = hinted[a.id] ? hintAmt : coop && coopFocus === a.id ? focusAmt(now) : 0, isReady = ready(a);
      if (b) {
        var bsh = bounceShift(b, now);
        if (bsh === null) delete bounces[a.id]; else shift = bsh;
      }
      var nudge = nudges[a.id] && now < nudges[a.id] ? Math.sin((nudges[a.id] - now) / 40) * cs * 0.05 : 0;
      var glow = blockerGlow[a.id] && now < blockerGlow[a.id] ? 1 + 0.35 * Math.sin((blockerGlow[a.id] - now) / 420 * Math.PI) : 1;
      // clear: one of the sight aids in Play your way is on, so states keep to light on dark and dark on light too.
      var clear = playPrefs.colours || playPrefs.rim, isFrozen = state.frozen[a.id] !== undefined, burning = a.burnUntil && now < a.burnUntil;
      var burnT = burning && a.burn ? (now - a.burn.start) / a.burn.dur : 0;
      // The body turns red while it burns, then fades back.
      // Glowing hot at first, then briefly charred, then back to normal.
      var baseColor = burning ? (burnT < 0.1 ? mixColor(arrowColor(a), '#e8321a', burnT / 0.1) : burnT < 0.72 ? '#e8321a' : mixColor('#e8321a', arrowColor(a), (burnT - 0.72) / 0.28)) : isFrozen ? (clear ? (isDark(colors) ? '#8fd3ff' : '#0a5a9e') : '#3f9fd8') : arrowColor(a);
      var color = amt && hinted[a.id] ? mixColor(baseColor, colors.hint, amt) : baseColor;
      var width = w * glow * (1 + amt * 0.75);
      var head = cs * (0.24 + amt * 0.1);
      var ghostForm = E.isGhost(state, a), carded = E.isRedCarded(state, a);
      var golden = !!(state.freed && state.freed[a.id]);
      // The golden arrow looks the same on every background and through every hint: bright gold with a dark rim.
      if (golden) { color = GOLDEN.body; alpha = 1; }
      if (carded && !amt) color = clear ? (isDark(colors) || litMode ? '#ff9096' : '#96121f') : mixColor(arrowColor(a), '#c8202f', 0.55);
      var faint = clear ? 0.5 : 0.3, resting = clear ? 0.82 : 0.62;
      var alpha = (ghostForm ? faint + amt * (1 - faint) : isReady || isFrozen ? 1 : resting + amt * (1 - resting)) * f;
      ctx.save(); ctx.translate(nudge, 0);
      if (a.rot) {
        var rt = (now - a.rot.start) / 800;
        if (rt >= 1) delete a.rot;
        else { var piv = px(a.cells[0]); ctx.translate(piv.x, piv.y); ctx.rotate(-a.rot.turn * (1 - ease(Math.max(0, rt)))); ctx.translate(-piv.x, -piv.y); }
      }
      if (a.kind === 'compass') {
        // The needle always follows the real direction, turning the short way, so it can never show a stale heading.
        var want = E.dirOf(a, state) * 90, was = angles[a.id] === undefined ? want : angles[a.id], turn = (((want - was) % 360) + 360) % 360;
        if (turn === 270) turn = -90;
        angles[a.id] = was + turn;
        var c = px(a.cells[0]), r = cs * 0.37, target = angles[a.id];
        var show = a.vis === undefined ? (a.vis = target) : (a.vis += (target - a.vis) * turnStep);
        var rad = show * Math.PI / 180, ux = Math.sin(rad), uy = -Math.cos(rad), off = shift * cs;
        compassRim(c, r, f * alpha);
        setStroke(color, Math.max(1.5, cs * (0.05 + amt * 0.03)), (0.6 + amt * 0.4) * f * alpha);
        ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, 7); ctx.stroke();
        var hx = c.x + ux * (r * 0.62 + off), hy = c.y + uy * (r * 0.62 + off);
        setStroke(color, width, f * alpha);
        ctx.beginPath(); ctx.moveTo(c.x - ux * r * 0.5 + ux * off, c.y - uy * r * 0.5 + uy * off); ctx.lineTo(hx, hy); ctx.stroke();
        chevron({ x: hx, y: hy }, [ux, uy], cs * (0.2 + amt * 0.06));
        // A compass in a combo shows its other effects around its ring.
        drawTraits(a, null, 0, 1, color, E.isGhost(state, a), Math.max(0, (intro - 0.45) / 0.55), now);
        ctx.restore();
        return;
      }
      var len = lengthOf(a), fromTail = E.tipAtTail(state, a), restCells = fromTail ? a.cells.slice().reverse() : a.cells;
      var tipCell = restCells[restCells.length - 1], tipDir = E.dirOf(a, state);
      var pts = b && b.pts ? b.pts : restCells.concat([[tipCell[0] + E.DX[tipDir] * 2, tipCell[1] + E.DY[tipDir] * 2]]);
      if (golden) {
        // A pulsing halo behind the arrow.
        var pulse = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(now / 220);
        setStroke(GOLDEN.glow, width * (2.6 + pulse * 1.8), 0.22 + pulse * 0.2); strokeWindow(pts, shift, shift + len);
        setStroke(GOLDEN.rim, width + Math.max(3, cs * 0.09), 1); var rimEnd = strokeWindow(pts, shift, shift + len * f);
        chevron(rimEnd.end, rimEnd.tan, head * (0.4 + 0.6 * f));
      }
      // An arrow with several effects is coloured in sections, one per effect where its symbol sits, fading into the
      // next on a diagonal. Plain states (burning, frozen, golden, red-carded, hinted) keep one colour.
      var palette = !burning && !isFrozen && !golden && !carded && !amt ? sectionColors(a) : null;
      if (!isReady && !isFrozen) ctx.setLineDash([cs * 0.18, cs * 0.3]);
      if (!golden) arrowRim(pts, shift, shift + len * f, head * (0.4 + 0.6 * f), ghostForm ? alpha * 0.7 : alpha, width);
      var res = palette ? strokeSections(pts, shift, len, len * f, palette, width, alpha) : (setStroke(color, width, alpha), strokeWindow(pts, shift, shift + len * f));
      ctx.setLineDash([]);
      var symbolColor = color;
      if (palette) color = palette[palette.length - 1];
      setStroke(color, width, alpha);
      if (a.uno !== undefined && !shift) {
        // The tip jumps to the other end with a quick pop, and a faint mark shows where it goes next.
        var flipT = unoFlip[a.id] ? Math.min(1, (now - unoFlip[a.id]) / 240) : 1, flipF = ease(flipT);
        var far = restCells[0], farP = px(far), far2 = restCells[1], farPrev = px(far2);
        var gone = Math.hypot(farP.x - farPrev.x, farP.y - farPrev.y) || 1, farTan = [(farP.x - farPrev.x) / gone, (farP.y - farPrev.y) / gone];
        setStroke(color, Math.max(1.5, cs * 0.05), alpha * (0.5 + 0.5 * (1 - flipF)));
        chevron(farP, farTan, head * (0.7 + 0.3 * (1 - flipF)));
        setStroke(color, width, alpha);
        chevron(res.end, res.tan, head * (0.4 + 0.6 * f) * (0.4 + 0.6 * flipF + 0.35 * Math.sin(flipT * Math.PI)));
      } else chevron(res.end, res.tan, head * (0.4 + 0.6 * f));
      var centre = pointAlong(pts, shift + Math.max(0, len - 0.24) / 2);
      // Badges and icons pop in once their arrow is mostly drawn.
      var pop = Math.max(0, (intro - 0.45) / 0.55); pop = ease(pop);
      traitBoost = 1 + amt * 0.4;
      drawTraits(a, pts, shift, len, symbolColor, ghostForm, pop, now);
      traitBoost = 1;
      if (golden) goldSparkles(a, pts, shift, len, now);
      var tailPoint = px(a.cells[0]);
      if (a.isKey) scaled(tailPoint, pop, function () { drawStar(tailPoint, cs * 0.34, now); if (a.pairNo) pairTag(tailPoint, cs * 0.34, a.pairNo); });
      if (a.key !== undefined && !state.removed[a.key]) scaled(tailPoint, pop, function () { drawMoon(tailPoint, cs * 0.34, now); if (a.pairNo) pairTag(tailPoint, cs * 0.34, a.pairNo); });
      if (isFrozen) scaled(centre, pop, function () { drawIce(centre, cs * 0.3); });
      if (burning) drawArrowFlames(a, now);
      ctx.restore();
    };

    // Everything that sits still on the board: dots, flowers and mirrors.
    var paintBase = function (cellsOnly) {
    // Faint resting dots mark the board, and show through as arrows leave.
    ctx.globalAlpha = 0.16 * (reduced ? 1 : Math.min(1, (now - introStart) / 500)); ctx.fillStyle = colors.ink;
    if (cellsOnly) {
      cellsOnly.forEach(function (k) { var dot = px([k % l.w, Math.floor(k / l.w)]); ctx.beginPath(); ctx.arc(dot.x, dot.y, Math.max(1.4, cs * 0.04), 0, 7); ctx.fill(); });
      return;
    }
    var y0 = Math.max(0, Math.floor(-oy / cs) - 1), y1 = Math.min(l.h, Math.ceil((vh - oy) / cs) + 1), x0 = Math.max(0, Math.floor(-ox / cs) - 1), x1 = Math.min(l.w, Math.ceil((vw - ox) / cs) + 1);
    for (var y = y0; y < y1; y++) for (var x = x0; x < x1; x++) {
      var p = px([x, y]); ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1.4, cs * 0.04), 0, 7); ctx.fill();
    }

    // Mirrors.
    (l.mirrors || []).forEach(function (m) {
      var c = px([m.x, m.y]), r = cs * 0.36, s = m.t === '/' ? -1 : 1, mf = ease(introOf(m, now));
      if (mf <= 0) return;
      setStroke(colors.mirror, Math.max(3, cs * 0.13), mf);
      ctx.beginPath(); ctx.moveTo(c.x - r, c.y - r * s); ctx.lineTo(c.x + r, c.y + r * s); ctx.stroke();
      setStroke(colors.mirror, Math.max(1, cs * 0.035), 0.55 * mf);
      ctx.beginPath(); ctx.arc(c.x, c.y, cs * 0.46, 0, 7); ctx.stroke();
    });

    };
    // Every map keeps a ready-made picture of everything at rest. Each frame stamps it, and only the
    // tiles that changed get repainted, so a launch costs a small patch and not a whole board.
    var layerOn = false;
    if (!reduced && !window.unwindNoLayer && now > introEnd) {
      // In the whole-map view flowers are tiny, so they rest in the picture. Up close they sway live.
      flowersInLayer = !!l.flowers && l.flowers.length > 30 && settledCs(cam, cs);
      var layerKey = current.id + '|' + colors.name + (playPrefs.colours ? 'c' : '') + (playPrefs.rim ? 'r' : '') + '|' + flowersInLayer + '|' + (flowersInLayer && state.picked ? Object.keys(state.picked).length : 0);
      var settled = !cam || (!cam.zoom && now - (cam.lastZoom || 0) > 160);
      var padW = (l.w + 4) * cs, padH = (l.h + 4) * cs, res = Math.min(boardDpr, 4096 / Math.max(padW, padH));
      var enterLayer = function (cv) {
        var kept = [ctx, ox, oy, vw, vh];
        ctx = cv.getContext('2d'); ctx.setTransform(res, 0, 0, res, 0, 0);
        ox = 2 * cs; oy = 2 * cs; vw = padW; vh = padH; layerBuilding = true;
        return function () { ctx.globalAlpha = 1; layerBuilding = false; ctx = kept[0]; ox = kept[1]; oy = kept[2]; vw = kept[3]; vh = kept[4]; ctx.globalAlpha = 1; };
      };
      if (!boardLayer || boardLayer.key !== layerKey || (settled && Math.abs(boardLayer.cs - cs) / cs > 0.001)) {
        var cv = boardLayer ? boardLayer.canvas : document.createElement('canvas');
        var cw = Math.ceil(padW * res), ch = Math.ceil(padH * res);
        if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; } else cv.getContext('2d').clearRect(0, 0, cw, ch);
        var leave = enterLayer(cv);
        var painted = {};
        paintBase();
        if (flowersInLayer) { drawFlowers(now, l); }
        l.arrows.forEach(function (a, i) { if (staticArrow(a, now)) { paintArrow(a, i); painted[a.id] = a.cells; } });
        leave();
        var looks = {}; l.arrows.forEach(function (a) { if (a.kind === 'twin' || a.coopGroup !== undefined) looks[a.id] = stillLinked(a); });
        boardLayer = { canvas: cv, key: layerKey, cs: cs, res: res, painted: painted, flowerMark: state.launches, looks: looks };
        window.unwindLayerBuilds = (window.unwindLayerBuilds || 0) + 1;
      } else {
        // Patch only the tiles of arrows that left, returned or started moving.
        var dirty = {}, anyDirty = false, lay = boardLayer, markCells = function (cells) { cells.forEach(function (c) { dirty[c[1] * l.w + c[0]] = 1; }); anyDirty = true; };
        if (flowersInLayer && lay.flowerMark !== state.launches) {
          l.flowers.forEach(function (fl, i) { if (i >= Math.min(lay.flowerMark, state.launches) && i < Math.max(lay.flowerMark, state.launches)) markCells([fl]); });
          lay.flowerMark = state.launches;
        }
        l.arrows.forEach(function (a) {
          var want = staticArrow(a, now), had = lay.painted[a.id];
          // A twin that has just lost its partners looks different without moving: repaint it.
          if ((a.kind === 'twin' || a.coopGroup !== undefined) && had && lay.looks) {
            var lk = stillLinked(a);
            if (lay.looks[a.id] !== lk) { lay.looks[a.id] = lk; markCells(a.cells); }
          }
          if (want === !!had && (!had || had === a.cells)) return;
          if (had) markCells(had);
          if (want) markCells(a.cells);
        });
        if (anyDirty) {
          var saveCs = cs; cs = lay.cs;
          var padRes = lay.res, leavePatch = (function () { var keep = res; res = padRes; var out = enterLayer(lay.canvas); res = keep; return out; })();
          var keys = Object.keys(dirty).map(Number);
          ctx.save(); ctx.beginPath();
          keys.forEach(function (k) {
            var cx = k % l.w, cy = Math.floor(k / l.w), rx = Math.floor((cx + 2) * cs * padRes) / padRes, ry = Math.floor((cy + 2) * cs * padRes) / padRes;
            ctx.rect(rx, ry, Math.ceil(cs * padRes + 1) / padRes, Math.ceil(cs * padRes + 1) / padRes);
          });
          ctx.clip(); ctx.clearRect(0, 0, vw, vh);
          paintBase(keys);
          if (flowersInLayer) l.flowers.forEach(function (fl, i) { if (i >= state.launches && !(state.picked && state.picked[fl[1] * l.w + fl[0]]) && dirty[fl[1] * l.w + fl[0]]) drawFlower(px(fl), cs * 0.47, fl[0] * 7 + fl[1] * 3, now, true); });
          var near = {};
          keys.forEach(function (k) {
            var cx = k % l.w, cy = Math.floor(k / l.w);
            for (var ny = cy - 1; ny <= cy + 1; ny++) for (var nx = cx - 1; nx <= cx + 1; nx++) {
              if (nx < 0 || ny < 0 || nx >= l.w || ny >= l.h) continue;
              var o = l.grid[ny * l.w + nx]; if (o !== -1) near[o] = 1;
            }
          });
          l.arrows.forEach(function (a, i) {
            var want = staticArrow(a, now);
            if (!want) { delete lay.painted[a.id]; return; }
            if (near[a.id] || lay.painted[a.id] !== a.cells) { paintArrow(a, i); lay.painted[a.id] = a.cells; }
          });
          ctx.restore();
          leavePatch(); cs = saveCs;
          window.unwindLayerPatches = (window.unwindLayerPatches || 0) + 1;
        }
      }
      var tw = boardLayer.canvas.width / boardLayer.res * (cs / boardLayer.cs), th = boardLayer.canvas.height / boardLayer.res * (cs / boardLayer.cs);
      ctx.globalAlpha = 1;
      // Landing on whole screen pixels keeps the picture exactly as sharp as drawing it live.
      var exact = boardLayer.cs === cs && boardLayer.res === boardDpr;
      ctx.imageSmoothingEnabled = !exact;
      ctx.drawImage(boardLayer.canvas, Math.round((ox - 2 * cs) * boardDpr) / boardDpr, Math.round((oy - 2 * cs) * boardDpr) / boardDpr, tw, th);
      ctx.imageSmoothingEnabled = true;
      layerOn = true;
    } else paintBase();
    if (l.flowers && !(layerOn && flowersInLayer)) drawFlowers(now, l);
    if (E.hasEffect(l, 'summer')) drawFires(now);
    if (l.special) drawSpecialsUnder(now, l, state);

    // A slow golden thread runs from each star to the moon it will wake.
    l.arrows.forEach(function (a) {
      if (a.key === undefined || state.removed[a.id] || state.removed[a.key]) return;
      var moon = px(a.cells[0]), star = px(l.arrows[a.key].cells[0]), near = nudges[a.id] && now < nudges[a.id];
      var threadIn = ease(Math.min(introOf(a, now), introOf(l.arrows[a.key], now)));
      setStroke(SKY_GOLD, Math.max(1.5, cs * (near ? 0.08 : 0.045)), (near ? 1 : 0.75) * threadIn);
      ctx.setLineDash([cs * 0.03, cs * 0.2]);
      ctx.lineDashOffset = reduced ? 0 : -now / 45;
      ctx.beginPath(); ctx.moveTo(star.x, star.y); ctx.lineTo(moon.x, moon.y); ctx.stroke();
      ctx.setLineDash([]); ctx.lineDashOffset = 0;
    });

    // Links between twins, each pair in its own colour.
    l.arrows.forEach(function (a) {
      if (a.kind !== 'twin' || a.twin < a.id || state.removed[a.id] || state.removed[a.twin]) return;
      var m1 = pointAlong(a.cells, lengthOf(a) / 2), other = l.arrows[a.twin], m2 = pointAlong(other.cells, lengthOf(other) / 2);
      setStroke(arrowColor(a), Math.max(1.5, cs * 0.05), 0.55 * ease(Math.min(introOf(a, now), introOf(other, now))));
      ctx.setLineDash([cs * 0.06, cs * 0.17]);
      ctx.beginPath(); ctx.moveTo(m1.x, m1.y); ctx.lineTo(m2.x, m2.y); ctx.stroke();
      ctx.setLineDash([]);
    });

    // Trigger-happy arrows show what they are watching.
    l.arrows.forEach(function (a) { if (a.trigger && !state.removed[a.id] && !moonHides(a)) drawSight(a, arrowColor(a)); });
    // Arrows on top. On big maps, those at rest are already part of the cached board.
    var moon = current.goal === 'moon', warpClip = current.coop && portalClip(now);
    if (moon) moonLit(now, l);
    l.arrows.forEach(function (a, i) {
      if (layerOn && staticArrow(a, now)) return;
      if (moon && !state.removed[a.id]) {
        if (moonHides(a)) return;
        litMode = true; paintAlpha = reduced ? 1 : Math.min(1, Math.max(0, (now - (a.litAt || 0)) / 700));
        ctx.save(); ctx.shadowColor = arrowColor(a); ctx.shadowBlur = playPrefs.dimMoon ? 0 : cs * (0.28 + 0.5 * Math.max(0, 1 - (now - (a.litAt || 0)) / 1100));
        paintArrow(a, i);
        ctx.restore(); litMode = false; paintAlpha = 1;
        return;
      }
      paintArrow(a, i);
    });
    drawEnvelopesHere(now, l);
    if (l.special) {
      propAnims = propAnims.filter(function (an) { return now < an.start + an.dur + 400; });
      specialFx = specialFx.filter(function (f) { return f.trip ? !f.trip.done : now < f.start + f.dur + 50; });
      var live = propAnims.concat(tripAnims(now, curIdx())); live.live = true;
      drawSpecialsOver(now, l, state, curIdx(), live, specialFx);
    }

    drawWakes(now);
    if (embers.length) drawEmbers(now);
    if (cards.length) drawRedCards(now);
    if (windAt) drawWind(now);
    if (l.flowers) drawBees(now);

    // Arrows on their way out.
    flights = flights.filter(function (fl) {
      var tNow = (now - fl.start) / fl.duration;
      if (tNow >= 1) return false;
      if (tNow < 0) tNow = 0;
      var travel = fl.travel * (0.28 * tNow + 0.72 * tNow * tNow);
      if (!fl.rippled && travel >= fl.rayCells - 0.2) { fl.rippled = true; addRipple(fl.edge, fl.color); }
      if (fl.sniper) sniperGlow(fl.pts, travel, travel + fl.len, w, now);
      if (!fl.ghosty) arrowRim(fl.pts, travel, travel + fl.len, 0, 1, w);
      setStroke(fl.color, w, fl.ghosty ? 0.55 + 0.25 * Math.sin(now / 45) : 1);
      var res = strokeWindow(fl.pts, travel, travel + fl.len);
      chevron(res.end, res.tan, cs * 0.24);
      if (fl.sniper) sniperSparks(fl.pts, travel, travel + fl.len, res, now);
      if (fl.gold) { ctx.save(); ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#a86a00'; ctx.lineWidth = 0.8; for (var gi = 0; gi < 9; gi++) { var gp = pointAlong(fl.pts, Math.max(0, travel + fl.len - gi * 0.55)); ctx.globalAlpha = 1 - gi / 9; drawStarShape(gp.x + Math.sin(gi * 2.3 + now / 90) * cs * 0.25, gp.y + Math.cos(gi * 1.7 + now / 110) * cs * 0.25, cs * 0.12, now / 120 + gi); } ctx.restore(); }
      return true;
    });
    if (warpClip) ctx.restore();

    ripples = ripples.filter(function (r) {
      var t = (now - r.start) / 1500;
      if (t >= 1) return false;
      if (t < 0) return true;
      for (var k = 0; k < 2; k++) {
        var tt = Math.max(0, t - k * 0.16);
        setStroke(r.color, 1.6, (1 - t) * 0.42);
        ctx.beginPath(); ctx.arc(r.x, r.y, tt * cs * r.size, 0, 7); ctx.stroke();
      }
      return true;
    });
    ctx.globalAlpha = 1;
    if (current.coop) drawCoop(now, w);
    if (praises.length) drawPraises(now);
    if (cam && cs > fitCs * 1.04) drawMinimap(Math.min(1, (cs / fitCs - 1.04) / 0.2));
  }
  // A kind word and a few small stars above each arrow that is played correctly.
  var PRAISE = ['Spectacular!', 'Amazing!', 'Great job!', 'Wonderful!', 'Lovely!', 'Beautiful!', 'Brilliant!', 'Nice one!', 'Well done!', 'Superb!'];
  var praises = [], lastPraise = -1, PRAISE_MS = 1100;
  function addPraise(a, now) {
    var pick = Math.floor(Math.random() * (PRAISE.length - 1));
    if (pick >= lastPraise) pick++;
    lastPraise = pick;
    // A quick run of taps moves the older word along, so words never pile up.
    praises = praises.slice(-1);
    praises.forEach(function (p) { p.start = Math.min(p.start, now - PRAISE_MS * 0.8); });
    var stars = [];
    for (var i = 0; i < 7; i++) {
      var turn = i / 7 * Math.PI * 2 + Math.random() * 0.5;
      stars.push({ dx: Math.cos(turn), dy: Math.sin(turn), reach: 0.75 + Math.random() * 0.4, size: 4.5 + Math.random() * 3.5, delay: Math.random() * 90, spin: Math.random() * 6 });
    }
    praises.push({ word: window.UnwindI18n.t(PRAISE[pick]), cell: a.cells[a.cells.length >> 1], start: now, stars: stars });
    window.unwindPraiseWords = (window.unwindPraiseWords || []).concat(PRAISE[pick]).slice(-40);
  }
  // A small number shared by a moon arrow and its star arrow, so pairs are easy to match.
  function pairTag(c, r, n) {
    var x = c.x + r * 0.72, y = c.y + r * 0.72, tr = Math.max(6.5, r * 0.56);
    ctx.save(); ctx.globalAlpha = 1;
    ctx.fillStyle = '#fff6d6'; ctx.strokeStyle = '#a86a00'; ctx.lineWidth = Math.max(1, tr * 0.16);
    ctx.beginPath(); ctx.arc(x, y, tr, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3a2a08'; ctx.font = '700 ' + Math.round(tr * 1.35) + 'px Figtree,system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(n), x, y + tr * 0.06);
    ctx.restore();
  }
  function numberPairs(l) {
    var n = 0;
    l.arrows.forEach(function (a) { if (a.key !== undefined) { n++; a.pairNo = n; l.arrows[a.key].pairNo = n; } });
  }
  function drawStarShape(x, y, r, turn) {
    ctx.beginPath();
    for (var i = 0; i < 8; i++) {
      var q = turn + i * Math.PI / 4, d = i % 2 ? r * 0.38 : r;
      if (i) ctx.lineTo(x + Math.cos(q) * d, y + Math.sin(q) * d); else ctx.moveTo(x + Math.cos(q) * d, y + Math.sin(q) * d);
    }
    ctx.closePath(); ctx.stroke(); ctx.fill();
  }
  function drawPraises(now) {
    var night = isDark(colors), ink = night ? '#ffd23f' : '#a86a00', size = Math.round(Math.max(22, Math.min(30, vw * 0.066)));
    ctx.save();
    ctx.font = '600 ' + size + 'px Fredoka,Figtree,system-ui,sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    praises = praises.filter(function (p) {
      var t = (now - p.start) / PRAISE_MS;
      if (t >= 1) return false;
      var inT = Math.min(1, t / 0.16), pop = reduced ? 1 : 1 + 0.5 * Math.pow(1 - inT, 2) - 0.5 * Math.pow(1 - inT, 4) * 2;
      var alpha = Math.min(1, t / 0.1) * (t > 0.65 ? (1 - t) / 0.35 : 1), rise = reduced ? 0 : ease(t) * 26;
      var c = px(p.cell), half = ctx.measureText(p.word).width / 2 + 12;
      var x = Math.max(half, Math.min(vw - half, c.x)), top = viewTop + size, bottom = viewBottom - size;
      var y = Math.max(top, Math.min(bottom, c.y - cs * 0.6 - size * 0.5)) - rise;
      // Stars burst out from the word, then fade.
      ctx.fillStyle = '#ffc21f';
      p.stars.forEach(function (st) {
        var q = Math.max(0, Math.min(1, (now - p.start - st.delay) / (PRAISE_MS * 0.75)));
        if (q <= 0 || q >= 1) return;
        var out = reduced ? 0.8 : 1 - Math.pow(1 - q, 3);
        ctx.globalAlpha = Math.sin(q * Math.PI) * alpha;
        ctx.strokeStyle = colors.card; ctx.lineWidth = 1.5;
        drawStarShape(x + st.dx * (half + 8) * st.reach * out, y + st.dy * (size * 1.05) * st.reach * out, st.size * (1 - q * 0.35), st.spin + q * 2);
      });
      ctx.globalAlpha = alpha;
      ctx.translate(x, y); ctx.scale(pop, pop);
      ctx.strokeStyle = colors.card; ctx.lineWidth = 5; ctx.strokeText(p.word, 0, 0);
      ctx.fillStyle = ink; ctx.fillText(p.word, 0, 0);
      ctx.setTransform(boardDpr, 0, 0, boardDpr, 0, 0);
      return true;
    });
    ctx.restore();
  }
  // A small map of what is left, with a frame showing the current view. Tap it to jump.
  function miniRect() {
    var l = current.level, sc = Math.min(92 / l.w, 112 / l.h), mw = l.w * sc, mh = l.h * sc;
    return { x: 16, y: viewBottom - mh - 2, w: mw, h: mh, sc: sc };
  }
  var miniCache = null;
  function drawMinimap(fade) {
    var l = current.level, r = miniRect();
    ctx.globalAlpha = 0.92 * fade; ctx.fillStyle = colors.card;
    ctx.beginPath(); ctx.roundRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8, 8); ctx.fill();
    // The map only changes when arrows do, so it is drawn once per change and reused.
    var key = [current.id, state.launches, hintArrow, coopFocus, colors.name, Math.round(r.w)].join();
    if (!miniCache || miniCache.key !== key) {
      var cv = miniCache && miniCache.canvas || document.createElement('canvas'), mc = cv.getContext('2d');
      cv.width = Math.ceil(r.w * 2); cv.height = Math.ceil(r.h * 2);
      mc.setTransform(2, 0, 0, 2, 0, 0); mc.lineCap = 'round'; mc.lineWidth = Math.max(1, r.sc * 0.35);
      l.arrows.forEach(function (a) {
        if (state.removed[a.id]) return;
        mc.strokeStyle = hintArrow === a.id ? colors.hint : arrowColor(a);
        mc.beginPath();
        a.cells.forEach(function (c, i) { mc[i ? 'lineTo' : 'moveTo']((c[0] + 0.5) * r.sc, (c[1] + 0.5) * r.sc); });
        if (a.cells.length === 1) mc.lineTo((a.cells[0][0] + 0.6) * r.sc, (a.cells[0][1] + 0.5) * r.sc);
        mc.stroke();
      });
      miniCache = { key: key, canvas: cv };
    }
    ctx.globalAlpha = fade; ctx.drawImage(miniCache.canvas, r.x, r.y, r.w, r.h);
    var vx = Math.max(0, -ox / cs), vy = Math.max(0, (viewTop - oy) / cs), ex = Math.min(l.w, (vw - ox) / cs), ey = Math.min(l.h, (viewBottom - oy) / cs);
    ctx.globalAlpha = fade; ctx.strokeStyle = colors.hint; ctx.lineWidth = 1.5;
    ctx.strokeRect(r.x + vx * r.sc, r.y + vy * r.sc, (ex - vx) * r.sc, (ey - vy) * r.sc);
    ctx.globalAlpha = 1;
  }
  var GOLD = '#ffd23f', NIGHT_DISC = '#1d2350', SKY_GOLD = '#f2b100';
  function disc(c, r) {
    ctx.globalAlpha = 1; ctx.fillStyle = NIGHT_DISC; ctx.strokeStyle = GOLD; ctx.lineWidth = Math.max(1.5, r * 0.13);
    ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, 7); ctx.fill(); ctx.stroke();
  }
  // The star: a small piece of night sky with a twinkling star and a ring that keeps calling out.
  function drawStar(c, r, now) {
    var t = reduced ? 0 : now / 1000, wave = (t % 2.2) / 2.2;
    if (!reduced) {
      ctx.globalAlpha = (1 - wave) * 0.7; ctx.strokeStyle = SKY_GOLD; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(c.x, c.y, r * (1 + wave * 0.8), 0, 7); ctx.stroke();
    }
    disc(c, r);
    var size = r * 0.72 * (1 + 0.1 * Math.sin(t * 3.2));
    ctx.fillStyle = GOLD; ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5 + 0.14 * Math.sin(t * 0.9), d = i % 2 ? size * 0.44 : size;
      ctx[i ? 'lineTo' : 'moveTo'](c.x + Math.cos(a) * d, c.y + Math.sin(a) * d);
    }
    ctx.closePath(); ctx.fill();
  }
  // The moon: a sleeping crescent, gently rocking, with a little z drifting up.
  function drawMoon(c, r, now) {
    var t = reduced ? 0 : now / 1000;
    disc(c, r);
    var m = r * 0.64, tilt = -0.45 + 0.13 * Math.sin(t * 1.3), arcEnd = 73.7 * Math.PI / 180;
    ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(tilt);
    ctx.fillStyle = GOLD; ctx.beginPath();
    ctx.arc(0, 0, m, Math.PI / 4, Math.PI * 1.75);
    ctx.arc(m * 0.5, 0, m * 0.737, -arcEnd, arcEnd, true);
    ctx.closePath(); ctx.fill(); ctx.restore();
    if (!reduced) {
      ctx.fillStyle = NIGHT_DISC; ctx.strokeStyle = GOLD; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (var k = 0; k < 2; k++) {
        var p = ((t / 2.6) + k * 0.5) % 1, size = Math.round(r * (0.55 + p * 0.35));
        ctx.font = 'italic 700 ' + size + 'px Figtree,system-ui,sans-serif';
        ctx.globalAlpha = Math.sin(p * Math.PI);
        var zx = c.x + r * (0.75 + p * 0.5), zy = c.y - r * (0.75 + p * 1.05);
        ctx.strokeText('z', zx, zy); ctx.fillText('z', zx, zy);
      }
      ctx.globalAlpha = 1;
    }
  }
  // When a star leaves, a spark flies along the thread and the moon wakes with a burst.
  function drawWakes(now) {
    wakes = wakes.filter(function (w) {
      var t = (now - w.start) / 900;
      if (t >= 1) return false;
      var fly = Math.min(1, t / 0.5), x = w.from.x + (w.to.x - w.from.x) * fly, y = w.from.y + (w.to.y - w.from.y) * fly;
      if (t < 0.5) {
        ctx.globalAlpha = 1; ctx.fillStyle = GOLD;
        ctx.beginPath(); ctx.arc(x, y, cs * 0.12, 0, 7); ctx.fill();
        ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.arc(x, y, cs * 0.22, 0, 7); ctx.fill();
      } else {
        var q = (t - 0.5) / 0.5;
        ctx.globalAlpha = 1 - q; ctx.strokeStyle = GOLD; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(w.to.x, w.to.y, cs * (0.3 + q * 0.75), 0, 7); ctx.stroke();
        for (var i = 0; i < 8; i++) {
          var a = i * Math.PI / 4, r1 = cs * (0.3 + q * 0.5), r2 = r1 + cs * 0.14;
          ctx.beginPath(); ctx.moveTo(w.to.x + Math.cos(a) * r1, w.to.y + Math.sin(a) * r1); ctx.lineTo(w.to.x + Math.cos(a) * r2, w.to.y + Math.sin(a) * r2); ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      return true;
    });
  }
  /* ---------- Season drawing ---------- */
  var ICONS = {
    winter: '<svg viewBox="0 0 24 24" fill="none" stroke="#2f8fd0" stroke-width="2" stroke-linecap="round"><path d="M12 2v20M3.300 7l17.400 10M20.700 7 3.300 17M12 6 9.500 3.700M12 6l2.500-2.300M12 18l-2.500 2.300M12 18l2.500 2.300"/></svg>',
    summer: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" fill="#ffb300"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" stroke="#ff8a00" stroke-width="2" stroke-linecap="round"/></svg>',
    spring: '<svg viewBox="0 0 24 24"><g fill="#f06ca8"><circle cx="12" cy="6" r="4"/><circle cx="18" cy="11" r="4"/><circle cx="15.500" cy="18" r="4"/><circle cx="8.500" cy="18" r="4"/><circle cx="6" cy="11" r="4"/></g><circle cx="12" cy="13" r="3.200" fill="#ffd23f"/></svg>',
    autumn: '<svg viewBox="0 0 24 24" fill="none" stroke="#a8591a" stroke-width="2" stroke-linecap="round"><path d="M3 9h11a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3M3 19h6"/></svg>'
  };
  var popCount = {}, shownBadge = '', activeScene = null;
  function drawBadge() {
    var fx = current ? E.effectsOf(current.level) : [], b = $('seasonBadge');
    b.hidden = !fx.length;
    if (!fx.length) { shownBadge = ''; return; }
    var names = { winter: '20% chance per launch that arrows freeze', summer: '25% chance per launch that tiles burn', autumn: '50% chance per launch of wind', spring: ' flowers remaining' };
    var keys = SEASON_ORDER.filter(function (k) { return fx.indexOf(k) >= 0; }), label = function (k) { return k === 'winter' ? '20%' : k === 'summer' ? '25%' : k === 'autumn' ? '50%' : flowersLeft() + '/' + current.level.flowers.length; };
    var signature = keys.join();
    if (signature !== shownBadge) {
      b.innerHTML = keys.map(function (k) { return '<span class="chip" data-tip="' + k + '" role="img">' + ICONS[k] + '<span class="val"></span></span>'; }).join('');
      shownBadge = signature;
    }
    // Text updates in place, so a popping symbol keeps animating.
    keys.forEach(function (k) {
      var chip = b.querySelector('[data-tip="' + k + '"]'), text = label(k), val = chip.querySelector('.val');
      if (val.textContent !== text) val.textContent = text;
      chip.setAttribute('aria-label', k === 'spring' ? text + names.spring : names[k]);
    });

  }
  // Hovering a season symbol, or holding it on a phone, explains what it does.
  var TIPS = {
    winter: ['Freeze: 20%', 'After each launch, there is a 20% chance that 1 to 5 arrows freeze. They thaw after 3 to 5 launches, or hit them with another arrow.'],
    spring: ['Flowers remaining', 'Flowers block arrows, and hitting one costs a life. After each launch, a bee carries one away.'],
    summer: ['Fire: 25%', 'After each launch, there is a 25% chance that 1 to 5 tiles burn for 2 to 4 launches. Hitting fire costs a life.'],
    autumn: ['Wind: 50%', 'After each launch, there is a 50% chance of wind. Arrows may then spin around their tails if there is room.']
  };
  var tipTimer = null, tipChip = null;
  function showTip(chip) {
    var d = TIPS[chip.getAttribute('data-tip')], tip = $('tip');
    if (!d) return;
    tipChip = chip;
    tip.innerHTML = '<b>' + d[0] + '</b>' + d[1];
    tip.hidden = false;
    window.UnwindI18n.flush();
    var r = chip.getBoundingClientRect(), w = tip.offsetWidth;
    tip.style.left = Math.max(12, Math.min(vw - w - 12, r.left)) + 'px';
    tip.style.top = (r.bottom + 6) + 'px';
    track('season_tip', { effect: chip.getAttribute('data-tip') });
  }
  function hideTip() { clearTimeout(tipTimer); $('tip').hidden = true; }
  $('seasonBadge').addEventListener('pointerover', function (ev) {
    var c = ev.target.closest && ev.target.closest('.chip');
    if (c && ev.pointerType === 'mouse') showTip(c);
  });
  $('seasonBadge').addEventListener('pointerout', function (ev) { if (ev.pointerType === 'mouse') hideTip(); });
  // On touch screens, a press shows the explanation and another press hides it.
  $('seasonBadge').addEventListener('pointerup', function (ev) {
    var c = ev.target.closest && ev.target.closest('.chip');
    if (!c || ev.pointerType === 'mouse') return;
    if (!$('tip').hidden && tipChip === c) { hideTip(); return; }
    showTip(c);
  });
  document.addEventListener('pointerdown', function (ev) {
    if (ev.pointerType === 'mouse' || $('tip').hidden) return;
    if (!(ev.target.closest && ev.target.closest('#seasonBadge .chip'))) hideTip();
  });
  $('seasonBadge').addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
  // When an event happens, its symbol pops up.
  function popSymbol(effect) {
    var chip = $('seasonBadge').querySelector('[data-tip="' + effect + '"]');
    if (!chip) return;
    chip.classList.remove('pop'); void chip.offsetWidth; chip.classList.add('pop');
    setTimeout(function () { chip.classList.remove('pop'); }, 1000);
    popCount[effect] = (popCount[effect] || 0) + 1;
  }
  function applySeason(season) {
    activeScene = season;
    if (season && photoSeason(season)) { photoLoad(season, function () { if (activeScene === season && !photoSeason(season)) { var b2 = $('seasonBg'); b2.removeAttribute('data-season'); applySeason(season); } }); if (!applySeason.pre) { applySeason.pre = 1; setTimeout(photoPreloadAll, 2500); } }
    document.body.classList.toggle('season', !!season);
    $('sun').hidden = !!season;
    var bg = $('seasonBg');
    bg.hidden = !season;
    if (season && bg.getAttribute('data-season') !== season) { bg.setAttribute('data-season', season); bakeScene(bg, season); }
  }
  // A scene is split into stacked pieces, each cropped to what it shows. Moving pieces then glide on their own
  // layer, so the browser never has to repaint the whole picture. It looks identical, in the same stacking order.
  var SCENE_MOVERS = '.boatrock,.drift,.flit,.twinkle,.crab,.wave,.sway,.squirrel,.sweep,.glowpulse,.fishj,.fring,.pdrift,.psmoke,.pglow,.pfall,.prise,.pflutter,.pbutter,.pbee,.pbird,.pfire,.pgust,.ptree,.pflag,.ppass,.xvane,.xspin,.xband,.xcab,.xrocket,.xflash,.xglit,.xball,.xaway,.xqueue,.xvendor,.xguard,.xsniper,.xlaser,.xhop,.xflag,.xrope,.xgrip,.xsweep,.xbreathe,.xbob,.xboom';
  function bakeScene(bg, season) {
    bakeLayers(bg, season);
    if (season === 'pitch') pitchSidelines(bg);
  }
  /* Around the pitch: every so often the referee whistles a foul in the top corner, or someone screams from one side.
     The words sit in the page, so they stay on screen while the picture pans. */
  var SHOUTS = [['GOOOAL!', '#ffd23f'], ['SHOOT!', '#ffffff'], ['OL\u00c9!', '#ff8a5c'], ['COME ON!', '#ffffff'], ['WHAT A PASS!', '#9fe8ff'], ['GOAL!', '#ffd23f'], ['GOOOOOOAL!', '#ffd23f']];
  var sideTimer = 0;
  function pitchSidelines(bg) {
    clearTimeout(sideTimer);
    if (reduced) return;
    var box = document.createElement('div'), lastSay = -1, turn = 0;
    box.className = 'pitchfx'; box.setAttribute('aria-hidden', 'true');
    box.innerHTML = '<div class="pwhistle"><svg viewBox="0 0 78 56"><g class="toot" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"><path d="M12 6 4 1M8 16H-2M12 26l-8 5"/></g><g class="toot b" stroke="#ffe14d" stroke-width="3" stroke-linecap="round" fill="none"><path d="M4-1l-7-5M-4 16h-8M4 33l-7 5"/></g>' +
      '<path d="M18 8H60a18 18 0 1 1-17 24L40 24H18Z" fill="#e8352b" stroke="#7d1218" stroke-width="3" stroke-linejoin="round"/><path d="M18 8h9v16h-9Z" fill="#ffb3a8" stroke="#7d1218" stroke-width="2.5"/><path d="M33 8h9l-3 9h-6Z" fill="#7d1218"/><circle cx="60" cy="27" r="9.5" fill="#fff3d6" stroke="#7d1218" stroke-width="2.5"/><circle cx="62" cy="29" r="4" fill="#7d1218"/><path d="M66 9c4-6 10-6 11-1s-5 6-8 3" fill="none" stroke="#7d1218" stroke-width="2.5"/></svg><b>FOUL!</b></div>';
    bg.appendChild(box);
    var next = function (ms) { sideTimer = setTimeout(show, ms); };
    var show = function () {
      if (!box.isConnected || activeScene !== 'pitch') return;
      // Quiet while a menu covers the board or the tab is hidden.
      if (document.hidden || $('sheetHost').firstChild) { next(3000); return; }
      turn++;
      if (turn % 3 === 0) {
        var w = box.querySelector('.pwhistle'); w.classList.remove('on'); void w.offsetWidth; w.classList.add('on');
      } else {
        var i; do i = Math.floor(Math.random() * SHOUTS.length); while (i === lastSay); lastSay = i;
        var el = document.createElement('span'), narrow = scrW() < 700;
        el.className = 'pshout ' + (Math.random() < 0.5 ? 'l' : 'r');
        el.style.setProperty('--c', SHOUTS[i][1]);
        // On a phone the board fills the width, so the shouts come from the sky above it.
        el.style.top = (narrow ? 13 + Math.random() * 9 : 24 + Math.random() * 40) + '%';
        el.textContent = T0(SHOUTS[i][0]);
        box.appendChild(el); setTimeout(function () { el.remove(); }, 2700);
      }
      next(8000 + Math.random() * 8000);
    };
    next(5000 + Math.random() * 3000);
  }
  /* ---------- Matchday's corner flags: tap one ---------- */
  // Every third hit is a goal, with a big burst of confetti. The flags sit behind the board, so arrows always come first.
  var flagTaps = 0, flagBusy = 0;
  function pitchFlags() { return activeScene === 'pitch' && !$('seasonBg').hidden ? Array.prototype.slice.call($('seasonBg').querySelectorAll('.mover.pflag')) : []; }
  function flagAt(x, y) {
    var hit = -1;
    // Things to tap in the other scenes: the guard (100), the sniper (101), the slingshot (102), whoever is fishing on the coast (105).
    [[guardEl(), 100, 6], [sceneEl('prison', '.mover.xsniper'), 101, 4], [sceneEl('farm', '.mover.xband'), 102, 16], [sceneEl('fair', '.mover.xwheel'), 103, 0], [sceneEl('farm', '.mover.xvane'), 104, 6], [coastBody(), 105, 8], [coastBody() && coastBody().closest('.boatrock').querySelector('.apFar'), 105, 0]].forEach(function (q) {
      if (!q[0]) return; var b = q[0].getBoundingClientRect(), pw = Math.max(q[2], (52 - b.width) / 2), ph = Math.max(q[2], (52 - b.height) / 2); if (x >= b.left - pw && x <= b.right + pw && y >= b.top - ph && y <= b.bottom + ph) hit = q[1];
    });
    if (hit >= 0) return hit;
    pitchFlags().forEach(function (el, i) { var r = el.getBoundingClientRect(), px2 = Math.max(10, (48 - r.width) / 2), py2 = Math.max(8, (48 - r.height) / 2); if (x >= r.left - px2 && x <= r.right + px2 && y >= r.top - py2 && y <= r.bottom + py2) hit = i; });
    return hit;
  }
  // Counter-Snipe's guard: a tap makes him jump, half awake. He looks round, sees nothing, and dozes off again.
  function sceneEl(scene, sel) { return activeScene === scene && !$('seasonBg').hidden ? $('seasonBg').querySelector(sel) : null; }
  function guardEl() { return sceneEl('prison', '.mover.xguard'); }
  var guardUntil = 0;
  function guardWake() {
    var el = guardEl(), bg = $('seasonBg'), now = performance.now(); if (!el || now < guardUntil) return;
    guardUntil = now + 5900; track('prison_guard', {});
    el.classList.add('awake'); bg.classList.add('guardup');
    [392, 587.33, 493.88].forEach(function (f, i) { pluck(f, i * 0.05, 0.08, 0.2); });
    if (!reduced) el.animate([{ transform: 'none' }, { transform: 'translateY(-17%) rotate(3deg)', offset: 0.18 }, { transform: 'translateY(2%) rotate(-2deg)', offset: 0.4 }, { transform: 'translateY(-4%) rotate(1deg)', offset: 0.6 }, { transform: 'none' }], { duration: 620, easing: 'ease-out' });
    // Heavy lids again: he sinks, and is gone.
    setTimeout(function () {
      if (!el.isConnected) { bg.classList.remove('guardup'); return; }
      [220, 164.81].forEach(function (f, i) { pluck(f, 0.5 + i * 0.5, 0.04, 0.6); });
      if (reduced) { el.classList.remove('awake'); bg.classList.remove('guardup'); return; }
      el.classList.add('drowsy');
      setTimeout(function () { el.classList.remove('awake'); bg.classList.remove('guardup'); setTimeout(function () { el.classList.remove('drowsy'); }, 750); }, 2300);
    }, 2700);
  }
  // A picture on top of the scene, drawn in the scene's own units and moving with it. ref is any baked layer.
  function sceneOver(ref, x, y, w, h, html) {
    var layer = flagLayer(), l = layer.getBoundingClientRect(), m = ref.getScreenCTM(), box = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    var tr = ref.style.transform; box.setAttribute('viewBox', [x, y, w, h].join(' ')); box.setAttribute('class', 'pshot');
    box.style.cssText = 'left:' + (m.a * x + m.e - l.left) + 'px;top:' + (m.d * y + m.f - l.top) + 'px;width:' + m.a * w + 'px;height:' + m.d * h + 'px;--s:1';
    box.innerHTML = html; layer.appendChild(box); return box;
  }
  // The sniper fires at the escapee: a flash and a kick, dirt flies, the escapee ducks, and the guard nearly falls off
  // his chair. The sniper leans out over his rifle, looks down at the hole
  // for a hit, isn't sure, and settles down again.
  var sniperUntil = 0;
  function sniperShot() {
    var el = sceneEl('prison', '.mover.xsniper'), bg = $('seasonBg'), now = performance.now(); if (!el || now < sniperUntil) return;
    sniperUntil = now + 4300; track('prison_sniper', {});
    bg.classList.add('fired');
    playSample('shot', 2.4); buzz(30);
    var q = function (c) { return el.querySelector(c); }, peek = bg.querySelector('.xpeek'), grip = bg.querySelector('.xgrip'), held = [];
    if (!reduced) {
      q('.sflash').animate([{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }], { duration: 170 });
      q('.srifle').animate([{ transform: 'none' }, { transform: 'translate(13px,0) rotate(5deg)', offset: 0.12 }, { transform: 'translate(3px,0) rotate(1deg)', offset: 0.5 }, { transform: 'none' }], { duration: 620, easing: 'ease-out' });
      var tr = sceneOver(el, 500, 90, 740, 300, '<path d="M1226 136L508 386" stroke="#fff3b8" stroke-width="3" stroke-linecap="round" stroke-dasharray="150 900" fill="none"/>');
      tr.firstChild.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -760 }], { duration: 130, fill: 'both' }).onfinish = function () { tr.remove(); };
      // Clods of earth from the rim of the tunnel.
      var bits = ''; for (var i = 0; i < 15; i++) bits += '<circle cx="508" cy="414" r="' + (2.5 + Math.random() * 5).toFixed(1) + '" fill="' + ['#9b7a5c', '#6f5140', '#c4a07c'][i % 3] + '"/>';
      setTimeout(function () {
        if (!el.isConnected) return;
        var d = sceneOver(el, 380, 280, 260, 190, bits), n = 0;
        [].forEach.call(d.children, function (c) { var a = -Math.PI / 2 + (Math.random() - 0.5) * 2, v = 45 + Math.random() * 75, k = []; for (var z = 0; z <= 8; z++) { var u = z / 8; k.push({ transform: 'translate(' + (Math.cos(a) * v * u * 1.2).toFixed(1) + 'px,' + (Math.sin(a) * v * u * 1.9 + 125 * u * u).toFixed(1) + 'px)', opacity: u < 0.7 ? 1 : (1 - u) / 0.3 }); } c.animate(k, { duration: 620 + Math.random() * 300, fill: 'both' }).onfinish = function () { if (++n === d.children.length) d.remove(); }; });
      }, 110);
    }
    // The escapee is down in a blink, and comes back up later in his own time.
    [[peek, 'translateY(100%)'], [grip, 'scaleY(0)']].forEach(function (g) { if (!g[0]) return; var own = g[0].getAnimations()[0], from = getComputedStyle(g[0]).transform; held.push([own, g[0].animate([{ transform: from }, { transform: g[1] }], { duration: 120, delay: 70, fill: 'both' })]); });
    setTimeout(guardWake, 160);
    var head = q('.shead'), huh = q('.shuh');
    if (!reduced) {
      var lean = function (x, y, a) { return 'translate(' + x + 'px,' + y + 'px) rotate(' + a + 'deg)'; }, still = lean(0, 0, 0);
      head.animate([{ transform: still }, { transform: still, offset: 0.16 }, { transform: lean(-9, -9, -15), offset: 0.3 }, { transform: lean(-9, -9, -15), offset: 0.42 }, { transform: lean(-13, -7, -21), offset: 0.52 }, { transform: lean(-13, -7, -21), offset: 0.64 }, { transform: lean(-8, -9, -13), offset: 0.74 }, { transform: lean(-8, -9, -13), offset: 0.84 }, { transform: still }], { duration: 3000, easing: 'ease-in-out' });
      q('.slook').animate([{ transform: 'translate(0,0)' }, { transform: 'translate(0,0)', offset: 0.42 }, { transform: 'translate(-1px,.3px)', offset: 0.5 }, { transform: 'translate(-1px,.3px)', offset: 0.64 }, { transform: 'translate(.6px,.2px)', offset: 0.72 }, { transform: 'translate(0,0)' }], { duration: 3000 });
    }
    huh.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none', offset: 0.15 }, { opacity: 1, transform: 'none', offset: 0.8 }, { opacity: 0, transform: 'translateY(-6px)' }], { duration: 1700, delay: 900, fill: 'both' });
    setTimeout(function () { bg.classList.remove('fired'); held.forEach(function (h) { if (h[0]) h[0].currentTime = 0; h[1].cancel(); }); }, 3100);
  }
  // The slingshot: the pouch goes back with a bird in it, lets go, and the bird flies into the tower of crates.
  var slingUntil = 0;
  function slingPlay() {
    var el = sceneEl('farm', '.mover.xband'), now = performance.now(); if (!el || now < slingUntil) return;
    slingUntil = now + 3900; track('farm_sling', {});
    var g = el.firstElementChild, rest = g.innerHTML, bg = $('seasonBg'), t0 = 0, loose = false, PX = 398, PY = 398, PULL = 620, HOLD = 170;
    el.style.animation = 'none';
    [164.8, 196, 233.1, 277.2].forEach(function (f, i) { pluck(f, i * 0.13, 0.045, 0.12); });
    var bird = null, strip = photoBirdStrip('#e8743b');
    if (!reduced) bird = sceneOver(el, 0, 0, 100, 100, '<g><svg x="-34" y="-34" width="72" height="66" viewBox="0 0 120 110" overflow="hidden"><image class="pstrip" href="' + strip + '" width="1440" height="110"/></svg></g>');
    var put = function (x, y, a) { if (bird) bird.firstChild.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + a.toFixed(1) + ')'); };
    put(452, 351, 0);
    var step = function (t) {
      if (!el.isConnected) { if (bird) bird.remove(); return; }
      if (!t0) t0 = t; var u = t - t0, x, y;
      if (u < PULL + HOLD) { var e = Math.min(1, u / PULL); e = 1 - Math.pow(1 - e, 2.2); var shake = e > 0.8 ? Math.sin(u / 17) * 1.1 : 0; x = 452 + (PX - 452) * e + shake; y = 357 + (PY - 357) * e - shake; put(x + 5, y - 7, -38 * e); }
      else {
        // Let go: past the prongs and back again, ringing out.
        var v = (u - PULL - HOLD) / 1000, r = Math.exp(-6.5 * v) * Math.cos(v * 46); x = 452 + (PX - 452) * r; y = 357 + (PY - 357) * r;
        if (!loose) { loose = true; [98, 146.8, 220].forEach(function (f, i) { pluck(f, i * 0.02, 0.15, 0.3); }); if (bird) slingFly(el, bird, put, bg); }
        if (v > 1) { g.innerHTML = rest; el.style.animation = ''; return; }
      }
      g.innerHTML = slingBand(x, y); requestAnimationFrame(step);
    };
    if (reduced) { [146.8, 220].forEach(function (f, i) { pluck(f, 0.1 + i * 0.03, 0.12, 0.3); }); setTimeout(function () { el.style.animation = ''; }, 300); return; }
    requestAnimationFrame(step);
  }
  function slingFly(el, bird, put, bg) {
    var t0 = 0, hit = false, T = 780, HX = 1168, HY = 132, look = bg.querySelector('.mover.xhop');
    var step = function (t) {
      if (!el.isConnected) { bird.remove(); return; }
      if (!t0) t0 = t; var u = (t - t0) / T;
      if (u < 1) { put(398 + (HX - 398) * u, 392 + (HY - 392) * u - 190 * 4 * u * (1 - u) * 0.62, -38 + 76 * u); }
      else {
        if (!hit) {
          hit = true; pluck(110, 0, 0.17, 0.14); pluck(82.4, 0.01, 0.14, 0.18); pluck(1318.5, 0.1, 0.04, 0.12); pluck(1568, 0.19, 0.04, 0.12);
          // The bird on top gets a fright: up it goes, and down again on its feet.
          if (look) look.animate([{ transform: 'none' }, { transform: 'translateY(-105%) rotate(-10deg)', offset: 0.28, easing: 'ease-in-out' }, { transform: 'translateY(-118%) rotate(8deg)', offset: 0.5, easing: 'ease-in' }, { transform: 'none', offset: 0.84 }, { transform: 'translateY(-9%)', offset: 0.92 }, { transform: 'none' }], { duration: 1500, easing: 'cubic-bezier(.2,.8,.4,1)' });
          var fe = ''; for (var i = 0; i < 9; i++) fe += '<path d="M0-13Q7-4 3 9L0 15L-3 9Q-7-4 0-13Z" fill="' + ['#e8743b', '#ffd2b4', '#fff'][i % 3] + '"/>';
          var box = sceneOver(el, HX, HY, 100, 100, '<g transform="translate(' + HX + ' ' + HY + ')">' + fe + '</g>'), fly = box.firstChild.children, n = 0;
          [].forEach.call(fly, function (c) { var a = Math.random() * 6.28, v = 26 + Math.random() * 48, sp = (Math.random() - 0.5) * 500, k = []; for (var z = 0; z <= 10; z++) { var w = z / 10, o = 1 - Math.pow(1 - w, 3); k.push({ transform: 'translate(' + (Math.cos(a) * v * o + Math.sin(w * 9) * 6).toFixed(1) + 'px,' + (Math.sin(a) * v * o + 95 * w * w).toFixed(1) + 'px) rotate(' + (sp * w).toFixed(0) + 'deg)', opacity: w < 0.65 ? 1 : (1 - w) / 0.35 }); } c.animate(k, { duration: 1100 + Math.random() * 600, fill: 'both' }).onfinish = function () { if (++n === fly.length) box.remove(); }; });
        }
        // It bounces off, shakes itself and flies away, none the worse.
        var w = (t - t0 - T) / 1000;
        if (w < 0.42) { var b = w / 0.42; put(HX - 62 * b, HY - 70 * b + 78 * b * b, 38 - 398 * b); }
        else { var c = w - 0.42; put(HX - 62 + 70 * c + 210 * c * c, HY + 8 - 40 * c - 105 * c * c + Math.sin(c * 9) * 5, -Math.min(16, c * 40)); if (c > 1.9) { bird.remove(); return; } }
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  // Where a flag's pole meets the grass, inside the layer the scene is drawn in (it may be panning).
  function flagFoot(el, layer) { var p = el.querySelector('.ppole').getBoundingClientRect(), l = layer.getBoundingClientRect(); return { x: p.left + p.width / 2 - l.left, y: p.bottom - l.top, tall: p.height }; }
  function flagBoing(el, dir, force) {
    var r = el.getBoundingClientRect(), p = el.querySelector('.ppole').getBoundingClientRect(), n = [];
    el.style.transformOrigin = (p.left + p.width / 2 - r.left) + 'px ' + (p.bottom - r.top) + 'px';
    for (var i = 0; i <= 48; i++) { var u = i / 48, a = dir * force * Math.exp(-3.6 * u) * Math.sin(u * 44); n.push({ transform: 'rotate(' + a.toFixed(2) + 'deg) skewX(' + (-a * 0.55).toFixed(2) + 'deg)' }); }
    el.animate(n, { duration: reduced ? 700 : 1800 });
    // The cloth flaps hard for a moment, then calms down again.
    var flaps = el.querySelectorAll('animate');
    flaps.forEach(function (m) { if (!m.dataset.dur) m.dataset.dur = m.getAttribute('dur'); m.setAttribute('dur', '0.45s'); });
    clearTimeout(el.calm); el.calm = setTimeout(function () { flaps.forEach(function (m) { m.setAttribute('dur', m.dataset.dur); }); }, 1500);
  }
  function flagLayer() { var bg = $('seasonBg'); return bg.querySelector('.ppan') || bg; }
  function flagConfetti(layer, at, n, spread) {
    var cols = ['#ef4438', '#ffffff', '#ffd23f', '#2f7df6', '#ff8a5c', '#41c463'];
    for (var i = 0; i < n; i++) {
      var d = document.createElement('i'), a = -Math.PI / 2 + (Math.random() - 0.5) * spread, v = at.tall * (1.1 + Math.random() * 2.4), s = 5 + Math.random() * 6, dx = Math.cos(a) * v, dy = Math.sin(a) * v, spin = (Math.random() - 0.5) * 1400;
      d.className = 'pconf'; d.style.cssText = 'left:' + at.x + 'px;top:' + (at.y - at.tall) + 'px;width:' + s.toFixed(1) + 'px;height:' + (s * (0.45 + Math.random() * 0.6)).toFixed(1) + 'px;background:' + cols[i % cols.length];
      layer.appendChild(d);
      var fr = []; for (var q = 0; q <= 10; q++) { var u = q / 10, e = 1 - Math.pow(1 - u, 2.4); fr.push({ transform: 'translate(' + (dx * e).toFixed(1) + 'px,' + (dy * e + at.tall * 2.7 * u * u).toFixed(1) + 'px) rotate(' + (spin * u).toFixed(0) + 'deg) scaleY(' + (0.3 + 0.7 * Math.abs(Math.cos(u * 9 + i))).toFixed(2) + ')', opacity: u < 0.75 ? 1 : (1 - u) * 4 }); }
      d.animate(fr, { duration: 1300 + Math.random() * 900, easing: 'linear', fill: 'both' }).onfinish = (function (el) { return function () { el.remove(); }; })(d);
    }
  }
  function flagShout(layer, at, text, col, side) {
    var bg = $('seasonBg'), box = bg.querySelector('.pitchfx'), el = document.createElement('span');
    if (!box) return;
    el.className = 'pshout ' + (side < 0 ? 'l' : 'r'); el.style.setProperty('--c', col); el.style.top = (scrW() < 700 ? 15 : 24) + '%'; el.textContent = T0(text);
    box.appendChild(el); setTimeout(function () { el.remove(); }, 2700);
  }
  // Tapped: a ball flies in, from the far side of the screen or from above, and smacks into that flag's pole.
  // A tap gives the big wheel a push: it speeds up, cabins and all, and slowly calms down again.
  var wheelUntil = 0, vaneUntil = 0;
  function wheelPlay() {
    var now = performance.now(), bg = $('seasonBg'); if (now < wheelUntil) return;
    wheelUntil = now + 5200; track('fair_wheel', {});
    [392, 493.88, 587.33, 783.99, 587.33, 783.99, 987.77, 1174.66].forEach(function (f, i) { pluck(f, i * 0.14, 0.05, 0.5); });
    if (reduced || !bg.getAnimations) return;
    var parts = []; bg.querySelectorAll('.xwheel,.xcab').forEach(function (e) { e.getAnimations().forEach(function (a) { parts.push(a); }); });
    var t0 = now, step = function (t) {
      var u = Math.min(1, Math.max(0, (t - t0) / 5000)), k = 1 + 4 * (u < 0.15 ? u / 0.15 : Math.pow(1 - (u - 0.15) / 0.85, 1.6));
      parts.forEach(function (a) { a.playbackRate = u < 1 ? k : 1; });
      if (u < 1 && bg.querySelector('.mover.xwheel')) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  // A tap on the weathercock sends it round and round, creaking.
  function vanePlay() {
    var el = sceneEl('farm', '.mover.xvane'), now = performance.now(); if (!el || now < vaneUntil) return;
    vaneUntil = now + 2700; track('farm_vane', {});
    for (var c = 0; c < 7; c++) { var w = 0.05 + 2.1 * Math.pow(c / 7, 1.5); pluck(c % 2 ? 1108.7 : 1244.5, w, 0.022, 0.09); pluck(c % 2 ? 554.4 : 622.3, w, 0.03, 0.12); }
    if (reduced) return;
    var k = []; for (var i = 0; i <= 90; i++) { var u = i / 90, turn = 5 * 2 * Math.PI * (1 - Math.pow(1 - u, 2.2)); k.push({ transform: 'scaleX(' + Math.cos(turn).toFixed(3) + ')' }); }
    el.animate(k, { duration: 2600 });
  }
  /* ---------- The coast: tap whoever is out fishing ---------- */
  // Each one does something of their own world: a whale comes up to greet the captain, the girl's flower opens and its petals
  // dance around her, a fish escapes from the gentleman's basket, a firefly tickles the fox's ears until it sneezes, the
  // ferryman's eyes light up and spirits rise, and the boatman laughs as his dog barks.
  // Everyone is Miguel's own picture, in real parts (tools/skins/cutparts.py) that turn on their own joints. The hands never
  // leave the rod: they are the point the body turns around. Positions are in picture pixels, times in seconds.
  var anglerUntil = 0, anglerIds = 0;
  function coastBody() {
    var pv = document.querySelector('.bgpreview[data-season="coast"]'), bg = $('seasonBg');
    var host = pv || (activeScene === 'coast' && !bg.hidden ? bg : null);
    return host && host.querySelector('.boatrock .apAll');
  }
  // A note that slides from one pitch to another.
  function slideNote(f0, f1, when, len, vol, type, cut) {
    if (!audioPrefs.sound) return; var c = audio(); if (!c) return;
    var t = c.currentTime + when, o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter();
    o.type = type || 'triangle'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
    lp.type = 'lowpass'; lp.frequency.value = cut || 1500;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + len * 0.25); g.gain.linearRampToValueAtTime(vol * 0.7, t + len * 0.65); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(lp); lp.connect(g); g.connect(sfxBus || dryBus); o.start(t); o.stop(t + len + 0.05);
  }
  // Water, wind and breath: noise through a band that moves from one place to another.
  function rushNote(f0, f1, when, len, vol, q) {
    if (!audioPrefs.sound) return; var c = audio(); if (!c) return;
    var t = c.currentTime + when, n = Math.ceil(c.sampleRate * len), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), s = c.createBufferSource(), g = c.createGain(), bp = c.createBiquadFilter();
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    s.buffer = b; bp.type = 'bandpass'; bp.Q.value = q || 0.8; bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.08, len * 0.2)); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    s.connect(bp); bp.connect(g); g.connect(sfxBus || dryBus); s.start(t);
  }
  // The same notes as elsewhere in the game, but loud enough to be heard over the music: at is where the volume stands.
  function loud(times, note, at) { var a = [].slice.call(arguments, 3); a[at] *= times; note.apply(null, a); }
  var ANGLER_SOUNDS = {
    cap: function () { playSample('plunge', 0.45, 0.6); playSample('whale', 0.85, 0.45); playSample('spout', 0.8, 2.0); [392, 493.88, 587.33, 783.99].forEach(function (f, i) { loud(3, pluck, 2, f, 3.15 + i * 0.13, 0.05, 0.7); }); playSample('plunge', 0.85, 4.5); },
    girl: function () { loud(3.6, rushNote, 4, 900, 2600, 0.3, 0.5, 0.03, 1.5); [523.25, 659.25, 783.99, 987.77, 1046.5, 880, 783.99, 987.77, 1174.66, 1318.5].forEach(function (f, i) { loud(3.6, pluck, 2, f, 0.42 + i * 0.27, 0.065, 1.1); }); },
    gent: function () { [392, 493.88, 587.33].forEach(function (f, i) { loud(4.4, pluck, 2, f, 0.1 + i * 0.12, 0.08, 0.5); }); [1.35, 1.52, 1.69].forEach(function (w) { loud(4.4, pluck, 2, 196, w, 0.07, 0.08); }); loud(4.4, slideNote, 4, 300, 900, 1.98, 0.3, 0.06, 'sine'); loud(4.4, pluck, 2, 164.81, 3.02, 0.1, 0.12); loud(4.4, rushNote, 4, 1500, 500, 3.3, 0.4, 0.12); [783.99, 659.25].forEach(function (f, i) { loud(4.4, pluck, 2, f, 3.65 + i * 0.16, 0.05, 0.4); }); },
    fox: function () { [1.02, 2.02].forEach(function (w) { loud(4.8, slideNote, 4, 900, 1500, w, 0.09, 0.035, 'sine', 4000); }); for (var i = 0; i < 9; i++) loud(4.8, pluck, 2, 1567.98 + (i % 3) * 180, 0.15 + i * 0.3, 0.018, 0.25); loud(4.8, slideNote, 4, 330, 560, 3.0, 0.42, 0.05); loud(4.8, rushNote, 4, 1500, 3400, 3.5, 0.22, 0.16, 0.7); loud(4.8, slideNote, 4, 900, 420, 3.5, 0.16, 0.07); [659.25, 783.99, 1046.5].forEach(function (f, i) { loud(4.8, pluck, 2, f, 4.35 + i * 0.14, 0.05, 0.7); }); },
    gon: function () { playSample('spirits', 0.62, 0); },
    tug: function () { playSample('woof', 1.25, 0.3); [174.61, 146.83, 174.61, 146.83, 174.61, 130.81].forEach(function (f, i) { loud(3, pluck, 2, f, 0.95 + i * 0.2, 0.07, 0.22); }); }
  };
  function anglerAct() {
    var body = coastBody(), now = performance.now(); if (!body || now < anglerUntil) return;
    var pic = body.getAttribute('data-pic'), boat = body.closest('.boatrock'), far = boat.querySelector('.apFar'), near = boat.querySelector('.apNear');
    if (!ANGLER_SOUNDS[pic] || !far || !near) return;
    var LEN = { cap: 5.55, girl: 5.4, gent: 4.6, fox: 5.3, gon: 5, tug: 4 }[pic];
    track('angler_tap', { who: pic }); ANGLER_SOUNDS[pic](); buzz(12);
    // The music steps back a little meanwhile, unless a tune is playing over it already.
    if (!tuneBus && !ended) duckFor(LEN, 0.5);
    if (reduced) { anglerUntil = now + 1500; return; }
    anglerUntil = now + LEN * 1000 + 150;
    var NS = 'http://www.w3.org/2000/svg', made = [], id = 'aa' + (++anglerIds), sin = Math.sin, cos = Math.cos, PI = Math.PI;
    var q = function (c) { return boat.querySelector('.' + c); };
    var place = far.getAttribute('transform'), sea = (22 - +far.getAttribute('data-y')) / +far.getAttribute('data-k');
    // Extra drawings, in the boat's own picture pixels: behind the boat, just behind the person, or in front of it all.
    var add = function (html, where) { var g = document.createElementNS(NS, 'g'); g.setAttribute('transform', place); g.innerHTML = html; var at = where === 'back' ? boat.querySelector('.apBack') : where === 'mid' ? far : near; at.parentNode.insertBefore(g, where === 'back' ? at : at.nextSibling); made.push(g); return g; };
    var many = function (n, f) { var o = ''; for (var i = 0; i < n; i++) o += f(i); return o; };
    /* Timing. ease: 0 to 1, softly. key: from pose to pose, softly. ring: a push that rings out like a spring. bump: up and down again. */
    var ease = function (x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    var key = function (t, k) { for (var i = 1; i < k.length; i++) if (t < k[i][0]) return t <= k[i - 1][0] ? k[i - 1][1] : k[i - 1][1] + (k[i][1] - k[i - 1][1]) * ease((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])); return k[k.length - 1][1]; };
    var ring = function (t, at, amp, every, fade) { return t < at ? 0 : amp * Math.exp(-(t - at) / fade) * sin(2 * PI * (t - at) / every) * ease((LEN - t) / 0.3); };
    var bump = function (t, a, b, c, d) { return ease((t - a) / (b - a)) * (1 - ease((t - c) / (d - c))); };
    // f(t) gives [degrees, across, down, scale x, scale y, opacity]; the part turns around `at`.
    var play = function (el, at, f, from, len) {
      if (!el) return; from = from || 0; len = len || LEN; var fr = [], N = Math.ceil(len * 30);
      for (var i = 0; i <= N; i++) { var p = f(len * i / N, i / N), o = { transform: 'translate(' + (at[0] + (p[1] || 0)).toFixed(2) + 'px,' + (at[1] + (p[2] || 0)).toFixed(2) + 'px) rotate(' + (p[0] || 0).toFixed(2) + 'deg) scale(' + (p[3] === undefined ? 1 : p[3]).toFixed(3) + ',' + (p[4] === undefined ? 1 : p[4]).toFixed(3) + ') translate(' + -at[0] + 'px,' + -at[1] + 'px)' }; if (p[5] !== undefined) o.opacity = +p[5].toFixed(3); fr.push(o); }
      if (len < LEN && !el.closest('.apAll')) el.style.opacity = 0;
      el.animate(fr, { duration: len * 1000, delay: from * 1000 });
    };
    var show = function (el, f) { if (!el) return; var fr = [], N = Math.ceil(LEN * 30); for (var i = 0; i <= N; i++) fr.push({ opacity: +f(LEN * i / N).toFixed(3) }); el.animate(fr, { duration: LEN * 1000 }); };
    var O = [0, 0], hands = [292, 273], NECK = { cap: [190, 236], girl: [200, 208], gent: [180, 212], fox: [238, 250], gon: [150, 184], tug: [165, 240] }[pic];
    var head = function (f) { play(q('apHd'), NECK, f); }, frame = function (f) { play(q('apAll'), hands, f); }, shut = function (f) { show(q('apShut'), f); };
    var glow = function (a, b, c) { return '<defs><radialGradient id="' + id + 'g"><stop offset="0" stop-color="' + a + '"/><stop offset=".35" stop-color="' + b + '" stop-opacity=".7"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient></defs>'; };
    var above = function (html) { return '<clipPath id="' + id + 'w"><path d="M-900-900H2400V' + sea + 'H-900Z"/></clipPath><g clip-path="url(#' + id + 'w)">' + html + '</g>'; };
    var DROP = '<path class="drop" opacity="0" d="M0-15C9-3 11 2 11 6A11 11 0 0 1-11 6C-11 2-9-3 0-15Z" fill="#d7efff" stroke="#7db9ee" stroke-width="2.500"/>', RING = '<ellipse class="rng" opacity="0" rx="100" ry="22" fill="none" stroke="#dfe9ff" stroke-width="7"/>';
    var splash = function (g, x, at, n, wide, high) {
      [].slice.call(g.querySelectorAll('.drop')).slice(0, n).forEach(function (p, i) { var a = (i / (n - 1) - .5) * 2, r = E.rng32(i * 19 + 7), h = high * (.55 + r() * .45) * (1 - a * a * .4), s = .7 + r() * .6; p.classList.remove('drop'); play(p, O, function (t, u) { return [a * 60 * u, x + a * wide * u, sea - 4 * h * u * (1 - u), s, s, Math.min(1, (1 - u) * 5)]; }, at, .75); });
      var e = g.querySelector('.rng'); if (e) { e.classList.remove('rng'); play(e, O, function (t, u) { var v = .25 + 1.3 * (1 - Math.pow(1 - u, 2)); return [0, x, sea, v, v, (1 - u) * .9]; }, at, 1.1); }
    };
    if (pic === 'cap') {
      // An old friend: a whale comes up beside the bow, blows a fountain over him, and sinks away again.
      var W = add('<defs><linearGradient id="' + id + 'b" x2="0" y2="1"><stop offset="0" stop-color="#7db4f5"/><stop offset=".55" stop-color="#4b83d8"/><stop offset="1" stop-color="#2f5db0"/></linearGradient></defs>' + above(
        '<g class="whale"><g class="spout"><path d="M-13 0C-15-70-20-120-34-160C-52-206-98-214-122-176C-128-226-84-262-42-246C-28-280 28-280 42-246C84-262 128-226 122-176C98-214 52-206 34-160C20-120 15-70 13 0Z" fill="#dff3ff" stroke="#7db9ee" stroke-width="6" stroke-linejoin="round"/><path d="M-3-20C-4-90-10-150-24-200M8-60C10-120 18-160 34-196" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/></g>' +
        '<path d="M-226 480V330C-238 150-190 0-20-6C160-10 232 130 236 330V480Z" fill="url(#' + id + 'b)" stroke="#152255" stroke-width="9" stroke-linejoin="round"/><path d="M-222 480V330C-228 250-222 196-206 176C-150 214-60 214 0 330V480Z" fill="#eaf4ff"/><path d="M-196 206C-176 236-168 280-168 330M-150 218C-126 246-116 286-114 330M-104 224C-78 250-64 290-60 330" fill="none" stroke="#a9c6ea" stroke-width="6" stroke-linecap="round"/>' +
        '<path d="M-207 172C-160 210-96 206-62 164" fill="none" stroke="#152255" stroke-width="8" stroke-linecap="round"/><path d="M-120 28C-80 6-20 6 40 22" fill="none" stroke="#c3deff" stroke-width="10" stroke-linecap="round" opacity=".75"/>' +
        '<ellipse cx="-38" cy="172" rx="24" ry="14" fill="#ff9fb0" opacity=".65"/><g class="weye"><ellipse cx="-66" cy="124" rx="17" ry="21" fill="#0f1738"/><circle cx="-72" cy="115" r="7" fill="#fff"/></g><path class="wshut" d="M-88 130Q-66 104-44 130" fill="none" stroke="#0f1738" stroke-width="9" stroke-linecap="round" opacity="0"/></g>') + many(30, function () { return DROP; }) + RING + RING, 'back');
      // Her rise is slow, and she waits a moment before she blows: T(t) is where the story has got to at t seconds.
      var T = function (t) { return t < .25 ? t : t < 1.4 ? .25 + (t - .25) / 1.15 : t < 1.9 ? 1.25 + (t - 1.4) * .2 : t - .55; };
      var up = function (t) { return key(T(t), [[0, 440], [.25, 440], [1.25, -14], [1.55, 0], [3.35, 0], [3.6, -18], [4.5, 450]]) + 5 * sin(t * 3.4) * bump(t, 1.35, 1.8, 3.75, 4.15); };
      play(W.querySelector('.whale'), [0, 330], function (t) { return [key(T(t), [[0, 8], [1.2, -3], [1.7, 0], [3.4, 0], [4.4, 13]]), 885, 244 + up(t), 1, 1]; });
      play(W.querySelector('.spout'), [0, 0], function (t) { var o = key(T(t), [[0, 0], [1.42, 0], [1.72, 1.12], [1.95, .98], [2.7, 1], [3.1, 0]]); return [1.5 * sin(t * 9), 0, 2, .35 + .65 * Math.min(1, o) + .03 * sin(t * 21), Math.max(.001, o * (1 + .04 * sin(t * 17))), o > .02 ? 1 : 0]; });
      show(W.querySelector('.weye'), function (t) { return 1 - bump(T(t), 1.36, 1.42, 2.75, 2.82); }); show(W.querySelector('.wshut'), function (t) { return bump(T(t), 1.36, 1.42, 2.75, 2.82); });
      [].slice.call(W.querySelectorAll('.drop')).slice(16).forEach(function (p, i) { p.classList.remove('drop'); var r = E.rng32(i * 41 + 3), a = (r() - .5) * 2, v = 170 + r() * 190, h = 60 + r() * 70, s = .75 + r() * .6; play(p, O, function (t, u) { return [a * 40, 868 + a * v * u, 30 - 4 * h * u * (1 - u) + 470 * u * u, s, s, Math.min(1, u * 8, (1 - u) * 5)]; }, 2.17 + i * .085, 1.05); });
      splash(W, 1080, .83, 8, 150, 90); splash(W, 1090, 4.55, 10, 190, 120);
      // He turns to look, gets a good soaking, and laughs about it.
      head(function (t) { t = T(t); return [key(t, [[0, 0], [.35, 0], [.8, 9], [1.35, 5], [1.65, -10], [2.05, 7], [2.45, -6], [3.4, -6], [3.8, 8], [4.4, 7], [5, 0]]) + 2.6 * sin(t * 17) * bump(t, 2.4, 2.55, 3.1, 3.4), 0, 3 * sin(t * 17 + 1) * bump(t, 2.4, 2.55, 3.1, 3.4)]; });
      frame(function (t) { t = T(t); return [key(t, [[0, 0], [.5, 0], [.95, 2.5], [1.4, 2], [1.7, -4.5], [2.2, 1], [2.6, -2], [3.4, -2], [3.9, 2], [5, 0]]), 0, 0, 1, 1 + .02 * sin(t * 17) * bump(t, 2.4, 2.55, 3.1, 3.4)]; });
      shut(function (t) { t = T(t); return bump(t, 1.68, 1.74, 3.3, 3.36); });
    } else if (pic === 'girl') {
      // The big flower takes a breath and opens. Its petals dance once and a half around her, then leave with the wind.
      play(q('apBloom'), [290, 158], function (t) { var k = key(t, [[0, 0], [.32, -1], [.52, 1], [.9, .35], [1.3, .5], [3.6, .35], [4.6, 0]]); return [3 * sin(t * 2.1) * bump(t, .5, 1, 4, 5.2) + ring(t, .5, 4, .5, .4), 0, 0, 1 + .13 * k + (k < 0 ? -.16 * k : 0), 1 + .2 * k]; });
      var leaf = '<g class="petal"><path d="M0 40C-20 26-27-2-20-22C-15-36-6-40 0-32C6-40 15-36 20-22C27-2 20 26 0 40Z" fill="#ff8a92" stroke="#c8324c" stroke-width="3.500" stroke-linejoin="round"/><path d="M0 34C-10 20-13 2-10-14M0 34C8 20 11 4 9-10" fill="none" stroke="#ffc0c2" stroke-width="4" stroke-linecap="round"/></g>';
      var behind = add(many(22, function () { return leaf; }), 'mid').querySelectorAll('.petal'), before = add(many(22, function () { return leaf; }), 'front').querySelectorAll('.petal');
      [].slice.call(before).forEach(function (p, i) {
        var r = E.rng32(i * 77 + 5), a0 = i * 2.4, w = r() * 6, s = .62 + r() * .3, dy = (r() - .5) * 46, dr = 1 + (r() - .5) * .16;
        var where = function (u) {
          var a = PI + 3 * PI * Math.max(0, (u - .12) / .6), b = ease(u / .22), c = ease((u - .7) / .3), d = Math.max(0, u - .7) / .3;
          var ox = 590 + 285 * dr * cos(a), y0 = 150 + 330 * ease((u - .1) / .66), oy = y0 + dy + 78 * sin(a);
          var x = (268 + cos(a0) * 112) * (1 - b) + ox * b, y = (92 + sin(a0) * 58 - 70 * sin(PI * Math.min(1, u / .22))) * (1 - b) + oy * b;
          if (u > .72) { a = 4 * PI; x = 590 + 285 * dr; } return [x + d * 420 + d * d * 420, y - 170 * c * (1 - .5 * d) + 22 * sin(u * 16 + w) * c, sin(a) >= -.02 || u > .72 || u < .1];
        };
        var step = function (front) { return function (t, u) { var p = where(u), f = p[2] === front ? 1 : 0; return [u * 520 + w * 57, p[0], p[1], s * ease(.3 + u * 7) * (.3 + .7 * Math.abs(cos(u * 13 + w))), s * ease(.3 + u * 7), f * Math.min(1, u * 14, (1 - u) * 6)]; }; };
        play(p, O, step(true), .42 + i * .05, 3.8); play(behind[i], O, step(false), .42 + i * .05, 3.8);
      });
      var joy = function (t) { return bump(t, .5, 1.1, 4, 5); };
      head(function (t) { return [key(t, [[0, 0], [.3, 4], [.62, -8], [1.1, 0], [5.4, 0]]) + 6.5 * sin((t - 1) * 3.7) * joy(t) * ease((t - .9) / .5), 0, -2.5 * Math.abs(sin((t - 1) * 3.7)) * joy(t)]; });
      frame(function (t) { return [-2.8 * sin((t - 1.12) * 3.7) * joy(t) * ease((t - .9) / .5), 0, 0, 1, 1 + .018 * sin((t - 1) * 7.4) * joy(t) + key(t, [[0, 0], [.32, -.025], [.6, .03], [1, 0]])]; });
      shut(function (t) { return bump(t, .95, 1.02, 3.9, 3.97); });
    } else if (pic === 'gent') {
      // A courteous bow. Then the basket rattles, the lid flies up, and supper is gone.
      play(q('apLid'), [750, 489], function (t) { return [-key(t, [[0, 0], [1.32, 0], [1.4, 5], [1.48, 0], [1.52, 0], [1.59, 6], [1.67, 0], [1.7, 0], [1.77, 7], [1.86, 0], [1.96, 0], [2.14, 66], [2.4, 58], [2.7, 60], [3.02, 0], [3.1, 7], [3.2, 0], [3.26, 2], [3.32, 0]])]; });
      var F = add(above('<g class="fish"><path d="M-58 0C-78-14-100-34-112-36C-104-14-104 14-112 36C-100 34-78 14-58 0ZM-10-30Q8-60 36-48L24-22ZM-6 26Q6 50 28 43L20 20Z" fill="#ff9d3b" stroke="#1c2448" stroke-width="7" stroke-linejoin="round"/><path d="M-72 0Q-20-44 40-30 74-20 80 0 74 20 40 30-20 44-72 0Z" fill="#8fd3ff" stroke="#1c2448" stroke-width="7" stroke-linejoin="round"/><path d="M-50 9Q0 36 42 23 68 14 74 5 20 14-50 9Z" fill="#f3fbff"/><path d="M-30-8Q-22 2-30 12M-10-10Q-2 2-10 14M10-10Q18 2 10 14" fill="none" stroke="#4d9fd8" stroke-width="5" stroke-linecap="round"/><circle cx="52" cy="-7" r="9" fill="#1c2448"/><circle cx="55" cy="-10" r="3.500" fill="#fff"/></g>') + many(9, function () { return DROP; }) + RING, 'back');
      play(F.querySelector('.fish'), O, function (t, u) { var h = 1290, vx = 316, dx = sea + 80 - 545, y = 545 + dx * u - 4 * 330 * u * (1 - u) * 1.75; return [Math.atan2(dx - 4 * 577 * (1 - 2 * u), vx) * 57.3 + 7 * sin(u * 26), 852 + vx * u, y, .95, .95, 1]; }, 2.02, 1.32);
      splash(F, 1160, 3.22, 9, 110, 130);
      head(function (t) { return [key(t, [[0, 0], [.42, 11], [.85, 11], [1.3, 0], [1.6, 3], [1.95, 2], [2.12, -12], [2.6, -8], [3.2, 9], [3.6, 7], [4.6, 0]])]; });
      frame(function (t) { return [key(t, [[0, 0], [.42, 5], [.85, 5], [1.35, 0], [1.95, 0], [2.12, -4], [2.7, -2.5], [3.25, 3], [3.7, 2], [4.6, 0]]), 0, 0, 1, 1 + ring(t, 2.02, .03, .3, .25)]; });
      // The cap follows a moment later than the head; there is hair under it.
      play(q('apCap'), [78, 108], function (t) { return [key(t, [[0, 0], [.2, -2], [.56, 6], [.9, 6], [1.4, 0], [2.02, 0], [2.18, -7], [2.42, 2], [2.6, 0]]), 0, key(t, [[2, 0], [2.17, -15], [2.38, 1], [2.55, 0]])]; });
      play(q('apLip'), [212, 176], function (t) { var a = bump(t, 3.45, 3.55, 4.05, 4.25) + .8 * bump(t, 1.38, 1.44, 1.8, 1.9); return [7 * sin(t * 27) * a, 0, 0, 1 + .06 * a, 1 + .06 * a]; });
      shut(function (t) { return bump(t, .36, .42, .92, .98) + bump(t, 3.72, 3.77, 3.86, 3.91); });
    } else if (pic === 'fox') {
      // A firefly slips out of the jar and settles on one ear, then the other, then the nose... until the sneeze.
      var B = add(glow('#fffbd0', '#ffd84a', '#ffb52e') + '<circle class="halo" cx="300" cy="300" r="230" fill="url(#' + id + 'g)" opacity="0"/>', 'back');
      show(B.querySelector('.halo'), function (t) { return .75 * bump(t, 0, .25, .5, 1) + .95 * bump(t, 4.35, 4.6, 4.8, 5.3); });
      var stop = [[0, 300, 318], [.18, 300, 300], [.6, 420, 60], [.95, 552, 104], [1.34, 552, 104], [1.62, 650, 10], [1.95, 738, 112], [2.34, 738, 112], [2.6, 830, 190], [2.86, 760, 285], [3.05, 676, 300], [3.5, 676, 300], [3.78, 900, 60], [4.1, 640, -40], [4.4, 360, 120], [4.62, 300, 300], [5.3, 300, 312]];
      var pos = function (t, k) { for (var i = 1; i < stop.length - 1; i++) if (t < stop[i][0]) break; var a = stop[Math.max(0, i - 2)], b = stop[i - 1], c = stop[i], d = stop[Math.min(stop.length - 1, i + 1)], u = Math.max(0, Math.min(1, (t - b[0]) / (c[0] - b[0]))); var m1 = (c[k] - a[k]) / Math.max(.01, c[0] - a[0]) * (c[0] - b[0]), m2 = (d[k] - b[k]) / Math.max(.01, d[0] - b[0]) * (c[0] - b[0]); if (b[k] === c[k]) return b[k]; if (a[k] === b[k] && a !== b) m1 = 0; if (c[k] === d[k]) m2 = 0; return (2 * u * u * u - 3 * u * u + 1) * b[k] + (u * u * u - 2 * u * u + u) * m1 + (3 * u * u - 2 * u * u * u) * c[k] + (u * u * u - u * u) * m2; };
      var rest = function (t) { return bump(t, .85, .98, 1.3, 1.38) + bump(t, 1.86, 1.98, 2.3, 2.38) + bump(t, 2.95, 3.08, 3.46, 3.5); };
      var G = add('<g class="bug"><circle r="62" fill="url(#' + id + 'g)"/><g class="wing"><ellipse cx="-13" cy="-15" rx="8" ry="16" transform="rotate(-32 -13 -15)" fill="#fff" opacity=".85"/><ellipse cx="13" cy="-15" rx="8" ry="16" transform="rotate(32 13 -15)" fill="#fff" opacity=".85"/></g><ellipse rx="10" ry="14" fill="#5a3517" stroke="#2b1608" stroke-width="3"/><ellipse cy="7" rx="9" ry="9" fill="#fff3a0"/></g>' +
        '<g class="puff"><path d="M-20 0C-34-6-34-26-16-28C-10-46 18-46 22-28C42-30 46-4 28 0C22 14-12 14-20 0Z" fill="#f3f8ff" opacity=".9"/></g><g class="puff"><path d="M-20 0C-34-6-34-26-16-28C-10-46 18-46 22-28C42-30 46-4 28 0C22 14-12 14-20 0Z" fill="#f3f8ff" opacity=".9"/></g>' +
        many(9, function (i) { return '<g class="lf"><path d="M0 36Q-30 8 0-36Q30 8 0 36Z" fill="' + ['#7fae45', '#e2a740', '#6b973a'][i % 3] + '" stroke="#33491c" stroke-width="4" stroke-linejoin="round"/><path d="M0 46V-20M0 14l11-10M0 2l-10-10" stroke="#33491c" stroke-width="3.500" fill="none" stroke-linecap="round"/></g>'; }), 'front');
      play(G.querySelector('.bug'), O, function (t) { var f = 1 - rest(t); return [12 * sin(t * 7) * f, pos(t, 1) + 9 * sin(t * 11) * f, pos(t, 2) + 9 * cos(t * 13) * f, .95, .95, bump(t, .04, .16, 4.55, 4.66) * (.86 + .14 * sin(t * 16))]; });
      play(G.querySelector('.wing'), O, function (t) { return [0, 0, 0, 1 - (.45 * Math.abs(sin(t * 40))) * (1 - rest(t)), 1]; });
      // Ears: each one listens for the firefly, sinks under it, and flicks it off.
      var hear = function (t) { return bump(t, .05, .4, 2.7, 3); };
      var ear = function (c, f) {
        var el = q(c), w = +el.getAttribute('data-w'), fr = [], N = Math.ceil(LEN * 40), z = ANGLER_EARS.indexOf(0);
        for (var i = 0; i <= N; i++) { var a = f(LEN * i / N), k = 0; ANGLER_EARS.forEach(function (x, n) { if (Math.abs(x - a) < Math.abs(ANGLER_EARS[k] - a)) k = n; }); fr.push({ transform: 'translateX(' + (z - k) * w + 'px)', easing: 'step-end' }); }
        el.animate(fr, { duration: LEN * 1000 });
      };
      // Below 0 the ear turns out, above 0 it leans in.
      ear('ap-ear1', function (t) { return key(t, [[0, 0], [.3, -13], [.7, -7], [.92, 0], [1.02, 11], [1.24, 14], [1.34, -34], [1.5, 6], [1.66, -5], [1.82, 0], [2.02, 8], [2.4, 7], [2.7, 0], [3.05, -14], [3.46, -44], [3.58, 24], [3.78, -14], [3.96, 7], [4.12, -3], [4.26, 0], [4.45, -10], [4.6, 3], [4.75, 0]]) + 6 * sin(t * 44) * bump(t, 1, 1.06, 1.18, 1.26); });
      ear('ap-ear2', function (t) { return key(t, [[0, 0], [.35, 11], [.9, 12], [1.4, 5], [1.7, -6], [1.94, 0], [2.03, 11], [2.24, 14], [2.34, -34], [2.5, 6], [2.66, -5], [2.8, 0], [3.05, -14], [3.46, -44], [3.6, 24], [3.8, -14], [3.98, 7], [4.14, -3], [4.28, 0], [4.55, -10], [4.7, 3], [4.85, 0]]) + 6 * sin(t * 44) * bump(t, 2, 2.06, 2.18, 2.26); });
      head(function (t) { return [key(t, [[0, 0], [.35, -5], [.95, -6], [1.3, -4], [1.42, -8], [1.7, 0], [2.02, 6], [2.3, 5], [2.42, 9], [2.75, 2], [3.05, -2], [3.48, -13], [3.57, 14], [3.8, 5], [4.1, 0], [4.45, -5], [4.9, -4], [5.3, 0]]) + 1.2 * sin(t * 38) * bump(t, 3.15, 3.4, 3.46, 3.5), 0, key(t, [[3, 0], [3.48, -5], [3.57, 9], [3.85, 0]])]; });
      frame(function (t) { return [key(t, [[0, 0], [3, 0], [3.48, -3], [3.6, 1.2], [3.95, 0]]), 0, 0, 1, key(t, [[0, 1], [3, 1], [3.48, 1.04], [3.58, .95], [3.8, 1.015], [4, 1]])]; });
      show(q('apTight'), function (t) { return bump(t, 3.2, 3.25, 3.86, 3.92); }); show(q('apJoy'), function (t) { return bump(t, 4.3, 4.36, 5.05, 5.12); }); show(q('apShut'), function (t) { return bump(t, 3.2, 3.25, 3.86, 3.92) + bump(t, 4.3, 4.36, 5.05, 5.12); });
      G.querySelectorAll('.puff').forEach(function (p, i) { play(p, O, function (t, u) { var v = .5 + 1.5 * Math.sqrt(u); return [i ? 20 : -12, 720 + 210 * Math.sqrt(u) + i * 30, 345 + (i ? 46 : -14) * u, v, v, (1 - u) * .85]; }, 3.52 + i * .05, .7); });
      G.querySelectorAll('.lf').forEach(function (p, i) { var r = E.rng32(i * 31 + 9), x = [150, 215, 290, 340, 400, 60, 110, 250, 370][i], y = [60, 45, 20, 70, 85, 250, 110, 80, 60][i], w = 30 + r() * 130, ph = r() * 6, s = .65 + r() * .3; play(p, O, function (t, u) { return [cos(u * 9 + ph) * 60 + ph * 30, x + w * u + sin(u * 9 + ph) * 48, y + 520 * u * (.45 + .55 * u), s * (.55 + .45 * Math.abs(cos(u * 8 + ph))), s, Math.min(1, u * 9, (1 - u) * 4)]; }, 3.55 + (i % 4) * .06, 1.55); });
    } else if (pic === 'gon') {
      // Eyes open in the dark of the hood, the lantern turns cold, and the spirits of the lake rise past him.
      var C = add(glow('#d6fbff', '#58cfff', '#2f7dff') + '<circle class="halo" cx="324" cy="215" r="290" fill="url(#' + id + 'g)" opacity="0"/>', 'back');
      var cold = function (t) { return bump(t, .3, .9, 3.9, 4.6) * (.93 + .07 * sin(t * 9)); };
      show(C.querySelector('.halo'), cold); show(q('apBack'), function (t) { return 1 - cold(t); });
      var L = add('<g class="glass" opacity="0"><path d="M266 170H381L364 260H285Z" fill="#8deaff"/><path d="M303 170L307 260M344 170L340 260" stroke="#3f7fae" stroke-width="5" opacity=".6"/><ellipse cx="325" cy="218" rx="17" ry="24" fill="#f4feff"/></g>', 'mid'); show(L.querySelector('.glass'), function (t) { return cold(t) * .86; });
      var wisp = '<g class="soul"><circle r="86" cy="2" fill="url(#' + id + 'g)" opacity=".75"/><path d="M0 36C-22 36-35 20-35 0C-35-26-15-36-19-68C3-56 11-44 13-33C21-41 22-49 19-59C36-40 35-15 35 0C35 20 22 36 0 36Z" fill="#c9f5ff" stroke="#7fdcff" stroke-width="3" stroke-linejoin="round"/><path d="M0 28C-14 28-24 17-24 2C-24-10-16-18-14-28C0-16 24-12 24 4C24 18 14 28 0 28Z" fill="#fff" opacity=".7"/><ellipse cx="-11" cy="3" rx="5" ry="8" fill="#17305e"/><ellipse cx="11" cy="3" rx="5" ry="8" fill="#17305e"/></g>';
      var S1 = add(many(7, function () { return wisp; }), 'mid').querySelectorAll('.soul'), S2 = add(glow('#d6fbff', '#58cfff', '#2f7dff') + many(6, function () { return wisp; }) + many(9, function () { return '<path class="star" d="M0-24C3-7 7-3 24 0C7 3 3 7 0 24C-3 7-7 3-24 0C-7-3-3-7 0-24Z" fill="#ffe9a8"/>'; }), 'front');
      var rise = function (p, x, from, ph, s) { play(p, O, function (t, u) { return [9 * cos(u * 7 + ph), x + sin(u * 7 + ph) * 44, 500 - 560 * (.8 * u + .2 * u * u), s * (.55 + .45 * ease(u * 3)), s * (.55 + .45 * ease(u * 3)) * (1 + .05 * sin(u * 24)), ease(u * 6) * ease((1 - u) * 3.2)]; }, from, 2.9); };
      // Some rise behind him and some before the boat, big and small, one after the other.
      [[470, .7, 0, .95], [810, 1, 2, 1.05], [970, 1.55, 4, .8], [640, 1.35, 5, .6], [400, 1.8, 3, .62], [890, 1.95, 1, .55], [560, 2.05, 6, .85]].forEach(function (k, i) { rise(S1[i], k[0], k[1], k[2], k[3]); });
      [[205, 1.3, 1, .95], [1085, .85, 3, .8], [90, .95, 5, .6], [1010, 2, 0, .95], [310, 2.05, 2, .58], [1160, 1.6, 4, .55]].forEach(function (k, i) { rise(S2.querySelectorAll('.soul')[i], k[0], k[1], k[2], k[3]); });
      S2.querySelectorAll('.star').forEach(function (p, i) { var r = E.rng32(i * 13 + 3), x = 90 + i * 118, y = 60 + r() * 330; play(p, O, function (t, u) { var s = sin(u * PI); return [u * 60, x, y - 46 * u, s, s, s]; }, .8 + (i * 4 % 9) * .27, 1.5); });
      play(q('apEyes'), [196, 111], function (t) { var o = key(t, [[0, .02], [.55, .02], [.85, 1], [1.95, 1], [2.02, .06], [2.1, 1], [2.24, 1], [2.31, .06], [2.4, 1], [3.95, 1], [4.2, .02]]); return [0, 0, 0, 1, o, bump(t, .5, .62, 4.08, 4.2)]; });
      head(function (t) { return [key(t, [[0, 0], [.45, 6], [.95, -7], [1.9, -7], [2.6, 5], [3.7, 5], [4.6, 0]])]; });
      frame(function (t) { return [key(t, [[0, 0], [.95, -3], [3.6, -3], [4.7, 0]]), 0, 0, 1, key(t, [[0, 1], [.4, .985], [1, 1.045], [3.6, 1.045], [4.7, 1]])]; });
    } else {
      // The dog has something to say, and the boatman finds it very funny.
      var barks = [.33, 1.14], each = function (t, f) { return barks.reduce(function (n, b) { return n + f(t - b); }, 0); };
      var hop = function (d) { return d < -.12 || d > .3 ? 0 : d < 0 ? -.35 * sin((d + .12) / .12 * PI) : sin(d / .3 * PI); };
      var yap = function (d) { return d < -.02 || d > .29 ? 0 : d < .05 ? ease((d + .02) / .07) : 1 - ease((d - .16) / .13); };
      play(q('apDog'), [940, 582], function (t) { var h = each(t, hop); return [2 * sin(t * 9) * bump(t, 2.6, 2.8, 3.4, 3.8), 0, h > 0 ? -20 * h : 0, 1 - .035 * h, 1 + .06 * h]; });
      play(q('apPup'), [955, 512], function (t) { return [-9 * each(t, yap) + key(t, [[0, 0], [.2, 2], [.33, 0], [2.55, 0], [2.8, 9], [3.3, 9], [3.8, 0]]), 0, -3 * each(t, yap)]; });
      play(q('apMouth'), [994, 488], function (t) { var o = Math.min(1, each(t, yap)); return [0, 0, 0, .8 + .2 * o, .25 + .75 * o, o > .08 ? 1 : 0]; });
      play(q('apTail'), [851, 581], function (t) { return [-14 + 22 * sin(t * 24) * bump(t, .1, .4, 3.3, 3.9) + 14 * (1 - bump(t, 0, .2, 3.6, 3.9)), 0, -6 * bump(t, 0, .2, 3.6, 3.9), 1.12, 1.12]; });
      var K = add(many(4, function () { return '<path class="woof" d="M0-26 24-46M10 0H44M0 26 24 46" stroke="#fff6d8" stroke-width="10" stroke-linecap="round" fill="none"/>'; }) + many(7, function (i) { return '<g class="smk"><path d="M-46 16C-66 8-62-24-38-24C-34-52 12-56 22-34C50-40 68-6 46 14C40 36 8 38 0 26C-12 38-40 34-46 16Z" fill="' + (i % 2 ? '#dbe5f4' : '#c3d1e8') + '"/><path d="M-34-4C-32-22-14-30 0-24" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/></g>'; }), 'front');
      K.querySelectorAll('.woof').forEach(function (p, i) { play(p, O, function (t, u) { var s = .55 + .6 * Math.sqrt(u); return [-10, 1070 + 34 * u, 462 - 18 * u, s, s, Math.min(1, u * 10, (1 - u) * 2.5)]; }, barks[i], .3); });
      K.querySelectorAll('.smk').forEach(function (p, i) { var d = i % 2 ? 1 : -1; play(p, O, function (t, u) { var s = .4 + 1.15 * Math.sqrt(u); return [d * 26 * u, 400 + d * 24 * sin(u * 4) - 80 * u, 88 - 330 * Math.pow(u, .8), s, s, Math.min(1, u * 7) * ease((1 - u) * 1.8) * .92]; }, .15 + i * .32, 1.75); });
      // A belly laugh: head back, eyes shut, shoulders going.
      var ha = function (t) { return bump(t, .85, 1.1, 2.7, 3.1); };
      head(function (t) { return [key(t, [[0, 0], [.35, 0], [.6, 7], [.9, 5], [1.15, -7], [2.6, -7], [3.1, 5], [3.5, 4], [4, 0]]) + 2.4 * sin(t * 18) * ha(t), 0, -3 * Math.abs(sin(t * 9)) * ha(t)]; });
      frame(function (t) { return [key(t, [[0, 0], [.9, 0], [1.2, -3], [2.6, -3], [3.2, 0]]), 0, 0, 1, 1 + .024 * sin(t * 18 + 1) * ha(t)]; });
      shut(function (t) { return bump(t, 1, 1.06, 2.85, 2.92); });
    }
    var bubbles = boat.querySelectorAll('.bubble'); bubbles.forEach(function (b) { b.style.visibility = 'hidden'; });
    setTimeout(function () { made.forEach(function (g) { g.remove(); }); bubbles.forEach(function (b) { b.style.visibility = ''; }); }, LEN * 1000 + 40);
  }
  function flagPlay(i) {
    if (i >= 100) { (i === 105 ? anglerAct : i === 100 ? guardWake : i === 101 ? sniperShot : i === 102 ? slingPlay : i === 103 ? wheelPlay : vanePlay)(); return; }
    var el = pitchFlags()[i], now = performance.now(); if (!el || now < flagBusy) return;
    flagBusy = now + (reduced ? 700 : 1500);
    var side = i ? 1 : -1, layer = flagLayer();
    track('pitch_flag', {});
    var twang = function (loud) { [146.8, 220, 164.8, 246.94, 185].forEach(function (f, q) { pluck(f, q * 0.055, loud / (1 + q * 0.35), 0.28); }); };
    if (reduced) { flagBoing(el, side, 12); twang(0.1); return; }
    var top = flagTaps % 2 === 1, goal = flagTaps % 3 === 2, nth = flagTaps++, a = flagFoot(el, layer), l = layer.getBoundingClientRect(), size = Math.max(18, a.tall * 0.38), T = top ? 560 : 640;
    // Where the ball's edge meets the pole, and where it comes in from (just off the screen).
    var hx = a.x - side * (size / 2 + a.tall * 0.025), hy = a.y - a.tall * (top ? 0.72 : 0.58);
    var sx = top ? hx - side * Math.min(scrW() * 0.4, a.tall * 3.4) : (i ? -size : scrW() + size) - l.left, sy = top ? -size - l.top : hy - a.tall * 0.3, high = top ? 0 : Math.min((hy + l.top) * 0.5, Math.abs(hx - sx) * 0.2);
    var out = document.createElement('div'); out.className = 'pcorner'; out.style.cssText = 'left:' + (-size / 2) + 'px;top:' + (-size / 2) + 'px;width:' + size + 'px;height:' + size + 'px';
    out.innerHTML = '<svg viewBox="-20 -20 40 40"><circle r="18" fill="#fdfdf8" stroke="#23252f" stroke-width="1.8"/><path d="M0-7.4 7-2.3 4.4 6H-4.4L-7-2.3ZM-6-17.6 0-13.6 6-17.6 3-18.6H-3ZM17.9-5 12.8-4.4 14 3 17.4 5.6ZM-17.9-5-12.8-4.4-14 3-17.4 5.6ZM8.6 11 13.4 9.4 12 13.6 6.6 16.8ZM-8.6 11-13.4 9.4-12 13.6-6.6 16.8Z" fill="#23252f"/><path d="M0-7.4V-13.6M7-2.3 12.8-4.4M4.4 6 8.6 11M-4.4 6-8.6 11M-7-2.3-12.8-4.4" stroke="#6d7180" stroke-width="1.5"/></svg>';
    layer.appendChild(out);
    var fr = [];
    for (var q = 0; q <= 20; q++) { var u = q / 20; fr.push({ transform: 'translate(' + (sx + (hx - sx) * u).toFixed(1) + 'px,' + (sy + (hy - sy) * u - high * 4 * u * (1 - u)).toFixed(1) + 'px) rotate(' + (side * 720 * u).toFixed(0) + 'deg) scale(' + (1.7 - 0.7 * u).toFixed(3) + ')' }); }
    pluck(98, 0, 0.13, 0.18); pluck(65.4, 0, 0.12, 0.22);
    out.animate(fr, { duration: T, fill: 'both' }).onfinish = function () {
      if (!out.isConnected || !el.isConnected) { out.remove(); return; }
      flagBoing(el, side, goal ? 32 : 25); twang(goal ? 0.16 : 0.13);
      // Off the pole it drops to the grass, bounces and rolls away.
      var g = a.y - size / 2, back = [];
      for (var n = 0; n <= 32; n++) {
        var u = n / 32, y = u < 0.28 ? hy + (g - hy) * Math.pow(u / 0.28, 2) - a.tall * 0.35 * Math.sin(u / 0.28 * Math.PI) : u < 0.58 ? g - a.tall * 0.34 * Math.sin((u - 0.28) / 0.3 * Math.PI) : u < 0.76 ? g - a.tall * 0.11 * Math.sin((u - 0.58) / 0.18 * Math.PI) : g;
        back.push({ transform: 'translate(' + (hx - side * a.tall * 2.5 * (1 - Math.pow(1 - u, 1.6))).toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + (side * 720 - side * 640 * u).toFixed(0) + 'deg)', opacity: u < 0.82 ? 1 : (1 - u) / 0.18 });
      }
      out.animate(back, { duration: 1500, fill: 'both' }).onfinish = function () { out.remove(); };
      if (goal) {
        flagConfetti(layer, a, 46, 2.4); flagShout(layer, a, 'GOOOAL!', '#ffd23f', side);
        [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach(function (f, m) { pluck(f, 0.12 + m * 0.11, 0.07, 0.7); });
      } else { flagConfetti(layer, a, 9, 1.8); flagShout(layer, a, nth % 3 ? 'OL\u00c9!' : 'SHOOT!', nth % 3 ? '#ff8a5c' : '#ffffff', side); }
    };
  }
  (function () {
    var down = null;
    document.addEventListener('pointerdown', function (ev) {
      // Looked up now: by the time of the click, an arrow that was tapped has already left.
      var arrow = false; try { arrow = ev.target.id === 'board' && !document.body.classList.contains('bgfocus') && !!(current && current.level && state) && arrowAt(ev.clientX, ev.clientY) !== -1; } catch (e) {}
      down = [ev.clientX, ev.clientY, arrow];
    }, true);
    document.addEventListener('click', function (ev) {
      if ((activeScene !== 'pitch' && activeScene !== 'prison' && activeScene !== 'farm' && activeScene !== 'fair' && !coastBody()) || !down || Math.hypot(ev.clientX - down[0], ev.clientY - down[1]) > 12 || $('sheetHost').firstChild) return;
      if (ev.target.closest && ev.target.closest('button,a,input,select,label,.chip,#sheetHost')) return;
      var i = flagAt(ev.clientX, ev.clientY); if (i < 0) return;
      // An arrow under the finger is a move, not a flag.
      if (down[2]) return;
      flagPlay(i);
    });
  })();
  // A scene is built again when the screen changes size, which on an iPhone is every time the address bar slides in or
  // out. Its animations then carry on from where they were instead of all jumping back to the start.
  function keepSceneTime(bg, season) {
    var tl = document.timeline, now = tl && tl.currentTime, b = bg.getBoundingClientRect();
    bg._box = b.width + 'x' + b.height;
    if (now === null || now === undefined || !bg.getAnimations) return;
    if (bg._season !== season) { bg._season = season; bg._t0 = now; return; }
    try {
      bg.getAnimations({ subtree: true }).forEach(function (a) { if (a.effect && a.effect.getTiming().iterations === Infinity) a.startTime = bg._t0; });
      bg.querySelectorAll('svg').forEach(function (v) { if (v.querySelector('animate')) v.setCurrentTime((now - bg._t0) / 1000); });
    } catch (e) {}
  }
  function bakeLayers(bg, season) {
    bg.innerHTML = seasonScene(season);
    var src = bg.querySelector('svg');
    if (!src || window.unwindNoBake) return;
    bg.classList.add('baking');
    var inv = src.getScreenCTM().inverse(), box = bg.getBoundingClientRect(), scale = Math.abs(src.getScreenCTM().a) || 1;
    var chunks = [], last = null, stars = null;
    Array.prototype.slice.call(src.children).forEach(function (el) {
      var defs = el.tagName.toLowerCase() === 'defs';
      var mover = !defs && el.matches(SCENE_MOVERS) ? el.getAttribute('class') : '';
      var inner = !defs && !mover && el.querySelector(SCENE_MOVERS);
      if (defs) { chunks.unshift({ defs: true, els: [el] }); return; }
      // Stars never overlap, so a run of them shares one layer per twinkle timing.
      if (mover.indexOf('twinkle') === 0) {
        if (!stars) stars = {};
        if (stars[mover]) { stars[mover].els.push(el); return; }
        last = stars[mover] = { cls: mover, inner: false, els: [el] };
        chunks.push(last);
        return;
      }
      stars = null;
      if (last && !inner && !last.inner && last.cls === mover && !mover) { last.els.push(el); return; }
      last = { cls: mover, inner: !!inner, els: [el] };
      chunks.push(last);
    });
    var made = document.createDocumentFragment();
    chunks.forEach(function (c) {
      var root = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      root.setAttribute('aria-hidden', 'true');
      if (c.defs) {
        root.setAttribute('style', 'position:absolute;width:0;height:0');
        root.appendChild(c.els[0].cloneNode(true)); made.appendChild(root); return;
      }
      var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      c.els.forEach(function (el) { var r = el.getBoundingClientRect(); if (!r.width && !r.height) return; x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom); });
      if (x0 === Infinity) return;
      x0 = Math.floor(x0) - 1; y0 = Math.floor(y0) - 1; x1 = Math.ceil(x1) + 1; y1 = Math.ceil(y1) + 1;
      var a = new DOMPoint(x0, y0).matrixTransform(inv), b = new DOMPoint(x1, y1).matrixTransform(inv);
      root.setAttribute('viewBox', [a.x, a.y, b.x - a.x, b.y - a.y].join(' '));
      root.setAttribute('preserveAspectRatio', 'none');
      root.setAttribute('style', 'position:absolute;inset:auto;overflow:visible;left:' + (x0 - box.left) + 'px;top:' + (y0 - box.top) + 'px;width:' + (x1 - x0) + 'px;height:' + (y1 - y0) + 'px;--s:' + scale.toFixed(3));
      if (c.cls) { root.setAttribute('class', 'mover ' + c.cls); root.style.cssText += ';' + (c.els[0].getAttribute('style') || ''); }
      c.els.forEach(function (el) { var copy = el.cloneNode(true); if (c.cls) { copy.removeAttribute('class'); copy.removeAttribute('style'); } root.appendChild(copy); });
      made.appendChild(root);
    });
    bg.innerHTML = '';
    // A picture wider than the screen (phones): the whole scene drifts slowly from one side to the other and back.
    var over = src.hasAttribute('data-pan') ? Math.round(src.viewBox.baseVal.width * scale - box.width) : 0;
    if (over > 4) {
      var pan = document.createElement('div');
      pan.className = 'ppan'; pan.style.cssText = '--pan:' + (-over) + 'px;animation-duration:' + Math.max(30, Math.round(over / 12)) + 's';
      pan.appendChild(made); bg.appendChild(pan);
    } else bg.appendChild(made);
    bg.classList.remove('baking');
    keepSceneTime(bg, season);
  }
  var bakeTimer = 0;
  window.addEventListener('resize', function () {
    clearTimeout(bakeTimer);
    bakeTimer = setTimeout(function () { var bg = $('seasonBg'), k = bg.getAttribute('data-season'); if (!k || bg.hidden) return; var b = bg.getBoundingClientRect(); if (bg._box !== b.width + 'x' + b.height) bakeScene(bg, k); }, 180);
    var pv = document.querySelector('.bgpreview'); if (pv) setTimeout(function () { if (pv.isConnected) bakeScene(pv, pv.getAttribute('data-season')); }, 180);
  });
  function seededRows(n, seed, make) {
    var r = E.rng32(seed), out = '';
    for (var i = 0; i < n; i++) out += make(r, i);
    return out;
  }
  function svgWrap(inner) { return '<svg viewBox="0 0 1000 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' + inner + '</svg>'; }
  function gradient(id, stops, horizontal) {
    return '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (horizontal ? 1 : 0) + '" y2="' + (horizontal ? 0 : 1) + '">' + stops.map(function (st) { return '<stop offset="' + st[0] + '" stop-color="' + st[1] + '"/>'; }).join('') + '</linearGradient>';
  }
  function cloud(x, y, k, o) { return '<g class="drift' + (x % 2 ? ' b' : '') + '" opacity="' + (o || 0.9) + '"><g transform="translate(' + x + ' ' + y + ') scale(' + k + ')" fill="#fff"><ellipse cx="0" cy="0" rx="46" ry="15"/><circle cx="-16" cy="-10" r="16"/><circle cx="10" cy="-15" r="21"/><circle cx="32" cy="-6" r="13"/></g></g>'; }
  // The intro's coast at night: stars, the moon and its trail on the water, a headland with a lighthouse, and a
  // fisherman in his little boat, rocking on the swell.
  /* The lighthouse, shared by the coast background and the intro. Its base is at (0, 0) and it stands about
     110 units tall; the stone base reaches 14 units below the ground line so it sits firmly in the hill.
     The lamp's centre is at (0, -85). Every part overlaps the one below it, so nothing floats. */
  function lighthouseArt() {
    return '<path d="M-17 14 V1 Q-17 -3 -13 -3 H13 Q17 -3 17 1 V14 Z" fill="#4a4f78"/><path d="M-17 2 H17" stroke="#5d6390" stroke-width="2"/>' +
      // The tower, slightly tapered, with two red bands and a little door and window.
      '<path d="M-12.5 0 L-8.5 -76 H8.5 L12.5 0 Z" fill="#e9e4f4"/><path d="M-12.5 0 L-8.5 -76 H-4 L-6 0 Z" fill="#d3cde6"/>' +
      '<path d="M-11.6 -16 L-11.1 -26 H11.1 L11.6 -16 Z M-10.2 -44 L-9.7 -54 H9.7 L10.2 -44 Z" fill="#c0394b"/>' +
      '<path d="M-3 0 V-8 Q0 -11 3 -8 V0 Z" fill="#3a3f66"/><rect x="-2" y="-38" width="4" height="6" rx="2" fill="#ffd27a"/>' +
      // The gallery: a dark walkway with a railing, wider than the tower top it rests on.
      '<rect x="-14" y="-79" width="28" height="4.5" rx="1.5" fill="#3a3f66"/>' +
      '<path d="M-13 -79 V-84 M-6.5 -79 V-84 M0 -79 V-84 M6.5 -79 V-84 M13 -79 V-84 M-13.5 -84 H13.5" stroke="#3a3f66" stroke-width="1.4" stroke-linecap="round"/>' +
      // The lamp room: glass with dark frames, sitting on the gallery.
      '<rect x="-8.5" y="-93" width="17" height="15" rx="1.5" fill="#3a3f66"/><rect x="-6.5" y="-91.5" width="13" height="12" rx="1" fill="#ffe9a8"/>' +
      '<path d="M-2.2 -91.5 V-79.5 M2.2 -91.5 V-79.5" stroke="#d9b867" stroke-width="1"/>' +
      // A rounded red roof with a small vent ball on top, overlapping the lamp room.
      '<path d="M-11 -92 Q-10 -101 0 -104 Q10 -101 11 -92 Z" fill="#c0394b"/><rect x="-11.5" y="-93.5" width="23" height="3" rx="1.5" fill="#9e2c3c"/>' +
      '<circle cy="-106" r="2.2" fill="#9e2c3c"/>';
  }
  var lighthouseImg = null;
  function lighthouseImage() {
    if (!lighthouseImg) { lighthouseImg = new Image(); lighthouseImg.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -110 40 126" width="160" height="504">' + lighthouseArt() + '</svg>'); }
    return lighthouseImg;
  }
  /* Fish leaping out of the sea at night, in several spots. Each fish has its own place in a 16-second cycle, so one
     or two jump at a time. A ring spreads where it leaves the water and where it dives back in. */
  function coastFish() {
    var spots = [[110, 556, 1, 0], [250, 520, -1, 2.6], [232, 606, 1, 5.0], [660, 548, -1, 5.3], [858, 528, 1, 8.1], [905, 642, -1, 10.6], [190, 690, 1, 12.9], [770, 600, 1, 13.2]];
    var fish = 'M-11 0 Q-4 -6 7 -3.2 Q11 -2 12 0 Q11 2 7 3.2 Q-4 6 -11 0 Z M-10 0 L-17 -5 L-15.5 0 L-17 5 Z M-1 -4.4 L3 -8 L5 -3.8 Z';
    return spots.map(function (f) {
      var x = f[0], y = f[1], dir = f[2], k = (0.55 + (y - 490) / 300).toFixed(2), d = f[3], span = 56 * k;
      var ring = function (rx, dl) { return '<ellipse class="fring" style="animation-delay:' + dl.toFixed(2) + 's" cx="' + rx.toFixed(1) + '" cy="' + y + '" rx="' + (14 * k).toFixed(1) + '" ry="' + (4 * k).toFixed(1) + '" fill="none" stroke="#c4d0ff" stroke-width="1.6"/>'; };
      return ring(x, -d) + ring(x + dir * span, -d + 1.12) +
        '<g class="fishj' + (dir < 0 ? ' l' : '') + '" style="animation-delay:' + (-d).toFixed(2) + 's;--k:' + k + '"><path transform="translate(' + x + ' ' + y + ') scale(' + (dir * k) + ' ' + k + ')" d="' + fish + '" fill="#05081c"/></g>';
    }).join('');
  }
  // The pitch without its painting (no bg folder, or offline): plain sky, hills and mown grass.
  function pitchDrawn() {
    var mown = ''; for (var i = 0; i < 6; i++) mown += '<path d="M' + (i * 180 - 40) + ' 800L' + (440 + i * 22) + ' 420h22L' + (i * 180 + 50) + ' 800Z" fill="#fff" opacity=".1"/>';
    return svgWrap('<defs>' + gradient('pitS', [[0, '#3aa6ff'], [1, '#c4ecff']]) + gradient('pitG', [[0, '#9ad94a'], [1, '#6fbf3a']]) + '</defs><rect width="1000" height="440" fill="url(#pitS)"/>' + cloud(180, 120, 1.2) + cloud(721, 90, 1) +
      '<path d="M0 420Q250 330 520 410T1000 380V460H0Z" fill="#7cc98a"/><rect y="420" width="1000" height="380" fill="url(#pitG)"/>' + mown + '<ellipse cx="500" cy="540" rx="190" ry="40" fill="none" stroke="#fff" stroke-width="5" opacity=".7"/>');
  }
  function coastScene() {
    var who = ANGLERS[skinOf('coast')], tackle = anglerTackle(who, skinOf('coast')), mv = who.move;
    // Everyone moves in their own way: small boats rock more and quicker, the heavy ones slowly, and each leans from their own seat.
    var pace = '--fc:' + mv.t + 's;--rock:' + mv.rock + 'deg;--bob:' + mv.bob + 'px;--lean:' + -mv.lean + 'deg';
    var stars = '', r = E.rng32(1234);
    for (var i = 0; i < 70; i++) {
      var sx = Math.round(r() * 1000), sy = Math.round(r() * 430), sr = (0.8 + r() * 1.8).toFixed(1);
      stars += '<circle class="twinkle' + ['', ' b', ' c'][i % 3] + '" cx="' + sx + '" cy="' + sy + '" r="' + sr + '" fill="#fff"/>';
    }
    var trail = '';
    for (var k = 0; k < 9; k++) {
      var ty = 492 + k * 26, tw = 20 + k * 9;
      trail += '<rect class="wave' + (k % 2 ? ' b' : '') + '" x="' + (612 - tw / 2) + '" y="' + ty + '" width="' + tw + '" height="4" rx="2" fill="#fff4d6" opacity="' + (0.55 - k * 0.045).toFixed(2) + '"/>';
    }
    var swells = '';
    [[530, 0.16], [575, 0.12], [640, 0.1], [700, 0.08]].forEach(function (w, i) {
      swells += '<path class="wave' + (i % 2 ? ' b' : '') + '" d="M-40 ' + w[0] + ' Q 120 ' + (w[0] - 8) + ' 260 ' + w[0] + ' T 560 ' + w[0] + ' T 860 ' + w[0] + ' T 1160 ' + w[0] + '" fill="none" stroke="#b8c6ff" stroke-width="2" opacity="' + w[1] + '"/>';
    });
    return svgWrap('<defs><linearGradient id="cSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1130"/><stop offset="1" stop-color="#2b3770"/></linearGradient>' +
      '<linearGradient id="cSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2a5e"/><stop offset="1" stop-color="#0a1230"/></linearGradient>' +
      '<radialGradient id="cGlow"><stop offset="0" stop-color="#fff4c8" stop-opacity=".38"/><stop offset="1" stop-color="#fff4c8" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="cLamp"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".8"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="cBeam" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#fff1c2" stop-opacity=".35"/><stop offset="1" stop-color="#fff1c2" stop-opacity="0"/></linearGradient>' + tackle.css + '</defs>' +
      '<rect width="1000" height="490" fill="url(#cSky)"/>' + stars +
      '<circle cx="612" cy="170" r="150" fill="url(#cGlow)"/><circle cx="612" cy="170" r="46" fill="#fbf6e4"/><circle cx="596" cy="158" r="9" fill="#e3e1d6" opacity=".7"/><circle cx="628" cy="186" r="6" fill="#e3e1d6" opacity=".6"/>' +
      '<rect y="486" width="1000" height="314" fill="url(#cSea)"/>' + trail + swells +
      // The headland on the right, with the lighthouse and its beam sweeping out to sea.
      '<path d="M690 492 C730 452 790 440 840 446 C900 452 960 470 1040 476 L1040 520 L690 520 Z" fill="#141b3c"/>' +
      // The beam starts at the lamp and sweeps slowly over the sea. The clear circle centres its layer on the lamp,
      // so the layer turns around the lamp itself.
      '<g class="sweep"><circle cx="760" cy="361" r="470" fill="#000" opacity="0"/><path d="M760 361 L300 397 A470 470 0 0 1 306 475 Z" fill="url(#cBeam)"/></g>' +
      '<g transform="translate(760 446)">' + lighthouseArt() + '</g><circle class="glowpulse" cx="760" cy="361" r="54" fill="url(#cLamp)"/>' +
      // A small rise of the headland in front, so the lighthouse's stone base sits firmly in the ground.
      '<path d="M712 470 C730 456 744 452 760 452 C776 452 792 455 812 466 L812 480 L712 480 Z" fill="#141b3c"/>' +
      // The fisherman in his boat, gently rocking.
      // The water stays level; only the boat rocks, around the middle of its own waterline (the clear box centres it there).
      '<g transform="translate(470 616)">' + who.water + '</g>' +
      '<g class="boatrock" style="' + pace + '"><g transform="translate(470 616)"><rect x="' + (who.wl[0] - 200) + '" y="' + (who.wl[1] - 228) + '" width="400" height="430" fill="none"/>' + who.far +
      // The fisherman leans back a little when he strikes.
      // Rod, line and float turn together around his hands, and lean with him; the clear square centres them on the hands.
      '<g class="lean"><rect x="' + (who.seat[0] - 170) + '" y="' + (who.seat[1] - 190) + '" width="340" height="380" fill="none"/><g transform="translate(10 -30)"><g class="rodbend"><rect x="-112" y="-112" width="224" height="224" fill="none"/>' +
      '<g transform="translate(-10 30)">' + who.rod + '</g>' + tackle.charms + '</g></g>' + who.body +
      // He thinks he has a bite... and then, nothing.
      '<g transform="translate(' + who.say[0] + ' ' + who.say[1] + ')"><g class="bubble bang"><path d="M-11 -12 H11 Q15 -12 15 -8 V6 Q15 10 11 10 H2 L-3 16 L-3 10 H-11 Q-15 10 -15 6 V-8 Q-15 -12 -11 -12 Z" fill="#fffaf0"/><path d="M0 -7 V2" stroke="#c0394b" stroke-width="3.4" stroke-linecap="round"/><circle cy="6" r="1.9" fill="#c0394b"/></g></g>' +
      '<g transform="translate(' + who.say[0] + ' ' + who.say[1] + ')"><g class="bubble huh"><path d="M-11 -12 H11 Q15 -12 15 -8 V6 Q15 10 11 10 H2 L-3 16 L-3 10 H-11 Q-15 10 -15 6 V-8 Q-15 -12 -11 -12 Z" fill="#fffaf0"/><path d="M-3.6 -4.6 Q-3.6 -8.6 0 -8.6 Q4 -8.6 4 -5.2 Q4 -2.6 0.6 -1.4 V1.2" stroke="#3a3f66" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="0.6" cy="5.6" r="1.7" fill="#3a3f66"/></g></g></g>' + who.near +
      '</g></g><g transform="translate(470 616)" style="' + pace + '">' + who.front + tackle.art + '</g>' +
      coastFish() +
      // Dark rocks along the near shore give the board a calm, deep backdrop.
      '<path d="M-40 800 L-40 742 C60 724 140 736 220 730 C320 722 380 744 470 738 C560 732 640 718 740 728 C840 738 920 724 1040 732 L1040 800 Z" fill="#0c1130"/>');
  }
  /*__PHOTO_SCENES__*/
  function seasonScene(season) {
    if (season === 'coast') return coastScene();
    if (EVENT_SCENES[season]) return eventScene(season);
    if (season === 'pitch' && !photoSeason(season)) return pitchDrawn();
    // An alternative picture that cannot load falls back to its season's drawn scene.
    var altFailed = /-alt$/.test(season) && !photoSeason(season);
    if (altFailed) season = season.replace(/-alt$/, '');
    if (!altFailed && photoSeason(season)) return photoScene(season);
    if (season === 'winter') {
      var pine = function (x, y, k) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><rect x="-5" y="-4" width="10" height="20" fill="#4a3528"/><path d="M0-96 20-66H9L30-36H13L38-2H-38L-13-36H-30L-9-66H-20Z" fill="#1f5a50"/><path d="M0-96 20-66H9L30-36H13L38-2H0Z" fill="#17473f"/><path d="M0-96 13-76 3-79-3-73-13-76ZM-22-50-9-54-3-47 7-53 22-50 13-36-3-41-13-36ZM-31-14-14-20-3-12 11-20 31-14 38-2H-38Z" fill="#fff"/></g>'; };
      var man = function (x, y, k, b2) { return '<g class="sway' + (b2 ? ' b' : '') + '"><g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><ellipse cy="10" rx="32" ry="7" fill="#b9d3e6" opacity=".8"/><circle cy="-16" r="26" fill="url(#wSnow)"/><circle cy="-52" r="19" fill="url(#wSnow)"/><circle cy="-80" r="14" fill="url(#wSnow)"/><circle cx="-5" cy="-83" r="2" fill="#1c2238"/><circle cx="5" cy="-83" r="2" fill="#1c2238"/><path d="M0-79 15-75 0-73Z" fill="#f08020"/><path d="M-6-74Q0-70 6-74" fill="none" stroke="#1c2238" stroke-width="1.500" stroke-dasharray="1.500 2"/><path d="M-14-68Q0-61 14-68V-62Q0-55-14-62Z" fill="#c8323c"/><path d="M6-62h8v20h-8Z" fill="#c8323c"/><path d="M6-48h8M6-44h8" stroke="#fff" stroke-width="1.500"/><rect x="-13" y="-108" width="26" height="17" rx="1" fill="#22243a"/><rect x="-13" y="-96" width="26" height="4" fill="#c8323c"/><rect x="-19" y="-92" width="38" height="4" rx="2" fill="#22243a"/><circle cy="-53" r="2.200" fill="#1c2238"/><circle cy="-43" r="2.200" fill="#1c2238"/><circle cy="-22" r="2.400" fill="#1c2238"/><path d="M-18-54-44-68M-34-63-42-58M-34-63-40-72M18-54 44-70M34-64 42-60M34-64 40-74" fill="none" stroke="#5a3e2a" stroke-width="2.800" stroke-linecap="round"/></g></g>'; };
      var cabin = function (x, y, k) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><rect x="-30" y="-30" width="60" height="30" fill="#6b4630"/><path d="M-30-20H30M-30-10H30" stroke="#4f3222" stroke-width="1.500"/><rect x="-16" y="-23" width="12" height="12" fill="#ffd27a"/><rect x="5" y="-23" width="12" height="12" fill="#ffd27a"/><circle cx="-10" cy="-17" r="17" fill="#ffd27a" opacity=".22"/><circle cx="11" cy="-17" r="17" fill="#ffd27a" opacity=".22"/><path d="M-40-28 0-60 40-28Z" fill="#fff"/><path d="M-40-28 0-60 0-52-34-26Z" fill="#d7e8f3"/><rect x="16" y="-58" width="8" height="18" fill="#5a3e2a"/><rect x="14" y="-61" width="12" height="4" fill="#fff"/></g>'; };
      // A large log cabin, close up, that fills the middle of the screen and gives the board a calm, darker backdrop.
      var bigHome = function (x, y) {
        var logs = '';
        for (var i = 0; i < 9; i++) { var ly = -34 * (i + 1) + 2; logs += '<rect x="-205" y="' + ly + '" width="410" height="32" rx="14" fill="' + (i % 2 ? '#74492d' : '#7d5033') + '"/><circle cx="-205" cy="' + (ly + 16) + '" r="15" fill="#b98a5c"/><circle cx="-205" cy="' + (ly + 16) + '" r="8" fill="#94673f"/><circle cx="205" cy="' + (ly + 16) + '" r="15" fill="#b98a5c"/><circle cx="205" cy="' + (ly + 16) + '" r="8" fill="#94673f"/>'; }
        var win = function (wx) { return '<circle cx="' + wx + '" cy="-188" r="82" fill="#ffd27a" opacity=".2"/><rect x="' + (wx - 42) + '" y="-232" width="84" height="88" rx="6" fill="#4b2d19"/><rect x="' + (wx - 34) + '" y="-224" width="68" height="72" rx="3" fill="#ffd98a"/><path d="M' + wx + '-224V-152M' + (wx - 34) + '-188H' + (wx + 34) + '" stroke="#4b2d19" stroke-width="6"/><path d="M' + (wx - 50) + '-146H' + (wx + 50) + '" stroke="#fff" stroke-width="12" stroke-linecap="round"/>'; };
        return '<g transform="translate(' + x + ' ' + y + ')">' +
          '<rect x="-205" y="-310" width="410" height="310" fill="#5b3820"/>' + logs +
          '<rect x="90" y="-505" width="56" height="130" fill="#6d4a3a"/><path d="M90-470H146M90-435H146M118-505V-470M104-470V-435M132-470V-435" stroke="#553628" stroke-width="3"/><rect x="82" y="-518" width="72" height="20" rx="9" fill="#fff"/>' +
          '<path d="M-270-290 0-484 270-290Z" fill="#4a3a48"/><path d="M-214-310H214M-160-350H160M-104-390H104M-50-430H50" stroke="#3a2c39" stroke-width="5"/>' +
          // Only a little snow, along the ridge and the eaves, so the roof stays dark behind the board.
          '<path d="M-285-280Q-286-300-262-304L-200-348Q-190-322-226-300-200-302-180-296L180-296Q200-302 226-300 190-322 200-348L262-304Q286-300 285-280 285-262 262-266 240-252 218-266 195-252 172-266 150-254 130-266H-130Q-150-254-172-266-195-252-218-266-240-252-262-266-285-262-285-280Z" fill="#fff"/>' +
          '<path d="M-82-426-18-484Q0-496 18-484L82-426Q58-430 44-416 26-434 8-420-10-438-26-418-48-434-82-426Z" fill="#fff"/>' +
          win(-120) + win(120) +
          '<rect x="-44" y="-162" width="88" height="162" rx="8" fill="#3f2513"/><rect x="-36" y="-154" width="72" height="154" rx="5" fill="#8c3b2d"/><path d="M-12-154V0M12-154V0" stroke="#6f2d21" stroke-width="3"/><circle cx="22" cy="-72" r="5" fill="#ffd23f"/><circle cy="-122" r="18" fill="#2c7a52"/><circle cy="-122" r="8" fill="#8c3b2d"/><circle cy="-140" r="4" fill="#c8323c"/>' +
          '<path d="M-205-6Q-120-20-60-8 0 4 60-8 120-20 205-6V6H-205Z" fill="#fff"/></g>';
      };
      var stars = seededRows(36, 11, function (r, i) { return '<circle class="twinkle' + (['', ' b', ' c'][i % 3]) + '" cx="' + Math.round(r() * 1000) + '" cy="' + Math.round(r() * 170) + '" r="' + (0.8 + r() * 1.4).toFixed(1) + '" fill="#fff"/>'; });
      return svgWrap('<defs>' + gradient('wSky', [[0, '#35598f'], [0.45, '#88b3d8'], [1, '#e4f2fa']]) + gradient('wFar', [[0, '#c5d8ea'], [1, '#8fb0cf']]) + gradient('wSnow', [[0, '#ffffff'], [1, '#cfe3f0']]) + gradient('wHill', [[0, '#ffffff'], [1, '#d6e8f4']]) + gradient('wLake', [[0, '#a9d3ea'], [1, '#e0f1f9']]) + '</defs>' +
        '<rect width="1000" height="800" fill="url(#wSky)"/>' + stars +
        '<circle cx="705" cy="118" r="34" fill="#fbfdff" opacity=".9"/><circle cx="705" cy="118" r="60" fill="#fff" opacity=".18"/>' +
        '<path d="M0 260 130 130 230 225 350 95 480 235 610 120 730 230 860 110 1000 245V400H0Z" fill="url(#wFar)"/><path d="M130 130 103 158 123 150 142 168 158 150ZM350 95 318 130 342 120 362 142 382 124ZM610 120 582 150 604 142 624 158 640 146ZM860 110 830 142 852 134 872 150 890 138Z" fill="#fff"/>' +
        '<path d="M0 305Q170 240 360 292T700 270 1000 295V800H0Z" fill="url(#wHill)"/>' +
        [40, 120, 215, 790, 860, 930, 985].map(function (x, i) { return pine(x, 300 - (i % 3) * 8, 0.5 + (i % 3) * 0.08); }).join('') +
        pine(250, 560, 1.5) + pine(760, 560, 1.5) + pine(120, 610, 1.9) + pine(885, 610, 1.9) + bigHome(500, 640) +
        '<path d="M0 668Q250 628 500 650T1000 640V800H0Z" fill="url(#wHill)"/><path d="M455 646Q470 700 400 800H610Q530 700 545 646Z" fill="#c9deec" opacity=".75"/>' +
        pine(30, 730, 1.3) + pine(975, 725, 1.25) +
        man(345, 722, 0.82, false) + man(655, 720, 0.78, true) + man(205, 735, 0.95, true) + man(800, 735, 0.92, false));
    }
    if (season === 'spring') {
      var bloom = function (x, y, k, c) { var o = ''; for (var i = 0; i < 5; i++) { var a = i * 1.257 - 1.57; o += '<circle cx="' + (Math.cos(a) * k).toFixed(1) + '" cy="' + (Math.sin(a) * k).toFixed(1) + '" r="' + (k * 0.72).toFixed(1) + '" fill="' + c + '"/>'; } return '<g transform="translate(' + x + ' ' + y + ')"><path d="M0 ' + k + 'V' + (k * 5) + '" stroke="#2f8a3f" stroke-width="' + Math.max(1, k * 0.35).toFixed(1) + '"/>' + o + '<circle r="' + (k * 0.55).toFixed(1) + '" fill="#ffd23f"/></g>'; };
      // The river's left and right edge at each height, so nothing grows in the water.
      var RIVER = [[344, 532, 563], [368, 527, 587], [392, 529, 646], [416, 539, 682], [440, 553, 704], [464, 563, 716], [488, 564, 723], [512, 552, 726], [536, 525, 725], [560, 493, 718], [584, 465, 707], [608, 443, 693], [632, 428, 679], [656, 420, 665], [680, 414, 653], [704, 413, 647], [728, 414, 643], [752, 417, 646], [776, 421, 651], [800, 430, 660]];
      var inRiver = function (x, y, margin) {
        return RIVER.some(function (row) { return Math.abs(row[0] - y) <= 24 && x > row[1] - margin && x < row[2] + margin; });
      };
      // Flowers grow on the upper fields, small with distance.
      var meadow = seededRows(230, 77, function (r) {
        var y = 362 + Math.pow(r(), 1.3) * 190, x = Math.round(r() * 1000), k = +(1.2 + (y - 362) / 72).toFixed(1), c = ['#f06ca8', '#ffcf33', '#ffffff', '#e8485e', '#b184ea', '#ff9f43'][Math.floor(r() * 6)];
        if (y < 340 + (x > 500 ? (1000 - x) * 0.02 : x * 0.02) || inRiver(x, y + k * 5, 16) || inRiver(x, y, 16)) return '';
        return bloom(x, Math.round(y), k, c);
      });
      var leafy = function (x, y, k, c, c2, b2) { return '<g class="sway' + (b2 ? ' b' : '') + '"><g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><ellipse cy="3" rx="44" ry="9" fill="#3f8f3a" opacity=".35"/><path d="M-8 0-5-58H5L9 0Z" fill="#6a4426"/><path d="M-3-38-24-60M3-44 24-66" stroke="#6a4426" stroke-width="4" stroke-linecap="round"/><circle cy="-88" r="36" fill="' + c + '"/><circle cx="-30" cy="-68" r="25" fill="' + c + '"/><circle cx="30" cy="-70" r="26" fill="' + c + '"/><circle cx="-10" cy="-98" r="18" fill="' + c2 + '"/><circle cx="20" cy="-78" r="13" fill="' + c2 + '"/><circle cx="-28" cy="-72" r="11" fill="' + c2 + '"/></g></g>'; };
      var blossom = function (x, y, k) { return '<g class="sway"><g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><path d="M-7 0-4-62H4L8 0Z" fill="#6a4426"/><path d="M-2-40-25-65M2-46 26-72" stroke="#6a4426" stroke-width="4" stroke-linecap="round"/><g fill="#ffb7d5"><circle cy="-88" r="34"/><circle cx="-30" cy="-70" r="24"/><circle cx="30" cy="-74" r="25"/><circle cx="-12" cy="-112" r="20"/><circle cx="16" cy="-108" r="20"/></g><g fill="#ffd9e8"><circle cx="-9" cy="-94" r="14"/><circle cx="17" cy="-82" r="11"/><circle cx="-27" cy="-74" r="10"/></g></g></g>'; };
      var fly = function (x, y, c, d) { return '<g class="flit" style="animation-delay:' + d + 's"><g transform="translate(' + x + ' ' + y + ')"><path d="M0 0C-10-14-20-9-15 0-20 8-8 10 0 0Z" fill="' + c + '"/><path d="M0 0C10-14 20-9 15 0 20 8 8 10 0 0Z" fill="' + c + '"/><path d="M0-6V6" stroke="#2a2008" stroke-width="1.500"/></g></g>'; };
      return svgWrap('<defs>' + gradient('sSky', [[0, '#5eb6ea'], [0.6, '#b9e5f6'], [1, '#effae2']]) + gradient('sFar', [[0, '#6d84ad'], [1, '#a9c4cf']]) + gradient('sMid', [[0, '#7fa88f'], [1, '#9ccc8e']]) + gradient('sField1', [[0, '#b7e68a'], [1, '#90d267']]) + gradient('sField2', [[0, '#8fd465'], [1, '#62b94a']]) + gradient('sRiver', [[0, '#bcecf8'], [0.5, '#6fcbea'], [1, '#3aa7d6']]) + '</defs>' +
        '<rect width="1000" height="800" fill="url(#sSky)"/><circle cx="790" cy="95" r="44" fill="#fff6c2"/><circle cx="790" cy="95" r="78" fill="#fff6c2" opacity=".28"/>' + cloud(180, 80, 1.2) + cloud(520, 54, 0.8, 0.8) + cloud(690, 150, 0.7, 0.8) + cloud(90, 170, 0.6, 0.7) +
        '<path d="M-20 310 110 165 200 250 330 92 460 245 545 170 670 72 800 235 900 160 1020 300V420H-20Z" fill="url(#sFar)"/>' +
        '<path d="M330 92 298 132 322 122 343 146 362 124 376 130ZM670 72 636 116 660 104 684 130 702 108 716 116ZM110 165 88 190 108 182 124 196 136 186ZM900 160 878 184 898 176 916 190 928 182Z" fill="#fff"/>' +
        '<path d="M-20 335 160 230 340 320 520 240 730 325 880 245 1020 330V450H-20Z" fill="url(#sMid)"/>' +
        '<path d="M0 355Q220 300 470 348T1000 320V800H0Z" fill="url(#sField1)"/>' +
        '<g fill="none" stroke="#7fc25a" stroke-width="2.500" opacity=".65"><path d="M0 395Q230 345 450 388"/><path d="M0 425Q230 372 440 420"/><path d="M0 458Q200 410 415 455"/><path d="M640 380Q830 345 1000 362"/><path d="M660 415Q830 382 1000 398"/><path d="M675 452Q830 420 1000 436"/></g>' +
        '<path d="M0 500Q230 450 500 500T1000 470V800H0Z" fill="url(#sField2)"/>' +
        '<path d="M535 344C500 400 590 440 560 505S360 590 430 800H660C590 650 760 590 720 480S590 410 560 344Z" fill="url(#sRiver)"/>' +
        '<path d="M535 344C500 400 590 440 560 505S360 590 430 800" fill="none" stroke="#3f8f3a" stroke-width="5" opacity=".55"/><path d="M560 344C590 410 760 480 720 480" fill="none" stroke="none"/><path d="M660 800C590 650 760 590 720 480S590 410 560 344" fill="none" stroke="#3f8f3a" stroke-width="5" opacity=".55"/>' +
        '<g class="wave"><path d="M552 400Q590 430 585 470M630 520Q570 570 530 620M580 640Q540 700 540 780" fill="none" stroke="#e8fbff" stroke-width="3.500" stroke-linecap="round"/></g><g class="wave b"><path d="M625 470Q660 510 640 550M480 640Q460 700 480 770M660 620Q620 680 620 740" fill="none" stroke="#d3f4fc" stroke-width="2.500" stroke-linecap="round"/></g>' +
        '<g stroke="#8a5e38" stroke-width="4" stroke-linecap="round"><path d="M40 505V470M95 498V463M150 492V457M205 487V452M260 484V449"/><path d="M28 480 275 458M28 492 275 470" stroke-width="2.500"/></g>' +
        meadow + blossom(290, 448, 0.8) + blossom(790, 440, 0.75) +
        // A wood fills the lower banks on both sides of the river.
        leafy(800, 575, 0.95, '#3f9a45', '#5cb85a') + leafy(205, 580, 1, '#4aa650', '#6cc465', true) + blossom(375, 590, 0.95) + blossom(100, 610, 1.15) + leafy(735, 615, 1.05, '#58ad4a', '#7cc768', true) + leafy(895, 630, 1.25, '#3f9a45', '#5cb85a') +
        leafy(300, 640, 1.2, '#3f9a45', '#5cb85a', true) + blossom(725, 672, 1.25) + leafy(385, 680, 1.15, '#58ad4a', '#7cc768') + leafy(30, 690, 1.45, '#4aa650', '#6cc465', true) + blossom(205, 712, 1.45) +
        leafy(815, 725, 1.5, '#4aa650', '#6cc465', true) + leafy(345, 760, 1.4, '#3f9a45', '#5cb85a') + leafy(705, 770, 1.45, '#3f9a45', '#5cb85a') + leafy(940, 780, 1.65, '#58ad4a', '#7cc768') + leafy(90, 785, 1.65, '#3f9a45', '#5cb85a', true) +
        fly(365, 500, '#ff8fb8', 0) + fly(650, 620, '#ffcf33', 1.4) + fly(480, 690, '#b184ea', 2.6) + fly(610, 700, '#ff9f43', 0.8));
    }
    if (season === 'summer') {
      var palm = function (x, y, k, flip) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + (flip ? -k : k) + ' ' + k + ')"><path d="M0 0C-4-80 16-160 58-230L72-226C36-160 24-80 26 0Z" fill="#8a5a32"/><path d="M6-30 28-36M6-62 30-68M12-95 36-100M22-128 45-132M34-160 56-164M46-190 66-194" stroke="#6a4324" stroke-width="3"/><g class="sway"><g transform="translate(66 -232)"><path d="M0 0C-50-46-112-30-142 20-96-5-48-8 0 0Z" fill="#279a58"/><path d="M0 0C-38-70-100-82-138-54-90-52-40-34 0 0Z" fill="#35b56a"/><path d="M0 0C-4-66 40-110 88-108 52-82 22-44 0 0Z" fill="#2aa35e"/><path d="M0 0C42-48 106-44 138 0 92-20 44-20 0 0Z" fill="#35b56a"/><path d="M0 0C42-6 88 18 104 66 70 36 34 16 0 0Z" fill="#279a58"/><path d="M0 0C-34 8-70 42-76 82-50 48-24 22 0 0Z" fill="#1f8a4c"/><circle cx="-7" cy="10" r="9" fill="#6a4324"/><circle cx="9" cy="12" r="9" fill="#7a5230"/></g></g></g>'; };
      var glints = seededRows(46, 23, function (r, i) { var y = 230 + r() * 225; return '<rect class="twinkle' + (['', ' b', ' c'][i % 3]) + '" x="' + Math.round(r() * 1000) + '" y="' + Math.round(y) + '" width="' + Math.round(10 + r() * 26) + '" height="2.500" rx="1.200" fill="#fff" opacity=".8"/>'; });
      var grains = seededRows(120, 29, function (r) { return '<circle cx="' + Math.round(r() * 1000) + '" cy="' + Math.round(490 + r() * 300) + '" r="' + (0.7 + r() * 1.3).toFixed(1) + '" fill="#c79a55" opacity=".55"/>'; });
      var gull = function (x, y, k, d) { return '<g class="flit" style="animation-delay:' + d + 's"><path transform="translate(' + x + ' ' + y + ') scale(' + k + ')" d="M-18 0Q-9-11 0 0Q9-11 18 0" fill="none" stroke="#33506b" stroke-width="2.600" stroke-linecap="round"/></g>'; };
      var umbrella = function (x, y, k, a, b2) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><ellipse cx="4" cy="4" rx="58" ry="10" fill="#b8843f" opacity=".4"/><path d="M0 2V-108" stroke="#f7f1e3" stroke-width="5"/><path d="M-72-90C-58-142 58-142 72-90Z" fill="' + a + '"/><path d="M-44-90C-38-142 -14-136 0-122 14-136 38-142 44-90 30-100 14-100 0-90-14-100-30-100-44-90Z" fill="' + b2 + '"/><circle cy="-124" r="4" fill="#fff"/></g>'; };
      // A lounger seen from the side: seat low on the sand, backrest leaning up and away.
      var chair = function (x, y, k, c, c2, flip) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + (flip ? -k : k) + ' ' + k + ')"><ellipse cx="4" cy="4" rx="66" ry="8" fill="#b8843f" opacity=".4"/><path d="M-52-16-52 2M-8-16-8 2M30-16 30 2" stroke="#8a5a32" stroke-width="5" stroke-linecap="round"/><path d="M-62-22H36L70-74" fill="none" stroke="#8a5a32" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M-60-24H34L66-72" fill="none" stroke="' + c + '" stroke-width="12" stroke-linejoin="round"/><path d="M-40-24H-24M-8-24H8M24-24H34L37-29M49-47 57-59" fill="none" stroke="' + c2 + '" stroke-width="12"/><path d="M58-78Q72-86 78-72 74-62 62-66Z" fill="#fff5dc" stroke="#d9b98a" stroke-width="1.500"/></g>'; };
      // A small flat crab in the same simple style as the rest of the beach. Its legs scuttle and its pincers open and close.
      var crab = function (x, y, k, dur, delay, b2) {
        var c = '#e2674f', c2 = '#b84a3a', side = function (s2, cls) {
          // Three legs, each bending up at a knee and stepping down to a pointed foot, in turn.
          var legs = [[15, -1, 24, -7, 31, 8], [14, 3, 22, -2, 27, 12], [11, 7, 18, 3, 21, 15]].map(function (g, i) {
            return '<g class="crableg' + ((i % 2 === 0) === !cls ? ' b' : '') + '"><path d="M' + g[0] + ' ' + g[1] + 'L' + g[2] + ' ' + g[3] + 'L' + g[4] + ' ' + g[5] + '" fill="none" stroke="' + c2 + '" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></g>';
          }).join('');
          return '<g transform="scale(' + s2 + ' 1)">' + legs +
            '<path d="M13-3 22-9" stroke="' + c2 + '" stroke-width="3" stroke-linecap="round"/><g class="crabclaw' + cls + '"><path d="M22-9C18-16 22-23 30-23 28-19 28-16 29-15 26-14 24-12 22-9Z" fill="' + c + '"/></g><path d="M22-9C28-8 34-12 33-20 31-17 29-16 27-15 25-13 23-11 22-9Z" fill="' + c + '"/></g>';
        };
        return '<g class="crab" style="animation-duration:' + dur + 's;animation-delay:' + delay + 's;--d:' + dur + 's;--dl:' + delay + 's"><g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><ellipse cy="15" rx="22" ry="4" fill="#b8843f" opacity=".35"/>' + side(-1, b2 ? ' b' : '') + side(1, b2 ? '' : ' b') +
          '<path d="M-5-9V-16M5-9V-16" stroke="' + c2 + '" stroke-width="2.200"/><circle cx="-5" cy="-17" r="2.800" fill="#2a1a12"/><circle cx="5" cy="-17" r="2.800" fill="#2a1a12"/>' +
          '<ellipse rx="17" ry="12" fill="' + c + '"/><path d="M-16 3C-10 12 10 12 16 3 10 7-10 7-16 3Z" fill="' + c2 + '" opacity=".5"/></g></g>';
      };
      return svgWrap('<defs>' + gradient('uSky', [[0, '#2fa6e0'], [0.55, '#8ddcf2'], [1, '#fff3c6']]) + gradient('uSea', [[0, '#1aa6d0'], [0.45, '#1fc4d3'], [1, '#7ceee0']]) + gradient('uSand', [[0, '#fff0bd'], [1, '#eec27a']]) + gradient('uBall', [[0, '#ff6b6b'], [1, '#d9404e']]) + '</defs>' +
        '<rect width="1000" height="800" fill="url(#uSky)"/><circle cx="745" cy="96" r="52" fill="#fff4a8"/><circle cx="745" cy="96" r="82" fill="#fff4a8" opacity=".35"/><circle cx="745" cy="96" r="120" fill="#fff4a8" opacity=".16"/>' + cloud(170, 84, 1.1) + cloud(470, 60, 0.85) + cloud(620, 165, 0.6, 0.75) + cloud(885, 170, 0.7, 0.8) + gull(320, 178, 0.9, 0) + gull(390, 152, 0.65, 1.3) + gull(585, 175, 0.7, 2.1) +
        '<path d="M120 230Q180 160 250 192 300 150 360 230Z" fill="#4c9a8a"/><path d="M180 230Q210 195 245 212 275 192 300 230Z" fill="#37806f"/>' +
        '<rect y="228" width="1000" height="262" fill="url(#uSea)"/>' + glints +
        '<g transform="translate(690 262)"><g class="drift b"><path d="M-30 0H34L24 13H-20Z" fill="#fff"/><path d="M2-3V-58L34-6Z" fill="#fff"/><path d="M0-3V-46L-23-6Z" fill="#ff7b6b"/></g></g>' +
        '<g class="wave"><path d="M-30 325Q40 306 110 325T250 325T390 325T530 325T670 325T810 325T950 325T1090 325" stroke="#d7fbff" stroke-width="3" fill="none" opacity=".75"/></g><g class="wave b"><path d="M-30 395Q40 374 110 395T250 395T390 395T530 395T670 395T810 395T950 395T1090 395" stroke="#ecffff" stroke-width="4" fill="none" opacity=".8"/></g>' +
        '<path d="M0 498Q170 462 360 490T720 472 1000 486V800H0Z" fill="url(#uSand)"/>' +
        '<g class="wave b"><path d="M-40 496Q160 452 360 482T720 464 1040 478V498Q720 482 360 504 150 470-40 512Z" fill="#fff" opacity=".82"/></g><path d="M0 515Q190 480 360 508T720 490 1000 504" fill="none" stroke="#dcb56e" stroke-width="5" opacity=".5"/>' + grains +
        palm(70, 720, 1.25, false) + palm(210, 650, 0.8, false) + palm(930, 725, 1.3, true) + palm(800, 650, 0.78, true) +
        umbrella(385, 668, 0.82, '#ff6b6b', '#fff') + chair(440, 690, 0.82, '#1fa8c9', '#d6f4fb') + umbrella(640, 650, 0.66, '#ffb020', '#fff7dc') + chair(590, 672, 0.68, '#ff8a65', '#fff0e6', true) +
        '<g transform="translate(305 718)"><circle r="17" fill="url(#uBall)"/><path d="M0-17C12-8 12 8 0 17-12 8-12-8 0-17Z" fill="#fff"/><path d="M-17 0H17" stroke="#ffd23f" stroke-width="3"/></g>' +
        '<path transform="translate(675 722) scale(.85)" d="M0-16 5-5 17-3 8 5 11 17 0 11-11 17-8 5-17-3-5-5Z" fill="#ff8a65" stroke="#d9603f" stroke-linejoin="round" stroke-width="2"/>' + [[440, 708, 0.8, 11, 0, 0], [610, 694, 0.72, 13, -5, 1], [205, 700, 0.85, 12, -3, 1], [815, 708, 0.85, 10, -7, 0]].map(function (q) { return crab(q[0], q[1], q[2], q[3], q[4], q[5]); }).join('') + '');
    }
    var tree = function (x, y, k, c, c2, cls) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><g class="sway' + (cls ? ' b' : '') + '"><path d="M-7 0-4-70 4-70 7 0Z" fill="#5a3418"/><path d="M-3-50-26-74M3-44 24-70" stroke="#5a3418" stroke-width="4" stroke-linecap="round"/><circle cy="-92" r="38" fill="' + c + '"/><circle cx="-28" cy="-74" r="25" fill="' + c2 + '"/><circle cx="28" cy="-76" r="26" fill="' + c + '"/><circle cx="4" cy="-118" r="23" fill="' + c2 + '"/></g></g>'; };
    var cols = [['#d65f1e', '#e8872c'], ['#c0392b', '#d65f1e'], ['#e0a12d', '#eebb47'], ['#a8501a', '#c6702a']];
    var trees = seededRows(11, 41, function (r, i) { var y = i < 6 ? 190 + r() * 30 : 640 + r() * 70, k = i < 6 ? 0.75 + r() * 0.25 : 1 + r() * 0.35, c = cols[Math.floor(r() * 4)]; return tree(Math.round((i < 6 ? i * 76 : (i - 6) * 95) + r() * 26 - 6), Math.round(y), k.toFixed(2), c[0], c[1], i % 2); });
    var squirrel = function (x, y, k, cls, flip) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + (flip ? -k : k) + ' ' + k + ')"><g class="squirrel ' + cls + '"><g class="tailwag"><path d="M-12-4C-34-6-38-34-24-40-14-44-10-34-16-30-22-26-18-16-8-12Z" fill="#a8501a"/></g><ellipse cy="-9" rx="13" ry="10" fill="#b85f22"/><circle cx="11" cy="-20" r="7.500" fill="#b85f22"/><path d="M9-27 11-33 14-27Z" fill="#a8501a"/><circle cx="13.500" cy="-21" r="1.400" fill="#201008"/><ellipse cx="4" cy="-7" rx="5" ry="7" fill="#e8c090"/><path d="M-8 0H-2M4 0H10" stroke="#7a3a14" stroke-width="3" stroke-linecap="round"/></g></g>'; };
    var autumnArt = ('<path d="M0 220Q120 170 250 215T400 195V800H0Z" fill="#c98a45"/><path d="M0 640Q130 590 260 635T400 610V800H0Z" fill="#a8682e"/><path d="M0 720Q140 690 270 725T400 705V800H0Z" fill="#8f5522"/>' + trees +
      squirrel(70, 722, 1.15, 'a', false) + squirrel(315, 716, 1.05, 'b', true) + squirrel(195, 700, 0.9, 'c', false) + squirrel(340, 226, 0.6, 'c', true));
    return svgWrap('<rect width="1000" height="800" fill="#e8b070"/>' + [-100, 300, 700].map(function (x) { return '<g transform="translate(' + x + ' 0)">' + autumnArt + '</g>'; }).join(''));
  }
  // Falling snow and drifting leaves.
  function drawAmbience(now, season) {
    if (reduced || (season !== 'winter' && season !== 'autumn')) return;
    var want = season === 'winter' ? 46 : 18;
    while (ambience.length < want) ambience.push({ x: Math.random() * vw, y: Math.random() * vh, s: 0.5 + Math.random(), p: Math.random() * 7, c: ['#d65f1e', '#e0a12d', '#c0392b', '#a8501a'][Math.floor(Math.random() * 4)] });
    var boost = windAt && now - windAt < 1100 ? 5 : 1;
    ambience.forEach(function (o) {
      o.y += o.s * (season === 'winter' ? 0.55 : 0.5) * frameK;
      o.x += (Math.sin(now / 900 + o.p) * 0.35 + (season === 'autumn' ? 0.28 : 0)) * boost * frameK;
      if (o.y > vh + 10) { o.y = -10; o.x = Math.random() * vw; }
      if (o.x > vw + 10) o.x = -10;
      if (season === 'winter') {
        ctx.globalAlpha = 0.9; ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(o.x, o.y, 1.2 + o.s * 1.5, 0, 7); ctx.fill();
      } else {
        ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(now / 700 + o.p); ctx.fillStyle = o.c; ctx.globalAlpha = 0.9;
        ctx.beginPath(); ctx.ellipse(0, 0, 3 + o.s * 3, 1.8 + o.s, 0, 0, 7); ctx.fill(); ctx.restore();
      }
    });
    ctx.globalAlpha = 1;
  }
  // Large flowers that fill their tile, so they clearly occupy the board.
  var PETALS = [['#ff7eb6', '#d93d84'], ['#ff6b6b', '#c92f3f'], ['#b58cff', '#7b4fd6'], ['#ffa94d', '#e0701a'], ['#ffffff', '#c7cdf0']];
  // Each flower is painted once for each step of its sway, then stamped, so a whole meadow costs one image per flower.
  var flowerSprites = {}, SWAY_STEPS = 12;
  function flowerSprite(pal, n, size, step, withLeaves) {
    var q = Math.max(8, Math.round(size)), key = [PETALS.indexOf(pal), n, q, step, withLeaves ? 1 : 0, boardDpr].join();
    if (flowerSprites[key]) return flowerSprites[key];
    var pad = q * 1.25, c = document.createElement('canvas'), g, sway = (step / SWAY_STEPS * 2 - 1) * 0.09;
    c.width = c.height = Math.ceil(pad * 2 * boardDpr);
    g = c.getContext('2d'); g.scale(boardDpr, boardDpr); g.translate(pad, pad);
    if (withLeaves) {
      g.fillStyle = 'rgba(120,190,90,.55)'; g.beginPath(); g.roundRect(-q, -q, q * 2, q * 2, q * 0.35); g.fill();
      g.fillStyle = '#3f9a45';
      for (var l = 0; l < 4; l++) { g.save(); g.rotate(l * Math.PI / 2 + Math.PI / 4 + sway * 0.5); g.beginPath(); g.ellipse(0, -q * 0.72, q * 0.23, q * 0.34, 0, 0, 7); g.fill(); g.restore(); }
    }
    g.rotate(sway);
    for (var i = 0; i < n; i++) {
      g.save(); g.rotate(i * Math.PI * 2 / n);
      g.fillStyle = pal[1]; g.beginPath(); g.ellipse(0, -q * 0.5, q * 0.33, q * 0.47, 0, 0, 7); g.fill();
      g.fillStyle = pal[0]; g.beginPath(); g.ellipse(0, -q * 0.52, q * 0.25, q * 0.39, 0, 0, 7); g.fill();
      g.restore();
    }
    g.fillStyle = '#d98a00'; g.beginPath(); g.arc(0, 0, q * 0.27, 0, 7); g.fill();
    g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(0, 0, q * 0.21, 0, 7); g.fill();
    g.fillStyle = '#b86f00';
    for (var d = 0; d < 6; d++) { var t = d * Math.PI / 3; g.beginPath(); g.arc(Math.cos(t) * q * 0.12, Math.sin(t) * q * 0.12, q * 0.025, 0, 7); g.fill(); }
    return (flowerSprites[key] = { c: c, half: pad / q });
  }
  function flowersLeft() {
    var l = current.level;
    return (l.flowers || []).filter(function (f, i) { return i >= state.launches && !(state.picked && state.picked[f[1] * l.w + f[0]]); }).length;
  }
  function drawFlower(p, size, seed, now, withLeaves) {
    var phase = reduced ? 0 : Math.sin(now / 760 + seed), step = Math.round((phase + 1) / 2 * SWAY_STEPS);
    var sp = flowerSprite(PETALS[seed % PETALS.length], 5 + seed % 2, size, step, withLeaves), h = sp.half * size;
    ctx.globalAlpha = 1;
    ctx.drawImage(sp.c, p.x - h, p.y - h, h * 2, h * 2);
  }
  function drawFlowers(now, l) {
    l.flowers.forEach(function (f, i) {
      if (i < state.launches || (state.picked && state.picked[f[1] * l.w + f[0]])) return;
      var p = px(f);
      if (p.x < -cs || p.x > vw + cs || p.y < -cs || p.y > vh + cs) return;
      drawFlower(p, cs * 0.47, f[0] * 7 + f[1] * 3, now, true);
    });
  }
  // A simple little bee: a soft oval, two stripes, one dot of an eye and pale wings. No outlines, in keeping with the flat, calm art.
  function drawBeeAt(x, y, k, now, flap, flip) {
    ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -k : k, k); ctx.globalAlpha = 1;
    var lift = reduced ? 0 : flap ? Math.sin(now / 55) * 0.3 : 0;
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    ctx.save(); ctx.translate(-3, -7); ctx.rotate(-0.4 - lift); ctx.beginPath(); ctx.ellipse(0, -4, 3.6, 5.6, 0, 0, 7); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(2, -7); ctx.rotate(0.3 + lift); ctx.beginPath(); ctx.ellipse(0, -4, 3.6, 5.6, 0, 0, 7); ctx.fill(); ctx.restore();
    // Three simple legs.
    ctx.strokeStyle = '#222'; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
    [[-5, 7, -6.5, 11], [0, 8, 0, 12], [5, 7, 6.5, 11]].forEach(function (f) { ctx.beginPath(); ctx.moveTo(f[0], f[1]); ctx.lineTo(f[2], f[3]); ctx.stroke(); });
    ctx.fillStyle = '#f7c948';
    ctx.beginPath(); ctx.ellipse(0, 0, 11, 8, 0, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 11, 8, 0, 0, 7); ctx.clip();
    ctx.fillStyle = '#6b4a2b'; ctx.fillRect(-6.5, -9, 3, 18); ctx.fillRect(-0.5, -9, 3, 18);
    ctx.restore();
    // Two black dots for eyes.
    ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.arc(5.8, -2, 1.4, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(9, -2, 1.4, 0, 7); ctx.fill();
    ctx.restore();
  }
  // Bees come in and leave from beyond the edge of the screen.
  // from: where the bee is now, when it turns back instead of coming in from the side.
  function sendBee(index, start, from) {
    var l = current.level;
    // The bee goes to the next flower still standing.
    while (l.flowers && index < l.flowers.length && state.picked && state.picked[l.flowers[index][1] * l.w + l.flowers[index][0]]) index++;
    if (!l.flowers || index >= l.flowers.length) { bee = null; return; }
    var fromLeft = (index * 7 + l.flowers[index][1]) % 2 === 0;
    bee = { index: index, start: start, from: from || { x: fromLeft ? -50 : vw + 50, y: 110 + ((index * 83) % Math.max(100, vh - 240)) } };
  }
  function drawBees(now) {
    var k = cs / 34, l = current.level;
    if (bee) {
      var t = (now - bee.start) / 1000;
      if (t > 0) {
        var to = px(l.flowers[bee.index]); to = { x: to.x, y: to.y - cs * 0.3 };
        var e = reduced ? 1 : ease(Math.min(1, t));
        var x = bee.from.x + (to.x - bee.from.x) * e, y = bee.from.y + (to.y - bee.from.y) * e + Math.sin(e * Math.PI * 3) * (1 - e) * cs;
        var settled = t >= 1;
        // Waiting bees drift gently and flap in short bursts.
        var flap = !settled || Math.sin(now / 900 + bee.index) > 0.15;
        if (settled && !reduced) { x += Math.sin(now / 620 + bee.index) * cs * 0.05; y += Math.cos(now / 480 + bee.index) * cs * 0.05; }
        bee.at = { x: x, y: y };
        drawBeeAt(x, y, k, now, flap, bee.from.x > to.x);
      }
    }
    beesLeaving = beesLeaving.filter(function (b) {
      var t = (now - b.start) / 1100;
      if (t >= 1) return false;
      var e = reduced ? 1 : t * t, x = b.from.x + (b.to.x - b.from.x) * e, y = b.from.y + (b.to.y - b.from.y) * e - Math.sin(t * Math.PI) * cs * 1.2;
      drawFlower({ x: x, y: y + cs * 0.42 }, cs * 0.3, b.seed, now, false);
      drawBeeAt(x, y, k, now, true, b.to.x < b.from.x);
      return true;
    });
  }
  function drawFlame(x, y, size, now, seed) {
    var f = reduced ? 1 : 1 + Math.sin(now / 90 + seed) * 0.14, g = reduced ? 0 : Math.sin(now / 130 + seed * 2) * size * 0.14;
    ctx.globalAlpha = 1; ctx.fillStyle = '#ff5a12';
    ctx.beginPath(); ctx.moveTo(x - size * 0.55, y + size * 0.5);
    ctx.quadraticCurveTo(x - size * 0.75, y - size * 0.1, x + g, y - size * f);
    ctx.quadraticCurveTo(x + size * 0.75, y - size * 0.1, x + size * 0.55, y + size * 0.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffc61a';
    ctx.beginPath(); ctx.moveTo(x - size * 0.28, y + size * 0.5);
    ctx.quadraticCurveTo(x - size * 0.35, y, x + g * 0.6, y - size * 0.45 * f);
    ctx.quadraticCurveTo(x + size * 0.35, y, x + size * 0.28, y + size * 0.5); ctx.closePath(); ctx.fill();
  }
  function drawFires(now) {
    var l = current.level;
    Object.keys(state.burning).forEach(function (key) {
      var k = +key, until = state.burning[k];
      if (until <= state.launches) return;
      var p = px([k % l.w, Math.floor(k / l.w)]);
      ctx.globalAlpha = 0.34; ctx.fillStyle = '#ff5a12';
      ctx.beginPath(); ctx.roundRect(p.x - cs * 0.46, p.y - cs * 0.46, cs * 0.92, cs * 0.92, cs * 0.14); ctx.fill();
      drawFlame(p.x - cs * 0.15, p.y + cs * 0.12, cs * 0.26, now, k);
      drawFlame(p.x + cs * 0.17, p.y + cs * 0.14, cs * 0.22, now, k + 3);
      drawFlame(p.x, p.y + cs * 0.04, cs * 0.34, now, k + 5);
    });
    ctx.globalAlpha = 1;
  }
  // Soft fire puffs, drawn once and reused, so the flames look like real flame rather than cut-out shapes.
  var FIRE_SPRITES = null;
  function fireSprites() {
    if (FIRE_SPRITES) return FIRE_SPRITES;
    FIRE_SPRITES = [['rgba(255,250,200,1)', 'rgba(255,214,90,.75)', 'rgba(255,170,40,0)'], ['rgba(255,190,60,.95)', 'rgba(255,110,20,.6)', 'rgba(240,60,10,0)'], ['rgba(240,70,16,.75)', 'rgba(170,30,8,.35)', 'rgba(90,20,8,0)'], ['rgba(70,60,56,.34)', 'rgba(70,60,56,.16)', 'rgba(70,60,56,0)']].map(function (st) {
      var c = document.createElement('canvas'); c.width = c.height = 64;
      var x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 1, 32, 32, 32);
      g.addColorStop(0, st[0]); g.addColorStop(0.45, st[1]); g.addColorStop(1, st[2]);
      x.fillStyle = g; x.fillRect(0, 0, 64, 64);
      return c;
    });
    return FIRE_SPRITES;
  }
  // A point on the arrow, measured back from its head, wherever the arrow is right now (even mid-bounce).
  function pointOnArrow(a, along) {
    var bo = bounces[a.id], len = lengthOf(a), pts = bo && bo.pts ? bo.pts : a.cells, shift = 0;
    if (bo) { var bsh = bounceShift(bo, performance.now()); if (bsh !== null) shift = bsh; }
    return pointAlong(pts, Math.max(0, shift + len - along));
  }
  function igniteArrow(a, now, impact) {
    var dur = 500 + Math.random() * 1000;
    a.burn = { start: now, until: now + dur, dur: dur, impact: impact, lastSpawn: now };
    a.burnUntil = now + dur;
    // A burst of sparks flung from the point of impact.
    for (var i = 0; i < 22; i++) {
      var ang = Math.random() * Math.PI * 2, sp = cs * (0.9 + Math.random() * 2.2);
      embers.push({ kind: 'spark', x: impact.x, y: impact.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - cs * 0.8, born: now, life: 320 + Math.random() * 380, size: cs * (0.025 + Math.random() * 0.03) });
    }
  }
  function spawnFlames(a, now) {
    var b = a.burn, t = (now - b.start) / b.dur, len = a.cells.length - 1;
    // Fire runs from the head to the tail in the first third, then dies down.
    var front = Math.min(1, t / 0.32) * len, strength = t < 0.55 ? 1 : Math.max(0, 1 - (t - 0.55) / 0.33);
    var steps = Math.floor((now - b.lastSpawn) / 12);
    if (steps <= 0 || strength <= 0) return;
    b.lastSpawn = now;
    var perStep = Math.ceil((1 + len) * 0.5 * strength);
    for (var s = 0; s < steps * perStep && embers.length < 340; s++) {
      // Flames stay attached to the arrow: each remembers its spot on the body and rises from there.
      embers.push({ kind: 'flame', arrow: a, along: Math.random() * front, x: (Math.random() - 0.5) * cs * 0.16, y: (Math.random() - 0.5) * cs * 0.1, vx: (Math.random() - 0.5) * cs * 0.3, vy: -cs * (1 + Math.random() * 0.9), born: now, life: 260 + Math.random() * 240, size: cs * (0.2 + Math.random() * 0.14) * (0.65 + strength * 0.35), seed: Math.random() * 7 });
    }
    if (Math.random() < 0.55) {
      var q = pointOnArrow(a, Math.random() * front);
      embers.push({ kind: 'spark', x: q.x, y: q.y, vx: (Math.random() - 0.5) * cs * 0.7, vy: -cs * (1.3 + Math.random() * 1.4), born: now, life: 480 + Math.random() * 520, size: cs * (0.018 + Math.random() * 0.024) });
    }
    if (t > 0.45 && Math.random() < 0.38) {
      var w = pointOnArrow(a, Math.random() * len);
      embers.push({ kind: 'smoke', x: w.x, y: w.y, vx: (Math.random() - 0.5) * cs * 0.25, vy: -cs * (0.8 + Math.random() * 0.6), born: now, life: 620 + Math.random() * 480, size: cs * (0.22 + Math.random() * 0.14), seed: Math.random() * 7 });
    }
  }
  function drawArrowFlames(a, now) {
    var b = a.burn;
    if (!b) return;
    var t = Math.min(1, (now - b.start) / b.dur), last = a.cells.length - 1;
    spawnFlames(a, now);
    if (b.impact && t < 0.2) {
      var q = t / 0.2, sp = fireSprites()[0], fs = cs * (0.8 + q * 1.9), ip = pointOnArrow(a, 0);
      b.impact = ip;
      ctx.globalAlpha = (1 - q) * 0.95; ctx.drawImage(sp, ip.x - fs / 2, ip.y - fs / 2, fs, fs);
      ctx.globalAlpha = (1 - q) * 0.75; ctx.strokeStyle = '#ff8a22'; ctx.lineWidth = Math.max(1.5, cs * 0.05);
      ctx.beginPath(); ctx.arc(b.impact.x, b.impact.y, cs * (0.25 + q * 1.1), 0, 7); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  function drawEmbers(now) {
    var sprites = fireSprites(), dt = 1;
    // Smoke first, then flame from old to young, so bright fire sits on top.
    ['smoke', 'flame', 'spark'].forEach(function (kind) {
      embers.forEach(function (e) {
        if (e.kind !== kind) return;
        var t = (now - e.born) / e.life;
        if (t < 0 || t >= 1) return;
        var base = e.arrow && !state.removed[e.arrow.id] ? pointOnArrow(e.arrow, e.along) : { x: 0, y: 0 };
        var x = base.x + e.x + e.vx * t * (e.life / 1000) + (e.seed ? Math.sin(now / 90 + e.seed) * cs * 0.05 * t : 0), y = base.y + e.y + e.vy * t * (e.life / 1000) + (kind === 'spark' ? cs * 1.4 * t * t * (e.life / 1000) : 0);
        if (kind === 'smoke') {
          var ss = e.size * (1 + t * 2.2);
          ctx.globalAlpha = Math.sin(t * Math.PI); ctx.drawImage(sprites[3], x - ss, y - ss, ss * 2, ss * 2);
        } else if (kind === 'flame') {
          var fs = e.size * (1 - t * 0.72) * 1.0, stage = t < 0.28 ? 0 : t < 0.62 ? 1 : 2;
          ctx.globalAlpha = t < 0.08 ? t / 0.08 : 1 - t * t * 0.7;
          ctx.drawImage(sprites[stage], x - fs, y - fs * 1.3, fs * 2, fs * 2.6);
        } else {
          ctx.globalAlpha = 1 - t * t; ctx.fillStyle = t < 0.4 ? '#fff0a8' : t < 0.75 ? '#ffa02a' : '#d9401a';
          ctx.beginPath(); ctx.arc(x, y, e.size * (1 - t * 0.5), 0, 7); ctx.fill();
        }
      });
    });
    embers = embers.filter(function (e) { return now - e.born < e.life; });
    ctx.globalAlpha = 1;
  }
  function drawIce(c, r) {
    ctx.globalAlpha = 1; ctx.fillStyle = '#e4f5ff'; ctx.strokeStyle = '#2f8fd0'; ctx.lineWidth = Math.max(1.5, r * 0.13);
    ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#2f8fd0'; ctx.lineWidth = Math.max(1.3, r * 0.13); ctx.lineCap = 'round';
    for (var i = 0; i < 3; i++) {
      var a = i * Math.PI / 3 + Math.PI / 6, dx = Math.cos(a) * r * 0.68, dy = Math.sin(a) * r * 0.68;
      ctx.beginPath(); ctx.moveTo(c.x - dx, c.y - dy); ctx.lineTo(c.x + dx, c.y + dy); ctx.stroke();
    }
  }
  // Streaks of wind blow across the board, whether or not any arrow turns.
  function drawWind(now) {
    var t = (now - windAt) / 1200;
    if (t >= 1 || reduced) { if (t >= 1) windAt = 0; return; }
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // Each gust has a dark edge under a bright core, so it shows on any background.
    var gusts = 16, boardH = current.level.h * cs;
    for (var i = 0; i < gusts; i++) {
      var y = oy + boardH * ((i * 0.37 + 0.13) % 1) + Math.sin(i * 2.1) * cs * 0.3, offset = (i * 0.17) % 0.5, q = (t - offset * 0.6) * 1.75;
      if (q < 0 || q > 1) continue;
      var x = -160 + (vw + 320) * q, len = 80 + (i % 4) * 40, wave = 9 * Math.sin(now / 90 + i), fade = Math.sin(q * Math.PI);
      var curl = i % 3 === 0 ? 11 + (i % 2) * 5 : 0;
      var trace = function () {
        ctx.beginPath(); ctx.moveTo(x - len, y); ctx.bezierCurveTo(x - len * 0.66, y - wave, x - len * 0.33, y + wave, x, y);
        if (curl) ctx.arc(x, y - curl, curl, Math.PI / 2, -Math.PI, true);
        ctx.stroke();
      };
      ctx.globalAlpha = fade * 0.5; ctx.strokeStyle = '#1e2c40'; ctx.lineWidth = Math.max(4.5, cs * 0.13); trace();
      ctx.globalAlpha = fade * 0.98; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(2.5, cs * 0.075); trace();
    }
    ctx.globalAlpha = 1;
  }
  // Applies what a launch set off: frost, fire, wind or the next bee.
  function applySeasonEvents(ev, now) {
    var l = current.level;
    if (ev.freeze.length) {
      ev.freeze.forEach(function (id) { addRipple(px(l.arrows[id].cells[l.arrows[id].cells.length >> 1]), '#3f9fd8', 1.6); });
      seasonSound('freezeSound'); popSymbol('winter'); buzz(12);
    }
    if (ev.burn.length) { seasonSound('igniteSound'); popSymbol('summer'); buzz(16); }
    if (ev.wind) {
      windAt = now; seasonSound('windSound'); popSymbol('autumn');
      ev.rotate.forEach(function (r) { var a = l.arrows[r.id]; a.rot = { start: now, turn: (r.quarters === 3 ? -1 : r.quarters) * Math.PI / 2 }; });
    }
    if (l.flowers && l.flowers.length) {
      takeEarlyFlowers(now);
      var taken = state.beeTaken;
      if (taken) {
        var p = px(taken), right = p.x > vw / 2;
        beesLeaving.push({ from: { x: p.x, y: p.y - cs * 0.28 }, to: { x: right ? vw + 70 : -70, y: 40 + ((state.launches * 61) % 200) }, start: now, seed: taken[0] * 7 + taken[1] * 3 });
      }
      if (taken) { seasonSound('springSound'); popSymbol('spring'); }
      sendBee(state.launches, now + 450);
    }
  }
  // Two opposite arrows in a small disc.
  function goldSparkles(a, pts, shift, len, now) {
    ctx.save(); ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#a86a00'; ctx.lineWidth = 0.8;
    for (var i = 0; i < 7; i++) {
      var q = reduced ? i / 7 : (now / 1500 + i / 7) % 1, p = pointAlong(pts, shift + len * q), turn = now / 300 + i * 2;
      ctx.globalAlpha = Math.sin(q * Math.PI) * 0.6 + 0.4;
      drawStarShape(p.x + Math.sin(now / 260 + i) * cs * 0.36, p.y + Math.cos(now / 310 + i * 2) * cs * 0.36, cs * (0.09 + (i % 3) * 0.035), turn);
    }
    ctx.restore();
  }
  // An arrow's symbols, spaced evenly along it when it carries more than one.
  // Badges grow with their arrow while it is highlighted (a hint, or a held twin's partner).
  var traitBoost = 1;
  function drawTraits(a, pts, shift, len, color, ghostForm, pop, now) {
    var items = [], left = state.launches;
    var linked = (a.kind === 'twin' || a.coopGroup !== undefined) && stillLinked(a);
    if (a.kind === 'twin' && linked) items.push(function (c) { badge(c, cs * 0.29 * traitBoost, color, colors.card, String.fromCharCode(65 + (a.pair || 0))); });
    if (a.coopGroup !== undefined && linked) items.push(function (c) { drawCoopTag(c, a, color); });
    if (a.sniper) items.push(function (c) { drawCrosshair(c, cs * 0.27, color); });
    if (a.portal) items.push(function (c) { drawPortalIcon(c, cs * 0.28, color, now); });
    if (a.trigger) items.push(function (c) { drawBolt(c, cs * 0.29, color); });
    if (a.courier) items.push(function (c) { drawKeycard(c, cs * 0.3, color, String(a.pairNo || a.courier.b + 1)); });
    // The padlock springs open, and then it is gone: from there on it is an arrow like any other.
    if (a.sealFrom && lockShows(a, now)) items.push(function (c) { var op = sealedNowA(a) ? 0 : a.unlockAt ? Math.min(1, Math.max(0, (now - a.unlockAt) / 420)) : 1; drawPadlock(c, cs * 0.3, String(a.pairNo || a.sealFrom[0] + 1), op); });
    if (a.mail) items.push(function (c) { drawEnvelope(c, cs * 0.3, color, String(a.mail.b + 1), false); });
    if (a.hostage) items.push(function (c) { drawHostage(c, cs * 0.3, state.hostage ? state.hostage[a.id] : a.hostage, now); });
    if (a.wait && left < a.wait) items.push(function (c) { badge(c, cs * 0.29, colors.card, colors.ink, String(a.wait - left), color); });
    if (a.ghostPhase !== undefined) items.push(function (c) { drawGhostIcon(c, cs * 0.3, ghostForm, now); });
    if (a.uno !== undefined) items.push(function (c) { drawReverseIcon(c, cs * 0.27, color); });
    if (a.phase) items.push(function (c) { drawPhaseIcon(c, cs * 0.26, color, now); });
    if (a.keeper) items.push(function (c) { drawMiniCard(c, cs * 0.5); keeperTag(c); });
    else if (a.red && left < a.red) items.push(function (c) { badge(c, cs * 0.29, colors.card, colors.ink, String(a.red - left), a.red - left <= 2 ? '#c8202f' : color); drawMiniCard({ x: c.x + cs * 0.26, y: c.y + cs * 0.24 }, cs * 0.27); });
    if (a.red && !a.keeper && left >= a.red && !(state.redLift && state.redLift[a.id])) items.push(function (c) { drawMiniCard(c, cs * 0.5); });
    // Short arrows with several effects shrink their symbols so they never pile on top of each other.
    var fit = items.length > 1 ? Math.max(0.5, Math.min(1, len / (items.length + 1) / 0.62)) : 1;
    // A lone symbol sits in the middle of the body, from the tail to where the arrowhead begins (not the tip),
    // like the twin-linked letter; several are spaced along the whole arrow.
    items.forEach(function (draw, i) {
      if (a.kind === 'compass') {
        // Around a compass ring, from its upper right going clockwise.
        var cc = px(a.cells[0]), th = (-40 + i * 55) * Math.PI / 180, cr = cs * 0.42, cp = { x: cc.x + Math.cos(th) * cr, y: cc.y + Math.sin(th) * cr };
        scaled(cp, pop * 0.72, function () { draw(cp); });
        return;
      }
      var c = pointAlong(pts, shift + (items.length === 1 ? Math.max(0, len - 0.24) / 2 : len * (i + 1) / (items.length + 1)));
      scaled(c, pop * fit, function () { draw(c); });
    });
  }
  // A cross-board twin shows who holds its partners: each player's initial, with a small arrow towards their board.
  // A live sniper: a pulsing red glow under it, crackling sparks along it and a spinning sight at its head.
  function sniperGlow(pts, from, to, w, now) {
    var pulse = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(now / 80);
    setStroke('#ff2338', w * (2.6 + pulse * 1.8), 0.16 + pulse * 0.16); strokeWindow(pts, from, to);
    setStroke('#ffc2c8', w * 1.7, 0.4); strokeWindow(pts, from, to);
  }
  function sniperSparks(pts, from, to, res, now) {
    if (!res || !res.end) return;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // Crackle: a jagged white line that flickers along the body.
    var tick = reduced ? 0 : Math.floor(now / 55);
    for (var k = 0; k < 2; k++) {
      ctx.strokeStyle = k ? '#ff6b78' : '#fff'; ctx.lineWidth = Math.max(1, cs * (k ? 0.05 : 0.03)); ctx.globalAlpha = 0.85;
      ctx.beginPath();
      for (var d = from, i = 0; d <= to + 0.001; d += 0.3, i++) {
        var p = pointAlong(pts, d), off = Math.sin((tick + i * 7 + k * 13) * 12.9898) * cs * 0.16;
        var q = pointAlong(pts, Math.min(to, d + 0.05)), dx = q.x - p.x, dy = q.y - p.y, n = Math.hypot(dx, dy) || 1;
        var x = p.x - dy / n * off, y = p.y + dx / n * off;
        if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
    // Sparks falling off the tail.
    for (var j = 0; j < 7; j++) {
      var age = ((now / 400) + j / 7) % 1, sp = pointAlong(pts, Math.max(0, from - age * 1.6));
      ctx.globalAlpha = (1 - age) * 0.9; ctx.fillStyle = age < 0.4 ? '#fff0b0' : '#ff4a4a';
      ctx.beginPath(); ctx.arc(sp.x + Math.sin(j * 2.1 + now / 70) * cs * 0.22 * age, sp.y + Math.cos(j * 1.3 + now / 90) * cs * 0.22 * age, Math.max(1, cs * 0.06 * (1 - age * 0.6)), 0, 7); ctx.fill();
    }
    // A spinning sight around the head.
    var rot = reduced ? 0 : now / 160, r = cs * 0.4;
    ctx.globalAlpha = 0.95; ctx.strokeStyle = '#ff2338'; ctx.lineWidth = Math.max(1.4, cs * 0.05);
    for (var a4 = 0; a4 < 4; a4++) { ctx.beginPath(); ctx.arc(res.end.x, res.end.y, r, rot + a4 * Math.PI / 2 + 0.25, rot + a4 * Math.PI / 2 + 1.3); ctx.stroke(); }
    ctx.restore(); ctx.globalAlpha = 1;
  }
  // Twin-Linked arrows carry a group letter and a plus: the plus says its twins are on other boards.
  function coopLabel(g) { return 'XYZWVU'.charAt(g % 6) + '+'; }
  // Twin-Linked arrows look like twins: the same round badge, with the group letter and a plus.
  function drawCoopTag(c, a, color) {
    if (!coop) return;
    // The same ball as a twin, so short arrows stay readable, and a small plus bubble on its shoulder for "other boards".
    var r = cs * 0.29 * traitBoost, letter = coopLabel(a.coopGroup).charAt(0);
    ctx.save(); ctx.globalAlpha = 1;
    badge(c, r, color, colors.card, letter);
    // The bubble reads +N: how many other boards hold a twin of this group.
    var g = coop.room && coop.room.groups && coop.room.groups[a.coopGroup], boardsN = (g ? g.members.length : 2) - 1;
    var br = r * 0.55, bx = c.x + r * 0.9, by = c.y - r * 0.8, hw = br * 1.15;
    ctx.fillStyle = color; ctx.beginPath();
    ctx.moveTo(bx - hw + br, by - br); ctx.lineTo(bx + hw - br, by - br); ctx.arc(bx + hw - br, by, br, -Math.PI / 2, Math.PI / 2); ctx.lineTo(bx - hw + br, by + br); ctx.arc(bx - hw + br, by, br, Math.PI / 2, Math.PI * 1.5); ctx.fill();
    ctx.fillStyle = colors.card; ctx.font = '800 ' + Math.round(br * 1.25) + 'px Figtree, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('+' + boardsN, bx, by + br * 0.06);
    ctx.restore();
  }
  // Portal: a swirl of rings. Courier: an envelope with the number of the board it goes to. Seal: red wax with the
  // number of the board its courier waits on.
  function drawBolt(c, r, color) {
    ctx.save(); ctx.translate(c.x, c.y); ctx.globalAlpha = 1; ctx.lineJoin = 'round';
    ctx.fillStyle = colors.card; ctx.strokeStyle = color; ctx.lineWidth = Math.max(1, r * 0.15);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = color; ctx.beginPath();
    ctx.moveTo(r * 0.12, -r * 0.72); ctx.lineTo(-r * 0.4, r * 0.1); ctx.lineTo(-r * 0.02, r * 0.1); ctx.lineTo(-r * 0.14, r * 0.72); ctx.lineTo(r * 0.42, -r * 0.12); ctx.lineTo(r * 0.04, -r * 0.12); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // A trigger-happy arrow's line of sight: dots on every tile it watches, up to the first thing in its way.
  function drawSight(a, color) {
    if (!a.trigger || state.removed[a.id]) return;
    var sg = E.sightOf(current.level, state, a), h = E.tipOf(a, state), d = E.dirOf(a, state);
    if (!sg.tiles.length) return;
    ctx.save(); ctx.fillStyle = color; ctx.globalAlpha = 0.62;
    sg.tiles.forEach(function (k) { var p = px([k % current.level.w, Math.floor(k / current.level.w)]); ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1.6, cs * 0.06), 0, 7); ctx.fill(); });
    var last = sg.tiles[sg.tiles.length - 1], q = px([last % current.level.w, Math.floor(last / current.level.w)]), hp = px(h);
    ctx.globalAlpha = 0.22; ctx.strokeStyle = color; ctx.lineWidth = Math.max(1, cs * 0.035); ctx.setLineDash([cs * 0.08, cs * 0.12]);
    ctx.beginPath(); ctx.moveTo(hp.x + E.DX[d] * cs * 0.45, hp.y + E.DY[d] * cs * 0.45); ctx.lineTo(q.x, q.y); ctx.stroke();
    ctx.restore();
  }
  function drawPortalIcon(c, r, color, now) {
    ctx.save(); ctx.translate(c.x, c.y); ctx.globalAlpha = 1;
    ctx.fillStyle = colors.card; ctx.strokeStyle = color; ctx.lineWidth = Math.max(1, r * 0.16); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke();
    var sp = (now || 0) / 900;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.62, sp, sp + 4.2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.3, sp + 2, sp + 6); ctx.stroke();
    ctx.restore();
  }
  // A hostage: a hooded head with its countdown. Two moves left or fewer, it pulses red.
  function drawHostage(c, r, left, now) {
    var urgent = left <= 2, pulse = urgent && !reduced ? 1 + 0.12 * Math.sin(now / 90) : 1, rr = r * pulse;
    ctx.save();
    ctx.fillStyle = urgent ? '#c8202f' : '#8a4b1c'; ctx.strokeStyle = colors.card; ctx.lineWidth = Math.max(1.5, r * 0.14);
    ctx.beginPath(); ctx.arc(c.x, c.y, rr, 0, 7); ctx.fill(); ctx.stroke();
    // Head and shoulders, tied at the wrists.
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath(); ctx.arc(c.x, c.y - rr * 0.28, rr * 0.3, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(c.x, c.y + rr * 0.42, rr * 0.55, rr * 0.32, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '800 ' + Math.round(rr * 1.05) + 'px Figtree, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(Math.max(0, left)), c.x, c.y + rr * 0.06);
    ctx.restore();
  }
  function drawEnvelope(c, r, color, label, open) {
    ctx.save(); ctx.translate(c.x, c.y); ctx.globalAlpha = 1; ctx.lineJoin = 'round';
    var w = r * 1.7, h = r * 1.2;
    ctx.fillStyle = colors.card; ctx.strokeStyle = color; ctx.lineWidth = Math.max(1, r * 0.14);
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, r * 0.15); ctx.fill(); ctx.stroke();
    // Closed: the flap folded down. Open: the flap stands up behind it.
    ctx.beginPath(); if (open) { ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(0, -h * 1.05); ctx.lineTo(w / 2, -h / 2); } else { ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(0, h * 0.08); ctx.lineTo(w / 2, -h / 2); } ctx.stroke();
    ctx.fillStyle = color; ctx.font = '700 ' + Math.round(r * 0.72) + 'px Figtree,system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, h * 0.24);
    ctx.restore();
  }
  /* Envelopes on the board, and the paper bursting out when one opens. envLand says when each one landed (so it
     drops in), keyed by board and arrow. */
  var envFx = [], envLand = {};
  function drawEnvelopesHere(now, l) {
    var b = curIdx();
    if (coop && coop.boards && coop.boards[b] && coop.boards[b].drops && coop.boards[b].drops.length) {
      var B = coop.boards[b];
      B.drops.slice().forEach(function (d) {
        if (!d.start) return;
        var c = px(E.headOf(l.arrows[d.id])), t = (now - d.start) / d.dur;
        // Its shadow shows where it will land, growing as it comes down.
        var sh = Math.max(0, Math.min(1, t < 0 ? 0.25 + 0.15 * Math.sin(now / 120) : 0.3 + t * 0.7));
        ctx.save(); ctx.globalAlpha = 0.28 * sh; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(c.x, c.y + cs * 0.22, cs * 0.42 * sh, cs * 0.12 * sh, 0, 0, 7); ctx.fill(); ctx.restore();
        if (t >= 1) { coopLand(B, d); return; }
        if (t < 0) return;
        var e = 1 - Math.pow(1 - t, 1.6), top = oy - cs * 1.2, y = top + (c.y - top) * e, x = c.x + (reduced ? 0 : Math.sin(t * 7) * cs * 0.35 * (1 - t));
        drawChute(x, y, cs * 0.34, t, now);
      });
    }
    if (state.envAt) Object.keys(state.envAt).forEach(function (k) {
      var id = state.envAt[k], c = px([k % l.w, Math.floor(k / l.w)]), land = envLand[b + ':' + id], t = land ? (now - land) / 560 : 1, dy = 0, sc = 1;
      if (t < 1 && !reduced) { var e = Math.max(0, t); dy = -cs * 1.6 * Math.pow(1 - e, 2) * Math.abs(Math.cos(e * Math.PI * 1.5)); sc = 0.6 + 0.4 * Math.min(1, e * 2); }
      if (hintArrow === id) sc *= 1 + 0.08 * Math.sin(now / 90);
      drawMailLetter(c.x, c.y + dy, cs * 0.34 * sc, now, 0);
    });
    envFx = envFx.filter(function (f) {
      var t = (now - f.start) / 900;
      if (t >= 1) return false;
      if (f.b !== b) return true;
      var c = px(f.cell);
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - t * 1.25);
      drawMailLetter(c.x, c.y - cs * t * 0.5, cs * 0.34 * (1 + t * 0.3), now, Math.min(1, t * 3));
      // Bits of paper (or little hearts, for a kiss) flutter up and fade.
      for (var i = 0; i < 9; i++) {
        var an = -Math.PI / 2 + (i - 4) * 0.32, d = cs * (0.3 + t * 1.6), sw = Math.sin(now / 90 + i) * cs * 0.08;
        var x = c.x + Math.cos(an) * d + sw, y = c.y + Math.sin(an) * d;
        ctx.fillStyle = f.kiss ? (i % 2 ? '#e8457a' : '#ff9cc0') : (i % 3 ? '#fbf6ea' : '#c8283a');
        if (f.kiss) { var hs = cs * 0.09; ctx.beginPath(); ctx.moveTo(x, y + hs); ctx.bezierCurveTo(x - hs * 1.4, y, x - hs * 0.7, y - hs * 1.1, x, y - hs * 0.4); ctx.bezierCurveTo(x + hs * 0.7, y - hs * 1.1, x + hs * 1.4, y, x, y + hs); ctx.fill(); }
        else { ctx.save(); ctx.translate(x, y); ctx.rotate(t * 7 + i); ctx.fillRect(-cs * 0.06, -cs * 0.04, cs * 0.12, cs * 0.08); ctx.restore(); }
      }
      ctx.restore();
      return true;
    });
  }
  /* Days of the year with something special. Each runs by itself on the player's own date (or ?date=MM-DD to try
     one). Only Valentine's Day does something so far: one envelope in twenty holds a kiss instead of an arrow. */
  var DAY_EVENTS = [{ key: 'valentine', from: '02-14', to: '02-14' }, { key: 'halloween', from: '10-31', to: '10-31' }, { key: 'christmas', from: '12-24', to: '12-26' }, { key: 'newyear', from: '12-31', to: '01-01' }];
  function todayMD() {
    var q = (location.search.match(/[?&]date=(\d\d-\d\d)/) || [])[1];
    if (q) return q;
    var d = new Date(); return ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function dayEvent() {
    var md = todayMD();
    for (var i = 0; i < DAY_EVENTS.length; i++) { var ev = DAY_EVENTS[i]; if (ev.from <= ev.to ? md >= ev.from && md <= ev.to : md >= ev.from || md <= ev.to) return ev.key; }
    return '';
  }
  var KISS_NOTES = ['You stole my heart!', 'Be mine, Valentine?', 'Cupid\u2019s arrow found you!', 'Arrow-ly in love with you!', 'You\u2019re my favourite puzzle.', 'Sealed with a kiss.', 'Love is in the air, and on the water!', 'You and me, untangled.', 'XOXO from the lake.', 'My heart points to you.', 'You make my heart unwind.', 'Will you be my player two?'];
  function kissNow() {
    if (coop && coop.room && coop.room.boarding !== undefined && BOARDING[coop.room.boarding] && BOARDING[coop.room.boarding].kiss) return true;
    return dayEvent() === 'valentine' && (/[?&]kiss=1/.test(location.search) || Math.random() < 0.05);
  }
  /* Big moments over the whole screen: a codelock opening, a kiss. Drawn in HTML so they sit above everything and
     never take a tap. */
  // Kisses wait in line: a new one starts only when the one on screen is over.
  var kissQueue = [];
  function overscreen(kind, opts) {
    opts = opts || {};
    if (kind === 'kiss' && document.querySelector('.overfx.kiss')) { kissQueue.push(opts); return; }
    if (!document.getElementById('overfxCss')) {
      var st = document.createElement('style'); st.id = 'overfxCss';
      st.textContent = '.overfx{position:fixed;inset:0;z-index:60;pointer-events:none;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:10px;animation:ofxBg 1.9s ease forwards}' +
        '.overfx svg{width:min(46vw,46vh,260px);height:auto;overflow:visible}.overfx .ofxT{font:800 clamp(20px,5.4vmin,34px)/1.1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.18em;color:#3ee6c1;text-shadow:0 0 14px rgba(62,230,193,.8);animation:ofxT 1.9s ease forwards}' +
        '.overfx .ofxS{font:600 clamp(13px,3.2vmin,18px)/1.2 Figtree,system-ui,sans-serif;color:#dff;opacity:.9;animation:ofxT 1.9s ease forwards}' +
        '.overfx.kiss .ofxT{font-family:Figtree,system-ui,sans-serif;letter-spacing:.04em;color:#ff5c8a;text-shadow:0 0 16px rgba(255,92,138,.7)}.overfx.kiss .ofxS{color:#ffe3ec}' +
        '@keyframes ofxBg{0%{background:rgba(6,14,22,0)}12%{background:rgba(6,14,22,.66)}75%{background:rgba(6,14,22,.6)}100%{background:rgba(6,14,22,0)}}' +
        '.overfx.kiss{animation-name:ofxBgK}@keyframes ofxBgK{0%{background:rgba(60,0,24,0)}12%{background:rgba(60,0,24,.6)}75%{background:rgba(60,0,24,.55)}100%{background:rgba(60,0,24,0)}}' +
        '@keyframes ofxT{0%,30%{opacity:0;transform:translateY(8px)}45%,80%{opacity:1;transform:none}100%{opacity:0}}' +
        '@keyframes ofxIn{0%{opacity:0;transform:scale(.6)}18%{opacity:1;transform:scale(1.04)}26%{transform:scale(1)}82%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.12)}}' +
        '.overfx .ofxL{animation:ofxIn 1.9s ease forwards;transform-origin:50% 60%}' +
        '.overfx .shk{animation:ofxShk 1.9s cubic-bezier(.3,1.6,.5,1) forwards;transform-origin:78px 64px;transform-box:view-box}@keyframes ofxShk{0%,42%{transform:none}58%,100%{transform:translateY(-16px) rotate(-28deg)}}' +
        '.overfx .dg{animation:ofxDg .8s steps(1) forwards}@keyframes ofxDg{0%{opacity:1}100%{opacity:0}}.overfx .dgF{opacity:0;animation:ofxDgF .8s steps(1) forwards}@keyframes ofxDgF{0%{opacity:0}100%{opacity:1}}' +
        '.overfx .ring{animation:ofxRing 1.9s ease-out forwards;transform-origin:60px 92px;transform-box:view-box;opacity:0}@keyframes ofxRing{0%,44%{opacity:0;transform:scale(.4)}52%{opacity:1}100%{opacity:0;transform:scale(2.4)}}' +
        '.overfx .lips{animation:ofxLips 2.8s ease forwards;transform-origin:60px 60px;transform-box:view-box}@keyframes ofxLips{0%{transform:scale(.3);opacity:0}20%{transform:scale(1.15);opacity:1}30%{transform:scale(.95)}38%{transform:scale(1.05)}85%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.2)}}' +
        '.overfx .ht{animation:ofxHt 1.9s ease-out forwards;opacity:0;transform-box:view-box}@keyframes ofxHt{0%,20%{opacity:0;transform:translate(0,0) scale(.4)}35%{opacity:1}100%{opacity:0;transform:translate(var(--hx),-60px) scale(1.1)}}' +
        '.overfx.kiss,.overfx.kiss .ofxT,.overfx.kiss .ofxS{animation-duration:2.8s!important}' +
        // The escapee: it looks back, winds up, and is off to the right in a cloud of dust.
        '.overfx.flee{animation:ofxBgF 3.85s ease forwards!important}@keyframes ofxBgF{0%{background:rgba(14,20,44,0)}8%,86%{background:rgba(14,20,44,.74)}100%{background:rgba(14,20,44,0)}}' +
        '.overfx.flee .ofxT{color:#ffd76a;text-shadow:0 0 14px rgba(255,190,70,.6)}.overfx.flee .ofxT,.overfx.flee .ofxS{animation:ofxT2 3.85s ease forwards!important}.overfx.flee .ofxL{animation:ofxIn2 3.85s ease forwards!important}' +
        '.flRun{animation:flRun 3.85s ease-in forwards}@keyframes flRun{0%,8%{transform:none}13%{transform:translate(-9px,0) rotate(-5deg)}19%,34%{transform:translate(0,0) rotate(4deg)}26%{transform:translate(2px,-7px) rotate(2deg)}62%{transform:translate(20px,0) rotate(7deg)}84%,100%{transform:translate(190px,-4px) rotate(9deg)}}' +
        '.flLegA,.flLegB{transform-box:view-box;animation:flLeg .24s linear infinite alternate}.flLegA{transform-origin:46px 76px}.flLegB{transform-origin:66px 76px;animation-direction:alternate-reverse}@keyframes flLeg{from{transform:rotate(-34deg)}to{transform:rotate(34deg)}}' +
        '.flDust,.flSpd{animation:flDust .5s ease-out infinite}@keyframes flDust{0%{opacity:0;transform:translateX(10px)}35%{opacity:1}100%{opacity:0;transform:translateX(-14px)}}.flEye{animation:flEye 3.85s linear forwards}@keyframes flEye{0%,30%{transform:none}38%,100%{transform:translateX(3px)}}' +
        '.overfx.bang{animation-name:ofxBgB}@keyframes ofxBgB{0%{background:rgba(255,236,210,0)}5%{background:rgba(255,236,210,.85)}12%{background:rgba(22,6,6,.74)}80%{background:rgba(22,6,6,.66)}100%{background:rgba(22,6,6,0)}}' +
        // The lost-hostage screen holds its final picture a second longer before it fades.
        '.overfx.bang{animation:ofxBgB2 3.85s ease forwards!important}@keyframes ofxBgB2{0%{background:rgba(255,236,210,0)}3.7%{background:rgba(255,236,210,.85)}8.9%{background:rgba(22,6,6,.74)}85.2%{background:rgba(22,6,6,.66)}100%{background:rgba(22,6,6,0)}}' +
        '.overfx.bang .ofxT,.overfx.bang .ofxS{animation:ofxT2 3.85s ease forwards!important}@keyframes ofxT2{0%,22.2%{opacity:0;transform:translateY(8px)}33.3%,85.2%{opacity:1;transform:none}100%{opacity:0}}' +
        '.overfx.bang .ofxL{animation:ofxIn2 3.85s ease forwards!important}@keyframes ofxIn2{0%{opacity:0;transform:scale(.6)}13.3%{opacity:1;transform:scale(1.04)}19.2%{transform:scale(1)}86.7%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.12)}}' +
        // A sniper's TARGET DOWN (Counter-Snipe) plays the same screen 1 second shorter...
        '.overfx.bang.short,.overfx.bang.short .ofxT,.overfx.bang.short .ofxS,.overfx.bang.short .ofxL{animation-duration:2.85s!important}' +
        // ...and its broken arrow falls slowly, over most of the screen.
        '.overfx.bang.short .hL{animation:ofxHL3 2.85s ease-in-out forwards!important}@keyframes ofxHL3{0%,10%{transform:none;opacity:1}85%,100%{transform:translate(-16px,46px) rotate(-38deg);opacity:0}}' +
        '.overfx.bang.short .hR{animation:ofxHR3 2.85s ease-in-out forwards!important}@keyframes ofxHR3{0%,10%{transform:none;opacity:1}85%,100%{transform:translate(18px,52px) rotate(32deg);opacity:0}}' +
        // The broken arrow falls and is fully gone by the middle of the screen.
        '.overfx.bang .hL{animation:ofxHL2 3.85s ease-in forwards!important}@keyframes ofxHL2{0%,10.4%{transform:none;opacity:1}50%,100%{transform:translate(-16px,46px) rotate(-38deg);opacity:0}}' +
        '.overfx.bang .hR{animation:ofxHR2 3.85s ease-in forwards!important}@keyframes ofxHR2{0%,10.4%{transform:none;opacity:1}50%,100%{transform:translate(18px,52px) rotate(32deg);opacity:0}}' +
        '.overfx.bang .ofxT{color:#ff5a3c;text-shadow:0 0 14px rgba(255,90,60,.8)}.overfx.bang .ofxS{color:#ffd9cc}' +
        '.overfx .fl{animation:ofxFl .55s ease-out forwards;transform-origin:60px 62px;transform-box:view-box;opacity:0}@keyframes ofxFl{0%{opacity:1;transform:scale(.3)}30%{opacity:1;transform:scale(1.15)}100%{opacity:0;transform:scale(1.5)}}' +
        '.overfx .hL{animation:ofxHL 1.9s ease-in forwards;transform-box:view-box;transform-origin:60px 62px}@keyframes ofxHL{0%,10.4%{transform:none}100%{transform:translate(-16px,46px) rotate(-38deg);opacity:.2}}' +
        '.overfx .hR{animation:ofxHR 1.9s ease-in forwards;transform-box:view-box;transform-origin:60px 62px}@keyframes ofxHR{0%,10.4%{transform:none}100%{transform:translate(18px,52px) rotate(32deg);opacity:.2}}' +
        '.lessmove .overfx *{animation:none!important;opacity:1!important}';
      document.head.appendChild(st);
    }
    var el = document.createElement('div'); el.className = 'overfx ' + kind + (opts.short ? ' short' : ''); el.setAttribute('aria-live', 'polite');
    if (kind === 'unlock') {
      // A padlock with a four-digit code: the digits spin, settle on the code, and the shackle springs open.
      var code = opts.code || '0000', digits = '';
      for (var i = 0; i < 4; i++) {
        var x = 27 + i * 22, spin = '';
        for (var j = 0; j < 6; j++) spin += '<text class="dg" x="' + x + '" y="108" style="animation-delay:' + (j * 0.09 + i * 0.07) + 's;animation-duration:.09s;' + (j ? 'opacity:0;' : '') + '">' + ((+code[i] + j * 3 + 1) % 10) + '</text>';
        digits += spin + '<text class="dgF" x="' + x + '" y="108" style="animation-delay:' + (0.55 + i * 0.07) + 's;animation-duration:.01s">' + code[i] + '</text>';
      }
      el.innerHTML = '<svg viewBox="0 0 120 140" class="ofxL"><circle class="ring" cx="60" cy="92" r="40" fill="none" stroke="#3ee6c1" stroke-width="3"/>' +
        '<path class="shk" d="M34 66V44a26 26 0 0 1 52 0v22" fill="none" stroke="#9fb3c3" stroke-width="10" stroke-linecap="round"/>' +
        '<rect x="14" y="62" width="92" height="66" rx="12" fill="#17222e" stroke="#3ee6c1" stroke-width="3"/>' +
        '<rect x="22" y="88" width="76" height="28" rx="5" fill="#0b141c" stroke="#244150" stroke-width="1.5"/>' +
        '<g font-family="ui-monospace,Menlo,Consolas,monospace" font-weight="800" font-size="20" fill="#3ee6c1" text-anchor="middle">' + digits + '</g>' +
        '<circle cx="60" cy="76" r="3.4" fill="#3ee6c1"/></svg><div class="ofxT">' + (opts.title || 'UNLOCKED') + '</div><div class="ofxS">' + (opts.sub || '') + '</div>';
    } else if (kind === 'flee') {
      // The escapee looks back once, then makes a run for it on its own two feet.
      el.innerHTML = '<svg viewBox="0 0 120 140" class="ofxL"><g class="flDust"><circle cx="22" cy="104" r="7" fill="#fff" opacity=".7"/><circle cx="11" cy="99" r="5" fill="#fff" opacity=".5"/><circle cx="31" cy="99" r="4.500" fill="#fff" opacity=".6"/></g><path class="flSpd" d="M4 48H22M0 62H16M6 76H20" stroke="#fff" stroke-width="3.500" stroke-linecap="round" opacity=".75"/>' +
        '<g class="flRun"><g class="flLegA"><path d="M46 76L40 98L48 100" fill="none" stroke="#5b3112" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g><g class="flLegB"><path d="M66 76L74 97L82 97" fill="none" stroke="#5b3112" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>' +
        '<path d="M24 66H92" stroke="#8a4b1c" stroke-width="15" stroke-linecap="round"/><path d="M84 46L106 66L84 86" fill="none" stroke="#8a4b1c" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M36 60V72M48 60V72M60 60V72" stroke="#fff3df" stroke-width="5"/>' +
        '<g class="flEye"><circle cx="75" cy="62" r="7" fill="#fff"/><circle cx="88" cy="62" r="7" fill="#fff"/><circle cx="72" cy="62" r="3.200" fill="#2a1a16"/><circle cx="85" cy="62" r="3.200" fill="#2a1a16"/></g><path d="M66 46q5-9 9-1M100 40q3-8 8-2" fill="none" stroke="#bfe6ff" stroke-width="3" stroke-linecap="round"/></g></svg><div class="ofxT">' + (opts.title || 'IT ESCAPED!') + '</div><div class="ofxS">' + (opts.sub || '') + '</div>';
    } else if (kind === 'bang') {
      // The hostage arrow snaps in two at a muzzle flash, and both halves drop away.
      var ray = '';
      for (var q = 0; q < 12; q++) { var an = q * Math.PI / 6, r1 = q % 2 ? 22 : 36; ray += (q ? 'L' : 'M') + (60 + Math.cos(an) * r1).toFixed(1) + ' ' + (62 + Math.sin(an) * r1).toFixed(1); ray += 'L' + (60 + Math.cos(an + Math.PI / 12) * 12).toFixed(1) + ' ' + (62 + Math.sin(an + Math.PI / 12) * 12).toFixed(1); }
      el.innerHTML = '<svg viewBox="0 0 120 140" class="ofxL">' +
        '<g class="hL"><path d="M8 62H58" stroke="#8a4b1c" stroke-width="11" stroke-linecap="round"/><circle cx="40" cy="62" r="13" fill="#8a4b1c" stroke="#fff" stroke-width="2.5"/><circle cx="40" cy="57" r="4" fill="rgba(255,255,255,.35)"/><path d="M32 70a8 5 0 0 1 16 0Z" fill="rgba(255,255,255,.35)"/></g>' +
        '<g class="hR"><path d="M62 62H100" stroke="#8a4b1c" stroke-width="11" stroke-linecap="round"/><path d="M98 50L112 62L98 74" fill="none" stroke="#8a4b1c" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></g>' +
        '<path class="fl" d="' + ray + 'Z" fill="#fff3c4" stroke="#ffb02e" stroke-width="2"/>' +
        '</svg><div class="ofxT">' + (opts.title || 'IT ESCAPED!') + '</div><div class="ofxS">' + (opts.sub || '') + '</div>';
    } else {
      var hearts = '';
      for (var h = 0; h < 9; h++) hearts += '<g transform="translate(' + (28 + h * 7) + ' 64) scale(1.5)"><path class="ht" style="--hx:' + ((h - 4) * 10) + 'px;animation-delay:' + (0.25 + h * 0.06) + 's" d="M6 11C-2 5 0-1 3-1c2 0 3 2 3 2s1-2 3-2c3 0 5 6-3 12z" fill="' + (h % 2 ? '#ff5c8a' : '#ffb3c8') + '"/></g>';
      // A big beating heart, with one of many little love notes.
      var note = KISS_NOTES[Math.floor(Math.random() * KISS_NOTES.length)];
      el.innerHTML = '<svg viewBox="0 0 120 120"><defs><radialGradient id="hgK" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#ff9cbc"/><stop offset=".55" stop-color="#ff3d7a"/><stop offset="1" stop-color="#c4103c"/></radialGradient></defs>' + hearts +
        '<g class="lips"><path d="M60 100C22 74 10 54 14 38C18 22 36 16 48 24C54 28 58 33 60 38C62 33 66 28 72 24C84 16 102 22 106 38C110 54 98 74 60 100Z" fill="url(#hgK)" stroke="#fff" stroke-opacity=".55" stroke-width="2"/>' +
        '<ellipse cx="38" cy="40" rx="9" ry="5.5" fill="#fff" opacity=".45" transform="rotate(-30 38 40)"/></g></svg><div class="ofxT">' + (opts.title || T0(note)) + '</div><div class="ofxS">' + (opts.sub || T0('Happy Valentine\u2019s Day')) + '</div>';
    }
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); if (kind === 'kiss' && kissQueue.length) overscreen('kiss', kissQueue.shift()); }, kind === 'kiss' ? 2900 : kind === 'flee' ? 3950 : kind === 'bang' ? (opts.short ? 2950 : 3950) : 2000);
  }
  // A codelock's code: four digits that are always the same for the same pair.
  // Codelock pairs are numbered 1, 2, 3… across the room: code card and padlock show the same number.
  function numberLocks(boards) {
    var n = 0;
    boards.forEach(function (l) { l.arrows.forEach(function (a) { if (a.courier) { n++; a.pairNo = n; var t = boards[a.courier.b] && boards[a.courier.b].arrows[a.courier.id]; if (t) t.pairNo = n; } }); });
  }
  function lockCode(b, id) { var h = (b * 7919 + id * 104729 + 12345) % 10000; return ('000' + h).slice(-4); }
  // Codelock: the code arrow carries a chip card with the number of the board it unlocks; the locked arrow wears a
  // padlock with the number of the board its code arrow is on.
  var TECH = { body: '#17222e', glow: '#3ee6c1', chip: '#e7b84a' };
  function drawKeycard(c, r, color, label) {
    ctx.save(); ctx.translate(c.x, c.y); ctx.globalAlpha = 1; ctx.lineJoin = 'round';
    var w = r * 1.8, h = r * 1.25;
    ctx.fillStyle = TECH.body; ctx.strokeStyle = color; ctx.lineWidth = Math.max(1, r * 0.13);
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, r * 0.2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = TECH.chip; ctx.beginPath(); ctx.roundRect(-w * 0.38, -h * 0.24, w * 0.3, h * 0.48, r * 0.06); ctx.fill();
    ctx.strokeStyle = TECH.body; ctx.lineWidth = Math.max(0.6, r * 0.05);
    ctx.beginPath(); ctx.moveTo(-w * 0.38, 0); ctx.lineTo(-w * 0.08, 0); ctx.moveTo(-w * 0.23, -h * 0.24); ctx.lineTo(-w * 0.23, h * 0.24); ctx.stroke();
    ctx.fillStyle = TECH.glow; ctx.font = '800 ' + Math.round(r * 0.78) + 'px ui-monospace,Menlo,monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, w * 0.2, r * 0.04);
    ctx.restore();
  }
  function drawPadlock(c, r, label, open, alpha) {
    ctx.save(); ctx.translate(c.x, c.y); ctx.globalAlpha = alpha === undefined ? 1 : alpha; ctx.lineCap = 'round';
    ctx.strokeStyle = TECH.body; ctx.lineWidth = Math.max(1.4, r * 0.26);
    ctx.save(); if (open) { ctx.translate(-r * 0.5, -r * 0.05); ctx.rotate(-0.55 * open); ctx.translate(r * 0.5, r * 0.05 - r * 0.45 * open); }
    ctx.beginPath(); ctx.arc(0, -r * 0.3, r * 0.5, Math.PI, 0); ctx.lineTo(r * 0.5, -r * 0.05); ctx.moveTo(-r * 0.5, -r * 0.3); ctx.lineTo(-r * 0.5, -r * 0.05); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = open ? TECH.glow : TECH.body; ctx.beginPath(); ctx.roundRect(-r * 0.85, -r * 0.2, r * 1.7, r * 1.15, r * 0.22); ctx.fill();
    ctx.strokeStyle = open ? TECH.body : TECH.glow; ctx.lineWidth = Math.max(0.8, r * 0.08); ctx.beginPath(); ctx.roundRect(-r * 0.7, -r * 0.06, r * 1.4, r * 0.87, r * 0.14); ctx.stroke();
    ctx.fillStyle = open ? TECH.body : TECH.glow; ctx.font = '800 ' + Math.round(r * 0.72) + 'px ui-monospace,Menlo,monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, r * 0.4);
    ctx.restore();
  }
  // An envelope lying on the board: sealed with a red heart, it drops in when it lands and bobs on the water.
  function drawMailLetter(x, y, r, now, open) {
    var a0 = ctx.globalAlpha;
    ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round';
    var w = r * 1.9, h = r * 1.3;
    ctx.globalAlpha = a0 * 0.2; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(0, h * 0.62, w * 0.46, h * 0.14, 0, 0, 7); ctx.fill(); ctx.globalAlpha = a0;
    ctx.rotate(reduced ? 0 : Math.sin(now / 520) * 0.06);
    ctx.fillStyle = '#fbf6ea'; ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = Math.max(1, r * 0.08);
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, r * 0.1); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-w / 2, h / 2); ctx.lineTo(-w * 0.08, h * 0.02); ctx.moveTo(w / 2, h / 2); ctx.lineTo(w * 0.08, h * 0.02); ctx.stroke();
    var fy = open ? -h * (0.5 + 0.75 * open) : h * 0.12;
    ctx.fillStyle = '#f1e6cf'; ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(0, fy); ctx.lineTo(w / 2, -h / 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (!open) {
      ctx.fillStyle = '#c8283a'; ctx.beginPath();
      var hs = r * 0.3, hy = h * 0.08;
      ctx.moveTo(0, hy + hs * 0.9); ctx.bezierCurveTo(-hs * 1.4, hy - hs * 0.1, -hs * 0.7, hy - hs * 1.1, 0, hy - hs * 0.35); ctx.bezierCurveTo(hs * 0.7, hy - hs * 1.1, hs * 1.4, hy - hs * 0.1, 0, hy + hs * 0.9); ctx.fill();
    }
    ctx.restore();
  }
  function drawSeal(c, r, label) {
    ctx.save(); ctx.translate(c.x, c.y); ctx.globalAlpha = 1;
    ctx.fillStyle = '#b8282e'; ctx.beginPath();
    for (var i = 0; i < 12; i++) { var an = i * Math.PI / 6, rr = i % 2 ? r * 0.88 : r; ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = Math.max(1, r * 0.1); ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, 7); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '700 ' + Math.round(r * 0.8) + 'px Figtree,system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, r * 0.05);
    ctx.restore();
  }
  function drawCrosshair(c, r, color) {
    ctx.save(); ctx.translate(c.x, c.y); ctx.globalAlpha = 1;
    ctx.fillStyle = colors.card; ctx.strokeStyle = color; ctx.lineWidth = Math.max(1, r * 0.15); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.45, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -r * 0.95); ctx.lineTo(0, -r * 0.6); ctx.moveTo(0, r * 0.6); ctx.lineTo(0, r * 0.95); ctx.moveTo(-r * 0.95, 0); ctx.lineTo(-r * 0.6, 0); ctx.moveTo(r * 0.6, 0); ctx.lineTo(r * 0.95, 0); ctx.stroke();
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(0, 0, r * 0.13, 0, 7); ctx.fill();
    ctx.restore();
  }
  function drawReverseIcon(c, r, color) {
    ctx.save(); ctx.translate(c.x, c.y); ctx.globalAlpha = 1;
    ctx.fillStyle = colors.card; ctx.strokeStyle = color; ctx.lineWidth = Math.max(1, r * 0.14); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke();
    [[-1, -0.3], [1, 0.3]].forEach(function (q) {
      var dir = -q[0], y = q[1] * r;
      ctx.beginPath(); ctx.moveTo(-dir * r * 0.5, y); ctx.lineTo(dir * r * 0.5, y); ctx.moveTo(dir * r * 0.18, y - r * 0.26); ctx.lineTo(dir * r * 0.5, y); ctx.lineTo(dir * r * 0.18, y + r * 0.26); ctx.stroke();
    });
    ctx.restore();
  }
  function drawGhostIcon(c, r, ghostForm, now) {
    var bob = reduced || !ghostForm ? 0 : Math.sin(now / 340) * r * 0.1;
    ctx.save(); ctx.translate(c.x, c.y + bob); ctx.globalAlpha = ghostForm ? 0.7 : 1;
    ctx.fillStyle = ghostForm ? 'rgba(255,255,255,.75)' : '#fff'; ctx.strokeStyle = '#55607a'; ctx.lineWidth = Math.max(1, r * 0.09);
    ctx.beginPath(); ctx.moveTo(-r * 0.8, r * 0.85); ctx.lineTo(-r * 0.8, -r * 0.1); ctx.arc(0, -r * 0.1, r * 0.8, Math.PI, 0); ctx.lineTo(r * 0.8, r * 0.85);
    [0.48, 0.16, -0.16, -0.48].forEach(function (k, i) { ctx.lineTo(r * k, i % 2 ? r * 0.85 : r * 0.55); });
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2a3048'; ctx.beginPath(); ctx.arc(-r * 0.28, -r * 0.15, r * 0.13, 0, 7); ctx.arc(r * 0.28, -r * 0.15, r * 0.13, 0, 7); ctx.fill();
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function drawPhaseIcon(c, r, color, now) {
    ctx.globalAlpha = 1; ctx.fillStyle = colors.card; ctx.strokeStyle = color; ctx.lineWidth = Math.max(1.4, r * 0.13);
    ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, 7); ctx.fill(); ctx.stroke();
    // Two overlapping rings: one thing passing through another.
    var o = reduced ? r * 0.28 : r * (0.22 + 0.1 * Math.sin(now / 380));
    ctx.lineWidth = Math.max(1.2, r * 0.12);
    ctx.beginPath(); ctx.arc(c.x - o, c.y, r * 0.42, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.arc(c.x + o, c.y, r * 0.42, 0, 7); ctx.stroke();
  }
  function cardShape(x, y, w, h, angle) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
    ctx.fillStyle = '#d4161f'; ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(1, w * 0.07);
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, w * 0.12); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function drawMiniCard(c, h) { ctx.globalAlpha = 1; cardShape(c.x, c.y, h * 0.7, h, 0.14); }
  // The moment of a red card: a big card is thrust up over the arrow, then shrinks onto it.
  function drawRedCards(now) {
    var l = current.level;
    cards = cards.filter(function (card) {
      var t = (now - card.start) / 1250;
      if (t >= 1) return false;
      if (t < 0) return true;
      // A card belongs to the board it was shown on; on another board it waits unseen.
      if (card.lvl && card.lvl !== l) return true;
      var a = l.arrows[card.id];
      if (!a || state.removed[a.id]) return false;
      var home = pointAlong(a.cells, lengthOf(a) / 2), big = Math.max(84, cs * 2.2);
      var over = { x: Math.min(vw - big * 0.45, Math.max(big * 0.45, home.x)), y: Math.max(viewTop + big * 0.55, home.y - cs * 0.9) };
      var rise = Math.min(1, t / 0.14), back = 1.7, pop = Math.max(0, 1 + (back + 1) * Math.pow(rise - 1, 3) + back * Math.pow(rise - 1, 2));
      var leave = t > 0.72 ? ease((t - 0.72) / 0.28) : 0;
      var size = (big * pop) * (1 - leave) + cs * 0.34 * leave;
      var x = over.x + (home.x - over.x) * leave, y = over.y + (home.y - over.y) * leave;
      var wob = reduced ? 0 : Math.sin(t * 22) * 0.07 * (1 - leave);
      ctx.globalAlpha = (1 - leave) * 0.5 * (t < 0.5 ? 1 : 1 - (t - 0.5) * 2);
      ctx.strokeStyle = '#d4161f'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(home.x, home.y, cs * (0.4 + t * 2.1), 0, 7); ctx.stroke();
      ctx.globalAlpha = 1; ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 12 * (1 - leave);
      cardShape(x, y, size * 0.7, size, 0.14 + wob);
      ctx.shadowBlur = 0;
      return true;
    });
    ctx.globalAlpha = 1;
  }
  function badge(p, r, fill, text, label, edge) {
    if (!p) return;
    ctx.globalAlpha = 1; ctx.fillStyle = fill;
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill();
    if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = 1.5; ctx.stroke(); }
    ctx.fillStyle = text;
    ctx.font = '600 ' + Math.round(r * 1.2) + 'px Figtree,system-ui,sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, p.x, p.y + 1);
  }
  function mixColor(a, b, t) {
    var pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16), out = '#';
    [16, 8, 0].forEach(function (sh) {
      var x = (pa >> sh) & 255, y = (pb >> sh) & 255, v = Math.round(x + (y - x) * t);
      out += (v < 16 ? '0' : '') + v.toString(16);
    });
    return out;
  }
  // The point at a given distance along a path of grid points, for centring badges.
  function pointAlong(pts, at) {
    var dist = 0;
    for (var i = 0; i < pts.length - 1; i++) {
      var seg = Math.abs(pts[i + 1][0] - pts[i][0]) + Math.abs(pts[i + 1][1] - pts[i][1]);
      if (seg && at <= dist + seg) {
        var k = (at - dist) / seg;
        return px([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]);
      }
      dist += seg;
    }
    return px(pts[pts.length - 1]);
  }
  function addRipple(p, color, size, delay) {
    ripples.push({ x: p.x, y: p.y, color: color, size: size || 2.4, start: performance.now() + (delay || 0) });
  }

  /* ---------- Input ---------- */
  function arrowAt(cx, cy) {
    var l = current.level, gx = (cx - ox) / cs, gy = (cy - oy) / cs, best = -1, bestD = 0.85;
    // The slingshot: tap it to aim, then tap one of the four chevrons. A tap anywhere else puts the aim away.
    if (l.sling && !ended) {
      var sx = l.sling.x + 0.5, sy = l.sling.y + 0.5;
      if (aim && state.loaded !== -1) {
        for (var d = 0; d < 4; d++) if (Math.hypot(gx - sx - E.DX[d] * 0.95, gy - sy - E.DY[d] * 0.95) < 0.55) return -11 - d;
        if (Math.hypot(gx - sx, gy - sy) < 0.5) return -10;
        return -9;
      }
      if (Math.hypot(gx - sx, gy - sy) < 0.5) return -10;
    }
    // Envelopes lying on the board can be tapped open.
    if (state.envAt) Object.keys(state.envAt).forEach(function (k) {
      var d = Math.hypot(gx - (k % l.w) - 0.5, gy - Math.floor(k / l.w) - 0.5);
      if (d < bestD) { bestD = d; best = state.envAt[k]; }
    });
    // Forgiving hit test: the nearest live arrow cell within most of a cell.
    l.arrows.forEach(function (a) {
      if (state.removed[a.id] || moonHides(a)) return;
      a.cells.forEach(function (c) {
        var d = Math.hypot(gx - c[0] - 0.5, gy - c[1] - 0.5);
        if (d < bestD) { bestD = d; best = a.id; }
      });
    });
    return best;
  }
  /* Moonlight's Shine: which tiles the moonlight reaches. It never goes dark again once lit, and an arrow with
     any part in the light shows whole. Arrows still in the dark can't be tapped. */
  function moonSeen() {
    // Open water joined to the sea off the board (through empty tiles, side to side) is clear, and so is one tile
    // beside it. Pockets shut in by arrows stay hidden until they open onto it.
    var l = current.level, w = l.w, h = l.h, seen = state.moonSeen || (state.moonSeen = {}), open = {}, q = [];
    var empty = function (k) { var o = l.grid[k]; return o === -1 || state.removed[o]; };
    for (var x = 0; x < w; x++) for (var y = 0; y < h; y++) if ((x === 0 || y === 0 || x === w - 1 || y === h - 1)) { var k0 = y * w + x; seen[k0] = 1; if (empty(k0) && !open[k0]) { open[k0] = 1; q.push(k0); } }
    while (q.length) {
      var k = q.pop(), cx = k % w, cy = Math.floor(k / w);
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var nx = cx + d[0], ny = cy + d[1]; if (nx < 0 || ny < 0 || nx >= w || ny >= h) return;
        var nk = ny * w + nx; seen[nk] = 1;
        if (!open[nk] && empty(nk)) { open[nk] = 1; q.push(nk); }
      });
    }
    return seen;
  }
  function moonHides(a) {
    if (!current || current.goal !== 'moon' || state.removed[a.id]) return false;
    var seen = moonSeen(), w = current.level.w;
    return !a.cells.some(function (c) { return seen[c[1] * w + c[0]]; });
  }
  /* Moonlight's Shine: a night board with no board of its own. Arrows the moonlight reaches (touching open water
     joined to the sea, or one tile from it) fade in, each in its own colour with a faint glow of it; the rest stay
     unseen. litAt says when each arrow first came into the moonlight. */
  var MOON_INKS = ['#8fd3ff', '#ff9ec7', '#9fb4ff', '#9df5b4', '#c9b0ff', '#ffab7a', '#6fe8d8', '#f4c6ff', '#b8e986'];
  function moonInk(a) { if (!current || current.goal !== 'moon') return arrowColor(a); litMode = true; var c = arrowColor(a); litMode = false; return c; }
  function moonLit(now, l) {
    var first = !state.moonStarted;
    l.arrows.forEach(function (a) { if (!a.litAt && !state.removed[a.id] && !moonHides(a)) a.litAt = first ? 1 : now; });
    state.moonStarted = true;
  }
  function hintStillGood() {
    if (hintArrow < 0) return;
    if (state.removed[hintArrow] || !E.canLaunch(current.level, state, hintArrow)) { hintArrow = -1; return; }
    if (current.mode === 'challenge' || special()) return;
    var probe = { picked: state.picked, removed: state.removed.slice(), launches: state.launches, lives: null, history: [], frozen: {}, burning: Object.assign({}, state.burning), ghostFlip: state.ghostFlip, arrowsRef: current.level.arrows };
    E.tap(current.level, probe, hintArrow);
    var sol = E.solve(current.level, probe, current.level.big ? 2000 : 30000);
    if (!sol.solved && !sol.exhausted) hintArrow = -1;
  }
  // Flowers a bee took early, because they alone were holding up the board.
  function takeEarlyFlowers(now) {
    var l = current.level, log = state.rescued;
    if (log) {
      log.fire.forEach(function (k) { addRipple(px([k % l.w, Math.floor(k / l.w)]), '#ff8a22', 2); });
      log.ice.forEach(function (id) { var m = l.arrows[id]; addRipple(px(m.cells[m.cells.length >> 1]), '#3f9fd8', 2.4); });
      log.freed.forEach(function (id) { if (state.freed && state.freed[id]) focusArrow(id); });
      state.rescued = null;
    }
    if (bee && l.flowers && l.flowers[bee.index] && state.picked && state.picked[l.flowers[bee.index][1] * l.w + l.flowers[bee.index][0]]) sendBee(state.launches, now + 300);
    (state.pickedNew || []).splice(0).forEach(function (k) {
      var p = px([k % l.w, Math.floor(k / l.w)]), right = p.x > vw / 2;
      beesLeaving.push({ from: { x: p.x, y: p.y - cs * 0.28 }, to: { x: right ? vw + 70 : -70, y: 40 + ((k * 61) % 200) }, start: now, seed: (k % l.w) * 7 + Math.floor(k / l.w) * 3 });
    });
  }
  function onTap(id) {
    if (ended || (current.coop && coop && coop.saved)) return;
    if (id >= 0 || id <= -9) dropOldBoard();
    if (special() && busy()) return;
    if (id <= -9) { if (special()) specialTapCode(id); return; }
    if (id < 0) return;
    if (aim) { aim = null; }
    if (current.coop && coop && coop.online && !netApplying) {
      // Online: only your own board, and the server decides. Its answer comes back as an event every phone applies.
      if (coop.idx !== coop.you) { nudges[id] = performance.now() + 360; pluck(220, 0, 0.07, 0.3); setCaption('This is ' + coopName(coop.idx) + '\'s board. You can watch, but only play your own.'); return; }
      netSend({ t: 'tap', b: coop.idx, id: id });
      return;
    }
    if (current.coop && !(coop && coop.online) && !coopAllow(id)) return;
    if (current.goal === 'snipe' && current.level.arrows[id].hostage) { nudges[id] = performance.now() + 360; pluck(220, 0, 0.07, 0.3); setCaption('Too quick for you: only a sniper shot from the other board can stop this escapee.'); return; }
    var l = current.level, now = performance.now(), sk0 = special();
    if (current.mode === 'poem') poemSnap();
    var rt = sk0 ? E.roomTap(roomLevels(), roomStates(), curIdx(), id, inRoom() ? coop.room.kick || { b: 0, x: 0, y: 0 } : { b: 0, x: 0, y: 0 }, !following()) : null, res = rt ? rt.res : E.tap(l, state, id);
    if (current.mode === 'poem' && !res.ok && !(res.pushed && res.pushed.some(function (pu) { return pu.moved; }))) poemUndo.pop();
    if (res.pushed) { specialPushed(rt, res, now); if (inRoom()) coopSyncLives(); refresh(); whenIdle(specialCheck); return; }
    if (res.eggs) {
      // The arrow reaches the nest and the eggs break: the level is lost.
      var er = res.results.filter(function (r) { return r.check.nest; })[0], em = l.arrows[er.id];
      bounces[er.id] = { start: now, reach: Math.max(0.14, er.check.dist - 0.62), pts: trackOf(em, er.check) };
      var cell = er.check.at;
      specialFxAdd({ kind: 'eggs', b: curIdx(), cell: cell, start: now + 180, dur: 900 });
      collisions++; ended = true; refresh();
      setTimeout(function () { thud(); pluck(196, 0, 0.12, 0.6); pluck(185, 0.12, 0.1, 0.8); buzz(40); }, 180);
      setCaption('The eggs broke!');
      setTimeout(function () { ended = false; finish(false, 'eggs'); }, 1300);
      return;
    }
    takeEarlyFlowers(now);
    if (res.notReady) {
      // Waiting arrows give a small shake and a soft sound. It costs nothing.
      nudges[id] = now + 360;
      if (l.arrows[id].key !== undefined) blockerGlow[l.arrows[id].key] = now + 500;
      pluck(220, 0, 0.07, 0.3); buzz(6);
      track('not_ready', { arrow: id, frozen: state.frozen[id] !== undefined });
      return;
    }
    if (res.opened !== undefined) {
      // An envelope opens: tapped, or bumped into on purpose (no life lost). The arrow inside comes out, unless it
      // holds a Valentine's Day kiss.
      if (res.bumped) res.results.forEach(function (r) { var m = l.arrows[r.id]; bounces[r.id] = { start: now, reach: r.check.clear ? 0.18 : Math.max(0.14, r.check.dist - 0.62), pts: trackOf(m, r.check) }; });
      var cm = l.arrows[res.opened], kiss = kissNow();
      if (kiss) state.removed[cm.id] = true;
      envFx.push({ b: curIdx(), cell: E.headOf(cm), start: now, kiss: kiss });
      if (!kiss) { blockerGlow[cm.id] = now + 900; cm.appearAt = now; }
      addRipple(px(E.headOf(cm)), kiss ? '#e8457a' : '#c8283a', 2.2);
      pluck(784, 0, 0.1, 0.4); pluck(1046.5, 0.12, 0.1, 0.5); pluck(1318.5, 0.24, 0.08, 0.6); buzz(10);
      if (kiss) { overscreen('kiss'); setCaption('A kiss! Happy Valentine\u2019s Day.'); }
      else setCaption(res.bumped ? 'Bumped open: an arrow came out of the envelope.' : 'The envelope opened: an arrow came out.');
      boardLayer = null;
      refresh();
      if (current.coop && coop) { coopNav(); if (coopAllWon()) { finish(true); return; } setTimeout(coopRoomRescue, 700); }
      else if (E.isWon(state)) { finish(true); return; }
      return;
    }
    if (res.thawed && current.mode === 'challenge') setTimeout(challengeCheck, 0);
    if (res.thawed) {
      // Cracking ice: the arrow bounces back, the other arrow is free, and no life is lost.
      res.results.forEach(function (r) {
        var m = l.arrows[r.id];
        bounces[r.id] = { start: now, reach: r.check.clear ? 0.18 : Math.max(0.14, r.check.dist - 0.62), pts: m.kind === 'compass' ? null : trackOf(m, r.check) };
      });
      res.thawed.forEach(function (t) { var a = l.arrows[t]; addRipple(px(a.cells[a.cells.length >> 1]), '#3f9fd8', 2); blockerGlow[t] = now + 420; });
      seasonSound('crackSound'); buzz(14);
      track('thaw', { arrows: res.thawed });
      refresh();
      return;
    }
    if (res.ok) {
      res.results.forEach(function (r) {
        var m = l.arrows[r.id], c = r.check, pts = trackOf(m, c), len = lengthOf(m);
        var ex = pts[pts.length - 2], edge = (function () {
          var x = ex[0], y = ex[1];
          while (x >= 0 && y >= 0 && x < l.w && y < l.h) { x += E.DX[c.endDir]; y += E.DY[c.endDir]; }
          return px([x, y]);
        })();
        var body = m.kind === 'compass' ? 0 : m.cells.length - 1;
        var travel = body + c.dist + screenCells() + len;
        var sc = reduced ? 0.45 : 1;
        flights.push({ pts: pts, len: len, travel: travel, start: now, duration: sc * Math.min(1500, 480 + travel * 42), ghosty: !!m.phase, sniper: !!m.sniper, color: hintArrow === m.id || (m.kind === 'twin' && hintArrow === m.twin) ? colors.hint : moonInk(m), edge: edge, rayCells: body + c.dist - 1 });
      });
      if (res.triggered && res.triggered.length) playTriggered(res, l, now, flights.slice(-res.results.length));
      addPraise(l.arrows[id], now);
      var f = noteFor(state.launches - 1), gone = res.results.filter(function (r) { return r.id === id; })[0] || res.results[0];
      tuneNote(f, gone.check.endDir, l.arrows[id].cells.length);
      pluck(f, 0, 0.2, 1.5);
      if (res.results.some(function (r) { return state.freed && state.freed[r.id]; })) {
        [1, 1.5, 2, 3].forEach(function (x, i) { pluck(f * x, i * 0.07, 0.11, 1.2); });
        flights.slice(-res.results.length).forEach(function (fl) { fl.color = GOLDEN.body; fl.gold = true; });
      }
      buzz(8);
      l.arrows.forEach(function (x) { if (x.kind === 'compass' && !state.removed[x.id]) angles[x.id] += 90; if (x.uno !== undefined) unoFlip[x.id] = now; });
      res.results.forEach(function (r) {
        l.arrows.forEach(function (x) {
          if (x.key !== r.id || state.removed[x.id]) return;
          wakes.push({ from: px(l.arrows[r.id].cells[0]), to: px(x.cells[0]), start: now });
          pluck(880, 0.42, 0.12, 0.9); pluck(1318.5, 0.5, 0.1, 1.1);
        });
      });
      if (!res.won) applySeasonEvents(E.seasonStep(l, state), now);
      if (!res.won) l.arrows.forEach(function (x, i) {
        if (x.red === state.launches && !state.removed[x.id] && E.isRedCarded(state, x)) {
          cards.push({ id: x.id, lvl: l, start: now + 200 + cards.length * 170 });
          if (cards.length === 1 || i % 2 === 0) { seasonSound('redCardSound'); buzz(30); }
          track('red_card', { arrow: x.id });
        }
      });
      if (rt && rt.tackles) res.tackles = rt.tackles;
      if (rt && rt.held) res.held = rt.held;
      if (current.coop) coopAfterLaunch(id, res, now);
      hintStillGood();
      var sk = special();
      if (sk) animFalls(120);
      if (sk === 'football' || sk === 'poem') whenIdle(specialCheck);
      else if (res.won && current.coop && !coopAllWon()) { setCaption('Board ' + (coop.idx + 1) + ' cleared! Help clear the others.'); if (sk) whenIdle(specialCheck); }
      else if ((res.won || (current.coop && coopAllWon())) && !(coop && coop.online) && current.mode !== 'challenge') { bee = null; finish(true); }
      else if (sk) whenIdle(specialCheck);
    } else {
      collisions++;
      res.results.forEach(function (r) {
        var m = l.arrows[r.id], pts = trackOf(m, r.check);
        if (m.kind === 'compass') pts = null;
        if (r.check.clear) { bounces[r.id] = { start: now, reach: 0.18, pts: pts }; return; }
        bounces[r.id] = { start: now, reach: Math.max(0.14, r.check.dist - 0.62), pts: pts };
        blockerGlow[r.check.blocker] = now + 420;
        if (r.check.fire) { var fh = E.tipOf(l.arrows[r.id], state), fd = r.check.endDir; igniteArrow(l.arrows[r.id], now, px([fh[0] + E.DX[fd] * (r.check.dist - 0.5), fh[1] + E.DY[fd] * (r.check.dist - 0.5)])); seasonSound('fireSound'); }
        track('collision', { arrow: r.id, blocker: r.check.blocker, fire: !!r.check.fire, flower: !!r.check.flower });
      });
      thud(); buzz(26);
      if (res.results.some(function (r) { return r.check.wall; })) setCaption('A wooden wall is in the way. A bird thrown from the slingshot can break it.');
      if (res.failed && !(current.coop && coop && coop.online)) finish(false, 'lives');
    }
    if (res.ok && res.failed && !(current.coop && coop && coop.online)) setTimeout(function () { if (!ended) finish(false, 'lives'); }, 900);
    if (current.coop) coopSyncLives();
    if (current.mode === 'challenge') challengeCheck();
    refresh();
  }
  /* Trigger-happy arrows fire the moment a moving arrow crosses their line of sight: each one starts when the arrow
     that set it off reaches that tile, and a blocked one bounces right then and costs a life. */
  function easeBack(q) { q = Math.max(0, Math.min(1, q)); return (-0.28 + Math.sqrt(0.0784 + 2.88 * q)) / 1.44; }
  function playTriggered(res, l, now, made) {
    var info = {}, game = current;
    res.results.forEach(function (r, k) { var fl = made[k]; if (fl) info[r.id] = { start: fl.start, duration: fl.duration, travel: fl.travel, n: l.arrows[r.id].cells.length }; });
    res.triggered.forEach(function (tr) {
      var p = info[tr.by]; if (!p) return;
      var moved = Math.max(0, tr.step - p.n + 1), at = p.start + easeBack(moved / p.travel) * p.duration, m = l.arrows[tr.id];
      var delay = Math.max(0, at - now);
      if (tr.ok) {
        var c = tr.check, pts = trackOf(m, c), len = lengthOf(m), body = m.kind === 'compass' ? 0 : m.cells.length - 1, travel = body + c.dist + screenCells() + len, sc = reduced ? 0.45 : 1;
        var ex = pts[pts.length - 2], x = ex[0], y = ex[1];
        while (x >= 0 && y >= 0 && x < l.w && y < l.h) { x += E.DX[c.endDir]; y += E.DY[c.endDir]; }
        var fl = { pts: pts, len: len, travel: travel, start: at, duration: sc * Math.min(1500, 480 + travel * 42), color: arrowColor(m), rayCells: body + c.dist, edge: px([x, y]) };
        flights.push(fl); info[tr.id] = { start: fl.start, duration: fl.duration, travel: travel, n: m.cells.length };
        setTimeout(function () { pluck(880, 0, 0.12, 0.6); pluck(1318.5, 0.05, 0.1, 0.7); buzz(10); }, delay);
      } else {
        collisions++;
        setTimeout(function () {
          if (current !== game) return;
          bounces[tr.id] = { start: performance.now(), reach: Math.max(0.14, tr.check.dist - 0.62), pts: trackOf(m, tr.check) };
          if (tr.check.blocker >= 0) blockerGlow[tr.check.blocker] = performance.now() + 420;
          thud(); buzz(26); setCaption('A trigger-happy arrow fired into something. A life is lost.');
          refresh();
        }, delay);
      }
    });
  }
  // Normal boards react on touch. Big boards wait for release, so a drag moves the view instead of playing an arrow.
  var ptrs = {}, gesture = null;
  function ptrList() { return Object.keys(ptrs).map(function (k) { return ptrs[k]; }); }
  function jumpFromMinimap(x, y) {
    if (!cam || cs <= fitCs * 1.04) return false;
    var r = miniRect();
    if (x < r.x - 4 || x > r.x + r.w + 4 || y < r.y - 4 || y > r.y + r.h + 4) return false;
    cam.zoom = null; cam.anim = { cx: (x - r.x) / r.sc, cy: (y - r.y) / r.sc };
    return true;
  }
  // Arrows whose hold shows something on another board.
  function holdable(a) { return (a.coopGroup !== undefined && stillLinked(a)) || a.sniper || a.portal || a.courier || (a.sealFrom && sealedNowA(a)) || a.mail; }
  canvas.addEventListener('pointerdown', function (ev) {
    if (!current || $('sheetHost').firstChild) return;
    audio();
    if (!cam) {
      var hitId = arrowAt(ev.clientX, ev.clientY), coopTwin = current.coop && coop && hitId >= 0 && holdable(current.level.arrows[hitId]) && !ended;
      if (ev.pointerType === 'touch') {
        // Touch waits a moment before playing, so a second finger (a pinch to zoom) cancels the tap instead of costing a life.
        if (touchMulti) return;
        if (coopTwin) { coopHoldStart(hitId, ev.pointerId); return; }
        pendingTap = { id: hitId, pid: ev.pointerId, x: ev.clientX, y: ev.clientY, timer: setTimeout(firePendingTap, 130) };
        return;
      }
      // A cross-board twin waits a moment: a quick tap plays it, holding it looks at its partners.
      if (coopTwin) { coopHoldStart(hitId, ev.pointerId); return; }
      onTap(hitId); return;
    }
    if (jumpFromMinimap(ev.clientX, ev.clientY)) return;
    try { canvas.setPointerCapture(ev.pointerId); } catch (e) {}
    ptrs[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
    var list = ptrList();
    cam.anim = null; cam.zoom = null; cam.settling = false; cam.free = true;
    if (list.length === 1) {
      gesture = { x0: ev.clientX, y0: ev.clientY, cx: cam.cx, cy: cam.cy, moved: false, pinch: null };
      var hId = current.coop && coop && !ended ? arrowAt(ev.clientX, ev.clientY) : -1;
      if (hId >= 0 && holdable(current.level.arrows[hId])) coopHoldStart(hId, ev.pointerId);
    }
    else if (gesture && list.length === 2) {
      gesture.moved = true;
      gesture.pinch = { dist: Math.hypot(list[0].x - list[1].x, list[0].y - list[1].y), mx: (list[0].x + list[1].x) / 2, my: (list[0].y + list[1].y) / 2 };
    }
  });
  var touchDown = {}, touchMulti = false, pendingTap = null;
  function cancelPendingTap() { if (pendingTap) { clearTimeout(pendingTap.timer); pendingTap = null; } }
  function firePendingTap() { var p = pendingTap; pendingTap = null; if (p && !touchMulti && current && !$('sheetHost').firstChild) onTap(p.id); }
  // Every finger counts, wherever it lands, so a pinch is noticed even when the second finger is off the board.
  window.addEventListener('pointerdown', function (ev) {
    if (ev.pointerType !== 'touch') return;
    var others = Object.keys(touchDown).length;
    touchDown[ev.pointerId] = 1;
    if (others) { touchMulti = true; cancelPendingTap(); coopHoldEnd(false); }
  }, true);
  ['pointerup', 'pointercancel'].forEach(function (n) {
    window.addEventListener(n, function (ev) {
      if (ev.pointerType !== 'touch') return;
      delete touchDown[ev.pointerId];
      if (pendingTap && pendingTap.pid === ev.pointerId) { if (n === 'pointerup') { clearTimeout(pendingTap.timer); firePendingTap(); } else cancelPendingTap(); }
      if (!Object.keys(touchDown).length) touchMulti = false;
    }, true);
  });
  window.addEventListener('pointermove', function (ev) {
    if (pendingTap && pendingTap.pid === ev.pointerId && Math.hypot(ev.clientX - pendingTap.x, ev.clientY - pendingTap.y) > 14) cancelPendingTap();
  });
  canvas.addEventListener('pointermove', function (ev) {
    if (!cam || !ptrs[ev.pointerId] || !gesture) return;
    ptrs[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
    var list = ptrList();
    if (list.length >= 2 && gesture.pinch) {
      var dist = Math.hypot(list[0].x - list[1].x, list[0].y - list[1].y), mx = (list[0].x + list[1].x) / 2, my = (list[0].y + list[1].y) / 2;
      zoomAt(mx, my, dist / Math.max(1, gesture.pinch.dist));
      cam.cx -= (mx - gesture.pinch.mx) / cs; cam.cy -= (my - gesture.pinch.my) / cs; applyCam();
      gesture.pinch = { dist: dist, mx: mx, my: my };
      return;
    }
    if (list.length !== 1 || gesture.pinch) return;
    var dx = ev.clientX - gesture.x0, dy = ev.clientY - gesture.y0;
    if (!gesture.moved && Math.hypot(dx, dy) > 9) { gesture.moved = true; if (coopHold && !coopHold.peeking) coopHoldEnd(false); }
    if (gesture.moved) { cam.cx = gesture.cx - dx / cs; cam.cy = gesture.cy - dy / cs; applyCam(); }
  });
  function endPointer(ev) {
    if (!ptrs[ev.pointerId]) return;
    delete ptrs[ev.pointerId];
    if (!ptrList().length) {
      if (cam) {
        // Glide back if the map was pulled past its edge.
        cam.free = false;
        var lim = cam.limits, tx = lim ? Math.max(lim.minX, Math.min(lim.maxX, cam.cx)) : cam.cx, ty = lim ? Math.max(lim.minY, Math.min(lim.maxY, cam.cy)) : cam.cy;
        if (lim && (tx !== cam.cx || ty !== cam.cy)) { cam.settling = true; cam.anim = { cx: tx, cy: ty }; }
      }
      // A held board-hopper plays (or comes back) when it is let go, so it is not tapped here as well.
      if (gesture && !gesture.moved && ev.type === 'pointerup' && !coopHold) onTap(arrowAt(ev.clientX, ev.clientY));
      gesture = null;
    }
  }
  canvas.addEventListener('pointerup', endPointer);
  ['pointerup', 'pointercancel'].forEach(function (n) { window.addEventListener(n, function () { coopHoldEnd(n === 'pointerup'); }); });
  canvas.addEventListener('pointercancel', endPointer);
  canvas.addEventListener('wheel', function (ev) {
    if (!cam) return;
    ev.preventDefault();
    zoomAt(ev.clientX, ev.clientY, ev.deltaY < 0 ? 1.12 : 1 / 1.12);
  }, { passive: false });
  $('zIn').onclick = function () { zoomAt(vw / 2, (viewTop + viewBottom) / 2, 1.3); };
  $('zOut').onclick = function () { zoomAt(vw / 2, (viewTop + viewBottom) / 2, 1 / 1.3); };
  $('zFit').onclick = function () { if (cam) { cam.anim = null; cam.zoom = null; cam.lastZoom = performance.now(); cam.cs = fitCs; applyCam(); } };

  function finish(won, why) {
    if (ended) return;
    ended = true; refresh();
    var c = current, secs = Math.max(1, Math.round(activeMs / 1000));
    var perfect = won && collisions === 0 && c.level.lives !== null;
    if (c.mode === 'poem') { var ppr = poemProgress(POEMS[c.poem].id); if (!won) { ppr.hits = (ppr.hits || 0) + collisions; save('unwind.progress2', progress); } perfect = won && !ppr.hits && !ppr.rewound; }
    track(won ? 'level_complete' : 'level_fail', { launches: state.launches, collisions: collisions, seconds: secs, mode: c.mode, set: c.set, perfect: perfect, why: why });
    var stats = { secs: secs, perfect: perfect, launches: state.launches, livesLeft: state.lives, hits: collisions, hints: hintsUsed, rewinds: rewinds };
    if (won) {
      // Every map keeps a personal best, but only from a clean run: no collisions and no Rewind.
      // Open water boards never repeat, so there the best belongs to the map type.
      progress.records = progress.records || {};
      var pb = bestKey(c), ms = Math.round(activeMs);
      stats.clean = collisions === 0 && rewinds === 0;
      stats.elapsedMs = ms;
      stats.oldBest = progress.records[pb];
      if (stats.clean && (!stats.oldBest || ms < stats.oldBest)) { progress.records[pb] = ms; stats.newBest = true; track('personal_best', { ms: ms, map: pb }); }
      if (c.mode === 'levels') {
        progress.done[c.id] = true;
        if (perfect) progress.perfect[c.id] = true;
      } else if (c.mode === 'endless') progress.endlessBy[c.endlessKey] = (progress.endlessBy[c.endlessKey] || 0) + 1;
      else if (c.mode === 'challenge' || c.mode === 'poem') { progress.done[c.chId || c.id] = true; if (perfect) progress.perfect[c.chId || c.id] = true; }
      else if (c.coop) {
        if (coop && coop.room.boarding !== undefined) { progress.done['bu-' + (coop.room.boarding + 1)] = true; if (perfect) progress.perfect['bu-' + (coop.room.boarding + 1)] = true; }
        if (coop && coop.room.endless) progress.endlessBy[coop.room.endless] = (progress.endlessBy[coop.room.endless] || 0) + 1;
      } else progress.daily = todayKey();
      save('unwind.progress2', progress);
      var lead = why === 'saved' ? 0 : 620;
      setTimeout(function () {
        victoryMusic(perfect);
        var mid = px([c.level.w / 2 - 0.5, c.level.h / 2 - 0.5]);
        [0, 240, 520].forEach(function (d) { addRipple(mid, colors.ink, 7, d); });
      }, lead);
    }
    setTimeout(function () { if (current === c) (won ? winSheet : failSheet)(c, stats, why); }, why === 'saved' ? 1130 : won ? 1750 : 620);
  }

  /* ---------- Sheets ---------- */
  // Closing plays the opening in reverse: side menus slide back out, the others fade away.
  function closeSheet() {
    var host = $('sheetHost'), el = host.firstChild;
    if (!el) return;
    host.innerHTML = '';
    if (reduced || !el.classList || !el.classList.contains('sheet')) return;
    el.classList.add('closing');
    // The fading copy keeps no ids, so nothing can find or click it.
    el.querySelectorAll('[id]').forEach(function (x) { x.removeAttribute('id'); });
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, el.classList.contains('side') ? 340 : 440);
  }
  // Changes inside an open menu swap its contents only, so the menu itself never fades out or moves.
  function sheetInPlace(html) {
    var host = $('sheetHost').firstChild, card = host && host.querySelector('.card');
    if (!card) return sheet(html, 'tall');
    var top = card.scrollTop;
    card.innerHTML = html;
    card.scrollTop = top;
    return host;
  }
  function sheet(html, cardClass) {
    var cc = cardClass || '';
    $('sheetHost').innerHTML = '<div class="sheet"><div class="cardbox' + (/\btall\b/.test(cc) ? ' tallbox' : '') + (/\b(tutorial|start)\b/.test(cc) ? ' narrowbox' : '') + '"><div class="card ' + cc + '">' + html + '</div></div></div>';
    liftClose();
    return $('sheetHost').firstChild;
  }
  // The close button lives outside the scrolling card, on its corner, so it never scrolls away. Re-rendered cards are caught too.
  function liftClose() {
    $('sheetHost').querySelectorAll('.cardbox').forEach(function (box) {
      var btn = box.querySelector('.card .close');
      if (!btn) return;
      box.querySelectorAll(':scope > .close').forEach(function (old) { old.remove(); });
      box.appendChild(btn);
      box.classList.add('hasclose');
    });
  }
  new MutationObserver(function () { liftClose(); document.body.classList.toggle('sheetopen', !!$('sheetHost').firstChild); document.body.classList.toggle('lvopen', !!$('sheetHost').querySelector('.lvrow')); }).observe($('sheetHost'), { childList: true, subtree: true });
  // The level list closes when the player presses anywhere outside it. The settings button stays live above it: pressing
  // it closes the list and opens the settings.
  $('sheetHost').addEventListener('click', function (ev) {
    if (!document.body.classList.contains('lvopen')) return;
    if (ev.target.classList && (ev.target.classList.contains('sheet') || ev.target.classList.contains('cardbox'))) { audio(); closeSheet(); }
  });
  // A small lakeside scene in the colours of the current time of day. Perfect clears release a sky of lanterns.
  function sceneSvg(perfect) {
    var ch = colors, night = isDark(ch), lanterns = '', flies = '', i;
    var xs = perfect ? [34, 78, 122, 202, 248, 292] : [262];
    xs.forEach(function (x, n) {
      lanterns += '<g class="rise" style="animation-delay:' + (n * 0.75) + 's"><rect x="' + (x - 5) + '" y="108" width="10" height="13" rx="4" fill="#ffc25e"/><rect x="' + (x - 3) + '" y="120" width="6" height="2" fill="#a45b1a"/><circle cx="' + x + '" cy="114" r="10" fill="#ffc25e" opacity=".22"/></g>';
    });
    [[60, 92], [104, 106], [176, 96], [238, 102]].forEach(function (p, n) {
      flies += '<circle class="fly" style="animation-delay:' + (n * 0.7) + 's" cx="' + p[0] + '" cy="' + p[1] + '" r="1.800" fill="#ffe28a"/>';
    });
    var stars = night ? '<g fill="#fff" opacity=".8"><circle cx="30" cy="20" r="1"/><circle cx="84" cy="34" r="1.200"/><circle cx="130" cy="14" r="1"/><circle cx="200" cy="26" r="1"/><circle cx="288" cy="18" r="1.300"/><circle cx="256" cy="44" r="1"/></g>' : '';
    return '<svg class="scene" viewBox="0 0 320 150" aria-hidden="true"><defs><linearGradient id="wsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + ch.a + '"/><stop offset="1" stop-color="' + ch.b + '"/></linearGradient><clipPath id="wclip"><rect width="320" height="150"/></clipPath></defs><g clip-path="url(#wclip)">' +
      '<rect width="320" height="150" fill="url(#wsky)"/>' + stars +
      '<circle cx="232" cy="52" r="30" fill="' + ch.sun + '" opacity=".85"/>' +
      '<path d="M0 92 C50 62 96 70 140 88 S240 66 320 90 V150 H0Z" fill="#000" opacity=".2"/>' +
      '<path d="M0 104 C70 84 130 92 190 104 S290 92 320 102 V150 H0Z" fill="#000" opacity=".26"/>' +
      '<g><circle class="smoke" cx="104" cy="66" r="4" fill="#fff"/><circle class="smoke b" cx="104" cy="66" r="4" fill="#fff"/><circle class="smoke c" cx="104" cy="66" r="4" fill="#fff"/></g>' +
      '<rect x="100" y="68" width="7" height="16" fill="#3a2a2e"/>' +
      '<path d="M66 88 L90 66 L116 88Z" fill="#3a2a2e"/><rect x="72" y="86" width="38" height="24" fill="#4c363a"/>' +
      '<rect x="80" y="92" width="10" height="10" rx="1" fill="#ffd27a"/><rect x="96" y="94" width="9" height="16" rx="1" fill="#2b1e22"/>' +
      '<circle cx="85" cy="97" r="16" fill="#ffd27a" opacity=".16"/>' +
      '<path d="M0 110 H320 V150 H0Z" fill="' + ch.a + '"/><path d="M0 110 H320 V150 H0Z" fill="#17365c" opacity=".36"/>' +
      '<rect x="77" y="114" width="28" height="3" rx="1.500" fill="#ffd27a" opacity=".45"/><rect x="83" y="121" width="16" height="2.500" rx="1.200" fill="#ffd27a" opacity=".28"/>' +
      '<rect x="210" y="118" width="44" height="2.500" rx="1.200" fill="' + ch.sun + '" opacity=".6"/><rect x="220" y="127" width="24" height="2.500" rx="1.200" fill="' + ch.sun + '" opacity=".4"/>' +
      '<g class="boat" style="transform-origin:170px 122px"><path d="M152 116 H190 L183 126 H159Z" fill="#3a2a2e"/><rect x="170" y="94" width="2" height="23" fill="#3a2a2e"/><path d="M172 95 L188 112 H172Z" fill="#fff7ea"/></g>' +
      flies + lanterns + '</g></svg>';
  }
  function allLevelCount() { return Object.keys(SETS).reduce(function (n, k) { return n + SETS[k].length; }, 0); }
  // Every level has a best time of its own. Levels on several boards are named by the level, not by the board on screen.
  function bestKey(c) {
    if (c.coop && coop) {
      if (coop.online) return 'online';
      if (coop.room.chId) return coop.room.chId;
      if (coop.room.boarding !== undefined) return 'bu-' + (coop.room.boarding + 1);
      if (coop.room.endless) return 'open-' + coop.room.endless;
    }
    return c.mode === 'endless' ? 'open-' + c.endlessKey : c.id;
  }
  function recordText(ms) { var t = Math.round(ms / 100) / 10, m = Math.floor(t / 60), sec = t - m * 60; var txt = m + ':' + (sec < 10 ? '0' : '') + sec.toFixed(1); return window.UnwindI18n.lang() === 'pt' ? txt.replace('.', ',') : txt; }
  function winSheet(c, st) {
    if (c.coop && coop && coop.online) { onlineEndSheet(c, true); return; }
    var nextAt = c.mode === 'levels' ? nextLevel(c.set, c.index) : -1, hasNext = nextAt >= 0;
    // The end of a group leads to the next group. Only the very last level leads to open water.
    var nextSet = c.mode === 'levels' && !hasNext ? SET_FLOW[SET_FLOW.indexOf(c.set) + 1] : null;
    var title = c.mode === 'challenge' ? 'Challenge complete!' : c.mode === 'poem' ? 'Poem complete!' : st.perfect ? 'Perfect!' : 'All clear';
    var lines = st.perfect ? ['You never lost a life.', 'Not one collision. Lovely.', 'Smooth as still water.']
      : c.level.lives === null ? ['Another calm stretch of water.'] : st.hits === 1 ? ['One small bump on the way.'] : [st.hits + ' bumps on the way, and you got there.'];
    var line = lines[Math.floor(Math.random() * lines.length)];
    var hearts = '';
    if (st.livesLeft !== null && c.level.lives <= 5) {
      for (var i = 0; i < c.level.lives; i++) hearts += heartSvg(i >= st.livesLeft ? 'gone' : '').replace('<svg ', '<svg style="animation-delay:' + (i * 0.12 + 0.2) + 's" ');
      hearts = '<div class="winhearts" role="img" aria-label="' + st.livesLeft + ' of ' + c.level.lives + ' lives left">' + hearts + '</div>';
    }
    var best = progress.records && progress.records[bestKey(c)], kind = c.mode === 'endless' ? ' for this map type' : '';
    var pbNote = st.newBest ? (st.oldBest ? 'Beat your old time of ' + recordText(st.oldBest) : 'Your first clean run' + kind)
      : !st.clean ? (best ? 'Runs with mistakes do not count' : 'Clear it with no mistakes to set one')
      : recordText(st.elapsedMs - best + 0) + ' behind it' + kind;
    var pbRow = '<div class="pb' + (st.newBest ? ' new' : '') + '"><span>' + (st.newBest ? 'New personal best!' : 'Personal best') + '</span><b>' + (best ? recordText(best) : '–') + '</b><small>' + pbNote + '</small></div>';
    var lit = Object.keys(progress.done).length, gold = Object.keys(progress.perfect).length, total = allLevelCount();
    if (DEMO) { var lp = lakeProgress(); lit = lp.done; gold = lp.perfect; total = lp.total; }
    var bu = c.coop && coop && coop.room.boarding !== undefined ? coop.room.boarding : -1, owc = c.coop && coop && coop.room.endless;
    var nextLabel = c.mode === 'poem' ? 'Back to fables' : c.mode === 'challenge' ? (nextChallenge(c.index) >= 0 ? 'Next challenge' : 'Back to challenges') : bu >= 0 ? (nextBoarding(bu) >= 0 ? 'Next level' : 'Back to levels') : owc ? 'Keep drifting' : hasNext ? 'Next level' : nextSet ? 'On to ' + SET_INFO[nextSet].label + ' ' + (1 + (SET_INFO[nextSet].offset || 0)) : c.mode === 'levels' ? 'Onto the Open Waters' : c.mode === 'endless' ? 'Keep drifting' : 'Back to levels';
    var s = sheet(sceneSvg(st.perfect) +
      '<div class="verdict"><h2 class="' + (st.perfect ? 'gold' : '') + '">' + title + '</h2><p>' + line + '</p></div>' + hearts +
      '<div class="stats"><div><b>' + recordText(st.elapsedMs) + '</b><span>Time</span></div><div><b>' + st.launches + '</b><span>Launches</span></div><div><b>' + st.hints + '</b><span>Hints used</span></div></div>' + pbRow +
      '<div class="lanterns">' + lit + ' of ' + total + ' lanterns lit, ' + gold + ' golden<div class="lantern-bar"><i style="width:' + Math.round(lit / total * 100) + '%"></i></div></div>' +
      '<div class="actions"><button class="primary" id="next">' + nextLabel + '</button><button class="secondary" id="replayTune">Play my tune</button><button class="secondary" id="again">Play again</button><button class="secondary" id="winLevels">Levels</button></div>', 'win');
    s.querySelector('#next').onclick = function () {
      if (c.mode === 'levels') {
        if (hasNext) openLevel(c.set, nextAt);
        else if (nextSet) openLevel(nextSet, 0);
        else openEndless();
      } else if (c.mode === 'endless' || owc) openEndless();
      else if (c.mode === 'challenge') { var nc = nextChallenge(c.index); if (nc >= 0) openChallenge(nc); else levelsSheet('extra'); }
      else if (c.mode === 'poem') levelsSheet('poems');
      else if (bu >= 0) { var nb = nextBoarding(bu); if (nb >= 0) openBoarding(nb); else levelsSheet(CHALLENGE_SETS.some(function (x) { return x[0] === boardingSet(BOARDING[bu]); }) ? 'extra' : boardingSet(BOARDING[bu]) === 'light3' ? 'poems' : 'boarding', false, boardingSet(BOARDING[bu]) === 'light3' ? 'light3' : ''); }
      else levelsSheet();
    };
    s.querySelector('#replayTune').onclick = function () { audio(); playTune(); };
    s.querySelector('#again').onclick = function () { if (c.coop && coop && coop.online) { netSend({ t: 'lobby' }); closeSheet(); return; } if (c.mode === 'poem') { openPoem(0, c.poem); return; } if (c.mode === 'challenge') { openChallenge(c.index); return; } if (c.coop && coop) coopRestart(); else begin(c); };
    s.querySelector('#winLevels').onclick = function () { levelsSheet(); };
    s.querySelector('#next').focus({ preventScroll: true });
  }
  // Online games end for everyone at once. Try again needs every player; the room and the main menu are always open.
  function onlineEndSheet(c, won, why) {
    var gone = Object.keys(coop.left || {}).length > 0;
    var s = sheet('<h2>' + (won ? 'All clear, together!' : why === 'time' ? 'Out of time' : 'Out of lives') + '</h2><p>' + (won ? 'Every board is clear.' : why === 'time' ? 'The shared clock ran out.' : 'The room ran out of shared lives.') + '</p>' +
      (gone ? '<p class="note">Someone left, so this game cannot be played again. Go back to the room to start a new one.</p>' : '<button class="primary" id="again">Try again</button>') +
      '<button class="secondary" id="toRoom">Go back to the room</button><button class="secondary" id="toMenu">Go to Main Menu</button>');
    var ag = s.querySelector('#again');
    if (ag) voteWire(ag, 'Try again', coop.n === 2 ? 'Waiting for your partner…' : 'Waiting for the others…');
    s.querySelector('#toRoom').onclick = function () { netSend({ t: 'lobby' }); };
    s.querySelector('#toMenu').onclick = function () { netSend({ t: 'leave' }); netClose(); coop.online = null; resumeLater = false; resumeGame(); startMenu(); };
  }
  function failSheet(c, st, why) {
    if (c.coop && coop && coop.online) { onlineEndSheet(c, false, why); return; }
    if (why === 'expired') {
      var es = sheet('<h2>A red card expired</h2><p>A red card arrow ran out of launches before it left. Send off the red cards first.</p><button class="primary" id="again">Try again</button><button class="secondary" id="toLevels">Challenges</button>');
      es.querySelector('#again').onclick = function () { openChallenge(c.index); };
      es.querySelector('#toLevels').onclick = function () { levelsSheet(); };
      return;
    }
    if (why === 'missed') {
      var ms = sheet('<h2>Missed</h2><p>The sniper shot hit something else before it reached the escapee. In Counter-Snipe you get one shot: clear its way on the escapee\u2019s board first.</p><button class="primary" id="again">Try again</button><button class="secondary" id="toLevels">Challenges</button>');
      ms.querySelector('#again').onclick = function () { openChallenge(c.index); };
      ms.querySelector('#toLevels').onclick = function () { levelsSheet('extra'); };
      return;
    }
    if (why === 'hostage') {
      var hs = sheet('<h2>' + (c.goal === 'snipe' ? 'The escapee got away' : 'An escapee got away') + '</h2><p>' + (c.goal === 'snipe' ? 'Its count reached 0 and it got away before your shot landed. Every move on the shooter\u2019s board counts it down, so clear the shot\u2019s way on the escapee\u2019s board first.' : 'It ran off while you were not looking. Every move by hand on another board counts it down, so free and launch the escapees first.') + '</p><button class="primary" id="again">Try again</button><button class="secondary" id="toLevels">Challenges</button>');
      hs.querySelector('#again').onclick = function () { openChallenge(c.index); };
      hs.querySelector('#toLevels').onclick = function () { levelsSheet('extra'); };
      return;
    }
    if (why === 'goal') {
      var gs = sheet('<h2>Not quite</h2><p>The board is clear, but the challenge was not met. Try another order.</p><button class="primary" id="again">Try again</button><button class="secondary" id="toLevels">Challenges</button>');
      gs.querySelector('#again').onclick = function () { openChallenge(c.index); };
      gs.querySelector('#toLevels').onclick = function () { levelsSheet(); };
      return;
    }
    var timeUp = why === 'time';
    if (why === 'eggs') {
      var eg = sheet('<h2>The eggs broke!</h2><p>An arrow hit an empty nest. Rest a bird in the nest first, or keep arrows away from it.</p><button class="primary" id="again">Try again</button><button class="secondary" id="toLevels">Choose another level</button>');
      eg.querySelector('#again').onclick = function () { restart(); };
      eg.querySelector('#toLevels').onclick = function () { levelsSheet(); };
      return;
    }
    if (why === 'stuck') {
      if (c.mode === 'poem') {
        var ps = sheet('<h2>No winning moves left</h2><p>This line can no longer be written. Try it again: the lines you have already written stay written.</p><button class="primary" id="again">Try this line again</button><button class="secondary" id="toLevels">Back to poems</button>');
        ps.querySelector('#again').onclick = function () { restart(); };
        ps.querySelector('#toLevels').onclick = function () { levelsSheet('poems'); };
        return;
      }
      var ss = sheet('<h2>No moves left</h2><p>' + (special() === 'football' ? 'The ball can no longer reach the goal from here. Try a different order.' : special() === 'poem' ? 'These letters can no longer reach their slots. Try a different order.' : 'Some arrows can never leave now. Try a different order.') + '</p><button class="primary" id="again">Try again</button><button class="secondary" id="toLevels">Choose another level</button>');
      ss.querySelector('#again').onclick = function () { restart(); };
      ss.querySelector('#toLevels').onclick = function () { levelsSheet(); };
      return;
    }
    var s = sheet('<h2>' + (timeUp ? "Time's up" : 'Out of lives') + '</h2><p>' + (timeUp ? 'The board was nearly there. Take a breath and go again.' : 'Take a moment, then try this board again.') + '</p><button class="primary" id="again">Try again</button><button class="secondary" id="toLevels">Choose another level</button>');
    s.querySelector('#again').onclick = function () { restart(); };
    s.querySelector('#toLevels').onclick = function () { levelsSheet(); };
  }
  var STAR_PATH = '<path d="M12 2.500l2.900 6.100 6.600.900-4.800 4.600 1.200 6.600-5.900-3.200-5.900 3.200 1.200-6.600L2.500 9.500l6.600-.900Z"/>';
  var MOON_PATH = '<path d="M11.500 3.200a9 9 0 1 0 9.300 12.600A7.800 7.800 0 0 1 11.500 3.200Z"/><path d="M18 3l.9 2 2.100.300-1.500 1.500.4 2.100-1.900-1-1.900 1 .4-2.100L15 5.300l2.100-.300Z"/>';
  var STAR_MARK = '<svg class="mk s" viewBox="0 0 24 24" aria-hidden="true">' + STAR_PATH + '</svg>';
  // Really hard levels carry a small skull: every Golden ticket, and Break the Ice from level 4.
  // Very hard levels: a small badge with a night storm over the lake.
  var STORM_MARK = '<svg class="mk k" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#313c6b"/><g stroke="none"><path fill="#aab8e2" d="M9.400 17.600a4 4 0 0 1-.2-8 6 6 0 0 1 11.300-1.100 4.700 4.700 0 0 1 2.200 9.100Z"/></g><path fill="none" stroke="#eef2ff" stroke-width="1.200" stroke-linecap="round" d="M8.600 11.700a3 3 0 0 1 1.900-.5 5 5 0 0 1 4.200-3.500"/><path fill="none" stroke="#6fb1ea" stroke-width="1.800" stroke-linecap="round" d="M5.500 25.400q2.600-2 5.200 0t5.200 0 5.200 0 5.200 0"/><path fill="#ffc53d" stroke="#313c6b" stroke-width="1.300" stroke-linejoin="round" style="paint-order:stroke" d="M17.300 12.400 12 19.600h3.600l-1.700 5.600 6.500-7.800h-3.600l2.300-5Z"/></svg>';
  function veryHard(goal, n) { return goal === 'golden' || (goal === 'thaw' && n >= 4); }
  var MOON_MARK = '<svg class="mk m" viewBox="0 0 24 24" aria-hidden="true">' + MOON_PATH + '</svg>';
  /* The start menu. Its first tap also unlocks sound, which browsers only allow after a tap. */
  var started = false;
  /* ---------- Tutorials: their own look, and a New tag until the player has opened them once ---------- */
  var TUT_ICON = '<svg viewBox="0 0 24 24"><path d="M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2ZM12 6v14"/></svg>';
  function tutSeen(k) { return !!(progress.seenTut && progress.seenTut[k]); }
  function markTut(k) { progress.seenTut = progress.seenTut || {}; if (!progress.seenTut[k]) { progress.seenTut[k] = 1; save('unwind.progress2', progress); } }
  function tutButton(id, key, title, sub) {
    return '<button id="' + id + '" class="tut' + (tutSeen(key) ? '' : ' unseen') + '" data-tut="' + key + '"><i class="tuticon" aria-hidden="true">' + TUT_ICON + '</i><b>' + title + (tutSeen(key) ? '' : ' <em class="newtag">New</em>') + '</b><span>' + sub + '</span></button>';
  }
  // The online tutorials, folded away at the top of the online menus.
  function onlineTutorials(idTwins, idSniper) {
    var fresh = !tutSeen('twins') || !tutSeen('sniper');
    return '<details class="tutdrop"' + (fresh ? ' open' : '') + '><summary><i class="tuticon" aria-hidden="true">' + TUT_ICON + '</i><span><b>Tutorials</b><small>Twin-Linked and sniper arrows, the arrows that link boards</small></span>' + (fresh ? '<em class="newtag">New</em>' : '') + '<i class="tutchev" aria-hidden="true">›</i></summary><div class="modes">' +
      tutButton(idTwins, 'twins', 'Twin-Linked arrows', 'Two boards. You control both.') + tutButton(idSniper, 'sniper', 'Sniper arrows', 'Two boards. You control both.') + '</div></details>';
  }
  // The Fables stay hidden until every level before them is completed (cleared is enough; no stars needed):
  // Calm, Trials, Seasons, Boarding Up and Challenges. The Valentine's test level does not count.
  // Dev unlock for testing: only for this session, it is gone when the game is opened again (tap the studio name
  // at the bottom of the Fables tab).
  var devLight = false;
  if (progress.devFables) { delete progress.devFables; save('unwind.progress2', progress); }
  // The Fables are always open; Guiding Light, at the end of them, opens once every normal level is cleared.
  function lightOpen() {
    if (devLight) return true;
    var ids = [];
    Object.keys(SET_INFO).forEach(function (k) { if (SETS[k]) for (var i = 0; i < SETS[k].length; i++) ids.push(SET_INFO[k].prefix + (i + 1)); });
    BOARDING.forEach(function (b, i) { if (!b.kiss && !b.hidden && b.set !== 'light3') ids.push('bu-' + (i + 1)); });
    CHALLENGES.forEach(function (_, i) { ids.push('ch-' + (i + 1)); });
    return ids.every(function (id) { return progress.done[id]; });
  }
  function demoIds() {
    var ids = [];
    Object.keys(SET_INFO).forEach(function (k) { if (SETS[k]) for (var i = 0; i < SETS[k].length; i++) if (demoLevelOk(k, i)) ids.push(SET_INFO[k].prefix + (i + 1)); });
    CHALLENGES.forEach(function (_, i) { if (demoChallengeOk(i)) ids.push('ch-' + (i + 1)); });
    return ids;
  }
  // Every level with a moon or a star, for the main menu's progress line.
  function lakeProgress() {
    if (DEMO) { var can = demoIds(), has = function (m) { return can.filter(function (id) { return m[id]; }).length; }; return { total: can.length, done: has(progress.done), perfect: has(progress.perfect) }; }
    var ids = [];
    Object.keys(SET_INFO).forEach(function (k) { if (SETS[k]) for (var i = 0; i < SETS[k].length; i++) ids.push(SET_INFO[k].prefix + (i + 1)); });
    BOARDING.forEach(function (b, i) { if (!b.hidden) ids.push('bu-' + (i + 1)); });
    CHALLENGES.forEach(function (_, i) { ids.push('ch-' + (i + 1)); });
    POEMS.forEach(function (P) { ids.push(P.id); });
    var done = ids.filter(function (id) { return progress.done[id]; }).length, perfect = ids.filter(function (id) { return progress.perfect[id]; }).length;
    return { total: ids.length, done: done, perfect: perfect };
  }
  var MENU_ICONS = {
    levels: '<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>',
    open: '<path d="M3 9c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/>',
    extra: '<path d="M8 4h8v5a4 4 0 0 1-8 0Z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4"/>',
    daily: '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/><path d="M9.5 14.5l2 2 3.5-3.5"/>',
    online: '<circle cx="9" cy="9" r="3"/><circle cx="17" cy="10" r="2.4"/><path d="M3.5 19c.6-3 2.8-5 5.5-5s4.9 2 5.5 5M14.5 15.2c.8-.7 1.7-1 2.5-1 2 0 3.6 1.5 4 4"/>',
    guide: '<path d="M10 21l1-11h2l1 11zM9.5 10h5l-.6-3h-3.8zM12 7V4.5"/><path d="M7 7.5L3.5 6M17 7.5l3.5-1.5" stroke-dasharray="2 1.5"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>'
  };
  function startMenu() {
    var last = progress.last || { set: 'calm', index: 0 }, info = SET_INFO[last.set] || SET_INFO.calm;
    var where = resumeLater ? resumeName() : started && $('where').textContent ? $('where').textContent : (info.label || 'Calm') + ' · Level ' + ((last.index || 0) + 1 + (info.offset || 0));
    var html = '<div class="stitle"><svg viewBox="0 0 120 40" aria-hidden="true"><path d="M6 30H40V12H70" stroke="currentColor" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M62 4L72 12L62 20" stroke="currentColor" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M84 30H112" stroke="' + colors.twins[0] + '" stroke-width="6" stroke-linecap="round"/><path d="M104 22L113 30L104 38" stroke="' + colors.twins[0] + '" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg><h1>Unwind</h1><p>A cozy arrow puzzle on the lake</p></div>' +
      '<button class="primary" id="begin"><b>Continue</b><span>' + where + '</span></button>' +
      (current && current.coop && coop && coop.online && !ended ? '<button class="lleave smleave" data-go="leave">Leave online game</button>' : '') +
      (function () {
        var lp = lakeProgress(), tile = function (go, title, sub, dot) { return '<button data-go="' + go + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + MENU_ICONS[go] + '</svg><b>' + title + '</b><span>' + sub + '</span>' + (dot ? '<i class="mdot" aria-label="New"></i>' : '') + '</button>'; };
        return '<div class="mprog"><div class="mprogtxt"><span>Your lake</span><b><span class="notr">' + lp.done + ' / ' + lp.total + '</span> cleared · <span class="notr">' + lp.perfect + '</span> perfect</b></div><div class="mbar" role="img" aria-label="' + Math.round(100 * lp.done / lp.total) + '%"><i style="width:' + (100 * lp.done / lp.total).toFixed(1) + '%"></i></div></div>' +
          '<div class="mtiles">' + tile('levels', 'Levels', 'Eight kinds of levels', !tutSeen('boards')) + tile('open', 'Open Waters', 'Endless boards') +
          tile('daily', 'Daily puzzle', progress.daily === todayKey() ? 'Cleared today' : 'New board each day') + tile('online', 'Play online', DEMO ? 'Full game only' : 'Rooms with friends', !DEMO && (!tutSeen('twins') || !tutSeen('sniper'))) +
          tile('extra', 'Challenges', 'Special goals') + tile('settings', 'Settings', 'Sound and music') + '</div>';
      })() +
      languageRow() + (EVENT_ON ? '<p class="note eventNote" style="text-align:center">' + T0('Holiday gift: the full game is free until 1 January. Merry Christmas!') + '</p>' : '') + '<p class="note" style="text-align:center">Sound on for the full experience</p><p class="note" style="margin:0;text-align:center">© 2026 Moonlit Glade Games. All rights reserved.<br>Version ' + VERSION + (DEMO ? ' · Demo' : EVENT_ON ? ' · Holiday' : '') + ' · <a href="' + PRIVACY_URL + '#' + window.UnwindI18n.lang() + '" target="_blank" rel="noopener">' + T0('Privacy Policy') + '</a></p>';
    var s = sheet(html, 'start');
    s.classList.add('startsheet');
    wireLanguage(s);
    var go = function (what) {
      audio(); closeSheet(); holdTutorials = false;
      var first = !started; started = true;
      if (what === 'play' && resumeLater) { resumeLater = false; resumeGame(); return; }
      if (what === 'play') { if (!first) return; maybeTutorials(); introStart = performance.now(); if (current.level.flowers && current.level.flowers.length) sendBee(state.launches, performance.now() + 900); }
      else if (what === 'levels') levelsSheet();
      else if (what === 'open') levelsSheet('endless');
      else if (what === 'online') { onlineBack = startMenu; onlineOrigin = startMenu; onlineSheet('home'); }
      else if (what === 'guide') glStart();
      else if (what === 'extra') levelsSheet('extra');
      else if (what === 'daily') openDaily();
      else if (what === 'settings') settingsSheet();
      else if (what === 'leave') { netSend({ t: 'leave' }); netClose(); coop.online = null; resumeLater = false; resumeGame(); }
    };
    s.querySelector('#begin').onclick = function () { go('play'); };
    s.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { go(b.getAttribute('data-go')); }; });
  }
  var levelsScroll = {};
  var LEVEL_TABS = ['calm', 'trials', 'seasons', 'boarding', 'extra', 'poems', 'endless', 'online'];
  function levelsSheet(tab, inPlace, scrollTo) {
    // The challenges' painted scenes load while the player is choosing.
    eventLoad('farm'); eventLoad('fair');
    // A broken saved value must never lock the player out of the menu: retry once on the first tab.
    try { return levelsSheetBuild(tab, inPlace, scrollTo); }
    catch (e) {
      try { console.error('levels menu', e); track('levels_error', { tab: String(tab || progress.lastTab), msg: String(e && e.message).slice(0, 120) }); } catch (e2) {}
      progress.lastTab = 'calm'; save('unwind.progress2', progress);
      if (tab === 'calm') throw e;
      return levelsSheetBuild('calm', false);
    }
  }
  function levelsSheetBuild(tab, inPlace, scrollTo) {
    // With no tab asked for, the menu opens on the category the player last looked at.
    tab = tab || progress.lastTab || (current && current.mode === 'poem' ? 'poems' : current && current.set) || 'calm';
    if (SET_INFO[tab] && SET_INFO[tab].season) tab = 'seasons';
    if (tab === 'hard' || tab === 'timed') tab = 'trials';
    if (LEVEL_TABS.indexOf(tab) < 0) tab = 'calm';
    if (progress.lastTab !== tab) { progress.lastTab = tab; save('unwind.progress2', progress); }
    var html = '<div class="row lvrow"><h2>A day on the lake</h2><button class="close" id="x" aria-label="Close">×</button></div>';
    var tabNew = {};
    html += '<div class="tabs" role="tablist">' + [['calm', 'Calm'], ['trials', 'Trials'], ['seasons', 'Seasons'], ['boarding', 'Boarding Up'], ['extra', 'Challenges'], ['poems', 'Fables'], ['endless', 'Endless'], ['online', 'Online']].map(function (k) { return '<button role="tab" aria-selected="' + (k[0] === tab) + '" data-tab="' + k[0] + '">' + k[1] + (tabNew[k[0]] ? '<i class="mdot" aria-label="New tutorial"></i>' : '') + '</button>'; }).join('') + '</div>';
    // Demo: locked tabs show only a note (the tab bar above still shows which one is selected).
    if (DEMO && DEMO_TABS.indexOf(tab) >= 0) { html += demoLockBox(); tab = 'demo-locked'; }
    var grid = function (set, from, to) {
      var out = '<div class="lv">', info = SET_INFO[set];
      for (var i = from; i < to; i++) {
        var id = info.prefix + (i + 1), shown = i + 1 + (info.offset || 0);
        if (!demoLevelOk(set, i)) { out += DEMO_LOCK_BUTTON; continue; }
        out += '<button data-set="' + set + '" data-l="' + i + '" class="' + (progress.done[id] ? 'done ' : '') + (progress.perfect[id] ? 'perfect' : '') + '" aria-label="Level ' + shown + (progress.perfect[id] ? ', perfect' : progress.done[id] ? ', cleared' : '') + '">' + shown + (progress.done[id] ? MOON_MARK : '') + (progress.perfect[id] ? STAR_MARK : '') + '</button>';
      }
      return out + '</div>';
    };
    if (tab !== 'online' && tab !== 'endless' && tab !== 'demo-locked') html += '<div class="legend"><span>' + MOON_MARK.replace('class="mk m"', 'style="fill:var(--mark-moon,#2f86d6)"') + 'Completed</span><span>' + STAR_MARK.replace('class="mk s"', 'style="fill:var(--mark-star,#f0a000)"') + 'Perfect, no lives lost</span>' + (tab === 'extra' ? '<span>' + STORM_MARK.replace('class="mk k"', 'class="lgk"') + 'Very hard</span>' : '') + '</div>';
    if (tab === 'extra' || tab === 'online' || tab === 'endless') {}
    else if (tab === 'boarding') {
      BOARDING_SETS.forEach(function (set, si) {
        if (set[0] === 'light3') return;
        html += '<div class="chapter" id="bu-' + (set[0] || 'base') + '">' + set[1] + '</div><p class="note">' + set[2] + '</p>' + boardingGrid(set[0]);
      });
    }

    else if (tab === 'calm') CALM_SECTIONS.forEach(function (sec) { html += '<div class="chapter">' + sec[0] + '</div>' + grid('calm', sec[1], sec[2]); });
    else if (tab === 'seasons') {
      var blurbs = { winter: '20% chance per launch that arrows freeze. Hit them to free them.', spring: 'Flowers block the way. Each launch, a bee takes one.', summer: '25% chance per launch that tiles catch fire.', autumn: '50% chance per launch that wind spins arrows.' };
      SEASON_ORDER.forEach(function (k) { html += '<div class="chapter">' + SET_INFO[k].label + '</div><p class="note">' + blurbs[k] + '</p>' + grid(k, 0, SETS[k].length); });
    } else if (tab === 'trials') {
      html += '<div class="chapter">Hard</div><p class="note">Two lives, no hints, and combo arrows that mix up to 3 effects.</p>' + grid('hard', 0, SETS.hard.length);
      html += '<div class="chapter">Timed</div><p class="note">Beat the clock on every board. Three lives.</p>' + grid('timed', 0, SETS.timed.length);
    }
    var bestList = function (set) {
      var info = SET_INFO[set], out = SETS[set].map(function (_, i) { var r = progress.records && progress.records[info.prefix + (i + 1)]; return r ? '<span>' + (i + 1 + (info.offset || 0)) + ' <b>' + recordText(r) + '</b></span>' : ''; }).join('');
      return out ? '<div class="chapter">' + (tab === 'calm' ? 'Personal bests' : info.label + ' personal bests') + '</div><div class="records">' + out + '</div>' : '';
    };
    if (tab === 'calm' || tab === 'seasons' || tab === 'trials') (tab === 'seasons' ? SEASON_ORDER : tab === 'trials' ? ['hard', 'timed'] : [tab]).forEach(function (k) { html += bestList(k); });
    if (tab === 'online') {
      html += '<div class="chapter strong">Play with friends</div><div class="modes"><button id="mPubO"><b>Public rooms</b><span>Browse open rooms and jump in.</span></button><button id="mHostO"><b>Host a room</b><span>Pick the settings and invite friends with a code, or open it to everyone.</span></button><button id="mCodeO"><b>Enter a room code</b><span>A friend sent you a code for a private room.</span></button></div>';
    }
    if (tab === 'extra') {
      html += '<div class="chapter strong">Daily</div><div class="modes"><button id="mDaily"><b>Today\'s puzzle</b><span>' + (progress.daily === todayKey() ? 'Cleared today. Play it again any time.' : 'One new board each day.') + '</span></button></div>';
      CH_ORDER.map(function (k) { return CHALLENGE_GROUPS.filter(function (g) { return g.goal === k; })[0] || CHALLENGE_SETS.filter(function (x) { return x[0] === k; })[0]; }).forEach(function (g) {
        if (DEMO && (Array.isArray(g) || g.goal !== 'golden')) return;
        if (Array.isArray(g)) { html += '<div class="chapter strong" id="bu-' + g[0] + '">' + g[1] + '</div><p class="note">' + g[2] + '</p>' + boardingGrid(g[0]); return; }
        html += '<div class="chapter strong">' + g.name + '</div><p class="note">' + g.note + '</p><div class="lv">';
        CHALLENGES.forEach(function (c, i) {
          if (c.goal !== g.goal) return;
          var id = 'ch-' + (i + 1), n = CHALLENGES.slice(0, i + 1).filter(function (x) { return x.goal === g.goal; }).length;
          if (DEMO && n > DEMO_CHALLENGES) { html += DEMO_LOCK_BUTTON; return; }
          html += '<button data-ch="' + i + '" class="' + (progress.done[id] ? 'done ' : '') + (progress.perfect[id] ? 'perfect' : '') + '" aria-label="' + g.name + ' ' + n + (veryHard(g.goal, n) ? ', very hard' : '') + '">' + n + (veryHard(g.goal, n) ? STORM_MARK : '') + (progress.done[id] ? MOON_MARK : '') + (progress.perfect[id] ? STAR_MARK : '') + '</button>';
        });
        html += '</div>';
      });
      if (DEMO) html += demoLockBox();
    }
    if (tab === 'poems') {
      html += '<p class="note">Write a poem one line at a time. Compass arrows push the letters sideways, and letters with nothing under them fall. Rewind as much as you like: there is no wrong move that ends a line. Tap the message to go back to an earlier line.</p><div class="lv wide">' + POEMS.map(function (P, i) {
        var pr = poemProgress(P.id), started = !pr.finished && (pr.at > 0 || pr.written.length);
        return '<button data-poem="' + i + '" class="' + (progress.done[P.id] ? 'done ' : '') + (progress.perfect[P.id] ? 'perfect' : '') + '" aria-label="' + P.title + '"><span>' + P.title + '</span>' + (started ? '<span>· Line ' + (pr.at + 1) + '</span>' : '') + (progress.done[P.id] ? MOON_MARK : '') + (progress.perfect[P.id] ? STAR_MARK : '') + '</button>';
      }).join('') + '</div>';
      // Each finished fable can be read again.
      var reads = POEMS.map(function (P, i) { return progress.done[P.id] || (i === 0 && progress.tutorials && progress.tutorials.poemRead) ? '<button data-poemread="' + i + '"><b>Read “' + P.title + '” again</b><span>The whole poem, with its music.</span></button>' : ''; }).join('');
      if (reads) html += '<div class="modes">' + reads + '</div>';
      // Guiding Light closes the Fables, locked until every normal level is cleared.
      var gl = BOARDING_SETS.filter(function (x) { return x[0] === 'light3'; })[0], glOpen = lightOpen();
      html += '<div class="chapter strong" id="bu-light3">' + gl[1] + '</div>' + (glOpen ? '' : '<div class="lockbox" role="note"><b>Locked</b><span>Guiding Light unlocks once you have cleared every normal level: Calm, Trials, Seasons, Boarding Up and Challenges. Stars are not needed.</span></div>') + '<p class="note">' + gl[2] + '</p>';
      var gi = glIndex(), gid = 'bu-' + (gi + 1);
      html += '<div class="lv wide"><button data-gl="1"' + (glOpen ? '' : ' disabled') + ' class="' + (progress.done[gid] ? 'done ' : '') + (progress.perfect[gid] ? 'perfect' : '') + '" aria-label="Guiding Light"><span>Guiding Light</span>' + (progress.done[gid] ? MOON_MARK : '') + (progress.perfect[gid] ? STAR_MARK : '') + '</button></div>';
      if (progress.done[gid] && glOpen) html += '<div class="modes"><button id="mGlFilm"><b>Watch the story again</b><span>How it begins, and how it ends.</span></button></div>';
    }
    if (tab === 'endless' && DEMO) {
      html += '<div class="modes"><button id="mOpen"><b>Open Waters</b><span>' + openLabel() + '</span></button></div><button class="primary" id="mGo">Play Open Waters</button>' +
        '<div class="lockbox demolock" role="note"><b>Customise your boards in the full game</b><span>Here, every board is made for you. In the full game you decide how new boards are generated: difficulty, timer, map size, arrow types, Moonlight and linked boards.</span></div>';
    } else if (tab === 'endless') {
      html += '<div class="modes"><div class="openbox"><button id="mOpen"><b>Open Waters</b><span>' + openLabel() + '</span></button>' +
      '<div class="setting"><span>Difficulty<small>' + (endlessOpts().hard ? '2 lives, no hints, and combo arrows that mix up to 3 effects' : 'No lives to lose and a hint on every board') + '</small></span></div><div class="sizes lseg" role="group" aria-label="Difficulty"><button data-ohard="0" aria-pressed="' + !endlessOpts().hard + '">Normal</button><button data-ohard="1" aria-pressed="' + !!endlessOpts().hard + '">Hard</button></div>' +
      '<div class="setting"><span>Timer<small>Clear each board before the clock runs out</small></span></div><div class="sizes lseg" role="group" aria-label="Timer"><button data-otimed="0" aria-pressed="' + !endlessOpts().timed + '">No timer</button><button data-otimed="1" aria-pressed="' + !!endlessOpts().timed + '">Timed</button></div>' +
      '<div class="setting"><span>Moonlight\u2019s Shine<small>' + (DEMO ? 'Moonlight is in the full game' : endlessOpts().moon ? 'Night: only arrows the moonlight reaches can be seen' : 'Daylight: every arrow can be seen') + '</small></span></div><div class="sizes lseg" role="group" aria-label="Moonlight\u2019s Shine"><button data-omoon="0" aria-pressed="' + !endlessOpts().moon + '">Daylight</button><button data-omoon="1" aria-pressed="' + !!endlessOpts().moon + '"' + (DEMO ? ' disabled title="Full game only"' : '') + '>Moonlight</button></div>' +
      '<div class="setting"><span>Boards<small>' + (DEMO ? 'Linked boards are in the full game' : (endlessOpts().boards || 1) > 1 ? 'You play every board, up to 5x each. The timer adds up every board and doubles it.' : 'One board, or several linked boards to play alone') + '</small></span></div><div class="sizes lseg o3" role="group" aria-label="Boards">' + [1, 2, 4].map(function (x) { return '<button data-oboards="' + x + '" aria-pressed="' + ((endlessOpts().boards || 1) === x) + '"' + (DEMO && x > 1 ? ' disabled title="Full game only"' : '') + '>' + (x === 1 ? '1 board' : x + ' boards') + '</button>'; }).join('') + '</div>' +
      '<button class="typesbtn" id="oTypes"><span>Arrow types<small id="oTypesLbl">' + typesLabel(endlessOpts().off, (endlessOpts().boards || 1) > 1) + '</small><small id="oSeasLbl">' + seasonsLabel(effectChoice().list) + '</small></span><b>›</b></button>' +
      '<div class="setting"><span>Map size<small>Bigger maps can be zoomed and moved around</small></span></div><div class="sizes maps" role="group" aria-label="Map size">' + [1, 2, 3, 5, 10, 25, 50].map(function (x) { var multi = (endlessOpts().boards || 1) > 1; return '<button data-scale="' + x + '" aria-pressed="' + (Math.min(multi ? 5 : 99, endlessOpts().scale || 1) === x) + '"' + (multi && x > 5 ? ' disabled' : '') + '>' + (x === 1 ? '1x' : x + 'x') + '</button>'; }).join('') + '</div><button class="primary" id="mGo">Play Open Waters</button>' + slowNote() + '</div></div>';
    }
    html += '<button class="tomenu" id="toMenu">Go to Main Menu</button>';
    html += '<p class="note" style="margin:0;text-align:center">© 2026 <span id="devName">Moonlit Glade Games</span>. All rights reserved.</p>';
    // Coming back from another menu, the levels menu is simply there: no fade-in.
    var back = !inPlace && ($('sheetHost').firstChild || document.querySelector('.sheet.closing, #glFilm, #glMsg, #poemEnd'));
    var s = inPlace ? sheetInPlace(html) : sheet(html, 'tall');
    if (back && s && s.classList) s.classList.add('noanim');
    if (scrollTo) { var target = s.querySelector('#bu-' + scrollTo); if (target) setTimeout(function () { target.scrollIntoView({ block: 'start' }); }, 30); }
    // Each tab opens where it was left, even after playing a level or going online.
    var lvCard = $('sheetHost').querySelector('.card');
    if (lvCard) {
      lvCard._lvTab = tab;
      if (!lvCard._lvScroll) { lvCard._lvScroll = true; lvCard.addEventListener('scroll', function () { if (lvCard._lvTab) levelsScroll[lvCard._lvTab] = lvCard.scrollTop; }, { passive: true }); }
      if (!scrollTo && levelsScroll[tab]) { var want = levelsScroll[tab]; lvCard.scrollTop = want; setTimeout(function () { if (lvCard._lvTab === tab) lvCard.scrollTop = want; }, 30); }
      else if (!scrollTo && inPlace) lvCard.scrollTop = 0;
    }
    s.querySelector('#toMenu').onclick = startMenu;
    s.querySelector('#x').onclick = closeSheet;
    s.querySelectorAll('[data-tab]').forEach(function (b) { b.onclick = function () { levelsSheet(b.getAttribute('data-tab'), true); var again = $('sheetHost').querySelector('[data-tab="' + b.getAttribute('data-tab') + '"]'); if (again) again.focus({ preventScroll: true }); }; });
    s.querySelectorAll('[data-demolock]').forEach(function (b) { b.onclick = function () { demoLocked(function () { levelsSheet(tab); }); }; });
    s.querySelectorAll('[data-l]').forEach(function (b) { b.onclick = function () { openLevel(b.getAttribute('data-set'), +b.getAttribute('data-l')); }; });
    if (s.querySelector('#mCoop')) s.querySelector('#mCoop').onclick = function () { openCoop(); };
    if (s.querySelector('#mCoopBig')) s.querySelector('#mCoopBig').onclick = function () { openCoop(0, true); };
    if (s.querySelector('#mLobby')) s.querySelector('#mLobby').onclick = function () { onlineSheet('home'); };
    if (s.querySelector('#mTutSniper')) s.querySelector('#mTutSniper').onclick = function () { openCoopTutorial('sniper'); };
    if (s.querySelector('#mTutTwins')) s.querySelector('#mTutTwins').onclick = function () { openCoopTutorial('twins'); };
    if (tab === 'online') {
      s.querySelector('#mHostO').onclick = function () { lobby = null; onlineOrigin = function () { levelsSheet('online'); }; closeSheet(); hostOnline(); };
      s.querySelector('#mPubO').onclick = function () { publicRooms = null; onlineOrigin = onlineBack = function () { levelsSheet('online'); }; onlineSheet('public'); };
      s.querySelector('#mCodeO').onclick = function () { onlineOrigin = onlineBack = function () { levelsSheet('online'); }; onlineSheet('home', 0, '', true); };
      fetch(netBase() + '/').then(function (r) { if (!r.ok) throw 0; }).catch(function () {
        if (!s.isConnected || s.querySelector('.srvdown')) return;
        var ch = s.querySelector('#mHostO'); ch = ch && ch.parentNode.previousElementSibling; if (!ch) return;
        ch.insertAdjacentHTML('beforebegin', serverDownBox());
        wireServerDown(s, function () { levelsSheet('online', true); });
        window.UnwindI18n && window.UnwindI18n.flush && window.UnwindI18n.flush();
      });
      return;
    }
    if (s.querySelector('#mDaily')) s.querySelector('#mDaily').onclick = openDaily;
    s.querySelectorAll('[data-ch]').forEach(function (b) { b.onclick = function () { openChallenge(+b.getAttribute('data-ch')); }; });
    if (s.querySelector('#mTutBoards')) s.querySelector('#mTutBoards').onclick = function () { markTut('boards'); showTutorial(['boards'], 0, false, 'levels:' + tab); };
    s.querySelectorAll('[id^="mFilm-"]').forEach(function (b) { b.onclick = function () { var k = b.id.slice(6); markTut(k); showTutorial([k], 0, false, 'levels:' + tab); }; });
    s.querySelectorAll('[data-bu]').forEach(function (b) { b.onclick = function () { openBoarding(+b.getAttribute('data-bu')); }; });
    if (s.querySelector('[data-gl]')) s.querySelector('[data-gl]').onclick = glStart;
    if (s.querySelector('#mGlFilm')) s.querySelector('#mGlFilm').onclick = function () { if (!lightOpen()) return; closeSheet(); glFilm('start', function () { glFilm('end', function () { glMessage(function () { levelsSheet('poems', false, 'light3'); }); }, true); }, true); };
    s.querySelectorAll('[id^="mTutSet-"]').forEach(function (b) { b.onclick = function () { var t = SET_TUTORIALS[b.id.slice(8)]; markTut(t[0]); showTutorial([t[0]], 0, false, 'levels'); }; });
    // Dev only, hidden: tapping the name on the Fables tab unlocks every Fable for testing.
    if (tab === 'poems' && s.querySelector('#devName')) s.querySelector('#devName').onclick = function () { if (devLight) return; devLight = true; if (rotating()) { applyBackgroundNow(); refresh(); } levelsSheet('poems', true); };
    s.querySelectorAll('[data-poem]').forEach(function (b) { b.onclick = function () { openPoem(undefined, +b.getAttribute('data-poem')); }; });
    s.querySelectorAll('[data-poemread]').forEach(function (b) { b.onclick = function () { var room = E.specialRoom(POEMS[+b.getAttribute('data-poemread')].key, window.UnwindI18n.lang()); closeSheet(); poemFinale(function () { levelsSheet('poems'); }, room.boards.map(function (L) { return L.line; })); }; });
    if (tab !== 'endless') return;
    s.querySelector('#mOpen').onclick = function () { openEndless(); };
    s.querySelector('#mGo').onclick = function () {
      // Loading Open Water with the default background: the music follows the backgrounds.
      if (backgroundChoice() === 'default') audioPrefs.theme = 'auto';
      openEndless();
    };
    [['ohard', 'hard'], ['otimed', 'timed'], ['omoon', 'moon']].forEach(function (pair) {
      s.querySelectorAll('[data-' + pair[0] + ']').forEach(function (b) { b.onclick = function () {
        var o = endlessOpts(); o[pair[1]] = b.getAttribute('data-' + pair[0]) === '1'; progress.endlessOpts = o; save('unwind.progress2', progress);
        levelsSheet('endless', true);
      }; });
    });
    s.querySelectorAll('[data-oboards]').forEach(function (b) { b.onclick = function () { var o = endlessOpts(); o.boards = +b.getAttribute('data-oboards'); progress.endlessOpts = o; save('unwind.progress2', progress); levelsSheet('endless', true); }; });
    if (s.querySelector('#oTypes')) s.querySelector('#oTypes').onclick = function () {
      arrowTypesBox(endlessOpts().off, (endlessOpts().boards || 1) > 1, function (off, seas) { var o = endlessOpts(); o.off = off; o.effectList = seas; o.effectRandom = false; delete o.seasonChoice; progress.endlessOpts = o; save('unwind.progress2', progress); var sl = $('oSeasLbl'); if (sl) { sl.innerHTML = seasonsLabel(seas); window.UnwindI18n && window.UnwindI18n.flush && window.UnwindI18n.flush(); } var l = $('oTypesLbl'); if (l) l.textContent = typesLabel(off, (endlessOpts().boards || 1) > 1); }, false, effectChoice().list);
    };
    s.querySelectorAll('[data-scale]').forEach(function (b) {
      b.onclick = function () {
        var o = endlessOpts(); o.scale = +b.getAttribute('data-scale'); progress.endlessOpts = o; save('unwind.progress2', progress);
        s.querySelectorAll('[data-scale]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        s.querySelector('#mOpen span').textContent = openLabel();
        var sn = s.querySelector('.slowmap'); if (sn) sn.outerHTML = slowNote();
      };
    });
  }
  /* Arrow types: which special arrows a generated board may use. Shown as a small box over the menu. */
  var ARROW_TYPES = [['twins', 'Twins'], ['compass', 'Compass'], ['moon', 'Moon and star'], ['mirror', 'Mirror'], ['patient', 'Patient'], ['ghost', 'Ghost'], ['phase', 'Phase'], ['red', 'Red card'], ['reverse', 'Reverse'], ['trigger', 'Trigger-happy']];
  var MP_TYPES = [['twinshared', 'Twin-Linked'], ['sniper', 'Sniper'], ['portal', 'Portal'], ['courier', 'Codelock'], ['envelope', 'Envelope'], ['hostage', 'Escapee']];
  var SEASON_TYPES = [['winter', 'Winter', 'Ice'], ['spring', 'Spring', 'Flowers'], ['summer', 'Summer', 'Fire'], ['autumn', 'Autumn', 'Wind']];
  function seasonsLabel(list) {
    if (!list || !list.length) return 'No season effects';
    if (list.length === 4) return 'All season effects';
    return SEASON_TYPES.filter(function (t) { return list.indexOf(t[0]) >= 0; }).map(function (t) { return '<span>' + t[1] + '</span>'; }).join(', ');
  }
  // Small pictures for the arrow type buttons. They use the text colour, so they follow the button's state.
  // Small pictures for the arrow type buttons, in the colours the arrows really have in the current scene.
  // Small pictures for the arrow type buttons, in the colours the arrows really have in the current scene. All arrows share one length.
  function typeIcon(k) {
    var dark = isDark(colors), ink = colors.ink, card = colors.card;
    var line = function (col, extra) { return '<path d="M3 13H35" stroke="' + col + '"' + (extra || '') + '/><path d="M30 7.5L36 13L30 18.5" stroke="' + col + '"/>'; };
    var ball = function (fill, stroke, text, tcol) { return '<circle cx="15" cy="13" r="6.5" fill="' + fill + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width="1.8"' : ' stroke="none"') + '/>' + (text ? '<text x="15" y="16.3" text-anchor="middle" font-size="9" font-weight="700" fill="' + tcol + '" stroke="none">' + text + '</text>' : ''); };
    var o = '';
    if (k === 'twins') { var tc = colors.twins[0]; o = line(tc) + ball(tc, null, 'A', card); }
    else if (k === 'compass') o = '<circle cx="19" cy="13" r="10.5" stroke="' + colors.compass + '" stroke-width="2"/><path d="M19 19V7M14.5 11.5L19 6.5L23.5 11.5" stroke="' + colors.compass + '"/>';
    else if (k === 'moon') o = line(ink, ' stroke-dasharray="3 4"') + ball(card, ink) + '<path d="M16.6 9.2a4 4 0 1 0 0 7.6a3.1 3.1 0 1 1 0-7.6Z" fill="' + ink + '" stroke="none"/>';
    else if (k === 'mirror') o = '<path d="M3 16H17V5" stroke="' + ink + '"/><path d="M12.5 9.5L17 4.5L21.5 9.5" stroke="' + ink + '"/><path d="M9 24L27 6" stroke="' + colors.mirror + '" stroke-width="3.4"/>';
    else if (k === 'patient') o = line(ink) + ball(card, ink, '3', ink);
    else if (k === 'ghost') o = '<g opacity=".38">' + line(ink) + '</g><path d="M11 20.5V11a4.5 4.5 0 0 1 9 0v9.5l-1.5-1.5L17 20.5l-1.5-1.5L14 20.5l-1.5-1.5Z" fill="' + card + '" stroke="' + ink + '" stroke-width="1.5"/><circle cx="14" cy="11.5" r=".9" fill="' + ink + '" stroke="none"/><circle cx="17" cy="11.5" r=".9" fill="' + ink + '" stroke="none"/>';
    else if (k === 'phase') { var pc = dark ? '#d7b4ff' : '#7a3fd0'; o = '<rect x="13" y="5.5" width="9" height="15" rx="2" fill="' + ink + '" fill-opacity=".22" stroke="none"/><path d="M3 13H13" stroke="' + pc + '"/><path d="M13 13H22" stroke="' + pc + '" stroke-dasharray="1.5 2.5" stroke-width="2"/><path d="M22 13H35" stroke="' + pc + '"/><path d="M30 7.5L36 13L30 18.5" stroke="' + pc + '"/>'; }
    else if (k === 'trigger') { var tg = dark ? '#ffe14a' : '#b08d00'; o = line(tg) + '<circle cx="15" cy="13" r="6.2" fill="' + card + '" stroke="' + tg + '" stroke-width="1.6"/><path d="M15.8 8.6L12.3 13.6H14.8L13.9 17.6L17.9 12.2H15.3Z" fill="' + tg + '" stroke="none"/><g fill="' + tg + '" stroke="none" opacity=".6"><circle cx="40" cy="13" r="1.3"/><circle cx="44" cy="13" r="1.3"/></g>'; }
    else if (k === 'red') o = line(ink) + '<rect x="11" y="6.5" width="8" height="12" rx="1.5" fill="#d4161f" stroke="' + card + '" stroke-width="1.4"/>';
    else if (k === 'reverse') { var rc = dark ? '#ffc069' : '#c85a00'; o = '<path d="M5 13H35" stroke="' + rc + '"/><path d="M30 7.5L36 13L30 18.5" stroke="' + rc + '"/><path d="M10 7.5L4 13L10 18.5" stroke="' + rc + '"/>'; }
    else if (k === 'twinshared') { var sc = colors.twins[colors.twins.length - 1]; o = line(sc) + '<circle cx="14" cy="14" r="6" fill="' + sc + '" stroke="none"/><text x="14" y="17.2" text-anchor="middle" font-size="8.5" font-weight="700" fill="' + card + '" stroke="none">X</text><circle cx="19" cy="8.5" r="3.6" fill="' + sc + '" stroke="none"/><path d="M17.6 8.5H20.4M19 7.1V9.9" stroke="' + card + '" stroke-width="1.2"/>'; }
    else if (k === 'portal') { var po = dark ? '#5fe0d0' : '#0f8a8a'; o = line(po) + '<circle cx="15" cy="13" r="6" fill="' + card + '" stroke="' + po + '" stroke-width="1.8"/><path d="M15 9.2a3.8 3.8 0 1 1 -3.6 5" stroke="' + po + '" stroke-width="1.6"/><path d="M15 11.3a1.8 1.8 0 1 1 -1.6 2.4" stroke="' + po + '" stroke-width="1.4"/>'; }
    else if (k === 'courier') o = line(ink) + '<rect x="8.5" y="8" width="13" height="9" rx="1.6" fill="#17222e" stroke="' + ink + '" stroke-width="1.4"/><rect x="10" y="10.3" width="3.6" height="4.4" rx=".6" fill="#e7b84a"/><path d="M22.5 17.5v-1.8a2.6 2.6 0 0 1 5.2 0v1.8" stroke="#17222e" stroke-width="1.6" fill="none"/><rect x="21.4" y="17.2" width="7.4" height="5.6" rx="1.2" fill="#17222e" stroke="#3ee6c1" stroke-width=".9"/>';
    else if (k === 'envelope') o = line(ink) + '<rect x="8.5" y="8.5" width="13" height="9" rx="1.2" fill="#fbf6ea" stroke="#8a6a3a" stroke-width="1.3"/><path d="M8.8 9L15 13.6L21.2 9" stroke="#8a6a3a" stroke-width="1.2" fill="none"/><path d="M15 15.6c-2.2-1.4-1.6-3-.6-3 .4 0 .6.4.6.4s.2-.4.6-.4c1 0 1.6 1.6-.6 3z" fill="#c8283a"/>';
    else if (k === 'hostage') { var hc = dark ? '#e0a070' : '#8a4b1c'; o = line(hc) + '<circle cx="15" cy="13" r="6.8" fill="' + hc + '" stroke="' + card + '" stroke-width="1.4"/><circle cx="15" cy="10.6" r="2" fill="#fff" fill-opacity=".45" stroke="none"/><path d="M11.4 17a3.6 2.4 0 0 1 7.2 0Z" fill="#fff" fill-opacity=".45" stroke="none"/><text x="15" y="16" text-anchor="middle" font-size="7.5" font-weight="800" fill="#fff" stroke="none">5</text>'; }
    else if (k === 'sniper') { var nc = dark ? '#ff6b6b' : '#b3122e'; o = line(nc) + '<circle cx="15" cy="13" r="5.5" fill="' + card + '" stroke="' + nc + '" stroke-width="1.8"/><circle cx="15" cy="13" r="1.8" fill="' + nc + '" stroke="none"/>'; }
    else if (k === 'winter') { var wc = dark ? '#9fd0ff' : '#2f7fd0'; o = '<g stroke="' + wc + '" stroke-width="2.2"><path d="M19 3.5V22.5M10.8 8.25L27.2 17.75M10.8 17.75L27.2 8.25"/><path d="M16.5 5.5L19 8L21.5 5.5M16.5 20.5L19 18L21.5 20.5"/></g>'; }
    else if (k === 'spring') o = [[19, 7.6], [24.1, 11.3], [22.2, 17.4], [15.8, 17.4], [13.9, 11.3]].map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="3.7" fill="#ec6b9a" stroke="none"/>'; }).join('') + '<circle cx="19" cy="13" r="2.9" fill="#ffc93c" stroke="none"/>';
    else if (k === 'summer') o = '<path d="M19 3c1.2 4 6.5 6.2 6.5 11.5a6.5 6.5 0 0 1-13 0c0-3.2 2-4.8 3.1-7c.6 2 1.6 3.2 2.6 3.7C18.4 8.6 18 6 19 3Z" fill="#e8552b" stroke="none"/><path d="M19 12.5c.6 2 3 3 3 5.3a3 3 0 0 1-6 0c0-1.6 1.2-2.6 1.8-3.6c.3.8.7 1.2 1.2 1.4Z" fill="#ffc93c" stroke="none"/>';
    else if (k === 'autumn') { var ac = dark ? '#ffa45c' : '#d06a1a'; o = '<path d="M10 21C10 11.5 16 5 29 5C29 16.5 22.5 21.5 12 21.5Z" fill="' + ac + '" stroke="none"/><path d="M11 21L24 10M16.5 16.3L16 12M20.2 13.2L23.5 13.6" stroke="' + card + '" stroke-width="1.5"/>'; }
    return '<svg viewBox="0 0 39 26" aria-hidden="true" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' + o + '</svg>';
  }
  function typesLabel(off, mp) {
    var all = ARROW_TYPES.concat(mp ? MP_TYPES : []), on = all.filter(function (t) { return !off || !off[t[0]]; }).length;
    return on === all.length ? 'All arrow types' : on === 0 ? 'Plain arrows only' : on + ' of ' + all.length + ' arrow types';
  }
  function arrowTypesBox(off, mp, onChange, locked, seasons) {
    off = Object.assign({}, off || {});
    var seas = seasons ? seasons.slice() : null;
    var box = document.createElement('div');
    box.className = 'ocodebox typesbox';
    var paint = function () {
      var chip = function (t) { return '<button data-type="' + t[0] + '" aria-pressed="' + !off[t[0]] + '"' + (locked ? ' disabled' : '') + '>' + typeIcon(t[0]) + '<span>' + t[1] + '</span></button>'; };
      box.innerHTML = '<div class="obox" role="dialog" aria-label="Arrow types"><h3>Arrow types</h3><p class="note">' + (locked ? 'Chosen by the host.' : 'Choose which arrows can appear on the boards. Plain arrows are always there.') + '</p>' +
        '<div class="chapter">The Quiver</div><div class="tgrid">' + ARROW_TYPES.map(chip).join('') + '</div>' +
        (mp ? '<div class="chapter">Board Hoppers</div><div class="tgrid">' + MP_TYPES.map(chip).join('') + '</div>' : '') +
        (seas ? '<div class="chapter">Seasons of the year</div><p class="note">' + (mp ? 'Each board gets its own season effects.' : 'Season effects on the boards. Pick any number.') + '</p><div class="tgrid">' + SEASON_TYPES.map(function (t) { return '<button data-season="' + t[0] + '" aria-pressed="' + (seas.indexOf(t[0]) >= 0) + '">' + typeIcon(t[0]) + '<span>' + t[1] + '<small>' + t[2] + '</small></span></button>'; }).join('') + '</div>' : '') +
        (locked ? '' : '<div class="obtns"><button id="tAll">All</button><button id="tNone">None</button></div>') + '<button class="primary" id="tDone">Done</button></div>';
      // Chips change in place, so the box does not pop in again on every tap.
      var sync = function () { box.querySelectorAll('[data-type]').forEach(function (x) { x.setAttribute('aria-pressed', !off[x.getAttribute('data-type')]); }); box.querySelectorAll('[data-season]').forEach(function (x) { x.setAttribute('aria-pressed', seas.indexOf(x.getAttribute('data-season')) >= 0); }); };
      box.querySelectorAll('[data-season]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-season'), at = seas.indexOf(k); if (at >= 0) seas.splice(at, 1); else seas.push(k); seas.sort(function (x, y) { return SEASON_ORDER.indexOf(x) - SEASON_ORDER.indexOf(y); }); sync(); }; });
      box.querySelectorAll('[data-type]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-type'); if (off[k]) delete off[k]; else off[k] = true; sync(); }; });
      if (!locked) {
        box.querySelector('#tAll').onclick = function () { off = {}; if (seas) seas = SEASON_ORDER.slice(); sync(); };
        box.querySelector('#tNone').onclick = function () { ARROW_TYPES.concat(mp ? MP_TYPES : []).forEach(function (t) { off[t[0]] = true; }); if (seas) seas = []; sync(); };
      }
      box.querySelector('#tDone').onclick = function () { box.remove(); if (!locked) onChange(off, seas); };
    };
    paint();
    box.onclick = function (ev) { if (ev.target === box) { box.remove(); if (!locked) onChange(off, seas); } };
    document.body.appendChild(box);
  }
  function openLabel() {
    var o = endlessOpts(), size = (o.scale || 1) > 1 ? o.scale + 'x maps' : 'Endless boards';
    if (o.hard && o.timed) return size + ', harder and timed.';
    if (o.hard) return size + ', harder.';
    if (o.timed) return size + ' against the clock.';
    return (o.scale || 1) > 1 ? size + ' with no lives to lose.' : 'Endless boards with no lives to lose.';
  }
  // A side menu explaining every arrow, drawn in the colours they have on the board.
  /* ---------- Tutorials: a short looping demo of each mechanic, played by the real rules ---------- */
  function mechanicsOf(l) {
    var here = {};
    l.arrows.forEach(function (a) {
      if (a.kind === 'twin') here.twin = 1; if (a.kind === 'compass') here.compass = 1; if (a.ghostPhase !== undefined) here.ghost = 1; if (a.phase) here.phase = 1;
      if (a.uno !== undefined) here.uno = 1; if (a.red) here.red = 1; if (a.trigger) here.trigger = 1; if (a.key !== undefined) here.sleeper = 1; if (a.wait) here.patient = 1;
    });
    if ((l.mirrors || []).length) here.mirror = 1;
    E.effectsOf(l).forEach(function (k) { here[{ winter: 'ice', summer: 'fire', spring: 'flower', autumn: 'wind' }[k]] = 1; });
    return Object.keys(E.TUTORIALS).filter(function (k) { return here[k]; });
  }
  // The very first level also explains the point of the game.
  function levelDemos() {
    if (current.mode === 'poem') return ['poem', 'compass'];
    // The first level of a challenge shows how that challenge is won.
    if (current.mode === 'challenge' && !current.coop && firstOfGoal(current.index)) return [CHALLENGE_FILMS[current.goal]].concat(mechanicsOf(current.level).filter(function (k) { return { ice: 'thaw', red: 'red', trigger: 'trigger' }[k] !== current.goal; }));
    if (current.coop && coop && coop.room.film) return [coop.room.film];
    if (current.coop && coop && coop.room.kind) {
      // Each special set has its own demo, plus the arrows it uses (red cards play differently on a pitch).
      var k = coop.room.kind, here = {};
      coop.boards.forEach(function (B) { mechanicsOf(B.level).forEach(function (m) { here[m] = 1; }); });
      if (k === 'football') delete here.red;
      // Birds break arrows from Fowl Play 1, but its demo waits for level 2 so the first level is not too much at once.
      if (coop.room.key === 'fb1') return ['chmatch'];
      if (coop.room.key === 'sl1') return ['chwood'];
      var tack = k === 'football' && coop.boards.some(function (B) { return B.level.arrows.some(function (a) { return a.sniper; }); });
      var first = k === 'football' ? (tack ? ['chmatch', 'tackle'] : ['chmatch']) : ['chwood'].concat(coop.room.key !== 'sl1' ? ['birdbreak'] : []);
      if (k === 'sling' && coop.boards.some(function (B) { return B.level.nests && B.level.nests.length; })) first.push('nest');
      return first.concat(Object.keys(here));
    }
    if (current.coop && coop) {
      var mp = [];
      if (coop.boards.some(function (B) { return B.level.arrows.some(function (a) { return a.sniper; }); })) mp.push('sniper');
      if (coop.room.groups.length) mp.push('twinshared');
      if (coop.boards.some(function (B) { return B.level.arrows.some(function (a) { return a.portal; }); })) mp.push('portal');
      if (coop.boards.some(function (B) { return B.level.arrows.some(function (a) { return a.courier; }); })) mp.push('courier');
      if (coop.boards.some(function (B) { return B.level.arrows.some(function (a) { return a.mail; }); })) mp.push('envelope');
      if (coop.boards.some(function (B) { return B.level.arrows.some(function (a) { return a.hostage; }); })) mp.push('hostage');
      // The several-boards tutorial belongs to Double Trouble only.
      if (!coop.online && !coop.room.tutorial && coop.room.boarding !== undefined && BOARDING[coop.room.boarding] && boardingSet(BOARDING[coop.room.boarding]) === '') mp.unshift('boards');
      return coop.room.tutorial === 'twins' ? mp.filter(function (k) { return k === 'twinshared'; }) : coop.room.tutorial === 'sniper' ? ['sniper'] : coop.room.tutorial === 'portal' ? ['portal'] : coop.room.tutorial === 'courier' ? ['courier'] : coop.room.tutorial === 'envelope' ? ['envelope'] : mp;
    }
    var combo = (current.set === 'hard' && current.index === 0) || current.level.arrows.some(function (a) { return E.traitCount(a) >= 2 && a.kind !== 'twin'; });
    return (current.set === 'calm' && current.index === 0 ? ['goal'] : []).concat(combo ? ['combo'] : [], mechanicsOf(current.level));
  }
  // Automated test browsers skip these unless asked, so they can play straight through.
  var holdTutorials = false, tutorialsOff = !!navigator.webdriver && location.hash.indexOf('tut') < 0;
  function maybeTutorials() {
    if (tutorialsOff || holdTutorials || !current) return;
    progress.tutorials = progress.tutorials || {};
    var fresh = levelDemos().filter(function (k) { return !progress.tutorials[k]; });
    if (fresh.length) showTutorial(fresh, 0, true);
  }
  // The next film: the card on screen slides out to the left, and the new one follows it in from the right.
  // back: the cards move the other way (Guiding Light's guide can go back a card).
  function slideCard(host, html, back) {
    var box = host.querySelector('.cardbox'), old = box.querySelector('.card'), hr = host.getBoundingClientRect(), or = old.getBoundingClientRect();
    host.querySelectorAll('.card.gone').forEach(function (x) { x.remove(); });
    old.querySelectorAll('[id]').forEach(function (x) { x.removeAttribute('id'); });
    // Losing focus changes the button's corners, so they are held as they were.
    old.querySelectorAll('button').forEach(function (x) { x.style.borderRadius = getComputedStyle(x).borderRadius; });
    old.setAttribute('aria-hidden', 'true'); old.inert = true;
    old.style.cssText = 'position:absolute;margin:0;left:' + (or.left - hr.left) + 'px;top:' + (or.top - hr.top) + 'px;width:' + or.width + 'px;height:' + or.height + 'px;max-width:none;max-height:none';
    host.appendChild(old);
    var card = document.createElement('div');
    card.className = 'card tutorial next' + (back ? ' back' : ''); card.innerHTML = html;
    box.appendChild(card);
    old.classList.remove('back'); old.classList.add('gone'); if (back) old.classList.add('back');
    setTimeout(function () { old.remove(); card.classList.remove('next', 'back'); }, 460);
  }
  function showTutorial(list, at, firstTime, after, slide) {
    var key = list[at], d = tutDef(key), more = list.length > 1 ? '<span class="tutcount">' + (at + 1) + ' of ' + list.length + '</span>' : '';
    var html = '<div class="row"><h2>' + d.title + '</h2>' + more + '</div><div class="tutbox"><canvas id="tutCanvas" role="img" aria-label="Animated example of ' + d.title + '"></canvas></div><p class="tutsay" id="tutSay" aria-live="off">&nbsp;</p><p>' + d.text + '</p><button class="primary" id="tutOk">Understood</button>';
    var s = $('sheetHost').firstChild;
    if (slide && s && s.classList.contains('tut') && !reduced) slideCard(s, html);
    else { s = sheet(html, 'tutorial'); s.classList.add('tut'); }
    var stop = (COOP_DEMOS[key] ? playCoopDemo : PROP_DEMOS[key] ? playPropDemo : playDemo)(s.querySelector('#tutCanvas'), key, s.querySelector('#tutSay'));
    track('tutorial_open', { mechanic: key });
    // Seen as soon as it is shown, however the sheet gets closed: every tutorial plays once.
    if (firstTime && !progress.tutorials[key]) { progress.tutorials[key] = 1; save('unwind.progress2', progress); }
    s.querySelector('#tutOk').focus({ preventScroll: true });
    s.querySelector('#tutOk').onclick = function () {
      stop();
      if (firstTime) { progress.tutorials[key] = 1; save('unwind.progress2', progress); }
      if (at + 1 < list.length) { showTutorial(list, at + 1, firstTime, after, true); return; }
      closeSheet();
      if (firstTime) { introStart = performance.now(); prepareIntro(current.level); if (current.level.flowers && current.level.flowers.length) sendBee(state.launches, performance.now() + 900); }
      else if (after && after.indexOf('levels') === 0) levelsSheet(after.split(':')[1] || 'boarding');
      else if (after !== 'play') guideSheet();
    };
  }
  /* Multiplayer demos: two small boards side by side, each played by the real rules, with the cross-board parts added. */
  var COOP_DEMOS = {
    // One board on screen at a time, like the game: the edge button slides over to the other board and back.
    boards: { title: 'Playing several boards', text: 'In Boarding Up and multi-board Open Waters you play every board yourself. Tap the arrow button at the edge of the screen to move to the next board, and again to come back. Lives are shared, and you win when every board is clear.', w: 4, h: 3, gap: 1.3, labels: ['Board 1 of 2', 'Board 2 of 2'], single: true,
      boards: [[[[[0, 1], [1, 1]]], [[[0, 2], [1, 2], [2, 2]]]], [[[[0, 0], [1, 0], [2, 0]]], [[[1, 2], [1, 1]]]]],
      steps: [{ b: 0, tap: 0, say: 'Play the arrows on this board' }, { nav: 1, say: 'Tap the edge button to move to board 2' }, { b: 1, tap: 0, say: 'Board 2 is yours to play too' }, { b: 1, tap: 1, say: 'Lives are shared by all boards' },
        { nav: 0, say: 'Tap it again to go back' }, { b: 0, tap: 1, say: 'Clear every board to win' }] },
    sniper: { title: 'Sniper arrow', text: 'Multiple boards only. When a sniper arrow leaves its board, it flies on to the next board and destroys the first arrow it hits there. It cannot destroy arrows on the board it starts from. The hit does not count as a move. Hold it to see that board and where it would hit.', w: 4, h: 3, gap: 1.3,
      boards: [[[[[1, 1], [2, 1], [3, 1]], { sniper: true }], [[[0, 0], [1, 0]]]], [[[[0, 1], [1, 1]]], [[[3, 1], [2, 1]]]]],
      steps: [{ b: 1, tap: 1, say: 'These two arrows block each other' }, { b: 0, tap: 0, say: 'A sniper flies on to the next board' }, { b: 1, tap: 1, say: 'It destroyed the first arrow it hit' }, { b: 0, tap: 1, say: '' }] },
    portal: { title: 'Portal arrows', text: 'Multiple boards only. A portal arrow does not leave for good: it goes into a portal and comes out on the next board, and keeps going through every board in its way. If its way is blocked anywhere, it comes back and a life is lost.', w: 4, h: 3, gap: 1,
      boards: [[[[[0, 1], [1, 1]], { portal: true }], [[[3, 0], [3, 1], [3, 2]]]], [[[[2, 2], [2, 1]]], [[[0, 0], [1, 0]]]]],
      steps: [{ b: 0, tap: 1, say: 'Clear its way on this board' }, { b: 0, tap: 0, say: 'Blocked on the next board: it bounces' }, { b: 1, tap: 0, say: 'Clear its way across that board too' }, { b: 0, tap: 0, say: 'Now it slides through both boards' }, { b: 1, tap: 1, say: '' }] },
    courier: { title: 'Codelock arrows', text: 'Multiple boards only. A code arrow carries a chip card with a board number. On that board, the arrow with the padlock stays locked until the code arrow has gone. Send it with one tap, and the lock opens at once.', w: 4, h: 3, gap: 1,
      boards: [[[[[0, 1], [1, 1], [2, 1]], { sealFrom: [1, 0] }], [[[2, 2], [3, 2]]]], [[[[1, 2], [1, 1], [1, 0]], { courier: { b: 0, id: 0 } }], [[[3, 0], [2, 0]]]]],
      steps: [{ b: 0, tap: 0, say: 'Locked: its code arrow is on board 2' }, { b: 1, tap: 0, say: 'Send the code arrow: the lock opens at once' }, { b: 0, tap: 0, say: 'Unlocked: now it can go' }, { b: 1, tap: 1, say: '' }, { b: 0, tap: 1, say: '' }] },
    envelope: { title: 'Envelope arrows', text: 'Multiple boards only. When an envelope arrow leaves, it posts an envelope to the board on its stamp. Tap the envelope, or bump an arrow into it (that costs no life), and the arrow hidden inside comes out.', w: 4, h: 3, gap: 1,
      boards: [[[[[0, 1], [1, 1]]], [[[3, 2], [3, 1]], { hiddenBy: [1, 0] }]], [[[[2, 1], [1, 1], [0, 1]], { mail: { b: 0, id: 1 } }], [[[3, 0], [2, 0]]]]],
      steps: [{ b: 1, tap: 0, say: 'Send the envelope arrow' }, { b: 0, tap: 0, say: 'Bump an arrow into the envelope to open it' }, { b: 0, tap: 1, say: 'An arrow came out of it' }, { b: 0, tap: 0, say: '' }, { b: 1, tap: 1, say: '' }] },
    hostage: { title: 'Escapee arrows', text: 'Multiple boards only. It will try to run away while you are not looking! Its number counts down every time you launch an arrow by hand on another board. Free its way and launch it before it reaches 0 to catch it. At 0 it is gone, and so is one of your lives.', w: 4, h: 3, gap: 1,
      boards: [[[[[0, 1], [1, 1], [2, 1]], { hostage: 3 }], [[[3, 2], [3, 1], [3, 0]]]], [[[[0, 0], [1, 0]]], [[[0, 2], [1, 2], [2, 2]]]]],
      steps: [{ b: 1, tap: 0, say: 'A move on board 2: the escapee counts down' }, { b: 0, tap: 1, say: 'Moves on its own board are free' }, { b: 0, tap: 0, say: 'Launch it to catch it' }, { b: 1, tap: 1, say: '' }] },
    chhostage: { title: 'Jailbreak', text: 'Escapees run away while you are not looking: they count down every time you launch an arrow by hand on another board. Clear their way and launch each one before it reaches 0. Catch the last one and you win: the other arrows can stay. If one gets away, the challenge is over.', w: 4, h: 3, gap: 1, labels: ['Board 1', 'Board 2'],
      boards: [[[[[0, 1], [1, 1], [2, 1]], { hostage: 3 }], [[[3, 2], [3, 1], [3, 0]]]], [[[[0, 0], [1, 0]]], [[[0, 2], [1, 2], [2, 2]]]]],
      steps: [{ b: 1, tap: 0, say: 'A launch on another board: the count drops' }, { b: 0, tap: 1, say: 'Launches on its own board are free. Clear its way' }, { b: 0, tap: 0, say: 'Launch the escapee to catch it' }], end: 'Every escapee is caught: you win' },
    chsnipe: { title: 'Counter-Snipe', text: 'The escapees are your targets. They are too quick to launch by hand, so only a sniper from another board can stop them. Clear the shot\u2019s way, then fire before the count reaches 0. Hold a sniper to see where it would hit: a shot that misses loses the challenge.', w: 4, h: 3, gap: 1, labels: ['Board 1', 'Board 2'],
      boards: [[[[[1, 1], [2, 1], [3, 1]], { sniper: true }], [[[0, 2], [1, 2]]]], [[[[3, 2], [3, 1], [3, 0]], { hostage: 3 }], [[[1, 2], [1, 1]]]]],
      steps: [{ b: 1, tap: 1, say: 'This arrow stands in the shot\u2019s way: clear it' }, { b: 0, tap: 0, say: 'Now fire the sniper at the escapee' }], end: 'Target down! Stop every escapee to win' },
    twinshared: { title: 'Twin-Linked arrows', text: 'Multiple boards only. Same colour and letter, and a +number: how many other boards have its twins. They leave together with their twins on other boards, so every path must be clear. Hold one to see its twins on the other boards.', w: 4, h: 4, gap: 1.3,
      boards: [[[[[1, 3], [1, 2]], { coopGroup: 0 }], [[[0, 1], [1, 1], [2, 1]]]], [[[[2, 3], [2, 2]], { coopGroup: 0 }], [[[0, 0], [0, 1]]]]],
      steps: [{ b: 1, tap: 0, say: 'Its twin on the other board is blocked' }, { b: 0, tap: 1, say: 'Clear the way on that board first' }, { b: 1, tap: 0, say: 'Now both leave together' }, { b: 1, tap: 1, say: '' }] }
  };
  function tutDef(key) { return E.TUTORIALS[key] || COOP_DEMOS[key] || PROP_DEMOS[key]; }
  function playCoopDemo(canvas, key, sayEl) {
    var d = COOP_DEMOS[key], box = canvas.parentNode.getBoundingClientRect(), W = Math.max(200, box.width), H = Math.min(230, Math.max(170, W * 0.62)), dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    var g = canvas.getContext('2d'), alive = true, run, size, offX = [], offY;
    var restart = function () {
      run = { at: -1, phaseEnd: 0, pending: false, tapping: false, finished: 0, flights: [], cross: null, impacts: [], envLand: {}, envOpen: null, boards: d.boards.map(function (arrs) {
        var l = E.prepare({ w: d.w, h: d.h, lives: 99, mirrors: [], flowers: [], arrows: arrs.map(function (a, i) { return coopArrow(i, a[0], a[1]); }) });
        return { level: l, state: E.newState(l), bounces: {} };
      }) };
      numberLocks(run.boards.map(function (Q) { return Q.level; }));
      run.view = 0; run.slide = null;
      if (d.single) {
        size = Math.min((W - 120) / d.w, (H - 30) / (d.h + 0.6), 46);
        offX = [(W - d.w * size) / 2, (W - d.w * size) / 2 + W]; offY = 24 + (H - 24 - d.h * size) / 2;
        return;
      }
      size = Math.min(W / (2 * d.w + d.gap + 0.6), (H - 26) / (d.h + 0.6));
      var total = (2 * d.w + d.gap) * size;
      offX = [(W - total) / 2, (W - total) / 2 + (d.w + d.gap) * size]; offY = 22 + (H - 22 - d.h * size) / 2;
    };
    restart();
    var partnerOf = function (b, a) { var o = run.boards[1 - b]; return { B: o, a: o.level.arrows.filter(function (x) { return x.coopGroup === a.coopGroup; })[0] }; };
    var fly = function (b, m, r, now) {
      var pts = trackOf(m, r.check), len = lengthOf(m), travel = m.cells.length - 1 + r.check.dist + 8 + len;
      run.flights.push({ b: b, pts: pts, len: len, travel: travel, start: now, duration: Math.min(1400, 480 + travel * 42), color: arrowColor(m) });
    };
    // Where the edge button sits on screen: on the right of board 1, on the left of board 2.
    var navAt = function () { return { x: run.view === 0 ? W - 30 : 30, y: offY + d.h * size / 2, dir: run.view === 0 ? 1 : -1 }; };
    var act = function (now) {
      var st = d.steps[run.at];
      if (st.nav !== undefined) {
        run.pending = false; run.tapping = false; run.phaseEnd = now + 1300;
        run.slide = { from: run.view, to: st.nav, start: now }; run.view = st.nav;
        run.press = now;
        return;
      }
      var B = run.boards[st.b], l = B.level, a = l.arrows[st.tap];
      run.pending = false; run.tapping = false; run.phaseEnd = now + 1350;
      if (a.coopGroup !== undefined) {
        var P = partnerOf(st.b, a), ca = E.check(l, B.state, a), cp = E.check(P.B.level, P.B.state, P.a);
        if (ca.clear && cp.clear) {
          [[st.b, B, a], [1 - st.b, P.B, P.a]].forEach(function (x) { var res = E.tap(x[1].level, x[1].state, x[2].id); res.results.forEach(function (r) { fly(x[0], x[1].level.arrows[r.id], r, now); }); });
        } else [[B, a, ca], [P.B, P.a, cp]].forEach(function (x) { x[0].bounces[x[1].id] = { start: now, reach: x[2].clear ? 0.18 : Math.max(0.14, x[2].dist - 0.62), pts: trackOf(x[1], x[2]) }; });
        return;
      }
      if (a.sealFrom && !run.boards[a.sealFrom[0]].state.removed[a.sealFrom[1]]) { B.bounces[a.id] = { start: now, reach: 0.12, pts: trackOf(a, E.check(l, B.state, a)) }; return; }
      if (a.portal) {
        var cpo = E.check(l, B.state, a);
        if (cpo.clear) {
          // Across the gap and on through the other board: blocked there, it bounces back.
          var hy = E.headOf(a)[1], T2 = run.boards[1], blk = -1;
          for (var jj = 0; jj < d.w; jj++) { var oo = T2.level.grid[hy * d.w + jj]; if (oo !== -1 && !T2.state.removed[oo]) { blk = oo; break; } }
          if (blk >= 0) { B.bounces[a.id] = { start: now, reach: 0.18, pts: trackOf(a, cpo) }; return; }
          E.tap(l, B.state, a.id);
          var hd = E.headOf(a);
          run.cross = { portal: true, pts: a.cells.concat([[2 * d.w + d.gap + 3.001, hy]]), len: lengthOf(a), dist: 2 * d.w + d.gap + 3 - hd[0], start: now, duration: 1500, hit: -1, at: [0, hy] };
          run.phaseEnd = now + 2000;
          return;
        }
      }
      var res = E.tap(l, B.state, a.id);
      if (res.opened !== undefined) run.envOpen = { b: st.b, cell: E.headOf(l.arrows[res.opened]), start: now };
      if (!res.ok) { res.results.forEach(function (r) { var m = l.arrows[r.id]; B.bounces[r.id] = { start: now, reach: r.check.clear ? 0.18 : Math.max(0.14, r.check.dist - 0.62), pts: trackOf(m, r.check) }; }); return; }
      if (a.courier) { var tl = run.boards[a.courier.b].level.arrows[a.courier.id]; if (tl) tl.unlockAt = now; }
      E.hostageTick(run.boards.map(function (Q) { return Q.level; }), run.boards.map(function (Q) { return Q.state; }), st.b);
      E.roomMail(run.boards.map(function (Q) { return Q.level; }), run.boards.map(function (Q) { return Q.state; })).forEach(function (mm) { run.envLand[mm[0] + ':' + mm[1]] = now + 1900; });
      res.results.forEach(function (r) {
        var m = l.arrows[r.id];
        if (!m.sniper) { fly(st.b, m, r, now); return; }
        // The sniper keeps going: out of this board, across the gap and into the next one.
        var head = E.headOf(m), y = head[1], T = run.boards[1], hit = -1, j;
        for (j = 0; j < d.w; j++) { var o = T.level.grid[y * d.w + j]; if (o !== -1 && !T.state.removed[o]) { hit = o; break; } }
        var endX = hit >= 0 ? d.w + d.gap + j - 0.55 : 2 * d.w + d.gap + 3, len = lengthOf(m);
        run.cross = { pts: m.cells.concat([[endX + 0.001, y]]), len: len, dist: endX - head[0], start: now, duration: 1100, hit: hit, at: [d.w + d.gap + j, y] };
        run.phaseEnd = now + 2000;
      });
    };
    var nextStep = function (now) {
      run.at++;
      if (run.at >= d.steps.length) { if (d.end && sayEl) sayEl.textContent = window.UnwindI18n.t(d.end); run.finished = now + (d.end ? 2300 : 1300); return; }
      var st = d.steps[run.at];
      if (sayEl) sayEl.textContent = st.say || '\u00a0';
      run.tapping = true; run.pending = true; run.phaseEnd = now + 950;
    };
    var drawArrowAt = function (B, a, now) {
      var color = arrowColor(a), b = B.bounces[a.id], shift = 0;
      if (b) { var bt = (now - b.start) / 440; if (bt >= 1) delete B.bounces[a.id]; else shift = Math.sin(bt * Math.PI) * b.reach; }
      var len = lengthOf(a), tip = E.headOf(a), td = a.dir, pts = b && b.pts ? b.pts : a.cells.concat([[tip[0] + E.DX[td] * 2, tip[1] + E.DY[td] * 2]]);
      var w = Math.max(3, cs * 0.17);
      arrowRim(pts, shift, shift + len, 0, 1, w);
      setStroke(color, w, 1);
      var res = strokeWindow(pts, shift, shift + len);
      chevron(res.end, res.tan, cs * 0.24);
      drawTraits(a, pts, shift, len, color, false, 1, now);
    };
    var draw = function (now) {
      var keep = [ctx, ox, oy, cs, vw, vh, state, current, coop];
      ctx = g; cs = size; vw = W; vh = H; oy = offY; coop = coop || { room: { groups: [] }, demo: true }; sealBoards = run.boards;
      try {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
        if (!run.finished && run.at < 0) nextStep(now);
        if (run.finished && now > run.finished) { restart(); cs = size; oy = offY; nextStep(now); }
        if (!run.finished && now > run.phaseEnd) { if (run.pending) act(now); else nextStep(now); }
        var w = Math.max(3, cs * 0.17);
        if (d.single) {
          // The boards slide sideways, so only the one being played is on screen.
          var sp = run.view;
          if (run.slide) { var stt = Math.min(1, (now - run.slide.start) / 520); sp = run.slide.from + (run.slide.to - run.slide.from) * ease(stt); if (stt >= 1) run.slide = null; }
          offX = [0, 1].map(function (bi) { return (W - d.w * size) / 2 + (bi - sp) * W; });
        }
        run.boards.forEach(function (B, bi) {
          ox = offX[bi]; state = B.state; current = { level: B.level };
          ctx.globalAlpha = 1; ctx.fillStyle = mixColor(colors.card, colors.ink, 0.07); ctx.strokeStyle = mixColor(colors.card, colors.ink, 0.25); ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.roundRect(ox - cs * 0.15, oy - cs * 0.15, d.w * cs + cs * 0.3, d.h * cs + cs * 0.3, cs * 0.3); ctx.fill(); ctx.stroke();
          ctx.fillStyle = colors.ink; ctx.globalAlpha = 0.8; ctx.font = '600 12px Figtree,system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
          ctx.fillText(d.labels ? window.UnwindI18n.t(d.labels[bi]) : bi ? 'Bruno' : 'Ana', ox + d.w * cs / 2, oy - cs * 0.15 - 6);
          ctx.globalAlpha = 0.16;
          for (var y = 0; y < d.h; y++) for (var x = 0; x < d.w; x++) { var dp = px([x, y]); ctx.beginPath(); ctx.arc(dp.x, dp.y, Math.max(1.4, cs * 0.04), 0, 7); ctx.fill(); }
        });
        // A dashed thread between twins on different boards.
        var t0 = run.boards[0].level.arrows.filter(function (a) { return a.coopGroup !== undefined && !run.boards[0].state.removed[a.id]; })[0];
        if (t0) {
          var t1 = partnerOf(0, t0).a;
          ox = offX[0]; var m1 = pointAlong(t0.cells, lengthOf(t0) / 2); ox = offX[1]; var m2 = pointAlong(t1.cells, lengthOf(t1) / 2);
          setStroke(arrowColor(t0), Math.max(1.5, cs * 0.05), 0.5); ctx.setLineDash([cs * 0.08, cs * 0.14]); ctx.lineDashOffset = -now / 60;
          ctx.beginPath(); ctx.moveTo(m1.x, m1.y); ctx.lineTo(m2.x, m2.y); ctx.stroke(); ctx.setLineDash([]); ctx.lineDashOffset = 0;
        }
        run.boards.forEach(function (B, bi) {
          ox = offX[bi]; state = B.state; current = { level: B.level };
          B.level.arrows.forEach(function (a) { if (!B.state.removed[a.id]) drawArrowAt(B, a, now); });
          if (B.state.envAt) Object.keys(B.state.envAt).forEach(function (k) {
            var id = B.state.envAt[k], land = run.envLand[bi + ':' + id] || 0, t = 1 - (land - now) / 1400;
            var c = px([k % d.w, Math.floor(k / d.w)]);
            if (t < 0) return;
            if (t < 1) { var e = 1 - Math.pow(1 - t, 1.6), top = offY - cs * 1.2; drawChute(c.x + Math.sin(t * 7) * cs * 0.3 * (1 - t), top + (c.y - top) * e, cs * 0.34, t, now); return; }
            drawMailLetter(c.x, c.y, cs * 0.34, now, 0);
          });
          var eo = run.envOpen;
          if (eo && eo.b === bi) { var tt = (now - eo.start) / 700; if (tt >= 1) run.envOpen = null; else { var ce = px(eo.cell); ctx.save(); ctx.globalAlpha = 1 - tt; drawMailLetter(ce.x, ce.y - cs * tt * 0.5, cs * 0.34, now, Math.min(1, tt * 3)); ctx.restore(); } }
        });
        run.flights = run.flights.filter(function (fl) {
          var tn = (now - fl.start) / fl.duration;
          if (tn >= 1) return false;
          ox = offX[fl.b];
          var tr = fl.travel * (0.28 * tn + 0.72 * tn * tn);
          ctx.save(); ctx.beginPath(); ctx.rect(ox - cs * 0.15, oy - cs * 0.15, d.w * cs + cs * 0.3, d.h * cs + cs * 0.3); ctx.clip();
          arrowRim(fl.pts, tr, tr + fl.len, 0, 1, w); setStroke(fl.color, w, 1); var rs = strokeWindow(fl.pts, tr, tr + fl.len); chevron(rs.end, rs.tan, cs * 0.24);
          ctx.restore();
          return true;
        });
        if (run.cross) {
          var c = run.cross, ct = Math.min(1, (now - c.start) / c.duration), tr2 = c.dist * (0.3 * ct + 0.7 * ct * ct);
          ox = offX[0]; state = run.boards[0].state;
          if (!c.portal) sniperGlow(c.pts, tr2, tr2 + c.len, w, now);
          setStroke(arrowColor(c.portal ? { portal: true } : { sniper: true }), w, 1);
          var rc = strokeWindow(c.pts, tr2, tr2 + c.len); chevron(rc.end, rc.tan, cs * 0.24);
          if (!c.portal) sniperSparks(c.pts, tr2, tr2 + c.len, rc, now);
          if (ct >= 1) {
            if (c.hit >= 0) { run.boards[1].state.removed[c.hit] = true; ox = offX[1]; run.impacts.push({ p: px([c.at[0] - d.w - d.gap, c.at[1]]), start: now }); }
            run.cross = null;
          }
        }
        run.impacts = run.impacts.filter(function (f) {
          var t = (now - f.start) / 600;
          if (t >= 1) return false;
          ctx.globalAlpha = 1 - t; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(f.p.x, f.p.y, cs * (0.2 + t * 0.6), 0, 7); ctx.fill();
          for (var k = 0; k < 8; k++) { var a4 = k * 0.79 + 0.3, d4 = cs * (0.2 + t * 1.1); ctx.fillStyle = k % 2 ? '#d4161f' : colors.ink; ctx.fillRect(f.p.x + Math.cos(a4) * d4 - cs * 0.05, f.p.y + Math.sin(a4) * d4 - cs * 0.03, cs * 0.1, cs * 0.06); }
          return true;
        });
        if (d.single && !run.slide) {
          var nb = navAt(), pressK = run.press && now - run.press < 260 ? 0.86 : 1, rr = 15 * pressK;
          ctx.globalAlpha = 1; ctx.fillStyle = colors.card; ctx.strokeStyle = mixColor(colors.card, colors.ink, 0.25); ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(nb.x, nb.y, rr, 0, 7); ctx.fill(); ctx.stroke();
          setStroke(colors.ink, 2.2, 1);
          ctx.beginPath(); ctx.moveTo(nb.x - 6 * nb.dir * pressK, nb.y); ctx.lineTo(nb.x + 6 * nb.dir * pressK, nb.y); ctx.moveTo(nb.x + 1 * nb.dir * pressK, nb.y - 5 * pressK); ctx.lineTo(nb.x + 6 * nb.dir * pressK, nb.y); ctx.lineTo(nb.x + 1 * nb.dir * pressK, nb.y + 5 * pressK); ctx.stroke();
          ctx.fillStyle = colors.ink; ctx.beginPath(); ctx.arc(nb.x + 11, nb.y + 11, 7, 0, 7); ctx.fill();
          ctx.fillStyle = colors.card; ctx.font = '700 9px Figtree,system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(run.view === 0 ? 2 : 1), nb.x + 11, nb.y + 11.5);
        }
        if (run.tapping && run.pending && d.steps[run.at].nav !== undefined) {
          var nb2 = navAt(), left2 = Math.max(0, (run.phaseEnd - now) / 950);
          ctx.globalAlpha = 0.9 * (1 - left2 * 0.5); ctx.strokeStyle = colors.hint; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(nb2.x, nb2.y, 19 + left2 * 16, 0, 7); ctx.stroke();
          ctx.globalAlpha = 0.25 * (1 - left2); ctx.fillStyle = colors.hint; ctx.beginPath(); ctx.arc(nb2.x, nb2.y, 19, 0, 7); ctx.fill();
        }
        if (run.tapping && run.pending && d.steps[run.at].nav === undefined) {
          var st = d.steps[run.at], B = run.boards[st.b], aim = B.level.arrows[st.tap];
          if (aim && !B.state.removed[aim.id]) {
            ox = offX[st.b];
            var left = Math.max(0, (run.phaseEnd - now) / 950), pc = pointAlong(aim.cells, lengthOf(aim) / 2);
            ctx.globalAlpha = 0.9 * (1 - left * 0.5); ctx.strokeStyle = colors.hint; ctx.lineWidth = Math.max(2.5, cs * 0.08);
            ctx.beginPath(); ctx.arc(pc.x, pc.y, cs * (0.42 + left * 0.5), 0, 7); ctx.stroke();
            ctx.globalAlpha = 0.28 * (1 - left); ctx.fillStyle = colors.hint; ctx.beginPath(); ctx.arc(pc.x, pc.y, cs * 0.42, 0, 7); ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      } finally {
        ctx = keep[0]; ox = keep[1]; oy = keep[2]; cs = keep[3]; vw = keep[4]; vh = keep[5]; state = keep[6]; current = keep[7]; coop = keep[8]; sealBoards = null;
      }
    };
    var loop = function (now) { if (!alive || !canvas.isConnected) return; draw(now); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    return function () { alive = false; };
  }
  /* Demos for Matchday, Fowl Play and The Poem: small boards played by the real rules, with props that move. */
  var PROP_DEMOS = {
    football: { title: 'Matchday', text: 'An arrow that hits the ball kicks it and stays. The ball rolls until something stops it, even onto the next board. Score in the goal on the RIGHT: the left one is yours. After an own goal or a ball off the pitch, it comes back to where it was kicked from: there are no lives to lose. Goalkeepers never move, and red cards that run out stay for good.',
      def: { kind: 'football', w: 4, h: 4, goal: [1, 2, 3], kick: { b: 0, x: 2, y: 1 }, lives: null, boards: [[['0,1 1,1']], [['1,0 1,1']]] },
      steps: [{ b: 1, tap: 0, say: 'Clear the ball\'s way first' }, { b: 0, tap: 0, say: 'An arrow that hits the ball kicks it' }], end: 'Goal! Always score on the right' },
    sling: { title: 'Slingshot and birds', text: 'An arrow that hits a bird pushes it, and it slides until something stops it. A bird that slides onto the slingshot sits on it. Tap the slingshot, then a direction, to throw the bird. It breaks the first wooden wall it meets. Clear every arrow to win.',
      def: { kind: 'sling', lives: 9, boards: [{ w: 6, h: 5, sling: [2, 1], birds: [[2, 2]], walls: [[1, 1, 'r']], arrows: [['2,4 2,3'], ['0,1 1,1']] }] },
      steps: [{ b: 0, tap: 0, say: 'An arrow pushes the bird onto the slingshot' }, { b: 0, aim: true, say: 'Tap the slingshot to aim' }, { b: 0, fire: 3, say: 'The bird breaks the wooden wall' }, { b: 0, tap: 1, say: 'Arrows push birds out of the way' }, { b: 0, tap: 1, say: 'Now the arrow can leave' }, { b: 0, tap: 0, say: '' }] },
    tackle: { title: 'Tacklers', text: 'The red arrow with a sight is a tackler. When it leaves its board, it keeps sliding along its row, across as many boards as it takes, until it meets something. It takes the first defender off the pitch. If the ball comes first, it kicks the ball, even several boards away, and can score. Goalkeepers stop it. Hold a tackler to see what it would hit.',
      def: { kind: 'football', w: 4, h: 4, goal: [0, 1, 2], kick: { b: 2, x: 0, y: 0 }, lives: null, boards: [[['0,3 1,3', { sniper: true }], ['1,0 2,0', { sniper: true }]], [], [['1,3 1,2 1,1 1,0']]] },
      steps: [{ b: 0, tap: 0, say: 'A tackler crosses every free board and takes out a defender' }, { b: 0, tap: 1, say: 'It can also kick the ball, however many boards away' }], end: 'Goal! Tacklers can win the match' },
    birdbreak: { title: 'Birds break arrows', text: 'A thrown bird also breaks the first arrow it hits, then drops on the tile before it. Breaking an arrow is not a launch. Use it to free arrows that block each other.',
      def: { kind: 'sling', lives: 9, birdsBreak: true, boards: [{ w: 5, h: 4, sling: [2, 3], birds: [[2, 3]], walls: [], arrows: [['0,1 1,1'], ['4,1 3,1 2,1']] }] },
      steps: [{ b: 0, tap: 0, say: 'These two arrows block each other' }, { b: 0, aim: true, say: 'Aim the slingshot at one of them' }, { b: 0, fire: 0, say: 'The bird breaks the arrow it hits' }, { b: 0, tap: 0, say: 'Now the other one can leave' }] },
    nest: { title: 'Nests and eggs', text: 'A bird that slides into a nest rests there, like a stop sign, until an arrow pushes it on. A bird that slides in pushes the resting bird away and takes its place. A nest also blocks arrows: if an arrow hits an empty nest, the eggs break and the level is lost.',
      def: { kind: 'sling', lives: 9, birdsBreak: true, boards: [{ w: 6, h: 6, nests: [[3, 2]], birds: [[2, 2], [3, 3]], walls: [[4, 2, 'r']], arrows: [['0,2 1,2'], ['3,5 3,4'], ['2,0 3,0']] }] },
      steps: [{ b: 0, tap: 0, say: 'A bird that reaches a nest rests there' }, { b: 0, tap: 1, say: 'A new bird takes its place and pushes it on' }, { b: 0, tap: 0, say: 'An arrow pushes the resting bird away' }], end: 'Never let an arrow hit an empty nest' },
    poem: { title: 'The Poem', text: 'Fill every slot with its letter to write a line. Letters with nothing under them fall. A compass arrow that hits a letter pushes it one tile sideways and stays. Compass arrows still turn each time an arrow leaves. Finish a board to read the line, then the next board opens.',
      def: { kind: 'poem', lives: 9, boards: [{ w: 5, h: 4, word: 'OK', pt: 'OK', line: '', ptLine: '', letters: [[1, 1], [3, 1]], slots: [[1, 3], [2, 3]], arrows: [['1,2', { kind: 'compass', dir: 3 }], ['4,1', { kind: 'compass', dir: 2 }], ['3,2', { kind: 'compass', dir: 0 }]] }] },
      steps: [{ b: 0, tap: 0, say: 'An arrow leaves, so the letter falls into its slot' }, { b: 0, tap: 1, say: 'A compass arrow pushes a letter one tile sideways' }], end: 'Fill every slot to write the line' }
  };
  // The first levels of Matchday and Fowl Play show their films under their own names, so everyone sees them once.
  PROP_DEMOS.chmatch = PROP_DEMOS.football; PROP_DEMOS.chwood = Object.assign({}, PROP_DEMOS.sling, { title: 'Fowl Play' });
  function playPropDemo(canvas, key, sayEl) {
    var d = PROP_DEMOS[key], box = canvas.parentNode.getBoundingClientRect(), W = Math.max(200, box.width), H = Math.min(240, Math.max(170, W * 0.66)), dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    var g = canvas.getContext('2d'), alive = true, run;
    var restart = function () {
      var room = E.specialRoom(null, window.UnwindI18n.lang(), d.def), n = room.boards.length, gap = n > 1 ? 0.5 : 0, wing = room.kind === 'football' ? 1.6 : 0.3;
      var bw = room.boards[0].w, bh = room.boards[0].h, size = Math.min(W / (n * bw + (n - 1) * gap + wing * 2), (H - 30) / (bh + 0.8), 44);
      var total = (n * bw + (n - 1) * gap) * size, x0 = (W - total) / 2;
      run = { room: room, states: room.boards.map(function (L) { return E.newState(L); }), size: size, offX: room.boards.map(function (L, i) { return x0 + i * (bw + gap) * size; }), offY: 26 + (H - 26 - bh * size) / 2,
        at: -1, phaseEnd: 0, pending: false, flights: [], bounces: {}, anims: [], fx: [], aim: null, finished: 0 };
    };
    restart();
    // A prop that crosses to the next board slides out past the first board's edge, is gone for a quarter of a second,
    // then slides in over the edge of the next one. Its path already runs one tile past each edge.
    var demoSegs = function (segs) { return segs; };
    var nextStep = function (now) {
      run.at++;
      if (run.at >= d.steps.length) { if (d.end && sayEl) sayEl.textContent = window.UnwindI18n.t(d.end); run.finished = now + (d.end ? 2200 : 1300); return; }
      var st = d.steps[run.at];
      if (sayEl) sayEl.textContent = st.say ? window.UnwindI18n.t(st.say) : ' ';
      run.pending = true; run.phaseEnd = now + 950;
    };
    var act = function (now) {
      var st = d.steps[run.at], levels = run.room.boards, states = run.states, L = levels[st.b];
      run.pending = false; run.phaseEnd = now + 1400;
      if (st.aim) { run.aim = { b: st.b }; run.phaseEnd = now + 900; return; }
      if (st.fire !== undefined) {
        var bird = E.findProp(states[st.b], states[st.b].loaded) || {}, r = E.throwBird(levels, states, st.b, st.fire);
        run.aim = null;
        if (!r || r.noop) return;
        var keep = propAnims; propAnims = run.anims;
        var end = animTrip(demoSegs(r.segs), { id: r.id, kind: 'bird', color: bird.color }, now, 80, { fadeOut: r.gone, fly: true, fast: true, linear: true, edges: true, gap: 250 });
        if (r.chain) { var cb = E.findProp(states[r.chain.b], r.chain.slide.id) || {}; animTrip(demoSegs(r.chain.trip ? r.chain.trip.segs : [{ b: r.chain.b, path: r.chain.slide.path }]), { id: r.chain.slide.id, kind: 'bird', color: cb.color }, end, 70, { fly: true, hold: true }); }
        propAnims = keep;
        if (r.broke) run.fx.push({ kind: 'splinters', b: r.broke.b, key: r.broke.key, start: end - 40, dur: 700 });
        if (r.destroyed) {
          var m = levels[r.destroyed.b].arrows[r.destroyed.id];
          run.fx.push({ kind: 'doomed', b: r.destroyed.b, pts: m.cells.concat([[E.headOf(m)[0] + E.DX[m.dir] * 2, E.headOf(m)[1] + E.DY[m.dir] * 2]]), len: lengthOf(m), color: arrowColor(m), hitAt: end + 20, start: now, dur: end - now + 60 });
          run.fx.push({ kind: 'impact', b: r.destroyed.b, cell: m.cells[m.cells.length >> 1], color: '#b3122e', start: end, dur: 600 });
        }
        run.phaseEnd = end + 900;
        return;
      }
      var a = L.arrows[st.tap], rt = E.roomTap(levels, states, st.b, st.tap, run.room.kick || { b: 0, x: 0, y: 0 }), res = rt.res;
      if (res.ok) {
        res.results.forEach(function (r) {
          var m = L.arrows[r.id], pts = trackOf(m, r.check), len = lengthOf(m), travel = (m.kind === 'compass' ? 0 : m.cells.length - 1) + r.check.dist + 8 + len;
          run.flights.push({ b: st.b, pts: pts, len: len, travel: travel, start: now, duration: Math.min(1300, 480 + travel * 42), color: arrowColor(m) });
        });
        (rt.tackles || []).forEach(function (t) {
          // The tackler leaves this board, then slides into the next one.
          var at = now + 620, end = at, out = t.path[t.path.length - 1], T = levels[t.b];
          t.segs.forEach(function (sg, i) {
            var lastLeg = i === t.segs.length - 1, p0 = sg.path[0], p1 = lastLeg ? [out[0] - E.DX[t.dir] * 0.55, out[1]] : [sg.path[sg.path.length - 1][0] + E.DX[t.dir], out[1]], du = Math.max(260, sg.path.length * 110);
            run.slides = (run.slides || []).concat([{ b: sg.b, pts: [[p0[0] - E.DX[t.dir], p0[1]], p1], start: end, dur: du }]);
            end += du;
          });
          if (t.kind === 'none') return;
          run.fx.push({ kind: 'impact', b: t.b, cell: out, color: '#b3122e', start: end, dur: 600 });
          if (t.kind === 'arrow') { var hit = T.arrows[t.id], hh = E.headOf(hit); run.fx.push({ kind: 'doomed', b: t.b, pts: hit.cells.concat([[hh[0] + E.DX[hit.dir] * 2, hh[1] + E.DY[hit.dir] * 2]]), len: lengthOf(hit), color: arrowColor(hit), hitAt: end, start: now, dur: end - now + 60 }); }
          if (t.push) {
            var keep3 = propAnims; propAnims = run.anims;
            var e2 = animTrip(demoSegs(t.ball ? t.ball.segs : [{ b: t.b, path: t.push.path }]), { id: t.id, kind: 'ball' }, end, 105, { edges: true, gap: 250, hold: true });
            propAnims = keep3;
            if (t.ball && t.ball.result === 'goal') run.fx.push({ kind: 'goalmini', b: t.ball.segs[t.ball.segs.length - 1].b, start: e2, dur: 1500 });
            end = e2 + 900;
          }
          run.phaseEnd = Math.max(run.phaseEnd, end + 900);
        });
        (states[st.b].falls || []).forEach(function (f) {
          var p = E.findProp(states[st.b], f.id);
          run.anims.push({ b: st.b, id: f.id, kind: 'letter', ch: p.ch, pts: [f.from, f.to], start: now + 250, dur: 260 + (f.to[1] - f.from[1]) * 80, gravity: true });
        });
        states[st.b].falls = [];
        return;
      }
      res.results.forEach(function (r) { run.bounces[r.id + ':' + st.b] = { start: now, reach: Math.max(0.14, (r.check.dist || 1) - 0.62), pts: a.kind === 'compass' ? null : trackOf(a, r.check) }; });
      if (res.pushed) {
        var keep2 = propAnims; propAnims = run.anims;
        var endAt = now + 140, birdTrips = (rt.birds || []).slice();
        res.pushed.forEach(function (pu, pi) {
          var p = E.findProp(states[st.b], pu.id) || {}, from = pi === 0 ? now + 140 : endAt;
          if (pu.kind === 'ball' && rt.ball) { endAt = animTrip(demoSegs(rt.ball.segs), { id: pu.id, kind: 'ball' }, now + 140, 105, { edges: true, gap: 250, hold: true }); if (rt.ball.result === 'goal') run.fx.push({ kind: 'goalmini', b: rt.ball.segs[rt.ball.segs.length - 1].b, start: endAt, dur: 1600 }); }
          else if (pu.kind === 'bird') {
            // A bird knocked out of a nest starts once the newcomer is in.
            var tr = pu.exit ? birdTrips.shift() : null;
            endAt = animTrip(demoSegs(tr ? tr.segs : [{ b: st.b, path: pu.path }]), { id: pu.id, kind: 'bird', color: p.color }, from, 80, { fadeOut: !!(tr && tr.result === 'lost'), fly: true, hold: true, edges: true, gap: 250 });
          }
          else endAt = animTrip([{ b: st.b, path: pu.path }], { id: pu.id, kind: pu.kind, color: p.color, ch: p.ch }, now + 140, pu.kind === 'letter' ? 150 : 70, { hold: true });
        });
        (states[st.b].falls || []).forEach(function (f) {
          var p = E.findProp(states[st.b], f.id);
          run.anims.push({ b: st.b, id: f.id, kind: 'letter', ch: p.ch, pts: [f.from, f.to], start: endAt, dur: 260 + (f.to[1] - f.from[1]) * 80, gravity: true });
        });
        states[st.b].falls = [];
        propAnims = keep2;
        run.phaseEnd = Math.max(run.phaseEnd, endAt + 900);
      }
    };
    var draw = function (now) {
      var keep = [ctx, ox, oy, cs, vw, vh, state, current, aim];
      ctx = g; cs = run.size; vw = W; vh = H; oy = run.offY;
      try {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
        if (!run.finished && run.at < 0) nextStep(now);
        if (run.finished && now > run.finished) { restart(); cs = run.size; oy = run.offY; nextStep(now); }
        if (!run.finished && now > run.phaseEnd) { if (run.pending) act(now); else nextStep(now); }
        var w = Math.max(3, cs * 0.17);
        run.anims = run.anims.filter(function (an) { return now < an.start + an.dur + 400; });
        run.room.boards.forEach(function (L, bi) {
          var S = run.states[bi];
          ox = run.offX[bi]; state = S; current = { level: L };
          ctx.globalAlpha = 1; ctx.fillStyle = mixColor(colors.card, colors.ink, 0.07); ctx.strokeStyle = mixColor(colors.card, colors.ink, 0.25); ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.roundRect(ox - cs * 0.15, oy - cs * 0.15, L.w * cs + cs * 0.3, L.h * cs + cs * 0.3, cs * 0.3); ctx.fill(); ctx.stroke();
          ctx.globalAlpha = 0.16; ctx.fillStyle = colors.ink;
          for (var y = 0; y < L.h; y++) for (var x = 0; x < L.w; x++) { var dp = px([x, y]); ctx.beginPath(); ctx.arc(dp.x, dp.y, Math.max(1.4, cs * 0.04), 0, 7); ctx.fill(); }
          ctx.globalAlpha = 1;
          drawSpecialsUnder(now, L, S);
          L.arrows.forEach(function (a) {
            if (S.removed[a.id]) return;
            var color = arrowColor(a), b = run.bounces[a.id + ':' + bi], shift = 0, isReady = E.isReady(S, a);
            if (b) { var bt = (now - b.start) / 440; if (bt >= 1) delete run.bounces[a.id + ':' + bi]; else shift = Math.sin(bt * Math.PI) * b.reach; }
            if (E.isRedCarded(S, a)) color = mixColor(color, '#c8202f', 0.55);
            if (a.kind === 'compass') {
              var c = px(a.cells[0]), r = cs * 0.37, target = E.dirOf(a, S) * 90;
              a.vis = a.vis === undefined ? target : a.vis + (target - a.vis) * 0.11;
              var rad = a.vis * Math.PI / 180, ux = Math.sin(rad), uy = -Math.cos(rad), off = shift * cs, hx = c.x + ux * (r * 0.62 + off), hy = c.y + uy * (r * 0.62 + off);
              compassRim(c, r, 1);
              setStroke(color, Math.max(1.5, cs * 0.05), 0.6); ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, 7); ctx.stroke();
              setStroke(color, w, 1); ctx.beginPath(); ctx.moveTo(c.x - ux * r * 0.5 + ux * off, c.y - uy * r * 0.5 + uy * off); ctx.lineTo(hx, hy); ctx.stroke();
              chevron({ x: hx, y: hy }, [ux, uy], cs * 0.2);
              return;
            }
            var len = lengthOf(a), tip = E.headOf(a), td = a.dir, pts = b && b.pts ? b.pts : a.cells.concat([[tip[0] + E.DX[td] * 2, tip[1] + E.DY[td] * 2]]);
            setStroke(color, w, isReady ? 1 : 0.62);
            if (!isReady) ctx.setLineDash([cs * 0.18, cs * 0.3]);
            arrowRim(pts, shift, shift + len, 0, isReady ? 1 : 0.62, w); ctx.strokeStyle = color; ctx.lineWidth = w;
            var res = strokeWindow(pts, shift, shift + len);
            ctx.setLineDash([]); setStroke(color, w, isReady ? 1 : 0.62);
            chevron(res.end, res.tan, cs * 0.24);
            drawTraits(a, pts, shift, len, color, E.isGhost(S, a), 1, now);
          });
          aim = run.aim;
          drawSpecialsOver(now, L, S, bi, run.anims, run.fx.filter(function (f) { return f.kind !== 'goalmini'; }));
          aim = null;
          run.fx.forEach(function (f) {
            if (f.kind !== 'goalmini' || f.b !== bi) return;
            var t = (now - f.start) / f.dur; if (t < 0 || t > 1) return;
            ctx.save(); ctx.globalAlpha = Math.min(1, (1 - t) * 4); ctx.font = '900 ' + Math.round(cs * 0.9) + 'px Figtree,system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.lineWidth = 5; ctx.strokeStyle = '#1d1d2a'; ctx.strokeText(window.UnwindI18n.t('GOAL!'), ox + L.w * cs / 2, oy + L.h * cs / 2); ctx.fillStyle = '#ffd23f'; ctx.fillText(window.UnwindI18n.t('GOAL!'), ox + L.w * cs / 2, oy + L.h * cs / 2); ctx.restore();
          });
        });
        run.slides = (run.slides || []).filter(function (sl) {
          var q = (now - sl.start) / sl.dur;
          if (q >= 1) return false;
          if (q < 0) return true;
          ox = run.offX[sl.b]; var T = run.room.boards[sl.b], far = pathCells(sl.pts) * q;
          ctx.save(); ctx.beginPath(); ctx.rect(ox - cs * 0.15, oy - cs * 0.15, T.w * cs + cs * 0.3, T.h * cs + cs * 0.3); ctx.clip();
          setStroke(arrowColor({ sniper: true }), w, 1); var rs2 = strokeWindow(sl.pts, Math.max(0, far - 1.2), far); chevron(rs2.end, rs2.tan, cs * 0.24);
          ctx.restore();
          return true;
        });
        run.flights = run.flights.filter(function (fl) {
          var tn = (now - fl.start) / fl.duration;
          if (tn >= 1) return false;
          ox = run.offX[fl.b]; var L = run.room.boards[fl.b];
          var tr = fl.travel * (0.28 * tn + 0.72 * tn * tn);
          ctx.save(); ctx.beginPath(); ctx.rect(ox - cs * 0.15, oy - cs * 0.15, L.w * cs + cs * 0.3, L.h * cs + cs * 0.3); ctx.clip();
          arrowRim(fl.pts, tr, tr + fl.len, 0, 1, w); setStroke(fl.color, w, 1); var rs = strokeWindow(fl.pts, tr, tr + fl.len); chevron(rs.end, rs.tan, cs * 0.24);
          ctx.restore();
          return true;
        });
        // A soft ring on what is about to be tapped: an arrow, the slingshot, or a direction to throw.
        var st = d.steps[run.at];
        if (run.pending && st) {
          var left = Math.max(0, (run.phaseEnd - now) / 950), L2 = run.room.boards[st.b], pc = null;
          ox = run.offX[st.b];
          if (st.tap !== undefined && !run.states[st.b].removed[st.tap]) { var aim2 = L2.arrows[st.tap]; pc = pointAlong(aim2.cells, lengthOf(aim2) / 2); }
          else if (st.aim && L2.sling) pc = px([L2.sling.x, L2.sling.y]);
          else if (st.fire !== undefined && L2.sling) { pc = px([L2.sling.x, L2.sling.y]); pc.x += E.DX[st.fire] * cs * 0.95; pc.y += E.DY[st.fire] * cs * 0.95; }
          if (pc) {
            ctx.globalAlpha = 0.9 * (1 - left * 0.5); ctx.strokeStyle = colors.hint; ctx.lineWidth = Math.max(2.5, cs * 0.08);
            ctx.beginPath(); ctx.arc(pc.x, pc.y, cs * (0.42 + left * 0.5), 0, 7); ctx.stroke();
            ctx.globalAlpha = 0.28 * (1 - left); ctx.fillStyle = colors.hint; ctx.beginPath(); ctx.arc(pc.x, pc.y, cs * 0.42, 0, 7); ctx.fill();
          }
          if (st.fire !== undefined) { aim = { b: st.b }; state = run.states[st.b]; current = { level: L2 }; drawAim(now, L2, run.states[st.b]); aim = null; }
        }
        ctx.globalAlpha = 1;
      } finally {
        ctx = keep[0]; ox = keep[1]; oy = keep[2]; cs = keep[3]; vw = keep[4]; vh = keep[5]; state = keep[6]; current = keep[7]; aim = keep[8];
      }
    };
    var loop = function (now) { if (!alive || !canvas.isConnected) return; draw(now); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    return function () { alive = false; };
  }
  function playDemo(canvas, key, sayEl) {
    var box = canvas.parentNode.getBoundingClientRect(), W = Math.max(200, box.width), H = Math.min(230, Math.max(170, W * 0.68)), dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    var g = canvas.getContext('2d'), alive = true, run;
    var restart = function () {
      var t = E.tutorialStart(key);
      run = { level: t.level, state: t.state, steps: t.steps, end: t.end, moon: t.moon, at: -1, phaseEnd: 0, tapping: false, flights: [], bounces: {}, nudges: {}, flips: {}, bees: [], windAt: 0, ripples: [] };
      run.csize = Math.min(W / (run.level.w + 0.6), H / (run.level.h + 0.6));
    };
    restart();
    var nextStep = function (now) {
      run.at++;
      if (run.at >= run.steps.length) { if (run.end && sayEl) sayEl.textContent = run.end; run.finished = now + (run.end ? 1900 : 1100); return; }
      var st = run.steps[run.at];
      if (sayEl) sayEl.textContent = st.say || '\u00a0';
      run.tapping = st.tap !== undefined; run.pending = true;
      run.phaseEnd = now + (run.tapping ? 950 : st.quick ? 120 : 700);
    };
    var act = function (now) {
      var st = run.steps[run.at], l = run.level, sv = run.state;
      run.tapping = false; run.pending = false; run.phaseEnd = now + 1350;
      if (st.spin !== undefined) {
        var a = l.arrows[st.spin];
        E.tutorialSpin(l, st.spin); a.rot = { start: now, turn: Math.PI / 2 }; run.windAt = now;
        run.phaseEnd = now + 1400; return;
      }
      var res = E.tap(l, sv, st.tap);
      if (res.notReady) { run.nudges[st.tap] = now + 500; run.acted = true; return; }
      if (res.ok) {
        var tinfo = {};
        res.results.forEach(function (r) {
          var m = l.arrows[r.id], pts = trackOf(m, r.check), len = lengthOf(m), body = m.kind === 'compass' ? 0 : m.cells.length - 1, travel = body + r.check.dist + screenCells() + len;
          run.flights.push({ pts: pts, len: len, travel: travel, start: now, duration: Math.min(1400, 480 + travel * 42), color: moonInk(m) });
          tinfo[r.id] = { start: now, duration: Math.min(1400, 480 + travel * 42), travel: travel, n: m.cells.length };
        });
        // Trigger-happy arrows set off on the way.
        (res.triggered || []).forEach(function (tr) {
          var p = tinfo[tr.by]; if (!p) return;
          var m = l.arrows[tr.id], at = p.start + easeBack(Math.max(0, tr.step - p.n + 1) / p.travel) * p.duration;
          if (tr.ok) {
            var pts = trackOf(m, tr.check), len = lengthOf(m), travel = m.cells.length - 1 + tr.check.dist + screenCells() + len, du = Math.min(1400, 480 + travel * 42);
            run.flights.push({ pts: pts, len: len, travel: travel, start: at, duration: du, color: arrowColor(m) });
            tinfo[tr.id] = { start: at, duration: du, travel: travel, n: m.cells.length };
          } else setTimeout(function () { run.bounces[tr.id] = { start: performance.now(), reach: Math.max(0.14, tr.check.dist - 0.62), pts: trackOf(m, tr.check) }; }, Math.max(0, at - now));
        });
        l.arrows.forEach(function (x) { if (x.uno !== undefined) run.flips[x.id] = now; });
        // The launch and the gust happen together.
        if (st.spinWith !== undefined) { E.tutorialSpin(l, st.spinWith); l.arrows[st.spinWith].rot = { start: now, turn: Math.PI / 2 }; run.windAt = now; run.phaseEnd = now + 1500; }
        var taken = l.flowers && l.flowers[sv.launches - 1];
        if (taken) run.bees.push({ at: taken, start: now });
      } else res.results.forEach(function (r) {
        var m = l.arrows[r.id];
        run.bounces[r.id] = { start: now, reach: r.check.clear ? 0.18 : Math.max(0.14, r.check.dist - 0.62), pts: m.kind === 'compass' ? null : trackOf(m, r.check) };
      });
      run.acted = true;
    };
    var draw = function (now) {
      var keep = [ctx, ox, oy, cs, vw, vh, state, current, windAt];
      ctx = g; cs = run.csize; vw = W; vh = H; ox = (W - run.level.w * cs) / 2; oy = (H - run.level.h * cs) / 2;
      state = run.state; current = { level: run.level, goal: run.moon ? 'moon' : undefined }; windAt = run.windAt;
      try {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
        if (!run.finished && run.at < 0) nextStep(now);
        if (run.finished && now > run.finished) { restart(); nextStep(now); state = run.state; current = { level: run.level, goal: run.moon ? 'moon' : undefined }; }
        var l = run.level, sv = run.state, w = Math.max(3, cs * 0.17);
        if (!run.finished && now > run.phaseEnd) { if (run.pending) act(now); else nextStep(now); }
        if (run.moon) {
          // A night board: dark water, and only what the moonlight reaches is drawn.
          ctx.globalAlpha = 1; ctx.fillStyle = '#111737'; ctx.beginPath(); ctx.roundRect(ox - cs * 0.2, oy - cs * 0.2, l.w * cs + cs * 0.4, l.h * cs + cs * 0.4, cs * 0.3); ctx.fill();
        }
        ctx.globalAlpha = 0.16; ctx.fillStyle = run.moon ? '#e7ecff' : colors.ink;
        for (var y = 0; y < l.h; y++) for (var x = 0; x < l.w; x++) { var dp = px([x, y]); ctx.beginPath(); ctx.arc(dp.x, dp.y, Math.max(1.4, cs * 0.04), 0, 7); ctx.fill(); }
        (l.flowers || []).forEach(function (f, i) { if (i >= sv.launches) drawFlower(px(f), cs * 0.47, f[0] * 7 + f[1] * 3, now, true); });
        (l.mirrors || []).forEach(function (m) {
          var c = px([m.x, m.y]), r = cs * 0.36, sg = m.t === '/' ? -1 : 1;
          setStroke(colors.mirror, Math.max(3, cs * 0.13), 1); ctx.beginPath(); ctx.moveTo(c.x - r, c.y - r * sg); ctx.lineTo(c.x + r, c.y + r * sg); ctx.stroke();
          setStroke(colors.mirror, Math.max(1, cs * 0.035), 0.55); ctx.beginPath(); ctx.arc(c.x, c.y, cs * 0.46, 0, 7); ctx.stroke();
        });
        if (Object.keys(sv.burning).length) drawFires(now);
        // Golden thread from star to moon.
        l.arrows.forEach(function (a) {
          if (a.key === undefined || sv.removed[a.id] || sv.removed[a.key]) return;
          var moon = px(a.cells[0]), star = px(l.arrows[a.key].cells[0]);
          setStroke(SKY_GOLD, Math.max(1.5, cs * 0.045), 0.75); ctx.setLineDash([cs * 0.03, cs * 0.2]); ctx.lineDashOffset = -now / 45;
          ctx.beginPath(); ctx.moveTo(star.x, star.y); ctx.lineTo(moon.x, moon.y); ctx.stroke(); ctx.setLineDash([]); ctx.lineDashOffset = 0;
        });
        l.arrows.forEach(function (a) {
          if (a.kind !== 'twin' || a.twin < a.id || sv.removed[a.id]) return;
          var m1 = pointAlong(a.cells, lengthOf(a) / 2), m2 = pointAlong(l.arrows[a.twin].cells, lengthOf(a) / 2);
          setStroke(arrowColor(a), Math.max(1.5, cs * 0.05), 0.55); ctx.setLineDash([cs * 0.08, cs * 0.14]); ctx.beginPath(); ctx.moveTo(m1.x, m1.y); ctx.lineTo(m2.x, m2.y); ctx.stroke(); ctx.setLineDash([]);
        });
        l.arrows.forEach(function (a) { if (a.trigger && !sv.removed[a.id]) drawSight(a, arrowColor(a)); });
        l.arrows.forEach(function (a) {
          if (sv.removed[a.id] || moonHides(a)) return;
          if (run.moon) { if (!a.litAt) a.litAt = run.state.launches ? now : 1; }
          var gold = !!(sv.freed && sv.freed[a.id]), color = gold ? GOLDEN.body : moonInk(a), isReady = gold || E.isReady(sv, a), frozen = sv.frozen[a.id] !== undefined, ghostForm = E.isGhost(sv, a), carded = E.isRedCarded(sv, a), b = run.bounces[a.id], shift = 0;
          if (b) { var bt = (now - b.start) / 440; if (bt >= 1) delete run.bounces[a.id]; else shift = Math.sin(bt * Math.PI) * b.reach; }
          if (carded) color = mixColor(color, '#c8202f', 0.55);
          var alpha = ghostForm ? 0.3 : isReady || frozen ? 1 : 0.62, nudge = run.nudges[a.id] && now < run.nudges[a.id] ? Math.sin((run.nudges[a.id] - now) / 40) * cs * 0.05 : 0;
          if (run.moon) alpha = Math.min(1, (now - a.litAt) / 600);
          ctx.save(); ctx.translate(nudge, 0);
          if (gold) {
            // The golden arrow glows and pulses, as on the board.
            var gp = 0.5 + 0.5 * Math.sin(now / 180), gc = px(a.cells[a.cells.length >> 1]);
            ctx.globalAlpha = 0.25 + gp * 0.25; ctx.fillStyle = GOLDEN.glow; ctx.beginPath(); ctx.arc(gc.x, gc.y, cs * (0.85 + gp * 0.2), 0, 7); ctx.fill(); ctx.globalAlpha = 1;
          }
          if (a.rot) { var rt = (now - a.rot.start) / 800; if (rt >= 1) delete a.rot; else { var piv = px(a.cells[0]); ctx.translate(piv.x, piv.y); ctx.rotate(-a.rot.turn * (1 - ease(Math.max(0, rt)))); ctx.translate(-piv.x, -piv.y); } }
          if (a.kind === 'compass') {
            var c = px(a.cells[0]), r = cs * 0.37, target = (a.dir + sv.launches) * 90;
            a.vis = a.vis === undefined ? target : a.vis + (target - a.vis) * 0.11;
            var rad = a.vis * Math.PI / 180, ux = Math.sin(rad), uy = -Math.cos(rad), off = shift * cs, hx = c.x + ux * (r * 0.62 + off), hy = c.y + uy * (r * 0.62 + off);
            compassRim(c, r, 1);
            setStroke(color, Math.max(1.5, cs * 0.05), 0.6); ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, 7); ctx.stroke();
            setStroke(color, w, 1); ctx.beginPath(); ctx.moveTo(c.x - ux * r * 0.5 + ux * off, c.y - uy * r * 0.5 + uy * off); ctx.lineTo(hx, hy); ctx.stroke();
            chevron({ x: hx, y: hy }, [ux, uy], cs * 0.2); ctx.restore(); return;
          }
          var len = lengthOf(a), fromTail = E.tipAtTail(sv, a), rest = fromTail ? a.cells.slice().reverse() : a.cells, tip = rest[rest.length - 1], td = E.dirOf(a, sv);
          var pts = b && b.pts ? b.pts : rest.concat([[tip[0] + E.DX[td] * 2, tip[1] + E.DY[td] * 2]]);
          setStroke(color, w, alpha);
          if (!isReady && !frozen) ctx.setLineDash([cs * 0.18, cs * 0.3]);
          arrowRim(pts, shift, shift + len, 0, alpha, w);
          var res = strokeWindow(pts, shift, shift + len);
          ctx.setLineDash([]); setStroke(color, w, alpha);
          if (a.uno !== undefined && !shift) {
            var ft = run.flips[a.id] ? Math.min(1, (now - run.flips[a.id]) / 240) : 1, ff = ease(ft), far = px(rest[0]), near = px(rest[1]), gone = Math.hypot(far.x - near.x, far.y - near.y) || 1;
            setStroke(color, Math.max(1.5, cs * 0.05), alpha * 0.55); chevron(far, [(far.x - near.x) / gone, (far.y - near.y) / gone], cs * 0.2);
            setStroke(color, w, alpha); chevron(res.end, res.tan, cs * 0.24 * (0.4 + 0.6 * ff + 0.35 * Math.sin(ft * Math.PI)));
          } else chevron(res.end, res.tan, cs * 0.24);
          var centre = pointAlong(pts, shift + Math.max(0, len - 0.24) / 2), tail = px(a.cells[0]);
          drawTraits(a, pts, shift, len, color, ghostForm, 1, now);
          if (a.isKey) { drawStar(tail, cs * 0.34, now); pairTag(tail, cs * 0.34, 1); }
          if (a.key !== undefined && !sv.removed[a.key]) { drawMoon(tail, cs * 0.34, now); pairTag(tail, cs * 0.34, 1); }
          if (frozen) drawIce(centre, cs * 0.3);
          ctx.restore();
        });
        run.flights = run.flights.filter(function (fl) {
          var tn = (now - fl.start) / fl.duration;
          if (tn >= 1) return false;
          var tr = fl.travel * (0.28 * tn + 0.72 * tn * tn);
          arrowRim(fl.pts, tr, tr + fl.len, 0, 1, w);
          setStroke(fl.color, w, 1);
          var rs = strokeWindow(fl.pts, tr, tr + fl.len);
          chevron(rs.end, rs.tan, cs * 0.24);
          return true;
        });
        run.bees = run.bees.filter(function (b2) {
          var t2 = (now - b2.start) / 1000;
          if (t2 >= 1) return false;
          var from = px(b2.at), bx = from.x + (W + 40 - from.x) * t2 * t2, by = from.y - cs * 0.3 - t2 * cs;
          drawFlower({ x: bx, y: by + cs * 0.35 }, cs * 0.3, b2.at[0] * 7 + b2.at[1] * 3, now, false);
          drawBeeAt(bx, by, cs / 40, now, true, false);
          return true;
        });
        // The bee waits on the flower it will carry away next.
        var nextFlower = l.flowers && l.flowers[sv.launches];
        if (nextFlower) { var nf = px(nextFlower); drawBeeAt(nf.x + Math.sin(now / 420) * cs * 0.05, nf.y - cs * 0.3 + Math.sin(now / 300) * cs * 0.04, cs / 40, now, true, false); }
        if (run.windAt) { windAt = run.windAt; drawWind(now); run.windAt = windAt; }
        // A soft ring shows which arrow is about to be tapped.
        if (run.tapping) {
          var aim = run.steps[run.at] && l.arrows[run.steps[run.at].tap];
          if (aim) {
            var left = Math.max(0, (run.phaseEnd - now) / 950), pc = pointAlong(aim.cells, lengthOf(aim) / 2);
            ctx.globalAlpha = 0.9 * (1 - left * 0.5); ctx.strokeStyle = colors.hint; ctx.lineWidth = Math.max(2.5, cs * 0.08);
            ctx.beginPath(); ctx.arc(pc.x, pc.y, cs * (0.42 + left * 0.5), 0, 7); ctx.stroke();
            ctx.globalAlpha = 0.28 * (1 - left); ctx.fillStyle = colors.hint; ctx.beginPath(); ctx.arc(pc.x, pc.y, cs * 0.42, 0, 7); ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      } finally {
        ctx = keep[0]; ox = keep[1]; oy = keep[2]; cs = keep[3]; vw = keep[4]; vh = keep[5]; state = keep[6]; current = keep[7]; windAt = keep[8];
      }
    };
    var loop = function (now) { if (!alive || !canvas.isConnected) return; draw(now); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    return function () { alive = false; };
  }
  // A one-time pointer to the level's explanation: tapping it plays the video again. Shown the first time a
  // level with a video is played, once no card is open, and never again after it is dismissed.
  var capTipTimer = null;
  function captionTipSoon() {
    clearTimeout(capTipTimer);
    // The poem's second line teaches that the message also leads back to earlier lines.
    var tu = progress.tutorials || {}, poemBack = current && current.mode === 'poem' && current.line === 1 && !tu.poemBackTip;
    if (!poemBack && tu.captionTip) return;
    capTipTimer = setTimeout(function tryTip() {
      var cap = $('caption');
      if (!cap.classList.contains('watchable') || ended || !current) return;
      if (scrH() < 740) return;   // it would cover the board
      if ($('sheetHost').firstChild || !$('intro').hidden || !$('loading').hidden) { capTipTimer = setTimeout(tryTip, 700); return; }
      showCaptionTip(poemBack ? { text: 'Tap this message to go back to an earlier line, or to watch how it works again.', key: 'poemBackTip' } : null);
    }, 1400);
  }
  function showCaptionTip(opt) {
    var tip = $('capTip');
    if (!tip) {
      tip = document.createElement('div'); tip.id = 'capTip'; tip.setAttribute('role', 'status');
      document.body.appendChild(tip);
    }
    tip.setAttribute('data-key', opt && opt.key || 'captionTip');
    tip.innerHTML = '<p><b>Tip</b> ' + (opt && opt.text || 'Tap this message any time to watch the video again.') + '</p><button type="button">Got it</button>';
    tip.querySelector('button').onclick = function (ev) { ev.stopPropagation(); dismissCaptionTip(); };
    window.UnwindI18n && window.UnwindI18n.flush && window.UnwindI18n.flush();
    var r = $('caption').getBoundingClientRect();
    tip.style.bottom = (scrH() - r.top + 12) + 'px';
    tip.hidden = false; $('caption').classList.add('tipglow');
    clearTimeout(capTipTimer); capTipTimer = setTimeout(function () { if (!tip.hidden) dismissCaptionTip(); }, 9000);
  }
  function hideCaptionTip() { clearTimeout(capTipTimer); if ($('capTip')) $('capTip').hidden = true; $('caption').classList.remove('tipglow'); }
  function dismissCaptionTip() {
    var key = $('capTip') && $('capTip').getAttribute('data-key') || 'captionTip';
    progress.tutorials = progress.tutorials || {}; progress.tutorials[key] = 1; save('unwind.progress2', progress);
    hideCaptionTip();
  }
  // Tapping a level's explanation plays its demo again.
  $('caption').addEventListener('click', function () {
    if ($('capTip') && !$('capTip').hidden) dismissCaptionTip();
    var go = $('caption').getAttribute('data-goto');
    if (go !== null && current && current.coop) { coopSwitch(+go); return; }
    // In the poem the message opens a small menu: the video, and the lines already written.
    if (current && current.mode === 'poem' && !ended) { poemCaptionSheet(); return; }
    if (!$('caption').classList.contains('watchable') || ended || !current) return;
    showTutorial(current.set === 'hard' && current.index === 0 ? ['combo'] : levelDemos(), 0, false, 'play');
  });
  function guideSheet() {
    var ink = colors.ink, twin = colors.twins[0], comp = colors.compass, mir = colors.mirror, gold = '#ffd23f', disc = '#1d2350', card = colors.card;
    var head = function (x, y, c) { return '<path d="M' + (x - 7) + ' ' + (y - 7) + ' L' + x + ' ' + y + ' L' + (x - 7) + ' ' + (y + 7) + '" stroke="' + c + '" stroke-width="4.5"/>'; };
    var badge = function (x, y, fill, text, label, edge) { return '<circle cx="' + x + '" cy="' + y + '" r="10" fill="' + fill + '"' + (edge ? ' stroke="' + edge + '" stroke-width="2"' : '') + '/><text x="' + x + '" y="' + (y + 4.500) + '" text-anchor="middle" font-size="13" font-weight="600" fill="' + text + '" stroke="none">' + label + '</text>'; };
    var nightDisc = function (x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="11" fill="' + disc + '" stroke="' + gold + '" stroke-width="2"/>'; };
    var line = function (d, c, dash) { return '<path d="' + d + '" stroke="' + c + '" stroke-width="4.500"' + (dash ? ' stroke-dasharray="6 7"' : '') + '/>'; };
    var moon = '<path d="M16 16.500a7 7 0 1 0 5.500 11A6 6 0 0 1 16 16.500Z" fill="' + gold + '"/>';
    var star = '<path d="M14 15.500l2.100 4.500 4.900.600-3.600 3.400.9 4.900-4.300-2.400-4.300 2.400.9-4.900L7 20.600l4.900-.600Z" fill="' + gold + '"/>';
    var items = [
      { key: 'gold', title: 'Golden arrow', text: 'Only appears if arrows truly block each other. It sparkles, hums and can fly through anything, so the board can always be cleared.',
        art: line('M4 23H50', '#e0a100') + head(56, 23, '#e0a100') + '<path d="M18 12l2 5 5 2-5 2-2 5-2-5-5-2 5-2ZM40 26l2 4 4 2-4 2-2 4-2-4-4-2 4-2Z" fill="#ffd23f"/>' },
      { key: 'plain', title: 'Arrow', text: 'Tap it to send it off the board. If something is in its way, it bounces back and costs a life.',
        art: line('M6 36H26V12H50', ink) + head(55, 12, ink) },
      { key: 'twin', title: 'Twins', text: 'Same colour and letter. They leave together, so both of their paths must be clear.',
        art: line('M4 12H46', twin) + head(52, 12, twin) + badge(24, 12, twin, card, 'A') + line('M4 36H46', twin) + head(52, 36, twin) + badge(24, 36, twin, card, 'A') },
      { key: 'compass', title: 'Compass', text: 'Turns a quarter clockwise each time an arrow leaves. The wrong order can leave you stuck, so use Rewind.',
        art: '<circle cx="31" cy="23" r="19" stroke="' + comp + '" stroke-width="2.500"/>' + line('M21 23H38', comp) + head(44, 23, comp) },
      { key: 'moon', title: 'Moon arrow', text: 'Asleep and dashed. It cannot move until the star arrow with the same number leaves. Tapping it early costs nothing.',
        art: line('M16 23H50', ink, true) + head(56, 23, ink) + nightDisc(14, 23) + moon },
      { key: 'star', title: 'Star arrow', text: 'When it leaves, it wakes the moon arrow with the same number, at the other end of its golden thread.',
        art: line('M16 23H50', ink) + head(56, 23, ink) + nightDisc(14, 23) + star },
      { key: 'mirror', title: 'Mirror', text: 'Not an arrow. It turns any arrow passing through by 90 degrees, so follow the new path.',
        art: '<circle cx="31" cy="23" r="19" stroke="' + mir + '" stroke-width="1.500" opacity=".6"/>' + line('M18 36L44 10', mir) },
      { key: 'patient', title: 'Patient arrow', text: 'Its number shows how many more launches it needs before it can leave. Tapping it early costs nothing.',
        art: line('M4 23H50', ink, true) + head(56, 23, ink) + badge(28, 23, card, ink, '3', ink) },
      { key: 'ghost', title: 'Ghost arrow', text: 'Swaps form after every launch. See-through as a ghost: it cannot be played, and other arrows pass through it. Solid: it plays and blocks like any arrow.',
        art: line('M4 23H50', ink, false) + head(56, 23, ink) + '<path d="M18 33V20a10 10 0 0 1 20 0v13l-3.300-3-3.300 3-3.400-3-3.400 3-3.300-3Z" fill="#fff" stroke="#55607a" stroke-width="1.500"/><circle cx="24" cy="20" r="1.700" fill="#2a3048"/><circle cx="32" cy="20" r="1.700" fill="#2a3048"/>' },
      { key: 'uno', title: 'Reverse arrow', text: 'Orange. Its tip swaps to the other end after every launch, and the faint mark shows where it goes next. Play it when the end it points from has a clear way out.',
        art: line('M4 23H50', '#c85a00') + head(56, 23, '#c85a00') + '<path d="M6 16l-5 7 5 7" fill="none" stroke="#c85a00" stroke-width="1.800" opacity=".6"/><circle cx="28" cy="23" r="10" fill="' + card + '" stroke="#c85a00" stroke-width="1.800"/><path d="M22 20h12m-3-3 3 3-3 3M34 26H22m3-3-3 3 3 3" stroke="#c85a00" stroke-width="1.600" fill="none"/>' },
      { key: 'phase', title: 'Phase arrow', text: 'Purple. Can slip through one occupied tile on its way out, whether an arrow, a flower or fire, but not two in a row.',
        art: line('M4 23H50', '#7a3fd0') + head(56, 23, '#7a3fd0') + '<circle cx="28" cy="23" r="10" fill="' + card + '" stroke="#7a3fd0" stroke-width="1.800"/><circle cx="24.500" cy="23" r="4.500" stroke="#7a3fd0" stroke-width="1.500"/><circle cx="31.500" cy="23" r="4.500" stroke="#7a3fd0" stroke-width="1.500"/>' },
      { key: 'trigger', title: 'Trigger-happy arrow', text: 'A lightning bolt, with dots for its line of sight. The moment a moving arrow crosses those dots, it fires too, clear or not: blocked, it costs a life (never more than one a turn). It only sees up to the first thing in front of it. You can also tap it yourself.',
        art: line('M4 23H34', '#b08d00') + head(40, 23, '#b08d00') + '<circle cx="19" cy="23" r="8.5" fill="' + card + '" stroke="#b08d00" stroke-width="2.2"/><path d="M20.5 16.5L15.8 24H19L18 29.5L23.3 22H20.1Z" fill="#b08d00" stroke="none"/><g fill="#b08d00" opacity=".55"><circle cx="47" cy="23" r="1.8"/><circle cx="53" cy="23" r="1.8"/><circle cx="59" cy="23" r="1.8"/></g>' },
      { key: 'red', title: 'Red card arrow', text: 'Play it before its count reaches zero. If not, it is sent off: it cannot move until only sent-off arrows remain, and it can block the rest. Rewind if that traps you.',
        art: line('M4 23H50', ink) + head(56, 23, ink) + badge(28, 23, card, ink, '3', ink) + '<rect x="31" y="23" width="14" height="20" rx="2" fill="#d4161f" stroke="#fff"/>' },
      { key: 'ice', title: 'Frozen arrow', text: 'Winter. It cannot move, and it blocks others. It thaws by itself after 3 to 5 launches, or hit it with another arrow to free it sooner, at no cost.',
        art: line('M4 23H50', '#3f9fd8') + head(56, 23, '#3f9fd8') + '<circle cx="28" cy="23" r="11" fill="#e4f5ff" stroke="#2f8fd0" stroke-width="2"/><path d="M28 15v16M21 19l14 8M35 19l-14 8" stroke="#2f8fd0" stroke-width="1.800"/>' },
      { key: 'fire', title: 'Burning tile', text: 'Summer. Blocks arrows for 2 to 4 launches. Hitting it costs a life.',
        art: '<rect x="14" y="4" width="36" height="38" rx="6" fill="#ff5a12" opacity=".3"/><path d="M20 38C16 26 32 22 31 8 44 20 46 30 42 38Z" fill="#ff5a12"/><path d="M26 38C24 30 32 28 33 20 39 28 40 33 37 38Z" fill="#ffc61a"/>' },
      { key: 'flower', title: 'Flower and bee', text: 'Spring. Flowers block arrows, and hitting one costs a life. After each launch, the bee carries its flower away.',
        art: '<g fill="#f06ca8"><circle cx="20" cy="15" r="7"/><circle cx="30" cy="23" r="7"/><circle cx="26" cy="34" r="7"/><circle cx="14" cy="34" r="7"/><circle cx="10" cy="23" r="7"/></g><circle cx="20" cy="26" r="6" fill="#ffd23f"/><ellipse cx="46" cy="12" rx="10" ry="7" fill="#ffc61a" stroke="#2a2008"/><path d="M42 5v14M48 5v14" stroke="#2a2008" stroke-width="3"/><ellipse cx="44" cy="3" rx="5" ry="3" fill="#fff" stroke="#667"/>' },
      { key: 'wind', title: 'Wind', text: 'Autumn. Can spin an arrow fully around its tail if there is room. Short arrows spin most often, and more can turn as the board clears.',
        art: '<path d="M4 16h34a7 7 0 1 0-7-7M4 26h44a7 7 0 1 1-7 7M4 36h20" stroke="' + ink + '" stroke-width="4"/>' }
    ];
    var watchKey = { plain: 'goal', moon: 'sleeper', star: 'sleeper', twin: 'twin', compass: 'compass', mirror: 'mirror', patient: 'patient', ghost: 'ghost', phase: 'phase', red: 'red', uno: 'uno', ice: 'ice', fire: 'fire', flower: 'flower', wind: 'wind' };
    var here = {}, arrows = current.level.arrows;
    arrows.forEach(function (a) {
      if (a.kind === 'twin') here.twin = 1; else if (a.kind === 'compass') here.compass = 1; else here.plain = 1;
      if (a.ghostPhase !== undefined) here.ghost = 1; if (a.phase) here.phase = 1; if (a.uno !== undefined) here.uno = 1; if (a.red) here.red = 1; if (a.key !== undefined) here.moon = 1; if (a.isKey) here.star = 1; if (a.wait) here.patient = 1;
    });
    if (goldAlive()) here.gold = 1;
    if ((current.level.mirrors || []).length) here.mirror = 1;
    E.effectsOf(current.level).forEach(function (k) { here[{ winter: 'ice', summer: 'fire', spring: 'flower', autumn: 'wind' }[k]] = 1; });
    var row = function (it) {
      return '<div class="guide-item"><svg viewBox="0 0 62 46" aria-hidden="true">' + it.art + '</svg><div><h3>' + it.title + (here[it.key] ? '<span class="onboard">On this board</span>' : '') + '</h3><p>' + it.text + '</p>' + (watchKey[it.key] ? '<button class="watch" data-watch="' + watchKey[it.key] + '">▶ Watch how it works</button>' : '') + '</div></div>';
    };
    var SEASONAL = { ice: 1, fire: 1, flower: 1, wind: 1 }, SPECIAL = { gold: 1 }, seasonHere = items.some(function (it) { return SEASONAL[it.key] && here[it.key]; });
    var html = '<div class="row"><h2>Arrow guide</h2><button class="close" id="x" aria-label="Close">×</button></div>' +
      '<details class="mpx"' + (here.gold ? ' open' : '') + '><summary>Special arrows</summary>' + items.filter(function (it) { return SPECIAL[it.key]; }).map(row).join('') + '</details>' +
      '<details class="mpx" open><summary>Generic arrows</summary>' + items.filter(function (it) { return !SEASONAL[it.key] && !SPECIAL[it.key]; }).map(row).join('') + '</details>' +
      '<details class="mpx"' + (seasonHere ? ' open' : '') + '><summary>Seasonal arrows and effects</summary>' + items.filter(function (it) { return SEASONAL[it.key]; }).map(row).join('') + '</details>';
    var sn = '#c8202f', tw = colors.twins[colors.twins.length - 1];
    var mp = [
      { key: 'twinshared', title: 'Twin-Linked arrows', text: 'Same colour and letter, and a +number: how many other boards have its twins. They leave together with their twins on the other boards, so every path must be clear. Hold one to see its twins on the other boards.',
        art: '<rect x="1" y="3" width="27" height="40" rx="5" stroke="' + ink + '" stroke-opacity=".3" stroke-width="1.5"/><rect x="34" y="3" width="27" height="40" rx="5" stroke="' + ink + '" stroke-opacity=".3" stroke-width="1.5"/>' + line('M14 38V14', tw) + '<path d="M8 20L14 13L20 20" stroke="' + tw + '" stroke-width="4"/>' + line('M47 38V14', tw) + '<path d="M41 20L47 13L53 20" stroke="' + tw + '" stroke-width="4"/>' + '<circle cx="14" cy="27" r="7" fill="' + tw + '"/><text x="14" y="30.3" text-anchor="middle" font-size="9" font-weight="700" fill="' + card + '" stroke="none">X</text><circle cx="19.5" cy="21.5" r="3.6" fill="' + tw + '"/><path d="M18.1 21.5H20.9M19.5 20.1V22.9" stroke="' + card + '" stroke-width="1.2"/>' + '<circle cx="47" cy="27" r="7" fill="' + tw + '"/><text x="47" y="30.3" text-anchor="middle" font-size="9" font-weight="700" fill="' + card + '" stroke="none">X</text><circle cx="52.5" cy="21.5" r="3.6" fill="' + tw + '"/><path d="M51.1 21.5H53.9M52.5 20.1V22.9" stroke="' + card + '" stroke-width="1.2"/>' },
      { key: 'portal', title: 'Portal arrow', text: 'Goes into a portal instead of leaving and comes out on the next board, then the next, for as long as boards lie in its way. It must cross them all. If its way is blocked anywhere, it comes back and costs a life.',
        art: '<rect x="1" y="3" width="27" height="40" rx="5" stroke="' + ink + '" stroke-opacity=".3" stroke-width="1.5"/><rect x="34" y="3" width="27" height="40" rx="5" stroke="' + ink + '" stroke-opacity=".3" stroke-width="1.5"/>' + line('M6 23H56', '#0f8a8a', true) + line('M6 23H22', '#0f8a8a') + head(28, 23, '#0f8a8a') + '<circle cx="14" cy="23" r="6.5" fill="' + card + '" stroke="#0f8a8a" stroke-width="2.2"/><path d="M14 19.2a3.8 3.8 0 1 1 -3.6 5" stroke="#0f8a8a" stroke-width="2"/>' },
      { key: 'courier', title: 'Codelock arrow', text: 'A code arrow carries a chip card with a board number. On that board, the arrow with the padlock of this board stays locked until the code arrow has gone. One tap sends it, and the lock opens at once.',
        art: '<rect x="1" y="3" width="27" height="40" rx="5" stroke="' + ink + '" stroke-opacity=".3" stroke-width="1.5"/><rect x="34" y="3" width="27" height="40" rx="5" stroke="' + ink + '" stroke-opacity=".3" stroke-width="1.5"/>' + line('M14 38V12', ink) + '<path d="M8 18L14 11L20 18" stroke="' + ink + '" stroke-width="4.5"/><rect x="7" y="22" width="14" height="10" rx="2" fill="#17222e" stroke="' + ink + '" stroke-width="1.6"/><rect x="9" y="24.5" width="4" height="5" rx=".8" fill="#e7b84a"/>' + line('M40 23H54', ink) + head(58, 23, ink) + '<path d="M44 21v-3a3 3 0 0 1 6 0v3" stroke="#17222e" stroke-width="2"/><rect x="42" y="20.5" width="10" height="8" rx="1.8" fill="#17222e" stroke="#3ee6c1" stroke-width="1.2"/>' },
      { key: 'envelope', title: 'Envelope arrow', text: 'When it leaves, it posts an envelope to the board on its stamp. Tap the envelope, or bump an arrow into it at no cost, and the arrow hidden inside comes out.',
        art: '<rect x="1" y="3" width="27" height="40" rx="5" stroke="' + ink + '" stroke-opacity=".3" stroke-width="1.5"/><rect x="34" y="3" width="27" height="40" rx="5" stroke="' + ink + '" stroke-opacity=".3" stroke-width="1.5"/>' + line('M14 38V12', ink) + '<path d="M8 18L14 11L20 18" stroke="' + ink + '" stroke-width="4.5"/><rect x="7" y="22" width="14" height="10" rx="1.5" fill="#fbf6ea" stroke="#8a6a3a" stroke-width="1.5"/><path d="M7.4 22.5L14 27L20.6 22.5" stroke="#8a6a3a" stroke-width="1.3"/><rect x="40" y="16" width="16" height="12" rx="1.6" fill="#fbf6ea" stroke="#8a6a3a" stroke-width="1.6"/><path d="M40.5 16.6L48 22L55.5 16.6" stroke="#8a6a3a" stroke-width="1.4"/><path d="M48 26c-3-2-2.2-4-.8-4 .5 0 .8.5.8.5s.3-.5.8-.5c1.4 0 2.2 2-.8 4z" fill="#c8283a" stroke="none"/>' },
      { key: 'hostage', title: 'Escapee arrow', text: 'It will try to run away while you are not looking! Its number counts down every time you launch an arrow by hand on another board (sniper hits and trigger-happy reactions are not moves). Launch it before it reaches 0 to catch it. At 0 it is gone: you lose a life, or the perfect run on boards without lives, and in a challenge the game.',
        art: line('M4 23H50', '#8a4b1c') + head(56, 23, '#8a4b1c') + '<circle cx="26" cy="23" r="10" fill="#8a4b1c" stroke="' + card + '" stroke-width="2"/><text x="26" y="27.500" text-anchor="middle" font-size="12" font-weight="800" fill="#fff" font-family="Figtree,system-ui,sans-serif">5</text>' },
      { key: 'sniper', title: 'Sniper arrow', text: 'Flies on to the next board and destroys the first arrow it hits there. It cannot destroy arrows on the board it starts from. The hit does not count as a move. Hold it to see that board and where it would hit.',
        art: line('M4 23H50', sn) + head(56, 23, sn) + '<circle cx="26" cy="23" r="9" fill="' + card + '" stroke="' + sn + '" stroke-width="2.5"/><circle cx="26" cy="23" r="3.5" stroke="' + sn + '" stroke-width="2"/>' }
    ];
    var hereMp = {};
    if (current.coop && coop) { coop.boards.forEach(function (B) { B.level.arrows.forEach(function (a) { if (a.sniper && !B.state.removed[a.id]) hereMp.sniper = 1; if (a.coopGroup !== undefined) hereMp.twinshared = 1; if (a.portal && !B.state.removed[a.id]) hereMp.portal = 1; if (a.courier && !B.state.removed[a.id]) hereMp.courier = 1; if (a.mail && !B.state.removed[a.id]) hereMp.envelope = 1; }); }); }
    // Demo: linked-board arrows, challenge specials and the Fables are full-game only, so the Guide leaves them out.
    if (!DEMO) html += '<details class="mpx"' + (current.coop ? ' open' : '') + '><summary>Multiple board arrows</summary>' + mp.map(function (it) {
      return '<div class="guide-item"><svg viewBox="0 0 62 46" aria-hidden="true">' + it.art + '</svg><div><h3>' + it.title + (hereMp[it.key] ? '<span class="onboard">On this board</span>' : '') + '</h3><p>' + it.text + '</p><button class="watch" data-watch="' + it.key + '">▶ Watch how it works</button></div></div>';
    }).join('') + '</details>';
    var sk = special(), wood = '#9a6234';
    var sp = [
      { key: 'football', title: 'Matchday: the ball', text: 'An arrow that hits the ball kicks it and stays put. The ball rolls until something stops it, even across boards. Score on the right; the left goal is yours. Goalkeepers never move, and run-out red cards stay for good. Tacklers slide from board to board until they meet something: they take out a defender, or kick the ball on any board in their row.',
        art: '<rect x="44" y="9" width="14" height="28" stroke="#e0574a" stroke-width="2.5"/>' + line('M4 23H22', ink) + head(28, 23, ink) + '<circle cx="38" cy="23" r="7" fill="#fff" stroke="#26262e" stroke-width="1.5"/><path d="M38 19.5l3 2.2-1.1 3.5h-3.8l-1.1-3.5Z" fill="#26262e"/>' },
      { key: 'sling', title: 'Fowl Play: birds and the slingshot', text: 'Arrows push birds, which slide until something stops them, even onto other boards. A bird that slides onto the slingshot sits on it: tap the slingshot, then a direction, to throw it. It breaks the first wooden wall it meets.',
        art: '<path d="M14 40V26L6 14M14 26l8-12" stroke="#6a4220" stroke-width="4" stroke-linecap="round"/><path d="M6 14Q14 22 22 14" stroke="#3a2c34" stroke-width="2"/><rect x="44" y="6" width="5" height="34" rx="2" fill="' + wood + '"/><ellipse cx="32" cy="22" rx="7" ry="5.5" fill="#3d8bf2"/><circle cx="36" cy="18" r="4" fill="#3d8bf2"/><path d="M39.5 17.5l3 1-3 1Z" fill="#f5a524"/>' },
      { key: 'birdbreak', title: 'Birds that break arrows', text: 'A thrown bird also breaks the first arrow it hits, then drops on the tile before it. It is not a launch. A bird pushed by an arrow breaks nothing.',
        art: line('M30 23H50', ink) + head(56, 23, ink) + '<ellipse cx="16" cy="23" rx="7" ry="5.5" fill="#f2b035"/><circle cx="20" cy="19" r="4" fill="#f2b035"/><path d="M23.5 18.5l3 1-3 1Z" fill="#f5a524"/><path d="M28 14l4 5M28 32l4-5M26 23h5" stroke="#d4161f" stroke-width="2"/>' },
      { key: 'nest', title: 'Nests and eggs', text: 'A bird that slides into a nest rests there until an arrow pushes it on, and a bird that slides in takes the resting bird\'s place. Nests block arrows: an arrow that hits an empty nest breaks the eggs and loses the level.',
        art: '<ellipse cx="31" cy="30" rx="20" ry="9" fill="#7a5230"/><ellipse cx="31" cy="27" rx="14" ry="5" fill="#5c3b1f"/><ellipse cx="25" cy="23" rx="4.5" ry="6" fill="#e8f2ff"/><ellipse cx="31" cy="21" rx="4.5" ry="6" fill="#f4ecd8"/><ellipse cx="37" cy="23" rx="4.5" ry="6" fill="#cde7f7"/>' },
      { key: 'poem', title: 'The Poem: letters and slots', text: 'Fill every slot with its letter to write a line. Letters fall when nothing holds them up, and a compass arrow that hits a letter pushes it one tile sideways.',
        art: '<rect x="6" y="6" width="20" height="20" rx="4" fill="#fff6df" stroke="#b89566" stroke-width="1.5"/><text x="16" y="21" text-anchor="middle" font-size="14" font-weight="700" font-family="Georgia,serif" fill="#5a3a18" stroke="none">A</text><rect x="34" y="22" width="20" height="20" rx="4" stroke="' + ink + '" stroke-opacity=".5" stroke-dasharray="4 3" stroke-width="1.5"/><path d="M16 30v8m-4-4 4 4 4-4" stroke="' + ink + '" stroke-width="2"/>' }
    ];
    var hereSp = {}; if (sk) { hereSp[sk === 'football' ? 'football' : sk === 'poem' ? 'poem' : 'sling'] = 1; if (sk === 'sling' && current.level.birdsBreak) hereSp.birdbreak = 1; if (sk === 'sling' && coop && coop.boards.some(function (B) { return B.level.nests && B.level.nests.length; })) hereSp.nest = 1; }
    var spItem = function (it) {
      return '<div class="guide-item"><svg viewBox="0 0 62 46" aria-hidden="true">' + it.art + '</svg><div><h3>' + it.title + (hereSp[it.key] ? '<span class="onboard">On this board</span>' : '') + '</h3><p>' + it.text + '</p><button class="watch" data-watch="' + it.key + '">▶ Watch how it works</button></div></div>';
    };
    // Matchday and Fowl Play live under Challenges now; the Fables have a section of their own.
    if (!DEMO) html += '<details class="mpx"' + (sk && sk !== 'poem' ? ' open' : '') + '><summary>Challenge Specials</summary>' + sp.filter(function (it) { return it.key !== 'poem'; }).map(spItem).join('') + '</details>';
    if (DEMO) html += '<div class="lockbox demolock" role="note"><b>More in the full game</b><span>The full game adds many more arrows and specials: arrows linked across several boards, Matchday and Fowl Play challenges, and the Fables.</span></div>';
    if (!DEMO) html += '<details class="mpx"' + (sk === 'poem' ? ' open' : '') + '><summary>Fables Uniques</summary>' + sp.filter(function (it) { return it.key === 'poem'; }).map(spItem).join('') + '</details>';
    var s = sheet(html);
    s.classList.add('side');
    s.querySelector('#x').onclick = closeSheet;
    s.querySelectorAll('[data-watch]').forEach(function (b) { b.onclick = function () { showTutorial([b.getAttribute('data-watch')], 0, false); }; });
    s.onclick = function (ev) { if (ev.target === s) closeSheet(); };
    track('guide_open', {});
  }
  function restart() {
    if (current && current.mode === 'challenge') { openChallenge(current.index); return; }
    if (current && current.mode === 'poem') { openPoem(current.line, current.poem); return; }
    if (current && current.coop && coop && coop.online) { setCaption('Online games cannot be restarted. Clear the boards together!'); return; }
    if (current && current.coop && coop) { coopRestart(); return; }
    track('restart', { launches: state.launches });
    begin(current);
  }
  function languageRow() {
    var cur = window.UnwindI18n.lang();
    return '<div class="setting"><span>Language</span></div><div class="sizes langs" role="group" aria-label="Language"><button class="notr" data-lang="en" aria-pressed="' + (cur === 'en') + '">English</button><button class="notr" data-lang="pt" aria-pressed="' + (cur === 'pt') + '">Português</button></div>';
  }
  function wireLanguage(s) {
    s.querySelectorAll('[data-lang]').forEach(function (b) {
      b.onclick = function (ev) {
        ev.stopPropagation();
        window.UnwindI18n.setLang(b.getAttribute('data-lang'));
        s.querySelectorAll('[data-lang]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        layout();
        track('language', { lang: b.getAttribute('data-lang') });
      };
    });
  }
  function volumeBar(id, label, value) {
    var v = Math.round((value === undefined ? 1 : value) * 100);
    v = Math.round(v / 5) * 5;
    return '<label class="volbar"><span>' + label + '</span><input type="range" id="' + id + '" min="0" max="100" step="5" value="' + v + '" aria-label="' + label + '"><output class="notr" id="' + id + 'Pct">' + v + '%</output></label>';
  }
  var THEME_ORDER = ['first-light', 'still-water', 'high-sun', 'lantern-hour', 'night-swim', 'moonlit-coast', 'snowfall', 'meadow', 'sandbar', 'amber-leaves'];

  // ── Intro ────────────────────────────────────────────────────────────────
  // A night scene in the game's flat style: the camera starts on the moon, tilts down past the coast and a
  // fisherman in his boat, and comes to rest on the sea where the moon is reflected. Plays every time the game starts.
  function tapToBegin(go) {
    var el = document.createElement('div');
    el.id = 'tapBegin'; el.setAttribute('role', 'button'); el.tabIndex = 0;
    el.innerHTML = '<div class="tb-in"><p class="tb-title">Unwind</p><p class="tb-tap">Tap to begin</p><p class="tb-sound"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4.5" height="7" rx="2"/><rect x="16.5" y="13" width="4.5" height="7" rx="2"/></svg><span>Best with headphones and the sound on</span></p></div>';
    document.body.appendChild(el);
    window.UnwindI18n && window.UnwindI18n.flush && window.UnwindI18n.flush();
    var start = function () { el.removeEventListener('pointerdown', start); el.removeEventListener('keydown', start); audio(); go(); setTimeout(function () { el.remove(); }, 400); el.classList.add('out'); };
    el.addEventListener('pointerdown', start); el.addEventListener('keydown', start);
    el.focus();
  }
  function playIntro(done) {
    var box = $('intro'), cv = box.querySelector('canvas'), g = cv.getContext('2d'), alive = true, t0 = 0;
    // Camera keyframes (ms, and how far down it looks in screen heights). Three pauses: the moon, one view with both
    // the coast and the boat, and the moon's reflection at the end, joined by two slow tilts.
    var KEYS = [[0, 0], [3900, 0], [9600, 1.05, 'io'], [14400, 1.05], [20100, 2, 'io'], [25300, 2]], FADE = 900, TOTAL = 25300;
    var T = function (str) { return window.UnwindI18n ? window.UnwindI18n.t(str) : str; };
    var LINE1 = T('A cozy and relaxing puzzle game with arrows'), LINE2 = T('Created by Moonlit Glade Games');
    var HOPE1 = T('We hope you can enjoy...'), HOPE2 = T('...and relax with our game'), PRESENT = T('We present to you:'), CARE = T('Made with care, one arrow at a time');
    // The moon, drawn once to its own small canvas, so its reflection is the very same moon, upside down.
    var moonArt = null, moonArtR = 0, reflBuf = null;
    // A soft, glowing moon: a gentle light-to-cool shading, quiet grey-blue seas and a bright rim.
    var paintMoon = function (c, cx, cy, r) {
      var body = c.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r);
      body.addColorStop(0, '#fbfbff'); body.addColorStop(0.65, '#e9ecfb'); body.addColorStop(1, '#ccd3f2');
      c.fillStyle = body; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill();
      c.save(); c.beginPath(); c.arc(cx, cy, r, 0, 7); c.clip();
      [[-0.32, -0.18, 0.36, 0.26, -0.4, 0.13], [0.22, 0.12, 0.3, 0.22, 0.5, 0.11], [-0.05, 0.45, 0.22, 0.14, 0.2, 0.09], [0.38, -0.38, 0.16, 0.12, 0.9, 0.09], [-0.52, 0.28, 0.14, 0.1, 0.1, 0.07]].forEach(function (k) {
        c.fillStyle = 'rgba(122,134,190,' + k[5] + ')'; c.beginPath(); c.ellipse(cx + k[0] * r, cy + k[1] * r, k[2] * r, k[3] * r, k[4], 0, 7); c.fill();
      });
      [[0.1, -0.5, 0.05], [-0.15, 0.2, 0.04], [0.55, 0.3, 0.035]].forEach(function (k) {
        c.strokeStyle = 'rgba(122,134,190,.18)'; c.lineWidth = Math.max(1, r * 0.02); c.beginPath(); c.arc(cx + k[0] * r, cy + k[1] * r, k[2] * r, 0, 7); c.stroke();
      });
      c.restore();
      c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = Math.max(1, r * 0.03); c.beginPath(); c.arc(cx, cy, r - c.lineWidth / 2, 0, 7); c.stroke();
    };
    // Glow around the moon or its reflection: a wide faint halo and a tighter bright one.
    var moonGlow = function (x, y, r, k) {
      [[4.2, 0.16], [1.9, 0.3]].forEach(function (h) {
        var gr = g.createRadialGradient(x, y, r * 0.9, x, y, r * h[0]);
        gr.addColorStop(0, 'rgba(214,222,255,' + (h[1] * k) + ')'); gr.addColorStop(1, 'rgba(214,222,255,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * h[0], 0, 7); g.fill();
      });
    };
    var rnd = E.rng32(20261124), stars = [], waves = [], i;
    for (i = 0; i < 170; i++) stars.push({ x: rnd(), y: rnd(), r: 0.5 + rnd() * 1.3, p: rnd() * 6.28, s: 0.6 + rnd() * 1.6 });
    for (i = 0; i < 260; i++) waves.push({ x: rnd(), y: rnd(), l: 0.4 + rnd() * 0.9, p: rnd() * 6.28 });
    // The glitter of the moon's path: rows of small light flecks, more and longer the closer they are.
    var glints = [];
    for (i = 0; i < 74; i++) { var u0 = i / 73, n0 = 1 + Math.floor(u0 * 3.2 + rnd() * 0.8); for (var gj = 0; gj < n0; gj++) glints.push({ u: u0, x: rnd() * 2 - 1, l: 0.45 + rnd() * 0.75, p: rnd() * 6.28, s: 0.8 + rnd() * 1.8, d: rnd() * 6.28 }); }
    box.hidden = false; box.classList.remove('out'); lighthouseImage();
    // The intro has its own song; it starts now, and the level's music takes over when the intro ends.
    introMusic = true;
    var introBus = null, c0 = audio();
    if (c0 && audioPrefs.music) {
      // Any theme already playing (when the intro is replayed from Settings) fades out first.
      if (sectionBus) { var oldBus = sectionBus; oldBus.gain.cancelScheduledValues(c0.currentTime); oldBus.gain.setTargetAtTime(0, c0.currentTime, 0.2); setTimeout(function () { try { oldBus.disconnect(); } catch (e) {} }, 1500); sectionBus = null; playingTheme = -1; }
      introBus = c0.createGain(); introBus.gain.value = 0.85; introBus.connect(duckBus);
      M.introPiece(c0, introBus, c0.currentTime + 0.15);
    }
    var finish = function () {
      if (!alive) return;
      alive = false;
      box.classList.add('out');
      // At the natural end the piece has already come home and is ringing out; it is let go gently, and the level's
      // music starts a moment later. If the intro is skipped, it fades out quickly.
      var natural = (performance.now() - t0) >= TOTAL - 50;
      if (introBus && ac) { var ib = introBus; ib.gain.cancelScheduledValues(ac.currentTime); ib.gain.setTargetAtTime(0, ac.currentTime, natural ? 0.5 : 0.25); setTimeout(function () { try { ib.disconnect(); } catch (e) {} }, 3000); introBus = null; }
      setTimeout(function () { introMusic = false; musicTick(); }, natural ? 1400 : 300);
      setTimeout(function () { box.hidden = true; box.classList.remove('out'); if (done) done(); }, FADE);
      window.removeEventListener('keydown', onKey);
    };
    var onKey = function (ev) { if (ev.key === 'Escape' || ev.key === ' ' || ev.key === 'Enter') finish(); };
    window.addEventListener('keydown', onKey);
    $('introSkip').onclick = finish;
    var easeIO = function (x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    var round = function (x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
    var draw = function (now) {
      if (!alive && box.hidden) return;
      if (!t0) t0 = now;
      var t = now - t0, sec = t / 1000;
      var dpr = Math.min(window.devicePixelRatio || 1, 2), W = box.clientWidth, H = box.clientHeight;
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      var S = Math.min(W, H * 0.8), horizon = H * 1.42, depth = H * 3;
      var cam = H * 2;
      for (var ki = 1; ki < KEYS.length; ki++) if (t < KEYS[ki][0]) {
        var a0 = KEYS[ki - 1], a1 = KEYS[ki], x0 = (t - a0[0]) / (a1[0] - a0[0]);
        var f = a1[2] === 'io' ? easeIO(x0) : 0;
        cam = H * (a0[1] + (a1[1] - a0[1]) * f); break;
      }
      // Things far away move a little slower, so the tilt has depth.
      var sky = function (y) { return y - cam * 0.82; }, near = function (y) { return y - cam; };
      // The moon sits in the middle, so its path, its reflection and the title all line up.
      var moonX = W * 0.5, moonY = H * 0.36, moonR = S * 0.11;
      // Sky
      var gs = g.createLinearGradient(0, sky(0), 0, near(horizon));
      gs.addColorStop(0, '#070b24'); gs.addColorStop(0.6, '#141c45'); gs.addColorStop(1, '#2c3870');
      g.fillStyle = gs; g.fillRect(0, 0, W, H);
      stars.forEach(function (st) {
        var y = sky(st.y * horizon * 0.95);
        if (y < -4 || y > H) return;
        g.globalAlpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(sec * st.s + st.p));
        g.fillStyle = '#e7ecff'; g.beginPath(); g.arc(st.x * W, y, st.r, 0, 7); g.fill();
      });
      g.globalAlpha = 1;
      // Moon, with a soft halo
      var my = sky(moonY);
      if (my > -moonR * 4) {
        moonGlow(moonX, my, moonR, 1);
        paintMoon(g, moonX, my, moonR);
      }
      // Slow clouds
      g.fillStyle = 'rgba(58,68,122,.55)';
      [[0.15, 0.55, 1], [0.78, 0.82, 0.8], [0.42, 1.08, 1.2]].forEach(function (c, n) {
        var cx = ((c[0] + sec * 0.006 * (n + 1)) % 1.3 - 0.15) * W, cy = sky(H * c[1]), u = S * 0.06 * c[2];
        round(cx - u * 2.4, cy - u * 0.5, u * 4.8, u, u * 0.5);
        g.beginPath(); g.arc(cx - u * 0.6, cy - u * 0.5, u * 0.75, 0, 7); g.arc(cx + u * 0.5, cy - u * 0.6, u * 0.95, 0, 7); g.fill();
      });
      // Sea
      var hy = near(horizon);
      var gw = g.createLinearGradient(0, hy, 0, near(depth));
      gw.addColorStop(0, '#25336b'); gw.addColorStop(0.35, '#16214f'); gw.addColorStop(1, '#0a0f2c');
      g.fillStyle = gw; g.fillRect(0, Math.max(0, hy), W, H);
      // The moon's path on the water: a soft column of light, then small glinting flecks that twinkle on and off,
      // narrow and fine near the horizon, wider and bolder closer in, ending at the moon's reflection.
      var reflY = H * 2.56, pathEnd = reflY - moonR * 1.05;
      var pathY = function (u) { return horizon + 2 + (pathEnd - horizon - 2) * Math.pow(u, 1.6); };
      var spread = function (u) { return moonR * (0.25 + 1.05 * Math.pow(u, 0.85)); };
      for (var band = 0; band < 40; band++) {
        var ua = band / 40, ub = (band + 1) / 40, ya = near(pathY(ua)), yb = near(pathY(ub));
        if (yb < 0 || ya > H) continue;
        var wid = spread((ua + ub) / 2) * 1.2, bgr = g.createLinearGradient(moonX - wid, 0, moonX + wid, 0), ba = 0.05 + 0.1 * ua;
        bgr.addColorStop(0, 'rgba(214,222,255,0)'); bgr.addColorStop(0.5, 'rgba(214,222,255,' + ba.toFixed(3) + ')'); bgr.addColorStop(1, 'rgba(214,222,255,0)');
        var yA = Math.round(ya), yB = Math.round(yb);
        if (yB > yA) { g.fillStyle = bgr; g.fillRect(moonX - wid, yA, wid * 2, yB - yA); }
      }
      g.lineCap = 'round';
      glints.forEach(function (gl) {
        var sy = near(pathY(gl.u)); if (sy < -8 || sy > H + 8) return;
        // Halfway between steady lines and twinkling flecks: they never fully vanish, just brighten and dim.
        var tw = 0.4 + 0.6 * Math.pow(0.5 + 0.5 * Math.sin(sec * gl.s * 0.8 + gl.p), 1.3);
        // Each glint slides back and forth along its ripple and bobs a touch, like light riding small waves.
        var x = moonX + gl.x * spread(gl.u) * 0.85 + Math.sin(sec * (0.9 + gl.s * 0.35) + gl.d) * moonR * 0.22 * (0.4 + gl.u) + Math.sin(sec * 2.1 + gl.p) * moonR * 0.05;
        sy += Math.sin(sec * 1.7 + gl.d * 2) * (0.6 + gl.u * 1.6);
        var len = moonR * (0.08 + 0.42 * gl.u) * gl.l * (0.8 + 0.2 * tw), edge = 1 - Math.abs(gl.x) * 0.5;
        var al = (0.35 + 0.6 * gl.u) * tw * edge;
        var lgr = g.createLinearGradient(x - len, 0, x + len, 0);
        lgr.addColorStop(0, 'rgba(236,240,255,0)'); lgr.addColorStop(0.5, 'rgba(244,247,255,' + al.toFixed(3) + ')'); lgr.addColorStop(1, 'rgba(236,240,255,0)');
        g.strokeStyle = lgr; g.lineWidth = 1 + gl.u * 2.4;
        g.beginPath(); g.moveTo(x - len, sy); g.lineTo(x + len, sy); g.stroke();
      });
      // Little waves everywhere
      waves.forEach(function (wv) {
        var yy = horizon + wv.y * (depth - horizon), sy = near(yy); if (sy < -4 || sy > H + 4) return;
        var d = wv.y, x = ((wv.x + Math.sin(sec * 0.4 + wv.p) * 0.01) * W), len = S * (0.015 + d * 0.06) * wv.l;
        g.globalAlpha = 0.12 + 0.12 * Math.sin(sec * 1.2 + wv.p);
        g.strokeStyle = '#8ea0e6'; g.lineWidth = 1 + d * 2.2; g.lineCap = 'round';
        g.beginPath(); g.moveTo(x - len / 2, sy); g.quadraticCurveTo(x, sy - 1.5 - d * 3, x + len / 2, sy); g.stroke();
      });
      g.globalAlpha = 1;
      // The coast: far hills, a village with lit windows, a lighthouse on the headland.
      if (hy > -H * 0.6 && hy < H * 1.4) {
        g.fillStyle = '#1b2350';
        g.beginPath(); g.moveTo(0, hy); g.lineTo(0, hy - S * 0.16); g.bezierCurveTo(W * 0.12, hy - S * 0.26, W * 0.3, hy - S * 0.2, W * 0.42, hy - S * 0.07); g.quadraticCurveTo(W * 0.48, hy - S * 0.02, W * 0.52, hy); g.closePath(); g.fill();
        g.fillStyle = '#131a40';
        g.beginPath(); g.moveTo(W * 0.74, hy); g.quadraticCurveTo(W * 0.8, hy - S * 0.1, W * 0.9, hy - S * 0.11); g.lineTo(W, hy - S * 0.12); g.lineTo(W, hy); g.closePath(); g.fill();
        // Houses
        [[0.05, 0.17, 1], [0.13, 0.205, 0.9], [0.21, 0.2, 1.1], [0.29, 0.165, 0.85], [0.36, 0.11, 0.9]].forEach(function (hs, n) {
          var u = S * 0.035 * hs[2], x = W * hs[0], base = hy - S * hs[1] + u * 0.7;
          g.fillStyle = '#242d5e'; g.fillRect(x - u * 0.8, base - u * 1.1, u * 1.6, u * 1.1);
          g.fillStyle = '#161d45'; g.beginPath(); g.moveTo(x - u, base - u * 1.05); g.lineTo(x, base - u * 1.8); g.lineTo(x + u, base - u * 1.05); g.closePath(); g.fill();
          var lit = 0.75 + 0.25 * Math.sin(sec * 2 + n * 1.7);
          g.globalAlpha = lit; g.fillStyle = '#ffd27a'; round(x - u * 0.35, base - u * 0.75, u * 0.42, u * 0.42, u * 0.08); g.globalAlpha = 1;
          // Its light on the water
          g.globalAlpha = 0.3 * lit; g.strokeStyle = '#ffd27a'; g.lineWidth = 1.5; g.lineCap = 'round';
          for (var r2 = 0; r2 < 3; r2++) { var ry = hy + 5 + r2 * 6; g.beginPath(); g.moveTo(x - u * 0.3 + Math.sin(sec * 2 + r2) * 2, ry); g.lineTo(x + u * 0.2 + Math.sin(sec * 2 + r2) * 2, ry); g.stroke(); }
          g.globalAlpha = 1;
        });
        // Lighthouse and its slow beam
        // The same lighthouse as the coast background, standing on the headland, its beam starting at the lamp.
        var lx = W * 0.88, lb = hy - S * 0.108, lk = S * 0.17 / 85, lampY = lb - 85 * lk;
        // The beam sweeps gently over the water and the horizon, never far up into the sky.
        var ang = Math.PI - 0.07 + Math.sin(sec * 0.55) * 0.19;
        var beam = g.createRadialGradient(lx, lampY, 0, lx, lampY, S * 0.8);
        beam.addColorStop(0, 'rgba(255,226,150,.38)'); beam.addColorStop(1, 'rgba(255,226,150,0)');
        g.fillStyle = beam; g.beginPath(); g.moveTo(lx, lampY);
        g.arc(lx, lampY, S * 0.8, ang - 0.13, ang + 0.13); g.closePath(); g.fill();
        var lhImg = lighthouseImage();
        if (lhImg.complete && lhImg.naturalWidth) g.drawImage(lhImg, lx - 20 * lk, lb - 110 * lk, 40 * lk, 126 * lk);
        var lamp = g.createRadialGradient(lx, lampY, 0, lx, lampY, 26 * lk);
        lamp.addColorStop(0, 'rgba(255,233,168,' + (0.55 + 0.15 * Math.sin(sec * 2)) + ')'); lamp.addColorStop(1, 'rgba(255,233,168,0)');
        g.fillStyle = lamp; g.beginPath(); g.arc(lx, lampY, 26 * lk, 0, 7); g.fill();
        // A rise of the headland in front, so the stone base sits in the ground.
        g.fillStyle = '#131a40'; g.beginPath(); g.moveTo(lx - 40 * lk, lb + 9 * lk); g.bezierCurveTo(lx - 24 * lk, lb + 1 * lk, lx - 12 * lk, lb, lx, lb); g.bezierCurveTo(lx + 12 * lk, lb, lx + 24 * lk, lb + 1 * lk, lx + 40 * lk, lb + 8 * lk); g.lineTo(lx + 40 * lk, lb + 30 * lk); g.lineTo(lx - 40 * lk, lb + 30 * lk); g.closePath(); g.fill();
      }
      // The fisherman in his boat, rocking gently with a warm lantern.
      var bx = W * (W < H ? 0.42 : 0.34), by = near(horizon + H * 0.3);
      if (by > -S * 0.5 && by < H + S * 0.3) {
        var u2 = S * 0.018, rock = Math.sin(sec * 1.25) * 0.045, bob = Math.sin(sec * 1.05) * u2 * 0.6;
        // Reflection of the boat and lantern
        g.save(); g.translate(bx, by + bob); g.scale(1, -0.45); g.rotate(-rock); g.globalAlpha = 0.25;
        g.fillStyle = '#05081c'; g.beginPath(); g.moveTo(-u2 * 9, 0); g.lineTo(u2 * 9, 0); g.lineTo(u2 * 6.5, u2 * 3); g.lineTo(-u2 * 6.5, u2 * 3); g.closePath(); g.fill();
        g.restore(); g.globalAlpha = 1;
        g.strokeStyle = 'rgba(255,194,94,.4)'; g.lineWidth = 2; g.lineCap = 'round';
        for (var q = 0; q < 4; q++) { var qy = by + u2 * (3 + q * 2.2); g.globalAlpha = 0.45 - q * 0.09; g.beginPath(); g.moveTo(bx + u2 * 4.2 - u2 * (1.5 - q * 0.2) + Math.sin(sec * 2.2 + q) * u2 * 0.6, qy); g.lineTo(bx + u2 * 4.2 + u2 * (1.5 - q * 0.2) + Math.sin(sec * 2.2 + q) * u2 * 0.6, qy); g.stroke(); }
        g.globalAlpha = 1;
        g.save(); g.translate(bx, by + bob); g.rotate(rock);
        // Lantern glow
        var lg = g.createRadialGradient(u2 * 4.2, -u2 * 6.5, 0, u2 * 4.2, -u2 * 6.5, u2 * 9);
        lg.addColorStop(0, 'rgba(255,194,94,.45)'); lg.addColorStop(1, 'rgba(255,194,94,0)');
        g.fillStyle = lg; g.beginPath(); g.arc(u2 * 4.2, -u2 * 6.5, u2 * 9, 0, 7); g.fill();
        // Fishing line, from the rod tip down into the water, with a little float
        var tipX = -u2 * 13, tipY = -u2 * 10;
        g.strokeStyle = 'rgba(231,236,255,.55)'; g.lineWidth = 1;
        g.beginPath(); g.moveTo(tipX, tipY); g.quadraticCurveTo(tipX - u2 * 2, tipY + u2 * 6, tipX - u2 * 2.5, u2 * 0.6); g.stroke();
        // A white float with two thin red bands.
        var flY = u2 * 0.4 + Math.sin(sec * 2.4) * u2 * 0.3, flX = tipX - u2 * 2.5, flR = u2 * 0.45;
        g.fillStyle = '#ffffff'; g.beginPath(); g.arc(flX, flY, flR, 0, 7); g.fill();
        g.save(); g.beginPath(); g.arc(flX, flY, flR, 0, 7); g.clip();
        g.fillStyle = '#e0303a'; [-0.34, 0.34].forEach(function (k) { g.fillRect(flX - flR, flY + k * flR - flR * 0.11, flR * 2, flR * 0.22); });
        g.restore();
        // Hull
        g.fillStyle = '#0c1030';
        g.beginPath(); g.moveTo(-u2 * 9.5, -u2 * 1.6); g.lineTo(u2 * 9.5, -u2 * 1.6); g.quadraticCurveTo(u2 * 8, u2 * 2.4, u2 * 5.5, u2 * 2.6); g.lineTo(-u2 * 5.5, u2 * 2.6); g.quadraticCurveTo(-u2 * 8, u2 * 2.4, -u2 * 9.5, -u2 * 1.6); g.closePath(); g.fill();
        g.fillStyle = '#2b3670'; g.fillRect(-u2 * 9.2, -u2 * 1.6, u2 * 18.4, u2 * 0.5);
        // Lantern on its pole
        g.fillStyle = '#0c1030'; g.fillRect(u2 * 4, -u2 * 8.5, u2 * 0.4, u2 * 7);
        g.fillStyle = '#ffc25e'; round(u2 * 3.5, -u2 * 7.3, u2 * 1.4, u2 * 1.6, u2 * 0.4);
        // The fisherman, sitting, rod in hand
        g.fillStyle = '#0c1030';
        round(-u2 * 2.6, -u2 * 5.6, u2 * 3.2, u2 * 4.2, u2 * 1.2);
        g.beginPath(); g.arc(-u2 * 1, -u2 * 6.6, u2 * 1.25, 0, 7); g.fill();
        g.beginPath(); g.ellipse(-u2 * 1.35, -u2 * 5.6, u2 * 1.05, u2 * 0.85, 0, 0, 7); g.fill();
        round(-u2 * 3, -u2 * 7.35, u2 * 2, u2 * 0.42, u2 * 0.2);
        g.beginPath(); g.ellipse(-u2 * 0.95, -u2 * 7.75, u2 * 1.75, u2 * 0.75, -0.06, 0, 7); g.fill();
        g.strokeStyle = '#0c1030'; g.lineWidth = u2 * 0.5; g.lineCap = 'round';
        g.beginPath(); g.moveTo(-u2 * 1.6, -u2 * 4); g.lineTo(-u2 * 3.4, -u2 * 3.6); g.stroke();
        g.lineWidth = Math.max(1, u2 * 0.25);
        g.beginPath(); g.moveTo(-u2 * 3, -u2 * 3.4); g.lineTo(tipX, tipY); g.stroke();
        g.restore();
        // Ripples from the float
        for (var rr = 0; rr < 2; rr++) {
          var ph = ((sec * 0.6 + rr * 0.5) % 1), rx = bx + (tipX - u2 * 2.5) * Math.cos(rock), ry = by + bob + u2 * 0.6;
          g.globalAlpha = 0.35 * (1 - ph); g.strokeStyle = '#b8c4ff'; g.lineWidth = 1;
          g.beginPath(); g.ellipse(rx, ry, u2 * (1 + ph * 5), u2 * (0.35 + ph * 1.5), 0, 0, 7); g.stroke();
        }
        g.globalAlpha = 1;
      }
      // Far out behind the boat, while the camera rests on the coast, a fish leaps: a small black silhouette
      // against the water, with a splash going in and out and rings after.
      var FISH_AT = 11600, FISH_LEN = 1100, fx0 = W * (W < H ? 0.74 : 0.7), fWorld = horizon + H * 0.11, fs = S * 0.02;
      var fishT = (t - FISH_AT) / FISH_LEN, fyS = near(fWorld), jumpW = S * 0.11, jumpH = S * 0.085;
      if (fishT > -0.1 && fishT < 3 && fyS > -jumpH && fyS < H + 40) {
        var ringAt = function (cx, age) {
          for (var rg = 0; rg < 3; rg++) {
            var ra = age - rg * 0.18; if (ra < 0 || ra > 1.4) continue;
            g.globalAlpha = 0.45 * (1 - ra / 1.4); g.strokeStyle = '#b8c4ff'; g.lineWidth = 1.4;
            g.beginPath(); g.ellipse(cx, fyS, fs * (0.6 + ra * 3), fs * (0.18 + ra * 0.8), 0, 0, 7); g.stroke();
          }
          g.globalAlpha = 1;
        };
        var splash = function (cx, age) {
          if (age < 0 || age > 0.5) return;
          for (var dr = 0; dr < 7; dr++) {
            var ang = -Math.PI / 2 + (dr - 3) * 0.32, sp = fs * (2.2 + (dr % 3) * 0.7), tt = age;
            var dx = Math.cos(ang) * sp * tt * 2, dy = Math.sin(ang) * sp * tt * 2 + fs * 14 * tt * tt;
            g.globalAlpha = 0.8 * (1 - age / 0.5); g.fillStyle = '#dfe6ff';
            g.beginPath(); g.arc(cx + dx, fyS + dy, Math.max(1, fs * 0.12), 0, 7); g.fill();
          }
          g.globalAlpha = 1;
        };
        var exitX = fx0 - jumpW / 2, entryX = fx0 + jumpW / 2;
        ringAt(exitX, (t - FISH_AT) / 1000); splash(exitX, (t - FISH_AT) / 1000);
        ringAt(entryX, (t - FISH_AT - FISH_LEN) / 1000); splash(entryX, (t - FISH_AT - FISH_LEN) / 1000);
        if (fishT >= 0 && fishT <= 1) {
          var fx = exitX + jumpW * fishT, fy = fyS - jumpH * 4 * fishT * (1 - fishT);
          var ang2 = Math.atan2(-jumpH * 4 * (1 - 2 * fishT), jumpW);
          g.save(); g.translate(fx, fy); g.rotate(ang2);
          // A plain black silhouette, like the boat.
          g.fillStyle = '#05081c'; g.beginPath(); g.ellipse(0, 0, fs * 1.25, fs * 0.45, 0, 0, 7); g.fill();
          g.beginPath(); g.moveTo(-fs * 1.05, 0); g.lineTo(-fs * 1.85, -fs * 0.48); g.lineTo(-fs * 1.7, 0); g.lineTo(-fs * 1.85, fs * 0.48); g.closePath(); g.fill();
          g.beginPath(); g.moveTo(-fs * 0.1, -fs * 0.4); g.lineTo(fs * 0.35, -fs * 0.72); g.lineTo(fs * 0.5, -fs * 0.38); g.closePath(); g.fill();
          g.restore();
          // Water trailing off it
          g.globalAlpha = 0.5; g.fillStyle = '#dfe6ff';
          for (var dd = 1; dd < 4; dd++) { var tb = Math.max(0, fishT - dd * 0.035); g.beginPath(); g.arc(exitX + jumpW * tb, fyS - jumpH * 4 * tb * (1 - tb) + dd * 2, Math.max(0.8, fs * 0.08), 0, 7); g.fill(); }
          g.globalAlpha = 1;
        }
      }
      // Close up: the very same moon, mirrored in the water, wobbling gently.
      var ry0 = near(reflY);
      if (ry0 > -moonR * 4 && ry0 < H + moonR * 4) {
        var pad = Math.ceil(moonR * 0.2), size2 = Math.ceil(moonR * 2 + pad * 2);
        if (!moonArt || moonArtR !== moonR) {
          moonArt = document.createElement('canvas'); moonArtR = moonR;
          moonArt.width = Math.round(size2 * dpr); moonArt.height = Math.round(size2 * dpr);
          var mc = moonArt.getContext('2d'); mc.setTransform(dpr, 0, 0, -dpr, 0, size2 * dpr);
          paintMoon(mc, size2 / 2, size2 / 2, moonR);
        }
        moonGlow(moonX, ry0, moonR, 0.75);
        // The same moon, upside down and a touch softer, swaying slowly in thin slices like light on calm water.
        // Slices are painted at full strength on their own layer first, so where they meet there are no seams.
        if (!reflBuf || reflBuf.width !== moonArt.width) { reflBuf = document.createElement('canvas'); reflBuf.width = moonArt.width; reflBuf.height = moonArt.height; }
        // The reflection stays put. Several gentle waves of different lengths and speeds pass through it: each row of
        // light is nudged sideways and sampled from a little above or below, which is how a moon looks on calm water.
        var rb = reflBuf.getContext('2d'), rows = moonArt.height, ampX = moonR * 0.014 * dpr, ampY = moonR * 0.012 * dpr;
        var swell = 0.8 + 0.2 * Math.sin(sec * 0.45);
        rb.setTransform(1, 0, 0, 1, 0, 0); rb.clearRect(0, 0, reflBuf.width, reflBuf.height);
        for (var sy2 = 0; sy2 < rows; sy2 += 1) {
          var yy3 = sy2 / dpr / moonR;
          var dx3 = (Math.sin(yy3 * 5.1 - sec * 1.25 + Math.sin(sec * 0.37) * 1.4) * 0.5 + Math.sin(yy3 * 9.3 + sec * 1.7) * 0.32 + Math.sin(yy3 * 16.5 - sec * 2.4) * 0.18) * ampX * swell;
          var dy3 = Math.sin(yy3 * 6.4 - sec * 1.5) * ampY * swell, src = Math.max(0, Math.min(rows - 1, Math.round(sy2 + dy3)));
          rb.drawImage(moonArt, 0, src, moonArt.width, 1, dx3, sy2, moonArt.width, 1);
        }
        var swayX = 0;
        g.globalAlpha = 0.9;
        g.drawImage(reflBuf, moonX - size2 / 2, ry0 - size2 / 2, size2, size2);
        g.globalAlpha = 1;
        // Where the water breaks the reflection: little slivers of moonlight that split off its left and right
        // edges, drift out a little and fade, the way a reflection frays at the sides on moving water.
        g.lineCap = 'round';
        for (var fr = 0; fr < 14; fr++) {
          var side2 = fr % 2 ? 1 : -1, rowU = ((fr * 0.618) % 1) * 1.7 - 0.85, fy3 = ry0 + rowU * moonR;
          var halfW = Math.sqrt(Math.max(0, 1 - rowU * rowU)) * moonR;
          var life = (sec * (0.35 + (fr % 5) * 0.06) + fr * 0.37) % 1, fade = Math.sin(life * Math.PI);
          var start = moonX + side2 * (halfW - moonR * 0.06 + life * moonR * 0.22), flen = moonR * (0.1 + 0.16 * ((fr * 0.41) % 1)) * (0.6 + 0.4 * fade);
          var fg = g.createLinearGradient(start, 0, start + side2 * flen, 0);
          fg.addColorStop(0, 'rgba(236,240,255,' + (0.7 * fade).toFixed(3) + ')'); fg.addColorStop(1, 'rgba(236,240,255,0)');
          g.strokeStyle = fg; g.lineWidth = 1.6 + (1 - Math.abs(rowU)) * 1.2;
          g.beginPath(); g.moveTo(start, fy3); g.lineTo(start + side2 * flen, fy3); g.stroke();
        }
        // A few bright glints sliding across it, in the same style as the path.
        g.lineCap = 'round';
        for (var gk = 0; gk < 6; gk++) {
          var gy = ry0 + (gk / 5 - 0.5) * moonR * 1.7 + Math.sin(sec * 0.6 + gk) * moonR * 0.05, tw2 = Math.pow(Math.max(0, Math.sin(sec * (0.9 + gk * 0.21) + gk * 1.9)), 1.5);
          var gx = moonX + swayX + Math.sin(sec * 0.45 + gk * 2.3) * moonR * 0.5, glen = moonR * (0.35 + 0.25 * Math.sin(gk * 3.1)) * (0.6 + 0.4 * tw2);
          var gg = g.createLinearGradient(gx - glen, 0, gx + glen, 0);
          gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(0.5, 'rgba(255,255,255,' + (0.55 * tw2).toFixed(3) + ')'); gg.addColorStop(1, 'rgba(255,255,255,0)');
          g.strokeStyle = gg; g.lineWidth = 2; g.beginPath(); g.moveTo(gx - glen, gy); g.lineTo(gx + glen, gy); g.stroke();
        }
      }
      // Words: what the game is over the moon, who made it over the coast, the title over the reflection.
      var fadeWin = function (from, to) { return Math.max(0, Math.min(1, (t - from) / 700, (to - t) / 700)); };
      var words = function (text, y, size, font, alpha, glow, align, xAt) {
        if (alpha <= 0) return;
        g.save(); g.globalAlpha = alpha; g.textAlign = align || 'center'; g.textBaseline = 'middle';
        g.font = font.replace('SIZE', Math.round(size) + 'px'); g.fillStyle = '#eef0ff';
        g.shadowColor = 'rgba(11,16,48,.8)'; g.shadowBlur = 12;
        if (glow) { g.shadowColor = 'rgba(223,230,255,.55)'; g.shadowBlur = size * 0.5; }
        var maxW = W - 40, lines = [text];
        if (g.measureText(text).width > maxW) { var ws = text.split(' '), mid = Math.ceil(ws.length / 2); lines = [ws.slice(0, mid).join(' '), ws.slice(mid).join(' ')]; }
        lines.forEach(function (ln, n) { g.fillText(ln, xAt === undefined ? W / 2 : xAt, y + (n - (lines.length - 1) / 2) * size * 1.25); });
        g.restore();
      };
      var body2 = Math.max(17, Math.min(26, W * 0.05));
      var F = '600 SIZE Figtree,system-ui,sans-serif', side = Math.max(28, W * 0.13);
      // On the moon
      words(LINE1, H * 0.74, body2, F, fadeWin(700, 4700) * 0.95);
      // During the tilt down to the coast: one line top left, then one bottom right; they leave in the same order.
      words(HOPE1, H * 0.26, body2, F, fadeWin(4800, 8800) * 0.95, false, 'left', side);
      words(HOPE2, H * 0.74, body2, F, fadeWin(6250, 10500) * 0.95, false, 'right', W - side);
      // Over the coast and the boat
      words(LINE2, H * 0.15, body2, F, fadeWin(10000, 14000) * 0.95);
      words(CARE, H * 0.88, body2 * 0.88, F, fadeWin(11300, 15300) * 0.85);
      // Down to the reflection, then the title above it
      var titleSize = Math.max(54, Math.min(110, W * 0.15)), titleY = H * 0.56 - moonR * 2.6;
      words(PRESENT, titleY - titleSize * 0.95, body2, F, fadeWin(15750, 99999) * 0.95);
      words('Unwind', titleY, titleSize, '600 SIZE Fredoka,Figtree,system-ui,sans-serif', fadeWin(19400, 99999), true);
      // Fade in from black at the start
      if (t < 1200) { g.fillStyle = 'rgba(7,11,36,' + (1 - t / 1200) + ')'; g.fillRect(0, 0, W, H); }
      if (alive && t >= TOTAL) finish();
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }
  var DISCORD_INVITE = 'https://discord.gg/RMydMkhFMb';
  // In-game problem reports. They go to a small Cloudflare Worker that posts them to the Discord #bug-reports forum.
  var REPORT_URL = 'https://unwind-reports.miguelima.workers.dev/report';
  var REPORT_CATS = ['Gameplay', 'Visual / UI', 'Audio', 'Online', 'Crash / Freeze', 'Other'];
  function reportWhere() {
    if (!current) return 'menu';
    var moves = state && state.launches != null ? ', move ' + state.launches : '';
    return (current.title || current.id || '?') + ' [' + (current.id || '?') + ', ' + (current.mode || '?') + moves + ']';
  }
  function reportSheet() {
    var pt = window.UnwindI18n.lang() === 'pt', where = reportWhere();
    var html = '<div class="row"><h2>Report a problem</h2><button class="close" id="x" aria-label="Close">×</button></div>' +
      '<form class="report" id="rForm" novalidate>' +
      '<label class="rlab" for="rCat">What kind of problem?</label>' +
      '<select id="rCat">' + REPORT_CATS.map(function (c) { return '<option value="' + c + '">' + c + '</option>'; }).join('') + '</select>' +
      '<label class="rlab" for="rMsg">What happened?</label>' +
      '<textarea id="rMsg" rows="5" maxlength="1500" placeholder="' + (pt ? 'Ex.: Na fábula 2, o verso 4 não aceitou a palavra depois de eu…' : 'E.g. In fable 2, verse 4 would not take the word after I…') + '"></textarea>' +
      '<label class="rlab" for="rContact">Your Discord name or email <span class="ropt">(optional, if you want a reply)</span></label>' +
      '<input id="rContact" maxlength="100" autocomplete="off" placeholder="' + (pt ? 'opcional' : 'optional') + '">' +
      '<input id="rWebsite" class="rhp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<p class="rinfo">We also send the game version, your device and browser, and where you are in the game. Nothing else.' + ' <span>' + T0('Your contact is only used to reply to you, and reports are not shared with anyone.') + '</span> <a href="' + PRIVACY_URL + '#' + window.UnwindI18n.lang() + '" target="_blank" rel="noopener">' + T0('Privacy Policy') + '</a></p>' +
      '<p class="rstatus" id="rStatus" role="status"></p>' +
      '<button class="tomenu rsend" id="rSend" type="submit">Send report</button>' +
      '<button class="tomenu" id="rBack" type="button">Back</button>' +
      '</form>';
    var s = sheet(html);
    s.querySelector('#x').onclick = closeSheet;
    s.querySelector('#rBack').onclick = function () { settingsSheet(); };
    var status = s.querySelector('#rStatus'), send = s.querySelector('#rSend');
    var say = function (txt, kind) { status.textContent = txt; status.className = 'rstatus' + (kind ? ' ' + kind : ''); };
    s.querySelector('#rForm').onsubmit = function (ev) {
      ev.preventDefault();
      var msg = s.querySelector('#rMsg').value.trim();
      if (msg.length < 8) { say('Please describe the problem in a few words.', 'bad'); s.querySelector('#rMsg').focus(); return; }
      send.disabled = true; say('Sending…');
      var body = {
        category: s.querySelector('#rCat').value, message: msg,
        contact: s.querySelector('#rContact').value.trim(), website: s.querySelector('#rWebsite').value,
        meta: { build: VERSION + ' (' + BUILD + ')', lang: window.UnwindI18n.lang(), where: where, screen: scrW() + 'x' + scrH() + (Math.abs(innerWidth - scrW()) > 2 ? ' (seen ' + innerWidth + 'x' + innerHeight + ')' : '') + (reduced ? ' reduced motion' : '') + ' @' + (window.devicePixelRatio || 1), ua: navigator.userAgent, host: location.hostname || 'file' }
      };
      var ctl = window.AbortController ? new AbortController() : null, timer = setTimeout(function () { if (ctl) ctl.abort(); }, 10000);
      fetch(REPORT_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctl ? ctl.signal : undefined })
        .then(function (r) { return r.json().catch(function () { return { ok: r.ok }; }).then(function (j) { return { status: r.status, j: j }; }); })
        .then(function (res) {
          clearTimeout(timer);
          if (res.j && res.j.ok) {
            track('report_sent', { category: body.category });
            s.querySelector('#rForm').innerHTML = '<p class="rthanks">Thank you! Your report was sent to the team.</p><button class="tomenu" id="rDone" type="button">Back to Settings</button>';
            s.querySelector('#rDone').onclick = function () { settingsSheet(); };
          } else if (res.status === 429) { send.disabled = false; say('You have sent several reports recently. Please try again in an hour.', 'bad'); }
          else { send.disabled = false; say('The report could not be sent. You can post it in our Discord instead.', 'bad'); }
        })
        .catch(function () { clearTimeout(timer); send.disabled = false; say('The report could not be sent. You can post it in our Discord instead.', 'bad'); });
    };
  }
  var SETTINGS_TABS = [['general', 'General'], ['play', 'Play your way']];
  var FOLLOW_ROWS = [['follow', 'Follow snipers', 'The view goes with a sniper arrow to the next board and shows the hit.', 'The view stays where it is. The shot waits until you go to its board.'],
    ['followMatch', 'Follow tacklers on Matchday', 'The view goes with a tackler from board to board and shows what it hits.', 'The view stays where it is. The tackle waits until you go to its board.'],
    ['colours', 'Colourful arrows (visual crowding)', 'Arrows get different colours, light on dark backgrounds and dark on light ones, so arrows close together are easier to tell apart and to follow.', 'Most arrows share one colour. Turn this on if arrows close together blur into each other, or if it is hard to see where they point.'],
    ['rim', 'Outlined arrows (astigmatism)', 'Every arrow has an outline in a second colour: white on dark backgrounds, near-black on light ones. It makes arrows wider and easier to tell from the background.', 'Arrows have no outline. Turn this on if arrows look blurry, doubled or glowing at the edges.'],
    ['dimMoon', 'Reduce the moon\u2019s shine', 'On Moonlight\u2019s Shine boards the moon is dim and arrows do not glow.', 'On Moonlight\u2019s Shine boards the moon is bright and arrows glow. Turn this on if that is too bright or blurs the arrows.'],
    ['less', 'Less movement', 'Backgrounds stand still and most animations are short or skipped.', 'Everything moves. Turn this on if movement on the screen bothers you or makes you dizzy.']];
  function settingsSheet() {
    var tab0 = 'general';
    var themeRow = function (id, name, mood) { return '<button class="theme" data-theme-id="' + id + '" aria-pressed="' + (audioPrefs.theme === id) + '"><b>' + name + '</b><span>' + mood + '</span></button>'; };
    var html = '<div class="row"><h2>Settings</h2><button class="close" id="x" aria-label="Close">×</button></div><div class="tabs two" role="tablist">' + SETTINGS_TABS.map(function (k) { return '<button role="tab" data-stab="' + k[0] + '" aria-selected="' + (k[0] === tab0) + '">' + k[1] + '</button>'; }).join('') + '</div><div class="pane" data-pane="general">' + languageRow() +
      '<div class="setting"><span id="lMusic">Music</span><button class="switch" id="sMusic" role="switch" aria-labelledby="lMusic" aria-checked="' + audioPrefs.music + '"></button></div>' + volumeBar('vMusic', 'Music volume', audioPrefs.musicVol) +
      '<div class="setting"><span id="lSound">Sound effects</span><button class="switch" id="sSound" role="switch" aria-labelledby="lSound" aria-checked="' + audioPrefs.sound + '"></button></div>' + volumeBar('vSound', 'Sound volume', audioPrefs.soundVol) +
      '<p class="now" id="nowPlaying"></p><details class="mpx"><summary>Music themes</summary><div class="modes">' + themeRow('auto', 'Follow the level', 'Matches the time of day or season') + M.THEMES.slice().sort(function (p, q) { return THEME_ORDER.indexOf(p.id) - THEME_ORDER.indexOf(q.id); }).map(function (t) { return themeRow(t.id, t.name, t.mood); }).join('') + '</div></details>';
    // Temporary, while the intro is being tuned.
    // In Guiding Light these are the game's own options: no intro, and leaving the game is asked first.
    // The community server. A real link, so it opens in a new tab everywhere (window.open is blocked in some hosts).
    html += '<a class="tomenu discord" id="discordLink" href="' + DISCORD_INVITE + '" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M19.3 5.3A16.8 16.8 0 0 0 15.1 4l-.5 1a15.6 15.6 0 0 0-5.2 0L8.9 4a16.8 16.8 0 0 0-4.2 1.3C2 9.3 1.3 13.2 1.6 17a17 17 0 0 0 5.1 2.6l1.1-1.8c-.6-.2-1.2-.5-1.7-.9l.4-.3a12 12 0 0 0 11 0l.4.3c-.5.4-1.1.7-1.7.9l1.1 1.8a17 17 0 0 0 5.1-2.6c.4-4.4-.7-8.3-3.3-11.7ZM8.5 14.7c-1 0-1.9-.9-1.9-2.1s.8-2.1 1.9-2.1 1.9.9 1.9 2.1-.8 2.1-1.9 2.1Zm7 0c-1 0-1.9-.9-1.9-2.1s.8-2.1 1.9-2.1 1.9.9 1.9 2.1-.8 2.1-1.9 2.1Z"/></svg><span>Join our Discord</span></a>' +
      '<p class="discordNote">Chat with other players, share ideas and report bugs</p>';
    html += '<button class="tomenu" id="reportBtn">Report a problem</button>';
    if (!g3) html += '<button class="tomenu" id="playIntro">Play the intro</button>';
    html += '<button class="tomenu" id="toMenu">Go to Main Menu</button><p class="note" style="margin:0;text-align:center">Version ' + VERSION + '</p></div>' +
      '<div class="pane off" data-pane="play">' + FOLLOW_ROWS.map(function (f) {
        return '<div class="setting big"><span id="l-' + f[0] + '">' + f[1] + '<small data-say="' + f[0] + '"></small></span><button class="switch" data-follow="' + f[0] + '" role="switch" aria-labelledby="l-' + f[0] + '" aria-checked="' + !!playPrefs[f[0]] + '"></button></div>';
      }).join('') + '</div>';
    var s = sheet(html);
    var followSay = function () { FOLLOW_ROWS.forEach(function (f) { s.querySelector('[data-say="' + f[0] + '"]').textContent = f[playPrefs[f[0]] ? 2 : 3]; }); };
    followSay();
    s.querySelectorAll('[data-follow]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-follow'); playPrefs[k] = !playPrefs[k]; save('unwind.play', playPrefs); b.setAttribute('aria-checked', playPrefs[k]); followSay(); if (k === 'less') { applyMotion(); var sb = $('seasonBg'), sk = sb.getAttribute('data-season'); if (sk && !sb.hidden) bakeScene(sb, sk); } if (k === 'colours' || k === 'rim' || k === 'dimMoon') { clearView(); boardLayer = null; lastDrawn = 0; refresh(); } }; });
    s.querySelectorAll('[data-stab]').forEach(function (b) { b.onclick = function () {
      s.querySelectorAll('[data-stab]').forEach(function (x) { x.setAttribute('aria-selected', x === b); });
      s.querySelectorAll('[data-pane]').forEach(function (p) { p.classList.toggle('off', p.getAttribute('data-pane') !== b.getAttribute('data-stab')); });
    }; });
    s.querySelector('#reportBtn').onclick = function () { reportSheet(); };
    if (s.querySelector('#playIntro')) s.querySelector('#playIntro').onclick = function () { closeSheet(); playIntro(); };
    wireLanguage(s);
    s.querySelector('#toMenu').onclick = function () { if (g3) g3Leave(startMenu); else startMenu(); };
    var showNow = function () { s.querySelector('#nowPlaying').textContent = audioPrefs.music ? 'Now playing: ' + M.THEMES[wantedTheme()].name : 'Music is off'; };
    showNow();
    s.querySelector('#x').onclick = closeSheet;
    s.querySelector('#sMusic').onclick = function () {
      audioPrefs.music = !audioPrefs.music; save('unwind.audio', audioPrefs);
      audio();
      if (musicBus && ac) { musicBus.gain.cancelScheduledValues(ac.currentTime); musicBus.gain.setTargetAtTime(musicLevel(), ac.currentTime, 0.2); }
      this.setAttribute('aria-checked', audioPrefs.music); refresh(); showNow(); musicTick();
    };
    s.querySelector('#vMusic').oninput = function () {
      audioPrefs.musicVol = this.value / 100; save('unwind.audio', audioPrefs); audio(); s.querySelector('#vMusicPct').textContent = this.value + '%';
      if (musicBus && ac) { musicBus.gain.cancelScheduledValues(ac.currentTime); musicBus.gain.setTargetAtTime(musicLevel(), ac.currentTime, 0.05); }
    };
    s.querySelector('#vSound').oninput = function () {
      audioPrefs.soundVol = this.value / 100; save('unwind.audio', audioPrefs); audio(); s.querySelector('#vSoundPct').textContent = this.value + '%';
      if (sfxBus && ac) { sfxBus.gain.setTargetAtTime(soundLevel(), ac.currentTime, 0.05); sfxDry.gain.setTargetAtTime(soundLevel(), ac.currentTime, 0.05); dryBus.gain.setTargetAtTime(sampleLevel(), ac.currentTime, 0.05); }
    };
    s.querySelector('#vSound').onchange = function () { pluck(659, 0, 0.2, 0.8); };
    s.querySelector('#sSound').onclick = function () {
      audioPrefs.sound = !audioPrefs.sound; save('unwind.audio', audioPrefs);
      audio();
      if (sfxBus && ac) { sfxBus.gain.setTargetAtTime(soundLevel(), ac.currentTime, 0.05); sfxDry.gain.setTargetAtTime(soundLevel(), ac.currentTime, 0.05); dryBus.gain.setTargetAtTime(sampleLevel(), ac.currentTime, 0.05); }
      this.setAttribute('aria-checked', audioPrefs.sound); refresh();
    };
    s.querySelectorAll('[data-theme-id]').forEach(function (b) {
      b.onclick = function () {
        audioPrefs.theme = b.getAttribute('data-theme-id'); save('unwind.audio', audioPrefs);
        s.querySelectorAll('[data-theme-id]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        // Choosing a theme also turns the music back on.
        if (!audioPrefs.music) {
          audioPrefs.music = true; save('unwind.audio', audioPrefs);
          s.querySelector('#sMusic').setAttribute('aria-checked', true);
          audio();
          if (musicBus && ac) { musicBus.gain.cancelScheduledValues(ac.currentTime); musicBus.gain.setTargetAtTime(musicLevel(), ac.currentTime, 0.2); }
          refresh();
        }
        audio(); stopJingle(); duck(false); musicTick(); showNow();
      };
    });
  }

  /* ---------- Toolbar ---------- */
  $('bRewind').onclick = function () {
    audio();
    if (current && current.coop && coop) { coopPause(); return; }
    if (current && current.mode === 'poem') { if (!busy()) poemRewind(); return; }
    var ids = E.rewind(state, current.level);
    if (!ids) return;
    current.level.arrows.forEach(function (x) { delete x.rot; delete x.burnUntil; delete x.burn; });
    embers = [];
    beesLeaving = [];
    if (current.level.flowers && current.level.flowers.length) { sendBee(state.launches, performance.now(), bee && bee.at); }
    current.level.arrows.forEach(function (x) { if (x.kind === 'compass' && !state.removed[x.id] && ids.indexOf(x.id) < 0) angles[x.id] -= 90; });
    ids.forEach(function (id) { var a = current.level.arrows[id]; if (a.kind === 'compass') { angles[id] = E.dirOf(a, state) * 90; a.vis = angles[id]; } });
    tune.pop(); rewinds++; wakes = []; cards = [];
    pluck(146.8, 0, 0.12, 0.7);
    track('rewind', { launches: state.launches });
    hintArrow = -1; refresh();
  };
  // Skips straight to the next background and song in Open Water's rotation.
  $('bNextTheme').onclick = function () {
    audio();
    if (!cycleOn() || cycleWaiting()) return;
    // The old song stops now; the new one starts with its background, even when two in a row share a song.
    if (ac && audioPrefs.theme === 'auto') fadeSection();
    moveCycle(160);
    track('next_theme', { to: CYCLE[bgCycle.i] });
  };
  $('bHint').onclick = function () {
    audio();
    if (hintsOff()) return;
    if (current && current.mode === 'poem') { poemHint(); return; }
    if (current && current.mode === 'challenge') { challengeHint(); return; }
    if (specialHints()) { specialHint(); return; }
    var l = current.level, sol = E.solve(l, state, l.big ? 6000 : 80000);
    if (E.effectsOf(l).length && sol.solved && sol.sequence.length && !E.canLaunch(l, state, sol.sequence[0])) {
      // The best arrow is frozen or waiting: point at a move that helps right now.
      var useful = E.iceHits(l, state).concat(E.legalMoves(l, state));
      if (useful.length) sol.sequence = [useful[0]];
    }
    if (sol.solved && sol.sequence.length) {
      hintArrow = sol.sequence[0]; hintStart = performance.now(); hintsLeft--; hintsUsed++;
      track('hint_used', {});
      pluck(M.hz(M.THEMES[wantedTheme()].pent[7]), 0, 0.12, 1);
    } else if (!sol.exhausted) {
      setCaption(noRewind() ? 'This board cannot clear from here. Restart to try again.' : 'This board cannot clear from here. Rewind a step or two.');
    } else {
      var m = E.legalMoves(l, state);
      if (m.length) { hintArrow = m[0]; hintStart = performance.now(); hintsLeft--; hintsUsed++; track('hint_used', { fallback: true }); }
    }
    if (hintArrow >= 0) focusArrow(hintArrow);
    refresh();
    if (!sol.solved && !sol.exhausted) $('bRewind').classList.add('call');
  };
  $('bRestart').onclick = function () { audio(); restart(); };
  $('bgButton').onclick = function () { audio(); backgroundSheet(); };
  $('bGuide').onclick = function () { audio(); guideSheet(); };
  $('bLevels').onclick = function () { audio(); levelsSheet(); };
  $('bMenu').onclick = function () { audio(); startMenu(); };
  $('mute').onclick = function () { audio(); settingsSheet(); };

  /* ---------- Hidden analytics view: add #debug or ?debug=1 to the address ---------- */
  function debugSheet() {
    var rows = {};
    events.forEach(function (e) {
      if (!e.level) return;
      var r = rows[e.level] = rows[e.level] || { start: 0, clear: 0, fail: 0, hit: 0, hint: 0, stuck: 0 };
      if (e.e === 'level_start') r.start++; if (e.e === 'level_complete') r.clear++; if (e.e === 'level_fail') r.fail++;
      if (e.e === 'collision') r.hit++; if (e.e === 'hint_used') r.hint++; if (e.e === 'stuck') r.stuck++;
    });
    var table = '<table><tr><th>Level</th><th>Starts</th><th>Clears</th><th>Fails</th><th>Hits</th><th>Hints</th><th>Stuck</th></tr>' + Object.keys(rows).map(function (k) {
      var r = rows[k]; return '<tr><td>' + k + '</td><td>' + r.start + '</td><td>' + r.clear + '</td><td>' + r.fail + '</td><td>' + r.hit + '</td><td>' + r.hint + '</td><td>' + r.stuck + '</td></tr>';
    }).join('') + '</table>';
    var recent = events.slice(-40).reverse().map(function (e) { return JSON.stringify(e); }).join('\n');
    var s = sheet('<div id="debug" style="display:grid;gap:14px"><div class="row"><h2>Analytics</h2><button class="close" id="x" aria-label="Close">×</button></div><p>Stored in this browser only.</p>' + '<div style="overflow-x:auto">' + table + '</div><pre></pre><button class="secondary" id="wipe">Clear events and progress</button></div>');
    s.querySelector('pre').textContent = recent;
    s.querySelector('#x').onclick = closeSheet;
    s.querySelector('#wipe').onclick = function () {
      events = []; progress = { last: { set: 'calm', index: 0 }, done: {}, perfect: {}, best: {}, endlessBy: {}, endlessOpts: { hard: false, timed: false }, daily: null };
      save('unwind.events', events); save('unwind.progress2', progress); openLevel('calm', 0);
    };
  }

  window.addEventListener('resize', function () { layout(); });
  window.addEventListener('hashchange', function () { if (location.hash === '#debug') debugSheet(); });
  /*__GUIDE_UI__*/
  /*__GUIDE2_UI__*/
  /*__GUIDE3_UI__*/
  /*TEST-HOOK-START*/
  // Small test hook: reports where to tap on screen, and jumps between boards.
  window.unwindTest = {
    colorsNow: function () { return { name: colors.name, ink: colors.ink, dark: isDark(colors), compass: colors.compass, twins: colors.twins, hint: colors.hint }; },
    tutorial: function (k) { showTutorial([].concat(k), 0, false); },
    guide: function () { return guide ? { phase: guide.G.phase, round: guide.G.round, boat: guide.G.boat, lives: guide.G.lives, flares: guide.G.flares, ended: guide.G.ended, cover: guide.cover, busy: performance.now() < guide.busyUntil, catchable: Gd.catchable(guide.G), n: guide.G.n, c: guide.G.c, hard: guide.G.hard, wind: guide.G.wind, sail: guide.G.sail, lit: guide.G.lit.length, lampOut: guide.G.lampOut, canWait: Gd.canWait(guide.G) } : null; },
    guideOpen: function (o) { openGuide(o); },
    onlineJoin: function (code) { joinOnline(code, function () {}); },
    guideAct: function (a) { guideAct(a); },
    g3: function () { return g3 ? { phase: g3.G.phase, turn: g3.G.turn, boat: g3.G.boat, lives: g3.G.lives, ended: g3.G.ended, got: g3.G.got, n: g3.G.n, c: g3.G.c, marks: Object.keys(g3.G.marks).length, plan: g3.G.plan, role: g3.role, left: g3.until ? Math.round(g3.until - performance.now()) : 0, grid: g3.G.grid } : null; },
    g3Act: function (a) { g3Send(a); },
    overscreen: overscreen,
    g3As: function (r) { g3.role = r; g3RoleClass(); g3Hud(); },
    onlineHome: function () { onlineSheet('home'); },
    glSolo: function () { openGuide3Local(GL_STORY, glIndex(), true); },
    glOnline: function () { glOnline(); },
    glLocal: function () { openGuide3Local(GL_STORY, glIndex()); },
    g3Menu: function () { guide3Menu(); },
    glFilm: function (k) { glFilm(k, function () {}); },
    glMessage: function () { glMessage(function () {}); },
    g3Win: function () { if (!g3) return false; g3.G.ended = 'won'; g3End(); return true; },
    g3Info: function () { return g3 ? { n: g3.G.n, hard: !!g3.opts.hard, size: g3.opts.size, local: !!g3.local, bu: g3.bu } : null; },
    g3Cam: function () { if (!g3) return null; var c = g3Cam(), r = g3El().querySelector('canvas').getBoundingClientRect(); return { cs: c.cs, ox: c.ox + r.left, oy: c.oy + r.top }; },
    g3Toys: function () { return g3.toyBox; },
    g3Raw: function () { return g3 ? g3.G : null; },
    g3Winds: function () { return g3 ? g3.G.winds : null; },
    g3Traps: function () { return g3 ? g3.G.traps : null; },
    g3Plan: function (p) { g3.plan = p; g3Hud(); },
    // The wave that brings the boat closest to home by sailing distance (for tests).
    guideBest: function () {
      var G = guide.G, n = G.n, dist = [], q = [], i;
      for (i = 0; i < n * n; i++) dist.push(-1);
      for (var y = G.c - 1; y <= G.c + 1; y++) for (var x = G.c - 1; x <= G.c + 1; x++) if (x !== G.c || y !== G.c) { dist[y * n + x] = 0; q.push([x, y]); }
      for (i = 0; i < q.length; i++) for (var k = 0; k < 4; k++) { var nx = q[i][0] + Gd.DX[k], ny = q[i][1] + Gd.DY[k]; if (!Gd.inside(G, nx, ny) || dist[ny * n + nx] >= 0) continue; var tt = G.grid[ny * n + nx]; if (tt !== 0 && tt !== 3) continue; dist[ny * n + nx] = dist[q[i][1] * n + q[i][0]] + 1; q.push([nx, ny]); }
      var here = dist[G.boat.y * n + G.boat.x], best = null, bv = here;
      Gd.catchable(G).forEach(function (w) { var st = Math.max(1, Gd.stepsFor(G, w.dir)), tx = G.boat.x + Gd.DX[w.dir] * st, ty = G.boat.y + Gd.DY[w.dir] * st; if (!Gd.inside(G, tx, ty)) return; var v = dist[ty * n + tx]; if (v >= 0 && v < bv && Gd.serpentAt(G, tx, ty) < 0) { bv = v; best = w; } });
      return best && G.hard && Gd.stepsFor(G, best.dir) === 0 ? { sail: true } : best;
    },
    guideUncover: function () { if (guide && guide.cover) guideCover(false); },
    guidePeek: function (v) { if (guide) { guide.peek = v; guideHud(); } },
    // Draws a row of birds at fixed moments of the flap onto a fresh canvas and returns it as an image.
    birdFrames: function (n) {
      var cv = document.createElement('canvas'), keep = ctx; cv.width = 120 * n; cv.height = 130; ctx = cv.getContext('2d');
      ctx.fillStyle = '#f3e6e0'; ctx.fillRect(0, 0, cv.width, cv.height);
      for (var i = 0; i < n; i++) drawBird(60 + i * 120, 70, 70, '#3d8bf2', 1, true, i * 250 / n);
      var url = cv.toDataURL(); ctx = keep; return url;
    },
    flyaway: function (k, dir) { specialFxAdd({ kind: 'flyaway', b: curIdx(), x0: vw * 0.7, y0: vh * 0.5, dir: dir === undefined ? 1 : dir, color: '#3d8bf2', start: performance.now(), dur: 2400, pattern: k }); },
    boardMap: function () { var e = $('boardMap'); return e.hidden ? null : e.getBoundingClientRect().toJSON(); },
    tap: function (id) { onTap(id); },
    linked: function (id) { return stillLinked(current.level.arrows[id]); },
    point: function (id) {
      var c = current.level.arrows[id].cells[0];
      if (cam) { cam.anim = null; cam.zoom = null; cam.settling = false; cam.free = false; cam.cx = c[0] + 0.5; cam.cy = c[1] + 0.5; applyCam(); }
      return px(c);
    },
    solve: function () { return current.level.solution && !state.launches ? current.level.solution : E.solve(current.level, state, 800000).sequence; },
    cam: function () { return cam && { ox: ox, oy: oy, settling: !!cam.settling, zooming: !!cam.zoom, cs: cs, cx: cam.cx, cy: cam.cy, fit: fitCs, w: current.level.w, h: current.level.h, n: current.level.arrows.length }; },
    snapshot: function () { return { id: current.id, launches: state.launches, lives: state.lives, won: E.isWon(state), stuck: E.isStuck(current.level, state), hint: hintArrow, timeLeft: timeLeft, sheet: !!$('sheetHost').firstChild }; },
    arrows: function () { return current.level.arrows; },
    rawState: function () { return state; },
    rawLevel: function () { return current.level; },
    hints: function (v) { CHALLENGE_HINTS = v; refresh(); },
    hintAim: function () { return aim ? aim.hint : undefined; },
    dbgHint: function () { return { mode: current.mode, coop: !!current.coop, rc: roomChallenge(), left: hintsLeft, ended: ended, busy: busy(), goal: current.goal, online: coop && coop.online, hidden: $('bHint').hidden }; },
    open: function (set, i) { openLevel(set, i); },
    challenge: function (i) { openChallenge(i); },
    perfectMove: function () {
      var l = current.level, cp = function () { return { removed: state.removed.slice(), launches: state.launches, lives: null, history: [], snaps: [], frozen: {}, burning: {}, ghostFlip: state.ghostFlip || 0, arrowsRef: l.arrows, props: [] }; };
      var ms = E.legalMoves(l, state);
      for (var i = 0; i < ms.length; i++) { var T = cp(), r = E.tap(l, T, ms[i]); if (r.ok && !(r.triggered || []).some(function (x) { return !x.ok; }) && (E.isWon(T) || E.perfectRun(l, 12, T))) return ms[i]; }
      return -1;
    },
    stateNow: function () { return state; },
    levelNow: function () { return current && current.level; },
    setTime: function (ms) { timeLeft = ms; },
    counts: function () { var o = {}; Object.keys(SETS).forEach(function (k) { o[k] = SETS[k].length; }); return o; },
    legal: function () { return E.legalMoves(current.level, state); },
    nextMove: function () {
      var l = current.level, sol = E.solve(l, state, 400000), legal = E.legalMoves(l, state), hits = E.iceHits(l, state);
      if (sol.solved && sol.sequence.length && legal.indexOf(sol.sequence[0]) >= 0) return sol.sequence[0];
      if (hits.length) return hits[0];
      return legal.length ? legal[0] : -1;
    },
    rewind: function () { $('bRewind').click(); },
    seasonInfo: function () { return { hintAmt: lastHintAmt, frozen: Object.keys(state.frozen).length, burning: Object.keys(state.burning).filter(function (k) { return state.burning[k] > state.launches; }).length, flowersLeft: current.level.flowers ? Math.max(0, current.level.flowers.length - state.launches) : null, beeIndex: bee ? bee.index : null, rotating: current.level.arrows.filter(function (a) { return a.rot; }).length, windAt: windAt, theme: M.THEMES[wantedTheme()].name, badge: $('seasonBadge').textContent, title: $('where').textContent }; },
    setFrozen: function (id) { state.frozen[id] = state.launches + 3; refresh(); },
    levelInfo: function () { var l = current.level; return { effects: E.effectsOf(l), scene: activeScene, season: l.season, seed: l.seed, big: !!l.big, w: l.w, h: l.h, lives: state.lives, limit: l.timeLimit || null, guarantee: l.guaranteeAt, flowers: (l.flowers || []).length }; },
    openEndless: function () { openEndless(true); },
    pops: function () { return popCount; },
    coop: function () { return coop; },
    coopSwitch: function (i) { coopSwitch(i); },
    openCoop: function (seed, big) { loadingSync = true; try { openCoop(seed, big); } finally { loadingSync = false; } }, openCoopTutorial: openCoopTutorial, lobby: function () { return lobby; }, openLobby: function () { lobby = null; lobbySheet(); }, openOnline: function (sc) { onlineSheet(sc || 'home'); }, netDrop: function () { if (net.ws) net.ws.close(); }, netSilence: function () { clearInterval(net.ping); net.leaving = true; }, netState: function () { return { ready: net.ws && net.ws.readyState, retries: net.retries, leaving: net.leaving, code: net.code, gameReady: net.ready, pending: (net.pending || []).length }; },
    follow: function (v, m) { playPrefs.follow = v; playPrefs.followMatch = m === undefined ? v : m; },
    ghost: function () { return document.querySelectorAll('.boardfade').length; },
    tuneOn: function () { return !!tuneBus; },
    sideline: function (n) { return document.querySelectorAll('.pitchfx').length; },
    cycle: function () { return { i: bgCycle.i, gap: bgCycle.gapUntil, on: cycleOn(), bar: musicBar, playing: playingTheme, want: wantedTheme(), bg: shownBackground(), season: $('seasonBg').getAttribute('data-season'), color: colors.name }; },
    cycleFinishSong: function () { if (ac) { musicBar = 1e6; nextBarAt = 0; } bgCycle.endAt = 0; },
    levels: function () { return audioPrefs; },
    records: function () { return progress.records || {}; },
    theme: function () { return audioPrefs.theme; },
    perfBoard: function (scale, effects, hard) { var o = endlessOpts(), saved = JSON.stringify(o); o.scale = scale; o.effectList = effects; o.effectRandom = false; o.hard = !!hard; o.timed = false; openEndless(true); progress.endlessOpts = JSON.parse(saved); },
    frameLoad: function () { return { flights: flights.length, embers: embers.length }; },
    burnAll: function () { var l = current.level, n = 0; for (var k = 0; k < l.w * l.h && n < 5; k++) { var o = l.grid[k]; if (o === -1 || state.removed[o]) { state.burning[k] = state.launches + 3; n++; } } return n; },
    firePath: function () { var l = current.level; for (var i = 0; i < l.arrows.length; i++) { var a = l.arrows[i]; if (state.removed[a.id]) continue; var c = E.check(l, state, a); if (c.fire) return a.id; } return -1; },
    iceHitFor: function () { return E.iceHits(current.level, state); },
    music: M,
    audio: function () {
      var rms = 0;
      if (analyser) { var d = new Float32Array(analyser.fftSize); analyser.getFloatTimeDomainData(d); d.forEach(function (v) { rms += v * v; }); rms = Math.sqrt(rms / d.length); }
      return { state: ac && ac.state, playing: playingTheme >= 0 ? M.THEMES[playingTheme].name : null, rms: rms, duck: duckBus ? duckBus.gain.value : null, jingle: !!jingleBus };
    },
    tuneMoves: function () { return tune; },
    noteFor: noteFor,
    compose: function (moves, seed) { return composeTune(moves || tune, seed === undefined ? tuneSeed(current) : seed); },
    hintAge: function () { return performance.now() - hintStart; },
    hintAmt: function () { return lastHintAmt; },
    win: function () { return null; },
    boarding: function (i) { loadingSync = true; try { openBoarding(i); } finally { loadingSync = false; } },
    poem: function (line) { loadingSync = true; try { openPoem(line, 0); } finally { loadingSync = false; } },
    g2State: function () { return g2 ? JSON.parse(JSON.stringify(g2.G)) : null; },
    g2: function () { return g2 ? { boat: g2.G.boat, round: g2.G.round, lives: g2.G.lives, oil: g2.G.oil, ended: g2.G.ended, buoys: g2.G.buoys, report: g2.G.report, n: g2.G.n } : null; },
    g2Act: function (a) { g2Act(a); },
    boardingList: function () { return BOARDING.map(function (b) { return b.special || ''; }); },
    sp: function () { if (current && current.mode === 'poem') return { kind: 'poem', idx: 0, line: current.line, busy: busy(), ended: ended, lives: state.lives, undo: poemUndo.length, props: [(state.props || []).map(function (p) { return p.kind + p.id + '@' + p.x + ',' + p.y; })], removed: [state.removed.filter(Boolean).length + '/' + state.removed.length], sheet: !!$('sheetHost').firstChild, caption: $('caption').textContent };
      return coop && { kind: coop.room.kind, key: coop.room.key, kick: coop.room.kicks ? coop.room.kicks.indexOf(coop.room.kick) : -1, idx: coop.idx, n: coop.n, poemDone: coop.poemDone, busy: busy(), ended: ended, lives: state.lives, loaded: state.loaded, aim: !!aim, props: coop.boards.map(function (B) { return (B.state.props || []).map(function (p) { return p.kind + p.id + '@' + p.x + ',' + p.y + (p.loaded ? 'L' : ''); }); }), removed: coop.boards.map(function (B) { return B.state.removed.filter(Boolean).length + '/' + B.state.removed.length; }), sheet: !!$('sheetHost').firstChild, caption: $('caption').textContent }; },
    slingPoint: function (d) { var L = current.level, p = px([L.sling.x, L.sling.y]); if (d !== undefined) { p.x += E.DX[d] * cs * 0.95; p.y += E.DY[d] * cs * 0.95; } return p; },
    arrowPoint: function (id) { var a = current.level.arrows[id]; return px(a.cells[a.cells.length - 1]); }
  };

  /*TEST-HOOK-END*/
  window.UnwindI18n.start();
  window.UnwindI18n.setLang(window.UnwindI18n.lang());
  track('session_start', {});
  var last = progress.last || { set: 'calm', index: 0 };
  holdTutorials = true;
  // A numbered level waits behind the menu; Continue then opens the real last game, if that was of another kind.
  var lastGame = progress.lastGame;
  openLevel(SETS[last.set] ? last.set : 'calm', Math.min(last.index || 0, (SETS[last.set] || SETS.calm).length - 1));
  if (lastGame && lastGame.k && lastGame.k !== 'level') { rememberGame(lastGame); resumeLater = !!resumeName(); }
  // Browsers, especially on phones, only allow sound after a tap, so the first tap starts the music.
  (function () {
    startMenu();
    // The intro plays every time the game starts.
    // Temporary until release: a "Tap to begin" screen first, so the intro starts with its music.
    if (!window.UNWIND_NO_INTRO && !/[?&]nointro=1/.test(location.search)) tapToBegin(function () { playIntro(); });
  })();
  requestAnimationFrame(frame);
  if (window.ResizeObserver) new ResizeObserver(layout).observe(document.body);
  if (location.hash === '#debug' || /[?&]debug=1/.test(location.search)) debugSheet();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
})();
