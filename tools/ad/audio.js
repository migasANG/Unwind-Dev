// Renders "Meadow" (the game's own spring song) bar by bar, plus soft drums, to music.f32 (stereo 44100).
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage();await p.goto('file:///home/claude/unwind-dev/dist/index.html?nointro=1');await p.waitForTimeout(600);
const s=await p.evaluate(async()=>{const M=UnwindMusic,ti=M.THEMES.findIndex(t=>t.id==='meadow'),B=60/104,ctx=new OfflineAudioContext(2,44100*46,44100),out=ctx.createGain();out.gain.value=1;out.connect(ctx.destination);
 const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=16000;lp.connect(out);const L=lp.frequency;
 const mel=n=>n===2||(n>=6&&n<=12);const bus=ctx.createGain();bus.connect(lp);
 for(let n=0;n<17;n++)M.scheduleBar(ctx,bus,ti,(n%8)+(mel(n)?0:8),n*4*B+.001);
 const g=bus.gain;g.setValueAtTime(.7,0);g.setValueAtTime(1,8*B);g.setValueAtTime(.8,12*B);g.setValueAtTime(1.05,24*B);g.setValueAtTime(.7,52*B);g.setValueAtTime(.7,62.5*B);g.linearRampToValueAtTime(0.0001,66*B);g.setValueAtTime(0,66.01*B);
 L.setValueAtTime(1100,0);L.exponentialRampToValueAtTime(2600,6*B);L.setValueAtTime(16000,8*B);L.setValueAtTime(1500,52*B);L.exponentialRampToValueAtTime(9000,60*B);
 const u=await ctx.startRendering(),a=u.getChannelData(0),c=u.getChannelData(1),o=new Float32Array(a.length*2);for(let i=0;i<a.length;i++){o[2*i]=a[i];o[2*i+1]=c[i]}const q=new Uint8Array(o.buffer);let t='';for(let i=0;i<q.length;i+=32768)t+=String.fromCharCode.apply(null,q.subarray(i,i+32768));return btoa(t)});
fs.writeFileSync('music.f32',Buffer.from(s,'base64'));await b.close()})()
