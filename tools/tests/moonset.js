// Settings page with every Play your way option (PT), and Reduce the moon's shine switched during a Moonlight's Shine board.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:393,height:760}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>{localStorage.setItem('unwind.lang','pt');localStorage.setItem('unwind.progress2',JSON.stringify({last:{set:'calm',index:0},done:{},perfect:{},best:{},endlessBy:{},endlessOpts:{},tutorials:{},bgMoved:true}))});
await p.goto('file:///home/claude/unwind-dev/dist/index.html?nointro=1');await p.waitForTimeout(700);await p.evaluate(()=>document.getElementById('begin').click());await p.waitForTimeout(300);
const dim=()=>p.evaluate(()=>document.body.classList.contains('dimsun'));
await p.evaluate(()=>unwindTest.challenge(12));await p.waitForTimeout(2000);console.log('moon, off:',await dim());
await p.click('#bSettings, #gear, [aria-label="Settings"], [aria-label="Definições"]');await p.waitForTimeout(500);await p.click('[data-stab=play]');await p.waitForTimeout(300);await p.click('[data-follow=dimMoon]');await p.waitForTimeout(400);console.log('moon, on:',await dim(),await p.evaluate(()=>localStorage.getItem('unwind.play')));
console.log(await p.evaluate(()=>{const c=document.querySelector('#sheetHost .card');return 'scroll '+c.scrollHeight+'/'+c.clientHeight}));await p.screenshot({path:'/tmp/v/set5.png'});
await p.evaluate(()=>document.querySelector('#x').click());await p.evaluate(()=>unwindTest.open('calm',69));await p.waitForTimeout(1500);console.log('ordinary night level:',await dim());await b.close()})()
