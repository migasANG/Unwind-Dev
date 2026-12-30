import cv2,numpy as np
im=cv2.imread('pirate3.png',-1);H,W=im.shape[:2];T=680;K=1.;SH=60;TY=-850
o=np.zeros((H+T,W,4),np.float32)   # premultiplied
def M(*ps):
    m=np.zeros((H,W),np.uint8)
    for p in ps:cv2.fillPoly(m,[(np.array(p,float)*16).astype(np.int32)],255,cv2.LINE_AA,4)
    return m.astype(np.float32)/255
def pre(i):i=i.astype(np.float32).copy();i[...,:3]*=i[...,3:]/255;return i
def put(s,x,y):
    y+=T;h,w=s.shape[:2];y0=max(0,-y);x0=max(0,-x);s=s[y0:,x0:];y=max(0,y);x=max(0,x);d=o[y:y+s.shape[0],x:x+s.shape[1]];s=s[:d.shape[0],:d.shape[1]];d[:]=s+d*(1-s[...,3:]/255)
def cutp(m):i=im.copy();i[...,3]=(i[...,3]*m);return i
B=lambda x,y:((x-860)/2.458+380,y/2.458+740)
par=[B(*q) for q in[(1690,100),(1600,84),(1530,104),(1478,160),(1436,228),(1396,318),(1336,393),(1330,440),(1342,464),(1400,480),(1436,480),(1405,536),(1335,566),(1265,606),(1205,656),(1146,706),(1086,786),(1036,846),(956,896),(910,945)]]
# the parrot in green: only his red feathers change
hv=cv2.cvtColor(im[...,:3],cv2.COLOR_BGR2HSV).astype(np.float32);reg=M(par+[(402,1124),(470,1134),(560,1134),(600,1118),(660,1122),(716,1112),(742,1040),(745,985),(806,965),(806,900),(770,870),(764,840),(745,810),(700,775)])
lim=np.full((H,W),8.,np.float32);lim[930:1090,440:690]=17.
red=np.clip((lim-np.minimum(hv[...,0],180-hv[...,0]))/3,0,1)*np.clip((hv[...,1]-110)/60,0,1)*reg
g=hv.copy();g[...,0]=62+np.clip((hv[...,2]-120)/9,-4,8)*-1;g[...,1]=np.clip(hv[...,1]*.86,0,255);g[...,2]=hv[...,2]*.8
g=cv2.cvtColor(np.clip(g,0,255).astype(np.uint8),cv2.COLOR_HSV2BGR);red=red[...,None];im[...,:3]=(im[...,:3]*(1-red)+g*red).astype(np.uint8)
base=cutp(1-M([(0,0),(772,0),(772,470),(752,530),(728,590),(716,640),(712,772)]+par+[(396,1098),(360,1094),(243,1094),(243,1036),(0,1036)]))
# mast: one long post made of its own wood, with the cap on top
seg=im[228:372,244:350].copy();seg[:,96:]=(24,12,30,255);seg=cv2.resize(seg,None,fx=1,fy=2.2,interpolation=cv2.INTER_CUBIC);top=int(K*372+TY)-112
col=np.vstack([seg,seg[::-1]]*6);col=col[:1100-(top+150)];col[...,3]=np.where(col[...,3]>0,col[...,3],0);put(pre(col),244,top+150)
cap=cutp(M([(236,40),(366,40),(366,100),(352,104),(352,146),(371,150),(371,214),(352,222),(248,222),(236,214)]));put(pre(cap),0,top-48)
# lantern and its arm
L=[((x-30)*2,y*2) for x,y in[(335,120),(345,98),(365,98),(373,125),(362,142),(372,160),(396,185),(404,200),(396,210),(391,262),(396,280),(371,289),(366,299),(340,299),(331,286),(312,270),(318,258),(310,206),(304,196),(330,165),(343,150)]]
LM=M(L);le=cv2.erode(LM,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17)));LM[360:]=le[360:]
arm=[(352,96),(428,96),(430,140),(412,196),(420,210),(470,160),(560,130),(650,128),(702,160),(702,215),(684,236),(600,236),(606,190),(560,194),(500,236),(452,300),(444,352),(428,378),(428,412),(350,412)]
put(pre(cutp(np.maximum(LM,M(arm)))),0,SH)
band=cutp(M([(236,150),(371,150),(371,214),(236,214)]));b=band[146:218,232:375];b=cv2.resize(b,(212,84),interpolation=cv2.INTER_CUBIC);put(pre(b),236,398-8)
# the sail, whole again where the parrot was in front of it, smaller and up at the top
s=im.copy();sail=[(150,402),(160,374),(196,368),(300,384),(420,402),(542,428),(562,455),(550,484),(520,498),(553,540),(584,600),(607,690),(611,780),(601,856),(572,930),(545,984),(556,1000),(552,1022),(534,1036),(512,1034),(420,985),(300,952),(180,936),(30,940),(14,905),(28,872),(76,868),(110,760),(170,580),(203,450),(160,430)]
hole=(cv2.dilate(M(par+[(700,1100),(700,772)]),np.ones((23,23),np.uint8))*M(sail)>0);s[hole]=(38,26,36,255)
def fillq(p,c):cv2.fillPoly(s,[(np.array(p,float)*16).astype(np.int32)],c+(255,),cv2.LINE_AA,4)
c=im[862:944,14:112].copy();c=c[:,::-1];c=cv2.warpAffine(pre(c),cv2.getRotationMatrix2D((49,41),-21,1),(110,110),flags=cv2.INTER_CUBIC)
c=cv2.warpAffine(c,np.float32([[1,0,6],[0,1,14]]),(110,110));ys,xs=968-14,462
d=s[ys:ys+110,xs:xs+110].astype(np.float32);d[...,:3]*=d[...,3:]/255;d=c+d*(1-np.clip(c[...,3:]/255,0,1));al=np.clip(d[...,3:],0,255);s[ys:ys+110,xs:xs+110]=np.clip(np.dstack([np.where(al>1,d[...,:3]*255/np.maximum(al,1),0),al]),0,255).astype(np.uint8);CAPB=(ys,xs)
cv2.polylines(s,[(np.array([(604,800),(600,856),(572,928),(546,982)],float)*16).astype(np.int32)],False,(20,10,28,255),7,cv2.LINE_AA,4)
# no old lamp light on it, and no old post showing between sail and yards
a=M(sail);ka=np.zeros((H,W),np.float32);ka[CAPB[0]:CAPB[0]+110,CAPB[1]:CAPB[1]+110]=np.clip(c[...,3]/255,0,1);s[...,3]=(np.where(hole,255,s[...,3])*np.maximum(a,ka)).astype(np.uint8)
A=np.float32([[K,0,300*(1-K)],[0,K,0]]);put(cv2.warpAffine(pre(s),A,(W,int(H*K)+4),flags=cv2.INTER_AREA),0,TY)
put(pre(base),0,0)
a=np.clip(o[...,3:],0,255);q=np.where(a>1,o[...,:3]*255/np.maximum(a,1),0);r=np.clip(np.dstack([q,a]),0,255).astype(np.uint8)
n,l,st,_=cv2.connectedComponentsWithStats((r[...,3]>40).astype(np.uint8))
for i in range(1,n):
    if st[i,4]<1500:r[l==i]=0
cv2.imwrite('pirate4.png',r);print(r.shape,top)
