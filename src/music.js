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
    { id: 'cherry-brook', trim: 1.2, name: 'Cherry Brook', mood: 'Spring stream: a slow piano, soft harp strings and still water', bpm: 60, beats: 4, style: 'brook', form: 'AB',
      chords: [[38,57,61,66],[35,57,62,66],[43,59,62,66],[45,57,62,64],[42,57,62,66],[43,59,62,66],[40,55,59,62],[45,57,61,64]], melody: [[[0,78],[2,81]],[[0,78],[1.5,76],[2,74]],[[0,74],[2,78]],[[0,76]],[[0,81],[2,78]],[[0,83],[1.5,81],[2,78]],[[0,79],[2,76]],[[0,73]]],
      parts: {
        A: { chords: [[38,57,61,66],[35,57,62,66],[43,59,62,66],[45,57,62,64],[42,57,62,66],[43,59,62,66],[40,55,59,62],[45,57,61,64]],
          melody: [[[0,78],[2,81]],[[0,78],[1.5,76],[2,74]],[[0,74],[2,78]],[[0,76]],[[0,81],[2,78]],[[0,83],[1.5,81],[2,78]],[[0,79],[2,76]],[[0,73]]] },
        B: { chords: [[43,59,62,66],[45,57,61,64],[42,57,61,64],[35,57,62,66],[43,59,62,67],[42,57,62,66],[40,55,59,62],[45,57,61,64]],
          melody: [[[0,83],[2,86]],[[0,85],[2,81]],[[0,81],[2,76]],[[0,78]],[[0,74],[1,76],[2,79]],[[0,81],[2,78]],[[0,76],[1,79],[2,74]],[[0,76]]] } },
      pent: [50,52,54,57,59,62,64,66,69,71,74] },
    { id: 'sea-breeze', trim: 1.25, name: 'Sea Breeze', mood: 'Summer cliffs: nylon guitar, vibraphone and slow waves', bpm: 84, beats: 4, style: 'breeze', form: 'ABA',
      chords: [[45,57,61,64],[40,56,59,64],[42,57,61,66],[38,57,62,66],[45,61,64,69],[49,56,61,64],[38,57,62,66],[40,56,62,64]], melody: [[[0,76],[1,73],[2,76],[3,81]],[[0.5,80],[2,76]],[[0,78],[1.5,81],[3,85]],[[0.5,83],[2,81]],[[0,85],[1,83],[2,81],[3,76]],[[0.5,80],[2,85]],[[0,86],[1.5,83],[3,81]],[[0,80],[2,83]]],
      parts: {
        A: { chords: [[45,57,61,64],[40,56,59,64],[42,57,61,66],[38,57,62,66],[45,61,64,69],[49,56,61,64],[38,57,62,66],[40,56,62,64]],
          melody: [[[0,76],[1,73],[2,76],[3,81]],[[0.5,80],[2,76]],[[0,78],[1.5,81],[3,85]],[[0.5,83],[2,81]],[[0,85],[1,83],[2,81],[3,76]],[[0.5,80],[2,85]],[[0,86],[1.5,83],[3,81]],[[0,80],[2,83]]] },
        B: { chords: [[42,57,61,66],[40,56,59,64],[38,57,62,66],[45,57,61,64],[47,59,62,66],[45,57,61,64],[38,57,62,66],[40,56,62,64]],
          melody: [[[0,81],[1.5,80],[2,78]],[[0,76],[2,71]],[[0,74],[1,78],[2,81]],[[0,76]],[[0,78],[1.5,81],[2,83]],[[0,85],[2,81]],[[0,78],[1,76],[2,74]],[[0,76],[2,80]]] } },
      pent: [57,59,61,64,66,69,71,73,76,78,81] },
    { id: 'harvest-road', trim: 0.9, name: 'Harvest Road', mood: 'Autumn hills: a cosy waltz for clarinet, piano and double bass', bpm: 92, beats: 3, style: 'folk', form: 'AABA',
      chords: [[41,57,60,64],[38,57,60,65],[43,58,62,65],[48,58,62,64],[45,55,60,64],[38,57,60,66],[43,58,62,65],[48,58,60,64]], melody: [[[0,72],[2,74]],[[0,69],[2,67]],[[0,70],[1,74],[2,77]],[[0,74],[2,72]],[[0,72],[2,76]],[[0,78],[2,74]],[[0,70],[1,69],[2,67]],[[0,67]]],
      parts: {
        A: { chords: [[41,57,60,64],[38,57,60,65],[43,58,62,65],[48,58,62,64],[45,55,60,64],[38,57,60,66],[43,58,62,65],[48,58,60,64]],
          melody: [[[0,72],[2,74]],[[0,69],[2,67]],[[0,70],[1,74],[2,77]],[[0,74],[2,72]],[[0,72],[2,76]],[[0,78],[2,74]],[[0,70],[1,69],[2,67]],[[0,67]]] },
        B: { chords: [[46,57,62,65],[46,58,61,65],[45,55,60,64],[38,57,60,66],[43,58,62,65],[48,58,60,64],[41,57,60,64],[48,58,62,64]],
          melody: [[[0,77],[1,74],[2,70]],[[0,77],[2,73]],[[0,76],[1,72],[2,69]],[[0,74]],[[0,74],[1,70],[2,67]],[[0,76],[2,72]],[[0,69],[1,72],[2,76]],[[0,74],[2,70]]] } },
      pent: [53,55,57,60,62,65,67,69,72,74,77] },
    { id: 'kick-off', trim: 0.65, name: 'Kick-Off', mood: 'Matchday: a marching band, big drums and a stadium in full voice', bpm: 126, beats: 4, style: 'match', form: 'AABA',
      chords: [[48,60,64,67],[45,60,64,69],[38,57,62,65],[43,59,62,67],[48,60,64,67],[45,60,64,69],[43,59,62,65],[48,60,64,67]], melody: [[[0,67],[0.5,72],[1,72],[1.5,74],[2,76]],[[0,76],[0.5,74],[1,72],[2,69]],[[0,74],[0.5,74],[1,77],[1.5,76],[2,74]],[[0,71],[1,74],[2,79]],[[0,79],[1,76],[1.5,77],[2,79]],[[0,81],[1,79],[2,76]],[[0,77],[0.5,76],[1,74],[1.5,72],[2,71],[3,74]],[[0,72]]],
      parts: {
        A: { chords: [[48,60,64,67],[45,60,64,69],[38,57,62,65],[43,59,62,67],[48,60,64,67],[45,60,64,69],[43,59,62,65],[48,60,64,67]],
          melody: [[[0,67],[0.5,72],[1,72],[1.5,74],[2,76]],[[0,76],[0.5,74],[1,72],[2,69]],[[0,74],[0.5,74],[1,77],[1.5,76],[2,74]],[[0,71],[1,74],[2,79]],[[0,79],[1,76],[1.5,77],[2,79]],[[0,81],[1,79],[2,76]],[[0,77],[0.5,76],[1,74],[1.5,72],[2,71],[3,74]],[[0,72]]] },
        B: { chords: [[41,60,65,69],[48,60,64,67],[38,57,62,65],[45,60,64,69],[41,60,65,69],[48,60,64,67],[38,57,60,66],[43,59,62,65]],
          melody: [[[0,81],[1.5,79],[2,77]],[[0,79],[1.5,76],[2,72]],[[0,77],[1.5,76],[2,74]],[[0,76],[2,72]],[[0,81],[1.5,83],[2,84]],[[0,84],[1,79],[2,76]],[[0,78],[1,81],[2,84]],[[0,83],[1,81],[2,79],[3,77]]] } },
      pent: [60,62,64,67,69,72,74,76,79,81,84] },
    { id: 'barnyard-hop', trim: 0.95, name: 'Barnyard Hop', mood: 'Fowl Play: a lazy ukulele, someone whistling, and hooves on the path', bpm: 88, beats: 4, style: 'barn', form: 'AABA',
      chords: [[41,60,65,69],[38,57,62,65],[46,58,62,65],[48,58,60,64],[41,60,65,69],[38,57,62,65],[43,58,62,67],[41,60,65,69]], melody: [[[0,72],[1,77],[1.66,76],[2,74]],[[0,72],[2,69]],[[0,70],[1,74],[2,72]],[[0,67],[2,72]],[[0,72],[1,77],[1.66,79],[2,81]],[[0,79],[1,77],[2,74]],[[0,74],[1,72],[2,70],[3,67]],[[0,69],[2,65]]],
      parts: {
        A: { chords: [[41,60,65,69],[38,57,62,65],[46,58,62,65],[48,58,60,64],[41,60,65,69],[38,57,62,65],[43,58,62,67],[41,60,65,69]],
          melody: [[[0,72],[1,77],[1.66,76],[2,74]],[[0,72],[2,69]],[[0,70],[1,74],[2,72]],[[0,67],[2,72]],[[0,72],[1,77],[1.66,79],[2,81]],[[0,79],[1,77],[2,74]],[[0,74],[1,72],[2,70],[3,67]],[[0,69],[2,65]]] },
        B: { chords: [[46,58,62,65],[41,57,60,65],[48,60,64,67],[38,57,62,65],[46,58,62,67],[41,57,60,65],[43,59,62,65],[48,58,60,64]],
          melody: [[[0,74],[0.66,77],[1,82]],[[0,81],[2,77]],[[0,79],[1,76],[2,72]],[[0,74],[1,77]],[[0,82],[1,79],[2,77]],[[0,77],[2,72]],[[0,71],[1,74],[2,77]],[[0,76],[2,72]]] } },
      pent: [53,55,57,60,62,65,67,69,72,74,77] },
    { id: 'searchlight', trim: 0.62, name: 'Searchlight', mood: 'Counter-Snipe: a chase in the dark, with drums, low strings and a lone guitar', bpm: 138, beats: 4, style: 'sneak', form: 'MAAMBA',
      chords: [[38,53,57,62],[38,53,57,62],[43,58,62,67],[43,58,62,67],[46,58,62,65],[45,57,61,64],[38,53,57,62],[45,57,61,67]], melody: [[[0,62],[1.5,65],[2,69]],[[0,69],[0.5,67],[1,65],[2,62]],[[0,67],[1.5,70],[2,74]],[[0,74],[0.5,72],[1,70],[2,67]],[[0,74],[1,77],[2,74]],[[0,73],[1.5,76],[2,69]],[[0,74],[2,69],[3,65]],[[0,69],[2,73]]],
      parts: {
        M: { chords: [[38,53,57,62],[37,53,57,62],[36,53,57,62],[35,53,56,62]],
          melody: [[[1,81],[2.5,77]],[[1,77],[2.5,74]],[[1,74],[2.5,69]],[[1,68],[2,71],[3,74]]] },
        A: { chords: [[38,53,57,62],[38,53,57,62],[43,58,62,67],[43,58,62,67],[46,58,62,65],[45,57,61,64],[38,53,57,62],[45,57,61,67]],
          melody: [[[0,62],[1.5,65],[2,69]],[[0,69],[0.5,67],[1,65],[2,62]],[[0,67],[1.5,70],[2,74]],[[0,74],[0.5,72],[1,70],[2,67]],[[0,74],[1,77],[2,74]],[[0,73],[1.5,76],[2,69]],[[0,74],[2,69],[3,65]],[[0,69],[2,73]]] },
        B: { chords: [[43,58,62,67],[38,53,57,62],[39,55,58,63],[45,57,61,64],[43,58,62,67],[38,53,57,62],[39,55,58,63],[45,57,61,67]],
          melody: [[[0,79],[1,77],[2,74]],[[0,77],[1,74],[2,69]],[[0,75],[1,79],[2,82]],[[0,81],[2,76]],[[0,79],[0.5,81],[1,82],[2,79]],[[0,81],[1,77],[2,74]],[[0,75],[1,74],[2,70]],[[0,73],[1,76],[2,79],[3,81]]] } },
      pent: [50,53,55,57,60,62,65,67,69,72,74] },
    { id: 'carousel', trim: 0.92, name: 'Carousel', mood: 'Golden ticket: a slow carousel, with a music box and soft pipes', bpm: 92, beats: 3, style: 'carousel', form: 'ABA',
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
  var BRASS = [[1, 1], [2, 0.5, 0.85], [3, 0.3, 0.7], [4, 0.12, 0.5]], BANJO = [[1, 1], [2, 0.55, 0.5], [3, 0.38, 0.34], [4.02, 0.2, 0.22]], SNAP = [[1, 1], [1.62, 0.5, 0.7]];
  // A note that is held at one level, like a pipe or a reed: partials as [ratio, level], with an optional gentle wobble.
  function pipe(ctx, dest, freq, t, vol, dur, attack, partials, wobble) {
    var g = ctx.createGain(), lfo = null, depth = null, last = null, end = t + dur;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.setValueAtTime(vol, Math.max(t + attack, end - Math.min(0.12, dur * 0.35))); g.gain.linearRampToValueAtTime(0, end);
    if (wobble) { lfo = ctx.createOscillator(); depth = ctx.createGain(); lfo.frequency.value = 5.2; depth.gain.value = wobble; lfo.connect(depth); lfo.start(t); lfo.stop(end + 0.02); }
    partials.forEach(function (p) { var o = ctx.createOscillator(), h = ctx.createGain(); h.gain.value = p[1]; o.frequency.value = freq * p[0]; if (depth) depth.connect(o.detune); o.connect(h); h.connect(g); o.start(t); o.stop(end + 0.02); last = o; });
    g.connect(dest); last.onended = function () { g.disconnect(); if (depth) depth.disconnect(); };
  }
  var FLUTE = [[1, 1], [2, 0.12], [3, 0.04]], FIDDLE = [[1, 1], [2, 0.42], [3, 0.26], [4, 0.12], [5, 0.06]], REED = [[1, 1], [3, 0.3], [5, 0.12]], ORGAN = [[1, 1], [2, 0.45], [4, 0.22], [3, 0.1]];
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
  /* ---------- Players with more life in them: struck and plucked strings, brass, drums, a room to play in, and a crowd ---------- */
  var kit = typeof WeakMap === 'function' ? new WeakMap() : null;
  function kitOf(ctx) { var k = kit && kit.get(ctx); if (!k) { k = { str: {}, rooms: kit ? new WeakMap() : null }; if (kit) kit.set(ctx, k); } return k; }
  function dice(seed) { var x = seed | 0 || 1; return function () { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x >>> 0) / 4294967296; }; }
  function hush(ctx) { var k = kitOf(ctx); if (!k.noise) { var n = ctx.sampleRate * 4, b = k.noise = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), r = dice(77); for (var i = 0; i < n; i++) d[i] = r() * 2 - 1; } return k.noise; }
  // The same bus, with a soft room around it: a short, dark echo made once for each song.
  function room(ctx, dest, wet) {
    var k = kitOf(ctx), r = k.rooms && k.rooms.get(dest); if (r) return r;
    if (!k.ir) { var n = Math.round(ctx.sampleRate * 1.7), b = k.ir = ctx.createBuffer(2, n, ctx.sampleRate); for (var c = 0; c < 2; c++) { var d = b.getChannelData(c), q = dice(5 + c * 91), lp = 0; for (var i = 0; i < n; i++) { var u = i / n; lp += (q() * 2 - 1 - lp) * (0.34 - 0.27 * u); d[i] = lp * Math.pow(1 - u, 3.2) * (i < 700 ? i / 700 : 1); } } }
    var inp = ctx.createGain(), send = ctx.createGain(), v = ctx.createConvolver(); v.buffer = k.ir; send.gain.value = wet; inp.connect(dest); inp.connect(send); send.connect(v); v.connect(dest);
    if (k.rooms) k.rooms.set(dest, inp); return inp;
  }
  // A real string, worked out sample by sample: a burst of noise going round and losing its edge. bright: 0 to 1, ring: seconds.
  function string(ctx, dest, m, t, vol, ring, bright) {
    var k = kitOf(ctx).str, key = m + '/' + bright + '/' + ring, sr = ctx.sampleRate, f = hz(m), N = Math.max(2, Math.round(sr / f - 0.5)), b = k[key];
    if (!b) {
      var len = Math.round(sr * (ring + 0.15)), d, r = dice(m * 131 + 7), line = new Float32Array(N), lp = 0, i, pass, soft = 1 - Math.exp(-6.283 * Math.min(f * 14, 700 + 3600 * bright) / sr), keep = Math.pow(0.001, 1 / (f * ring)), sum = 0;
      b = k[key] = ctx.createBuffer(1, len, sr); d = b.getChannelData(0);
      for (i = 0; i < N; i++) line[i] = r() * 2 - 1; for (pass = 0; pass < 2; pass++) for (i = 0; i < N * 2; i++) { lp += (line[i % N] - lp) * soft; line[i % N] = lp; }
      var pick = Math.max(1, Math.round(N * 0.21)), src = line.slice(); for (i = 0; i < N; i++) line[i] = src[i] - 0.8 * src[(i + pick) % N];
      var mean = 0; for (i = 0; i < N; i++) mean += line[i] / N; for (i = 0; i < N; i++) line[i] -= mean;
      for (i = 0; i < len; i++) { var a = line[i % N], z = line[(i + 1) % N]; d[i] = a; line[i % N] = keep * (0.5 * a + 0.5 * z); if (i > sr * 0.01 && i < sr * 0.16) sum += a * a; }
      // Every string speaks equally loud, whatever its pitch, and never with a click.
      var gain = 0.3 / Math.sqrt(sum / (sr * 0.15) + 1e-9), rise = sr * 0.004;
      for (i = 0; i < len; i++) d[i] = 0.8 * Math.tanh(d[i] * gain * 1.2) * Math.min(1, i / rise, (len - i) / (sr * 0.12));
    }
    var o = ctx.createBufferSource(), g = ctx.createGain(); o.buffer = b; o.playbackRate.value = f * (N + 0.5) / sr; g.gain.value = vol; o.connect(g); g.connect(dest); o.start(t); o.onended = function () { g.disconnect(); };
  }
  // Bowed strings, reeds and brass: two waves a hair apart through a filter that opens as the note speaks.
  function blown(ctx, dest, freq, t, vol, dur, o) {
    var f = ctx.createBiquadFilter(), g = ctx.createGain(), at = o.attack || 0.03, end = t + dur, rel = Math.min(o.release || 0.12, dur * 0.5), lfo, dep, last;
    f.type = 'lowpass'; f.Q.value = o.q || 0.5; f.frequency.setValueAtTime(o.from, t); f.frequency.linearRampToValueAtTime(o.to, t + at * 1.6); f.frequency.linearRampToValueAtTime(o.hold || o.to * 0.7, end);
    g.gain.value = 0; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + at); g.gain.linearRampToValueAtTime(vol * (o.sus || 0.8), Math.max(t + at + 0.001, end - rel)); g.gain.linearRampToValueAtTime(0, end);
    if (o.vib) { lfo = ctx.createOscillator(); dep = ctx.createGain(); lfo.frequency.value = o.rate || 5.1; dep.gain.value = 0; dep.gain.setValueAtTime(0, t); dep.gain.linearRampToValueAtTime(o.vib, t + Math.min(0.45, dur * 0.7)); lfo.connect(dep); lfo.start(t); lfo.stop(end + 0.02); }
    (o.voices || [-4, 4]).forEach(function (c) { var w = ctx.createOscillator(); w.type = o.wave || 'sawtooth'; w.frequency.value = freq; w.detune.value = c; if (dep) dep.connect(w.detune); w.connect(f); w.start(t); w.stop(end + 0.03); last = w; });
    f.connect(g); g.connect(dest); last.onended = function () { g.disconnect(); f.disconnect(); if (dep) dep.disconnect(); };
  }
  var HORN = { attack: 0.03, from: 420, to: 2100, hold: 1250, vib: 9, release: 0.09, sus: 0.75 }, CLAR = { wave: 'square', voices: [0], attack: 0.05, from: 500, to: 1250, hold: 1000, vib: 8, rate: 4.7, release: 0.14 }, BOW = { attack: 0.5, from: 300, to: 900, hold: 600, release: 0.7, voices: [-6, 5], q: 0.3 };
  // A puff of filtered noise: drums, shakers, waves and the breath of a crowd.
  function puff(ctx, dest, t, vol, dur, type, freq, q, attack, to) {
    var o = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), a = attack || 0.002; o.buffer = hush(ctx); o.loop = true; f.type = type; f.frequency.setValueAtTime(freq, t); if (to) f.frequency.linearRampToValueAtTime(to, t + dur); f.Q.value = q || 0.7;
    g.gain.value = 0; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); if (a > 0.1) g.gain.linearRampToValueAtTime(0, t + dur); else { g.gain.exponentialRampToValueAtTime(0.0001, t + dur); g.gain.linearRampToValueAtTime(0, t + dur + 0.01); }
    o.connect(f); f.connect(g); g.connect(dest); o.start(t, (t * 1.37) % 3); o.stop(t + dur + 0.03); o.onended = function () { g.disconnect(); f.disconnect(); };
  }
  function drum(ctx, dest, t, vol, from, to, dur) { var o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + dur * 0.35); g.gain.value = 0; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.02); o.onended = function () { g.disconnect(); }; }
  function clap(ctx, dest, t, vol) { [0, 0.022].forEach(function (d, i) { puff(ctx, dest, t + d, vol * (i ? 1.1 : 0.8), i ? 0.13 : 0.02, 'bandpass', 1300 + i * 260, 1.1); }); }
  // Thousands of people saying "whoa": many voices, none quite in tune, their mouths opening together.
  function whoa(ctx, dest, t, vol, dur, up) {
    var out = ctx.createGain(), f1 = ctx.createBiquadFilter(), f2 = ctx.createBiquadFilter(), mix = ctx.createGain(), r = dice(Math.round(t * 977) + 3), end = t + dur, last;
    f1.type = f2.type = 'bandpass'; f1.Q.value = 2.2; f2.Q.value = 3; [[f1, 330, 640], [f2, 760, 1080]].forEach(function (q) { q[0].frequency.setValueAtTime(q[1], t); q[0].frequency.linearRampToValueAtTime(q[2], t + dur * 0.38); q[0].frequency.linearRampToValueAtTime(q[1] * 1.25, end); });
    out.gain.value = 0; out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(vol, t + dur * 0.3); out.gain.linearRampToValueAtTime(vol * 0.75, t + dur * 0.55); out.gain.linearRampToValueAtTime(0, end); mix.gain.value = 0.6;
    for (var i = 0; i < 8; i++) { var o = ctx.createOscillator(), b = (i % 3 === 2 ? 235 : 128) * (0.86 + 0.34 * r()), d = r() * 0.16; o.type = 'sawtooth'; o.frequency.setValueAtTime(b * 0.86, t + d); o.frequency.linearRampToValueAtTime(b * (up ? 1.5 : 1.22), t + dur * 0.36 + d); o.frequency.linearRampToValueAtTime(b * (up ? 1.3 : 0.84), end); o.connect(f1); o.connect(f2); o.start(t + d); o.stop(end + 0.02); last = o; }
    f1.connect(out); f2.connect(mix); mix.connect(out); out.connect(dest); last.onended = function () { out.disconnect(); }; puff(ctx, dest, t, vol * 0.32, dur * 1.25, 'bandpass', 700, 0.5, dur * 0.35, 1100);
  }
  var STAB = [[1, 1], [2, 0.6, 0.8], [3, 0.3, 0.6]];
  function under(m, chord) { var best = m - 3, i; for (i = 3; i < 10; i++) if (chord.some(function (c) { return (m - i - c) % 12 === 0; })) { best = m - i; break; } return best; }
  Object.assign(bars, {
    match: function (ctx, dest, th, chord, melody, t, beat, len, S) {
      // A band marching round the pitch: big drum, snare, tuba and trumpets, with the whole ground behind them.
      var D = room(ctx, dest, 0.5), sw = function (b) { var w = Math.floor(b), x = b - w; return t + (w + (x === 0.5 ? 0.56 : x)) * beat; };
      puff(ctx, dest, t - 0.05, 0.034 + 0.01 * Math.sin(S.bar * 1.3), len + 0.9, 'bandpass', 480 + 120 * Math.sin(S.bar * 0.9), 0.45, 0.6); puff(ctx, dest, t, 0.011, len + 0.8, 'bandpass', 1500, 0.6, 0.7);
      if ({ 3: 1, 11: 1, 17: 1, 21: 1 }[S.bar]) whoa(ctx, D, t + beat, 0.075, 1.9, 0);
      if (S.bar === 14 || S.bar === 22) whoa(ctx, D, t + 2 * beat, 0.1, 2.6, 1);
      if (S.last) {
        [0, 1.5, 2].forEach(function (b, i) { chord.forEach(function (m, q) { blown(ctx, D, hz(m + (q ? 12 : 0)), sw(b), q ? 0.034 : 0.05, i === 2 ? beat * 1.9 : beat * 0.4, HORN); }); drum(ctx, D, sw(b), 0.26, 120, 55, 0.4); });
        whoa(ctx, D, t + beat * 1.6, 0.13, 2.7, 1); for (var c = 0; c < 9; c++) clap(ctx, D, t + beat * 2.4 + c * 0.13, 0.05); return;
      }
      [1, 3].forEach(function (b) { drum(ctx, D, sw(b), 0.22, 118, 58, 0.36); }); [0, 2.5].forEach(function (b) { drum(ctx, D, sw(b), 0.14, 150, 84, 0.22); });
      [0.5, 1, 1.5, 1.75, 2.5, 3, 3.5, 3.75].forEach(function (b) { var hit = b === 1 || b === 3; puff(ctx, D, sw(b), hit ? 0.095 : b % 1 === 0.5 ? 0.042 : 0.026, hit ? 0.13 : 0.06, 'bandpass', 1900, 0.6); });
      if (S.k === 7 || S.k === 3) [2.5, 3, 3.5].forEach(function (b, i) { drum(ctx, D, sw(b), 0.12, 230 - i * 40, 130 - i * 22, 0.2); });
      (S.k % 2 ? [0, 0.5, 1, 2] : [0, 1, 2, 2.5, 3]).forEach(function (b) { clap(ctx, D, sw(b), S.part === 'B' ? 0.022 : 0.04); });
      [[0, 0], [1.5, 0], [2, 7], [3.5, 5]].forEach(function (q) { blown(ctx, D, hz(chord[0] + (q[1] === 5 ? S.next[0] - chord[0] - 1 : q[1])), sw(q[0]), 0.085, beat * 0.62, { voices: [0], attack: 0.02, from: 200, to: 620, hold: 380, release: 0.08 }); });
      [0.5, 1.5, 2.5, 3.5].forEach(function (b) { chord.slice(1).forEach(function (m) { voice(ctx, D, hz(m), sw(b), 0.024, 0.2, 0.012, STAB); }); });
      var L = lengths(melody, 4, 2); melody.forEach(function (n, i) { var d = Math.max(0.2, L[i] * beat * 0.9), full = S.again || S.part === 'B'; blown(ctx, D, hz(n[1]), sw(n[0]), 0.066, d, HORN); if (full) blown(ctx, D, hz(under(n[1], chord)), sw(n[0]), 0.036, d, HORN); if (S.part === 'B') pipe(ctx, D, hz(n[1] + 12), sw(n[0]), 0.012, d, 0.03, FLUTE, 8); });
      if (S.part === 'A' && S.k === 7) [1.5, 2.5, 3].forEach(function (b, i) { chord.slice(1).forEach(function (m) { blown(ctx, D, hz(m + 12), sw(b), 0.03, beat * (i === 2 ? 0.7 : 0.3), HORN); }); });
    },
    brook: function (ctx, dest, th, chord, melody, t, beat, len, S) {
      // Almost nothing: a chord let ring, a few strings answering, and a tune with room around every note.
      var D = room(ctx, dest, 0.95), E2 = [[1, 1], [2, 0.3, 0.6], [3, 0.09, 0.4], [4, 0.04, 0.3]];
      [1, 2, 3].forEach(function (i) { blown(ctx, D, hz(chord[i]), t, 0.009, len * 1.12, BOW); });
      voice(ctx, D, hz(chord[0]), t, 0.085, len * 1.1, 0.012, E2); voice(ctx, D, hz(chord[0] + 12), t + 0.03, 0.03, len, 0.012, E2);
      if (S.last) { [1, 2, 3].forEach(function (i) { string(ctx, D, th.chords[0][i], t + i * beat * 0.5, 0.07, 2.6, 0.2); }); voice(ctx, D, hz(74), t + 2 * beat, 0.07, 3, 0.015, E2); return; }
      [[0.5, chord[1]], [1, chord[2]], [1.5, chord[3]], [2.5, chord[2] + (S.k % 2 ? 12 : 0)], [3, chord[3]]].forEach(function (q, i) { string(ctx, D, q[1], t + q[0] * beat + (i % 2) * 0.012, 0.05 - i * 0.004, 2.6, 0.2); });
      melody.forEach(function (n, i) { voice(ctx, D, hz(n[1]), t + n[0] * beat + 0.02, 0.078 - (i ? 0.012 : 0), 2.9, 0.012, E2); });
      if (S.k % 4 === 3) { voice(ctx, D, hz(chord[2] + 24), t + 2.5 * beat, 0.016, 1.8, 0.004, CELESTA); voice(ctx, D, hz(chord[1] + 24), t + 2.75 * beat, 0.011, 1.8, 0.004, CELESTA); }
    },
    breeze: function (ctx, dest, th, chord, melody, t, beat, len, S) {
      // Thumb and fingers on nylon strings, the vibraphone on top, and a wave that comes in every other bar.
      var D = room(ctx, dest, 0.6);
      if (S.bar % 2 === 0) puff(ctx, D, t, 0.022, len * 1.9, 'lowpass', 380, 0.3, len * 0.8, 900);
      if (S.last) { th.chords[0].forEach(function (m, i) { string(ctx, D, m, t + i * 0.09, 0.13, 2.4, 0.35); }); vibe(ctx, D, hz(81), t + beat, 0.07, 3); vibe(ctx, D, hz(76), t + 1.5 * beat, 0.05, 3); return; }
      [[0, chord[0], 0.15], [2, chord[0] + 7, 0.1], [3.5, chord[0] + (S.k % 2 ? 7 : 12), 0.05]].forEach(function (q) { string(ctx, D, q[1], t + q[0] * beat, q[2], 1.8, 0.25); });
      [[0.5, 2], [1, 3], [1.5, 1], [1.75, 2], [2.5, 3], [3, 2], [3.25, 1], [3.5, 3]].forEach(function (q, i) { string(ctx, D, chord[q[1]], t + q[0] * beat, i % 3 ? 0.06 : 0.078, 1.8, 0.35); });
      [0.5, 1.5, 2.5, 3.5].forEach(function (b) { puff(ctx, D, t + b * beat, 0.009, 0.07, 'highpass', 5200, 0.5, 0.02); }); if (S.n) [1, 3].forEach(function (b) { voice(ctx, D, 780, t + b * beat, 0.014, 0.06, 0.002, WOOD); });
      if (S.part === 'B') [1, 2, 3].forEach(function (i) { blown(ctx, D, hz(chord[i]), t, 0.007, len * 1.1, BOW); });
      melody.forEach(function (n) { vibe(ctx, D, hz(n[1]), t + n[0] * beat, 0.075, beat * 3); if (S.part === 'B' || S.n === 2) vibe(ctx, D, hz(under(n[1], chord)), t + n[0] * beat + 0.02, 0.026, beat * 2.4); });
    },
    folk: function (ctx, dest, th, chord, melody, t, beat, len, S) {
      // A little waltz by the window: double bass on one, brushes and piano after it, and a clarinet in no hurry.
      var D = room(ctx, dest, 0.6), KEYS = [[1, 1], [2, 0.34, 0.6], [3, 0.12, 0.4], [4, 0.05, 0.3]];
      if (S.last) { th.chords[0].forEach(function (m, i) { voice(ctx, D, hz(m), t + i * 0.1, i ? 0.045 : 0.11, 3, 0.01, KEYS); }); blown(ctx, D, hz(72), t + beat * 0.5, 0.034, 2, CLAR); return; }
      voice(ctx, D, hz(chord[0]), t, 0.15, 1.1, 0.008, PIZZ); if (S.k % 2) voice(ctx, D, hz(chord[0] + 7), t + 2 * beat, 0.07, 0.7, 0.008, PIZZ);
      [1, 2].forEach(function (b) { chord.slice(1).forEach(function (m, i) { voice(ctx, D, hz(m), t + b * beat + i * 0.012 + (b === 2 ? 0.02 : 0), b === 1 ? 0.03 : 0.022, 0.95, 0.008, KEYS); }); puff(ctx, D, t + b * beat, 0.012, 0.16, 'bandpass', 3000, 0.5, 0.03); }); puff(ctx, D, t, 0.008, 0.32, 'bandpass', 2200, 0.5, 0.05);
      if (S.part === 'B' || S.n === 3) [1, 3].forEach(function (i) { blown(ctx, D, hz(chord[i]), t, 0.009, len * 1.1, BOW); });
      var L = lengths(melody, 3, 3); melody.forEach(function (n, i) { blown(ctx, D, hz(n[1]), t + n[0] * beat + 0.015, 0.042, L[i] * beat * 0.98, CLAR); });
      if (S.again) [[1.5, 1], [2.5, 3]].forEach(function (q) { voice(ctx, D, hz(chord[q[1]] + 12), t + q[0] * beat, 0.018, 1.2, 0.006, KEYS); });
    },
    sneak: function (ctx, dest, th, chord, melody, t, beat, len, S) {
      // The chase: low strings running in eighths over a tight beat. In between, everything stops, and something moves in the dark.
      var D = room(ctx, dest, 0.65), minor = (chord[1] - chord[0] + 120) % 12 === 3 || (chord[2] - chord[0] + 120) % 12 === 3 || (chord[3] - chord[0] + 120) % 12 === 3;
      if (S.last) { [0, 0.5, 1].forEach(function (b, i) { [38, 50, 57, 62, 65].forEach(function (m) { blown(ctx, D, hz(m), t + b * beat, 0.03, i === 2 ? beat * 1.2 : beat * 0.3, HORN); }); drum(ctx, D, t + b * beat, 0.24, 130, 46, 0.35); }); vibe(ctx, D, hz(76), t + 2.2 * beat, 0.045, 2.6); return; }
      if (S.part === 'M') {
        blown(ctx, D, hz(chord[0]), t, 0.055, len * 1.05, { attack: 0.3, from: 160, to: 420, hold: 240, release: 0.4 }); [1, 2, 3].forEach(function (i) { blown(ctx, D, hz(chord[i]), t, 0.008, len * 1.05, BOW); });
        [0, 1, 2, 3].forEach(function (b) { puff(ctx, D, t + b * beat, b % 2 ? 0.02 : 0.03, 0.035, 'highpass', 6500, 0.6); }); [0, 0.45].forEach(function (b, i) { drum(ctx, D, t + b * beat, 0.12 - i * 0.04, 70, 44, 0.3); });
        melody.forEach(function (n) { vibe(ctx, D, hz(n[1]), t + n[0] * beat, 0.065, 2.4); }); string(ctx, D, chord[3], t + 3.5 * beat, 0.05, 1.2, 0.5);
        if (S.k === 3) { puff(ctx, D, t + beat, 0.05, beat * 3, 'bandpass', 500, 0.8, beat * 2.8, 3200); [2, 2.5, 3, 3.25, 3.5, 3.75].forEach(function (b, i) { drum(ctx, D, t + b * beat, 0.08 + i * 0.022, 210, 120, 0.16); }); }
        return;
      }
      var run = [0, 0, 7, minor ? 10 : 9, 12, minor ? 10 : 9, 7, minor ? 3 : 4]; run.forEach(function (x, i) { string(ctx, D, chord[0] + x, t + i * beat / 2, i % 4 === 0 ? 0.2 : 0.13, 0.55, 0.55); });
      [0, 1.5, 2].forEach(function (b) { drum(ctx, D, t + b * beat, 0.24, 140, 48, 0.26); }); [1, 3].forEach(function (b) { puff(ctx, D, t + b * beat, 0.09, 0.15, 'bandpass', 1700, 0.6); drum(ctx, D, t + b * beat, 0.07, 240, 170, 0.12); });
      for (var i = 0; i < 8; i++) puff(ctx, D, t + i * beat / 2, i % 2 ? 0.026 : 0.015, 0.04, 'highpass', 7000, 0.6);
      [0.75, 1.75, 2.5, 3.5].forEach(function (b, i) { drum(ctx, D, t + b * beat, 0.05, i % 2 ? 420 : 300, i % 2 ? 330 : 235, 0.12); });
      if (S.k % 2 === 1) [1.5, 3.5].forEach(function (b) { chord.slice(1).forEach(function (m) { blown(ctx, D, hz(m), t + b * beat, 0.026, beat * 0.32, HORN); }); });
      if (S.k % 4 === 3) [3, 3.25, 3.5, 3.75].forEach(function (b, i) { drum(ctx, D, t + b * beat, 0.09, 250 - i * 36, 150 - i * 20, 0.16); });
      [1, 2, 3].forEach(function (i) { blown(ctx, D, hz(chord[i]), t, 0.007, len * 1.02, Object.assign({}, BOW, { attack: 0.08 })); });
      melody.forEach(function (n) { string(ctx, D, n[1], t + n[0] * beat, 0.16, 1.7, 0.6); string(ctx, D, n[1] - 12, t + n[0] * beat + 0.012, 0.07, 1.2, 0.5); if (S.part === 'B') blown(ctx, D, hz(n[1]), t + n[0] * beat, 0.022, beat * 0.95, HORN); });
    },
    barn: function (ctx, dest, th, chord, melody, t, beat, len, S) {
      // A slow afternoon: ukulele, a round bass, hooves on the path, and someone whistling on the fence. A hen has opinions.
      var D = room(ctx, dest, 0.45), sw = function (b) { var w = Math.floor(b), x = b - w; return t + (w + (x === 0.5 ? 0.64 : x)) * beat; };
      if (S.last) { th.chords[0].forEach(function (m, i) { string(ctx, D, m + (i ? 0 : 12), t + i * 0.07, 0.12, 1.6, 0.4); }); whistler(ctx, D, hz(77), t + beat, 0.045, beat * 1.6); [2.6, 2.85, 3.2].forEach(function (b, i) { cluck(ctx, D, t + b * beat, i === 2 ? 1.5 : 1); }); return; }
      voice(ctx, D, hz(chord[0]), t, 0.15, 0.6, 0.006, PIZZ); voice(ctx, D, hz(chord[0] + (S.k % 2 ? 7 : -5)), t + 2 * beat, 0.11, 0.5, 0.006, PIZZ); if (S.k % 4 === 3) voice(ctx, D, hz(S.next[0] + 2), sw(3.5), 0.07, 0.3, 0.006, PIZZ);
      [[1, 1, 0.06], [1.5, -1, 0.036], [2.5, 1, 0.04], [3, 1, 0.06], [3.5, -1, 0.036]].forEach(function (q) { var up = chord.slice(1).concat([chord[1] + 12]); if (q[1] < 0) up.reverse(); up.forEach(function (m, i) { string(ctx, D, m, sw(q[0]) + i * 0.013, q[2], 0.75, 0.4); }); });
      [[0, 620], [0.5, 820], [2, 620], [2.5, 820]].forEach(function (q) { voice(ctx, D, q[1], sw(q[0]), 0.02, 0.07, 0.002, WOOD); });
      var L = lengths(melody, 4, 2); melody.forEach(function (n, i) { whistler(ctx, D, hz(n[1]), t + n[0] * beat, 0.05, Math.max(0.16, L[i] * beat * 0.88)); if (S.part === 'B') string(ctx, D, under(n[1], chord), t + n[0] * beat, 0.05, 1.1, 0.4); });
      if (S.bar % 8 === 5) [2.64, 3, 3.3].forEach(function (b, i) { cluck(ctx, D, t + b * beat, i === 2 ? 1.4 : 1); });
    },
    carousel: function (ctx, dest, th, chord, melody, t, beat, len, S) {
      // The carousel after closing time: it turns slowly, the lights are warm, and only the music box and the low pipes are left.
      var D = room(ctx, dest, 0.8), BOXY = [[1, 1], [2, 0.16, 0.6], [4, 0.1, 0.3]];
      if (S.last) { th.chords[0].concat([72, 79]).forEach(function (m, i) { voice(ctx, D, hz(m), t + i * beat * 0.24, i ? 0.045 : 0.09, 2.8, 0.008, BOXY); }); return; }
      voice(ctx, D, hz(chord[0]), t, 0.12, 1.2, 0.012, PIZZ); [1, 2].forEach(function (b) { chord.slice(1).forEach(function (m, i) { string(ctx, D, m, t + b * beat + i * 0.014, b === 1 ? 0.034 : 0.026, 1.5, 0.15); }); });
      [1, 3].forEach(function (i) { pipe(ctx, D, hz(chord[i]), t, 0.012, len * 1.04, 0.28, FLUTE, 5); });
      var L = lengths(melody, 3, 3); melody.forEach(function (n, i) { var a = t + n[0] * beat; voice(ctx, D, hz(n[1] - 12), a, 0.03, 1.5, 0.006, FELT); voice(ctx, D, hz(n[1]), a, 0.05, 1.7, 0.004, BOXY); if (S.part === 'B' || S.n === 2) pipe(ctx, D, hz(n[1] - 12), a, 0.03, L[i] * beat * 0.98, 0.09, FLUTE, 7); });
      if (S.k % 4 === 3) [0, 1, 2, 3].forEach(function (i) { voice(ctx, D, hz([chord[1], chord[2], chord[3], chord[1] + 12][i] + 12), t + (1.5 + i * 0.25) * beat, 0.014, 1.2, 0.004, CELESTA); });
    }
  });
  function whistler(ctx, dest, f, t, vol, dur) {
    var o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), d = ctx.createGain(), end = t + dur;
    o.frequency.setValueAtTime(f * 0.955, t); o.frequency.linearRampToValueAtTime(f, t + 0.055); l.frequency.value = 5.4; d.gain.value = 0; d.gain.setValueAtTime(0, t); d.gain.linearRampToValueAtTime(f * 0.009, t + Math.min(0.4, dur)); l.connect(d); d.connect(o.frequency);
    g.gain.value = 0; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.045); g.gain.setValueAtTime(vol, Math.max(t + 0.046, end - 0.09)); g.gain.linearRampToValueAtTime(0, end); o.connect(g); g.connect(dest); o.start(t); l.start(t); o.stop(end + 0.02); l.stop(end + 0.02); o.onended = function () { g.disconnect(); d.disconnect(); };
    puff(ctx, dest, t, vol * 0.07, dur, 'bandpass', f, 6, 0.12);
  }
  function cluck(ctx, dest, t, k) { blown(ctx, dest, 330 * k, t, 0.035, 0.06 * k + 0.02, { voices: [0], attack: 0.006, from: 900, to: 2100, hold: 700, release: 0.03, q: 3 }); }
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
    var v = { piano: FELT, kalimba: WOOD, waltz: BOX, dream: FELT, snow: CELESTA, meadow: GUITAR, bossa: STEEL, amber: FELT, noon: FELT, skate: CELESTA, brook: STEEL, breeze: GUITAR, folk: GUITAR, match: BRASS, barn: BANJO, sneak: FELT, carousel: BOX }[th.style] || FELT;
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
      bars[th.style](ctx, dest, th, part.chords[k], part.melody[k], t, beat, len, { bar: at, k: k, n: n, part: th.form[n], next: more, last: at === all - 1, again: th.form.slice(0, n).indexOf(th.form[n]) >= 0 });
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
  return { patternBars: patternBars, patternSeconds: patternSeconds, redCardSound: redCardSound, igniteSound: igniteSound, springSound: springSound, windSound: windSound, freezeSound: freezeSound, crackSound: crackSound, fireSound: fireSound, buzzSound: buzzSound, VICTORIES: VICTORIES, timeUp: timeUp, tick: tick, victory: victory, THEMES: THEMES, hz: hz, note: note, scheduleBar: scheduleBar, introPiece: introPiece, glStormPiece: glStormPiece, glHomePiece: glHomePiece, glMessagePiece: glMessagePiece };
});
