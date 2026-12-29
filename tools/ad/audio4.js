// Renders "Meadow" (the game's own spring song) bar by bar, plus soft drums, to music4.f32 (stereo 44100).
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage();await p.goto('file:///home/claude/unwind-dev/dist/index.html?nointro=1');await p.waitForTimeout(600);
const s=await p.evaluate(async()=>{const M=UnwindMusic,ti=M.THEMES.findIndex(t=>t.id==='meadow'),B=60/104,ctx=new OfflineAudioContext(2,44100*102,44100),out=ctx.createGain();out.gain.value=1;out.connect(ctx.destination);
 const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=16000;lp.connect(out);const L=lp.frequency;
 const mel=n=>n<4||(n>=12&&n<=19);const bus=ctx.createGain();bus.connect(lp);
 for(let n=0;n<29;n++)M.scheduleBar(ctx,bus,ti,(n%8)+(mel(n)?0:8),n*4*B+.001);
 [[148.5,4],[152.5,5],[156.5,6],[160.5,7]].forEach(([b,k])=>M.scheduleBar(ctx,bus,ti,k,b*B));[43,55,59,62,67,71].forEach((m,i)=>{const o=ctx.createOscillator(),e=ctx.createGain();o.type='triangle';o.frequency.value=440*Math.pow(2,(m-69)/12);const t=(164.5+i*.14)*B;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.05,t+.02);e.gain.exponentialRampToValueAtTime(.0001,t+3.4);o.connect(e);e.connect(bus);o.start(t);o.stop(t+3.5)});
 const g=bus.gain;g.setValueAtTime(.0001,0);g.linearRampToValueAtTime(.8,4*B);g.setValueAtTime(.8,17*B);g.linearRampToValueAtTime(.72,20*B);g.setValueAtTime(.72,45*B);g.linearRampToValueAtTime(.95,48*B);g.setValueAtTime(.95,78*B);g.linearRampToValueAtTime(.82,81*B);g.setValueAtTime(.82,112.5*B);g.linearRampToValueAtTime(.0001,116*B);g.setValueAtTime(0,116.01*B);g.setValueAtTime(.0001,148*B);g.linearRampToValueAtTime(.8,152*B);
 L.setValueAtTime(1500,0);L.exponentialRampToValueAtTime(9000,10*B);
 const u=await ctx.startRendering(),a=u.getChannelData(0),c=u.getChannelData(1),o=new Float32Array(a.length*2);for(let i=0;i<a.length;i++){o[2*i]=a[i];o[2*i+1]=c[i]}const q=new Uint8Array(o.buffer);let t='';for(let i=0;i<q.length;i+=32768)t+=String.fromCharCode.apply(null,q.subarray(i,i+32768));return btoa(t)});
fs.writeFileSync('music4.f32',Buffer.from(s,'base64'));await b.close()})()
