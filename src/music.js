// Unwind music. Each theme has its own instruments, rhythm and register. Every sound is a separate note with a defined end.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.UnwindMusic = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  // One struck note built from partials: [frequency ratio, level, decay scale].
  function voice(ctx, dest, freq, t, vol, dur, attack, partials) {
    var out = ctx.createGain(), oscs = [];
    out.gain.value = 1; out.connect(dest);
    partials.forEach(function (p) {
      var o = ctx.createOscillator(), g = ctx.createGain(), d = Math.max(0.06, dur * (p[2] === undefined ? 1 : p[2]));
      o.type = 'sine'; o.frequency.value = freq * p[0];
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol * p[1], t + attack);
      g.gain.exponentialRampToValueAtTime(0.00008, t + d);
      g.gain.linearRampToValueAtTime(0, t + d + 0.03);
      o.connect(g); g.connect(out);
      o.start(t); o.stop(t + d + 0.05);
      oscs.push(o);
    });
    oscs[0].onended = function () { setTimeout(function () { try { out.disconnect(); } catch (e) {} }, 200); };
  }
  var FELT = [[1, 1], [2, 0.1, 0.7]];
  var WOOD = [[1, 1], [3.93, 0.32, 0.16], [9.2, 0.06, 0.06]];
  var BOX = [[1, 0.7], [4, 0.42, 0.4], [6.8, 0.14, 0.18]];
  var PIZZ = [[1, 1], [2, 0.35, 0.45]];
  var BELL = [[1, 1], [2.76, 0.34, 0.45], [5.4, 0.13, 0.22]];

  function note(ctx, dest, freq, t, vol, dur, attack) { voice(ctx, dest, freq, t, vol, dur, attack || 0.015, FELT); }

  // A soft swelling tone, filtered so that it stays round and free of hiss.
  function swell(ctx, dest, freq, t, vol, dur, attack, cutoff) {
    var o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = freq;
    f.type = 'lowpass'; f.frequency.value = cutoff || 700; f.Q.value = 0.3;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.setValueAtTime(vol, t + Math.max(attack, dur * 0.55));
    g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(f); f.connect(g); g.connect(dest);
    o.start(t); o.stop(t + dur + 0.05);
    o.onended = function () { g.disconnect(); f.disconnect(); };
  }
  // An electric-piano tone with a slow shimmer.
  function vibe(ctx, dest, freq, t, vol, dur) {
    var trem = ctx.createGain(), lfo = ctx.createOscillator(), depth = ctx.createGain();
    trem.gain.value = 0.72; depth.gain.value = 0.28; lfo.frequency.value = 3.4;
    lfo.connect(depth); depth.connect(trem.gain); trem.connect(dest);
    lfo.start(t); lfo.stop(t + dur + 0.1);
    voice(ctx, trem, freq, t, vol, dur, 0.02, [[1, 1], [3, 0.1, 0.3]]);
    lfo.onended = function () { trem.disconnect(); depth.disconnect(); };
  }

  var STEEL = [[1, 1], [2, 0.5, 0.6], [3.95, 0.16, 0.3]];
  // A whistled note: a pure tone that scoops up into pitch with a slight wobble.
  function whistle(ctx, dest, freq, t, vol, dur) {
    var o = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), depth = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(freq * 0.96, t); o.frequency.exponentialRampToValueAtTime(freq, t + 0.05);
    lfo.frequency.value = 5.5; depth.gain.value = freq * 0.006; lfo.connect(depth); depth.connect(o.frequency);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.025);
    g.gain.setValueAtTime(vol, t + Math.max(0.03, dur * 0.6)); g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(g); g.connect(dest); o.start(t); lfo.start(t); o.stop(t + dur + 0.02); lfo.stop(t + dur + 0.02);
    o.onended = function () { g.disconnect(); depth.disconnect(); };
  }
  var THEMES = [
    { id: 'first-light', trim: 1.03, name: 'First Light', mood: 'Rolling felt piano', bpm: 66, beats: 4, style: 'piano',
      chords: [[48,55,64,67],[45,52,60,64],[41,48,57,64],[43,50,59,62],[48,55,64,72],[40,52,59,67],[41,48,60,69],[43,50,59,65]],
      melody: [[[0,76],[2,79]],[[1,76],[2.5,72]],[[0,72],[1.5,74],[3,76]],[[2,74]],[[0,79],[1.5,81],[3,79]],[[1,76],[2.5,74]],[[0,72],[2,76]],[[1,74],[3,71]]],
      pent: [60,62,64,67,69,72,74,76,79,81,84] },
    { id: 'still-water', trim: 1.23, name: 'Still Water', mood: 'Playful wooden kalimba', bpm: 92, beats: 4, style: 'kalimba',
      chords: [[45,64,69,72],[43,62,67,71],[40,59,64,67],[45,60,64,69],[41,60,65,69],[43,62,67,74],[45,64,72,76],[40,59,67,71]],
      melody: [[[2.5,81]],[[1.5,79],[3.5,83]],[[0.5,79]],[[2,76],[3.5,81]],[[2.5,84]],[[1.5,83],[3.5,79]],[[0.5,84],[2.5,81]],[[2,79]]],
      pent: [57,60,62,64,67,69,72,74,76,79,81] },
    { id: 'lantern-hour', trim: 1.26, name: 'Lantern Hour', mood: 'Music box waltz', bpm: 112, beats: 3, style: 'waltz',
      chords: [[41,57,60,65],[36,55,60,64],[38,57,62,65],[34,53,58,62],[41,57,60,69],[43,55,62,67],[34,53,62,65],[36,55,58,64],[38,57,62,65],[34,53,58,65],[36,55,60,64],[41,57,60,65]],
      melody: [[[0,89],[1,93],[2,96]],[[0,94],[1.5,91],[2,88]],[[0,86],[1,89],[2,93]],[[0,91],[1.5,86],[2,82]],[[0,93],[1,96],[2,98]],[[0,94],[1.5,91],[2,86]],[[0,89],[1,86],[2,82]],[[0,84],[2,88]],[[0,86],[1,89],[2,93]],[[0,91],[1.5,89],[2,86]],[[0,88],[1,91],[2,94]],[[0,93],[2,89]]],
      pent: [53,57,60,62,65,67,69,72,74,77,79] },
    { id: 'night-swim', trim: 0.7, name: 'Night Swim', mood: 'Slow, dreamy electric piano', bpm: 46, beats: 4, style: 'dream',
      chords: [[38,57,60,65],[43,58,62,65],[36,55,58,64],[41,57,60,64],[34,53,57,62],[43,53,59,62],[36,52,55,62],[33,55,60,64]],
      melody: [[[1,69]],[[2,70],[3,67]],[[1.5,64]],[[0.5,65],[3,69]],[[1,62]],[[2,65],[3,62]],[[1,64]],[[0,61],[2.5,57]]],
      pent: [50,53,55,57,60,62,65,67,69,72,74] },
    { id: 'snowfall', trim: 2.05, name: 'Snowfall', mood: 'Winter: a tiptoeing celesta dance', bpm: 76, beats: 4, style: 'snow',
      chords: [[40,47,55,59],[40,47,55,59],[45,52,57,60],[47,54,59,63],[40,47,55,59],[36,48,55,60],[33,45,57,60],[35,47,54,59]],
      melody: [[[0,71],[0.5,71],[1,67],[1.5,71],[2,64],[3,66],[3.5,67]],[[0,69],[0.5,67],[1,66],[1.5,63],[2,64]],[[0,72],[0.5,72],[1,69],[1.5,72],[2,64],[3,67],[3.5,69]],[[0,71],[0.5,69],[1,67],[1.5,66],[2,63],[3,66]],[[0,71],[0.5,71],[1,67],[1.5,71],[2,76],[3,74],[3.5,72]],[[0,71],[0.5,72],[1,74],[1.5,72],[2,67],[3,64]],[[0,69],[0.5,72],[1,76],[1.5,72],[2,69],[3,66],[3.5,67]],[[0,66],[0.5,63],[1,59],[2,64]]],
      pent: [52,55,57,59,62,64,67,69,71,74,76] },
    { id: 'meadow', trim: 1.41, name: 'Meadow', mood: 'Spring: a cheerful ukulele and a whistled tune', bpm: 104, beats: 4, style: 'meadow',
      chords: [[43,67,71,74],[40,67,71,76],[36,67,72,76],[38,66,69,74],[43,67,71,74],[47,66,71,74],[36,67,72,76],[38,66,72,74]],
      melody: [[[0,79],[1,83],[1.5,81],[2,79]],[[0.5,76],[1,79],[2,83]],[[0,84],[1,83],[1.5,81],[2.5,79]],[[0,78],[1,81],[2,86]],[[0,83],[0.5,86],[1,88],[2,86],[3,83]],[[0.5,79],[1,83],[2,81]],[[0,84],[0.5,83],[1,81],[1.5,79],[2,76]],[[0,78],[1,81],[2,79]]],
      pent: [55,57,59,62,64,67,69,71,74,76,79] },
    { id: 'sandbar', trim: 1.24, name: 'Sandbar', mood: 'Summer: lazy bossa guitar', bpm: 92, beats: 4, style: 'bossa',
      chords: [[38,57,62,66],[38,57,61,66],[40,59,62,67],[45,55,61,66],[38,57,62,66],[35,54,62,66],[40,55,62,67],[45,55,61,64]],
      melody: [[[1.5,74],[3,78]],[[0.5,76],[2,73]],[[1,71],[2.5,74]],[[0,73],[1.5,69]],[[1.5,78],[3,81]],[[0.5,78],[2,74]],[[1,76],[2.5,79]],[[0,76],[2,73]]],
      pent: [50,52,54,57,59,62,64,66,69,71,74] },
    { id: 'amber-leaves', trim: 0.8, name: 'Amber Leaves', mood: 'Autumn: warm cello and a slow waltz', bpm: 74, beats: 3, style: 'amber',
      chords: [[33,52,57,60],[29,53,57,60],[36,52,55,60],[28,52,56,59],[33,52,60,64],[38,53,57,62],[35,50,56,59],[28,52,56,62]],
      melody: [[[0,64],[1,69],[2,72]],[[0,69],[2,65]],[[0,67],[1,72],[2,76]],[[0,71],[2,68]],[[0,69],[1,72],[2,76]],[[0,74],[2,69]],[[0,68],[1,71],[2,74]],[[0,71],[1,68],[2,64]]],
      pent: [45,48,50,52,55,57,60,62,64,67,69] },
    { id: 'high-sun', trim: 1.55, name: 'High Sun', mood: 'Noon: sunny vibraphone and soft guitar', bpm: 100, beats: 4, style: 'noon',
      chords: [[48,64,67,72],[45,60,64,69],[41,60,65,69],[43,59,62,67],[48,64,67,72],[40,59,64,67],[41,57,60,65],[43,55,59,65],[45,60,64,72],[41,57,65,69],[38,57,62,65],[43,55,62,71]],
      melody: [[[0,76],[1,79],[2.5,84]],[[0.5,81],[2,79]],[[0,77],[1,81],[2,84],[3,81]],[[0,79],[2,74]],[[0,76],[1.5,79],[3,84]],[[0.5,83],[2,79]],[[0,77],[1.5,76],[3,74]],[[0,74],[1,77],[2,79]],[[0,81],[1.5,84],[3,88]],[[0.5,84],[2,81]],[[0,77],[1,81],[2.5,77]],[[0,79],[1.5,74],[3,71]]],
      pent: [60,62,64,67,69,72,74,76,79,81,84] },
    // The lighthouse at night: a very slow, warm piano over a soft low pad, with lots of space, and now and then a far-off
    // bell, like the lighthouse keeping watch.
    { id: 'moonlit-coast', trim: 0.89, name: 'Moonlit Coast', mood: 'The lighthouse at night: slow, warm piano over the sea', bpm: 54, beats: 4, style: 'coast',
      chords: [[38,57,61,66],[35,57,62,66],[31,54,59,62],[33,52,57,62],[42,57,61,64],[43,54,57,62],[40,54,59,62],[45,52,57,61]],
      melody: [[[0,76],[1,78],[2.5,81]],[[0,78],[2,74]],[[0,79],[2,78]],[[0,76],[2.5,74]],[[0,76],[1,78],[2.5,83]],[[0,81],[2,78]],[[0,79],[1.5,78],[3,76]],[[0,73],[2,76]]],
      pent: [50,52,54,57,59,62,64,66,69,71,74] },
    // The painted alternatives and the challenges' own scenes each have a song too.
    { id: 'frozen-lake', trim: 1.05, name: 'Frozen Lake', mood: 'Winter lake: a slow skating waltz on harp and celesta', bpm: 96, beats: 3, style: 'skate',
      chords: [[43,59,62,67],[40,55,59,64],[36,55,60,64],[38,54,57,62],[43,59,62,67],[47,54,59,62],[45,52,57,60],[38,54,60,62]],
      melody: [[[0,74],[2,79]],[[0,76],[1,79],[2,83]],[[0,84],[2,79]],[[0,78],[1,81],[2,78]],[[0,83],[2,86]],[[0,86],[1,83],[2,78]],[[0,84],[1,81],[2,76]],[[0,78],[1,76],[2,74]]],
      pent: [55,57,59,62,64,67,69,71,74,76,79] },
    { id: 'cherry-brook', trim: 1.86, name: 'Cherry Brook', mood: 'Spring stream: a fingerpicked guitar, a flute, and a little harp under the blossom', bpm: 80, beats: 4, style: 'brook', form: 'AABA', with: ['nylon', 'flute', 'upright', 'folkharp'],
      chords: [[43,59,62,67],[40,59,64,67],[48,60,64,67],[38,57,62,66],[43,59,62,67],[48,60,64,67],[45,57,60,64],[43,59,62,67]], melody: [[[0,74],[1.5,76],[2,79]],[[0,79],[1,76],[2,74]],[[0,76],[1.5,74],[2,72]],[[0,69],[2,71]],[[0,74],[1.5,76],[2,79]],[[0,79],[1.5,76],[2,74]],[[0,72],[1,74],[2,76]],[[0,74]]],
      parts: {
        A: { chords: [[43,59,62,67],[40,59,64,67],[48,60,64,67],[38,57,62,66],[43,59,62,67],[48,60,64,67],[45,57,60,64],[43,59,62,67]],
          melody: [[[0,74],[1.5,76],[2,79]],[[0,79],[1,76],[2,74]],[[0,76],[1.5,74],[2,72]],[[0,69],[2,71]],[[0,74],[1.5,76],[2,79]],[[0,79],[1.5,76],[2,74]],[[0,72],[1,74],[2,76]],[[0,74]]] },
        B: { chords: [[40,59,64,67],[47,59,62,66],[48,60,64,67],[43,59,62,67],[45,57,60,64],[40,59,64,67],[48,60,64,67],[38,57,60,66]],
          melody: [[[0,71],[1,74],[2,76]],[[0,74],[2,71]],[[0,72],[1,74],[2,76]],[[0,74],[2,71]],[[0,72],[1.5,71],[2,69]],[[0,71],[2,67]],[[0,72],[1,74],[2,76]],[[0,74]]] } },
      pent: [55,57,59,62,64,67,69,71,74,76,79] },
    { id: 'sea-breeze', trim: 1.36, name: 'Sea Breeze', mood: 'Summer cliffs: easy fingerpicked guitar and vibraphone', bpm: 88, beats: 4, style: 'breeze',
      chords: [[45,57,61,64],[40,56,59,64],[42,57,61,66],[38,57,62,66],[45,61,64,69],[49,56,61,64],[38,57,62,66],[40,56,62,64]],
      melody: [[[0,76],[1,73],[2,76],[3,81]],[[0.5,80],[2,76]],[[0,78],[1.5,81],[3,85]],[[0.5,83],[2,81]],[[0,85],[1,83],[2,81],[3,76]],[[0.5,80],[2,85]],[[0,86],[1.5,83],[3,81]],[[0,80],[2,83]]],
      pent: [57,59,61,64,66,69,71,73,76,78,81] },
    { id: 'harvest-road', trim: 2.2, name: 'Harvest Road', mood: 'Autumn hills: an old upright piano by the window, a guitar, and warm strings as the light goes golden', bpm: 72, beats: 4, style: 'folk', form: 'IAABA', with: ['kawai', 'nylon', 'upright', 'strings'],
      chords: [[40,59,64,67],[48,60,64,67],[43,59,62,67],[42,57,62,66],[40,59,64,67],[48,60,64,67],[38,57,62,66],[43,59,62,67]], melody: [[[0,76],[1.5,74],[2,71]],[[0,72],[1,74],[2,76]],[[0,74],[1.5,71],[2,67]],[[0,69],[3,74]],[[0,76],[1.5,74],[2,71]],[[0,72],[1,74],[2,76],[3,79]],[[0,78],[1,76],[2,74],[3,69]],[[0,71]]],
      parts: {
        I: { chords: [[43,59,62,67],[48,60,64,67],[43,59,62,67],[38,57,62,66]],
          melody: [[],[],[],[[3,74]]] },
        A: { chords: [[40,59,64,67],[48,60,64,67],[43,59,62,67],[42,57,62,66],[40,59,64,67],[48,60,64,67],[38,57,62,66],[43,59,62,67]],
          melody: [[[0,76],[1.5,74],[2,71]],[[0,72],[1,74],[2,76]],[[0,74],[1.5,71],[2,67]],[[0,69],[3,74]],[[0,76],[1.5,74],[2,71]],[[0,72],[1,74],[2,76],[3,79]],[[0,78],[1,76],[2,74],[3,69]],[[0,71]]] },
        B: { chords: [[48,60,64,67],[38,57,62,66],[47,59,62,66],[40,59,64,67],[48,60,64,67],[47,59,62,67],[45,57,60,64],[38,57,62,67]],
          melody: [[[0,79],[2,76]],[[0,78],[1.5,76],[2,74]],[[0,74],[1,76],[2,78]],[[0,79],[2,71]],[[0,76],[1.5,74],[2,72]],[[0,74],[2,71]],[[0,72],[1.5,71],[2,69]],[[0,74]]] } },
      pent: [55,57,59,62,64,67,69,71,74,76,79] },
    { id: 'kick-off', trim: 0.53, name: 'Kick-Off', mood: 'Matchday: a street band strolling to the ground, with saxophones, trumpets, trombone and sousaphone, and real fans clapping and shouting along', bpm: 104, beats: 4, style: 'match', form: 'AABA', with: ['tpt', 'alto', 'tenor', 'bone', 'sousa', 'rockkit', 'fans'],
      chords: [[48,60,64,67],[45,60,64,69],[38,57,62,65],[43,59,62,67],[48,60,64,67],[45,60,64,69],[43,59,62,65],[48,60,64,67]], melody: [[[0,67],[0.5,72],[1,72],[1.5,74],[2,76]],[[0,76],[0.5,74],[1,72],[2,69]],[[0,74],[0.5,74],[1,77],[1.5,76],[2,74]],[[0,71],[1,74],[2,79]],[[0,79],[1,76],[1.5,77],[2,79]],[[0,81],[1,79],[2,76]],[[0,77],[0.5,76],[1,74],[1.5,72],[2,71],[3,74]],[[0,72]]],
      parts: {
        A: { chords: [[48,60,64,67],[45,60,64,69],[38,57,62,65],[43,59,62,67],[48,60,64,67],[45,60,64,69],[43,59,62,65],[48,60,64,67]],
          melody: [[[0,67],[0.5,72],[1,72],[1.5,74],[2,76]],[[0,76],[0.5,74],[1,72],[2,69]],[[0,74],[0.5,74],[1,77],[1.5,76],[2,74]],[[0,71],[1,74],[2,79]],[[0,79],[1,76],[1.5,77],[2,79]],[[0,81],[1,79],[2,76]],[[0,77],[0.5,76],[1,74],[1.5,72],[2,71],[3,74]],[[0,72]]] },
        B: { chords: [[41,60,65,69],[48,60,64,67],[38,57,62,65],[45,60,64,69],[41,60,65,69],[48,60,64,67],[38,57,60,66],[43,59,62,65]],
          melody: [[[0,81],[1.5,79],[2,77]],[[0,79],[1.5,76],[2,72]],[[0,77],[1.5,76],[2,74]],[[0,76],[2,72]],[[0,81],[1.5,79],[2,77]],[[0,79],[1,77],[2,76]],[[0,74],[1,76],[2,78]],[[0,79],[2,77]]] } },
      pent: [60,62,64,67,69,72,74,76,79,81,84] },
    { id: 'barnyard-hop', trim: 1.12, name: 'Barnyard Hop', mood: 'Fowl Play: a guitar on the porch, a harmonica, and someone whistling back', bpm: 92, beats: 4, style: 'barn', form: 'AABA', with: ['guitar', 'bass', 'harmonica', 'whistle', 'kit'],
      chords: [[41,60,65,69],[38,57,62,65],[46,58,62,65],[48,58,60,64],[41,60,65,69],[38,57,62,65],[43,58,62,67],[41,60,65,69]], melody: [[[0,72],[1,77],[1.66,76],[2,74]],[[0,72],[2,69]],[[0,70],[1,74],[2,72]],[[0,67],[2,72]],[[0,72],[1,77],[1.66,79],[2,81]],[[0,79],[1,77],[2,74]],[[0,74],[1,72],[2,70],[3,67]],[[0,69],[2,65]]],
      parts: {
        A: { chords: [[41,60,65,69],[38,57,62,65],[46,58,62,65],[48,58,60,64],[41,60,65,69],[38,57,62,65],[43,58,62,67],[41,60,65,69]],
          melody: [[[0,72],[1,77],[1.66,76],[2,74]],[[0,72],[2,69]],[[0,70],[1,74],[2,72]],[[0,67],[2,72]],[[0,72],[1,77],[1.66,79],[2,81]],[[0,79],[1,77],[2,74]],[[0,74],[1,72],[2,70],[3,67]],[[0,69],[2,65]]] },
        B: { chords: [[46,58,62,65],[41,57,60,65],[48,60,64,67],[38,57,62,65],[46,58,62,67],[41,57,60,65],[43,59,62,65],[48,58,60,64]],
          melody: [[[0,74],[0.66,77],[1,82]],[[0,81],[2,77]],[[0,79],[1,76],[2,72]],[[0,74],[1,77]],[[0,82],[1,79],[2,77]],[[0,77],[2,72]],[[0,71],[1,74],[2,77]],[[0,76],[2,72]]] } },
      pent: [53,55,57,60,62,65,67,69,72,74,77] },
    { id: 'searchlight', trim: 0.56, name: 'Searchlight', mood: 'Counter-Snipe: laid-back rock with a little jazz in it, crunchy guitars and a tenor sax, and long quiet stretches of hiding in the dark', bpm: 116, beats: 4, style: 'sneak', form: 'MAANBMA', with: ['power', 'drive', 'jazzbox', 'ebass', 'rockkit', 'tenor', 'upright', 'cello', 'timpani', 'piano', 'kit'],
      chords: [[38,53,60,64],[38,53,60,64],[43,53,59,64],[38,53,60,64],[46,57,62,65],[45,55,61,64],[38,53,60,64],[45,55,61,64]], melody: [[[0.5,69],[1,72],[1.5,74],[2.5,72]],[[0,69],[1.5,67],[2,65]],[[0.5,67],[1,71],[1.5,74],[2.5,77]],[[0,74],[2,72],[2.5,69]],[[0.5,74],[1,77],[1.5,79],[2.5,77]],[[0,76],[1.5,73],[2,69]],[[0,74],[0.5,72],[1,69],[1.5,68],[2,67],[2.5,65]],[[0,62]]],
      parts: {
        M: { chords: [[38,53,57,62],[37,53,57,62],[36,53,57,62],[35,53,56,62]],
          melody: [[[1,81],[2.5,77]],[[1,77],[2.5,74]],[[1,74],[2.5,69]],[[1,68],[2,71],[3,74]]] },
        N: { chords: [[38,53,57,62],[37,53,57,62],[36,53,57,62],[35,53,56,62],[34,55,58,62],[33,55,61,64],[32,53,59,62],[33,55,61,64]],
          melody: [[[1,81],[2.5,77]],[[1,77],[2.5,74]],[[1,74],[2.5,69]],[[1,68],[2.5,65]],[[1,74],[2,79],[3,77]],[[1,76],[2.5,73]],[[1,71],[2,74],[3,77]],[[1,76],[2,73],[3,69]]] },
        A: { chords: [[38,53,60,64],[38,53,60,64],[43,53,59,64],[38,53,60,64],[46,57,62,65],[45,55,61,64],[38,53,60,64],[45,55,61,64]],
          melody: [[[0.5,69],[1,72],[1.5,74],[2.5,72]],[[0,69],[1.5,67],[2,65]],[[0.5,67],[1,71],[1.5,74],[2.5,77]],[[0,74],[2,72],[2.5,69]],[[0.5,74],[1,77],[1.5,79],[2.5,77]],[[0,76],[1.5,73],[2,69]],[[0,74],[0.5,72],[1,69],[1.5,68],[2,67],[2.5,65]],[[0,62]]] },
        B: { chords: [[43,53,58,62],[38,53,60,64],[39,55,58,62],[45,55,61,64],[43,53,58,62],[38,53,60,64],[46,57,62,65],[45,55,61,64]],
          melody: [[[0,70],[1.5,69],[2,67]],[[0,69],[1.5,67],[2,65]],[[0,67],[1,70],[2,74]],[[0,73],[2,69]],[[0,74],[1.5,72],[2,70]],[[0,69],[1.5,72],[2,74]],[[0,77],[1.5,74],[2,70]],[[0,69],[1,73],[2,76]]] } },
      pent: [50,53,55,57,60,62,65,67,69,72,74] },
    { id: 'carousel', trim: 1, name: 'Carousel', mood: 'Golden ticket: an accordion waltz at the fair, with a clarinet, bells and a tambourine', bpm: 118, beats: 3, style: 'carousel', form: 'AABA', with: ['accordion', 'clarinet', 'glock', 'tuba', 'guitar', 'kit'],
      chords: [[48,59,64,67],[45,60,64,67],[41,57,60,64],[43,59,62,65],[45,60,64,69],[38,57,60,65],[43,59,62,67],[43,59,62,65]], melody: [[[0,79],[1,76],[2,79]],[[0,84],[2,79]],[[0,81],[1,77],[2,81]],[[0,79],[2,74]],[[0,76],[1,81],[2,84]],[[0,81],[1,77],[2,74]],[[0,79],[1,83],[2,79]],[[0,77],[2,74]]],
      parts: {
        A: { chords: [[48,59,64,67],[45,60,64,67],[41,57,60,64],[43,59,62,65],[45,60,64,69],[38,57,60,65],[43,59,62,67],[43,59,62,65]],
          melody: [[[0,79],[1,76],[2,79]],[[0,84],[2,79]],[[0,81],[1,77],[2,81]],[[0,79],[2,74]],[[0,76],[1,81],[2,84]],[[0,81],[1,77],[2,74]],[[0,79],[1,83],[2,79]],[[0,77],[2,74]]] },
        B: { chords: [[41,57,60,64],[43,59,62,67],[40,59,64,67],[45,60,64,69],[38,57,60,65],[43,59,62,65],[48,60,64,67],[43,59,62,65]],
          melody: [[[0,81],[2,84]],[[0,83],[1,81],[2,79]],[[0,79],[2,76]],[[0,76],[1,79],[2,81]],[[0,77],[1,81],[2,77]],[[0,79],[2,74]],[[0,76],[1,79],[2,84]],[[0,79]]] } },
      pent: [60,62,64,67,69,72,74,76,79,81,84] }
  ];

  var bars = {
    piano: function (ctx, dest, th, chord, melody, t, beat, len) {
      voice(ctx, dest, hz(chord[0]), t, 0.11, len * 1.2, 0.05, FELT);
      for (var b = 0, i = 0; b < th.beats; b += 0.5, i++) {
        var tone = chord[[1, 2, 3, 2, 1, 2, 3, 1][i]];
        voice(ctx, dest, hz(tone + 12), t + b * beat, 0.042, beat * 2.2, 0.012, FELT);
      }
      if (melody) melody.forEach(function (n) { voice(ctx, dest, hz(n[1]), t + n[0] * beat, 0.09, beat * 3, 0.012, FELT); });
    },
    kalimba: function (ctx, dest, th, chord, melody, t, beat) {
      // A bouncing off-beat pattern with very short, woody notes and no held harmony.
      [[0, 1], [0.75, 2], [1.5, 3], [2, 2], [2.75, 3], [3.5, 1]].forEach(function (p) {
        voice(ctx, dest, hz(chord[p[1]]), t + p[0] * beat, 0.1, 0.62, 0.003, WOOD);
      });
      voice(ctx, dest, hz(chord[0]), t, 0.13, 0.75, 0.005, PIZZ);
      voice(ctx, dest, hz(chord[0] + 7), t + 2.5 * beat, 0.07, 0.55, 0.005, PIZZ);
      if (melody) melody.forEach(function (n) { voice(ctx, dest, hz(n[1]), t + n[0] * beat, 0.11, 0.8, 0.003, WOOD); });
    },
    waltz: function (ctx, dest, th, chord, melody, t, beat) {
      // Oom-pah-pah under a high, glassy music box.
      voice(ctx, dest, hz(chord[0]), t, 0.15, 0.7, 0.006, PIZZ);
      [1, 2].forEach(function (b) {
        voice(ctx, dest, hz(chord[1]), t + b * beat, 0.05, 0.42, 0.006, PIZZ);
        voice(ctx, dest, hz(chord[2]), t + b * beat, 0.05, 0.42, 0.006, PIZZ);
        voice(ctx, dest, hz(chord[3]), t + b * beat, 0.05, 0.42, 0.006, PIZZ);
      });
      if (melody) melody.forEach(function (n) { voice(ctx, dest, hz(n[1]), t + n[0] * beat, 0.065, 1.5, 0.002, BOX); });
    },
    dream: function (ctx, dest, th, chord, melody, t, beat, len) {
      // Low, held and spacious: a swelling bed, a deep bass and a few shimmering notes.
      swell(ctx, dest, hz(chord[0]), t, 0.085, len * 1.1, 1.2, 420);
      chord.slice(1).forEach(function (m) { swell(ctx, dest, hz(m), t + 0.1, 0.038, len * 1.15, 1.8, 900); });
      vibe(ctx, dest, hz(chord[2] + 12), t + 0.5 * beat, 0.04, beat * 3);
      if (melody) melody.forEach(function (n) { vibe(ctx, dest, hz(n[1]), t + n[0] * beat, 0.11, beat * 3.4); });
    }
  };
  Object.assign(bars, {
    noon: function (ctx, dest, th, chord, melody, t, beat) {
      // A relaxed midday swing: soft bass, a guitar on the off-beats and a warm vibraphone tune.
      voice(ctx, dest, hz(chord[0]), t, 0.1, 0.8, 0.006, PIZZ);
      voice(ctx, dest, hz(chord[0] + 7), t + 2 * beat, 0.07, 0.65, 0.006, PIZZ);
      [1, 2.5, 3.5].forEach(function (b, n) {
        [1, 2, 3].forEach(function (i) { voice(ctx, dest, hz(chord[i]), t + b * beat + i * 0.012, n === 0 ? 0.04 : 0.03, 0.42, 0.004, GUITAR); });
      });
      if (melody) melody.forEach(function (n) { vibe(ctx, dest, hz(n[1]), t + n[0] * beat, 0.1, beat * 2.2); });
    },
    snow: function (ctx, dest, th, chord, melody, t, beat) {
      // Plucked strings march softly underneath, with a low, staccato celesta on top.
      voice(ctx, dest, hz(chord[0]), t, 0.1, 0.5, 0.004, PIZZ);
      voice(ctx, dest, hz(chord[1]), t + 2 * beat, 0.075, 0.45, 0.004, PIZZ);
      [1, 3].forEach(function (b) {
        voice(ctx, dest, hz(chord[2]), t + b * beat, 0.035, 0.28, 0.004, PIZZ);
        voice(ctx, dest, hz(chord[3]), t + b * beat, 0.035, 0.28, 0.004, PIZZ);
      });
      if (melody) melody.forEach(function (n) { voice(ctx, dest, hz(n[1]), t + n[0] * beat, 0.07, 0.75, 0.002, CELESTA); });
    },
    meadow: function (ctx, dest, th, chord, melody, t, beat) {
      // A bouncy ukulele strum, a light bass and a whistled tune. Nothing is held, so it stays airy.
      voice(ctx, dest, hz(chord[0]), t, 0.085, 0.42, 0.005, PIZZ);
      voice(ctx, dest, hz(chord[0] + 7), t + 2 * beat, 0.065, 0.38, 0.005, PIZZ);
      [[0, 0.05], [1, 0.034], [1.5, 0.042], [2.5, 0.034], [3, 0.046], [3.5, 0.032]].forEach(function (p) {
        [1, 2, 3].forEach(function (i) { voice(ctx, dest, hz(chord[i]), t + p[0] * beat + i * 0.014, p[1], 0.3, 0.003, GUITAR); });
      });
      if (melody) melody.forEach(function (n, i) {
        var next = melody[i + 1] ? melody[i + 1][0] : n[0] + 1, d = Math.min(1, next - n[0]) * beat;
        whistle(ctx, dest, hz(n[1]), t + n[0] * beat, 0.05, d * 0.92);
      });
    },
    bossa: function (ctx, dest, th, chord, melody, t, beat) {
      // A busy little beach band with no held chords: steel drum lead, marimba runs, plucky guitar, walking bass and clave.
      [[0, 0], [1.5, 7], [2, 12], [3, 7], [3.5, 10]].forEach(function (p, i) {
        voice(ctx, dest, hz(chord[0] + p[1]), t + p[0] * beat, i % 2 ? 0.08 : 0.125, 0.6, 0.005, PIZZ);
      });
      [0.5, 1.5, 2.5, 3, 3.5].forEach(function (b) {
        [1, 2, 3].forEach(function (i) { voice(ctx, dest, hz(chord[i]), t + b * beat + i * 0.01, 0.036, 0.26, 0.003, GUITAR); });
      });
      // Marimba runs fill the gaps between phrases.
      [[0.25, 3], [0.75, 2], [1.25, 1], [2.25, 2], [2.75, 3], [3.25, 2]].forEach(function (p) {
        voice(ctx, dest, hz(chord[p[1]] + 12), t + p[0] * beat, 0.03, 0.34, 0.002, WOOD);
      });
      [0, 1, 2.5, 3.5].forEach(function (b) { voice(ctx, dest, 1250, t + b * beat, 0.03, 0.07, 0.001, [[1, 1], [2.3, 0.3, 0.5]]); });
      if (melody) melody.forEach(function (n) {
        voice(ctx, dest, hz(n[1]), t + n[0] * beat, 0.095, 0.85, 0.004, STEEL);
        voice(ctx, dest, hz(n[1]), t + (n[0] + 0.25) * beat, 0.036, 0.5, 0.004, STEEL);
      });
    },
    coast: function (ctx, dest, th, chord, melody, t, beat, len) {
      // A soft low pad that breathes in and out like the tide, under slow piano chords that are left to ring.
      swell(ctx, dest, hz(chord[0]), t, 0.07, len * 1.2, 1.6, 360);
      swell(ctx, dest, hz(chord[0] + 7), t + 0.2, 0.026, len * 1.15, 2, 520);
      [[0, 1, 0.04], [0.5, 2, 0.03], [1, 3, 0.03], [2.5, 2, 0.026]].forEach(function (p) {
        voice(ctx, dest, hz(chord[p[1]]), t + p[0] * beat, p[2], beat * 4.5, 0.02, FELT);
      });
      if (melody) melody.forEach(function (n) { voice(ctx, dest, hz(n[1]), t + n[0] * beat, 0.07, beat * 4, 0.025, FELT); });
      // The lighthouse bell, far away, every other bar.
      if (chord === th.chords[0] || chord === th.chords[4]) voice(ctx, dest, hz(chord[3] + 24), t + 3 * beat, 0.014, 3.5, 0.004, BELL);
    },
    amber: function (ctx, dest, th, chord, melody, t, beat, len) {
      swell(ctx, dest, hz(chord[0] + 12), t, 0.075, len * 1.02, 0.5, 620);
      [1, 2].forEach(function (b) { [1, 2, 3].forEach(function (i) { voice(ctx, dest, hz(chord[i]), t + b * beat, 0.028, 0.75, 0.01, FELT); }); });
      if (melody) melody.forEach(function (n, i) {
        var next = melody[i + 1] ? melody[i + 1][0] : th.beats;
        swell(ctx, dest, hz(n[1]), t + n[0] * beat, 0.075, (next - n[0]) * beat, 0.09, 1300);
      });
    }
  });
  // How long each note of a tune may last: until the next one, and never past the bar.
  function lengths(melody, beats, most) { return melody.map(function (n, i) { return Math.min(most, (melody[i + 1] ? melody[i + 1][0] : beats) - n[0]); }); }
  Object.assign(bars, {
    skate: function (ctx, dest, th, chord, melody, t, beat, len) {
      // Long glides: a harp rolls up and back over soft strings, and the celesta skates on top.
      voice(ctx, dest, hz(chord[0]), t, 0.1, len * 1.1, 0.01, FELT);
      swell(ctx, dest, hz(chord[1]), t, 0.024, len * 1.15, 0.7, 800); swell(ctx, dest, hz(chord[2]), t + 0.05, 0.02, len * 1.15, 0.8, 800);
      [1, 2, 3, 3, 2, 1].forEach(function (c, i) { voice(ctx, dest, hz(chord[c] + (i === 3 ? 12 : 0)), t + i * beat / 2, 0.034, 1.3, 0.004, STEEL); });
      if (melody) melody.forEach(function (n) { voice(ctx, dest, hz(n[1]), t + n[0] * beat, 0.085, 1.5, 0.003, CELESTA); });
    }
  });
  /* ---------- Real instruments ---------- */
  // Recorded notes, packed by tools/sounds/bank.py: one file for each instrument in snd/, many short MP3s one after the other, as [note, bytes].
  // Sources and licences: snd/licenses.txt.
  var BANK = { timpani: [[36,10800],[40,10800],[44,10800],[48,10800],[52,10800]], kit: [['bass',5832],['snare',2376],['rim',1512],['tamb',2376],['shaker',1080],['hat',1296],['wood',1728],['clave',1944],['triangle',7776],['cymbal',11232],['clap',1944]], fans: [['hey',8352],['hey2',8352],['whoa',22176],['whoa2',20736],['yeah',21600],['cheer',37440],['goal',42336],['claps',4032],['claps2',4032]], piano: [[36,31752],[44,31752],[52,31752],[60,31752],[64,25704],[68,25704],[72,25704],[76,25704],[80,25704],[84,25704]], guitar: [[40,12528],[44,12528],[48,12528],[52,12528],[56,12528],[60,12528],[64,12528],[68,12528],[72,12528],[76,12528],[80,12528]], bass: [[28,9504],[32,9504],[36,9504],[40,9504],[44,9504],[48,9504],[52,9504]], clarinet: [[56,18576],[60,18576],[64,18576],[68,18576],[72,18576],[76,18576],[80,18576],[84,18576]], cello: [[40,28080],[47.04,28080],[53.01,28080],[60.02,28080],[64,28080],[71.01,28080]], whistle: [[72,13824],[76,13824],[80,13824],[84,13824],[88,13824]], accordion: [[56,13824],[60,13824],[64,13824],[68,13824],[72,13824],[76,13824],[80,13824],[84,13824],[88,13824]], glock: [[76,11232],[80,11232],[84,11232],[88,11232],[92,11232],[96,11232],[100,11232]], tuba: [[34,7776],[40.99,7776],[46.04,7776],[49.91,7776]], harmonica: [[60,14904],[64,14904],[68,14904],[72,14904],[76,14904],[80,14904],[84,14904]], nylon: [[40.02,16632],[43.11,16632],[47.1,16632],[50.07,16632],[53.05,16632],[57.1,16632],[60.08,16632],[64,16632],[67.04,16632],[71.14,13860],[74.11,9324],[76.99,11340],[81.09,11844],[84.07,6804]], upright: [[27,12600],[30,12600],[32.92,12600],[35.91,12600],[39.04,12600],[42.01,12600],[44.9,12600],[48.03,12600],[50.9,12600]], kawai: [[35.9,21672],[41.93,21672],[48.01,21672],[53.94,21672],[59.97,21672],[62.96,21672],[68.99,14616],[72.02,18900],[75.04,18900],[81.02,11088],[83.98,15120]], flute: [[59.99,19584],[64,19584],[68.87,19584],[72.01,19584],[75.98,19584],[81.01,19584]], folkharp: [[48.05,12852],[52.07,12852],[56.05,12852],[59.99,12852],[64.04,12852],[68.06,12852],[71.97,10332],[75.93,10332],[80.03,10332],[84.03,10332]], tpt: [[53.03,14616],[56.97,14616],[59.84,14616],[63,14616],[67.05,14616],[69.96,14616],[73.98,14616],[76.88,14616],[80.99,14616]], alto: [[49.01,14616],[53,14616],[56.99,14616],[61,14616],[65,14616],[68.99,14616],[72.99,14616],[76.99,14616]], tenor: [[48.01,13860],[52,13860],[56,13860],[60,13860],[64,13860],[68,13860],[72,13860],[75.99,13860]], bone: [[41.01,13104],[45.98,13104],[50,13104],[53,13104],[60,13104],[63,13104]], sousa: [[28.89,8316],[31.97,8316],[35.03,8316],[38.04,8316],[41.06,8316],[44.02,8316],[47.01,8316]], drive: [[54.98,17388],[59.02,17388],[63.99,14616],[71,14616],[77.03,14616]], jazzbox: [[39.99,16632],[45.28,16632],[50.04,16632],[55.02,16632],[59.02,16632],[63.99,14616],[71.01,14616],[77.03,14616]], ebass: [[28.26,10332],[32.99,8316],[35.99,8316],[39.07,8316],[42.05,8316],[44.9,8316],[51.02,8316]], rockkit: [['kick',4320],['snare',4032],['snare2',4032],['ghost',2592],['hat',2016],['hat2',2016],['open',6336],['ride',10368],['bell',10368],['crash',14976],['tom1',5472],['tom2',7200],['stick',2304]], power: [[40,19872],[42,19872],[44,19872],[46,19872],[48,19872],[50,19872]], strings: [[42.97,27000],[50.04,27000],[53.05,27000],[57,27000],[60.02,27000],[64,27000],[67.12,27000]] };
  var banks = {};   // name: { notes: [[note, AudioBuffer]] } once it is ready, or { failed } when it could not be had
  function fetchBank(ctx, name) {
    var b = banks[name]; if (b) return b.wait;
    b = banks[name] = { notes: null, failed: false };
    var bail = function () { b.failed = true; setTimeout(function () { if (banks[name] === b) delete banks[name]; }, 20000); };
    try {
      b.wait = fetch('snd/' + name + '.mp3').then(function (r) { if (!r.ok && r.status) throw 0; return r.arrayBuffer(); }).then(function (all) {
        var at = 0; return Promise.all(BANK[name].map(function (q) { var bit = all.slice(at, at += q[1]); return new Promise(function (ok, no) { var p = ctx.decodeAudioData(bit, ok, no); if (p && p.catch) p.catch(no); }).then(function (buf) { return [q[0], buf]; }); }));
      }).then(function (notes) { b.notes = notes; }).catch(bail);
    } catch (e) { bail(); b.wait = Promise.resolve(); }
    return b.wait;
  }
  // Everything a song plays with, fetched ahead; resolves when it is there. need() asks the same and says whether it is.
  function prepare(ctx, i) { return Promise.all((THEMES[i].with || []).map(function (n) { return fetchBank(ctx, n); })); }
  function need(ctx, i) { var w = THEMES[i].with || []; w.forEach(function (n) { fetchBank(ctx, n); }); return w.every(function (n) { var b = banks[n]; return b && (b.notes || b.failed); }); }
  // Instruments that none of these songs use are put away again.
  function keepOnly(list) { var use = {}; list.forEach(function (i) { (THEMES[i] && THEMES[i].with || []).forEach(function (n) { use[n] = 1; }); }); Object.keys(banks).forEach(function (n) { if (!use[n] && banks[n].notes) delete banks[n]; }); }
  // One note of a real instrument (or one hit, by its name). dur: how long it is held; without it, it rings out.
  // o: a (soft start, seconds), r (letting go), cut (a darker tone, Hz), tune (cents), pan; and what a player does with a held note: scoop (cents it
  // slides up from), vib (cents the pitch rocks by once the note has settled), swell (how far it dips and comes back, 0..1), alt (another take of it).
  function play(ctx, dest, name, m, t, vol, dur, o) {
    o = o || {}; var b = banks[name], best = null, want = m + (o.alt || 0);
    if (!b || !b.notes) { if (typeof m === 'number') voice(ctx, dest, hz(m), t, vol * 0.4, dur || 1, 0.01, FELT); return; }
    b.notes.forEach(function (q) { if (typeof m === 'string' ? q[0] === m : typeof q[0] === 'number' && (!best || Math.abs(q[0] - want) < Math.abs(best[0] - want))) best = q; }); if (!best) return;
    var src = ctx.createBufferSource(), g = ctx.createGain(), rate = Math.pow(2, ((typeof m === 'number' ? m - best[0] : 0) + (o.tune || 0) / 100) / 12), full = best[1].duration / rate, end = dur ? Math.min(dur, full) : full, a = o.a || 0.004, rel = Math.min(o.r || 0.12, end * 0.6), out = g, lv = vol, f, lfo, deep;
    src.buffer = best[1]; src.playbackRate.value = rate; g.gain.value = 0; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a);
    if (o.scoop) { src.playbackRate.setValueAtTime(rate * Math.pow(2, -o.scoop / 1200), t); src.playbackRate.linearRampToValueAtTime(rate, t + 0.085); }
    if (o.vib && end > 0.6) {
      lfo = ctx.createOscillator(); deep = ctx.createGain(); lfo.frequency.value = o.rate || 5.1; deep.gain.value = 0; deep.gain.setValueAtTime(0, t + 0.28); deep.gain.linearRampToValueAtTime(rate * o.vib * 0.000578, t + Math.min(end, 0.75));
      lfo.connect(deep); deep.connect(src.playbackRate); lfo.start(t); lfo.stop(t + end + rel + 0.05);
    }
    if (o.swell && end > 0.5) { g.gain.linearRampToValueAtTime(vol * (1 - o.swell), t + a + 0.16); lv = vol * (1 - o.swell * 0.25); g.gain.linearRampToValueAtTime(lv, Math.max(t + a + 0.17, t + end - rel * 0.4 - 0.01)); }
    if (dur && end < full) { g.gain.setValueAtTime(lv, Math.max(t + a + (o.swell && end > 0.5 ? 0.17 : 0), t + end - rel * 0.4)); g.gain.linearRampToValueAtTime(0, t + end + rel * 0.6); }
    if (o.cut) { f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.cut; f.Q.value = 0.4; src.connect(f); f.connect(g); } else src.connect(g);
    if (o.pan && ctx.createStereoPanner) { out = ctx.createStereoPanner(); out.pan.value = o.pan; g.connect(out); }
    out.connect(dest); src.start(t); src.stop(t + Math.min(full, end + rel) + 0.05); src.onended = function () { g.disconnect(); if (f) f.disconnect(); if (deep) deep.disconnect(); if (out !== g) out.disconnect(); };
  }
  /* ---------- Players with more life in them: struck and plucked strings, brass, drums, a room to play in, and a crowd ---------- */
  var kit = typeof WeakMap === 'function' ? new WeakMap() : null;
  function kitOf(ctx) { var k = kit && kit.get(ctx); if (!k) { k = { str: {}, rooms: kit ? new WeakMap() : null }; if (kit) kit.set(ctx, k); } return k; }
  function dice(seed) { var x = seed | 0 || 1; return function () { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x >>> 0) / 4294967296; }; }
  // The same bus, with a soft room around it: a short, dark echo made once for each song.
  function room(ctx, dest, wet) {
    var k = kitOf(ctx), r = k.rooms && k.rooms.get(dest); if (r) return r;
    if (!k.ir) { var n = Math.round(ctx.sampleRate * 1.7), b = k.ir = ctx.createBuffer(2, n, ctx.sampleRate); for (var c = 0; c < 2; c++) { var d = b.getChannelData(c), q = dice(5 + c * 91), lp = 0; for (var i = 0; i < n; i++) { var u = i / n; lp += (q() * 2 - 1 - lp) * (0.34 - 0.27 * u); d[i] = lp * Math.pow(1 - u, 3.2) * (i < 700 ? i / 700 : 1); } } }
    var inp = ctx.createGain(), send = ctx.createGain(), v = ctx.createConvolver(); v.buffer = k.ir; send.gain.value = wet; inp.connect(dest); inp.connect(send); send.connect(v); v.connect(dest);
    if (k.rooms) k.rooms.set(dest, inp); return inp;
  }
  // Nobody plays like a clock: every note comes a hair early or late (t, seconds) and a little softer or louder (v).
  function human(seed, loose) { var q = dice(seed * 7919 + 17); q(); q(); return { t: function () { return (q() - 0.5) * 2 * loose + loose; }, v: function () { return 0.9 + 0.2 * q(); } }; }
  function under(m, chord) { var best = m - 3, i; for (i = 3; i < 10; i++) if (chord.some(function (c) { return (m - i - c) % 12 === 0; })) { best = m - i; break; } return best; }
  var FANS = 0.55;   // how loud the fans of Matchday are next to the band
  Object.assign(bars, {
    match: function (ctx, dest, th, chord, melody, t, beat, len, S) {
      // A street band on its way to the ground, in no hurry, and the fans around it. The alto sax has the tune first, then the trumpets take it, with
      // everybody's own line around them: a sousaphone that walks, a trombone that slides in between, a drummer with a loose wrist. The fans are real
      // people: they clap on the off-beats, shout "hey!" when a line ends, and once in a while something nearly happens and all of them go "whoooa".
      var D = room(ctx, dest, 0.24), H = human(S.bar, 0.012), sw = function (b) { var w = Math.floor(b), x = b - w; return t + (w + (x === 0.5 ? 0.6 : x === 0.75 ? 0.82 : x)) * beat; }, fan = function (what, b, vol, pan) { play(ctx, dest, 'fans', what, sw(b), vol * FANS, 0, { pan: pan || 0 }); }, clap = function (b, vol) { fan(b % 2 ? 'claps' : 'claps2', b, vol, b % 2 ? 0.18 : -0.18); };
      // One player and one note: they lean into it from just below, let it settle, and only then does it begin to sing.
      var blow = function (name, m, b, beats, vol, o) { var d = beats * beat; play(ctx, D, name, m, sw(b) + H.t(), vol * (name === 'sousa' ? 0.8 : 1.9) * H.v(), d, Object.assign({ a: 0.018, r: 0.1, scoop: d > 0.45 ? 26 : 10, vib: d > 0.8 ? 11 : 0, swell: d > 0.7 ? 0.24 : 0 }, o || {})); };
      var drum = function (n, b, vol, pan) { play(ctx, D, 'rockkit', n, sw(b) + H.t() * 0.6, vol * 0.85 * H.v(), 0, { pan: pan || 0 }); }, tuba = function (m, b, beats, vol) { while (m > 47) m -= 12; blow('sousa', m, b, beats, vol, { scoop: 0, vib: 0, swell: 0, a: 0.012, r: 0.14, pan: -0.1 }); };
      if (S.last) {
        [0, 1.5, 2].forEach(function (b, i) { var d = i === 2 ? 1.9 : 0.36; blow('tpt', chord[3] + 5, b, d, 0.2, { pan: 0.15 }); blow('tpt', chord[2], b, d, 0.13, { pan: 0.25, alt: 3 }); blow('alto', chord[3], b, d, 0.15, { pan: -0.2 }); blow('tenor', chord[1], b, d, 0.14, { pan: -0.3 }); blow('bone', chord[2] - 12, b, d, 0.18, { pan: 0.3 }); tuba(chord[0] - 12, b, d, 0.34); drum('kick', b, 0.42); drum('snare', b, 0.18); });
        drum('crash', 2, 0.2, 0.2); fan('goal', 1.4, 0.85); fan('cheer', 2.2, 0.4, -0.25); return;
      }
      // The drums: a big bass drum on one and three, and a snare that chatters around the off-beats and never plays two bars quite the same.
      drum('kick', 0, 0.34); drum('kick', 2, 0.25); if (S.k % 2) drum('kick', 3.5, 0.16); drum('snare', 1, 0.2); drum(S.k % 2 ? 'snare2' : 'snare', 3, 0.22);
      (S.k % 2 ? [0.5, 1.5, 1.75, 2.5, 3.5] : [0.5, 1.5, 2.5, 2.75]).forEach(function (b) { drum('ghost', b, b % 1 === 0.75 ? 0.07 : 0.1); }); [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].forEach(function (b, i) { drum(i % 2 ? 'hat2' : 'hat', b, i % 2 ? 0.05 : 0.085, 0.25); });
      if (S.k === 0 && S.n) drum('crash', 0, 0.13, 0.25); if (S.k % 8 === 7) [[2, 'snare2', 0.12], [2.5, 'snare', 0.15], [3, 'tom1', 0.22], [3.5, 'tom2', 0.26]].forEach(function (q) { drum(q[1], q[0], q[2]); });
      // The sousaphone walks: root, fifth, and a step or two towards wherever the band is going next.
      var R = chord[0] - 12, five = R + (R > 33 ? -5 : 7), to = S.next[0] - 12; while (R < 29) R += 12; while (to < 29) to += 12; tuba(R, 0, 0.8, 0.29); tuba(five < 29 ? five + 12 : five, 2, 0.75, 0.24); if (S.k % 2) { tuba(to > R ? to - 2 : to + 2, 3, 0.42, 0.21); tuba(to > R ? to - 1 : to + 1, 3.5, 0.36, 0.21); }
      var L = lengths(melody, 4, 2), sing = function (name, up, vol, o) { melody.forEach(function (n, i) { blow(name, n[1] + up, n[0], Math.max(0.3, L[i] * (L[i] > 0.9 ? 0.92 : 0.8)), vol * (n[0] % 1 ? 0.86 : 1), o); }); }, third = function (name, down, vol, o) { melody.forEach(function (n, i) { blow(name, under(n[1], chord) - down, n[0], Math.max(0.3, L[i] * (L[i] > 0.9 ? 0.9 : 0.78)), vol, o); }); };
      if (S.part === 'B') {
        // The middle: low and easy. Trombone and tenor sax have the tune, the alto a line above, and the stand keeps time.
        sing('bone', -24, 0.2, { pan: 0.22 }); sing('tenor', -12, 0.17, { pan: -0.12 }); third('alto', 0, 0.075, { pan: -0.3 }); if (S.k % 2) [[3, 3], [3.5, 2]].forEach(function (q) { blow('tpt', chord[q[1]] + 12, q[0], 0.3, 0.085, { pan: 0.3 }); });
        clap(1, 0.3); clap(3, 0.34); if (S.k % 2) clap(3.5, 0.26); if (S.k === 3) fan('hey', 3, 0.66); if (S.k === 5) fan('whoa2', 0, 0.6); if (S.k === 7) fan('yeah', 1, 0.62); return;
      }
      // Trombone and tenor sax keep the off-beats, short and soft.
      if (S.k % 4 !== 3) [1, 3].forEach(function (b) { blow('bone', chord[1] - (chord[1] > 59 ? 12 : 0), b, 0.3, 0.1, { pan: 0.3 }); if (S.again) blow('tenor', chord[2], b, 0.3, 0.07, { pan: -0.3 }); }); else blow('bone', chord[2] - 12, 1, 1.6, 0.13, { pan: 0.3 });
      if (S.again) { sing('tpt', 0, 0.185, { pan: 0.1 }); third('alto', 0, 0.12, { pan: -0.22 }); sing('tenor', -12, 0.085, { pan: -0.3 }); }
      else { sing('alto', -12, 0.25, { pan: -0.08 }); if (S.k === 3) [[2.5, 71], [3, 74], [3.5, 71]].forEach(function (q) { blow('tpt', q[1], q[0], 0.34, 0.1, { pan: 0.28 }); }); if (S.k === 7) [[1.5, 67], [2, 72], [2.5, 74], [3, 76], [3.5, 74]].forEach(function (q) { blow('tpt', q[1], q[0], 0.4, 0.13, { pan: 0.2 }); }); }
      if (S.k === 1 || S.k === 5) { clap(3, 0.36); fan('hey', 3, 0.6, 0.15); } else if (S.k === 2 || S.k === 6) [0, 1, 2, 2.5, 3].forEach(function (b) { clap(b, 0.34); }); else { clap(1, 0.2); clap(3, 0.24); }
      if (S.k === 3) fan('whoa', 1.5, 0.85); if (S.k === 7) fan(S.n === 0 ? 'cheer' : 'whoa2', 1, S.n === 0 ? 0.62 : 0.85);
    },
    brook: function (ctx, dest, th, chord, melody, t, beat, len, S) {
      // The first warm morning: thumb and fingers on a classical guitar, a flute with all the time in the world, a double bass that only leans in, and a
      // few drops from the harp. In the middle the guitar has the tune, and the flute waits.
      var D = room(ctx, dest, 0.34), H = human(S.bar + 40, 0.012), g = function (m, b, vol, o) { play(ctx, D, 'nylon', m, t + b * beat + H.t(), vol * H.v(), S.last ? 0 : (o && o.len || 4.1 - b) * beat, Object.assign({ pan: -0.14, r: 0.3 }, o || {})); }, drops = function (list, b0, step, vol) { list.forEach(function (m, i) { play(ctx, D, 'folkharp', m, t + (b0 + i * step) * beat + H.t(), vol * 1.4 * (1 - i * 0.1), 0, { pan: 0.3 }); }); };
      if (S.last) { [43, 59, 62, 67, 71, 74].forEach(function (m, i) { g(m, i * 0.16, i ? 0.15 : 0.2); }); play(ctx, D, 'upright', 43, t, 0.13, len); play(ctx, D, 'flute', 74, t + 0.5 * beat, 0.12, 2.1, { a: 0.09, r: 0.5, pan: 0.12 }); drops([74, 79, 83], 2, 0.5, 0.07); return; }
      play(ctx, D, 'upright', chord[0], t + H.t(), 0.085 * H.v(), beat * 1.9, { r: 0.35 }); if (S.part === 'B' || S.k % 4 === 3) play(ctx, D, 'upright', chord[0] + (chord[0] > 43 ? -5 : 7), t + 2 * beat + H.t(), 0.055 * H.v(), beat * 1.6, { r: 0.35 });
      if (S.part === 'B') {
        // Broken chords, slower, with the tune on the top string.
        g(chord[0], 0, 0.13); [[0.5, 1], [1.5, 2], [2.5, 1], [3.5, 2]].forEach(function (q) { g(chord[q[1]], q[0], 0.075); });
        var Q = lengths(melody, 4, 4); melody.forEach(function (n, i) { g(n[1], n[0], 0.165 - (n[0] % 1 ? 0.02 : 0), { pan: 0, a: 0.007, cut: 3400, len: Q[i] + 0.1 }); if (i === 0) g(under(n[1], chord), n[0], 0.08); });
        drops(S.k % 2 ? [chord[2] + 12, chord[3] + 12] : [chord[3] + 12], S.k % 2 ? 2.5 : 3, 0.5, 0.06); return;
      }
      g(chord[0], 0, 0.165); g(chord[0] + (chord[0] > 43 ? -5 : 7), 2, 0.115);
      [[0.5, 2, 0.085], [1, 3, 0.1], [1.5, 1, 0.08], [2.5, 2, 0.085], [3, 3, 0.1], [3.5, 1, 0.075]].forEach(function (q) { if (S.k === 7 && q[0] > 2.5) return; g(chord[q[1]], q[0], q[2]); });
      var L = lengths(melody, 4, 3); melody.forEach(function (n, i) { var d = L[i] * beat; play(ctx, D, 'flute', n[1], t + n[0] * beat + 0.012 + H.t() * 0.6, (S.again ? 0.15 : 0.14) * (0.97 + 0.06 * (H.v() - 0.9)) * (n[1] > 76 ? 0.86 : 1), d * (i === melody.length - 1 ? 0.86 : 1.02), { a: i ? 0.055 : 0.085, r: 0.2, pan: 0.12, cut: 4200 }); });
      // The harp answers where the flute breathes.
      if (S.k === 3) drops([62, 66, 69, 74], 1.5, 0.5, 0.07); if (S.k === 7) drops([67, 71, 74, 79], 1.5, 0.5, 0.075); if (S.again && S.k % 2 === 0) drops([chord[3] + 12], 3.5, 0, 0.05);
    },
    breeze: function (ctx, dest, th, chord, melody, t, beat) {
      // Thumb and fingers: an unhurried guitar pattern with a light push before the third beat.
      voice(ctx, dest, hz(chord[0]), t, 0.1, 1.3, 0.005, GUITAR); voice(ctx, dest, hz(chord[0] + 7), t + 2 * beat, 0.07, 1.1, 0.005, GUITAR);
      [[0.5, 2], [1, 3], [1.5, 1], [1.75, 2], [2.5, 3], [3, 2], [3.5, 3]].forEach(function (p) { voice(ctx, dest, hz(chord[p[1]]), t + p[0] * beat, 0.05, 0.95, 0.004, GUITAR); });
      if (melody) melody.forEach(function (n) { vibe(ctx, dest, hz(n[1]), t + n[0] * beat, 0.085, beat * 2.4); });
    },
    folk: function (ctx, dest, th, chord, melody, t, beat, len, S) {
      // A golden afternoon: an old upright piano by the window has the tune, and nobody hurries it. A guitar picks the chords underneath from the first
      // bar; a double bass and a small group of cellos come in when the tune comes round again, and in the middle they carry it.
      var D = room(ctx, dest, 0.3), H = human(S.bar + 90, 0.012), key = function (m, b, vol, o) { play(ctx, D, 'kawai', m, t + b * beat + H.t(), vol * H.v(), 0, Object.assign({ pan: 0.05 }, o || {})); }, pick = function (m, b, vol) { play(ctx, D, 'nylon', m, t + b * beat + H.t(), vol * H.v(), S.last ? 0 : (4.1 - b) * beat, { pan: -0.2, cut: 3600, r: 0.3 }); };
      if (S.last) { [43, 50, 55, 59, 62, 67].forEach(function (m, i) { pick(m, i * 0.17, i ? 0.1 : 0.14); }); play(ctx, D, 'upright', 43, t, 0.12, len); [[0, 71, 0.2], [0, 67, 0.1], [1.5, 74, 0.12], [2, 79, 0.13], [2.5, 83, 0.09]].forEach(function (q) { key(q[1], q[0], q[2]); }); [50, 59, 67].forEach(function (m) { play(ctx, D, 'strings', m, t, 0.045, 3.6, { a: 0.4, r: 1.1, pan: 0.15 }); }); return; }
      // The guitar rolls gently up and down the chord, thumb first.
      var full = S.part !== 'I' && (S.again || S.part === 'B'), g = full ? 0.085 : 0.1; pick(chord[0], 0, g * 1.35); [[0.5, 1], [1, 2], [1.5, 3], [2, 2], [2.5, 1], [3, 2], [3.5, 3]].forEach(function (q) { if (S.k % 4 === 3 && q[0] === 3.5 && S.part !== 'I') return; pick(chord[q[1]], q[0], g * (q[0] % 1 ? 0.8 : 0.95)); });
      if (S.part !== 'I') { play(ctx, D, 'upright', chord[0], t + H.t(), (full ? 0.09 : 0.065) * H.v(), beat * 2.6, { r: 0.4 }); if (full && S.k % 2) play(ctx, D, 'upright', S.next[0] > chord[0] ? chord[1] - 12 : chord[2] - 12, t + 3 * beat + H.t(), 0.05, beat * 0.9, { r: 0.2 }); }
      // The strings: only long, soft notes, one bow for each bar.
      if (full) chord.slice(1).forEach(function (m, i) { play(ctx, D, 'strings', m, t, (S.part === 'B' ? 0.05 : 0.036) * (i === 2 ? 1.1 : 1), len * 1.02, { a: 0.42, r: 0.55, pan: 0.2 - i * 0.12, cut: 2400 }); });
      // The left hand of the piano leans on the first beat, an octave or a fifth and no more; the right hand sings.
      if (S.part !== 'I') { key(chord[0] + 12, 0, 0.085); if (S.k % 2 === 0) key(chord[2], 2, 0.06); }
      melody.forEach(function (n) { var loud = (S.part === 'B' ? 0.23 : 0.215) * (n[0] % 1 ? 0.78 : n[0] ? 0.88 : 1); key(n[1], n[0], loud); if (S.again && n[0] === 0) key(under(n[1], chord), 0, 0.085); });
    },
    sneak: function (ctx, dest, th, chord, melody, t, beat, len, S) {
      // A night shift: a rock band that is in no hurry. Two crunchy guitars, one on each side, an electric bass and a big old drum kit; a clean guitar has
      // the tune first, then a singing lead guitar with a tenor sax under it, and in the middle the sax goes for a walk of its own over jazzy chords.
      // In between, everything stops, and something moves in the dark.
      var D = room(ctx, dest, 0.42), N = room(ctx, dest, 0.42), H = human(S.bar + 7, 0.009), low = function (m) { return m < 40 ? m + 12 : m; }, R = chord[0], sw = function (b) { return t + (b % 1 === 0.5 ? b + 0.045 : b) * beat; };
      if (S.part === 'M' || S.part === 'N') {
        play(ctx, D, 'cello', low(R), t, 0.17, len * 1.04, { a: 0.3, r: 0.4, cut: 800 }); play(ctx, D, 'upright', R, t, 0.19, beat * 2); [0, 0.42].forEach(function (b, i) { play(ctx, D, 'timpani', 36, t + b * beat, 0.13 - i * 0.05, 0, { cut: 260 }); });
        [1, 3].forEach(function (b) { play(ctx, D, 'kit', 'rim', t + b * beat, 0.05); }); melody.forEach(function (n) { play(ctx, D, 'piano', n[1], t + n[0] * beat, 0.22, 0, { cut: 2000 }); }); play(ctx, D, 'jazzbox', chord[3], t + 3.5 * beat, 0.11, 0, { cut: 2600 });
        // Further in: a clock somewhere, footsteps of the bass, and a second voice that answers the piano from the other side of the yard.
        if (S.part === 'N' && S.k > 3) { [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].forEach(function (b, i) { play(ctx, D, 'rockkit', 'stick', t + b * beat, i % 2 ? 0.022 : 0.036, 0, { pan: 0.35, cut: 3000 }); }); [[2, R + 12], [2.5, R + 11], [3, R + 12]].forEach(function (q) { play(ctx, D, 'upright', q[1], t + q[0] * beat, 0.12, beat * 0.45); }); if (S.k % 2 === 0) [[0.5, chord[1] + 12], [3.5, chord[2] + 12]].forEach(function (q) { play(ctx, D, 'jazzbox', q[1], t + q[0] * beat, 0.09, 0, { cut: 2200, pan: 0.4 }); }); }
        if (S.k === S.of - 1) { [2, 2.5, 3, 3.25, 3.5, 3.75].forEach(function (b, i) { play(ctx, D, 'timpani', 45, t + b * beat, 0.07 + i * 0.05); }); [[3, 'tom1', 0.16], [3.25, 'tom1', 0.18], [3.5, 'tom2', 0.24], [3.75, 'snare', 0.22]].forEach(function (q) { play(ctx, dest, 'rockkit', q[1], t + q[0] * beat, q[2]); }); }
        return;
      }
      var dr = function (n, b, vol, pan) { play(ctx, N, 'rockkit', n, sw(b) + H.t() * 0.5, vol * H.v(), 0, { pan: pan || 0 }); }, bass = function (m, b, vol, beats) { while (m > 46) m -= 12; play(ctx, dest, 'ebass', m, sw(b) + H.t() * 0.5, vol * 0.75 * H.v(), beats * beat, { r: 0.07 }); };
      // Both guitars play the same thing, each in their own way: another take, a hair later, a hair out of tune. That is what makes a wall of two.
      var crunch = function (m, b, beats, vol, shut) { while (m > 51) m -= 12; [-1, 1].forEach(function (side) { play(ctx, dest, 'power', m, sw(b) + H.t() * 0.9, vol * 1.9 * H.v(), beats * beat, { a: 0.003, r: shut ? 0.05 : 0.09, pan: side * 0.62, alt: side > 0 ? 2.2 : 0, tune: side * 3, cut: shut ? 900 : 4200 }); }); };
      var lead = function (m, b, beats, vol) { var d = beats * beat; play(ctx, D, 'drive', m, sw(b) + H.t(), vol * 1.3 * H.v(), d, { a: 0.008, r: 0.1, scoop: d > 0.5 ? 45 : 14, vib: d > 0.6 ? 20 : 0, rate: 5.4, cut: 3600, pan: 0.06 }); }, sax = function (m, b, beats, vol, pan) { var d = beats * beat; play(ctx, D, 'tenor', m, sw(b) + H.t(), vol * 1.3 * H.v(), d, { a: 0.02, r: 0.11, scoop: d > 0.4 ? 38 : 14, vib: d > 0.7 ? 14 : 0, swell: d > 0.6 ? 0.25 : 0, pan: pan || 0 }); }, clean = function (m, b, vol, pan, beats) { play(ctx, D, 'jazzbox', m, sw(b) + H.t(), vol * 1.2 * H.v(), beats ? beats * beat : 0, { pan: pan || 0, r: 0.14 }); };
      if (S.last) {
        crunch(38, 0, 0.4, 0.2); crunch(41, 0.5, 0.4, 0.18); crunch(43, 1, 0.8, 0.2); crunch(38, 2, 4, 0.22); [[0, 38, 0.4], [0.5, 41, 0.4], [1, 43, 0.8], [2, 38, 3]].forEach(function (q) { bass(q[1], q[0], 0.34, q[2]); }); [0, 1, 2].forEach(function (b) { dr('kick', b, 0.42); }); dr('snare', 0.5, 0.24); dr('snare', 1.5, 0.28); dr('crash', 2, 0.26, 0.2);
        [[0, 62], [0.5, 65], [1, 67]].forEach(function (q) { lead(q[1] + 12, q[0], 0.45, 0.16); sax(q[1], q[0], 0.45, 0.15, -0.15); }); lead(74, 2, 2.6, 0.16); sax(69, 2, 2.6, 0.13, -0.15); [53, 60, 64, 69].forEach(function (m, i) { clean(m, 2.05 + i * 0.09, 0.12); }); return;
      }
      var L = lengths(melody, 4, 2), odd = S.k % 2, B = S.part === 'B', first = !S.again;
      // The drums sit back: a deep kick, a fat snare on two and four, eighths on the hat (on the ride in the middle), and small ghost notes in between.
      dr('kick', 0, 0.44); dr('kick', odd ? 1.5 : 2.5, 0.3); if (odd) dr('kick', 2, 0.34); dr('snare', 1, 0.3); dr('snare2', 3, 0.32); [1.75, 2.25].forEach(function (b) { dr('ghost', b, 0.07); });
      [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].forEach(function (b, i) { if (B) { if (i % 2 === 0 || i === 3 || i === 7) dr(i % 4 ? 'ride' : 'bell', b, i % 2 ? 0.1 : 0.15, 0.3); } else if (i === 7 && S.k % 4 === 1) dr('open', b, 0.13, 0.3); else dr(i % 2 ? 'hat2' : 'hat', b, i % 2 ? 0.1 : 0.17, 0.3); }); if (B) [1, 3].forEach(function (b) { dr('hat', b, 0.1, 0.3); });
      if (S.k === 0) dr('crash', 0, 0.2, 0.2); if (S.k === 7) [[2.5, 'snare', 0.2], [3, 'tom1', 0.26], [3.25, 'tom1', 0.22], [3.5, 'tom2', 0.3], [3.75, 'tom2', 0.26]].forEach(function (q) { dr(q[1], q[0], q[2]); });
      // Bass and guitars share one figure. Under the tune they hold back; where the tune breathes they answer: root, root, up through the blues, and home.
      if (B) {
        [[0, R, 1.4], [1.5, R, 0.45], [2, R + 7 > 46 ? R - 5 : R + 7, 0.9], [3, R, 0.45], [3.5, S.next[0] > R ? S.next[0] - 1 : S.next[0] + 1, 0.45]].forEach(function (q) { bass(q[1], q[0], 0.3, q[2]); }); crunch(R, 0, 3.6, first ? 0.085 : 0.1);
        [[0.5, 0.5], [1.5, 0.4], [3, 0.5]].forEach(function (q) { chord.slice(1).forEach(function (m, i) { play(ctx, D, 'jazzbox', m, sw(q[0]) + i * 0.012 + H.t(), 0.085 * H.v(), q[1] * beat, { r: 0.12, pan: -0.35, cut: 2800 }); }); });
        melody.forEach(function (n, i) { sax(n[1], n[0], L[i] * 0.94, 0.25 * (n[0] % 1 ? 0.88 : 1)); }); if (S.k === 3) [[2.5, 72], [3, 74], [3.5, 76]].forEach(function (q) { clean(q[1], q[0], 0.17, 0.25); }); return;
      }
      if (odd) { [[0, 0, 1.3], [1.5, 0, 0.42], [2.5, 3, 0.42], [3, 5, 0.85]].forEach(function (q) { if (S.k === 7 && q[0] > 2) return; crunch(R + q[1], q[0], q[2], first ? 0.15 : 0.17); bass(R + q[1], q[0], 0.33, q[2]); }); }
      else { crunch(R, 0, 1.4, first ? 0.13 : 0.155); [1.5, 2, 2.5, 3].forEach(function (b) { crunch(R, b, 0.3, 0.15, 1); }); crunch(R, 3.5, 0.45, first ? 0.12 : 0.145); [[0, R, 1.3], [1.5, R, 0.42], [2, R, 0.45], [2.5, R, 0.42], [3, R, 0.45], [3.5, R + (R === 43 || R === 46 ? -2 : 0), 0.42]].forEach(function (q, i) { bass(q[1], q[0], i ? 0.26 : 0.34, q[2]); }); }
      if (first) {
        melody.forEach(function (n, i) { clean(n[1], n[0], (n[0] % 1 ? 0.3 : 0.34), -0.05, L[i]); if (n[0] % 1 === 0) clean(n[1] - 12, n[0] + 0.02, 0.13, -0.05, L[i]); });
        if (S.k === 3) [[3, 65, 0.4], [3.5, 67, 0.4]].forEach(function (q) { sax(q[1], q[0], q[2], 0.15, 0.15); }); if (S.k === 7) [[1.5, 65, 0.4], [2, 67, 0.45], [2.5, 68, 0.4], [3, 69, 0.9]].forEach(function (q) { sax(q[1], q[0], q[2], 0.19, 0.1); }); return;
      }
      melody.forEach(function (n, i) { var d = L[i] * (L[i] > 0.9 ? 0.95 : 0.85); lead(n[1], n[0], d, 0.2 * (n[0] % 1 ? 0.9 : 1)); sax(n[1] - 12, n[0], d, S.n > 2 ? 0.14 : 0.1, -0.2); });
      [1.5, 3].forEach(function (b) { if (!odd) chord.slice(1).forEach(function (m, i) { play(ctx, D, 'jazzbox', m, sw(b) + i * 0.01, 0.055, 0.35 * beat, { r: 0.1, pan: -0.4, cut: 2800 }); }); });
      if (S.k === 7) [[1, 69, 0.45], [1.5, 72, 0.4], [2, 74, 0.8]].forEach(function (q) { sax(q[1], q[0], q[2], 0.17, 0.1); });
    },
    barn: function (ctx, dest, th, chord, melody, t, beat, len, S) {
      // Late afternoon on the porch: a guitar, a double bass, hooves on the path and a harmonica. In the middle somebody whistles along.
      var D = room(ctx, dest, 0.26), sw = function (b) { var w = Math.floor(b), x = b - w; return t + (w + (x === 0.5 ? 0.62 : x)) * beat; }, strum = function (b, vol, up, d) { var c = chord.slice(1); if (up) c.reverse(); c.forEach(function (m, i) { play(ctx, D, 'guitar', m, sw(b) + i * 0.018, vol * (1 - i * 0.08), d * beat, { r: 0.12 }); }); };
      if (S.last) { th.chords[0].concat([77]).forEach(function (m, i) { play(ctx, D, 'guitar', m, t + i * 0.09, 0.2); }); play(ctx, D, 'harmonica', 69, t + beat * 0.8, 0.12, beat * 2, { a: 0.05, r: 0.4, cut: 2400 }); [2.6, 2.85, 3.3].forEach(function (b, i) { play(ctx, D, 'kit', 'wood', t + b * beat, 0.12, 0, { tune: i === 2 ? 500 : 0 }); }); return; }
      play(ctx, D, 'bass', chord[0], t, 0.16, beat * 1.4); var fifth = chord[0] + (chord[0] > 43 ? -5 : 7); play(ctx, D, 'bass', fifth, t + 2 * beat, 0.12, beat * 1.2);
      strum(1, 0.12, 0, 0.8); strum(1.5, 0.06, 1, 0.4); strum(3, 0.12, 0, 0.8); if (S.k % 2) strum(3.5, 0.06, 1, 0.4);
      if (S.k % 4 === 3) [[2, 1], [2.5, 2], [3, 3]].forEach(function (q) { play(ctx, D, 'guitar', chord[q[1]] + 12, sw(q[0]), 0.13); });
      [[0, 0], [0.5, 380], [2, 0], [2.5, 380]].forEach(function (q, i) { play(ctx, D, 'kit', 'wood', sw(q[0]), i % 2 ? 0.055 : 0.085, 0, { tune: q[1] - 300, cut: 2600 }); });
      var L = lengths(melody, 4, 2); melody.forEach(function (n, i) {
        var d = Math.max(0.18, L[i] * beat * 0.92);
        if (S.part === 'B') { play(ctx, D, 'whistle', n[1], sw(n[0]), 0.21, d, { a: 0.03, r: 0.12 }); play(ctx, D, 'harmonica', under(n[1], chord) - 12 < 58 ? under(n[1], chord) : under(n[1], chord) - 12, sw(n[0]), 0.075, d, { a: 0.05, r: 0.15, cut: 1800 }); }
        else play(ctx, D, 'harmonica', n[1], sw(n[0]), 0.185, d, { a: 0.035, r: 0.12, cut: 2600 });
      });
    },
    carousel: function (ctx, dest, th, chord, melody, t, beat, len, S) {
      // The fair on a warm evening: an accordion leads the waltz, the tuba and a guitar keep it turning, and a clarinet takes over in the middle.
      var D = room(ctx, dest, 0.34), L = lengths(melody, 3, 3);
      if (S.last) { play(ctx, D, 'tuba', 36, t, 0.26, beat * 2); [60, 64, 67].forEach(function (m, i) { play(ctx, D, 'accordion', m, t + i * 0.05, 0.1, beat * 2.8, { r: 0.6, cut: 2600 }); }); [72, 76, 79, 84].forEach(function (m, i) { play(ctx, D, 'glock', m + 12, t + i * beat * 0.25, 0.09); }); play(ctx, D, 'kit', 'triangle', t + beat, 0.1); return; }
      play(ctx, D, 'tuba', chord[0] - (chord[0] > 45 ? 12 : 0), t, 0.155, beat * 0.95, { r: 0.12 });
      [1, 2].forEach(function (b) { chord.slice(1).forEach(function (m, i) { play(ctx, D, 'guitar', m, t + b * beat + i * 0.012, b === 1 ? 0.1 : 0.075, beat * 0.7, { r: 0.1 }); }); play(ctx, D, 'kit', 'tamb', t + b * beat, b === 1 ? 0.1 : 0.065); });
      if (S.k % 4 === 0) play(ctx, D, 'kit', 'triangle', t, 0.09);
      if (S.part === 'B') {
        melody.forEach(function (n, i) { play(ctx, D, 'clarinet', n[1], t + n[0] * beat, 0.165, L[i] * beat * 0.97, { a: 0.03, r: 0.1, cut: 3200 }); });
        [1, 2].forEach(function (i) { play(ctx, D, 'accordion', chord[i], t, 0.035, len * 0.98, { a: 0.09, r: 0.15, cut: 1700 }); }); if (S.k % 2) [1.5, 2, 2.5].forEach(function (b, i) { play(ctx, D, 'glock', chord[1 + i] + 24, t + b * beat, 0.075); }); return;
      }
      melody.forEach(function (n, i) { var d = L[i] * beat * 0.95; play(ctx, D, 'accordion', n[1], t + n[0] * beat, 0.175, d, { a: 0.02, r: 0.09, cut: 3400 }); play(ctx, D, 'accordion', under(n[1], chord), t + n[0] * beat, 0.07, d, { a: 0.02, r: 0.09, cut: 2400 }); if (n[0] === 0) play(ctx, D, 'glock', n[1] + 12, t, 0.09); });
      // The second time round the clarinet answers in the gaps.
      if (S.again && S.k % 2) [[1, chord[2] + 12], [1.5, chord[3] + 12], [2, chord[2] + 12]].forEach(function (q) { play(ctx, D, 'clarinet', q[1], t + q[0] * beat, 0.09, beat * 0.5, { a: 0.02, r: 0.08, cut: 2600 }); });
    }
  });
  // Soft season sounds. These are plain tones with no noise in them.
  function glide(ctx, dest, from, to, t, dur, vol) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.value = 0; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.35); g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
    o.onended = function () { g.disconnect(); };
  }
  function windSound(ctx, dest, t) { glide(ctx, dest, 220, 520, t, 0.75, 0.06); glide(ctx, dest, 330, 260, t + 0.25, 0.8, 0.05); }
  function freezeSound(ctx, dest, t) { [88, 91, 96].forEach(function (m, i) { voice(ctx, dest, hz(m), t + i * 0.06, 0.07, 0.9, 0.002, BELL); }); }
  function crackSound(ctx, dest, t) { [84, 79].forEach(function (m, i) { voice(ctx, dest, hz(m), t + i * 0.05, 0.1, 0.45, 0.002, WOOD); }); }
  // A short burst of shaped noise: the rush of flame. It has a defined end, so nothing lingers.
  function flameBurst(ctx, dest, t, dur, vol, fromHz, toHz) {
    var len = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0), last = 0;
    for (var i = 0; i < len; i++) { last = last * 0.82 + (Math.random() * 2 - 1) * 0.18; d[i] = last; }
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = buf; f.type = 'bandpass'; f.Q.value = 0.8;
    f.frequency.setValueAtTime(fromHz, t); f.frequency.exponentialRampToValueAtTime(toHz, t + dur);
    g.gain.value = 0; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.28); g.gain.linearRampToValueAtTime(0, t + dur);
    s.connect(f); f.connect(g); g.connect(dest); s.start(t); s.stop(t + dur + 0.02);
    s.onended = function () { g.disconnect(); f.disconnect(); };
  }
  function crackles(ctx, dest, t, span, count, vol) {
    for (var i = 0; i < count; i++) voice(ctx, dest, 1400 + Math.random() * 1800, t + Math.random() * span, vol * (0.5 + Math.random() * 0.5), 0.05, 0.001, [[1, 1]]);
  }
  // Tiles catching fire: a rising whoosh, a warm low swell and crackling embers.
  function igniteSound(ctx, dest, t) {
    flameBurst(ctx, dest, t, 0.75, 0.55, 500, 1500);
    glide(ctx, dest, 70, 165, t, 0.65, 0.16);
    crackles(ctx, dest, t + 0.12, 0.85, 9, 0.07);
  }
  // An arrow hitting fire: a quick flare and a sizzle.
  function fireSound(ctx, dest, t) {
    flameBurst(ctx, dest, t, 0.42, 0.45, 1300, 500);
    glide(ctx, dest, 220, 95, t, 0.4, 0.1);
    crackles(ctx, dest, t + 0.05, 0.5, 5, 0.06);
  }
  // A bee carrying off a flower: a soft wing flutter under a bright little rising chime.
  function springSound(ctx, dest, t) {
    var o = ctx.createOscillator(), lfo = ctx.createOscillator(), depth = ctx.createGain(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(235, t); o.frequency.linearRampToValueAtTime(330, t + 0.55);
    lfo.frequency.value = 42; depth.gain.value = 16; lfo.connect(depth); depth.connect(o.frequency);
    g.gain.value = 0; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.045, t + 0.07); g.gain.linearRampToValueAtTime(0, t + 0.6);
    o.connect(g); g.connect(dest); o.start(t); lfo.start(t); o.stop(t + 0.62); lfo.stop(t + 0.62);
    o.onended = function () { g.disconnect(); depth.disconnect(); };
    [79, 83, 88].forEach(function (m, i) { voice(ctx, dest, hz(m), t + 0.08 + i * 0.09, 0.085, 0.75, 0.003, BELL); });
  }
  function buzzSound(ctx, dest, t) { glide(ctx, dest, 300, 420, t, 0.22, 0.03); }
  // The last bar of a song comes home: a low note, the first chord rolled upwards, then the opening note of the tune, left to ring.
  function endingBar(ctx, dest, th, t, beat, len) {
    var v = { piano: FELT, kalimba: WOOD, waltz: BOX, dream: FELT, snow: CELESTA, meadow: GUITAR, bossa: STEEL, amber: FELT, noon: FELT, skate: CELESTA, breeze: GUITAR }[th.style] || FELT;
    var home = th.chords[0], top = th.melody[0][0][1], ring = Math.min(2.4, len + 0.9);
    voice(ctx, dest, hz(home[0]), t, 0.12, ring * 1.1, 0.01, th.style === 'kalimba' || th.style === 'waltz' ? PIZZ : FELT);
    home.slice(1).forEach(function (m, i) { voice(ctx, dest, hz(m + (m < 60 ? 12 : 0)), t + (i + 1) * beat * 0.33, 0.07, ring, 0.008, v); });
    voice(ctx, dest, hz(top), t + beat * 1.5, th.style === 'waltz' ? 0.075 : 0.1, ring, 0.006, v);
  }
  // Schedules one bar and returns its length in seconds.
  // The melody rests every third round, so a theme fully repeats after three rounds.
  // Songs with a form (letters, one for each part) are played through once: patternBars is their whole length.
  function patternBars(themeIndex) { var th = THEMES[themeIndex]; return th.form ? th.form.split('').reduce(function (n, k) { return n + th.parts[k].chords.length; }, 0) : th.chords.length * 3; }
  function patternSeconds(themeIndex) { var th = THEMES[themeIndex]; return patternBars(themeIndex) * th.beats * 60 / th.bpm; }
  function scheduleBar(ctx, dest, themeIndex, bar, t) {
    var th = THEMES[themeIndex], beat = 60 / th.bpm, len = th.beats * beat;
    if (th.form) {
      var all = patternBars(themeIndex), at = bar % all, k = at, n = 0; while (k >= th.parts[th.form[n]].chords.length) { k -= th.parts[th.form[n]].chords.length; n++; }
      var part = th.parts[th.form[n]], more = part.chords[(k + 1) % part.chords.length];
      bars[th.style](ctx, dest, th, part.chords[k], part.melody[k], t, beat, len, { bar: at, k: k, n: n, part: th.form[n], of: part.chords.length, next: more, second: (part.second || [])[k] || [], last: at === all - 1, again: th.form.slice(0, n).indexOf(th.form[n]) >= 0 });
      return len;
    }
    var chord = th.chords[bar % th.chords.length], cycle = Math.floor(bar / th.chords.length);
    // The melody rests in the middle round, so the theme has room to breathe and still finishes on its tune.
    var melody = cycle % 3 !== 1 ? th.melody[bar % th.melody.length] : null;
    if (bar % patternBars(themeIndex) === patternBars(themeIndex) - 1) endingBar(ctx, dest, th, t, beat, len);
    else bars[th.style](ctx, dest, th, chord, melody, t, beat, len);
    return len;
  }
  /* The intro's own piece, written to the intro's timeline (25.3 s, then a short fade):
     0-3.9 s the moon: a soft pad and a few stars; 3.9-9.6 s down to the coast: a harp starts rolling and the tune
     begins; 9.6-14.4 s the coast and the boat: the tune answers itself, warmer; 14.4-19.4 s down to the sea: the
     harmony climbs; 19.4 s the title: the home chord blooms with a bell, and the piece rings out to the end. */
  function introPiece(ctx, dest, t0) {
    var HARP = STEEL, at = function (s) { return t0 + s; };
    var pad = function (notes, s, dur, vol) { notes.forEach(function (m, i) { swell(ctx, dest, hz(m), at(s) + i * 0.05, (i ? 0.03 : 0.06) * (vol || 1), dur, Math.min(1.6, dur * 0.35), i ? 900 : 420); }); };
    var harp = function (notes, s, span, vol) { var step = span / notes.length; notes.forEach(function (m, i) { voice(ctx, dest, hz(m), at(s + i * step), vol || 0.03, 2.6, 0.004, HARP); }); };
    var tune = function (list, vol) { list.forEach(function (n) { voice(ctx, dest, hz(n[1]), at(n[0]), vol || 0.085, n[2] || 2.4, 0.02, FELT); }); };
    var star = function (m, s, vol) { voice(ctx, dest, hz(m), at(s), vol || 0.022, 2.2, 0.003, CELESTA); };
    // The moon: a hushed D major pad, and stars twinkling high up.
    pad([38, 57, 64, 66], 0, 4.6, 0.85);
    [[86, 0.5], [93, 1.3], [90, 2.0], [95, 2.7], [88, 3.3]].forEach(function (p) { star(p[0], p[1]); });
    // Down to the coast: G, D/F#, Em7, A. The harp rolls and the tune begins.
    var c2 = [[3.9, [43, 55, 59, 62, 66]], [5.3, [42, 54, 57, 62, 66]], [6.8, [40, 55, 59, 62, 67]], [8.2, [45, 57, 61, 64, 69]]];
    c2.forEach(function (c, i) { pad([c[1][0], c[1][2], c[1][3]], c[0], 1.9, 0.8); harp(c[1].slice(1).concat([c[1][3] + 12]), c[0], 1.2, 0.028 + i * 0.002); });
    tune([[4.4, 78], [5.0, 81], [5.6, 83, 2], [6.3, 81], [7.0, 78, 1.6], [7.5, 76], [8.4, 76], [8.9, 78], [9.3, 73, 1.6]]);
    // The coast and the boat: Bm, G, D, A. The tune answers, a little higher.
    var c3 = [[9.6, [35, 54, 59, 62, 66]], [10.8, [43, 55, 59, 62, 67]], [12.0, [38, 57, 62, 66, 69]], [13.2, [45, 57, 61, 64, 69]]];
    c3.forEach(function (c) { pad([c[1][0], c[1][2], c[1][4]], c[0], 1.6, 0.9); harp(c[1].slice(1).concat([c[1][2] + 12, c[1][3] + 12]), c[0], 1.1, 0.03); });
    tune([[9.7, 81], [10.3, 83], [10.8, 86, 1.8], [11.5, 83], [12.0, 81, 1.8], [12.7, 78], [13.2, 76], [13.7, 78], [14.1, 81, 1.4]]);
    // Down to the sea: the harmony climbs, G, A, Bm, Asus, A, and the harp runs grow.
    var c4 = [[14.4, [43, 55, 59, 62, 67, 71]], [15.4, [45, 57, 61, 64, 69, 73]], [16.4, [47, 59, 62, 66, 71, 74]], [17.4, [45, 57, 62, 64, 69, 74]], [18.4, [45, 57, 61, 64, 69, 73]]];
    c4.forEach(function (c, i) { pad([c[1][0], c[1][2], c[1][3]], c[0], 1.25, 0.9 + i * 0.08); harp(c[1].slice(1).concat([c[1][3] + 12]), c[0], 0.9, 0.03 + i * 0.004); });
    tune([[14.5, 79], [15.0, 78], [15.5, 76, 1], [16.0, 78], [16.5, 83, 1.2], [17.5, 81], [18.0, 79], [18.5, 81, 1.4]], 0.08);
    // The title: the home chord blooms, a bell rings, and a last soft phrase comes home to D just before the intro
    // ends, so everything has rung out by the time the picture fades.
    pad([38, 50, 57, 62, 66, 69], 19.4, 5.7, 1.1);
    harp([62, 66, 69, 74, 78, 81, 86], 19.4, 1.1, 0.034);
    voice(ctx, dest, hz(86), at(19.45), 0.05, 3.8, 0.004, BELL);
    voice(ctx, dest, hz(74), at(19.5), 0.06, 3.6, 0.004, BELL);
    tune([[20.5, 81, 1.8], [21.3, 78, 1.8], [22.1, 76, 1.6], [22.9, 74, 2.3]], 0.07);
    voice(ctx, dest, hz(50), at(22.9), 0.05, 2.3, 0.02, FELT);
    [[93, 21.0], [90, 22.0], [86, 23.2]].forEach(function (p) { star(p[0], p[1], 0.016); });
    return 25.3;
  }
  // Guiding Light, the fable. The storm (about 14.8 s): a dark D minor, rolling low waves and thunder, until the
  // lighthouse's light turns it to a warm D major and a hopeful tune.
  function glStormPiece(ctx, dest, t0) {
    var at = function (s) { return t0 + s; };
    var pad = function (notes, s, dur, vol, cut) { notes.forEach(function (m, i) { swell(ctx, dest, hz(m), at(s) + i * 0.04, (i ? 0.03 : 0.055) * (vol || 1), dur, Math.min(1.4, dur * 0.4), cut || (i ? 700 : 380)); }); };
    var tune = function (list, vol, kind) { list.forEach(function (n) { voice(ctx, dest, hz(n[1]), at(n[0]), vol || 0.07, n[2] || 1.8, 0.02, kind || FELT); }); };
    var thunder = function (s) { swell(ctx, dest, hz(26), at(s), 0.16, 2.6, 0.05, 160); swell(ctx, dest, hz(31), at(s + 0.08), 0.1, 2.2, 0.04, 200); voice(ctx, dest, hz(38), at(s), 0.08, 1.4, 0.003, WOOD); };
    // The storm, on a steady pulse (four bars of 2.25 s): Dm, Bb, Gm, then A for the build-up. Strings hold the
    // chords over a low rolling figure that grows like the waves; a lament on the piano rides on top.
    var e = 0.28125, bars = [[38, [50, 53, 57]], [34, [50, 53, 58]], [31, [50, 55, 58]], [33, [49, 52, 57]]];
    bars.forEach(function (b, n) {
      var s0 = n * 8 * e;
      swell(ctx, dest, hz(b[0]), at(s0), 0.06, 8 * e + 0.15, 0.6, 300);
      if (n < 3) b[1].forEach(function (m, i) { swell(ctx, dest, hz(m), at(s0) + i * 0.03, 0.022 + n * 0.004, 8 * e + 0.2, 0.7, 760); });
      var r = b[0] + 12, fig = n < 3 ? [0, 7, 12, 7, 0, 7, 12, 7] : [0, 0, 12, 0, 0, 12, 0, 12];
      fig.forEach(function (d, k) { swell(ctx, dest, hz(r + d), at(s0 + k * e), 0.03 + (n * 8 + k) * 0.0011, e * 1.25, 0.025, 520); });
    });
    tune([[0.56, 69, 1.1], [1.125, 74, 1.4], [1.97, 72, 0.9], [2.25, 70, 1.1], [2.81, 69, 0.7], [3.09, 67, 0.7], [3.375, 65, 1.9], [4.78, 67, 0.7], [5.06, 70, 1.1], [5.625, 74, 1.5], [6.47, 72, 0.8], [6.75, 73, 2.2]], 0.07);
    // thunder with the lightning: a deep, soft rumble
    [1.9, 6.4].forEach(function (s0) { swell(ctx, dest, hz(29), at(s0), 0.09, 2.2, 0.08, 150); voice(ctx, dest, hz(38), at(s0), 0.05, 1.6, 0.004, FELT); });
    // the build-up on A: the strings swell, a drum roll quickens, the harp climbs, and a breath before the light
    [33, 45, 52, 57, 61, 64].forEach(function (m, i) { swell(ctx, dest, hz(m), at(6.75) + i * 0.02, (i ? 0.026 : 0.05) * 1.2, 2.2, 1.9, i ? 900 : 380); });
    var roll = []; for (var k = 0; k < 4; k++) roll.push(6.75 + k * e); for (k = 0; k < 7; k++) roll.push(7.875 + k * e / 2); for (k = 0; k < 4; k++) roll.push(8.86 - (3 - k) * 0.07);
    roll.forEach(function (s0, i) { voice(ctx, dest, hz(45), at(s0), 0.035 + i * 0.006, 0.5, 0.002, WOOD); voice(ctx, dest, hz(33), at(s0), 0.025 + i * 0.004, 0.45, 0.004, FELT); });
    [57, 61, 64, 69, 73, 76, 81, 85].forEach(function (m, i) { voice(ctx, dest, hz(m), at(7.65 + i * 0.15), 0.024 + i * 0.003, 1.2, 0.004, STEEL); });
    // ...then the light: the storm opens to D major, bells, and the tune finds its way up
    pad([26, 38, 50, 57, 62, 66, 69, 74], 9.0, 5.6, 1.3, 1000);
    voice(ctx, dest, hz(90), at(9.55), 0.03, 3.2, 0.004, BELL);
    voice(ctx, dest, hz(50), at(9.0), 0.08, 2.4, 0.01, FELT); voice(ctx, dest, hz(62), at(9.0), 0.06, 2.4, 0.01, FELT);
    voice(ctx, dest, hz(81), at(9.1), 0.05, 3.6, 0.004, BELL);
    voice(ctx, dest, hz(86), at(9.35), 0.04, 3.4, 0.004, BELL);
    [62, 66, 69, 74, 78, 81].forEach(function (m, i) { voice(ctx, dest, hz(m), at(9.2 + i * 0.16), 0.03, 2.4, 0.004, STEEL); });
    tune([[10.2, 74], [10.8, 78], [11.4, 81, 1.4], [12.1, 79], [12.6, 78, 1.2], [13.2, 74, 1.6]], 0.075);
    voice(ctx, dest, hz(50), at(13.2), 0.05, 1.6, 0.02, FELT);
    return 14.8;
  }
  // The homecoming (about 19.4 s): a tender harp lullaby in D as the boat comes in, a bloom when he sees who kept the
  // light, and a last phrase that comes home under the title.
  function glHomePiece(ctx, dest, t0) {
    var at = function (s) { return t0 + s; };
    var pad = function (notes, s, dur, vol) { notes.forEach(function (m, i) { swell(ctx, dest, hz(m), at(s) + i * 0.05, (i ? 0.028 : 0.05) * (vol || 1), dur, Math.min(1.5, dur * 0.35), i ? 900 : 420); }); };
    var harp = function (notes, s, span, vol) { var step = span / notes.length; notes.forEach(function (m, i) { voice(ctx, dest, hz(m), at(s + i * step), vol || 0.028, 2.4, 0.004, STEEL); }); };
    var tune = function (list, vol) { list.forEach(function (n) { voice(ctx, dest, hz(n[1]), at(n[0]), vol || 0.075, n[2] || 2, 0.02, FELT); }); };
    var star = function (m, s, vol) { voice(ctx, dest, hz(m), at(s), vol || 0.02, 2, 0.003, CELESTA); };
    // the boat comes in: D, A/C#, Bm, G
    [[0.2, [38, 54, 57, 62, 66]], [1.4, [37, 52, 57, 61, 64]], [2.6, [35, 54, 59, 62, 66]], [3.8, [43, 55, 59, 62, 67]]].forEach(function (c) { pad([c[1][0], c[1][2], c[1][3]], c[0], 1.5, 0.85); harp(c[1].slice(1).concat([c[1][3] + 12]), c[0], 1.0, 0.026); });
    tune([[0.6, 74], [1.2, 76], [1.8, 78, 1.6], [2.8, 81], [3.4, 78], [4.0, 76, 1.4], [4.6, 74, 1.4]]);
    // the boat touches land, someone at the door: G, D/F#, Em, A
    [[5.1, [43, 55, 59, 62, 67]], [6.15, [42, 54, 57, 62, 66]], [7.2, [40, 55, 59, 64, 67]], [8.25, [45, 57, 61, 64, 69]]].forEach(function (c) { pad([c[1][0], c[1][2], c[1][3]], c[0], 1.4, 0.9); harp(c[1].slice(1).concat([c[1][3] + 12]), c[0], 0.9, 0.028); });
    tune([[5.3, 79], [5.8, 78], [6.3, 76, 1.2], [6.9, 78], [7.4, 83, 1.4], [8.3, 81], [8.8, 79], [9.2, 81, 1.2]]);
    // it was his wife: Bm, G, D, a bloom and bells, little stars for the hearts
    pad([35, 50, 54, 59, 62, 66], 9.6, 2.0, 1.1); pad([43, 55, 59, 62, 67, 71], 11.2, 1.8, 1.1); pad([38, 50, 57, 62, 66, 69], 12.8, 2.2, 1.15);
    voice(ctx, dest, hz(86), at(9.65), 0.045, 3.4, 0.004, BELL);
    harp([62, 66, 71, 74, 78, 83], 9.6, 1.0, 0.03); harp([62, 67, 71, 74, 79, 83], 11.2, 0.9, 0.03); harp([62, 66, 69, 74, 78, 81, 86], 12.8, 1.0, 0.032);
    tune([[9.8, 86, 1.6], [10.6, 85], [11.3, 83, 1.6], [12.1, 81], [12.9, 78, 1.4], [13.6, 81, 1.4]], 0.08);
    [[93, 10.0], [90, 10.9], [95, 11.8], [91, 12.7], [93, 13.6]].forEach(function (p) { star(p[0], p[1]); });
    // the end: the home chord, a bell, and the tune comes home to D
    pad([38, 50, 57, 62, 66, 69], 14.9, 4.3, 1.1);
    voice(ctx, dest, hz(74), at(14.95), 0.055, 3.6, 0.004, BELL);
    tune([[15.4, 81, 1.6], [16.1, 78, 1.6], [16.8, 76, 1.5], [17.5, 74, 2]], 0.07);
    voice(ctx, dest, hz(50), at(17.5), 0.05, 2, 0.02, FELT);
    return 19.4;
  }
  // Guiding Light's closing message (about 25 s, played again while the message stays open): a slow, warm piano
  // lullaby in D over soft strings and harp, with a few celesta stars.
  function glMessagePiece(ctx, dest, t0) {
    var at = function (s) { return t0 + s; };
    var chords = [[0, 38, [50, 54, 57]], [3, 35, [50, 54, 59]], [6, 43, [50, 55, 59]], [9, 45, [52, 57, 61]], [12, 42, [50, 54, 57]], [15, 43, [50, 55, 59]], [18, 45, [52, 57, 62]], [19.5, 45, [52, 57, 61]], [21, 38, [50, 54, 57, 62]]];
    chords.forEach(function (c, i) {
      var len = i + 1 < chords.length ? chords[i + 1][0] - c[0] : 4;
      swell(ctx, dest, hz(c[1]), at(c[0]), 0.045, len + 0.4, Math.min(1.2, len * 0.4), 380);
      c[2].forEach(function (m, k) { swell(ctx, dest, hz(m), at(c[0]) + k * 0.05, 0.02, len + 0.4, Math.min(1.2, len * 0.4), 900); });
      voice(ctx, dest, hz(c[1] + 12), at(c[0]), 0.05, 2.6, 0.02, FELT);
      c[2].concat([c[2][1] + 12]).forEach(function (m, k) { voice(ctx, dest, hz(m + 12), at(c[0] + 0.15 + k * 0.22), 0.022, 2.4, 0.004, STEEL); });
    });
    [[0.6, 78, 1.6], [1.5, 81, 1.2], [2.3, 78, 1.2], [3.0, 76, 2.2], [4.2, 74, 1.2], [4.9, 76, 1.2], [6.0, 79, 1.6], [6.9, 78, 1.2], [7.6, 76, 1.8],
     [9.0, 73, 1.4], [9.8, 76, 1.4], [10.6, 81, 2.2], [12.0, 83, 1.6], [12.8, 81, 1.2], [13.5, 78, 1.8], [15.0, 79, 1.4], [15.8, 78, 1.2], [16.5, 76, 1.8],
     [18.0, 76, 1.2], [18.7, 78, 1.2], [19.5, 76, 1.2], [20.2, 73, 1.2], [21.0, 74, 3.6]].forEach(function (n) { voice(ctx, dest, hz(n[1]), at(n[0]), 0.07, n[2] + 0.6, 0.02, FELT); });
    [[93, 2.0], [90, 5.5], [95, 10.7], [93, 13.6], [90, 17.0], [98, 21.3]].forEach(function (p) { voice(ctx, dest, hz(p[0]), at(p[1]), 0.016, 2, 0.003, CELESTA); });
    voice(ctx, dest, hz(86), at(21.05), 0.03, 3.6, 0.004, BELL);
    return 25;
  }
  // Three quiet little victory pieces, each with its own melody and instrument. Returns the length in seconds.
  var GUITAR = [[1, 1], [2, 0.28, 0.5], [3, 0.09, 0.25]];
  var CELESTA = [[1, 1], [4, 0.1, 0.25]];
  var VICTORIES = [
    { name: 'Hearth', beat: 0.36, voice: GUITAR, vol: 0.085, ring: 2.2, // fingerpicked guitar
      notes: [[0,55],[0.5,62],[1,67],[1.5,71],[2,74],[3,71],[4,48],[4.5,60],[5,64],[5.5,67],[6,72],[7,71],[8,55],[8.5,62],[9,67],[10,79]] },
    { name: 'Blanket', beat: 0.5, voice: FELT, vol: 0.095, ring: 2.4, // a slow piano lullaby in three
      notes: [[0,53],[0,69],[1,60],[2,65],[3,72],[4,60],[5,65],[6,48],[6,67],[7,60],[8,53],[8,65]] },
    { name: 'Cocoa', beat: 0.42, voice: CELESTA, vol: 0.075, ring: 2.2, swell: [48, 55, 64], // soft celesta over warm low notes
      notes: [[0,76],[1,79],[2,84],[4,83],[5,79],[6,76],[8,74],[9,77],[10,72]] }
  ];
  function victory(ctx, dest, piece, perfect, t) {
    var v = VICTORIES[piece % VICTORIES.length], last = 0;
    v.notes.forEach(function (n) {
      voice(ctx, dest, hz(n[1]), t + n[0] * v.beat, v.vol, v.ring, 0.012, v.voice);
      last = Math.max(last, n[0] * v.beat);
    });
    if (v.swell) v.swell.forEach(function (m) { swell(ctx, dest, hz(m), t, 0.035, last + 2, 1.2, 600); });
    // A perfect clear adds one small extra note at the end.
    if (perfect) voice(ctx, dest, hz(v.notes[v.notes.length - 1][1] + 12), t + last + v.beat, v.vol * 0.7, v.ring, 0.012, v.voice);
    return last + v.ring + (perfect ? v.beat : 0);
  }
  // The sound of the clock running out: a falling bell ending on a low one.
  function timeUp(ctx, dest, t) {
    [[76, 0], [72, 0.24], [67, 0.48], [60, 0.76], [48, 0.76]].forEach(function (n) {
      voice(ctx, dest, hz(n[0]), t + n[1], n[0] < 55 ? 0.32 : 0.28, n[1] > 0.7 ? 2.4 : 0.9, 0.004, BELL);
    });
    return 3.2;
  }
  function tick(ctx, dest, urgent, t) {
    voice(ctx, dest, urgent ? 1046.5 : 784, t, urgent ? 0.26 : 0.17, 0.26, 0.002, WOOD);
    if (urgent) voice(ctx, dest, 1046.5, t + 0.13, 0.17, 0.2, 0.002, WOOD);
  }
  function redCardSound(ctx, dest, t) {
    // A referee's whistle: a bright trilled tone, two short blasts and a long one.
    [[0, 0.13], [0.18, 0.13], [0.36, 0.42]].forEach(function (p) {
      var o = ctx.createOscillator(), lfo = ctx.createOscillator(), depth = ctx.createGain(), g = ctx.createGain(), st = t + p[0];
      o.type = 'sine'; o.frequency.value = 2250; lfo.frequency.value = 31; depth.gain.value = 170;
      lfo.connect(depth); depth.connect(o.frequency);
      g.gain.setValueAtTime(0, st); g.gain.linearRampToValueAtTime(0.1, st + 0.012); g.gain.setValueAtTime(0.1, st + p[1] - 0.02); g.gain.linearRampToValueAtTime(0, st + p[1]);
      o.connect(g); g.connect(dest); o.start(st); lfo.start(st); o.stop(st + p[1] + 0.02); lfo.stop(st + p[1] + 0.02);
      o.onended = function () { g.disconnect(); depth.disconnect(); };
    });
  }
  return { prepare: prepare, need: need, keepOnly: keepOnly, patternBars: patternBars, patternSeconds: patternSeconds, redCardSound: redCardSound, igniteSound: igniteSound, springSound: springSound, windSound: windSound, freezeSound: freezeSound, crackSound: crackSound, fireSound: fireSound, buzzSound: buzzSound, VICTORIES: VICTORIES, timeUp: timeUp, tick: tick, victory: victory, THEMES: THEMES, hz: hz, note: note, scheduleBar: scheduleBar, introPiece: introPiece, glStormPiece: glStormPiece, glHomePiece: glHomePiece, glMessagePiece: glMessagePiece };
});
