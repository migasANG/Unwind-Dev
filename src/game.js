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
  var DEMO_TABS = ['poems', 'online', 'boarding'], DEMO_CHALLENGES = 3;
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
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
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
  var CYCLE = ['0', '1', '2', '3', '4', 'coast', 'winter', 'spring', 'summer', 'autumn', 'winter-alt', 'spring-alt', 'summer-alt', 'autumn-alt'], CYCLE_GAP = 2000;
  var bgCycle = { i: 0, gapUntil: 0, endAt: 0 };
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
  function resetCycle() { bgCycle.i = 0; bgCycle.gapUntil = 0; playingTheme = -1; bgCycle.endAt = performance.now() + M.patternSeconds(CHAPTERS[0].music) * 1000; }
  function cycleTick() {
    if (!cycleOn()) return;
    var now = performance.now();
    if (bgCycle.gapUntil) {
      if (now >= bgCycle.gapUntil) { bgCycle.gapUntil = 0; startCycleSection(); musicTick(); }
      return;
    }
    var songDriven = ac && ac.state === 'running' && audioPrefs.music && audioPrefs.theme === 'auto' && playingTheme === wantedTheme();
    // The scene gets ready just before the song's last bar is over, so the fade fills the whole gap.
    var finished = songDriven ? musicBar >= M.patternBars(playingTheme) && ac.currentTime >= nextBarAt - 0.25 : now >= bgCycle.endAt;
    if (!finished) return;
    bgCycle.i = (bgCycle.i + 1) % CYCLE.length;
    bgCycle.gapUntil = now + CYCLE_GAP + (songDriven ? 250 : 0);
    nextFade = CYCLE_GAP - 100;
    applyBackgroundNow();
    track('background_cycle', { to: CYCLE[bgCycle.i] });
  }
  setInterval(cycleTick, 150);
  function seasonSound(fn) { if (!audioPrefs.sound) return; var c = audio(); if (c) M[fn](c, sfxBus, c.currentTime + 0.01); }
  function musicTick() {
    if (!ac || ac.state !== 'running' || !audioPrefs.music) return;
    // The intro has its own piece, written to its length; the themes wait until it ends.
    if (introMusic) return;
    var want = wantedTheme(), cycling = cycleOn() && audioPrefs.theme === 'auto';
    // Open Water's rotation: silent during the gap, and nothing plays past the end of the song.
    if (cycling && (bgCycle.gapUntil || (want === playingTheme && musicBar >= M.patternBars(playingTheme)))) return;
    if (want !== playingTheme) {
      // Fade the old theme out at once, including notes already queued, and start the new one straight away.
      if (sectionBus) {
        var old = sectionBus;
        old.gain.cancelScheduledValues(ac.currentTime);
        old.gain.setTargetAtTime(0, ac.currentTime, 0.18);
        setTimeout(function () { try { old.disconnect(); } catch (e) {} }, 1500);
      }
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
  var SAMPLES = { rescued: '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AgAFAAYAEQAZAAUA9P/+/wMA7f/q/wYAAwD3//j/+P/9//3/+/8GABEADgAWAB0AEQAFAPT/6f/t/+n/5v/y/wIAFgAWAAMABgAMAAUA+P8CAP7/7//6/wAA9//4/wMABQADAAMA/f/4/wMADAACAAYAAgD7//3//v8DABEACwD9//7//f8DAP3//v8DAPv/9//3//r/+v/6//v/AgAFAAgABQAAAP7/AgADAAUABgAFAAYA/v/3//f/9//+//3//v8GAAYACAAIAAgAAAD+/wAA/f/6//v/+v/4/wAAAwACAP7//f8AAAUABQADAAkACQAGAAMA+//1//T/9//7//3/AgAGAAMABQAFAAIA/v8AAAMA/v/9/wAAAAD+/wIAAwACAAAA+//6/wAAAwACAAIA/v/9//7/AAADAAYABQAAAP7//v8CAAAAAAADAAAA+v/7//7/AAD+//7/AgADAAIAAgAAAP7/AAACAAMABQADAAIAAgD9//v/+v/9//7//v8CAAMABQADAAIAAAD+/wAA/v/+/wAA/v/9/wAAAgACAAIA/v/+/wIAAgD+/wIAAgACAAMAAgD+//7//v/+//7/AAACAAIAAAACAP7//f/+/wAAAgAAAAIAAgACAAAAAgACAP7//f/+/wIAAAD+//7/AAAAAAAAAAACAAAAAgACAAAAAAAAAAAAAAAAAAAA/v8AAAAAAAAAAAIAAgAAAP7/AAD+/wAAAAAAAAAAAAAAAAAAAAAAAP7/AAAAAAAAAAAAAAAAAAACAAIAAAAAAP7//v8AAAAAAgAAAAAA/v/+//7/AAAAAAAAAAAAAAAAAgACAAAAAAAAAAAAAAD+/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAAAAAAAAAAAAAAA/v8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+//7//v/+//7/AAACAAIAAgACAAIAAgAAAAAA/v8AAAIAAAD+//7//v8CAAIAAAD+//7//v/+//7//f/+/wAAAgACAAIAAgACAAIAAgAAAAIAAAAAAP7/AAACAAAAAAAAAP7//v/+/wAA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EwDAANYBrwFM/zT8fftf/mMCJwQaA3EB2QDKABYAqf5m/RX9rf2z/oz/DABBAHAArgC/AIcAFADF/zkATAHlAZYBugAdACUAPgDI/xD/wv46//D/FwCu/1b/av+a/6b/nf+h/8X/DgBJAFEAMgATABoAOwBUAFEAPgA+AG4AmAB8ADsAEQD9//X/7f/O/6n/mv+Y/67/3P8GABQABQDn/8r/rv+g/6//y//p/xcATABsAG4AXwA+AC4ALgAfAA4A+//v//j/BQD7/+T/v/+d/5L/r//m/wkAMABRAGMAZQBPACgACAD9//T/4//O/8f/x//K/83/yP/E/8r/6v8JABwAIgArAEQAXQBXADMACQD7/xAAIgAdAPr/wv+d/6n/4f8LABYACwD+/wMACQD9/+3/9f8IABwAEQDt/97/7/8TACUAGgD4/+n/+v8TACIAFwD1/9z/5P/9/xcAHAARAAAA+P/6//f/7P/f/9//6f/3/wYAFAAyAEwAMwDf/5D/jf/m/18ApACBABcAtP+a/7//7/8OAAsA9f/1/wUA/f/V/67/tP/y/0YAcQBjADMAEAAJAA4AAgDq/97/3//w/wIAAAD4//L/8v/6//v/9//0//3/CQAOAAgA+P/t/+3/9/8FAAkAAwACAAwAFwAaABMABQD7//f/+P/9//3/9//3//7/BgAMAAwAAAD0//D/+P8AAAIAAwAIAAgABQD9//T/8v/6/wMACwAQAA4AAwDy/+b/4f/q//7/FAAfAB8AFAAAAO//6v/0/wYAGQAcABEA/v/w/+//9f/7//7//f/7//3//v/6//L/8v/4/wMADAAOAAsACAAJAAkABgD9//f/9//+/wYACQAFAAAA+//7//3//v/+/wAAAAACAAAA+//4//j/+//+/wIAAgACAAMABQAGAAUAAwACAP7//v/+/wIAAwAFAAMAAAD9//r/+v/7//3/AAADAAMAAAAAAP7//v8CAAMAAgACAAIAAgACAAAA/v/+//7//v/+//7//v8AAAIAAAAAAAAAAAAAAAAAAgACAAIAAAAAAAAA/v/9//3//v8AAAIAAAAAAAAAAAACAAIAAAAAAAAAAgACAAIAAAAAAAAAAAAAAAAA/v/+//7/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAgACAAIAAAAAAAAAAAAAAAAAAgACAAAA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AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==', shot: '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' };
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

  function openLevel(set, index) {
    var list = SETS[set], info = SET_INFO[set], lvl = list[index];
    progress.last = { set: set, index: index }; save('unwind.progress2', progress);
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
  function backgroundChoice() { var b = endlessOpts().background; return b === 'canyon' ? 'prison' : b || 'default'; }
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
    applySeason(next);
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
    var group = function (list, label, extra) { return '<div class="sizes bgs ' + (cls || '') + extra + '" role="group" aria-label="' + label + '">' + list.map(function (x) { return '<button data-bg="' + x[0] + '" aria-pressed="' + (backgroundChoice() === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>'; };
    return group(BACKGROUNDS, 'Background', '') + '<h3 class="bgsecret">Secret Backgrounds</h3>' + group(SECRET_BACKGROUNDS, 'Secret Backgrounds', ' secret');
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
  function focusBackground() {
    closeSheet();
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
      ['pointerdown', 'keydown'].forEach(function (t) { document.removeEventListener(t, back, true); });
      // Swallow the click that follows this tap, so it does not reach the board.
      var eat = function (ev) { ev.stopPropagation(); ev.preventDefault(); document.removeEventListener('click', eat, true); };
      document.addEventListener('click', eat, true); setTimeout(function () { document.removeEventListener('click', eat, true); }, 500);
    };
    setTimeout(function () { ['pointerdown', 'keydown'].forEach(function (t) { document.addEventListener(t, back, true); }); }, 250);
    track('background_focus', {});
  }
  function backgroundSheet() {
    // Focusing works everywhere; choosing a background only where the backgrounds rotate.
    var pick = rotating();
    var s = sheet('<div class="row"><h2>Background</h2><button class="close" id="x" aria-label="Close">×</button></div>' +
      '<button class="bgfocusbtn" id="bgFocus" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5"/><circle cx="12" cy="12" r="3.2"/></svg>Focus background</button>' +
      '<p class="note">Hides everything but the background, so you can enjoy it. Tap anywhere to come back.</p>' +
      (pick ? '<p class="note" data-bgnote="Change it any time. Your board stays as it is.">' + bgNote('Change it any time. Your board stays as it is.') + '</p>' + backgroundButtons('inlevel') : ''));
    s.querySelector('#x').onclick = closeSheet;
    s.querySelector('#bgFocus').onclick = focusBackground;
    if (pick) wireBackgrounds(s, function () { if (backgroundChoice() === 'default') { bgCycle.gapUntil = 0; startCycleSection(); } applyBackgroundNow(); refresh(); });
  }
  function endlessOpts() {
    var o = progress.endlessOpts || { hard: false, timed: false };
    // Demo: Moonlight's Shine and linked boards (with their cross-board arrows) are full-game only.
    if (DEMO && (o.moon || (o.boards || 1) > 1)) { o = Object.assign({}, o, { moon: false, boards: 1 }); progress.endlessOpts = o; }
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
    { set: 'hostage', title: 'Hostages 1', caption: 'A hostage arrow: every arrow you launch on the other board counts it down. Free it and launch it before it reaches 0.', spec: { n: 2, w: 5, h: 6, minLen: 2, maxLen: 4, depth: 4, twins: 0, mirrors: 1, noSnipers: true, noTwins: true, hostages: 1, hostageSlack: 4, lives: 5 } },
    { set: 'hostage', title: 'Hostages 2', caption: 'Two hostages, one on each board. Moves on a hostage\u2019s own board are free.', spec: { n: 2, w: 6, h: 7, minLen: 2, maxLen: 5, depth: 5, twins: 1, mirrors: 1, noSnipers: true, hostages: 2, hostageSlack: 3, lives: 5 } },
    { set: 'hostage', title: 'Hostages 3', caption: 'Four boards, with a codelock and an envelope in the way. Rescue them both.', spec: { n: 4, w: 5, h: 6, minLen: 2, maxLen: 4, depth: 4, twins: 0, mirrors: 1, noSnipers: true, couriers: 1, envelopes: 1, hostages: 2, hostageSlack: 3, lives: 6 } },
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
    { set: 'hostage', title: 'Hostages 4', caption: 'Two hostages on bigger boards. Rescue the one with less time first.', spec: { n: 4, w: 6, h: 7, minLen: 2, maxLen: 5, depth: 5, twins: 0, mirrors: 1, noSnipers: true, hostages: 2, hostageSlack: 3, lives: 6 } },
    { set: 'hostage', title: 'Hostages 5', caption: 'Hostages behind codelocks: the code has to come from another board first.', spec: { n: 4, w: 6, h: 8, minLen: 2, maxLen: 5, depth: 6, twins: 1, mirrors: 1, noSnipers: true, couriers: 2, hostages: 2, hostageSlack: 2, lives: 6 } },
    { set: 'hostage', title: 'Hostages 6', caption: 'Three hostages on four big boards, with portals and envelopes in the way.', spec: { n: 4, w: 7, h: 8, minLen: 2, maxLen: 6, depth: 6, twins: 1, mirrors: 1, noSnipers: true, portals: 2, envelopes: 2, couriers: 1, hostages: 3, hostageSlack: 2, lives: 7 } },
    { set: 'match', title: 'Matchday 6', special: 'fb6', caption: 'Long-range tacklers. The one you need can be several boards away from the defender, or from the ball.' }
  ];
  var BOARDING_SETS = [['', 'Double Trouble', 'Solo levels on several boards at once. You play every board, and each one only has arrows that stay on their own board.'],
    ['twin', 'Twin-Linked', 'Twin-Linked arrows leave together with their twins on the other boards, so every path must be clear. The +number shows how many other boards have its twins.'],
    ['sniper', 'Snipers', 'A sniper arrow flies on to the next board and knocks out the first arrow it hits there. The hit does not count as a move.'],
    ['portal', 'Portal Arrows', 'A portal arrow does not leave for good: a portal opens, and it comes out of another one on the next board, and on the next, for as long as boards lie in its way. Its way must be clear on all of them. Blocked anywhere, it comes all the way back.'],
    ['lock', 'Codelocks', 'A code arrow carries the code to a padlock on another board. Send it, and that lock opens at once.'],
    ['mail', 'Envelopes', 'An envelope arrow posts a letter to another board. Tap the envelope, or bump an arrow into it, and the arrow hidden inside comes out.'],
    ['hostage', 'Hostages', 'A hostage arrow counts down every time you launch an arrow by hand on another board. Free it and launch it before it reaches 0, or it is lost and costs a life.'],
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
  var DEMO_LOCK_TEXT = 'This is part of the full game. The demo has Calm, Trials, Seasons, Open Waters, the Daily puzzle and the first Golden ticket challenges.';
  function demoLockBox() { return '<div class="lockbox demolock" role="note"><b>Full game only</b><span>' + DEMO_LOCK_TEXT + '</span></div>'; }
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
  var SET_TUTORIALS = { twin: ['twinshared', 'Twin-Linked arrows', 'A short animated example.'], sniper: ['sniper', 'Sniper arrows', 'A short animated example.'], portal: ['portal', 'Portal arrows', 'A short animated example.'], lock: ['courier', 'Codelock arrows', 'A short animated example.'], mail: ['envelope', 'Envelope arrows', 'A short animated example.'], hostage: ['hostage', 'Hostage arrows', 'A short animated example.'] };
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
      if (f.trip ? !f.trip.done : now < f.hitAt) { setStroke(f.color, Math.max(3, cs * 0.17), 1); var res = strokeWindow(f.pts, 0, f.len); chevron(res.end, res.tan, cs * 0.24); }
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
    { goal: 'hostage', name: 'Hostage Rescue', note: 'Several boards, and hostage arrows on them. Every arrow you launch by hand on one board counts down the hostages on the others (sniper hits and trigger-happy reactions are not moves). Launch each hostage before its count reaches 0. The moment the last one is free, you win. Lose one and the challenge is over.', caption: 'Challenge: rescue every hostage before its count runs out.' },
    { goal: 'snipe', name: 'Counter-Snipe', note: 'Here the hostages are your targets. They are tied up and cannot be launched: take each one out with a sniper shot from another board before its count reaches 0 and it gets away. Clear the arrows in the shot\u2019s way first: a shot that lands on a hostage\u2019s board and misses loses the challenge. From level 3 on there are four boards and several hostages. Two lives.', caption: 'Challenge: take every hostage out with a sniper shot before its count runs out.' },
    { goal: 'red', name: 'Red Card Rush', note: 'Send off all the red card arrows before they expire', caption: 'Send off all the red card arrows before they expire' }
  ];
  function challengeGroup(c) { return CHALLENGE_GROUPS.filter(function (g) { return g.goal === c.goal; })[0]; }
  function openChallenge(i) {
    if (!demoChallengeOk(i)) { demoLocked(function () { levelsSheet('extra'); }); return; }
    var c = CHALLENGES[i];
    if (!c) { levelsSheet('extra'); return; }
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
    // Hostage Rescue is won the moment the last hostage is free; the other arrows can stay.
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
        setCaption('Every hostage is safe!');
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
    playSample('shot', 2.8, 0.05); buzz(60);
    overscreen('bang', { title: lost.length > 1 ? 'HOSTAGES LOST' : 'HOSTAGE LOST', sub: 'Board ' + lost.map(function (h) { return h[0] + 1; }).join(' & ') });
    collisions++;
    if (current.mode === 'challenge') { ended = true; setTimeout(function () { ended = false; finish(false, 'hostage'); }, 4000); return; }
    if (state.lives !== null) {
      state.lives = Math.max(0, state.lives - 1);
      coopSyncLives();
      if (state.lives <= 0) { setTimeout(function () { if (!ended) finish(false, 'lives'); }, 4000); return; }
    }
    setCaption(lost.length > 1 ? 'Two hostages were lost.' : 'A hostage on board ' + (lost[0][0] + 1) + ' was lost.');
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
        // The radio line plays for every rescued hostage.
        var left = 0;
        coop.boards.forEach(function (Q, q) { Q.level.arrows.forEach(function (x) { if (x.hostage && !sts[q].removed[x.id]) left++; }); });
        if (current.goal === 'snipe') { playSample('shot', 2.8, 0.05); overscreen('bang', { title: T0('TARGET DOWN'), sub: '', short: true }); setCaption('Target down!'); if (current.mode === 'challenge') setTimeout(challengeCheck, 2950); return; }
        playSample('rescued', 3.2, 0.25); duckFor(2.2, 0.2);
        setCaption(left ? 'Hostage rescued! ' + left + ' to go.' : 'Hostage rescued!');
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
      collisions++; setCaption('Missed! The shot never reached the hostage.'); buzz(40);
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
        var pc = colors === CHAPTERS[3] || colors === CHAPTERS[4] ? '#5fe0d0' : '#0f8a8a';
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
    coopZoomK += (want - coopZoomK) * (reduced ? 1 : 0.12);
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
  var VERSION = '0.9.0.51', BUILD = '2026.12.27-b56';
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
    var me = netPid(), fresh = !lobby || !lobby.online;
    if (fresh) lobby = { online: true, timers: [], pick: -1, status: '', askName: !load('unwind.onlineName', '') };
    var L = lobby, mine = null;
    // Guiding Light's newer rules live on both sides, so the room has to speak the same version.
    if (room.settings.mode === 'guide' && room.settings.gv !== 11) { netSend({ t: 'leave' }); netClose(); onlineError((room.version || 0) < 38 ? 'Guiding Light online needs the newest room server. It is being updated: try again a little later.' : 'That room was opened with an older version of the game. Ask the host to reload the page.'); return; }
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
    net.ready = false; net.pending = [];
    if ($('sheetHost').firstChild) closeSheet();
    var S = m.settings, me = netPid(), names = [], you = 0;
    m.seats.forEach(function (p) { names[p.seat] = p.name; if (p.pid === me) you = p.seat; });
    if (S.mode === 'guide' && S.gv === 11) {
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
    if (m.t === 'votes') { coop.votes = m; var vb = $('sheetHost').querySelector('#again'); if (vb) vb.textContent = 'Try again (' + m.count + '/' + m.total + ')'; return; }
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
    var gm = S.mode === 'guide', g3 = gm && S.gv === 11, crew = S.players > 2, gkind = S.mode !== 'guide' ? 'coop' : g3 ? 'guide3' : 'guide';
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
    var lvl = E.generate({ w: 7, h: 9, minLen: 2, maxLen: 6, depth: 7, twins: 1, compass: 1, trap: [0.05, 0.45] }, k, 40);
    E.prepare(lvl); lvl.hints = 0;
    // The daily puzzle has the rotating backgrounds and songs, like Open Waters.
    if (!rotating()) resetCycle();
    begin({ id: 'daily-' + k, mode: 'daily', level: lvl, title: "Today's puzzle", chapter: backgroundPalette(), sunY: 34, background: true });
  }
  function begin(c) {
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
  function applyChapter(ch, sunY) {
    var r = document.documentElement.style;
    r.setProperty('--ink', ch.ink); r.setProperty('--twin', ch.twin); r.setProperty('--compass', ch.compass);
    r.setProperty('--card', ch.card); r.setProperty('--sun', ch.sun); r.setProperty('--sky-a', ch.a); r.setProperty('--sky-b', ch.b);
    r.setProperty('--sun-y', sunY + '%');
    r.setProperty('color-scheme', 'light');
    r.setProperty('--gold-ink', ch === CHAPTERS[3] || ch === CHAPTERS[4] ? '#ffd23f' : '#a86a00');
    // Level marks: the pale moon only reads on dark cards, so light themes get a deeper blue and a deeper gold.
    var darkCard = ch === CHAPTERS[3] || ch === CHAPTERS[4];
    r.setProperty('--mark-moon', darkCard ? '#9fd8ff' : '#2f86d6'); r.setProperty('--mark-star', darkCard ? '#ffc21f' : '#f0a000');
    // Crossfade two gradient layers, since gradients themselves cannot transition.
    var show = $('sky2').style.opacity === '1' ? $('sky') : $('sky2'), hide = show.id === 'sky' ? $('sky2') : $('sky');
    show.style.background = 'linear-gradient(180deg,' + ch.a + ',' + ch.b + ')';
    show.style.opacity = '1'; hide.style.opacity = show.id === 'sky' ? '0' : '1';
    if (show.id === 'sky') $('sky2').style.opacity = '0';
    colors = ch;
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
    var dark = litMode || colors === CHAPTERS[3] || colors === CHAPTERS[4];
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
  /* Play your way, Colourful arrows: plain arrows get different colours, so arrows close together do not run into each
     other for the eye (visual crowding). The colours keep away from every colour an arrow type uses. Arrows with a
     symbol of their own keep the usual colour. */
  var VIS = { Dawn: ['#bb1cb5', '#001e00', '#1c560b', '#705e90', '#1f00b7'], Morning: ['#9c6f97', '#1f00b7', '#320100', '#6d0057', '#e50a7a'], Noon: ['#946283', '#2b2fd3', '#320100', '#6d0057', '#0e4b00'], Dusk: ['#64ee40', '#41f9c7', '#fcc3e8', '#fbfc30', '#c6e3ab'], Night: ['#139948', '#c849e4', '#1a83db', '#aa705b', '#b8b91c'], Winter: ['#c930c2', '#800953', '#320100', '#856c7c', '#1c560b'], Spring: ['#180b96', '#297d0f', '#6d0057', '#70637b', '#210730'], Summer: ['#890185', '#826c80', '#6f1a11', '#1f00b7', '#1c560b'], Coast: ['#139948', '#c849e4', '#1a83db', '#ab6d6c', '#b8b91c'], Autumn: ['#121176', '#6d0057', '#23424c', '#3f03c2', '#8a0700'] };
  function visPlain(a) { return a.kind === 'plain' && a.ghostPhase === undefined && !a.red && a.key === undefined && !a.isKey && !a.courier && !a.mail && !a.wait && !(a.sealFrom && lockShows(a, performance.now())) && a.coopGroup === undefined; }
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
  /* The effects an arrow shows, in the same order drawTraits draws their symbols, each with its own colour (effects
     without one of their own use the arrow's plain colour). Returns null unless at least two colours differ. */
  function sectionColors(a) {
    var dark = litMode || colors === CHAPTERS[3] || colors === CHAPTERS[4], left = state.launches, out = [];
    var plain = litMode ? (a.kind === 'compass' ? '#c9b5ff' : MOON_INKS[a.id % MOON_INKS.length]) : a.kind === 'compass' ? colors.compass : colors.ink;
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
  var turnStep = 0.11, lastTurn = 0;
  function settledCs(c, size) { return !!c && size < 26; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function frame(now) {
    requestAnimationFrame(frame);
    if (!current) return;
    if (trips.length) tickTrips(now);
    var dt = lastFrame ? Math.min(100, now - lastFrame) : 0; lastFrame = now;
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
      cam.cx += (cam.anim.cx - cam.cx) * 0.14; cam.cy += (cam.anim.cy - cam.cy) * 0.14;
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
      var isFrozen = state.frozen[a.id] !== undefined, burning = a.burnUntil && now < a.burnUntil;
      var burnT = burning && a.burn ? (now - a.burn.start) / a.burn.dur : 0;
      // The body turns red while it burns, then fades back.
      // Glowing hot at first, then briefly charred, then back to normal.
      var baseColor = burning ? (burnT < 0.1 ? mixColor(arrowColor(a), '#e8321a', burnT / 0.1) : burnT < 0.72 ? '#e8321a' : mixColor('#e8321a', arrowColor(a), (burnT - 0.72) / 0.28)) : isFrozen ? '#3f9fd8' : arrowColor(a);
      var color = amt && hinted[a.id] ? mixColor(baseColor, colors.hint, amt) : baseColor;
      var width = w * glow * (1 + amt * 0.75);
      var head = cs * (0.24 + amt * 0.1);
      var ghostForm = E.isGhost(state, a), carded = E.isRedCarded(state, a);
      var golden = !!(state.freed && state.freed[a.id]);
      // The golden arrow looks the same on every background and through every hint: bright gold with a dark rim.
      if (golden) { color = GOLDEN.body; alpha = 1; }
      if (carded && !amt) { color = mixColor(arrowColor(a), '#c8202f', 0.55); }
      var alpha = (ghostForm ? 0.3 + amt * 0.7 : isReady || isFrozen ? 1 : 0.62 + amt * 0.38) * f;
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
        setStroke(color, Math.max(1.5, cs * (0.05 + amt * 0.03)), (0.6 + amt * 0.4) * f * alpha);
        ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, 7); ctx.stroke();
        var show = a.vis === undefined ? (a.vis = target) : (a.vis += (target - a.vis) * turnStep);
        var rad = show * Math.PI / 180, ux = Math.sin(rad), uy = -Math.cos(rad), off = shift * cs;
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
      var layerKey = current.id + '|' + colors.name + '|' + flowersInLayer + '|' + (flowersInLayer && state.picked ? Object.keys(state.picked).length : 0);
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
        ctx.save(); ctx.shadowColor = arrowColor(a); ctx.shadowBlur = cs * (0.28 + 0.5 * Math.max(0, 1 - (now - (a.litAt || 0)) / 1100));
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
    var night = colors === CHAPTERS[3] || colors === CHAPTERS[4], ink = night ? '#ffd23f' : '#a86a00', size = Math.round(Math.max(22, Math.min(30, vw * 0.066)));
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
  var SCENE_MOVERS = '.drift,.flit,.twinkle,.crab,.wave,.sway,.squirrel,.sweep,.glowpulse,.fishj,.fring,.pdrift,.psmoke,.pglow,.pfall,.prise,.pflutter,.pbutter,.pbee,.pbird,.pfire,.pgust,.ptree,.pflag,.ppass,.xspin,.xband,.xcab,.xrocket,.xflash,.xglit,.xball,.xaway,.xqueue,.xvendor,.xguard,.xsniper,.xlaser,.xhop,.xflag,.xrope,.xgrip,.xsweep,.xbreathe,.xbob,.xboom';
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
    // Things to tap in the other scenes: the guard (100), the sniper (101), the slingshot (102).
    [[guardEl(), 100, 6], [sceneEl('prison', '.mover.xsniper'), 101, 4], [sceneEl('farm', '.mover.xband'), 102, 16]].forEach(function (q) {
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
    guardUntil = now + 4000; track('prison_guard', {});
    el.classList.add('awake'); bg.classList.add('guardup');
    [392, 587.33, 493.88].forEach(function (f, i) { pluck(f, i * 0.05, 0.08, 0.2); });
    if (!reduced) el.animate([{ transform: 'none' }, { transform: 'translateY(-17%) rotate(3deg)', offset: 0.18 }, { transform: 'translateY(2%) rotate(-2deg)', offset: 0.4 }, { transform: 'translateY(-4%) rotate(1deg)', offset: 0.6 }, { transform: 'none' }], { duration: 620, easing: 'ease-out' });
    // Heavy lids again: he sinks, and is gone.
    setTimeout(function () {
      if (!el.isConnected) { bg.classList.remove('guardup'); return; }
      var rest = function () { el.classList.remove('awake'); bg.classList.remove('guardup'); };
      [220, 164.81].forEach(function (f, i) { pluck(f, i * 0.16, 0.05, 0.5); });
      if (reduced) { rest(); return; }
      el.animate([{ transform: 'none' }, { transform: 'translateY(4%) rotate(-3deg)' }], { duration: 480, easing: 'ease-in' }).onfinish = function () { rest(); el.animate([{ transform: 'translateY(4%)' }, { transform: 'none' }], { duration: 500, easing: 'ease-out' }); };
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
  // his chair. The sniper looks up, sees nobody, and settles down again.
  var sniperUntil = 0;
  function sniperShot() {
    var el = sceneEl('prison', '.mover.xsniper'), bg = $('seasonBg'), now = performance.now(); if (!el || now < sniperUntil) return;
    sniperUntil = now + 4300; track('prison_sniper', {});
    bg.classList.add('fired');
    [92.5, 138.6, 73.4].forEach(function (f, i) { pluck(f, i * 0.012, 0.24, 0.16); }); pluck(1760, 0, 0.05, 0.05); pluck(1244.5, 0.2, 0.05, 0.35);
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
    if (!reduced) head.animate([{ transform: 'none', offset: 0 }, { transform: 'none', offset: 0.2 }, { transform: 'translate(4px,-12px)', offset: 0.32 }, { transform: 'translate(-2px,-12px)', offset: 0.5 }, { transform: 'translate(5px,-12px)', offset: 0.68 }, { transform: 'translate(4px,-12px)', offset: 0.82 }, { transform: 'none', offset: 1 }], { duration: 3000, easing: 'ease-in-out' });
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
    put(452, 338, 0);
    var step = function (t) {
      if (!el.isConnected) { if (bird) bird.remove(); return; }
      if (!t0) t0 = t; var u = t - t0, x, y;
      if (u < PULL + HOLD) { var e = Math.min(1, u / PULL); e = 1 - Math.pow(1 - e, 2.2); var shake = e > 0.8 ? Math.sin(u / 17) * 1.1 : 0; x = 452 + (PX - 452) * e + shake; y = 344 + (PY - 344) * e - shake; put(x + 5, y - 7, -38 * e); }
      else {
        // Let go: past the prongs and back again, ringing out.
        var v = (u - PULL - HOLD) / 1000, r = Math.exp(-6.5 * v) * Math.cos(v * 46); x = 452 + (PX - 452) * r; y = 344 + (PY - 344) * r;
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
  function flagPlay(i) {
    if (i >= 100) { (i === 100 ? guardWake : i === 101 ? sniperShot : slingPlay)(); return; }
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
    document.addEventListener('pointerdown', function (ev) { down = [ev.clientX, ev.clientY]; }, true);
    document.addEventListener('click', function (ev) {
      if ((activeScene !== 'pitch' && activeScene !== 'prison' && activeScene !== 'farm') || !down || Math.hypot(ev.clientX - down[0], ev.clientY - down[1]) > 12 || $('sheetHost').firstChild) return;
      if (ev.target.closest && ev.target.closest('button,a,input,select,label,.chip,#sheetHost')) return;
      var i = flagAt(ev.clientX, ev.clientY); if (i < 0) return;
      // An arrow under the finger is a move, not a flag.
      if (!document.body.classList.contains('bgfocus') && current && current.level && state && ev.target.id === 'board') { if (arrowAt(ev.clientX, ev.clientY) !== -1) return; }
      flagPlay(i);
    });
  })();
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
  }
  var bakeTimer = 0;
  window.addEventListener('resize', function () {
    clearTimeout(bakeTimer);
    bakeTimer = setTimeout(function () { var bg = $('seasonBg'), k = bg.getAttribute('data-season'); if (k && !bg.hidden) bakeScene(bg, k); }, 180);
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
    var spots = [[110, 556, 1, 0], [250, 520, -1, 2.6], [330, 612, 1, 5.0], [660, 548, -1, 5.3], [858, 528, 1, 8.1], [905, 642, -1, 10.6], [190, 690, 1, 12.9], [770, 600, 1, 13.2]];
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
      '<linearGradient id="cBeam" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#fff1c2" stop-opacity=".35"/><stop offset="1" stop-color="#fff1c2" stop-opacity="0"/></linearGradient></defs>' +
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
      '<g class="sway"><g transform="translate(470 616)">' +
      '<ellipse cy="16" rx="78" ry="8" fill="#0a1230" opacity=".7"/>' +
      '<path d="M-70 -6 L70 -6 L54 14 L-54 14 Z" fill="#7a4b32"/><path d="M-70 -6 L70 -6 L66 0 L-66 0 Z" fill="#9a6644"/>' +
      // The fisherman leans back a little when he strikes.
      '<g class="lean"><path d="M-8 -6 L-8 -30 Q -8 -38 0 -38 L8 -38 Q 14 -38 14 -30 L14 -6 Z" fill="#2c3a6b"/><circle cx="3" cy="-48" r="9" fill="#f2c9a6"/><path d="M-8 -50 Q 3 -64 14 -50 Z" fill="#c8a24a"/></g>' +
      // Rod, line and float turn together around his hands; the clear square centres them on the hands.
      '<g transform="translate(10 -30)"><g class="rodbend"><rect x="-200" y="-200" width="400" height="400" fill="none"/>' +
      '<path d="M0 0 L110 -66" stroke="#3a2a20" stroke-width="2.5" stroke-linecap="round"/>' +
      '<g class="floatdip"><path d="M110 -66 Q 140 -10 146 44" stroke="#dfe6ff" stroke-width="1" fill="none" opacity=".7"/>' +
      '<g transform="translate(146 44)"><circle r="5" fill="#fff"/><path d="M-5 -1.5 H5 M-5 1.8 H5" stroke="#d6283a" stroke-width="1.6"/></g></g>' +
      '<ellipse class="biteRing" cx="146" cy="48" rx="12" ry="3.5" fill="none" stroke="#dfe6ff" stroke-width="1.5"/></g></g>' +
      // He thinks he has a bite... and then, nothing.
      '<g class="bubble bang" transform="translate(16 -84)"><path d="M-11 -12 H11 Q15 -12 15 -8 V6 Q15 10 11 10 H2 L-3 16 L-3 10 H-11 Q-15 10 -15 6 V-8 Q-15 -12 -11 -12 Z" fill="#fffaf0"/><path d="M0 -7 V2" stroke="#c0394b" stroke-width="3.4" stroke-linecap="round"/><circle cy="6" r="1.9" fill="#c0394b"/></g>' +
      '<g class="bubble huh" transform="translate(16 -84)"><path d="M-11 -12 H11 Q15 -12 15 -8 V6 Q15 10 11 10 H2 L-3 16 L-3 10 H-11 Q-15 10 -15 6 V-8 Q-15 -12 -11 -12 Z" fill="#fffaf0"/><path d="M-3.6 -4.6 Q-3.6 -8.6 0 -8.6 Q4 -8.6 4 -5.2 Q4 -2.6 0.6 -1.4 V1.2" stroke="#3a3f66" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="0.6" cy="5.6" r="1.7" fill="#3a3f66"/></g>' +
      '<g transform="translate(-52 -10)"><path d="M0 0 V-22" stroke="#3a2a20" stroke-width="2"/><rect x="-6" y="-34" width="12" height="13" rx="2" fill="#ffd27a"/><circle cy="-28" r="20" fill="url(#cLamp)"/></g>' +
      '</g></g>' +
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
      o.y += o.s * (season === 'winter' ? 0.55 : 0.5);
      o.x += (Math.sin(now / 900 + o.p) * 0.35 + (season === 'autumn' ? 0.28 : 0)) * boost;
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
  function sendBee(index, start) {
    var l = current.level;
    // The bee goes to the next flower still standing.
    while (l.flowers && index < l.flowers.length && state.picked && state.picked[l.flowers[index][1] * l.w + l.flowers[index][0]]) index++;
    if (!l.flowers || index >= l.flowers.length) { bee = null; return; }
    var fromLeft = (index * 7 + l.flowers[index][1]) % 2 === 0;
    bee = { index: index, start: start, from: { x: fromLeft ? -50 : vw + 50, y: 110 + ((index * 83) % Math.max(100, vh - 240)) } };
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
        '@media (prefers-reduced-motion:reduce){.overfx *{animation:none!important;opacity:1!important}}';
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
    } else if (kind === 'bang') {
      // The hostage arrow snaps in two at a muzzle flash, and both halves drop away.
      var ray = '';
      for (var q = 0; q < 12; q++) { var an = q * Math.PI / 6, r1 = q % 2 ? 22 : 36; ray += (q ? 'L' : 'M') + (60 + Math.cos(an) * r1).toFixed(1) + ' ' + (62 + Math.sin(an) * r1).toFixed(1); ray += 'L' + (60 + Math.cos(an + Math.PI / 12) * 12).toFixed(1) + ' ' + (62 + Math.sin(an + Math.PI / 12) * 12).toFixed(1); }
      el.innerHTML = '<svg viewBox="0 0 120 140" class="ofxL">' +
        '<g class="hL"><path d="M8 62H58" stroke="#8a4b1c" stroke-width="11" stroke-linecap="round"/><circle cx="40" cy="62" r="13" fill="#8a4b1c" stroke="#fff" stroke-width="2.5"/><circle cx="40" cy="57" r="4" fill="rgba(255,255,255,.35)"/><path d="M32 70a8 5 0 0 1 16 0Z" fill="rgba(255,255,255,.35)"/></g>' +
        '<g class="hR"><path d="M62 62H100" stroke="#8a4b1c" stroke-width="11" stroke-linecap="round"/><path d="M98 50L112 62L98 74" fill="none" stroke="#8a4b1c" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></g>' +
        '<path class="fl" d="' + ray + 'Z" fill="#fff3c4" stroke="#ffb02e" stroke-width="2"/>' +
        '</svg><div class="ofxT">' + (opts.title || 'HOSTAGE LOST') + '</div><div class="ofxS">' + (opts.sub || '') + '</div>';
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
    setTimeout(function () { el.remove(); if (kind === 'kiss' && kissQueue.length) overscreen('kiss', kissQueue.shift()); }, kind === 'kiss' ? 2900 : kind === 'bang' ? (opts.short ? 2950 : 3950) : 2000);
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
    if (current.goal === 'snipe' && current.level.arrows[id].hostage) { nudges[id] = performance.now() + 360; pluck(220, 0, 0.07, 0.3); setCaption('Tied up: only a sniper shot from the other board can take this hostage out.'); return; }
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
    var ch = colors, night = ch === CHAPTERS[3] || ch === CHAPTERS[4], lanterns = '', flies = '', i;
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
    var hasNext = c.mode === 'levels' && c.index < SETS[c.set].length - 1;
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
    var bu = c.coop && coop && coop.room.boarding !== undefined ? coop.room.boarding : -1, owc = c.coop && coop && coop.room.endless;
    var nextLabel = c.mode === 'poem' ? 'Back to fables' : c.mode === 'challenge' ? (nextChallenge(c.index) >= 0 ? 'Next challenge' : 'Back to challenges') : bu >= 0 ? (nextBoarding(bu) >= 0 ? 'Next level' : 'Back to levels') : owc ? 'Keep drifting' : hasNext ? 'Next level' : nextSet ? 'On to ' + SET_INFO[nextSet].label + ' ' + (1 + (SET_INFO[nextSet].offset || 0)) : c.mode === 'levels' ? 'Onto the Open Waters' : c.mode === 'endless' ? 'Keep drifting' : 'Back to levels';
    var s = sheet(sceneSvg(st.perfect) +
      '<div class="verdict"><h2 class="' + (st.perfect ? 'gold' : '') + '">' + title + '</h2><p>' + line + '</p></div>' + hearts +
      '<div class="stats"><div><b>' + recordText(st.elapsedMs) + '</b><span>Time</span></div><div><b>' + st.launches + '</b><span>Launches</span></div><div><b>' + st.hints + '</b><span>Hints used</span></div></div>' + pbRow +
      '<div class="lanterns">' + lit + ' of ' + total + ' lanterns lit, ' + gold + ' golden<div class="lantern-bar"><i style="width:' + Math.round(lit / total * 100) + '%"></i></div></div>' +
      '<div class="actions"><button class="primary" id="next">' + nextLabel + '</button><button class="secondary" id="replayTune">Play my tune</button><button class="secondary" id="again">Play again</button><button class="secondary" id="winLevels">Levels</button></div>', 'win');
    s.querySelector('#next').onclick = function () {
      if (c.mode === 'levels') {
        if (hasNext) openLevel(c.set, c.index + 1);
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
    var v = coop.votes || { count: 0, total: coop.n - Object.keys(coop.left || {}).length };
    var gone = Object.keys(coop.left || {}).length > 0;
    var s = sheet('<h2>' + (won ? 'All clear, together!' : why === 'time' ? 'Out of time' : 'Out of lives') + '</h2><p>' + (won ? 'Every board is clear.' : why === 'time' ? 'The shared clock ran out.' : 'The room ran out of shared lives.') + '</p>' +
      (gone ? '<p class="note">Someone left, so this game cannot be played again. Go back to the room to start a new one.</p>' : '<button class="primary" id="again">Try again (' + v.count + '/' + v.total + ')</button>') +
      '<button class="secondary" id="toRoom">Go back to the room</button><button class="secondary" id="toMenu">Go to Main Menu</button>');
    var ag = s.querySelector('#again');
    if (ag) ag.onclick = function () { netSend({ t: 'again' }); ag.disabled = true; };
    s.querySelector('#toRoom').onclick = function () { netSend({ t: 'lobby' }); };
    s.querySelector('#toMenu').onclick = function () { netSend({ t: 'leave' }); netClose(); coop.online = null; var lastL = progress.last || { set: 'calm', index: 0 }; openLevel(lastL.set || 'calm', lastL.index || 0); startMenu(); };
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
      var ms = sheet('<h2>Missed</h2><p>The sniper shot hit something else before it reached the hostage. In Counter-Snipe you get one shot: clear its way on the hostage\u2019s board first.</p><button class="primary" id="again">Try again</button><button class="secondary" id="toLevels">Challenges</button>');
      ms.querySelector('#again').onclick = function () { openChallenge(c.index); };
      ms.querySelector('#toLevels').onclick = function () { levelsSheet('extra'); };
      return;
    }
    if (why === 'hostage') {
      var hs = sheet('<h2>' + (c.goal === 'snipe' ? 'The hostage got away' : 'A hostage was lost') + '</h2><p>' + (c.goal === 'snipe' ? 'Its count reached 0 and it got away before your shot landed. Every move on the shooter\u2019s board counts it down, so clear the shot\u2019s way on the hostage\u2019s board first.' : 'Its count reached 0 before it left the board. Every move by hand on another board counts it down, so free and launch the hostages first.') + '</p><button class="primary" id="again">Try again</button><button class="secondary" id="toLevels">Challenges</button>');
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
  var CALM_SECTIONS = [['First steps', 0, 6], ['Twins', 6, 12], ['Compass', 12, 18], ['Sleepers', 18, 24], ['Mirrors', 24, 30], ['Patient', 30, 36], ['Ghost', 36, 42], ['Phase', 42, 48], ['Red card', 48, 54], ['Reverse', 54, 60], ['Trigger-happy', 60, 66], ['Everything together', 66, 72]];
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
  // Every level with a moon or a star, for the main menu's progress line.
  function lakeProgress() {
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
    var where = started && $('where').textContent ? $('where').textContent : (info.label || 'Calm') + ' · Level ' + ((last.index || 0) + 1 + (info.offset || 0));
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
      languageRow() + (EVENT_ON ? '<p class="note eventNote" style="text-align:center">' + T0('Holiday gift: the full game is free until 1 January. Merry Christmas!') + '</p>' : '') + '<p class="note" style="text-align:center">Sound on for the full experience</p><p class="note" style="margin:0;text-align:center">© 2026 Moonfable Games. All rights reserved.<br>Version ' + VERSION + (DEMO ? ' · Demo' : EVENT_ON ? ' · Holiday' : '') + ' · <a href="' + PRIVACY_URL + '#' + window.UnwindI18n.lang() + '" target="_blank" rel="noopener">' + T0('Privacy Policy') + '</a></p>';
    var s = sheet(html, 'start');
    s.classList.add('startsheet');
    wireLanguage(s);
    var go = function (what) {
      audio(); closeSheet(); holdTutorials = false;
      var first = !started; started = true;
      if (what === 'play') { if (!first) return; maybeTutorials(); introStart = performance.now(); if (current.level.flowers && current.level.flowers.length) sendBee(state.launches, performance.now() + 900); }
      else if (what === 'levels') levelsSheet();
      else if (what === 'open') levelsSheet('endless');
      else if (what === 'online') { onlineBack = startMenu; onlineOrigin = startMenu; onlineSheet('home'); }
      else if (what === 'guide') glStart();
      else if (what === 'extra') levelsSheet('extra');
      else if (what === 'daily') openDaily();
      else if (what === 'settings') settingsSheet();
      else if (what === 'leave') { netSend({ t: 'leave' }); netClose(); coop.online = null; var lastL = progress.last || { set: 'calm', index: 0 }; openLevel(lastL.set || 'calm', lastL.index || 0); }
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
          if (DEMO && n > DEMO_CHALLENGES) return;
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
    if (tab === 'endless') {
      html += '<div class="modes"><div class="openbox"><button id="mOpen"><b>Open Waters</b><span>' + openLabel() + '</span></button>' +
      '<div class="setting"><span>Difficulty<small>' + (endlessOpts().hard ? '2 lives, no hints, and combo arrows that mix up to 3 effects' : 'No lives to lose and a hint on every board') + '</small></span></div><div class="sizes lseg" role="group" aria-label="Difficulty"><button data-ohard="0" aria-pressed="' + !endlessOpts().hard + '">Normal</button><button data-ohard="1" aria-pressed="' + !!endlessOpts().hard + '">Hard</button></div>' +
      '<div class="setting"><span>Timer<small>Clear each board before the clock runs out</small></span></div><div class="sizes lseg" role="group" aria-label="Timer"><button data-otimed="0" aria-pressed="' + !endlessOpts().timed + '">No timer</button><button data-otimed="1" aria-pressed="' + !!endlessOpts().timed + '">Timed</button></div>' +
      '<div class="setting"><span>Moonlight\u2019s Shine<small>' + (DEMO ? 'Moonlight is in the full game' : endlessOpts().moon ? 'Night: only arrows the moonlight reaches can be seen' : 'Daylight: every arrow can be seen') + '</small></span></div><div class="sizes lseg" role="group" aria-label="Moonlight\u2019s Shine"><button data-omoon="0" aria-pressed="' + !endlessOpts().moon + '">Daylight</button><button data-omoon="1" aria-pressed="' + !!endlessOpts().moon + '"' + (DEMO ? ' disabled title="Full game only"' : '') + '>Moonlight</button></div>' +
      '<div class="setting"><span>Boards<small>' + (DEMO ? 'Linked boards are in the full game' : (endlessOpts().boards || 1) > 1 ? 'You play every board, up to 5x each. The timer adds up every board and doubles it.' : 'One board, or several linked boards to play alone') + '</small></span></div><div class="sizes lseg o3" role="group" aria-label="Boards">' + [1, 2, 4].map(function (x) { return '<button data-oboards="' + x + '" aria-pressed="' + ((endlessOpts().boards || 1) === x) + '"' + (DEMO && x > 1 ? ' disabled title="Full game only"' : '') + '>' + (x === 1 ? '1 board' : x + ' boards') + '</button>'; }).join('') + '</div>' +
      '<button class="typesbtn" id="oTypes"><span>Arrow types<small id="oTypesLbl">' + typesLabel(endlessOpts().off, (endlessOpts().boards || 1) > 1) + '</small><small id="oSeasLbl">' + seasonsLabel(effectChoice().list) + '</small></span><b>›</b></button>' +
      '<div class="setting"><span>Map size<small>Bigger maps can be zoomed and moved around</small></span></div><div class="sizes maps" role="group" aria-label="Map size">' + [1, 2, 3, 5, 10, 25, 50].map(function (x) { var multi = (endlessOpts().boards || 1) > 1; return '<button data-scale="' + x + '" aria-pressed="' + (Math.min(multi ? 5 : 99, endlessOpts().scale || 1) === x) + '"' + (multi && x > 5 ? ' disabled' : '') + '>' + (x === 1 ? '1x' : x + 'x') + '</button>'; }).join('') + '</div><button class="primary" id="mGo">Play Open Waters</button>' + slowNote() + '</div></div>';
    }
    html += '<button class="tomenu" id="toMenu">Go to Main Menu</button>';
    html += '<p class="note" style="margin:0;text-align:center">© 2026 <span id="devName">Moonfable Games</span>. All rights reserved.</p>';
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
    if (tab === 'poems' && s.querySelector('#devName')) s.querySelector('#devName').onclick = function () { if (devLight) return; devLight = true; levelsSheet('poems', true); };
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
    s.querySelector('#oTypes').onclick = function () {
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
  var MP_TYPES = [['twinshared', 'Twin-Linked'], ['sniper', 'Sniper'], ['portal', 'Portal'], ['courier', 'Codelock'], ['envelope', 'Envelope'], ['hostage', 'Hostage']];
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
    var dark = colors === CHAPTERS[3] || colors === CHAPTERS[4], ink = colors.ink, card = colors.card;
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
    hostage: { title: 'Hostage arrows', text: 'Multiple boards only. The number on a hostage counts down every time you launch an arrow by hand on another board. Free its way and launch it before it reaches 0 to rescue it. If it reaches 0, the hostage is lost and you lose a life.', w: 4, h: 3, gap: 1,
      boards: [[[[[0, 1], [1, 1], [2, 1]], { hostage: 3 }], [[[3, 2], [3, 1], [3, 0]]]], [[[[0, 0], [1, 0]]], [[[0, 2], [1, 2], [2, 2]]]]],
      steps: [{ b: 1, tap: 0, say: 'A move on board 2: the hostage counts down' }, { b: 0, tap: 1, say: 'Moves on its own board are free' }, { b: 0, tap: 0, say: 'Launch it to rescue it' }, { b: 1, tap: 1, say: '' }] },
    chhostage: { title: 'Hostage Rescue', text: 'Hostages count down every time you launch an arrow by hand on another board. Clear their way and launch each one before it reaches 0. The moment the last hostage is out, you win: the other arrows can stay. Lose one, and the challenge is over.', w: 4, h: 3, gap: 1, labels: ['Board 1', 'Board 2'],
      boards: [[[[[0, 1], [1, 1], [2, 1]], { hostage: 3 }], [[[3, 2], [3, 1], [3, 0]]]], [[[[0, 0], [1, 0]]], [[[0, 2], [1, 2], [2, 2]]]]],
      steps: [{ b: 1, tap: 0, say: 'A launch on another board: the count drops' }, { b: 0, tap: 1, say: 'Launches on its own board are free. Clear its way' }, { b: 0, tap: 0, say: 'Launch the hostage to rescue it' }], end: 'Every hostage is out: you win' },
    chsnipe: { title: 'Counter-Snipe', text: 'The hostages are your targets. They are tied up, so only a sniper from another board can take them out. Clear the shot\u2019s way, then fire before the count reaches 0. Hold a sniper to see where it would hit: a shot that misses loses the challenge.', w: 4, h: 3, gap: 1, labels: ['Board 1', 'Board 2'],
      boards: [[[[[1, 1], [2, 1], [3, 1]], { sniper: true }], [[[0, 2], [1, 2]]]], [[[[3, 2], [3, 1], [3, 0]], { hostage: 3 }], [[[1, 2], [1, 1]]]]],
      steps: [{ b: 1, tap: 1, say: 'This arrow stands in the shot\u2019s way: clear it' }, { b: 0, tap: 0, say: 'Now fire the sniper at the hostage' }], end: 'Target down! Take out every hostage to win' },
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
          setStroke(fl.color, w, 1); var rs = strokeWindow(fl.pts, tr, tr + fl.len); chevron(rs.end, rs.tan, cs * 0.24);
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
              setStroke(color, Math.max(1.5, cs * 0.05), 0.6); ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, 7); ctx.stroke();
              var rad = a.vis * Math.PI / 180, ux = Math.sin(rad), uy = -Math.cos(rad), off = shift * cs, hx = c.x + ux * (r * 0.62 + off), hy = c.y + uy * (r * 0.62 + off);
              setStroke(color, w, 1); ctx.beginPath(); ctx.moveTo(c.x - ux * r * 0.5 + ux * off, c.y - uy * r * 0.5 + uy * off); ctx.lineTo(hx, hy); ctx.stroke();
              chevron({ x: hx, y: hy }, [ux, uy], cs * 0.2);
              return;
            }
            var len = lengthOf(a), tip = E.headOf(a), td = a.dir, pts = b && b.pts ? b.pts : a.cells.concat([[tip[0] + E.DX[td] * 2, tip[1] + E.DY[td] * 2]]);
            setStroke(color, w, isReady ? 1 : 0.62);
            if (!isReady) ctx.setLineDash([cs * 0.18, cs * 0.3]);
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
          setStroke(fl.color, w, 1); var rs = strokeWindow(fl.pts, tr, tr + fl.len); chevron(rs.end, rs.tan, cs * 0.24);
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
            setStroke(color, Math.max(1.5, cs * 0.05), 0.6); ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, 7); ctx.stroke();
            a.vis = a.vis === undefined ? target : a.vis + (target - a.vis) * 0.11;
            var rad = a.vis * Math.PI / 180, ux = Math.sin(rad), uy = -Math.cos(rad), off = shift * cs, hx = c.x + ux * (r * 0.62 + off), hy = c.y + uy * (r * 0.62 + off);
            setStroke(color, w, 1); ctx.beginPath(); ctx.moveTo(c.x - ux * r * 0.5 + ux * off, c.y - uy * r * 0.5 + uy * off); ctx.lineTo(hx, hy); ctx.stroke();
            chevron({ x: hx, y: hy }, [ux, uy], cs * 0.2); ctx.restore(); return;
          }
          var len = lengthOf(a), fromTail = E.tipAtTail(sv, a), rest = fromTail ? a.cells.slice().reverse() : a.cells, tip = rest[rest.length - 1], td = E.dirOf(a, sv);
          var pts = b && b.pts ? b.pts : rest.concat([[tip[0] + E.DX[td] * 2, tip[1] + E.DY[td] * 2]]);
          setStroke(color, w, alpha);
          if (!isReady && !frozen) ctx.setLineDash([cs * 0.18, cs * 0.3]);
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
      { key: 'hostage', title: 'Hostage arrow', text: 'Its number counts down every time you launch an arrow by hand on another board (sniper hits and trigger-happy reactions are not moves). Launch it before it reaches 0 to rescue it. At 0 it is lost: you lose a life, or the perfect run on boards without lives, and in a challenge the game.',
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
    var LINE1 = T('A cozy and relaxing puzzle game with arrows'), LINE2 = T('Created by Moonfable Games');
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
        round(-u2 * 2.7, -u2 * 7.4, u2 * 3.4, u2 * 0.55, u2 * 0.25);
        round(-u2 * 1.9, -u2 * 8.5, u2 * 1.8, u2 * 1.3, u2 * 0.4);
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
    ['colours', 'Colourful arrows (visual crowding)', 'Plain arrows get different colours, so arrows close together are easier to tell apart and to follow.', 'Plain arrows all share one colour. Turn this on if arrows close together blur into each other, or if it is hard to see where they point.']];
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
    s.querySelectorAll('[data-follow]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-follow'); playPrefs[k] = !playPrefs[k]; save('unwind.play', playPrefs); b.setAttribute('aria-checked', playPrefs[k]); followSay(); if (k === 'colours') { boardLayer = null; lastDrawn = 0; refresh(); } }; });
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
    if (current.level.flowers && current.level.flowers.length) { sendBee(state.launches, performance.now() - 2000); }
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
    if (!cycleOn()) return;
    bgCycle.i = (bgCycle.i + 1) % CYCLE.length;
    bgCycle.gapUntil = performance.now() + 160;
    applyBackgroundNow();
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
    tutorial: function (k) { showTutorial([].concat(k), 0, false); },
    guide: function () { return guide ? { phase: guide.G.phase, round: guide.G.round, boat: guide.G.boat, lives: guide.G.lives, flares: guide.G.flares, ended: guide.G.ended, cover: guide.cover, busy: performance.now() < guide.busyUntil, catchable: Gd.catchable(guide.G), n: guide.G.n, c: guide.G.c, hard: guide.G.hard, wind: guide.G.wind, sail: guide.G.sail, lit: guide.G.lit.length, lampOut: guide.G.lampOut, canWait: Gd.canWait(guide.G) } : null; },
    guideOpen: function (o) { openGuide(o); },
    onlineJoin: function (code) { joinOnline(code, function () {}); },
    guideAct: function (a) { guideAct(a); },
    g3: function () { return g3 ? { phase: g3.G.phase, turn: g3.G.turn, boat: g3.G.boat, lives: g3.G.lives, ended: g3.G.ended, got: g3.G.got, n: g3.G.n, c: g3.G.c, marks: Object.keys(g3.G.marks).length, plan: g3.G.plan, role: g3.role, left: g3.until ? Math.round(g3.until - performance.now()) : 0, grid: g3.G.grid } : null; },
    g3Act: function (a) { g3Send(a); },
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
  openLevel(SETS[last.set] ? last.set : 'calm', Math.min(last.index || 0, (SETS[last.set] || SETS.calm).length - 1));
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
