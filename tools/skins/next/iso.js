const {chromium}=require('playwright');const fs=require('fs');const R='/home/claude/unwind-dev/',O='/mnt/user-data/outputs/';
const u=(f,t)=>'data:image/'+t+';base64,'+fs.readFileSync(f).toString('base64');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:1300},deviceScaleFactor:1});p.on('pageerror',e=>console.log('ERR',e.message));
const src=fs.readFileSync(R+'src/anglers.js','utf8');await p.setContent('<body style="margin:0;background:transparent"></body>');
const cap=await p.evaluate(s=>{const r=new Function('E','window',s+';return {a:ANGLERS.captain,t:anglerTackle(ANGLERS.captain)}')({},window);const a=r.a,h=a.hand||[10,-30];return `<g>${a.far}<g transform="translate(${h[0]} ${h[1]})">${r.t.charms.length<0?'':''}<g transform="translate(${-h[0]} ${-h[1]})">${a.rod}</g>${r.t.charms}</g>${a.body}${a.near}</g><path d="M${h[0]+a.tip[0]} ${h[1]+a.tip[1]}Q${h[0]+a.tip[0]+5} -40 ${h[0]+a.tip[0]+14} -8" stroke="#e6ecff" stroke-width="1.1" fill="none"/><g transform="translate(${h[0]+a.tip[0]+14} -8)">${a.float}</g>`},src);
const lamp='<radialGradient id="cLamp"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".9"/><stop offset=".35" stop-color="#ffc14a" stop-opacity=".45"/><stop offset="1" stop-color="#ff9a2a" stop-opacity="0"/></radialGradient>';
const inl=s=>s.replace(/href="bg\/([^"]+)"/g,(m,f)=>`href="${u(f==='coast-cap-far.webp'?'cap-far-full.webp':R+'src/bg/'+f,'webp')}"`);
const al=u('alien2.png','png'),pl=u('planet2.png','png'),ig=u('igloo2.png','png');
const art={captain:[1400,1200,`<svg width="1400" height="1200" viewBox="-135 -135 280 240"><defs>${lamp}</defs>${inl(cap)}</svg>`],
alien:[2300,2250,`<svg width="2300" height="2250" viewBox="0 0 2300 2250"><path d="M1727 300Q1760 1000 1790 1560" stroke="#e6ecff" stroke-width="9" fill="none"/><image href="${al}" width="1850" height="1150"/><image href="${pl}" x="1490" y="1553" width="592" height="480"/></svg>`],
igloo:[3155,1700,`<svg width="3155" height="1700" viewBox="0 0 3155 1700"><image href="${ig}" width="3155" height="1700"/></svg>`]};
for(const k in art){const[w,h,s]=art[k];await p.setViewportSize({width:w,height:h});await p.evaluate(s=>{document.body.innerHTML=s},s);await p.waitForTimeout(500);await p.screenshot({path:`iso-${k}.png`,omitBackground:true})}await b.close()})()
