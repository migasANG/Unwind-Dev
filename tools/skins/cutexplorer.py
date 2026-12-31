# The explorer penguin of the igloo, from Miguel's sheet of six ("Explorer Penguin"): his picture, four times as large (next/igloo/explorer-4x.png, made
# from explorer.png by Real-ESRGAN's small network for drawings), cut into head, body and two wings, with a patch of face for when his eyes are shut.
#   python3 tools/skins/cutexplorer.py      writes src/bg/coast-exp-*.webp and prints the boxes for src/anglers.js
import cv2,numpy as np,os,json
R=os.path.dirname(os.path.abspath(__file__));b=cv2.imread(R+'/next/igloo/explorer-4x.png')[:,:,:3];h,w=b.shape[:2];D=512/950;OUT=R+'/../../src/bg/coast-exp-';P=lambda l:[(x*D,y*D) for x,y in l]
hsv=cv2.cvtColor(b,cv2.COLOR_BGR2HSV);V=hsv[...,2].astype(int);yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
# the fishing line that crosses his sleeve goes
m=np.zeros((h,w),np.uint8);cv2.line(m,(int(152*D),int(585*D)),(int(166*D),int(815*D)),255,9);b=cv2.inpaint(b,m,5,cv2.INPAINT_TELEA);V=cv2.cvtColor(b,cv2.COLOR_BGR2HSV)[...,2].astype(int)
# him: everything the background cannot reach without crossing his dark outline
dark=(V<112).astype(np.uint8);dark=cv2.morphologyEx(dark,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8));free=1-dark;k=free.copy();ff=np.zeros((h+2,w+2),np.uint8)
for p in [(3,3),(w//2,3),(w//2,h-20),(3,h-60),(int(330*1),int(60*1))]:
    if k[p[1],p[0]]==1: cv2.floodFill(k,ff,p,2)
for p in P([(60,420),(110,560),(100,700),(100,850),(200,860),(300,970),(480,970),(700,960),(830,850),(840,700),(780,540),(860,540),(720,120),(200,150),(180,300)]):
    p=(int(p[0]),int(p[1]))
    if k[p[1],p[0]]==1: cv2.floodFill(k,ff,p,2)
fg=(k!=2).astype(np.uint8);hull=np.zeros((h,w),np.uint8);cv2.fillPoly(hull,[np.int32(P([(180,200),(260,110),(480,85),(700,130),(725,300),(755,520),(735,560),(810,660),(815,790),(760,820),(715,860),(725,930),(600,960),(400,935),(330,960),(225,935),(225,850),(150,825),(112,780),(118,680),(180,580),(195,540),(165,500)]))],1);fg&=hull
n,lab,st,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(fg,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9))));fg=(lab==1+np.argmax(st[1:,4])).astype(np.uint8);cv2.fillPoly(fg,[np.int32(P([(222,570),(196,584),(172,612),(150,652),(134,700),(128,745),(130,778),(150,806),(200,816),(246,818),(262,700),(262,600)]))],1);c,_=cv2.findContours(fg,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);fg[:]=0;cv2.drawContours(fg,c,-1,1,-1)
s=cv2.GaussianBlur(fg.astype(np.float32),(0,0),3.2);dist=cv2.distanceTransform((s>.5).astype(np.uint8),cv2.DIST_L2,5);A=np.clip((dist-1.2)/1.6,0,1)
core=dist>4;_,lb=cv2.distanceTransformWithLabels((~core).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);ys,xs=np.where(core);tab=np.zeros((lb.max()+1,3),np.float32);tab[lb[ys,xs]]=b[ys,xs];col=np.where(core[...,None],b,tab[lb]).astype(np.float32)
def curve(p):
    q=np.array(p,np.float32);n=len(q);o=[]
    for i in range(n):
        a,b2,d,e=q[i-1],q[i],q[(i+1)%n],q[(i+2)%n]
        for t in np.linspace(0,1,12,endpoint=False): o.append(.5*((2*b2)+(d-a)*t+(2*a-5*b2+4*d-e)*t*t+(3*b2-a-3*d+e)*t**3))
    return np.array(o)
def poly(p,soft=.8): m=np.zeros((h*4,w*4),np.uint8);cv2.fillPoly(m,[np.int32(curve(p)*4)],255);return cv2.GaussianBlur(cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255,(0,0),soft)
# the collar's upper edge parts head and body
e=np.array(P([(150,508),(214,512),(240,532),(300,552),(390,565),(480,569),(570,563),(650,545),(690,524),(712,512),(800,506)]));edge=np.interp(np.arange(w),e[:,0],e[:,1])[None];below=np.clip(yy-edge+.5,0,1)
WL=P([(240,566),(196,580),(158,628),(130,696),(124,765),(146,810),(200,822),(248,822),(256,770),(262,700),(268,620)]);WR=P([(690,570),(730,590),(775,650),(800,720),(797,775),(770,803),(735,798),(712,765),(690,690),(664,612)])
wl,wr=[poly(q)*A*below for q in(WL,WR)]
# under the wings: his blue side goes on up to the collar, with the same dark line around it
body=col.copy();ba=A*below;under=np.maximum(wl,wr);side=np.zeros((h*4,w*4,4),np.uint8)
for q,mir in((P([(262,560),(238,575),(226,640),(219,720),(217,800),(240,850),(300,850),(300,560)]),0),(P([(660,560),(690,575),(702,640),(710,720),(712,800),(700,850),(640,850),(640,560)]),1)):
    c4=np.int32(curve(q)*4);cv2.fillPoly(side,[c4],(118,62,38,255));cv2.polylines(side,[c4],True,(42,22,30,255),14)
side=cv2.resize(side,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32);sa=side[...,3]/255;hole=cv2.GaussianBlur((cv2.dilate((under>.02).astype(np.uint8),np.ones((5,5),np.uint8))).astype(np.float32),(0,0),1)
keep=np.clip(1-hole,0,1)*ba;body=np.where((keep>.5)[...,None],col,side[...,:3]);ba=np.clip(keep+sa*hole*below,0,1)
body=col*keep[...,None]/np.maximum(ba,1e-3)[...,None]+side[...,:3]*(np.clip(ba-keep,0,1)/np.maximum(ba,1e-3))[...,None]
# the head goes on a little way down behind the collar
head=col.copy();ha=A*(1-below);dn=np.clip(1-(yy-edge)/(44*D),0,1)*below*((xx>262*D)&(xx<672*D));head=np.where((below>.5)[...,None],np.array((120,58,42),np.float32),head);ha=np.maximum(ha,np.clip(dn*3,0,1))
# his face without eyes
em=np.zeros((h,w),np.uint8)
for x in(384,573): cv2.ellipse(em,(int(x*D),int(412*D)),(int(45*D),int(53*D)),0,0,360,255,-1)
face=cv2.inpaint(b,em,7,cv2.INPAINT_TELEA);face=cv2.GaussianBlur(face,(0,0),9).astype(np.float32);la=cv2.GaussianBlur((cv2.erode(em,np.ones((3,3),np.uint8))>0).astype(np.float32),(0,0),1.6)
meta={}
def save(name,c,a,sc=.78):
    ys,xs=np.where(a>.004);x0,x1,y0,y1=max(0,xs.min()-4),min(w,xs.max()+5),max(0,ys.min()-4),min(h,ys.max()+5);q=a[y0:y1,x0:x1,None];sz=(round((x1-x0)*sc),round((y1-y0)*sc));p=cv2.resize(np.dstack([c[y0:y1,x0:x1]*q,q*255]).astype(np.float32),sz,interpolation=cv2.INTER_AREA);al=p[...,3:]/255;p[...,:3]=np.where(al>0,p[...,:3]/np.maximum(al,1e-3),0)
    cv2.imwrite(OUT+name+'.webp',np.clip(p,0,255).round().astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,92]);meta[name]=[int(x0),int(y0),int(x1-x0),int(y1-y0)]
save('body',body,ba);save('head',head,ha);save('wingl',col,wl);save('wingr',col,wr);save('lids',face,la)
ys,xs=np.where(A>.5);print(json.dumps(meta),'whole',xs.min(),ys.min(),xs.max(),ys.max())
# a look at him: at rest, head tilted, wings up
def comp(rh,rl,rr,lid):
    o=np.full((h,w,3),(205,170,150),np.float32)
    def put(c,a,piv,ang):
        nonlocal o;M=cv2.getRotationMatrix2D((piv[0]*D,piv[1]*D),-ang,1);q=cv2.warpAffine(np.dstack([c*a[...,None],a]).astype(np.float32),M,(w,h));o=o*(1-q[...,3:])+q[...,:3]
    put(head,ha,(480,600),rh)
    if lid: put(face,la,(480,600),rh)
    put(body,ba,(0,0),0);put(col,wl,(236,592),rl);put(col,wr,(690,598),rr);return o
cv2.imwrite('/tmp/v/m.png',np.hstack([comp(0,0,0,0),comp(9,25,-25,0),comp(-9,95,-20,1),comp(0,120,-120,1)]))
