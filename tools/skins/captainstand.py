"""The captain on his feet: his cut-out (coast-skp-torso.webp, 1 December, painted sitting) with the coat closed down to its hem and two straight legs.
   python3 captainstand.py <old torso.webp> <out folder>     -> coast-skp-torso3 (coat, arms, hands, handle: this leans), coast-skp-stand (the legs: they stay where they stand)"""
import cv2,numpy as np,sys
t=cv2.imread(sys.argv[1],-1).astype(np.float32);out=sys.argv[2];H,W=t.shape[:2];H2=290;S=6
def poly(p,soft=.55,h=H2):
    m=np.zeros((h*S,W*S),np.uint8);cv2.fillPoly(m,[np.round(np.array(p,np.float32)*S).astype(np.int32)],255,cv2.LINE_AA);return np.clip(cv2.GaussianBlur(cv2.resize(m,(W,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255,(0,0),soft),0,1)
def curve(P,n=24): # a smooth line through points
    P=np.array(P,np.float32);Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[]
    for i in range(1,len(Q)-2):
        a,b,c,d=Q[i-1:i+3]
        for u in np.linspace(0,1,n,endpoint=False):o.append(.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3))
    return np.array(o+[Q[-2]])
def stroke(im,P,w,col,al=1.,soft=.45):
    m=np.zeros((H2*S,W*S),np.uint8);cv2.polylines(m,[np.round(np.array(P)*S).astype(np.int32)],False,255,int(round(w*S)),cv2.LINE_AA);a=cv2.GaussianBlur(cv2.resize(m,(W,H2),interpolation=cv2.INTER_AREA).astype(np.float32)/255,(0,0),soft)[...,None]*al;im[:]=im*(1-a)+np.array(col,np.float32)*a;return a[...,0]
pad=np.zeros((H2,W,4),np.float32);pad[:H]=t;yy,xx=np.mgrid[0:H2,0:W].astype(np.float32);ink=(40,10,16)
line=[(21,172.5),(40,176.5),(58,173.5),(68,168.5),(75,160),(80,151),(90,145),(104,141),(122,140.5),(147,148),(156,149.5),(163,144),(170,133),(182,126.5)]
rod=[(138,117),(149,122),(151,131),(137,151),(130,167),(113,194),(104,200),(86,193),(99,170),(112,149),(126,130)]
# --- the coat: what was painted of it, and under that the rest of its skirt, down to a hem that runs round him
left=curve([(18,118),(17,140),(19,162),(23,184)]);hem=curve([(23,184),(52,191),(88,193),(128,191),(158,186),(176,180)]);right=curve([(176,180),(180,160),(180,140),(178,112)])
skirt=np.vstack([left,hem,right]);a=poly(skirt);u=np.clip((xx-18)/160,0,1);lit=np.clip((np.exp(-((u-.42)/.24)**2)*.62+.1)*np.clip((yy-128)/34,.18,1)-.3*np.clip((yy-170)/24,0,1),0,1)
col=np.array([80,34,20],np.float32)*(1-lit[...,None])+np.array([142,86,56],np.float32)*lit[...,None]
stroke(col,curve([(128,140),(126,165),(127,192)]),2.,ink,.85)                                  # where it closes
stroke(col,curve([(58,150),(54,172),(53,190)]),1.3,(58,26,16),.55);stroke(col,curve([(156,150),(160,168),(160,186)]),1.3,(58,26,16),.6);stroke(col,curve([(92,158),(90,176),(91,192)]),1.1,(58,26,16),.35)
stroke(col,hem-[0,3.2],2.1,(46,140,205),.95)                                                  # its gold braid, as on the corner that was there
stroke(col,skirt,3.,ink)
E=np.dstack([col,a*255])
old=pad.copy();keep=np.maximum(1-poly(line+[(198,118),(219,122),(242,150),(242,290),(0,290),(0,160),(21,172)],.5),poly(rod,.5));old[...,3]*=keep;old[197:]=0
# the old corner of the hem, painted for somebody sitting, goes under the new one
old[...,3]*=np.where((xx<60)&(yy>112),np.clip((150-yy)/34,0,1),1)**.8;crease=(old[...,2]>old[...,0]*.8)&(xx<92)&(yy>140);old[...,3]*=1-cv2.GaussianBlur(cv2.dilate(crease.astype(np.uint8),np.ones((3,3)))*1.,(0,0),.7)*(1-poly(rod,.3))*1.;edge=poly([(0,112),(16.5,112),(15,150),(0,150)],.4);old[...,3]*=1-edge
fade=np.clip((168-yy)/16,0,1)*(1-poly(rod,.5))+poly(rod,.5);old[...,3]*=np.where(yy>150,fade,1)
b=old[...,3:]/255;ea=E[...,3:]/255;oa=b+ea*(1-b);rgb=(old[...,:3]*b+E[...,:3]*ea*(1-b))/np.maximum(oa,1e-4);rgb=rgb.copy();al=stroke(rgb,curve([(14.6,88),(14.8,104),(15.8,124),(18,146),(20,166),(23,184)]),2.8,ink);oa=np.maximum(oa[...,0],al)[...,None];up=np.dstack([rgb,oa[...,0]*255])[:206];cv2.imwrite(out+'/coast-skp-torso3.png',np.clip(up,0,255).astype(np.uint8))
# --- the legs: straight, a little apart, the nearer one in front
L=np.zeros((H2,W,3),np.float32);A=np.zeros((H2,W),np.float32)
for P,k in ((np.vstack([curve([(104,170),(106,215),(108,289)]),curve([(150,289),(154,215),(160,170)])]),.82),(np.vstack([curve([(44,170),(48,215),(52,289)]),curve([(97,289),(103,215),(110,170)])]),1.)):
    m=poly(P);x0,x1=P[:,0].min(),P[:,0].max();v=(xx-x0)/(x1-x0);lit=np.clip(np.exp(-((v-.4)/.24)**2),0,1);c=(np.array([30,20,46],np.float32)*(1-lit[...,None])+np.array([44,44,92],np.float32)*lit[...,None])*k;c*=1-.35*np.clip((206-yy)/26,0,1)[...,None]
    stroke(c,np.array([((x0+x1)/2+2,172),((x0+x1)/2+1,289)]),1.2,(20,12,30),.5);a=m[...,None];L=L*(1-a)+c*a;e=np.zeros_like(L);al=stroke(e,P,2.6,(1,1,1));al=al[...,None];L=L*(1-al)+np.array(ink,np.float32)*al;A=np.maximum(A,np.maximum(m,al[...,0]))
# black boots on the deck, toes towards the sea
cutoff=np.clip((238-yy)/1.2,0,1);A*=cutoff
for x0,k in ((104,.85),(46,1.)):
    P=np.vstack([curve([(x0+1,229),(x0-1,240),(x0,247.5)]),curve([(x0,247.5),(x0+34,248.5),(x0+66,247.5)]),curve([(x0+66,247.5),(x0+67,241),(x0+58,236.5),(x0+53,229)])]);m=poly(P);v=np.clip((xx-x0)/66,0,1)
    lit=np.clip(np.exp(-((v-.42)/.2)**2)*np.clip((244-yy)/12,0,1),0,1);c=np.array([26,16,22],np.float32)*(1-lit[...,None])+np.array([92,66,72],np.float32)*lit[...,None]*k+np.array([26,16,22],np.float32)*lit[...,None]*(1-k);a=m[...,None];L=L*(1-a)+c*a
    stroke(L,[(x0+1,246),(x0+65,246)],1.6,(60,84,128),.8);e=np.zeros_like(L);al=stroke(e,np.vstack([P,P[:1]]),2.4,(1,1,1))[...,None];L=L*(1-al)+np.array((24,10,14),np.float32)*al;A=np.maximum(A,np.maximum(m,al[...,0]))
A[:172]=0;A=A[:254];L=L[:254];cv2.imwrite(out+'/coast-skp-stand.png',np.clip(np.dstack([L,A*255]),0,255).astype(np.uint8))
