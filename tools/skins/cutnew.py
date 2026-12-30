# The four newer fishermen (pirate, wizard, igloo, alien), cut into moving parts from Miguel's pictures in next/.
# Unlike the first six, every part of one picture shares one set of coordinates: the pixels of its own cut-out.
# What a part hides is painted in underneath.   python3 tools/skins/cutnew.py
import numpy as np,cv2,json,os,re
from PIL import Image,ImageDraw
R=os.path.dirname(os.path.abspath(__file__));IN=R+'/next/';OUT=R+'/../../src/bg/';META={}
def load(n):return np.array(Image.open(IN+n+'.png').convert('RGBA')).astype(np.float32)
def smooth(p,n=6):
    p=np.array(p,float);o=[]
    for i in range(len(p)):
        a,b,c,d=p[i-1],p[i],p[(i+1)%len(p)],p[(i+2)%len(p)]
        for t in np.linspace(0,1,n,endpoint=False):o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o)
def mask(sh,p,f=1,off=(0,0),curve=False,blur=1.):
    q=(np.array(p,float)+off)*f;q=smooth(q) if curve else q;m=np.zeros(sh[:2],np.uint8);cv2.fillPoly(m,[np.round(q*16).astype(np.int32)],255,cv2.LINE_AA,4)
    return cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),blur) if blur else m/255.
def disc(sh,x,y,r):yy,xx=np.mgrid[0:sh[0],0:sh[1]];return np.clip(r-np.hypot(xx-x,yy-y)+.5,0,1).astype(np.float32)
def grow(m,n):return cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*n+1,)*2))
def paint(im,gone,small=4,r=6):
    # Paints over `gone` from the opaque picture around it, at a quarter of the size: it only ever shows as a thin edge.
    h,w=im.shape[:2];s=(w//small,h//small);g=cv2.resize(grow((gone>.02).astype(np.uint8),6),s,interpolation=cv2.INTER_NEAREST)
    a=cv2.resize((im[...,3]<215).astype(np.uint8),s,interpolation=cv2.INTER_NEAREST);rgb=cv2.resize(im[...,:3],s,interpolation=cv2.INTER_AREA).astype(np.uint8)
    return cv2.resize(cv2.inpaint(rgb,np.maximum(g,a),r,cv2.INPAINT_TELEA),(w,h),interpolation=cv2.INTER_CUBIC).astype(np.float32)
def part(im,m):o=im.copy();o[...,3]=im[...,3]*m;return o
def under(im,gone,fill,rgb=None):
    rgb=paint(im,gone) if rgb is None else rgb;g=gone[...,None];o=im.copy();o[...,:3]=im[...,:3]*(1-g)+rgb*g;o[...,3]=im[...,3]*(1-gone)+255*np.minimum(gone,fill);return o
def flat(sh,c):return np.zeros((*sh[:2],3),np.float32)+np.array(c,np.float32)
def over(a,b):
    # b on top of a
    ab=b[...,3:]/255;aa=a[...,3:]/255*(1-ab);t=ab+aa;o=a.copy();o[...,:3]=(b[...,:3]*ab+a[...,:3]*aa)/np.maximum(t,1e-3);o[...,3]=t[...,0]*255;return o
def clean(im,n=11):
    # No thread of an outline left hanging where another part was.
    a=(im[...,3]>40).astype(np.uint8);k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n));op=cv2.dilate(cv2.morphologyEx(a,cv2.MORPH_OPEN,k),np.ones((5,5),np.uint8)).astype(np.float32);o=im.copy();o[...,3]*=cv2.GaussianBlur(op,(0,0),.8)*(op>0);return o
def down(im,by,x0,x1):
    # The part goes on below its cut edge, where the hull hides it, so that it can move.
    o=im.copy()
    for x in range(x0,x1):
        c=np.where(im[:,x,3]>200)[0]
        if len(c):y=c[-1]-4;o[y:y+by,x]=im[y,x]
    return o
def save(pic,name,im,k,q=90,least=300):
    im=im.copy();n,lab,st,_=cv2.connectedComponentsWithStats((im[...,3]>14).astype(np.uint8),connectivity=8)
    for i in range(1,n):
        if st[i,4]<least:im[lab==i,3]=0
    a=im[...,3]>8;ys=np.where(a.any(1))[0];xs=np.where(a.any(0))[0];x0,x1,y0,y1=max(0,xs[0]-4),min(im.shape[1],xs[-1]+5),max(0,ys[0]-4),min(im.shape[0],ys[-1]+5)
    c=im[y0:y1,x0:x1];w,h=max(1,round((x1-x0)*k)),max(1,round((y1-y0)*k));A=c[...,3:]/255;pm=cv2.resize(np.dstack([c[...,:3]*A,c[...,3]]),(w,h),interpolation=cv2.INTER_AREA);al=pm[...,3:]/255;pm[...,:3]=pm[...,:3]/np.maximum(al,1e-3)
    Image.fromarray(np.clip(pm,0,255).astype(np.uint8)).save(OUT+f'coast-{pic}-{name}.webp',quality=q,method=6,alpha_quality=92);META.setdefault(pic,{})[name]=[int(x0),int(y0),int(x1-x0),int(y1-y0)]
def lids(pic,name,head,eyes,k,c=None):
    # The face without its eyes, only at the eyes: (x, y, half width, half height, turn).
    sh=head.shape;yy,xx=np.mgrid[0:sh[0],0:sh[1]];o=head.copy();e=np.zeros(sh[:2],np.float32)
    for x,y,rx,ry,t in eyes:
        a=np.radians(t);u=(xx-x)*np.cos(a)+(yy-y)*np.sin(a);v=-(xx-x)*np.sin(a)+(yy-y)*np.cos(a);d=np.hypot(u/rx,v/ry);rg=head[(d>1.04)&(d<1.3)&(head[...,3]>250)][:,:3];l=rg.sum(1);med=np.median(rg[l>=np.median(l)],0) if c is None else np.array(c);near=d<1.3;o[near,:3]=med;e=np.maximum(e,np.clip((1.08-d)*8,0,1))
    o[...,3]=e*head[...,3];save(pic,name,o,k,86,0)
def rodstub(im,m,dx,dy,at,rad):
    # The rod goes on under the fist that holds it: a copy of its last piece, moved down.
    r=part(im,m);e=r.copy();e[...,3]*=disc(im.shape,at[0],at[1],rad);s=np.roll(e,(dy,dx),(0,1));return over(s,r)
def nofringe(im,bad,keep=None):
    # Takes away the background that came along, from the edge inwards; the ink outline stops it.
    a=im[...,3]>8;bad=(bad&a)|~a;n,lab=cv2.connectedComponents(bad.astype(np.uint8),connectivity=4);bad=np.isin(lab,np.unique(np.r_[lab[0],lab[-1]]))
    if keep is not None:bad&=~(keep>.5)
    o=im.copy();o[...,3]*=cv2.GaussianBlur((~cv2.dilate(bad.astype(np.uint8),np.ones((3,3))).astype(bool)).astype(np.float32),(0,0),1.1)*(~bad);return o

# --- pirate (polygons in a view 1900 wide)
F=2630/1900.;K=.45;b=load('pirate5');s=b.shape;M=lambda p,**a:mask(s,p,F,**a)
flag=M([(628,96),(640,90),(760,56),(900,46),(1300,46),(1300,330),(1000,352),(900,358),(700,372),(663,364),(672,330),(685,290),(684,277),(656,268),(643,205),(628,140),(618,116)])
lamp=M([(1690,436),(1724,436),(1780,480),(1780,650),(1635,650),(1635,490)])
rod=np.clip(M([(1246,704),(1262,694),(1285,712),(1297,742),(1299,805),(1470,805),(1900,520),(1900,290),(1820,290),(1300,600)])-lamp,0,1)
par=M([(618,625),(640,600),(690,606),(735,572),(795,584),(824,640),(822,665),(850,700),(846,752),(822,768),(826,800),(820,852),(786,905),(804,932),(806,950),(770,955),(690,960),(662,942),(645,990),(595,1066),(546,1090),(541,1062),(556,1024),(522,1022),(514,1002),(566,962),(596,943),(582,938),(606,884),(636,820),(686,768),(694,724),(662,726),(644,702),(650,682),(620,664)])
head=M([(815,395),(1205,395),(1205,640),(1190,690),(1181,733),(1152,752),(1105,763),(1060,755),(1010,733),(975,727),(935,732),(905,751),(872,743),(866,690),(815,655)])
man=M([(868,745),(866,650),(820,650),(815,395),(1205,395),(1205,690),(1245,686),(1294,708),(1299,740),(1298,780),(1304,830),(1284,869),(1234,888),(1267,990),(1275,1013),(1264,1025),(1200,1045),(1100,1075),(1000,1100),(936,1113),(926,1086),(884,1032),(880,1008),(934,900),(934,780)])
save('pir','flag',part(b,flag),K);save('pir','charm',part(b,lamp),K);save('pir','rod',rodstub(b,rod,-46,46,(1272*F,690*F),62),K)
body=np.clip(man-head,0,1);t=under(part(b,man),head,M([(990,690),(1160,690),(1168,736),(1150,752),(1105,762),(1060,755),(1005,734)]),flat(s,(70,30,18)));save('pir','torso',down(clean(t),60,int(925*F),int(1262*F)),K)
hd=part(b,head);save('pir','head',hd,K);lids('pir','lids',hd,[(1112*F,606*F,17*F,25*F,8)],K)
# the parrot: body, head and wing, with the green of its back under the wing
P=part(b,par);wing=M([(697,792),(735,781),(755,800),(756,842),(738,884),(702,918),(655,938),(582,944),(602,884),(636,822),(668,803)]);ph=M([(615,560),(860,560),(860,770),(818,770),(790,768),(755,772),(715,764),(700,745),(690,728),(640,726),(615,670)])
back=M([(700,770),(765,776),(772,880),(712,940),(664,942),(652,925),(660,880),(676,830)],curve=True,blur=1);ink=np.clip(back-M([(706,778),(765,780),(772,880),(710,932),(668,934),(660,922),(667,880),(683,834)],curve=True),0,1)
g=flat(s,(64,176,34))*(1-ink[...,None])+flat(s,(24,58,18))*ink[...,None];body2=under(P,wing,back,g);save('pir','wing',part(P,wing),K)
save('pir','parrot',clean(under(body2,ph,M([(706,752),(800,752),(806,776),(706,776)]),flat(s,(64,176,34)))),K);pp=part(P,ph);save('pir','poll',pp,K);lids('pir','plid',pp,[(761*F,703*F,19*F,25*F,0)],K,(246,238,226))
gone=np.maximum.reduce([flag,lamp,rod,man]);f=b.copy();f[...,3]*=1-np.clip(grow(gone,2),0,1);rail=M([(860,1122),(940,1112),(1000,1100),(1100,1075),(1200,1045),(1290,1015),(1335,1010),(1335,1190),(860,1190)]);f=over(f,part(b,rail))
yy,xx=np.mgrid[0:s[0],0:s[1]];wood=np.maximum((xx<601*F)*1.,(yy>958*F)*1.).astype(np.float32)*grow(par,3);f=under(f,grow(par,4),wood)
save('pir','far',f,K);save('pir','near',part(b,rail),K)
c=load('chest2');save('pir','float',c,.2)

# --- wizard (a view 1900 wide)
F=2690/1900.;K=.43;b=load('wizard2');s=b.shape
bl=(b[...,2]>120)&(b[...,0]<40)&(b[...,1]<90)&(b[...,2]-b[...,1]>70);z=M([(1660,150),(1730,150),(1730,215),(1660,215)],blur=0)>.5;b[bl&z,3]=0
C1=M([(1424,341),(1450,341),(1476,430),(1476,552),(1400,552),(1400,430)]);C2=M([(1600,240),(1630,240),(1658,330),(1658,442),(1574,442),(1574,330)]);C3=M([(1708,182),(1738,182),(1760,240),(1760,358),(1686,358),(1686,240)])
rod=np.clip(M([(1072,652),(1094,612),(1118,556),(1200,430),(1340,320),(1420,240),(1650,115),(1900,80),(1900,600),(1400,600),(1345,750),(1180,750),(1114,700),(1111,664),(1098,650)])-C1-C2-C3,0,1)
owl=M([(392,630),(566,628),(583,690),(583,762),(594,830),(588,884),(572,925),(556,958),(430,965),(385,950),(326,930),(320,914),(350,850),(380,770),(393,690)]);oh=M([(388,625),(570,625),(586,690),(583,742),(562,767),(526,781),(480,772),(430,760),(398,747)])
head=M([(516,160),(1095,160),(1095,420),(1002,512),(1003,640),(988,676),(958,707),(918,739),(884,730),(864,708),(820,671),(775,638),(745,608),(716,608),(690,603),(666,625),(600,632),(516,602)])
man=np.clip(np.maximum(head,M([(632,765),(630,700),(636,618),(690,598),(990,650),(1010,690),(1012,648),(1050,634),(1111,652),(1112,700),(1089,742),(1119,870),(1114,918),(1093,953),(1045,958),(1045,962),(960,971),(800,975),(640,972),(556,960),(578,930),(592,898),(610,850)]))-owl*M([(560,600),(600,600),(600,900),(575,940),(560,940)]),0,1)
for i,(c,n) in enumerate([(C1,'charm'),(C2,'charm1'),(C3,'charm2')]):save('wiz',n,part(b,c),K)
save('wiz','rod',rodstub(b,rod,-40,56,(1112*F,610*F),66),K)
t=under(part(b,man),head,M([(660,600),(985,600),(990,660),(960,704),(918,737),(884,728),(820,670),(745,630),(660,628)]),flat(s,(48,14,92)));save('wiz','torso',down(clean(t),60,int(556*F),int(1050*F)),K)
hd=part(b,head);save('wiz','head',hd,K);lids('wiz','lids',hd,[(844*F,494*F,19*F,27*F,0),(911*F,484*F,17*F,26*F,0)],K)
O=part(b,owl);save('wiz','owl',clean(under(O,oh,M([(408,735),(570,735),(566,768),(526,782),(480,774),(420,762)]),flat(s,(84,24,96)))),K);o2=part(b,oh);save('wiz','hoot',o2,K);lids('wiz','olid',o2,[(487*F,712*F,20*F,24*F,0),(543*F,711*F,17*F,22*F,0)],K)
gone=np.maximum.reduce([rod,C1,C2,C3]);f=b.copy();f[...,3]*=1-np.clip(grow(gone,2),0,1);gm=grow(np.maximum(man,owl),4)
rail=M([(300,945),(385,952),(430,966),(545,967),(590,976),(640,986),(800,989),(960,986),(1050,972),(1130,955),(1160,945),(1160,1110),(300,1110)])
wood=np.maximum(M([(200,850),(362,850),(362,960),(200,960)]),M([(556,945),(1000,945),(1030,925),(1100,948),(1160,935),(1160,1000),(556,1000)]));f=under(f,np.clip(gm-rail,0,1),wood);f=over(f,part(b,rail))
save('wiz','far',f,K);save('wiz','near',part(b,np.minimum(rail,M([(540,900),(1165,900),(1165,1120),(540,1120)]))),K);save('wiz','float',load('hat'),.32)

# --- alien (full size). His glass dome stays see-through where he is taken out of it.
K=.55;b=load('alien2');s=b.shape;M=lambda p,**a:mask(s,p,1,**a);hard=cv2.morphologyEx((b[...,3]>185).astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5)));hard=cv2.GaussianBlur(hard.astype(np.float32),(0,0),1.2)
def solid(m):o=b.copy();o[...,3]=np.minimum(m,hard)*255;return o
rod=np.maximum(M([(1122,592),(1112,562),(1170,503),(1250,453),(1480,333),(1700,262),(1765,252),(1765,322),(1500,400),(1380,452),(1285,520),(1272,575),(1185,585)]),disc(s,1238,622,63))
head=M([(765,75),(1045,75),(1050,155),(1003,212),(1047,300),(1046,372),(990,440),(962,459),(935,456),(905,440),(868,404),(800,335),(777,255),(812,218),(795,150)])
man=np.maximum(head,M([(712,520),(728,462),(762,445),(766,382),(865,390),(905,440),(960,456),(1012,460),(1008,492),(1032,582),(1100,536),(1148,532),(1152,574),(1179,600),(1172,652),(1120,702),(1044,716),(985,708),(718,684)]))
ro=solid(rod);ro[(b[...,2]>b[...,0]+20)&(np.mgrid[0:s[0],0:s[1]][1]>1290),3]=0;save('ali','rod',rodstub(clean(ro,5),np.ones(s[:2],np.float32),-56,38,(1165,545),46),K)
t=under(solid(man),head,M([(868,395),(960,430),(958,460),(925,480),(890,470),(866,420)]),flat(s,(92,140,34)));save('ali','torso',down(clean(t),50,722,1042),K)
hh=cv2.morphologyEx((np.minimum(head,hard)>.4).astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(45,45)));hd=b.copy();hd[...,3]=255*np.minimum(head,np.maximum(hard,cv2.GaussianBlur(hh.astype(np.float32),(0,0),1)*(np.mgrid[0:s[0],0:s[1]][0]>215)));save('ali','head',hd,K);lids('ali','lids',hd,[(918,335,47,50,30),(1019,346,30,46,28)],K)
gone=np.clip(grow(np.maximum(rod,man),4),0,1);D=[(430,490),(460,400),(510,290),(580,190),(680,100),(790,45),(910,20),(1030,30),(1140,70),(1240,145),(1320,250),(1380,370),(1420,480),(1447,620),(1452,730),(1000,740),(430,680)]
glass=M(D);f=b.copy();soft=paint(np.dstack([b[...,:3],np.where(hard>.3,0,255)]),np.maximum(gone,hard),8,4);g=gone[...,None];f[...,:3]=b[...,:3]*(1-g)+soft*g;f[...,3]=b[...,3]*(1-gone)+72*gone*glass
seat=M([(700,440),(738,430),(752,520),(752,690),(700,690)])*gone;f[...,:3]=f[...,:3]*(1-seat[...,None])+flat(s,(74,58,98))*seat[...,None];f[...,3]=np.maximum(f[...,3],seat*255)
rim=np.zeros(s[:2],np.uint8);cv2.polylines(rim,[np.round(smooth([(1320,252),(1356,315),(1382,375),(1405,440),(1424,505)][:],8)[:33]*16).astype(np.int32)],False,255,11,cv2.LINE_AA,4);rim=cv2.GaussianBlur(rim.astype(np.float32)/255,(0,0),2)*gone;f[...,:3]=f[...,:3]*(1-rim[...,None])+flat(s,(150,196,255))*rim[...,None];f[...,3]=np.maximum(f[...,3],rim*235)
hull=M([(28,785),(45,758),(185,683),(205,653),(300,638),(700,682),(850,698),(1000,713),(1160,734),(1500,790),(1720,960),(1080,1100),(500,1040),(28,806)]);f=over(f,part(b,hull));save('ali','far',f,K);save('ali','near',part(b,M([(690,682),(850,698),(1000,713),(1170,736),(1170,830),(690,810)])),K);save('ali','float',load('planet2'),.33)

# The igloo and the captain are cut by cutnew2.py.
print(json.dumps(META))
p=R+'/../../src/anglers.js';t=open(p).read()
for k,d in META.items():
    line='    %s: { %s }'%(k,', '.join('%s: %s'%(a,json.dumps(v)) for a,v in d.items()));t=re.sub(r'\n    %s: \{ [a-z0-9]+: \[[^\n]*?\] \}'%k,lambda _:'\n'+line,t,count=1)
open(p,'w').write(t)
