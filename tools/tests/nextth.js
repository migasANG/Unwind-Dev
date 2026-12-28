// Next Theme with every secret background open: after each press the list, the picture, the colours and the song must agree.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:393,height:760}});p.on('pageerror',e=>console.log('ERR',e.message));const slow=+process.argv[2]||0,gap=+process.argv[3]||2500;
if(slow)await p.route('**/bg/**',async r=>{await new Promise(x=>setTimeout(x,slow));r.continue()});
await p.goto('file:///home/claude/unwind-dev/dist/index.html?nointro=1');await p.waitForTimeout(700);
await p.evaluate(()=>{const P=JSON.parse(localStorage.getItem('unwind.progress2')||'{}');P.done=P.done||{};for(const q of ['L','H','T','W','S','U','A','bu-','ch-'])for(let i=1;i<131;i++)P.done[q+i]=true;P.tutorials={};P.bgMoved=true;localStorage.setItem('unwind.progress2',JSON.stringify(P))});await p.reload();await p.waitForTimeout(700);
await p.evaluate(()=>unwindTest.openEndless());await p.waitForTimeout(1500);await p.evaluate(()=>{document.getElementById('sheetHost').innerHTML='';document.body.classList.remove('sheetopen')});await p.mouse.click(5,300);await p.waitForTimeout(1500);
const s=()=>p.evaluate(()=>{const c=unwindTest.cycle(),t=unwindTest.music.THEMES;return `list ${c.bg} | picture ${c.season} | colours ${c.color} | playing ${t[c.playing]&&t[c.playing].id} want ${t[c.want].id} bar ${c.bar}`});
console.log('start',await s());for(let i=0;i<20;i++){await p.click('#bNextTheme');await p.waitForTimeout(gap);console.log(i+1,await s())}
await p.waitForTimeout(6000);console.log('6 s later',await s());await b.close()})()
