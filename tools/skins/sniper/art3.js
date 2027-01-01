const fs=require('fs');const src=fs.readFileSync(__dirname+'/art2.js','utf8').replace('module.exports=A;','module.exports={A,bush,fl};');const m={exports:{}};new Function('require','__dirname','module',src)(require,__dirname,m);
const M1=fs.readFileSync(__dirname+'/art.js','utf8').replace('module.exports={','const OLD={');const Q=new Function('require',M1+';return{R,f,P,E,L,pick,tuft,rifle,aim}')(require);const{R,f,P,E,L,pick,tuft,rifle,aim}=Q;
const ORIG=fs.readFileSync(__dirname+'/orig.html','utf8');
const box=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`,leaf=(x,y,a,s,c='#6d9150',d='#48683d')=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${P('M0 0C5-7 15-8 24 0C15 8 5 7 0 0Z',c)}${P('M0 0C8-1 16-1 24 0C15 8 5 7 0 0Z',d)}</g>`;
// one soft patch of camouflage
const patch=(x,y,w,h,c,a=0)=>`<path transform="translate(${x} ${y}) rotate(${a}) scale(${w} ${h})" d="M-1 .1C-1-.5-.6-.9-.2-.7C.1-.6.2-1 .6-.9C1-.7 1.1-.2.9.1C.8.4 1 .8.5.9C.2 1 0 .6-.3.8C-.7 1-1 .7-1 .1Z" fill="${c}"/>`;
const C1={a:'#5f8248',b:'#34502f',c:'#8a7a4a',hi:'#a9c27e',metal:'#222a38',lit:'#5b6880',pad:'#1c2330'};
const clip=(id,d,base,inner)=>`<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${base}"/><g clip-path="url(#${id})">${inner}</g>`;
// the gun, along its own axis, as in the game: butt to the right
function gun(id){const S='M10-5L45-3.500Q53 3 50 16L37 15.500L29 6.500L10 6.500Z';
 return box(-97,-2.600,40,4.600,C1.metal,1.5)+box(-97,-2.600,40,1.400,C1.lit,.7)+box(-108,-4.600,13,8.600,C1.metal,2)+box(-108,-4.600,13,2.200,C1.lit,1)+L('M-104.500-1V2M-101-1V2','#0d1220',1.200)+
 clip(id+'h','M-64-4.500L-28-5.500V5.500L-62 5Q-66 0-64-4.500Z',C1.a,patch(-57,1,6,4,C1.b)+patch(-44,-3.500,6,3,C1.c,10)+patch(-35,3,7,4,C1.b,-12))+
 clip(id+'r','M-29-5.500H13V6H-29Z',C1.a,patch(-20,-3,7,3.400,C1.c)+patch(-6,3.500,8,4,C1.b,8)+patch(7,-3.500,6,3.400,C1.b))+
 clip(id+'s',S,C1.a,patch(20,3,8,5,C1.b,12)+patch(33,-2,8,3.600,C1.c,8)+patch(42,10,8,5.500,C1.b,30))+P('M45-3.500Q53 3 50 16L45.500 15.800Q48.500 5 41-3.800Z',C1.pad)+
 L('M-63-4.300L-28-5.200H10L40-3.600',C1.hi,1,'opacity=".75"')+L('M-61 5.200L10 6.300H29L37 15.300','#1c3020',1.100,'opacity=".8"')+
 P('M-24 5.500H-13.500L-15 15.500H-25.500Z',C1.pad)+P('M-24 5.500H-13.500L-13.900 8H-24.400Z','#0d1220')+L('M-9 6.200Q-8.500 12.300-2.500 12.300T4 7',C1.metal,1.700)+L('M-1.500 6.500Q-3.200 8.600-2 10.600',C1.metal,1.500)+P('M3.500 5.500H11.500L15.500 17.500Q11.500 20 7.800 18Z',C1.pad)+
 // the sight, dark and clean, with one band of cloth
 P('M-15-10H-10V-5H-15ZM1-10H6V-5H1Z',C1.metal)+box(-22,-17,34,7.500,C1.metal,2)+box(-22,-17,34,2.200,C1.lit,1)+P('M-22-17.500L-31-19.500V-7.500L-22-9Z',C1.metal)+P('M-22-17.500L-31-19.500V-17L-22-15.500Z',C1.lit)+P('M11-18.500L18-19V-8L11-8.500Z',C1.metal)+P('M11-18.500L18-19V-16.600L11-16.200Z',C1.lit)+box(-7,-20,5,4,C1.metal,1)+P('M-17-17.300H-10L-11-9.300H-18Z',C1.a)+L('M-15-17L-16-9.500',C1.b,1)+
 // three strips of cloth round the barrel, each with a knot, and a few leaves
 [[-90,C1.a,C1.b],[-78,C1.c,'#5d5334'],[-68,C1.b,'#22381f']].map(([x,c,d])=>P(`M${x}-4.200h7.500l-1.500 8h-7.500Z`,c)+L(`M${x+3.600}-4l-1.500 7.600`,d,1)+P(`M${x+1} 3.600l-3 7l3.400-1.600l1.200 3.600l2-8.800Z`,c)+P(`M${x+1} 3.600l-1 4.600l3.600-4Z`,d)).join('')+leaf(-74,-3,-150,.42)+leaf(-72,-3,-100,.38,'#88a85a','#5b7d45')+leaf(-50,-5,-140,.36,'#88a85a','#5b7d45')}
const calm={'#46402c':'#34502f','#54633a':'#3f5f38','#7c7044':'#567843','#75803f':'#6d9150','#a0a052':'#88a85a','#4f7f3f':'#dcab80','#2f5a33':'#dcab80'};
// one strip of the suit, hanging from (x, y); a: how far it swings out, l: its length
const INK=['#2a4229','#34502f','#3f5f38','#48683d','#567843','#5f8248','#6d9150','#88a85a'];
const strip=(x,y,a,l,w,k)=>{const c=INK[Math.max(0,Math.min(7,Math.round(k)))],d=INK[Math.max(0,Math.min(7,Math.round(k)-2))];return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})">${P(`M${-w*.7} 0Q${-w*1.25} ${f(l*.5)} ${f(w*.1)} ${f(l)}Q${w*1.25} ${f(l*.5)} ${w*.7} 0Z`,c)}${P(`M0 0Q${f(w*.2)} ${f(l*.5)} ${f(w*.1)} ${f(l)}Q${w*1.25} ${f(l*.5)} ${w*.7} 0Z`,d)}</g>`};
const lerp=(T,y)=>{for(let i=0;i<T.length-1;i++)if(y<=T[i+1][0]){const u=Math.max(0,(y-T[i][0])/(T[i+1][0]-T[i][0]));return T[i].slice(1).map((v,k)=>v+(T[i+1][k+1]-v)*u)}return T[T.length-1].slice(1)};
// His head: a hood that goes all the way round, the face deep inside it, and a scarf under the chin.
function head(up){const r=R(5);let s='';const EDGE=[[57,1330,1341],[62,1321,1350],[70,1313.500,1358],[80,1308.500,1364],[90,1306,1368],[100,1305,1371],[110,1303,1376],[122,1298,1384]],ox=1331,oy=91,orx=16.500,ory=20;
 const sprig=(x,y,a,k)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${L('M0 4Q-1-9 1-19','#5d5334',1.800)}${P('M1-19Q-4-24 0-30Q6-25 1-19ZM0-12Q-8-13-10-20Q-1-20 0-12ZM0-8Q7-10 10-17Q1-17 0-8Z','#88a85a')}${P('M1-19Q-1-24 0-30Q6-25 1-19ZM0-12Q-6-16-10-20Q-1-20 0-12Z','#6d9150')}</g>`;
 s+=sprig(1349,61,16,.85)+sprig(1358,69,46,.7)+sprig(1336,58,-10,.66);
 s+=P('M1298 124Q1302 98 1306 88Q1309 64 1330 58Q1352 56 1362 76Q1368 92 1384 124Z','#2a4229');
 // along the outline of the hood, from its sides up to the crown, three deep
 for(let ring=2;ring>=0;ring--)for(let i=0;i<=15;i++)for(const sd of[-1,1]){const t=1-i/15,an=(-90+sd*(t*88+ring*2))/57.3,x=1335+Math.cos(an)*(28-ring*5.500),y=87+Math.sin(an)*(29-ring*5),lit=sd<0?6-t*1.200-ring*.3:4.800-t*2.600;s+=strip(x,y-1,-sd*(8+66*(1-t))+(r()-.5)*12,10+r()*3,2.600,lit+(r()-.5)*1.600)}
 // rows of strips like tiles on a roof: the lowest first
 for(let y=up?118:112,n=0;y>=57;y-=4.600,n++){const [a,b]=lerp(EDGE,y),m=Math.max(3,Math.round((b-a)/4));for(let i=0;i<=m;i++){const x=a+(b-a)*(i+(n%2?.5:0))/m;if(x>b)continue;const y0=y;{y=y+((x-1336)/(y0<72?11:30))**2*(y0<72?1.500:2)}try{if(((x-ox)/(orx-1))**2+((y+3-oy)/(ory-1))**2<1)continue;const u=(x-a)/(b-a),lit=5.600-u*3.400-(y-57)/62*1.700+(r()-.5)*1.800;s+=strip(x,y-2,-(x-1337)*.75+(r()-.5)*14,10+r()*4,2.500,lit)}finally{y=y0}}}
 for(let i=0;i<9;i++){const u=i/8;s+=strip(1327.500+u*17,60+Math.pow(u-.5,2)*9,(u-.5)*-64+(r()-.5)*10,9+r()*3,2.500,6-u*2.600)}
 // the dark of the hood, his neck, his scarf
 s+=P('M1312 92Q1311 70 1331 69Q1351 70 1351 92Q1353 110 1362 125H1300Q1310 110 1312 92Z','#3f5f38');
 // the face: a jaw, cheekbones, and the shade of the hood on his brow and on the far cheek
 const F='M1315.500 85Q1315 74 1331 73Q1347 74 1347 86Q1347 93 1346 97.500Q1343.500 105 1337.500 109.300Q1334 111.500 1329.500 111.300Q1324.500 111 1321 107.800Q1316.800 103 1316.200 97Q1315.300 92 1315.500 85Z',id=up?'hfU':'hfD';
 s+=`<clipPath id="${id}"><path d="${F}"/></clipPath><path d="${F}" fill="#dcab80"/><g clip-path="url(#${id})">`+P('M1339 70Q1349 90 1333 113H1354V66Z','#b9855c','opacity=".6"')+P('M1314 99Q1319 108 1330 109Q1340 108.500 1346 99L1348 114H1312Z','#b9855c','opacity=".38"')+
  P('M1310 90L1322 92.800L1321 96.300L1310 94ZM1310 97L1320.500 99.300L1319 102.600L1310 101Z','#3f6a38')+P('M1352 88L1340 91.800L1341 95.500L1352 92.500ZM1352 95L1342 98.500L1343 101.800L1352 98.800Z','#345a30')+P('M1308 66H1354V83Q1346 76.500 1331 76.500Q1317 76.500 1308 84Z','#4a2c1e','opacity=".42"')+'</g>';
 const a=ORIG.indexOf('<path d="M1327 85Q1323.5'),m2=ORIG.indexOf('M1326.500 105Q1329.500');const at=a<0?ORIG.indexOf('M1327 85Q1323.500')-9:a,e=(m2<0?ORIG.indexOf('M1326.5 105'):m2);let feat=ORIG.slice(at,ORIG.indexOf('</path>',e)+7);if(up)feat=feat.replace(/<g class="sshut">[\s\S]*?<\/g>/,'').replace('class="sopen"','').replace('class="slook"','');s+=`<g clip-path="url(#${id})"><g transform="translate(1331.400 91.500) scale(.9 .97) translate(-1330 -91)">`+feat+'</g></g>';
 for(let i=0;i<=20;i++){const t=i/20,an=(-212+t*244)/57.3,x=ox+Math.cos(an)*(orx+1),y=oy+Math.sin(an)*(ory+.8),side=Math.cos(an),top=-Math.sin(an);const l=top>.55?7.500+r()*2.500:10+r()*3,sw=top>.55?-side*16+(r()-.5)*16:(side<0?7:-7)+(r()-.5)*10;s+=strip(x+(top>.55?0:side*1.200),y-2.500,sw,l,2.300,(side<0?6.200:4)+top*.9+(r()-.5)*1.600)}
 // the cloth under his chin: it starts at the cheeks, follows the jaw and falls into the chest in soft folds
 s+=P('M1313.500 93Q1316.500 105 1322.500 108.800Q1329.500 112.500 1337 109.500Q1344.500 105 1349 93L1353 101Q1356 114 1363 126H1299Q1307 114 1309.500 101Z','#567843')+P('M1349 93L1353 101Q1356 114 1363 126H1341Q1349 112 1349 93Z','#48683d')+
  L('M1313.800 94.500Q1317 106 1322.800 110Q1329.500 113.800 1337 110.800Q1345 106.300 1348.800 94.500','#7ba05c',1.700)+L('M1312 102.500Q1318 114.500 1330 115.300Q1343 114.800 1350.500 102.500','#3f5f38',1.300)+L('M1309.500 109Q1318 119.500 1330.500 120Q1345 119.500 1354 108.500','#3f5f38',1.300);
 // the hood falls over both sides of it, the chest over its lower edge
 for(const sd of[-1,1])for(let k=0;k<5;k++)s+=strip(ox+sd*(19+k*1.700),92+k*5,-sd*(2+k*4),13,2.700,(sd<0?5.800:3.600)-k*.3);
 for(let i=0;i<=13;i++){const u=i/13;s+=strip(1304+u*55,118.500+Math.sin(u*3.140)*3,(.5-u)*18,10.500,2.700,5.600-u*2.400+(i%2)*.5)}
 return s}
function body(up){const r=R(21),t=up?-5:0;let s=P(`M1299 138Q1300 ${112+t} 1322 ${101+t}Q1350 ${91+t} 1374 ${103+t}Q1396 ${116+t} 1403 138Z`,'#2a4229');
 const top=x=>{const u=(x-1349)/54;return 97+t+Math.pow(Math.abs(u),2.100)*32};
 for(let y=132,n=0;y>=92+t;y-=5,n++)for(let x=1300+(n%2)*2.100;x<1403;x+=4.200){if(y<top(x))continue;const u=(x-1300)/103;s+=strip(x,y-3,-(x-1348)*.42+(r()-.5)*7,10.500+r()*1.800,2.600,5.400-u*3.100-(132-y)*.012+((n+Math.round(x/4.200))%3-1)*.45)}
 for(let x=1302,i=0;x<1402;x+=4,i++)s+=strip(x,top(x)-1.500,-(x-1348)*.62,10.500,2.600,5.600-(x-1300)/103*3+(i%2)*.4);return s}
// a sleeve of plain cloth: light from above, two folds, a cuff
const sleeve=(d,hi,lo,folds,cuff)=>P(d,'#48683d')+P(lo,'#34502f')+P(hi,'#6d9150')+L(folds,'#34502f',1.100)+cuff;
const G={d:'#2e271f',a:'#55493b',b:'#7a6c57'},finger=(d,w)=>L(d,G.d,w+1.100)+L(d,G.a,w)+L(d,G.b,w*.38,'transform="translate(0 -.7)"');
// The hands. Seen from the rifle's left side: the right hand closes round the grip from behind, its three fingers
// come round the front of it, the first finger reaches through the guard to the trigger, the thumb lies over the top.
// The left hand carries the fore-end: palm below, thumb along this side, fingertips over the top from the far side.
const shape=(d,c,w=1.100)=>`<path d="${d}" fill="${c}" stroke="${G.d}" stroke-width="${w}" stroke-linejoin="round"/>`;
const seam=(d)=>L(d,G.d,.7,'opacity=".75"');
const CUFF=['#3f5f38','#34502f'];
const cuff=(d,ribs,c=CUFF)=>P(d,c[0])+L(ribs,c[1],1);
const handsBack=(hx,c)=>cuff('M17.500 6.500L28.500 10.500L26 21.500L16.500 19Z','M20.500 8L18.800 19M23.300 9L21.500 19.800M26 10L24.200 20.600',c)+
 // the far side of the other hand: the heel of its palm and its wrist, behind the rifle
 `<g transform="translate(${hx} 0)">`+cuff('M12 2L30 3L29 16L11.500 12Z','M17 3L16 13M21 3L20 14',c)+P('M2 2H13.500L13 12.400Q7 12.800 2 11Z','#43382d')+L('M11.300 3L10.800 12.300',G.d,.8)+'</g>';
// the hand on the trigger, seen from its back: one solid hand over the grip, three fingers folded round its front,
// the first finger straight out through the guard to the trigger
const FG=[['M11 9.400L3.900 9.300',3.300],['M11.800 12.600L4.900 12.700',3.200],['M12.400 15.600L6.300 15.900',2.900]],IDX='M12 6.800Q5 5.600 2 6.900Q-.5 8-2.900 9.100',
 HAND='M9.500 5.300Q13.500 3.700 17.500 5.300L21.500 7.400L19 18L15.500 17.900Q12 17.600 11 16.500Q9 12 9.500 5.300Z';
const gripFront=(guard)=>guard+`<path d="${HAND}" fill="${G.d}" stroke="${G.d}" stroke-width=".9" stroke-linejoin="round"/>`+FG.map(([d,w])=>L(d,G.d,w+.9)).join('')+L(IDX,G.d,3.800)+
 FG.map(([d,w])=>L(d,G.a,w)).join('')+P(HAND,G.a)+L(IDX,G.a,2.900)+
 L('M3.300 8Q7 8.300 10.500 8.100M3.600 11Q7.500 11.100 11 11M4.900 14.200Q8 14.200 11.400 14.100',G.d,.8)+
 L('M8 5.500Q4.500 5.300 2 6.300M8.800 9H4.800M9.600 12.200H5.700M10.300 15.200H7.200',G.b,.9)+L('M12.600 8.900Q13.100 9.500 12.900 10.300M13.200 12.100Q13.700 12.700 13.500 13.500M13.700 15Q14.100 15.500 13.900 16.100M13.300 5.900Q14 6.300 14 7',G.b,.9)+
 L('M18.300 6.200Q17.600 12 16.200 17.600',G.d,.8);
// the right hand under the fore-end: the palm is on the far side, four fingers come up over this side, close together
const FN=[[-5.200,.9,3.300],[-1.900,-.2,3.400],[1.500,0,3.400],[4.700,1.500,3]],FB='M-6.900 4Q-7.400 9.400-4 11.400Q.5 13.200 5 11.600Q7.800 10 6.300 4Z';
const foreFront=(hx)=>{const d=([x,y])=>`M${x} ${y}L${f(x+.5)} 7`;return `<g transform="translate(${hx} 0)">`+`<path d="${FB}" fill="${G.d}" stroke="${G.d}" stroke-width=".9" stroke-linejoin="round"/>`+FN.map(q=>L(d(q),G.d,q[2]+.9)).join('')+P(FB,G.a)+FN.map(q=>L(d(q),G.a,q[2])).join('')+
 P('M-6.700 8Q0 10.800 7 7.800Q7.300 10.800 5 11.600Q.5 13.200-4 11.400Q-6.300 10.200-6.700 8Z','#43382d')+L('M-3.500 1.800L-3.100 8.600M-.2 1.200L.2 9.200M3.200 1.800L3.500 8.700',G.d,.8)+
 L(FN.map(([x,y])=>`M${f(x-.5)} ${f(y+.2)}L${f(x-.3)} ${f(y+3)}`).join(''),G.b,.9)+'</g>'};
const guardO=L('M-9 6.200Q-8.500 12.300-2.500 12.300T4 7',C1.metal,1.700);
function man(up){let s=ORIG;const keep=s.indexOf('<g class="srifle">');s=s.slice(0,keep).replace(/#[0-9a-f]{6}/g,c=>calm[c]||c)+s.slice(keep).replace(/#[0-9a-f]{6}/g,c=>({...calm,'#4f7f3f':'#4f7f3f'})[c]||c);
 let i=s.indexOf('<g class="srifle">')+18;const j=s.indexOf('<g class="xglance2">');s=s.slice(0,i)+handsBack(-51.500)+gun(up?'gu':'gd')+gripFront(guardO)+foreFront(-51.500)+s.slice(j);
 const a=s.indexOf('<g class="shead">'),b=s.indexOf('</g></g><g transform="translate(1330 104)');
 // with his face up his shoulders come up a little too, so that the head sits on something
 let sh='';if(up){const r=R(8);sh+=P('M1300 132Q1304 104 1326 99Q1352 94 1374 106Q1390 118 1394 134Z','#2f4a2c');for(let y=124;y>=102;y-=5.500)for(let x=1306+(124-y)*.5;x<1390-(124-y)*.62;x+=4.600)sh+=strip(x,y-4,-(x-1345)*.5+(r()-.5)*14,11+r()*4,2.600,4.600-(x-1306)/84*2.600+(r()-.5)*1.800)}
 return s.slice(0,a)+sh+'<g class="sheadx">'+(up?'<g transform="translate(2 -16) rotate(-3 1340 110)">'+head(true)+'</g>':head(false))+'</g>'+put(s.slice(b+4))}
// one sandbag, drawn like the stones of the scene: flat colour, a lit top, a darker underside, no outline
const bag=([x,y,a,b,t,d],n)=>{const q=(u,v)=>`${f(u*a)} ${f(v*b)}`,S=`M${q(-.94,-.3)}Q${q(-.84,-.92)} ${q(-.3,-.97)}Q${q(.3,-1.040)} ${q(.72,-.9)}Q${q(.95,-.76)} ${q(.97,-.2)}Q${q(1.030,.3)} ${q(.93,.66)}Q${q(.8,1)} ${q(.2,1)}Q${q(-.5,1.030)} ${q(-.82,.9)}Q${q(-1.040,.6)} ${q(-.94,-.3)}Z`,id='sb'+n;
 return `<g transform="translate(${x} ${y}) rotate(${t}) scale(${d} 1)">`+P(`M${q(.9,-.62)}L${q(1.100,-.74)}L${q(1.070,0)}L${q(1.110,.66)}L${q(.88,.6)}Z`,'#8c7350')+
 `<clipPath id="${id}"><path d="${S}"/></clipPath><path d="${S}" fill="#b89d73"/><g clip-path="url(#${id})">`+
 P(`M${q(-1.200,.36)}Q${q(-.1,.74)} ${q(1.200,.22)}V${f(b*1.300)}H${f(-a*1.200)}Z`,'#98805a')+P(`M${q(-1.200,-.2)}Q${q(-.5,-.66)} ${q(.1,-.66)}T${q(1.200,-.36)}V${f(-b*1.300)}H${f(-a*1.200)}Z`,'#d6c096')+
 L(`M${q(.76,-1)}Q${q(.66,0)} ${q(.76,1)}`,'#8c7350',1)+L(`M${q(-.52,.02)}H${q(-.3,.02).split(' ')[0]}M${q(.14,.14)}H${q(.4,.14).split(' ')[0]}`,'#98805a',1)+'</g></g>'};
// laid like bricks: each upper sack lies over the joint of two lower ones
const LOW=[[1302,136,15,7.700,0,-1],[1332.600,135.800,15.100,7.900,0,-1],[1363.200,136,15.100,7.700,0,1],[1393.600,135.800,15,7.900,0,1]],TOP=[[1317.300,123,14.900,7.300,-1.500,-1],[1347.900,123.300,14.900,7.100,0,1],[1378.400,122.900,14.900,7.400,1.500,1]];
// the dark joint round each of them, and the shade one throws on the next
const under=([x,y,a,b,t])=>`<g transform="translate(${x} ${y+1.100}) rotate(${t})">`+P(`M${f(-a*.9)} ${f(b*.2)}Q0 ${f(b*.7)} ${f(a*.95)} ${f(b*.2)}Q${f(a*.98)} ${f(b*1.060)} ${f(a*.4)} ${f(b*1.120)}H${f(-a*.5)}Q${f(-a*.98)} ${f(b*1.060)} ${f(-a*.9)} ${f(b*.2)}Z`,'#6d583b')+'</g>';
const back=()=>[1317.300,1347.900,1378.400].map(x=>P(`M${x-5} 133L${x} 130.500L${x+5} 133L${x+4} 143H${x-4}Z`,'#6d583b')).join('');
const put=t=>{const k=t.indexOf('<g transform="translate(1330 104)');const e=t.indexOf('<g class="shuh">'),z=t.indexOf('</g></g></g>',t.indexOf('class="sflash"'))+12;const arms=t.slice(z,e).replace(/<circle[^>]*><\/circle>/g,'');return t.slice(0,k)+arms+back()+LOW.map((q,k)=>bag(q,k)).join('')+t.slice(k,z)+TOP.map((q,k)=>under(q)+bag(q,k+4)).join('')+t.slice(e)};
// the bush, without nest or berries: full and even all the way round, the darkest leaves below
function shrub(up){const g=['#2c6b3a','#3d8745','#57a552','#82c46a'],dark='#1e4c2b',r=R(77);let s='';const B=[[2,6,34],[34,-24,40],[72,-34,42],[108,-16,40],[134,12,32],[66,4,50],[100,14,42]];if(up)B.push([42,-66,31]);
 s+=E(52,42,88,6,'#14233a','opacity=".45"');B.forEach(([x,y,q])=>s+=E(x,y,q*.96,q*.9,dark));s+=E(44,34,80,7,dark);
 // leaves in rings from the edge inwards, each row over the one before, lighter towards the top
 let N=[];B.forEach(([x,y,q],b)=>{for(let ring=0;ring<4;ring++){const n=Math.round((17-ring*3.6)*q/38);for(let i=0;i<n;i++){const a=(i+ring*.5)/n*6.283+r()*.12,d=q*(.84-ring*.24),X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d*.93;const inner=ring===0&&B.some((o,c)=>c!==b&&Math.hypot(X-o[0],(Y-o[1])/.93)<o[2]*.72);if(Y>36||inner)continue;N.push([ring,X,Y,a*57.3+(r()-.5)*26])}}});N.sort((a,b)=>a[0]-b[0]||b[2]-a[2]);
 N.forEach(([ring,x,y,a])=>{const l=Math.max(0,Math.min(3,Math.floor((34-y)/118*3.2+ring*.22+r()*.55)));s+=leaf(f(x),f(y),f(a),.92-.06*ring,g[l],l?g[l-1]:dark)});
 const hy=up?-34:0;s+=P(`M14 ${-46+hy}Q26 ${-62+hy} 50 ${-56+hy}Q66 ${-48+hy} 62 ${-30+hy}Q48 ${-18+hy} 28 ${-22+hy}Q12 ${-28+hy} 14 ${-46+hy}Z`,'#0d2016');const ey=-40+hy;
 s+=E(29,ey,7.400,7.800,'#fffdf2')+E(26.600,ey+(up?0:1),3.900,4.600,'#17110c')+E(25.300,ey-1.800,1.500,1.500,'#fff')+E(49,ey-1,7,7.400,'#fffdf2')+E(46.600,ey+(up?-1:0),3.800,4.500,'#17110c')+E(45.300,ey-2.800,1.400,1.400,'#fff');const brows='';
 // a fringe over the hole, so that the eyes look out from among the leaves
 [[16,-58,40],[26,-63,62],[37,-64,84],[49,-62,104],[64,-55,112]].forEach(([x,y,a],i)=>s+=leaf(x,y+hy,a,.55,g[2+i%2],g[1+i%2]));s+=brows;
 const LC=['#2c6b3a','#1e4c2b'],K=d=>`<g transform="translate(-.5 -2.500) scale(1.500)">${d}</g>`,hx=-33;s+=aim(K(handsBack(hx,LC))+rifle({body:'#3b6a3c',body2:'#5f9a55',metal:'#26302a',metal2:'#566347',wrap:['#82c46a','#2c6b3a','#57a552'],hole:'#12261a',extra:()=>[[-118,-4,-150],[-110,-4,-60],[-62,-7,-130],[-54,-7,-60]].map(([x,y,a])=>leaf(x,y,a,.62,g[3],g[1])).join('')}).replace('M-10 5H6L4 20H-7Z','M-33 5H-18L-20 19H-30Z')+K(gripFront(L('M-9 5.700Q-8.500 12.300-2.500 12.300T4.500 7.500','#26302a',1.700))+foreFront(hx)));
 for(let i=0;i<27;i++){const x=-26+i*7;if(x>150)break;s+=leaf(f(x),36+(i%3)*2.500,-118+((i*53)%56),.86,g[(i*5)%3],i*5%3?g[(i*5)%3-1]:dark)}return s}
module.exports={A1:()=>man(false),A2:()=>man(true),D1:()=>shrub(false),D2:()=>shrub(true)};
