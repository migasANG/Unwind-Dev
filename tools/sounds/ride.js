// Listens to every song (BS.1770 loudness, bar by bar) and works out RIDE and trim in src/music.js: all songs equally loud, no bar jumping out.
// node tools/build.js first; then: PW=<playwright> node tools/sounds/ride.js [ids]    It writes src/music.js; build again afterwards.
const {chromium}=require(process.env.PW||'playwright'),fs=require('fs'),path=require('path'),TARGET=-19,ROOT=path.join(__dirname,'../..');
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']}),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+ROOT+'/dist/index.html?nointro=1');
let src=fs.readFileSync(ROOT+'/src/music.js','utf8');const only=(process.argv[2]||'').split(',').filter(Boolean),ids=await p.evaluate(()=>UnwindMusic.THEMES.map(t=>t.id));
const old=JSON.parse((src.match(/var RIDE = (\{.*?\});/s)[1].replace(/'/g,'"').replace(/(\w[\w-]*):/g,'"$1":').replace(/""/g,'"'))||'{}');
const db=x=>-0.691+10*Math.log10(x+1e-12),avg=x=>x.reduce((a,c)=>a+c,0)/Math.max(1,x.length);
for(let i=0;i<ids.length;i++){if(only.length&&!only.includes(ids[i]))continue;const id=ids[i];let ride=null,trim=1;
for(let pass=0;pass<5;pass++){const r=await p.evaluate(async([i,ride,trim])=>{const M=UnwindMusic,full=M.patternSeconds(i)+3,sr=48000,c=new OfflineAudioContext(2,Math.ceil(sr*full),sr),g=c.createGain();g.gain.value=1;g.unwindBase=1;const hold=M.RIDE[M.THEMES[i].id];delete M.RIDE[M.THEMES[i].id];await M.prepare(c,i);
const a=c.createBiquadFilter(),q=c.createBiquadFilter();a.type='highshelf';a.frequency.value=1681;a.gain.value=4;q.type='highpass';q.frequency.value=38;q.Q.value=-6;g.connect(a);a.connect(q);q.connect(c.destination);
let t=.05,bar=0;const bars=[],n=M.patternBars(i);while(bar<n){bars.push(t);const v=trim*2.4*Math.pow(10,(ride?ride[bar]:0)/20);if(bar)g.gain.setTargetAtTime(v,t,.1);else g.gain.setValueAtTime(v,t);t+=M.scheduleBar(c,g,i,bar++,t)}bars.push(t);if(hold)M.RIDE[M.THEMES[i].id]=hold;
const d=await c.startRendering(),L=d.getChannelData(0),R=d.getChannelData(1),h=4800,e=[];for(let k=0;k+h<=L.length;k+=h){let s=0;for(let j=k;j<k+h;j++)s+=L[j]*L[j]+R[j]*R[j];e.push(s/h)}return{e,bars}},[i,ride,trim]);
const end=Math.floor(r.bars[r.bars.length-1]*10),e=r.e.slice(0,end),m=[];for(let k=0;k+4<=e.length;k++)m.push(avg(e.slice(k,k+4)));const g1=m.filter(x=>db(x)>-70),g2=g1.filter(x=>db(x)>db(avg(g1))-10),I=db(avg(g2));
const L=r.bars.slice(0,-1).map((t,k)=>db(avg(e.slice(Math.round(t*10),Math.max(Math.round(t*10)+1,Math.round(r.bars[k+1]*10)))))),lo=Math.min(...L),hi=Math.max(...L);
console.log(id.padEnd(14),'pass',pass,'I',I.toFixed(1),'bars',lo.toFixed(1),'to',hi.toFixed(1));
if(pass===4)break;trim*=Math.pow(10,(TARGET-I)/20);
ride=(ride||L.map(()=>0)).map((v,k)=>{let w=v+.75*(I-L[k]);w=Math.max(-7,Math.min(9.5,w));if(k===L.length-1)w=Math.min(1.5,w);return w});}
old[id]=ride.map(v=>Math.round(v*2)/2);const o=src.indexOf("{ id: '"+id+"', trim: ");if(o<0)throw id;const e2=src.indexOf(',',o+("{ id: '"+id+"', trim: ").length);src=src.slice(0,o)+"{ id: '"+id+"', trim: "+trim.toFixed(2)+src.slice(e2);}
src=src.replace(/var RIDE = \{.*?\};/s,()=>'var RIDE = {\n'+Object.keys(old).map(k=>"    '"+k+"': ["+old[k].join(',')+']').join(',\n')+' };');fs.writeFileSync(ROOT+'/src/music.js',src);await b.close()})()
