const {chromium}=require('playwright');const fs=require('fs');(async()=>{
const css=fs.readFileSync('/home/claude/unwind-dev/src/index.template.html','utf8').match(/@font-face\{[^}]*\}/g).join('');const bg='data:image/png;base64,'+fs.readFileSync('/tmp/vid/clean-spring.png').toString('base64');
const C=86,ox=812,oy=112;const P=(c,r)=>[ox+(c+.5)*C,oy+(r+.5)*C];
// arrows on a 4 x 5 board: cells from tail to head, colour
const A=[[[[0,0],[1,0],[1,1]],'#2f6fe4'],[[[3,1],[3,0],[2,0]],'#e5476a'],[[[0,3],[0,2],[0,1]],'#12936a'],[[[2,3],[1,3],[1,2]],'#f08a1c'],[[[0,4],[1,4],[2,4]],'#7a48d6'],[[[3,4],[3,3]],'#12936a']];
const arrow=(p,col,w)=>{const n=p.length,a=p[n-1],b=p[n-2],L=Math.hypot(a[0]-b[0],a[1]-b[1]),u=[(a[0]-b[0])/L,(a[1]-b[1])/L],v=[-u[1],u[0]],h=w*1.35,tip=[a[0]+u[0]*h*.75,a[1]+u[1]*h*.75],q=[a[0]-u[0]*h*.45+v[0]*h,a[1]-u[1]*h*.45+v[1]*h],r=[a[0]-u[0]*h*.45-v[0]*h,a[1]-u[1]*h*.45-v[1]*h];const line='M'+p.map(x=>x.join(' ')).join('L'),head='M'+[tip,q,r].map(x=>x.join(' ')).join('L')+'Z';const g=(c,e)=>`<path d="${line}" fill="none" stroke="${c}" stroke-width="${w+e}" stroke-linecap="round" stroke-linejoin="round"/><path d="${head}" fill="${c}" stroke="${c}" stroke-width="${w*.55+e}" stroke-linejoin="round"/>`;return g('#fff',13)+g(col,0)};
const board=A.map(([c,col])=>arrow(c.map(x=>P(...x)),col,25)).join('');
// the one that glides away, out of the board
const fly=arrow([P(2.05,2.1),P(4.15,2.1)].map((p,i)=>[p[0]+(i?18:20),p[1]]),'#e5476a',31);
const trail=[[-150,-22,95],[-190,8,130],[-140,34,80]].map(([x,y,l])=>`<path d="M${P(2.05,2.1)[0]+x} ${P(2.05,2.1)[1]+y}h${l}" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".9"/>`).join('');
const html=`<style>${css}*{margin:0}body{width:1280px;height:720px;overflow:hidden;font-family:Fredoka;background:url(${bg}) center/cover}
.t{position:absolute;left:44px;top:26px;font-size:216px;font-weight:700;line-height:1;letter-spacing:-3px;color:#fff;-webkit-text-stroke:30px #2c2158;paint-order:stroke fill;filter:drop-shadow(0 10px 0 rgba(30,20,70,.35))}
.s{position:absolute;left:62px;top:262px;font-size:62px;font-weight:700;color:#2c2158;background:#ffd76a;padding:8px 34px 12px;border-radius:60px;border:7px solid #2c2158}
svg{position:absolute;inset:0}</style><div class="t">Unwind</div><div class="s">a cozy arrow puzzle</div>
<svg width="1280" height="720" style="filter:drop-shadow(0 6px 5px rgba(20,30,70,.28))"><rect x="${ox-20}" y="${oy-22}" width="${C*4+40}" height="${C*5+44}" rx="44" fill="#fff" opacity=".62" stroke="#fff" stroke-width="6"/>${board}${fly}</svg>`;
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});await p.setContent(html);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);await p.screenshot({path:'/mnt/user-data/outputs/youtube/unwind-thumbnail.png'});await b.close()})()
