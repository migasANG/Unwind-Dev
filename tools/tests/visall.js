// Arrows on every background, for looking at.  node visall.js <out.png> <colours 0/1> <rim 0/1> [p|d]
const {chromium}=require('playwright');(async()=>{const [o,col,rim,vv]=process.argv.slice(2);const b=await chromium.launch({args:['--allow-file-access-from-files']});const d=vv==='d';const p=await b.newPage({viewport:d?{width:1100,height:760}:{width:393,height:760}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(([c,r])=>{localStorage.setItem('unwind.play',JSON.stringify({follow:true,colours:!!c,rim:!!r}));localStorage.setItem('unwind.progress2',JSON.stringify({last:{set:'calm',index:0},done:Object.fromEntries(['L','H','T','W','S','U','A','bu-','ch-'].flatMap(p=>Array.from({length:130},(_,i)=>[p+(i+1),true]))),perfect:{},best:{},endlessBy:{},endlessOpts:{},tutorials:{},bgMoved:true}))},[+col,+rim]);
await p.goto('file:///home/claude/unwind-dev/dist/index.html?nointro=1');await p.waitForTimeout(700);await p.evaluate(()=>document.getElementById('begin').click());await p.waitForTimeout(300);
const J=[['calm',5],['calm',23],['calm',40],['calm',55],['calm',69],['winter',4],['spring',4],['summer',4],['autumn',4],['ch',2],['ch',22],['bu',8],['bu',13]];const fs=[];
for(const [s,i] of J){await p.evaluate(([s,i])=>s==='ch'?unwindTest.challenge(i):s==='bu'?unwindTest.boarding(i):unwindTest.open(s,i),[s,i]);await p.waitForTimeout(2600);await p.evaluate(()=>{try{document.querySelectorAll('#sheetHost .card #x').forEach(x=>x.click())}catch(e){}});const f='/tmp/v/va-'+fs.length+'.png';await p.screenshot({path:f});fs.push(f)}
await b.close();require('fs').writeFileSync('/tmp/v/va.json',JSON.stringify([fs,o]));require('child_process').execSync(`python3 -c "
import json
from PIL import Image
fs,o=json.load(open('/tmp/v/va.json'));a=[Image.open(f).convert('RGB') for f in fs];c=7 if a[0].width<500 else 4;W=280 if c==7 else 480;H=int(W*a[0].height/a[0].width);w=Image.new('RGB',(W*c,H*((len(a)+c-1)//c)))
for i,x in enumerate(a): w.paste(x.resize((W,H),1),(i%c*W,i//c*H))
w.save(o)"`)})()
