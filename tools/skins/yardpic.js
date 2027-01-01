// The still picture of the farm's hens and chicks (src/bg/farm-yard.webp), drawn by the game's own 3D yard.   PW=<playwright> node tools/skins/yardpic.js
const {chromium}=require(process.env.PW||'playwright'),fs=require('fs'),path=require('path'),R=path.join(__dirname,'../..');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.setContent('<body></body>');await p.addScriptTag({content:fs.readFileSync(R+'/src/farm-yard.js','utf8')+';window.FarmYard=FarmYard'});
const r=await p.evaluate(T=>{const B=FarmYard.box,c=document.createElement('canvas'),S=8;c.width=B[2]*S;c.height=B[3]*S;const y=FarmYard.start(c,{alive:()=>true,still:()=>false,hand:true,keep:true}),D=Math.PI/180;
for(let i=0;i<60*T;i++)y.live(1/60);y.draw();   // the very start of their day, so that they are where the live yard begins

const o=document.createElement('canvas');o.width=B[2]*4;o.height=B[3]*4;const g=o.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,0,0,o.width,o.height);return o.toDataURL('image/webp',.9)},+(process.argv[2]||.1));
fs.writeFileSync(R+'/src/bg/farm-yard.webp',Buffer.from(r.split(',')[1],'base64'));console.log('farm-yard.webp',fs.statSync(R+'/src/bg/farm-yard.webp').size);await b.close()})()
