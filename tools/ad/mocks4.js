const {chromium}=require('playwright');const fs=require('fs');(async()=>{
const css=fs.readFileSync('/home/claude/unwind-dev/src/index.template.html','utf8').match(/@font-face\{[^}]*\}/g).join('');
// an arrow through the points, tip at the last one; corners softly rounded
const A=(p,c,w,k=1)=>{const n=p.length,t=p[n-1],b=p[n-2],L=Math.hypot(t[0]-b[0],t[1]-b[1]),u=[(t[0]-b[0])/L,(t[1]-b[1])/L],v=[-u[1],u[0]],H=w*1.55*k,W=w*1.12*k,e=[t[0]-u[0]*H*.8,t[1]-u[1]*H*.8],q=[...p.slice(0,-1),e],R=w*.55;let d='M'+q[0];for(let i=1;i<q.length;i++){if(i<q.length-1){const a=q[i-1],m=q[i],z=q[i+1],f=(x,y)=>{const l=Math.hypot(y[0]-x[0],y[1]-x[1]);return[x[0]+(y[0]-x[0])/l*R,x[1]+(y[1]-x[1])/l*R]};d+='L'+f(m,a)+'Q'+m+' '+f(m,z)}else d+='L'+q[i]}
const h=[t,[t[0]-u[0]*H+v[0]*W,t[1]-u[1]*H+v[1]*W],[t[0]-u[0]*H-v[0]*W,t[1]-u[1]*H-v[1]*W]];return`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/><path d="M${h.join('L')}Z" fill="${c}" stroke="${c}" stroke-width="${w*.5}" stroke-linejoin="round"/>`};
const T=(x,y,s,c,t,a='start',o='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${c}" text-anchor="${a}" letter-spacing="${s>100?-2:0}" ${o}>${t}</text>`;
const page=(a,b,body)=>`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" font-family="Fredoka" font-weight="700"><defs><linearGradient id="g" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="1280" height="720" fill="url(#g)"/>${body}</svg>`;
const ink='#3a2d5f',pink='#e5476a';
const sun=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r+46}" fill="${c}" opacity=".35"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const M={
// a: the same idea, bolder: a bigger name, thicker arrows, a clear way out for one of them
a:page('#f9d8c9','#cdc4e8',sun(945,390,280,'#fbe8c3')+A([[790,200],[790,560]],ink,50)+A([[905,590],[905,330],[1040,330]],ink,50)+A([[1130,585],[1020,585],[1020,445]],ink,50)+A([[905,205],[1252,205]],pink,56)+T(50,376,168,ink,'Unwind')+T(58,452,56,'#6d5a9c','a cozy arrow puzzle')),
// b: one long arrow that wanders round the name
b:page('#bfe7f7','#eef7ea',sun(640,366,300,'#fff3c9')+A([[352,508],[930,508],[930,226],[250,226],[250,606],[1032,606],[1032,122],[1244,122]],'#17456f',46)+T(592,428,164,'#17456f','Unwind','middle')),
// c: dusk: the name rests in the sun and everything else drifts away from it
c:page('#46397a','#b9627f',sun(640,360,300,'#d98d78')+[[[300,200],[300,120],[120,120]],[[640,150],[640,-6+44]],[[980,200],[1100,200],[1100,60]],[[1010,360],[1236,360]],[[980,520],[980,610],[1160,610]],[[640,570],[640,690]],[[300,520],[180,520],[180,662]],[[270,360],[44,360]]].map((p,i)=>A(p,i===3?'#ffd76a':'#fff1dc',38)).join('')+T(640,416,164,'#fff','Unwind','middle')),
// d: night: the moon, pale arrows, a gold one leaving
d:page('#0d1336','#2c3a78',[[90,80,3],[240,150,2],[420,60,3],[560,170,2],[700,70,2],[1190,120,3],[1230,420,2],[60,560,2],[340,620,3],[560,560,2],[640,640,2]].map(s=>`<circle cx="${s[0]}" cy="${s[1]}" r="${s[2]*1.3}" fill="#fff" opacity=".8"/>`).join('')+sun(945,390,280,'#f7efd6')+A([[800,215],[800,540]],'#26336c',50)+A([[915,585],[915,335],[1045,335]],'#26336c',50)+A([[1135,585],[1030,585],[1030,450]],'#26336c',50)+A([[915,205],[1252,205]],'#ffb82e',56)+T(50,376,168,'#fff','Unwind')+T(58,452,56,'#ffd98a','take a deep breath')),
// e: very large and very simple
e:page('#fbdccb','#d5c9ec',sun(1010,300,330,'#fbe8c3')+A([[640,800],[640,350],[900,350]],ink,96)+A([[930,590],[1112,590],[1112,70]],pink,96)+T(48,220,190,ink,'Unwind')),
// f: a whole board, quiet, and the one arrow that is free
f:page('#f9d8c9','#cdc4e8',sun(930,360,320,'#fbe8c3')+[[[690,190],[690,90],[800,90]],[[900,90],[900,200],[800,200]],[[1010,300],[1010,90]],[[1120,200],[1120,90],[1210,90]],[[690,290],[690,420]],[[800,300],[900,300],[900,420]],[[800,630],[800,410]],[[1010,455],[1010,390],[1110,390],[1110,280]],[[690,520],[690,640]],[[900,630],[1010,630]],[[1210,400],[1210,200]],[[1210,640],[1110,640]]].map(p=>A(p,'#8f82b8',27)).join('')+A([[900,520],[1262,520]].map((p,i)=>p),pink,34)+T(48,370,162,ink,'Unwind')+T(56,444,54,'#6d5a9c','a cozy arrow puzzle'))};
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});for(const k in M){await p.setContent(`<style>${css}*{margin:0}svg{display:block}</style>${M[k]}`);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);await p.screenshot({path:`/mnt/user-data/outputs/youtube/thumbnails/thumbnail-4${k}.png`})}await b.close()})()
