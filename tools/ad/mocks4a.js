const {chromium}=require('playwright');const fs=require('fs');(async()=>{
const css=fs.readFileSync('/home/claude/unwind-dev/src/index.template.html','utf8').match(/@font-face\{[^}]*\}/g).join('');
// an arrow through the points, tip at the last one; corners softly rounded
const A=(p,c,w,k=1)=>{const n=p.length,t=p[n-1],b=p[n-2],L=Math.hypot(t[0]-b[0],t[1]-b[1]),u=[(t[0]-b[0])/L,(t[1]-b[1])/L],v=[-u[1],u[0]],H=w*1.55*k,W=w*1.12*k,e=[t[0]-u[0]*H*.8,t[1]-u[1]*H*.8],q=[...p.slice(0,-1),e],R=w*.55;let d='M'+q[0];for(let i=1;i<q.length;i++){if(i<q.length-1){const a=q[i-1],m=q[i],z=q[i+1],f=(x,y)=>{const l=Math.hypot(y[0]-x[0],y[1]-x[1]);return[x[0]+(y[0]-x[0])/l*R,x[1]+(y[1]-x[1])/l*R]};d+='L'+f(m,a)+'Q'+m+' '+f(m,z)}else d+='L'+q[i]}
const h=[t,[t[0]-u[0]*H+v[0]*W,t[1]-u[1]*H+v[1]*W],[t[0]-u[0]*H-v[0]*W,t[1]-u[1]*H-v[1]*W]];return`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/><path d="M${h.join('L')}Z" fill="${c}" stroke="${c}" stroke-width="${w*.5}" stroke-linejoin="round"/>`};
const T=(x,y,s,c,t,a='start',o='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${c}" text-anchor="${a}" letter-spacing="${s>100?-2:0}" ${o}>${t}</text>`;
const page=(a,b,body)=>`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" font-family="Fredoka" font-weight="700"><defs><linearGradient id="g" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="1280" height="720" fill="url(#g)"/>${body}</svg>`;
const ink='#3a2d5f',pink='#e5476a';
const sun=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r+46}" fill="${c}" opacity=".35"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const S=82,X=c=>938+(c-2)*S,Y=r=>360+(r-2)*S,G=(...c)=>c.map(p=>[X(p[0]),Y(p[1])]);
// a full 5 x 5 board that can really be cleared; the third row's arrow is the one on its way out
const B=[G([0,1],[0,0],[1,0]),G([3,1],[2,1],[2,0]),G([3,0],[4,0],[4,1]),G([1,1],[1,2],[0,2]),G([0,3],[0,4],[1,4]),G([1,3],[2,3],[2,2]),G([3,3],[4,3]),G([2,4],[3,4],[4,4])];
const board=(P,o={})=>{const W=20;let dots='';for(let r=0;r<5;r++)for(let c=0;c<5;c++)if(!(r===2&&c>2))dots+=`<circle cx="${X(c)}" cy="${Y(r)}" r="3" fill="${P.ink}" opacity=".22"/>`;
const t=[...B.keys()].map(n=>{const q=B[n].map(p=>[...p]),z=q[q.length-1],y=q[q.length-2],L=Math.hypot(z[0]-y[0],z[1]-y[1]);z[0]+=(z[0]-y[0])/L*20;z[1]+=(z[1]-y[1])/L*20;return A(q,o.many?o.many[[0,1,2,3,4,1,3,0][n]]:P.ink,W,1.12)}).join('');
return page(P.a,P.b,`<circle cx="938" cy="360" r="292" fill="${P.sun}"/>`+dots+t+A([[X(3)+14,Y(2)],[1246,Y(2)]],P.twin,W+2,1.12)+T(66,378,164,P.ink,'Unwind')+T(74,452,54,P.twin,'a cozy arrow puzzle'))};
const dawn={a:'#f6d9cf',b:'#c9c6e6',ink:'#3d2f5b',twin:'#b83563',sun:'#ffeccf'},dusk={a:'#4f4580',b:'#b4688a',ink:'#fff1e0',twin:'#ffcb77',sun:'#ffab7655'};
const M={'a-1':board(dawn),'a-2':board(dawn,{many:['#046756','#3616f2','#9e3809','#043308','#910aa9']}),'a-3':board(dusk)};
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});for(const k in M){await p.setContent(`<style>${css}*{margin:0}svg{display:block}</style>${M[k]}`);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);await p.screenshot({path:`/mnt/user-data/outputs/youtube/thumbnails/thumbnail-4${k}.png`})}await b.close()})()
