// Opens the game on a fake clock with sound going to an offline recorder. Every CSS/WAAPI animation is stepped by hand.
const {chromium}=require('playwright');
exports.start=async(w,h,dpr,music)=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:dpr});p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.clock.install();
await p.addInitScript(m=>{localStorage.setItem('unwind.audio',JSON.stringify({music:m,sound:true,theme:'auto',musicVol:.55,soundVol:.8}));
 function Rec(){var c=new OfflineAudioContext(2,44100*120,44100),t0=performance.now();Object.defineProperty(c,'currentTime',{get:()=>(performance.now()-t0)/1000});Object.defineProperty(c,'state',{get:()=>'running'});c.resume=c.suspend=()=>Promise.resolve();window.__rec={ctx:c,t0};return c}
 AudioNode.prototype.disconnect=function(){};window.AudioContext=Rec;window.webkitAudioContext=Rec;if(window.speechSynthesis)speechSynthesis.speak=function(){};
 const M=new Map();window.__sync=()=>{const n=performance.now();document.getAnimations().forEach(a=>{let r=M.get(a);if(!r){r={n,c:+a.currentTime||0,k:a.playbackRate||1};M.set(a,r);a.pause()}const c=r.c+(n-r.n)*r.k,e=a.effect.getComputedTiming().endTime;if(c>=e){M.delete(a);try{a.finish()}catch(_){}}else a.currentTime=c});document.querySelectorAll('svg').forEach(v=>{if(v.querySelector('animate,animateTransform')){v.pauseAnimations();v.setCurrentTime(n/1000)}})};
addEventListener('DOMContentLoaded',()=>{const c=document.createElement('style');c.textContent='header.ui{height:165px!important;box-sizing:border-box!important}#sheetHost{zoom:.82}#sheetHost>*{translate:0 82px}';document.head.appendChild(c)});
},!!music);
await p.goto('file:///home/claude/unwind-dev/dist/index.html?nointro=1');await p.waitForTimeout(700);
await p.evaluate(()=>{const P=JSON.parse(localStorage.getItem('unwind.progress2')||'{}');P.done=P.done||{};for(const q of ['L','H','T','W','S','U','A','bu-','ch-'])for(let i=1;i<131;i++)P.done[q+i]=true;P.bgMoved=true;localStorage.setItem('unwind.progress2',JSON.stringify(P))});await p.reload();await p.waitForTimeout(700);return {b,p}};
exports.clear=p=>p.evaluate(()=>{document.querySelectorAll('#sheetHost .close,#sheetHost #x').forEach(x=>x.click());document.getElementById('sheetHost').innerHTML='';document.body.classList.remove('sheetopen')});
