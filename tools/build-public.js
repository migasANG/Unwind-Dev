// Builds public/index.html: minified, without the test hook, with a rights notice. Needs: npm i terser
const fs=require('fs'),path=require('path'),{minify}=require('terser');
const p=f=>path.join(__dirname,'..',f),raw=f=>fs.readFileSync(p(f),'utf8');
// VERSION=0.9.0.36 names the version players see (Miguel chooses it for every page but the dev one).
const rd=f=>f==='src/game.js'&&process.env.VERSION?raw(f).replace(/var VERSION = '[^']*'/,"var VERSION = '"+process.env.VERSION+"'"):raw(f);
const NOTICE='© 2026 Miguel Lima. All rights reserved. No licence is granted to copy, modify, publish or use this work without written agreement.';
// CG=1 builds the CrazyGames demo: the demo plus their SDK (public-crazygames/).
// EVENT_UNTIL=<ISO time> builds the holiday event build (public-event/): the full game, which turns itself back into the demo at that moment.
const EVENT=process.env.EVENT_UNTIL?Date.parse(process.env.EVENT_UNTIL):0; if(process.env.EVENT_UNTIL&&!EVENT)throw new Error('bad EVENT_UNTIL');
const CG=process.env.CG==='1', DEMO=CG||process.env.DEMO==='1', OUT=CG?'public-crazygames':DEMO?'public-demo':EVENT?'public-event':'public';
(async()=>{
 const strip=s=>s.replace(/\/\*TEST-HOOK-START\*\/[\s\S]*?\/\*TEST-HOOK-END\*\//,'');
 const opts={compress:{passes:2},mangle:{toplevel:true},format:{comments:false}};
 const js=(await minify((DEMO?'window.UNWIND_DEMO=true;\n':'')+(CG?'window.UNWIND_CG=true;\n':'')+(EVENT?'window.UNWIND_DEMO_AFTER='+EVENT+';\n':'')+rd('src/engine.js')+'\n'+rd('src/music.js')+'\n'+'window.UNWIND_LEVELS='+rd('src/levels.json')+';\n'+'window.UNWIND_CHALLENGES='+rd('src/challenges.json')+';\n'+rd('src/guide.js')+'\n'+rd('src/guide2.js')+'\n'+rd('src/guide3.js')+'\n'+rd('src/i18n.js')+'\n'+strip(rd('src/game.js')).replace('/*__GUIDE_UI__*/',()=>rd('src/guide-ui.js')).replace('/*__GUIDE2_UI__*/',()=>rd('src/guide2-ui.js')).replace('/*__GUIDE3_UI__*/',()=>rd('src/guide3-art.js')+rd('src/guide3-ui.js')+'\n'+rd('src/guide3-story.js')).replace('/*__PHOTO_SCENES__*/',()=>rd('src/photo-scenes.js')+rd('src/weather.js')+rd('src/farm-yard.js')+rd('src/toon.js')+rd('src/ducks.js')+rd('src/carousel.js')+rd('src/snipers.js')+rd('src/event-scenes.js')+rd('src/anglers.js')+rd('src/light-acts.js')),opts)).code;
 if(/unwindTest|\.solve\(\)\.sequence/.test(js)&&js.includes('unwindTest'))throw new Error('test hook still present');
 let t=rd('src/index.template.html');
 t=t.replace(/<script>\/\*__ENGINE__\*\/<\/script>\s*<script>window\.UNWIND_LEVELS=\/\*__LEVELS__\*\/;(?:window\.UNWIND_CHALLENGES=\/\*__CHALLENGES__\*\/;)?<\/script>\s*<script>\/\*__MUSIC__\*\/<\/script>\s*<script>\/\*__GAME__\*\/<\/script>/,'<script>__JS__</script>');
 if(!t.includes('__JS__'))throw new Error('template');
 t=t.replace(/\/\*[\s\S]*?\*\//g,'').replace(/>\s+</g,'><').replace(/\n\s*/g,'\n').replace('__JS__',()=>js.replace(/<\/script/g,'<\\/script'));
 fs.mkdirSync(p(OUT),{recursive:true});
 fs.writeFileSync(p(OUT+'/index.html'),`<!doctype html>\n<!-- ${NOTICE} -->\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="copyright" content="${NOTICE}"><style>*{box-sizing:border-box}body{margin:0}[hidden]{display:none!important}</style>\n${CG?'<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>\n':''}${t}\n</html>\n`);
 fs.mkdirSync(p(OUT+'/bg'),{recursive:true});fs.readdirSync(p('src/bg')).filter(f=>!(DEMO&&/^keeper-/.test(f))).forEach(f=>fs.copyFileSync(p('src/bg/'+f),p(OUT+'/bg/'+f)));
 fs.mkdirSync(p(OUT+'/snd'),{recursive:true});fs.readdirSync(p('src/snd')).filter(f=>f!=='index.json').forEach(f=>fs.copyFileSync(p('src/snd/'+f),p(OUT+'/snd/'+f)));
 console.log(OUT+' bytes',fs.statSync(p(OUT+'/index.html')).size);
})().catch(e=>{console.error(e);process.exit(1)});
