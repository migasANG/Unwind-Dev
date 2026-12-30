# Cuts Miguel's pictures into proper moving parts. Every part is his own pixels; what a part hides is painted in underneath,
# from the colours around it, so that nothing tears or stays behind when it moves.  python3 tools/skins/cutparts.py
import numpy as np,cv2,json,os
from PIL import Image,ImageDraw
R=os.path.dirname(os.path.abspath(__file__));IN=R+'/src/';OUT=R+'/../../src/bg/';Z=4;META={}
def load(n):return np.array(Image.open(IN+n).convert('RGBA')).astype(np.float32)
def smooth(p,n=8):
    p=np.array(p,float);o=[]
    for i in range(len(p)):
        a,b,c,d=p[i-1],p[i],p[(i+1)%len(p)],p[(i+2)%len(p)]
        for t in np.linspace(0,1,n,endpoint=False):o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return o
def mask(sh,*polys,curve=True):
    m=Image.new('L',(sh[1]*Z,sh[0]*Z),0);d=ImageDraw.Draw(m)
    for p in polys:d.polygon([(x*Z,y*Z) for x,y in (smooth(p) if curve else p)],fill=255)
    return np.array(m.resize((sh[1],sh[0]),Image.BOX)).astype(np.float32)/255
def paint(im,gone,grow=4,extra=None):
    # Paints over `gone` from what is left around it.
    k=np.ones((3,3),np.uint8);h=cv2.dilate((gone>.02).astype(np.uint8),k,iterations=grow)
    if extra is not None:h=np.maximum(h,extra)
    h=np.maximum(h,(im[...,3]<215).astype(np.uint8))
    return cv2.inpaint(im[...,:3].astype(np.uint8),h,4,cv2.INPAINT_TELEA).astype(np.float32)
def grow(m,n):
    k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*abs(n)+1,)*2);return cv2.GaussianBlur((cv2.dilate if n>0 else cv2.erode)(m,k),(3,3),0)
def tidy(im,least=250):
    # No loose specks: only pieces of a real size stay.
    n,lab,st,_=cv2.connectedComponentsWithStats((im[...,3]>14).astype(np.uint8),connectivity=8)
    for i in range(1,n):
        if st[i,4]<least:im[lab==i,3]=0
    im[im[...,3]<=14,3]=0;return im
def tint(im,gone,colours):
    # Plain colours for what is painted under a part: (r, g, b), where.
    rgb=paint(im,gone)
    for c,m in colours:rgb=rgb*(1-m[...,None])+np.array(c,np.float32)*m[...,None]
    return rgb
def under(im,gone,fill,rgb=None):
    # The picture without a part: painted colour where the part was, see-through outside `fill`.
    rgb=paint(im,gone) if rgb is None else rgb;gone=grow(gone,1);fill=grow(fill,5)*(cv2.erode(im[...,3],np.ones((3,3)))/255);g=gone[...,None];o=im.copy()
    o[...,:3]=im[...,:3]*(1-g)+rgb*g;o[...,3]=im[...,3]*(1-gone)+255*np.minimum(gone,fill);return o
def part(im,m,trim=0):m=grow(m,-1) if trim else m;o=im.copy();o[...,3]=im[...,3]*m;return o
def save(pic,name,layer,im,q=90):
    if name=='torso' or (pic,name)==('fox','head'):
        # No thread of an ink line left hanging where the head was.
        a=(im[...,3]>40).astype(np.uint8);k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7));op=cv2.dilate(cv2.morphologyEx(a,cv2.MORPH_OPEN,k),np.ones((3,3),np.uint8));im=im.copy();im[:290,:,3]*=op[:290]
    im=tidy(im.copy(),60 if name=='lip' else 250);a=im[...,3]>3;ys=np.where(a.any(1))[0];xs=np.where(a.any(0))[0];x0,x1,y0,y1=max(0,xs[0]-1),min(im.shape[1],xs[-1]+2),max(0,ys[0]-1),min(im.shape[0],ys[-1]+2)
    Image.fromarray(np.clip(im[y0:y1,x0:x1],0,255).astype(np.uint8)).save(OUT+f'coast-{pic}-{name}.webp',quality=q,method=6,alpha_quality=92)
    META.setdefault(pic,{})[name]=[int(x0),int(y0),int(x1-x0),int(y1-y0)]
def noeyes(pic,head,eyes,rx,ry):
    # The face without its eyes, for a blink: only the two spots.
    sh=head.shape[:2];yy,xx=np.mgrid[0:sh[0],0:sh[1]];e=np.zeros(sh,np.float32)
    for x,y in eyes:e=np.maximum(e,np.clip((1-np.hypot((xx-x)/rx,(yy-y)/ry))*4,0,1))
    o=head.copy()
    for x,y in eyes:
        d=np.hypot((xx-x)/rx,(yy-y)/ry);rg=head[(d>1.0)&(d<1.22)&(head[...,3]>250)][:,:3];l=rg.sum(1);med=np.median(rg[l>=np.median(l)*.9],0);near=np.hypot(xx-x,yy-y)<rx+ry;o[near,:3]=med
    o[...,3]=e*np.minimum(head[...,3],255);save(pic,'lids','b',o,85)

W=lambda p:p  # polygons are in picture pixels, along the outer side of the ink line
# --- captain
b=load('coast-cap-body.webp');s=b.shape
h=mask(s,[(-20,-20),(349,-20),(349,150),(290,170),(259,184),(258.5,205),(255,224),(246,242),(232,257.5),(215,268),(200,271.5),(185,270),(165,263.5),(140,254.5),(118,242),(103,228.5),(94.5,214),(92.5,198),(86,192),(50,185),(-20,170)],curve=False)
save('cap','torso','b',under(b,h,mask(s,[(104,229),(118,205),(235,205),(247,240),(215,267),(165,262)]),tint(b,h,[((25,41,104),mask(s,[(80,190),(270,190),(270,256),(222,262),(178,262),(80,232)],curve=False))])))
hd=part(b,h);save('cap','head','b',hd);noeyes('cap',hd,[(168,145),(221,142)],15,19)
f=load('coast-cap-far.webp');s=f.shape
hexa=mask(s,[(115,203),(155,221),(155,293),(143,303),(115,322),(87,303),(73,290),(73,218)],curve=False)
r,g,bl=f[...,0],f[...,1],f[...,2];gold=np.clip((r-bl-62)/60,0,1);lum=(r*.35+g*.5+bl*.15);w=hexa*(1-gold)
blue=np.stack([lum*.42,lum*1.02,lum*2.55+14],-1);w=w[...,None];f[...,:3]=f[...,:3]*(1-w)+np.clip(blue,0,255)*w
# The wheel ends at the waterline with the rest of the hull: nothing shows under the sea.
f[..., 3]*=np.clip((643-np.arange(f.shape[0]))/2.,0,1)[:,None]
Image.fromarray(np.clip(f,0,255).astype(np.uint8)).save(OUT+'coast-cap-far.webp',quality=90,method=6,alpha_quality=92)
# --- girl: hat and face turn; the hair and the coat stay behind them
b=load('coast-girl-body.webp');s=b.shape
h=mask(s,[(14,-20),(349,-20),(349,95),(335,112),(318,128),(296,141),(276,151),(274,158),(269,162),(265,176),(253,194),(236,206),(215,213),(195,214.5),(175,211),(158,203),(146,191),(138.5,179),(125,179),(113,169),(109.5,157),(112,146),(120,140.5),(96,151),(72,160),(67,176),(52,195),(34,193),(20,185),(12,170)],curve=False)
fill=mask(s,[(50,196),(70,166),(95,140),(150,118),(210,100),(262,80),(279,100),(277,150),(268,180),(240,206),(195,212),(150,197),(120,180)],curve=False)
save('girl','torso','b',under(b,h,fill,tint(b,h,[((132,24,32),mask(s,[(0,60),(339,60),(339,215),(0,215)],curve=False)),((236,140,106),mask(s,[(152,190),(228,190),(222,240),(156,240)],curve=False))])));hd=part(b,h);save('girl','head','b',hd);noeyes('girl',hd,[(192,140),(246,136)],16,20)
f=load('coast-girl-far.webp');s=f.shape
bl=mask(s,[(119,50),(135,41),(160,42),(178,46),(178,20),(195,6),(222,1),(250,8),(268,25),(274,38),(290,24),(320,19),(350,28),(369,48),(370,66),(364,79),(392,78),(414,92),(420,115),(410,136),(390,144),(371,143),(378,155),(368,170),(340,177),(312,173),(290,158),(277,151),(262,156),(235,155),(205,142),(186,124),(182,111),(160,104),(135,90),(120,72)])
fl=mask(s,[(225,160),(250,140),(300,140),(318,160),(312,172),(290,163),(262,158)],curve=False)
save('girl','bloom','f',part(f,bl));far0=f.copy();yy,xx=np.mgrid[0:s[0],0:s[1]];bg=np.where((xx<205)&(yy>118),bl,grow(bl,4));o=tidy(under(f,bg,fl,np.zeros_like(f[...,:3])+np.array([88,58,30],np.float32)));Image.fromarray(np.clip(o,0,255).astype(np.uint8)).save(OUT+'coast-girl-far.webp',quality=90,method=6,alpha_quality=92)
# --- gentleman: moustache, cap, and hair under the cap
b=load('coast-gent-body.webp');s=b.shape
h=mask(s,[(-20,-20),(320,-20),(320,150),(275,165),(262,172),(258,184),(250,192),(241,203),(228,214),(212,219.5),(192,221.5),(172,220),(150,214),(134,206),(121,195),(112,181),(107,172),(95,175),(60,170),(-20,160)],curve=False)
save('gent','torso','b',under(b,h,mask(s,[(122,197),(130,182),(212,184),(214,214),(172,216),(140,208)],curve=False)))
hd=part(b,h)
r,g,bb=b[...,0],b[...,1],b[...,2];zone=mask(s,[(147,166),(158,166),(180,155),(205,156),(212,162),(228,155),(245,164),(264,163),(264,180),(250,193),(235,192),(211,184),(195,192),(170,196),(150,184)],curve=False)
dark=((r<150)&(zone>.5)).astype(np.uint8);n,lab,st,_=cv2.connectedComponentsWithStats(dark);dark=(lab==1+np.argmax(st[1:,4])).astype(np.uint8)
mo=cv2.GaussianBlur(cv2.dilate(dark,np.ones((3,3),np.uint8),iterations=1).astype(np.float32),(3,3),0)
save('gent','lip','b',part(hd,mo));mo=grow(mo,3);sk=paint(hd,mo,2)
ov=np.minimum(mo,mask(s,[(140,150),(249,150),(251,172),(246,190),(238,200),(140,200)],curve=False));hd2=hd.copy();m3=mo[...,None];hd2[...,:3]=hd[...,:3]*(1-m3)+sk*m3;hd2[...,3]=hd[...,3]*(1-mo)+255*ov
cp=mask(s,[(52,-20),(315,-20),(315,92),(275,97),(250,97),(243,93),(240,88.5),(205,92.5),(165,97.5),(125,103),(100,111),(81,119),(68,110),(55,95)],curve=False)
save('gent','cap','b',part(b,cp))
u=hd2.copy();u[...,3]*=(1-grow(cp,2));crown=[(98,110),(90,102),(87,84),(95,62),(118,49),(150,42),(185,43),(215,52),(232,66),(240,84),(242,98),(236,106)]
base=Image.new('RGBA',(s[1]*Z,s[0]*Z),(0,0,0,0));d=ImageDraw.Draw(base);S=lambda p:[(x*Z,y*Z) for x,y in p]
d.polygon(S(smooth(crown)),fill=(74,30,20,255));
d.polygon(S(smooth([(95,72),(118,58),(150,50),(185,51),(205,58),(170,60),(130,68),(105,84)])),fill=(112,52,34,255))
d.polygon(S(smooth([(127,112),(129,92),(150,82),(185,74),(215,72),(231,78),(239,94),(240,112)])),fill=(247,140,84,255))
d.line(S(smooth(crown)[:80]),fill=(43,14,12,255),width=4*Z)
base=np.array(base.resize((s[1],s[0]),Image.LANCZOS)).astype(np.float32);ua=u[...,3:]/255;base[...,3]*=1.0
out=base.copy();ba=base[...,3:]/255;oa=ua+ba*(1-ua);out[...,:3]=(u[...,:3]*ua+base[...,:3]*ba*(1-ua))/np.maximum(oa,1e-3);out[...,3]=oa[...,0]*255
save('gent','head','b',out);noeyes('gent',hd2,[(173,133),(228,129)],17,20)
f=load('coast-gent-far.webp');s=f.shape
allb=mask(s,[(744,463),(752,457),(792,457),(799,440),(815,437),(845,422),(862,423),(878,431),(886,445),(900,445),(913,457),(936,457),(944,466),(944,484),(934,491),(929,520),(925,548.5),(895,560),(850,570.5),(810,577.5),(767,583.5),(763,555),(756,490),(745,485)],curve=False)
hole=mask(s,[(823,456),(823,442),(845,435),(864,437),(872,446),(876,456)],curve=False)
lid=mask(s,[(744,463),(752,457),(792,457),(799,440),(815,437),(845,422),(862,423),(878,431),(886,445),(900,445),(913,457),(936,457),(944,466),(944,484),(934,490.5),(863,490.5),(862,504),(834,504),(832,490.5),(756,490.5),(745,485)],curve=False)*(1-hole*.0)
save('gent','lid','f',part(f,lid));bodyb=part(f,np.clip(grow(allb,4)-np.maximum(lid,(np.mgrid[0:s[0],0:s[1]][0]<490)*1.0),0,1))
# the inside of the basket, seen while the lid is up, and wicker where the clasp was
yy,xx=np.mgrid[0:s[0],0:s[1]];rim0=np.where(xx<760,545,np.where(xx>924,530,600));gone=np.where((yy<rim0)|(allb>.02),grow(allb,4),0);gone=np.maximum(gone,mask(s,[(753,500),(772,500),(772,583),(761,585)],curve=False));bi=paint(f,np.clip(lid,0,1),3);k=mask(s,[(757,489),(933,489),(932,506),(758,506)],curve=False)*lid
bodyb[...,:3]=bodyb[...,:3]*(1-k[...,None])+bi*k[...,None];bodyb[...,3]=np.maximum(bodyb[...,3],k*255)
ins=mask(s,[(757,490),(762,479),(800,474),(850,472.5),(900,474),(928,479),(933,490),(900,495),(850,497),(790,495)]);col=np.zeros_like(f);col[...]=(58,20,10,255)
rim=mask(s,[(757,490),(762,479),(800,474),(850,472.5),(900,474),(928,479),(933,490),(925,489),(900,480),(850,478),(800,480),(766,489)]);col[...,:3]=col[...,:3]*(1-rim[...,None])+np.array([176,92,34])*rim[...,None]
aa=ins*(1-bodyb[...,3]/255);fa=bodyb[...,3]/255;t=np.maximum(fa+aa,1e-3)[...,None];bodyb[...,:3]=(bodyb[...,:3]*fa[...,None]+col[...,:3]*aa[...,None])/t;bodyb[...,3]=np.clip(fa+aa,0,1)*255
save('gent','hamper','f',bodyb)
wood=mask(s,[(744,547),(800,551),(860,545),(935,531),(935,600),(744,600)],curve=False);rgb=np.zeros_like(f[...,:3])+np.array([150,68,30],np.float32)
o=under(f,gone,wood,rgb);o=tidy(o);Image.fromarray(np.clip(o,0,255).astype(np.uint8)).save(OUT+'coast-gent-far.webp',quality=90,method=6,alpha_quality=92)
# --- fox: two ears and the head
b=load('coast-fox-body.webp');s=b.shape
hole=mask(s,[(281,74),(290,58),(305,42),(322,28),(323,45),(319,70),(312,100),(298,86)],curve=False);aa=(1-b[...,3]/255)*hole
b[...,:3]=b[...,:3]*(1-aa[...,None])+np.array([74,38,34])*aa[...,None];b[...,3]=np.maximum(b[...,3],hole*255*(hole>.99))
h=mask(s,[(-20,-20),(381,-20),(381,180),(358,187),(354,201),(332,221.5),(302,239.5),(277,253),(262,262.5),(249,268.5),(238,265.5),(218,258),(193,248),(163,236),(135,223.5),(108,210),(90,197.5),(82,186),(-20,180)],curve=False)
save('fox','torso','b',under(b,h,mask(s,[(136,224),(146,206),(275,206),(286,240),(277,252),(249,267),(193,247)],curve=False)))
hd=part(b,h,1)
e1=mask(s,[(118,106),(116,70),(124,28),(136,-4),(150,-2),(180,28),(200,51),(206,60),(202,69),(190,78),(172,85),(156,94),(146,101),(134,106),(125,109)],curve=False)
e2=mask(s,[(257,54),(272,38),(300,17),(326,4),(338,14),(337,60),(332,92),(326,107),(318,106),(309,98),(299,87),(288,77),(272,68),(261,62)],curve=False)
np.save('/tmp/foxhead.npy',hd);e=np.maximum(e1,e2);META.setdefault('fox',{}).update(ear1=[0,0,1,1],ear2=[0,0,1,1])   # the ears themselves: ears.py
crown=mask(s,[(119,122),(127,101),(142,82),(162,68),(185,60),(205,57),(230,56),(255,58),(278,67),(298,82),(312,101),(321,124),(300,160),(130,160)]);u=under(hd,e,crown,tint(hd,e,[((248,120,44),np.ones(s[:2],np.float32))]))
save('fox','head','b',u);noeyes('fox',hd,[(206,161),(292,161)],17.5,22)
# --- ferryman: the hood, with its ragged edge smoothed
b=load('coast-gon-body.webp');s=b.shape
a=b[...,3]/255;sm=cv2.GaussianBlur(cv2.medianBlur((a*255).astype(np.uint8),9).astype(np.float32)/255,(0,0),1.1);sm=np.clip((sm-.5)*2.2+.5,0,1)
yy,xx=np.mgrid[0:s[0],0:s[1]];z=np.clip((xx-185)/12,0,1)*np.clip((205-yy)/6,0,1);na=a*(1-z)+sm*z
c=paint(b,np.zeros(s[:2],np.float32),0);o=(na>a)&(a<.9);b[...,:3]=np.where(o[...,None],c,b[...,:3]);b[...,3]=na*255
h=mask(s,[(-20,-20),(330,-20),(330,165),(240,168),(207,176),(197.5,181),(197,191),(188,199.5),(178,202),(155,196),(130,186),(103,178.5),(84,175),(71,165),(60,150),(57,136),(-20,130)],curve=False)
save('gon','torso','b',under(b,h,mask(s,[(86,176),(94,160),(188,168),(190,190),(178,200),(130,185)],curve=False)));save('gon','head','b',part(b,h))
# --- boatman, and his dog in four parts
b=load('coast-tug-body.webp');s=b.shape
h=mask(s,[(-20,-20),(310,-20),(310,160),(246,168),(245.5,190),(241,208),(232,225),(220,240),(206,248.5),(190,254),(172,256),(150,254.5),(130,248.5),(110,237.5),(96,224.5),(86,212),(80.5,200),(79,181),(70,178),(-20,170)],curve=False)
save('tug','torso','b',under(b,h,mask(s,[(97,225),(108,205),(196,205),(198,244),(172,252),(130,245)],curve=False),tint(b,h,[((238,160,126),mask(s,[(80,190),(204,190),(204,262),(80,262)],curve=False))])))
hd=part(b,h,1);save('tug','head','b',hd);noeyes('tug',hd,[(148,131),(205,128)],17,20)
f=load('coast-tug-far.webp');s=f.shape
rail=[(1090,370),(1090,545),(1040,559),(1019,564.5),(985,569),(940,574.5),(900,579),(856,581.5)]
torso=mask(s,[(904,498),(1000,498),(1018,512),(1023,530),(1021,564),(985,569),(940,574.5),(900,579),(854,582),(846,572),(858,552),(880,530)],curve=False)
tail=mask(s,[(813,583),(818,566),(828,558),(842,560),(852,570),(856,581.5),(840,582.5)],curve=False)
dh=mask(s,[(870,360),(1090,360),(1090,470),(1060,478),(1046,486),(1032,485.5),(1021,490),(1020,498),(1014,508),(1003,514.5),(990,521),(981,524),(965,520.5),(948,514),(933,504.5),(924,500.5),(912,503),(896,499),(884,488),(870,470)],curve=False)
dog=np.maximum(torso,dh);save('tug','pup','f',part(f,dh))
fill=mask(s,[(906,504),(925,488),(1000,492),(1010,508),(985,522),(960,519),(930,506)],curve=False);t=under(part(f,dog),dh,fill)
# the dog goes on below the rail, so it can hop
o=t.copy()
for x in range(850,1019):
    c=np.where(t[:,x,3]>200)[0]
    if len(c):
        y=c[-1]-3;o[y:y+44,x]=t[y,x]
save('tug','dog','f',o)
o=part(f,tail)
save('tug','tail','f',o)
yy,xx=np.mgrid[0:s[0],0:s[1]];rl=np.interp(xx[0],[p[0] for p in rail[::-1]],[p[1] for p in rail[::-1]]);gone=np.maximum(dog,tail);gone=np.where(yy<rl[None]+1.5,grow(gone,4),np.minimum(gone,0));o=f.copy();o[...,3]*=(1-gone);o=tidy(o);Image.fromarray(np.clip(o,0,255).astype(np.uint8)).save(OUT+'coast-tug-far.webp',quality=90,method=6,alpha_quality=92)
json.dump(META,open(R+'/parts.json','w'));print(json.dumps(META))
# The positions in src/anglers.js always follow the cut.
import re
p=R+'/../../src/anglers.js';s=open(p).read()
for k,v in META.items():
    s,n=re.subn(r"(    %s: \{ body: \d+, far: \d+, ).*? \}(,?\n)"%k,lambda m:m.group(1)+", ".join("%s: %s"%(a,json.dumps(b)) for a,b in v.items())+" }"+m.group(2),s);assert n==1,k
open(p,'w').write(s)
os.system('python3 '+R+'/ears.py')
