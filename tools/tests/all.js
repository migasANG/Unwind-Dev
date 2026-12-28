// Opens every level of the game and looks for errors, missing words and things off screen.  node all.js <lang> <w> <h>
const {chromium}=require('playwright');(async()=>{const [lang,W,H]=[process.argv[2],+process.argv[3],+process.argv[4]];const b=await chromium.launch();const w=t=>new Promise(r=>setTimeout(r,t));const errs={};let at='start';
const p=await b.newPage({viewport:{width:W,height:H}});const bad=m=>{const k=at+': '+m.slice(0,160);errs[k]=(errs[k]||0)+1};p.on('pageerror',e=>bad(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|fonts|Failed to load/.test(m.text()))bad(m.text())});p.on('requestfailed',r=>{if(/bg\//.test(r.url()))bad('missing '+r.url().slice(-40))});
await p.addInitScript(l=>{localStorage.setItem('unwind.lang',l);localStorage.setItem('unwind.progress2',JSON.stringify({last:{set:'calm',index:0},done:Object.fromEntries(['L','H','T','W','S','U','A','bu-','ch-'].flatMap(p=>Array.from({length:130},(_,i)=>[p+(i+1),true]))),perfect:{},best:{},endlessBy:{},endlessOpts:{},tutorials:{},bgMoved:true}))},lang);
await p.goto('file:///home/claude/unwind-dev/dist/index.html?nointro=1');await w(700);await p.evaluate(()=>document.getElementById('begin').click());await w(300);
const layout=()=>p.evaluate(()=>{const o=[];document.querySelectorAll('header.ui *,nav.ui button,#sheetHost .card').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&getComputedStyle(e).visibility!=='hidden'&&(r.right>innerWidth+1||r.left<-1))o.push((e.id||e.className||e.tagName)+'')});return [...new Set(o)].slice(0,4)});
let n=0,off=0;const see=async(name,f,arg)=>{at=name;await p.evaluate(f,arg).catch(e=>bad('call '+e.message));await w(110);const l=await layout();if(l.length){off++;bad('off screen '+l)}const r=await p.evaluate(()=>{const s=unwindTest.stateNow(),l=unwindTest.levelNow();return [!!l,l&&l.arrows.length,document.getElementById('where').textContent]});if(!r[0]||!r[1])bad('no board '+r);n++};
const c=await p.evaluate(()=>unwindTest.counts());for(const s of Object.keys(c))for(let i=0;i<c[s];i++)await see(s+(i+1),([a,i])=>unwindTest.open(a,i),[s,i]);
const nb=await p.evaluate(()=>unwindTest.boardingList().length),nc=await p.evaluate(()=>window.UNWIND_CHALLENGES.length);
const g3=await p.evaluate(()=>unwindTest.boardingList().map((x,i)=>x));
for(let i=0;i<nc;i++)await see('challenge'+(i+1),i=>unwindTest.challenge(i),i);
for(let i=0;i<nb;i++){if(g3[i]==='guide')continue;await see('boarding'+(i+1)+'('+g3[i]+')',i=>unwindTest.boarding(i),i)}
await see('poem',()=>unwindTest.poem(0));
console.log(lang,W+'x'+H,'opened',n,JSON.stringify(c),nc,nb,'problems:',Object.keys(errs).length);Object.keys(errs).slice(0,25).forEach(k=>console.log('  ',k,'x'+errs[k]));await b.close()})()
