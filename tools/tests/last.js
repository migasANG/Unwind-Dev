const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const w=t=>new Promise(r=>setTimeout(r,t));const p=await b.newPage({viewport:{width:900,height:900}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>localStorage.setItem('unwind.progress2',JSON.stringify({last:{set:'calm',index:0},done:{},perfect:{},best:{},endlessBy:{},endlessOpts:{},tutorials:{},bgMoved:true})));
await p.goto('file:///home/claude/unwind-dev/dist/index.html?nointro=1');await w(600);await p.evaluate(()=>document.getElementById('begin').click());await w(300);
const C=await p.evaluate(()=>window.UNWIND_CHALLENGES.map((c,i)=>[i,c.goal,c.solution]).filter(x=>/trigger|moon/.test(x[1])));const out=[];
for(const [i,g,sol] of C){await p.evaluate(i=>unwindTest.challenge(i),i);await w(250);await p.evaluate(()=>{const s=document.querySelector('#sheetHost .close,#sheetHost .primary');s&&s.click()});await w(150);
for(const id of sol){for(let k=0;k<40;k++){const r=await p.evaluate(id=>{const s=unwindTest.stateNow();if(s.removed[id])return 1;if(document.querySelector('#sheetHost .card'))return 2;unwindTest.tap(id);return s.removed[id]?1:0},id);if(r)break;await w(120)}await w(60)}
let t='';for(let k=0;k<20&&!t;k++){await w(300);t=await p.evaluate(()=>{const h=document.querySelector('#sheetHost h2');return h?h.textContent:''})}out.push((i+1)+' '+g+': '+(t||'nothing'))}
console.log(out.join('\n'));
const n=await p.evaluate(()=>{const E=window.UnwindEngine,o=[];unwindTest.boardingList().forEach((x,i)=>{if(x)return;unwindTest.boarding(i);const c=unwindTest.coop();if(!c)return o.push((i+1)+':no room');o.push((i+1)+(E.roomClearable(c.boards.map(b=>b.level),c.room.groups||[],4)?'✓':'✗'))});return o.join(' ')});console.log('Double Trouble',n);await b.close()})()
