// Counter-Snipe's two snipers, from their approved drawings (art3.js, which builds on art.js, art2.js and the first sniper's own markup in orig.html),
// written to src/snipers.js with every strip and leaf of cloth as a short note, which the game unfolds (sniperArt).   node tools/skins/sniper/make.js
const fs=require('fs'),path=require('path'),D=__dirname;
let src=fs.readFileSync(D+'/art3.js','utf8'),hit=(a,b)=>{if(src.split(a).length!==2)throw new Error('not once: '+a.slice(0,60));src=src.replace(a,()=>b)};
const r1=v=>String(Math.round(v*10)/10).replace(/^(-?)0\./,'$1.');
global.NOTE={strip:(x,y,a,l,w,k)=>'~s'+[r1(x),r1(y),Math.round(a),r1(l),r1(w),Math.max(0,Math.min(7,Math.round(k)))].join()+';',leaf:(x,y,a,s,c,d)=>'~l'+[r1(x),r1(y),Math.round(a),String(Math.round(s*100)/100),(c||'#6d9150').slice(1),(d||'#48683d').slice(1)].join()+';'};
src=src.replace(/const strip=\(x,y,a,l,w,k\)=>\{[^\n]*\n/,'const strip=NOTE.strip;\n').replace(/,leaf=\(x,y,a,s,c='#6d9150',d='#48683d'\)=>[^\n]*\n/,',leaf=NOTE.leaf;\n');
// the man: one head that can be down at the sight or up over it, with both pairs of eyes; his shoulders come up with it
hit("if(up)feat=feat.replace(","if(up&&up!=='both')feat=feat.replace(");
hit("module.exports={A1:","module.exports={both:()=>{let s=man(true);const up=head(true),i=s.indexOf(up);if(i<0)throw 1;s=s.slice(0,i)+head('both')+s.slice(i+up.length);return s},parts:{R,f,P,E,L,leaf,rifle,aim,handsBack,gripFront,foreFront},A1:");
const m={exports:{}};new Function('require','__dirname','module',src)(require,D,m);const A=m.exports,{R,f,P,E,L,leaf,rifle,aim,handsBack,gripFront,foreFront}=A.parts;
const tidy=s=>s.replace(/<\/(path|circle|ellipse|rect)>/g,'').replace(/(<(?:path|circle|ellipse|rect)\b[^>]*?)\s*\/?>/g,'$1/>').replace(/-?\d+\.\d{2,}/g,v=>/^-?0?\.0/.test(v)?v:String(Math.round(v*10)/10)).replace(/\s+\/>/g,'/>');
let man=A.both();
// what the drawing is wrapped in on the page is not his
man=man.slice(man.indexOf('<g><circle')+3,man.lastIndexOf('</g></svg>'));
const one=(a,b)=>{if(man.split(a).length!==2)throw new Error('man, not once: '+a.slice(0,70)+' '+(man.split(a).length-1));man=man.replace(a,()=>b)};
one('<g class="sheadx"><g transform="translate(2 -16) rotate(-3 1340 110)">','</g><g class="slift" style="--up:translate(2px,-16px) translate(1340px,110px) rotate(-3deg) translate(-1340px,-110px);--aim:translate(0px,0px) translate(1340px,110px) rotate(0deg) translate(-1340px,-110px)"><g class="shead">');
{const i=man.indexOf('<path d="M1300 132Q1304 104');if(i<0)throw 2;man=man.slice(0,i)+'<g class="slift" style="--up:translate(0px,0px);--aim:translate(0px,17px)">'+man.slice(i)}
// the bush: its head is a clump of its own, sunk into the rest of it while it aims
const g=['#2c6b3a','#3d8745','#57a552','#82c46a'],dark='#1e4c2b';
const clumps=(B,r)=>{let N=[];B.forEach(([x,y,q],b)=>{for(let ring=0;ring<4;ring++){const n=Math.round((17-ring*3.6)*q/38);for(let i=0;i<n;i++){const a=(i+ring*.5)/n*6.283+r()*.12,d=q*(.84-ring*.24),X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d*.93;if(Y>36||ring===0&&B.some((o,c)=>c!==b&&Math.hypot(X-o[0],(Y-o[1])/.93)<o[2]*.72))continue;N.push([ring,X,Y,a*57.3+(r()-.5)*26])}}});N.sort((a,b)=>a[0]-b[0]||b[2]-a[2]);
 return B.map(([x,y,q])=>E(x,y,q*.96,q*.9,dark)).join('')+N.map(([ring,x,y,a])=>{const l=Math.max(0,Math.min(3,Math.floor((34-y)/118*3.2+ring*.22+r()*.55)));return leaf(x,y,a,.92-.06*ring,g[l],l?g[l-1]:dark)}).join('')};
const LC=['#2c6b3a','#1e4c2b'],K=d=>`<g transform="translate(-.5 -2.500) scale(1.500)">${d}</g>`,hx=-33,ey=-74;
let bush='<circle cx="48" cy="-20" r="96" fill="#000" opacity="0"/>'+E(52,42,88,6,'#14233a','opacity=".45"')+'<g class="xbreathe" style="animation-duration:3.800s">'+clumps([[2,6,34],[34,-24,40],[72,-34,42],[108,-16,40],[134,12,32],[66,4,50],[100,14,42]],R(77))+E(44,34,80,7,dark)+'</g>'+
 '<g class="slift" style="--up:translate(0px,0px);--aim:translate(0px,33px)"><g class="shead">'+clumps([[42,-66,31]],R(78))+'<g class="beyes">'+P('M14-80Q26-96 50-90Q66-82 62-64Q48-52 28-56Q12-62 14-80Z','#0d2016')+E(29,ey,7.4,7.8,'#fffdf2')+E(49,ey-1,7,7.4,'#fffdf2')+'<g class="slook">'+E(26.6,ey+.5,3.9,4.6,'#17110c')+E(25.3,ey-1.8,1.5,1.5,'#fff')+E(46.6,ey-.5,3.8,4.5,'#17110c')+E(45.3,ey-2.8,1.4,1.4,'#fff')+'</g></g>'+
 [[16,-92,40],[26,-97,62],[37,-98,84],[49,-96,104],[64,-89,112]].map(([x,y,a],i)=>leaf(x,y,a,.55,g[2+i%2],g[1+i%2])).join('')+'</g></g>|'+
 '<g transform="rotate(-17.3)"><g class="srifle">'+K(handsBack(hx,LC))+rifle({body:'#3b6a3c',body2:'#5f9a55',metal:'#26302a',metal2:'#566347',wrap:['#82c46a','#2c6b3a','#57a552'],hole:'#12261a',nolegs:0,extra:()=>[[-118,-4,-150],[-110,-4,-60],[-62,-7,-130],[-54,-7,-60]].map(([x,y,a])=>leaf(x,y,a,.62,g[3],g[1])).join('')}).replace('M-10 5H6L4 20H-7Z','M-33 5H-18L-20 19H-30Z')+K(gripFront(L('M-9 5.700Q-8.500 12.300-2.500 12.300T4.500 7.500','#26302a',1.700))+foreFront(hx))+
 '<g class="xglance2">'+P('M-50-41L-46-23L-28-19L-46-15L-50 3L-54-15L-72-19L-54-23Z','#fff')+'</g><g class="sflash" transform="translate(-196 -1) scale(1.900) translate(106 0)">'+P('M-106 0L-122-12L-119-4L-140-6L-126 0L-140 6L-119 4L-122 12Z','#ffd84d')+P('M-106 0L-116-6L-124 0L-116 6Z','#fffbe0')+'</g></g></g>';
bush+='|';for(let i=0;i<26;i++)bush+=leaf(-26+i*7,36+(i%3)*2.5,-118+((i*53)%56),.86,g[(i*5)%3],i*5%3?g[(i*5)%3-1]:dark);
bush+='|<g transform="translate(112 -112) scale(1.700)"><g class="shuh">'+L('M-9-21Q-9-31 0-31T8-22Q7-16 0-13V-8','#ffdf4d',5)+E(0,0,3.2,3.2,'#ffdf4d')+'</g></g>';
man=tidy(man);bush=tidy(bush);
if((man.match(/<g\b/g)||[]).length!==(man.match(/<\/g>/g)||[]).length)throw new Error('the man: groups open '+(man.match(/<g\b/g)||[]).length+' closed '+(man.match(/<\/g>/g)||[]).length);
if((bush.match(/<g\b/g)||[]).length!==(bush.match(/<\/g>/g)||[]).length)throw new Error('the bush: groups do not close');
if(/'/.test(man+bush))throw new Error('a quote');
fs.writeFileSync(path.join(D,'../../../src/snipers.js'),"  // Counter-Snipe's snipers: the man on the wall and the bush in the forest. Made by tools/skins/sniper/make.js; ~s is a strip of cloth, ~l a leaf (sniperArt in event-scenes.js). The bush comes in parts: itself, its rifle, the leaves in front, the question mark.\n  var SNIPER_ART = { wall: '"+man+"', bush: '"+bush+"' };\n");
console.log('wall',man.length,'bush',bush.length);
