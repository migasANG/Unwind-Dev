// The keeper's light: rocks hidden behind a tall rock must not look like open water.  node shadow.js <index.html> <out prefix>
const {chromium}=require('playwright'),G3=require('/home/claude/unwind-dev/src/guide3.js');(async()=>{const f=process.argv[2],o=process.argv[3];const b=await chromium.launch({args:['--allow-file-access-from-files']});
for(const [nm,vw,vh] of [['desk',1400,860],['phone',393,760]]){const p=await b.newPage({viewport:{width:vw,height:vh}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()==='error'&&console.log('CON',m.text()));
await p.addInitScript(()=>{let s=12345;Math.random=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648};localStorage.setItem('unwind.progress2',JSON.stringify({tutorials:{guide3:1}}))});
await p.goto('file://'+f+'?dev=1&nointro=1');await p.waitForTimeout(1200);await p.evaluate(()=>{const t=document.getElementById('tapBegin');if(t&&t.offsetParent)t.click();unwindTest.glSolo()});await p.waitForTimeout(1500);

for(let i=0;i<4;i++){if((await p.evaluate(()=>unwindTest.g3().phase))==='light')break;await p.evaluate(()=>{const c=document.querySelector('#guide3 .g-cover:not([hidden]) button');if(c)c.click();else unwindTest.g3Act({a:'next'})});await p.waitForTimeout(500)}
const G=await p.evaluate(()=>{const g=unwindTest.g3Raw();return {n:g.n,c:g.c,grid:[...g.grid],phase:g.phase,seed:g.seed,hard:g.hard}});let best=[0,-1];const hid=a=>{const l=new Set(G3.litCells(G,a));return G3.litCells(G,a,true).filter(k=>!l.has(k)&&(G.grid[k]===1||G.grid[k]===2))};
for(let a=0;a<6.28;a+=.05){const h=hid(a).length;if(h>best[1])best=[a,h]}
const cam=await p.evaluate(()=>unwindTest.g3Cam()),cx=cam.ox+(G.c+.5)*cam.cs,cy=cam.oy+(G.c+.5)*cam.cs,a=best[0],R=cam.cs*3;
await p.mouse.move(cx,cy-R);await p.mouse.down();await p.mouse.move(cx+Math.sin(a)*R,cy-Math.cos(a)*R,{steps:6});await p.mouse.up();await p.waitForTimeout(200);
await p.screenshot({path:o+'-'+nm+'.png'});console.log(nm,G.phase,'n',G.n,'hidden rocks in this beam:',hid(a).map(k=>G3.coord(k%G.n,Math.floor(k/G.n))).join(' '));await p.close()}
await b.close()})()
