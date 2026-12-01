// Generates src/levels.json, proves each level solvable and prints a report.
const E = require('../src/engine.js'), fs = require('fs');
const calm = [
 { w:3,h:4,minLen:2,maxLen:3,depth:2,caption:'Tap an arrow to send it off the board. Get them all out to win.' },
 { w:4,h:5,minLen:2,maxLen:3,depth:3 },
 { w:5,h:6,minLen:2,maxLen:4,depth:4 },
 { w:6,h:7,minLen:2,maxLen:5,depth:5 },
 { w:6,h:8,minLen:2,maxLen:6,depth:6 },
 { w:7,h:9,minLen:2,maxLen:6,depth:7 },
 { w:6,h:7,minLen:2,maxLen:5,depth:5,twins:1,caption:'Twins leave together. Both paths must be clear.' },
 { w:7,h:8,minLen:2,maxLen:6,depth:6,twins:2 },
 { w:7,h:9,minLen:2,maxLen:6,depth:7,twins:3 },
 { w:5,h:6,minLen:2,maxLen:4,depth:4,compass:1,trap:[0.02,0.4],caption:'Compass arrows turn a quarter each time something leaves.' },
 { w:6,h:7,minLen:2,maxLen:5,depth:5,compass:2,trap:[0.1,0.5] },
 { w:7,h:8,minLen:2,maxLen:6,depth:6,compass:3,trap:[0.1,0.6] },
 { w:5,h:6,minLen:2,maxLen:4,depth:4,sleepers:1,caption:'Moon arrows are asleep. Send the star arrow away to wake them.' },
 { w:6,h:8,minLen:2,maxLen:5,depth:5,sleepers:2 },
 { w:7,h:9,minLen:2,maxLen:6,depth:7,sleepers:3 },
 { w:5,h:6,minLen:2,maxLen:4,depth:4,mirrors:1,caption:'Mirrors turn an arrow on its way out. Follow the new path.' },
 { w:6,h:8,minLen:2,maxLen:5,depth:5,mirrors:2 },
 { w:7,h:9,minLen:2,maxLen:6,depth:7,mirrors:4 },
 { w:5,h:6,minLen:2,maxLen:4,depth:4,patient:1,maxWait:3,caption:'Patient arrows show a number. They can leave after that many launches.' },
 { w:6,h:8,minLen:2,maxLen:5,depth:5,patient:2,maxWait:4 },
 { w:7,h:9,minLen:2,maxLen:6,depth:7,patient:3,maxWait:5 },
 { w:5,h:6,minLen:2,maxLen:4,depth:4,ghosts:1,caption:'Ghost arrows swap form on every launch. Play them only when solid.' },
 { w:6,h:8,minLen:2,maxLen:5,depth:5,ghosts:2 },
 { w:7,h:9,minLen:2,maxLen:6,depth:7,ghosts:3 },
 { w:5,h:6,minLen:2,maxLen:4,depth:4,phases:1,phaseStrict:true,caption:'Phase arrows can slip through one blocked tile on their way out.' },
 { w:6,h:8,minLen:2,maxLen:5,depth:5,phases:2,phaseStrict:true },
 { w:7,h:9,minLen:2,maxLen:6,depth:7,phases:3,phaseStrict:true },
 { w:5,h:6,minLen:2,maxLen:4,depth:4,reds:1,caption:'Play this arrow before its count runs out, or it gets a red card.' },
 { w:6,h:8,minLen:2,maxLen:5,depth:5,reds:2 },
 { w:7,h:9,minLen:2,maxLen:6,depth:7,reds:3 },
 { w:5,h:6,minLen:2,maxLen:4,depth:4,unos:1,reverseStrict:true,caption:'Reverse arrows swap their tip to the other end on every launch.' },
 { w:6,h:8,minLen:2,maxLen:5,depth:5,unos:2,reverseStrict:true },
 { w:7,h:9,minLen:2,maxLen:6,depth:7,unos:3,reverseStrict:true },
 { w:5,h:6,minLen:2,maxLen:4,depth:4,triggers:1,caption:'Trigger-happy arrows fire the moment another arrow crosses their line of sight, clear or not.' },
 { w:6,h:8,minLen:2,maxLen:5,depth:5,triggers:2 },
 { w:7,h:9,minLen:2,maxLen:6,depth:7,triggers:3 },
 { w:7,h:9,minLen:2,maxLen:6,depth:7,twins:1,compass:1,sleepers:1,ghosts:1,phases:1,trap:[0.05,0.5] },
 { w:8,h:10,minLen:2,maxLen:7,depth:8,twins:1,compass:2,mirrors:2,patient:1,ghosts:1,phases:1,reds:1,trap:[0.05,0.6] },
 { w:9,h:11,minLen:2,maxLen:8,depth:9,twins:2,compass:2,sleepers:2,mirrors:3,patient:2,ghosts:2,phases:2,reds:1,trap:[0.1,0.7] },
];
const hard = [
 { w:7,h:9,minLen:3,maxLen:7,depth:9 },
 { w:8,h:10,minLen:3,maxLen:8,depth:10 },
 { w:8,h:10,minLen:2,maxLen:8,depth:9,twins:3 },
 { w:8,h:10,minLen:2,maxLen:7,depth:9,compass:3,trap:[0.3,0.8] },
 { w:8,h:10,minLen:2,maxLen:8,depth:10,sleepers:4 },
 { w:8,h:10,minLen:2,maxLen:7,depth:9,mirrors:5,phases:2 },
 { w:9,h:11,minLen:2,maxLen:8,depth:10,patient:3,maxWait:8,reds:2 },
 { w:9,h:11,minLen:2,maxLen:9,depth:11,compass:4,ghosts:2,trap:[0.3,0.85] },
 { w:9,h:11,minLen:2,maxLen:8,depth:11,twins:2,sleepers:3,mirrors:3,ghosts:2,phases:2 },
 { w:9,h:12,minLen:2,maxLen:9,depth:12,twins:2,compass:3,patient:2,reds:2,phases:1,trap:[0.3,0.85] },
 { w:9,h:12,minLen:2,maxLen:9,depth:12,compass:3,sleepers:3,mirrors:4,ghosts:2,phases:2,trap:[0.3,0.85] },
 { w:9,h:12,minLen:2,maxLen:9,depth:13,twins:3,compass:3,sleepers:2,mirrors:3,patient:2,ghosts:2,phases:2,reds:2,trap:[0.3,0.9] },
].map(s=>({...s,lives:2,hints:0}));
const timed = [
 { w:4,h:5,minLen:2,maxLen:3,depth:3 },
 { w:5,h:6,minLen:2,maxLen:4,depth:4 },
 { w:6,h:7,minLen:2,maxLen:5,depth:5 },
 { w:6,h:7,minLen:2,maxLen:5,depth:5,twins:1 },
 { w:6,h:8,minLen:2,maxLen:6,depth:6 },
 { w:6,h:8,minLen:2,maxLen:5,depth:5,mirrors:2 },
 { w:6,h:8,minLen:2,maxLen:5,depth:6,sleepers:2 },
 { w:7,h:9,minLen:2,maxLen:6,depth:7,twins:2 },
 { w:7,h:9,minLen:2,maxLen:6,depth:7,patient:2,maxWait:4,phases:2 },
 { w:7,h:9,minLen:2,maxLen:6,depth:7,compass:2,ghosts:2,trap:[0.05,0.4] },
 { w:8,h:10,minLen:2,maxLen:7,depth:8,twins:1,mirrors:2,sleepers:2,reds:2,phases:1 },
 { w:8,h:10,minLen:2,maxLen:7,depth:8,twins:1,compass:2,patient:1,ghosts:2,phases:1,reds:1,trap:[0.05,0.5] },
].map(s=>({...s,timed:true}));

// Early season levels focus on the new effect. The last ones bring every arrow type back.
const seasonSet=(season,extra)=>[
 {w:5,h:6,maxLen:4,depth:4},{w:5,h:7,maxLen:4,depth:4},{w:6,h:7,maxLen:5,depth:5},{w:6,h:8,maxLen:5,depth:5},
 {w:7,h:8,maxLen:6,depth:6,twins:1,mirrors:1},{w:7,h:9,maxLen:6,depth:7,twins:1,compass:1,sleepers:1,patient:1,ghosts:1,phases:1,trap:[0.02,0.5]},
 {w:8,h:10,maxLen:7,depth:8,twins:2,compass:1,sleepers:2,mirrors:2,patient:2,ghosts:1,phases:1,reds:season==='spring'||season==='autumn'?1:0,trap:[0.02,0.5]},
].map(s=>({minLen:2,season,...extra,...s}));
const winter=seasonSet('winter',{}), spring=seasonSet('spring',{flowers:0.3}), summer=seasonSet('summer',{gaps:0.16}), autumn=seasonSet('autumn',{gaps:0.26,maxLen:4});
winter[0].caption='Ice can trap arrows. Hit a frozen arrow with another arrow to free it.';
spring[0].caption='Flowers block arrows. Each launch, a bee carries one away.';
summer[0].caption='Burning tiles stop arrows for a few launches. Wait, or find another way.';
autumn[0].caption='Wind can spin arrows around their tails when there is room.';
// The four newer arrows (ghost, phase, red card, reverse) spread through every set after they are taught.
// Each list is [ghosts, phases, reds, reverse] per level. Calm 1 to 33 teach one idea at a time, so they stay as they are.
const mix=(set,list)=>list.forEach((m,i)=>{if(!m)return;const[g,p,r,u]=m;Object.assign(set[set.length-list.length+i],{ghosts:g,phases:p,reds:r,unos:u})});
mix(calm,[[1,1,1,1],[1,1,1,2],[2,2,1,2]]);
// Trigger-happy arrows (the newest) join the mixed sets too: the last three Calm levels, Hard, Timed and the seasons.
const trig=(set,list)=>list.forEach((t,i)=>{if(t)set[set.length-list.length+i].triggers=t});
trig(calm,[1,1,2]);
trig(hard,[0,1,0,1,1,0,1,1,1,2,1,2]);
trig(timed,[0,0,0,0,1,0,1,0,1,1,1,1]);
mix(hard,[[1,0,0,0],[0,0,0,1],[0,1,0,0],[0,0,1,0],[1,0,0,1],[0,2,0,1],[1,0,2,0],[2,0,1,1],[2,2,1,1],[1,2,2,2],[2,2,1,2],[2,2,2,2]]);
// Every Hard board has arrows that carry several effects at once.
hard.forEach((x,i)=>{x.combos=1+Math.floor(i/4)});
mix(timed,[0,0,[1,0,0,0],[0,0,0,1],[0,1,0,0],[0,0,1,0],[1,0,0,1],[0,1,1,0],[1,2,0,1],[2,1,0,1],[1,1,2,1],[2,1,1,2]]);
// Season levels open on the effect alone, then bring the arrows back one at a time.
const seasonMix=[[1,0,0,0],[0,0,0,1],[0,1,0,0],[0,0,1,0]];
[winter,spring,summer,autumn].forEach((set)=>trig(set,[0,0,0,1,1,1,2]));
[winter,spring,summer,autumn].forEach((set,k)=>mix(set,[0,0,seasonMix[k],seasonMix[(k+1)%4],[1,0,0,1].map((v,i)=>k%2?[0,1,1,0][i]:v),[1,1,1,1],[1,1,1,2]]));

// Every set has six levels per idea (Nov 2026). Levels that already exist are kept exactly as they are (each spec
// remembers its old place in levels.json as .old); only the new ones are generated.
calm.forEach((x,i)=>{x.old=i});
const more={
 6:[{w:8,h:10,maxLen:7,depth:8,twins:3},{w:8,h:11,maxLen:7,depth:9,twins:4},{w:9,h:11,maxLen:8,depth:9,twins:5}],
 9:[{w:7,h:9,maxLen:6,depth:7,compass:3,trap:[0.1,0.6]},{w:8,h:10,maxLen:7,depth:8,compass:4,trap:[0.1,0.6]},{w:8,h:11,maxLen:7,depth:9,compass:4,trap:[0.1,0.7]}],
 12:[{w:8,h:10,maxLen:7,depth:8,sleepers:4},{w:8,h:11,maxLen:7,depth:9,sleepers:4},{w:9,h:11,maxLen:8,depth:9,sleepers:5}],
 15:[{w:8,h:10,maxLen:7,depth:8,mirrors:4},{w:8,h:11,maxLen:7,depth:9,mirrors:5},{w:9,h:11,maxLen:8,depth:9,mirrors:6}],
 18:[{w:8,h:10,maxLen:7,depth:8,patient:3,maxWait:5},{w:8,h:11,maxLen:7,depth:9,patient:4,maxWait:6},{w:9,h:11,maxLen:8,depth:9,patient:4,maxWait:6}],
 21:[{w:8,h:10,maxLen:7,depth:8,ghosts:3},{w:8,h:11,maxLen:7,depth:9,ghosts:4},{w:9,h:11,maxLen:8,depth:9,ghosts:5}],
 24:[{w:8,h:10,maxLen:7,depth:8,phases:3,phaseStrict:true},{w:8,h:11,maxLen:7,depth:9,phases:4,phaseStrict:true},{w:9,h:11,maxLen:8,depth:9,phases:4,phaseStrict:true}],
 27:[{w:8,h:10,maxLen:7,depth:8,reds:3},{w:8,h:11,maxLen:7,depth:9,reds:4},{w:9,h:11,maxLen:8,depth:9,reds:4}],
 30:[{w:8,h:10,maxLen:7,depth:8,unos:3,reverseStrict:true},{w:8,h:11,maxLen:7,depth:9,unos:4,reverseStrict:true},{w:9,h:11,maxLen:8,depth:9,unos:4,reverseStrict:true}],
 33:[{w:8,h:10,maxLen:7,depth:8,triggers:3},{w:8,h:11,maxLen:7,depth:9,triggers:4},{w:9,h:11,maxLen:8,depth:9,triggers:4}],
 36:[{w:9,h:11,maxLen:8,depth:9,twins:2,compass:2,sleepers:2,mirrors:2,patient:2,ghosts:2,phases:2,reds:2,unos:2,triggers:2,trap:[0.05,0.6]},
     {w:10,h:12,maxLen:8,depth:10,twins:2,compass:2,sleepers:2,mirrors:3,patient:2,ghosts:2,phases:2,reds:2,unos:2,triggers:2,trap:[0.05,0.6]},
     {w:10,h:12,maxLen:9,depth:10,twins:3,compass:3,sleepers:2,mirrors:3,patient:2,ghosts:3,phases:2,reds:2,unos:3,triggers:3,trap:[0.1,0.7]}],
};
for(const at of Object.keys(more).map(Number).sort((a,b)=>b-a)) calm.splice(at+3,0,...more[at].map(x=>({minLen:2,...x})));
[hard,timed].forEach(set=>set.forEach((x,i)=>{x.old=i}));
// Seasons keep their first six levels.
[winter,spring,summer,autumn].forEach(set=>{set.forEach((x,i)=>{x.old=i}); set.length=6;});
const old = require('../src/levels.json');
const out={}, rows=[];
[['calm',calm,1000],['hard',hard,7000],['timed',timed,13000],['winter',winter,21000],['spring',spring,23000],['summer',summer,25000],['autumn',autumn,27000]].forEach(([name,specs,base])=>{
 out[name]=specs.map((s,i)=>{
  if(s.old!==undefined&&old[name]&&old[name][s.old]) return old[name][s.old];
  let l=null, geo, sol;
  if(s.triggers){
   // Trigger-happy boards: the generator's own proof, a clean clear (no life lost) found by playing it through.
   // A seed that cannot show one is skipped for the next.
   for(let t=0;t<12&&!sol;t++){
    l=E.generate(s,base+i*31+t*977,s.compass?500:300); if(!l) continue;
    geo=JSON.stringify(l.arrows);
    if(l.arrows.some(a=>a.trigger)&&(E.replays(l)||E.perfectRun(l,8))) sol={sequence:l.solution};
    else { l.arrows=JSON.parse(geo); }
   }
   if(!sol) throw new Error('no clean clear '+name+(i+1));
   if(s.season)l.season=s.season;
  } else {
   l=E.generate(s,base+i*31,s.compass?500:300);
   if(!l) throw new Error('no level '+name+' '+(i+1));
   if(s.season)l.season=s.season;
   geo=JSON.stringify(l.arrows);
   const st=E.newState(l); sol=E.solve(l,st,3000000);
   if(!sol.solved) throw new Error('unsolvable '+name+' '+(i+1));
   const p=E.newState(l); let won=false;
   sol.sequence.forEach(id=>{const r=E.tap(l,p,id); if(!r.ok) throw new Error('replay failed '+name+(i+1)); won=r.won;});
   if(!won) throw new Error('replay did not clear '+name+(i+1));
  }
  // Proofs can turn compass arrows; the level is saved as it starts.
  l.arrows=JSON.parse(geo); if(E.resetBoard) E.resetBoard(l);
  const c=k=>l.arrows.filter(k).length;
  const limit=s.timed?E.timeLimitFor(sol.sequence.length):null;
  rows.push({set:name,level:i+1,grid:s.w+'x'+s.h,arrows:l.arrows.length,twin:c(a=>a.kind==='twin')/2,compass:c(a=>a.kind==='compass'),sleep:c(a=>a.key!==undefined),mirror:l.mirrors.length,flowers:(l.flowers||[]).length,patient:c(a=>a.wait),filled:Math.round(l.density*100)+'%',freeAtStart:E.legalMoves(l,E.newState(l)).length,lives:s.lives||3,limit,stuck:Math.round(E.trapRate(l,300,7)*100)+'%'});
  return {w:l.w,h:l.h,lives:s.lives||3,hints:s.hints===undefined?1:s.hints,timeLimit:limit,seed:l.seed,caption:s.caption||null,season:s.season||null,guaranteeAt:s.season?Math.max(1,Math.floor(sol.sequence.length/3)):null,flowers:l.flowers||null,mirrors:l.mirrors,arrows:l.arrows};
 });
});
fs.writeFileSync(__dirname+'/../src/levels.json',JSON.stringify(out));
// Where each old Calm level went (old id -> new id), for moving saved progress.
const moved={}; calm.forEach((x,i)=>{if(x.old!==undefined&&x.old!==i)moved['L'+(x.old+1)]='L'+(i+1)});
fs.writeFileSync(__dirname+'/../tools/calm-moved.json',JSON.stringify(moved));
console.table(rows);
