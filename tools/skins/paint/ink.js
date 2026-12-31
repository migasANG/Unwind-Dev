// The little animals of the Coast, drawn like the boats: a dark outline, smooth two-tone shading, a rim of lamplight on the left and of moonlight
// on the right.   NODE_PATH=... node tools/skins/paint/ink.js  ->  /tmp/ink/<part>.png (four times the size it has in its own measures)
const fs=require('fs'),{chromium}=require('/home/claude/ufo/pw');const Z=4,OUT='/tmp/ink/';fs.mkdirSync(OUT,{recursive:true});let N=0;
const grad=(id,st,x1=0,y1=0,x2=0,y2=1)=>`<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${st.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
// One painted shape. in: what lies on it (inside its edge). warm/cool: crescents of light, [dx, dy, colour, strength]. ink: outline colour and width.
function shape(d,{fill,inside='',lights=[],ink='#2a1836',w=5,under=1.6}){const k='s'+(++N);return `<defs><clipPath id="${k}c"><path d="${d}"/></clipPath>${lights.map((l,i)=>`<mask id="${k}m${i}" maskUnits="userSpaceOnUse" x="-400" y="-400" width="1600" height="1600"><path d="${d}" fill="#fff"/><path d="${d}" fill="#000" transform="translate(${l[0]} ${l[1]})" filter="url(#b${l[4]||1})"/></mask>`).join('')}</defs>`+
 `<path d="${d}" fill="${ink}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" transform="translate(${under} ${under})"/><g clip-path="url(#${k}c)"><path d="${d}" fill="${fill}"/>${inside}${lights.map((l,i)=>`<path d="${d}" fill="${l[2]}" opacity="${l[3]}" mask="url(#${k}m${i})"/>`).join('')}</g><path d="${d}" fill="none" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`}
const blurs=[1,2,4,7,12].map((s,i)=>`<filter id="b${i+1}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${s}"/></filter>`).join('');
const soft=(d,c,o,b=2,x='')=>`<path d="${d}" fill="${c}" opacity="${o}" filter="url(#b${b})" ${x}/>`,ln=(d,c,w,o=1,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}" ${x}/>`;
/* ---- the fish: 412 x 214, facing right, its middle at (206,107) ---- */
const FISH={
 char:{ink:'#16204e',back:['#1f6fd0','#2f9be8','#8fd8f4'],belly:['#ffb27a','#ff8450'],fin:['#ffa75c','#f0643a'],finD:'#b8372c',shade:'#14357f',spot:'#d8f3ff',iris:'#ffd25c',warm:'#ffcf8a',cool:'#d9f6ff'},
 gold:{ink:'#3a1640',back:['#e2431f','#ff8a26','#ffc34a'],belly:['#ffe9b8','#ffd07c'],fin:['#ff9a3c','#e0452e'],finD:'#a52a3a',shade:'#8a1f3c',spot:'#fff0b8',iris:'#7fe9ff',warm:'#fff3c4',cool:'#7fe6ff'}};
const BODY='M112 107C132 62 190 34 252 38C316 42 366 72 378 104C381 114 374 124 360 132C326 160 262 178 204 168C160 160 128 140 112 107Z';
function fish(F){
 const fin=(d,rays,o={})=>shape(d,{fill:'url(#fi)',ink:F.ink,w:4.6,inside:ln(rays,F.finD,2.6,.75)+(o.in||''),lights:[[5,4,F.warm,.75,1]]});
 const defs=grad('bo',[[0,F.back[0]],[.3,F.back[1]],[.56,F.back[2]]])+grad('be',[[0,F.belly[0]],[1,F.belly[1]]])+grad('fi',[[0,F.fin[0]],[1,F.fin[1]]]);
 const tail=fin('M122 107C104 98 84 74 62 52C48 40 30 36 28 48C27 66 46 84 52 107C46 130 27 148 28 166C30 178 48 174 62 162C84 140 104 116 122 107Z','M104 104C84 90 64 70 44 56M100 107C82 104 70 102 56 106M104 110C84 124 64 144 44 158');
 const dorsal=fin('M168 52C178 22 214 2 256 10C268 13 270 22 262 28C258 34 262 40 270 44Z','M196 46C202 30 214 20 230 14M220 42C226 30 236 20 250 16M244 42C246 34 250 28 256 24');
 const low=fin('M206 164C200 184 186 198 170 202C162 203 160 196 164 190C172 178 176 168 176 158Z','M192 166C188 178 180 190 170 196')+fin('M292 158C290 176 280 190 268 196C260 199 256 192 260 186C266 174 266 166 264 160Z','M280 162C278 174 272 184 264 190');
 const scales=[[176,82],[204,74],[232,72],[190,104],[218,98],[246,94],[206,126],[234,122],[160,106]].map(([x,y])=>`M${x} ${y}q11 9 0 20`).join('');
 const body=shape(BODY,{fill:'url(#bo)',ink:F.ink,w:5,lights:[[-2,9,F.spot,.85,1],[-7,-6,F.cool,.55,1]],inside:
  soft('M100 116C160 150 210 128 262 134C310 138 350 122 384 118V200H90Z','url(#be)',1,1)+soft('M100 122C160 176 260 184 372 132V200H100Z',F.shade,.34,3)+soft('M108 104C122 70 140 58 160 46L140 170Z',F.shade,.38,4)+
  ln(scales,F.shade,3,.4)+soft('M150 92C190 78 230 78 262 88C230 92 190 98 160 108Z','#fff',.22,3)+ln('M150 74C178 54 214 48 250 50',F.spot,6,.75)+ln('M268 52L282 54',F.spot,6,.75)+
  soft('M288 56C276 84 278 122 293 152C284 152 280 150 276 148C266 122 268 86 280 56Z',F.shade,.42,2)+ln('M288 60C277 86 279 122 292 146',F.ink,3.2,.8)})+
  // Its face: a big eye with a light in it, a rosy cheek, a small smile.
  soft('M318 122a13 8 0 1 0 26 0a13 8 0 1 0-26 0Z','#ff5d6c',.5,2)+`<circle cx="326" cy="92" r="19" fill="${F.ink}"/><circle cx="326" cy="92" r="16" fill="#fff"/><circle cx="329" cy="93" r="12.500" fill="${F.iris}"/><circle cx="330" cy="93" r="9.500" fill="#120c22"/><circle cx="325.500" cy="87" r="4.600" fill="#fff"/><circle cx="334" cy="98" r="2.200" fill="#fff" opacity=".8"/>`+ln('M374 116C364 124 354 126 344 122',F.ink,4);
 const pec=fin('M256 112C240 112 216 126 206 146C203 154 210 158 220 156C240 152 258 140 266 126C268 116 264 112 256 112Z','M250 122C238 128 226 138 218 150M258 126C250 136 240 144 230 150');
 return {defs,tail,body:dorsal+low+body,fin:pec};
}
/* ---- the penguin: 400 x 500, facing us; the wings hang from (0,0) of their own ---- */
const I='#1d1838',W1='#ffb066',C1='#a9b8ff';
function penguin(){
 const defs=grad('nv',[[0,'#4a62b4'],[.5,'#33478f'],[1,'#22306b']])+grad('cr',[[0,'#fff6e6'],[.6,'#fbe3cf'],[1,'#d9b9d0']])+grad('or',[[0,'#ffc64d'],[1,'#f0822a']])+grad('sc',[[0,'#f2533f'],[1,'#b92a3c']])+grad('scd',[[0,'#d63c3a'],[1,'#8f1f3a']]);
 const bodyD='M200 170C282 170 326 250 324 338C322 430 276 474 200 474C124 474 78 430 76 338C74 250 118 170 200 170Z';
 const body=shape(bodyD,{fill:'url(#nv)',ink:I,w:5.6,lights:[[11,3,W1,.95,1],[-10,2,C1,.75,1]],inside:soft('M300 200C330 280 320 420 250 480H340V200Z','#121a44',.5,4)+
   `<path d="M200 204C256 204 288 268 286 342C284 418 250 452 200 452C150 452 116 418 114 342C112 268 144 204 200 204Z" fill="url(#cr)"/>`+soft('M262 230C300 300 288 420 214 458C268 460 300 420 300 340Z','#9a7fc4',.55,3)+ln('M170 376q8 8 16 0M206 402q8 8 16 0M172 428q8 7 15 0M204 352q8 8 16 0',"#c08fae",3.6,.6)+soft('M130 330C128 380 144 420 176 442C150 436 124 400 124 350Z','#fff',.6,3)});
 // The scarf: thick wool, ribbed, with a stripe, and an end that hangs over his chest.
 const rib=(a)=>a.map(([x,y,x2,y2])=>`M${x} ${y}L${x2} ${y2}`).join('');
 const end=shape('M232 232C250 230 266 236 270 244C274 276 276 306 272 334C262 342 244 342 232 338C234 304 232 268 226 242Z',{fill:'url(#sc)',ink:I,w:5,lights:[[6,1,'#ffa07a',.8,1]],inside:`<path d="M226 292H280V312H226Z" fill="#ffe2bd"/>`+soft('M256 230H284V346H262Z','#6e1236',.45,2)+ln(rib([[240,246,242,286],[252,244,255,286],[241,316,241,336],[252,316,252,338],[262,316,262,336]]),'#7c1734',3.4,.6)})+ln('M238 342V354M249 344V357M260 343V355',I,9)+ln('M238 342V353M249 344V356M260 343V354','#f2533f',4.4);
 const scarf=end+shape('M112 214C140 246 260 246 288 214C300 212 306 226 300 240C268 282 132 282 100 240C94 226 100 212 112 214Z',{fill:'url(#sc)',ink:I,w:5,lights:[[3,7,'#ffa07a',.85,1]],inside:soft('M96 244C140 290 260 290 306 236V300H96Z','#6e1236',.5,2)+ln(rib([[122,232,118,254],[142,240,139,264],[164,246,162,270],[186,249,185,273],[208,249,209,273],[230,247,233,270],[252,242,257,263],[273,234,280,254]]),'#7c1734',3.6,.6)});
 const headD='M200 34C276 34 316 84 316 138C316 200 268 236 200 236C132 236 84 200 84 138C84 84 124 34 200 34Z';
 const tuft=shape('M186 42C176 26 172 14 178 4C188 10 194 16 198 26C200 12 208 2 220-2C222 12 218 28 212 42Z',{fill:'url(#nv)',ink:I,w:5,lights:[[4,2,W1,.9,1]]});
 const eye=(x)=>`<ellipse cx="${x}" cy="138" rx="17" ry="21" fill="#150f28"/><ellipse cx="${x}" cy="146" rx="11" ry="10" fill="#5a3a5e" opacity=".75"/><circle cx="${x-5}" cy="129" r="7" fill="#fff"/><circle cx="${x+6}" cy="147" r="3.400" fill="#fff" opacity=".9"/>`;
 const mask='M200 96C186 74 150 70 128 92C104 116 108 168 134 194C152 212 176 218 200 218C224 218 248 212 266 194C292 168 296 116 272 92C250 70 214 74 200 96Z';
 const cheeks=[134,266].map(x=>`<ellipse cx="${x}" cy="174" rx="19" ry="12" fill="#ff7f86" opacity=".7" filter="url(#b2)"/>`).join('');
 const face0=shape(headD,{fill:'url(#nv)',ink:I,w:5.6,lights:[[11,5,W1,.95,1],[-10,3,C1,.75,1]],inside:soft('M286 60C330 110 320 200 220 240H330V60Z','#121a44',.5,4)+`<path d="${mask}" fill="url(#cr)"/>`+soft('M266 100C292 140 282 190 214 218C268 222 300 180 290 110Z','#9a7fc4',.45,2)+cheeks+ln('M146 62C162 50 182 45 204 45','#a9bcff',6,.75)+ln('M112 104C108 116 106 130 107 144M120 88L114 98M288 86L298 100M300 112C304 126 304 142 300 158','#7f95e0',4,.55)+soft('M150 104C160 92 182 92 194 108C178 104 164 106 150 120Z','#fff',.75,2)})
 const beakShut=shape('M200 150C216 150 234 162 238 172C232 184 214 192 200 192C186 192 168 184 162 172C166 162 184 150 200 150Z',{fill:'url(#or)',ink:I,w:4.6,lights:[[3,5,'#ffe9a0',.9,1]],inside:soft('M160 176C180 186 220 186 240 176V196H160Z','#b8461f',.55,1)})+ln('M166 173C184 180 216 180 234 173',I,4.4);
 const beakOpen=shape('M200 158C216 158 230 166 234 176C230 204 216 218 200 218C184 218 170 204 166 176C170 166 184 158 200 158Z',{fill:'#6d1730',ink:I,w:4.6,inside:`<ellipse cx="200" cy="208" rx="17" ry="12" fill="#ff7d86"/>`})+shape('M200 148C216 148 236 162 240 174C222 182 178 182 160 174C164 162 184 148 200 148Z',{fill:'url(#or)',ink:I,w:4.6,lights:[[3,5,'#ffe9a0',.9,1]]});
 const happy=[156,244].map(x=>ln(`M${x-17} 142Q${x} 116 ${x+17} 142`,'#150f28',7.500)).join('');
 // One wing, hanging down from its shoulder at (100,40).
 const wing=shape('M100 22C124 20 138 44 136 78C132 128 112 176 86 196C76 202 68 196 68 184C66 136 68 78 78 44C82 30 90 23 100 22Z',{fill:'url(#nv)',ink:I,w:5.6,lights:[[9,2,W1,.9,1],[-7,1,C1,.6,1]],inside:soft('M112 40C120 100 104 160 78 200H140V40Z','#121a44',.45,3)+ln('M98 62C93 98 89 128 84 154M112 66C110 100 104 130 96 156','#8ea3ea',4,.5)});
 return {defs,body,scarf,head:tuft+face0,eyes:eye(156)+eye(244),happy,shut:beakShut,open:beakOpen,wing};
}
(async()=>{const b=await chromium.launch(),p=await b.newPage();const go=async(name,defs,html,w,h,x=0,y=0)=>{await p.setViewportSize({width:w,height:h});await p.setContent(`<style>*{margin:0}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" style="display:block"><defs>${blurs}${defs}</defs>${html}</svg>`);await p.screenshot({path:OUT+name+'.png',omitBackground:true})};
const ctx=await b.newContext({deviceScaleFactor:Z});const P2=await ctx.newPage();const go2=async(name,defs,html,w,h,x=0,y=0)=>{await P2.setViewportSize({width:w,height:h});await P2.setContent(`<style>*{margin:0}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" style="display:block"><defs>${blurs}${defs}</defs>${html}</svg>`);await P2.screenshot({path:OUT+name+'.png',omitBackground:true})};
for(const k in FISH){const f=fish(FISH[k]);for(const q of['tail','body','fin'])await go2('fish-'+k+'-'+q,f.defs,f[q],412,214)}
const g=penguin();for(const q of['body','scarf','head','eyes','happy','shut','open'])await go2('peng-'+q,g.defs,g[q],400,500,0,-10);await go2('peng-wing',g.defs,g.wing,200,220);
for(const k in FISH){const f=fish(FISH[k]);await go2('all-'+k,f.defs,f.tail+f.body+f.fin,412,214)}
await go2('all-peng',g.defs,`<g transform="translate(-8 200) rotate(24 100 40)">${g.wing}</g><g transform="translate(408 200) scale(-1 1) rotate(24 100 40)">${g.wing}</g>`+g.body+g.scarf+g.head+g.eyes+g.shut,400,500,0,-10);await go2('all-peng2',g.defs,g.body+g.scarf+g.head+g.happy+g.open,400,500,0,-10);
await b.close()})();
