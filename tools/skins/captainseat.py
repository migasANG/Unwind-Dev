"""The captain sits on a barrel: his cut-out (coast-skp-torso.webp, 1 December) in three parts, so that only what bends moves.
   python3 captainseat.py <old torso.webp> <out folder>     -> coast-skp-torso2 (coat, arms, the hands and the handle), coast-skp-legs. The barrel is drawn (src/anglers.js)."""
import cv2,numpy as np,sys
t=cv2.imread(sys.argv[1],-1).astype(np.float32);out=sys.argv[2];H,W=t.shape[:2];H2=262;S=4
def poly(p,soft=.6,h=H2):
    m=np.zeros((h*S,W*S),np.uint8);cv2.fillPoly(m,[np.round(np.array(p,np.float32)*S).astype(np.int32)],255);return np.clip(cv2.GaussianBlur(cv2.resize(m,(W,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255,(0,0),soft)*1.0,0,1)
pad=np.zeros((H2,W,4),np.float32);pad[:H]=t
line=[(21,172.5),(40,176.5),(58,173.5),(68,168.5),(75,160),(80,151),(90,145),(104,141),(122,140.5),(147,148),(156,149.5),(163,144),(170,133),(182,126.5)]   # where the coat ends
legs=poly(line+[(198,124.5),(212,132),(220,148),(219,262),(21,262)])
rod=[(138,117),(149,122),(151,131),(137,151),(130,167),(113,194),(104,200),(86,193),(99,170),(112,149),(126,130)]
# The legs, whole: what the handle hides is filled in from both sides of it, and behind the coat there is a little more of them.
L=pad[...,:3].copy();hole=(poly(rod,.1)>.05);hole|=(poly(line+[(182,90),(0,90),(0,172)],.1)>.05);hole[H-24:]=True
img=np.clip(L,0,255).astype(np.uint8);base=cv2.inpaint(img[:196],(hole[:196]*255).astype(np.uint8),4,cv2.INPAINT_TELEA).astype(np.float32);L[:196]=base
L[np.repeat((poly([(20,172)]+line+[(182,118),(150,128),(100,128),(66,144),(20,160)],.1)>.3)[...,None],3,2)]=0
dark=np.array([24,16,40],np.float32);under=poly([(20,176),(20,160),(66,146),(90,132),(150,134),(176,122),(186,128),(170,140),(156,152),(120,146),(84,152),(66,172),(40,180)],.5)[...,None];L=L*(1-under)+dark*under
# the shins go straight down from the knees
for x in range(W):
    r=186 if x<150 else 177;L[r:,x]=L[r-3:r,x].mean(0)
k=np.linspace(1,.62,H2-180)[:,None,None];L[180:]=L[180:]*k
ink=np.array([20,12,30],np.float32)
for x,w in((79,2.2),(149,2.4),(178,2.0),(217,2.0)):
    a=np.clip(1-np.abs(np.arange(W)-x)/w,0,1)[None,:,None]*np.clip((np.arange(H2)-172)/10,0,1)[:,None,None];L=L*(1-a)+ink*a
shape=np.maximum(np.maximum(legs,under[...,0]),0);cut=poly([(21,120),(21,176),(27,190),(40,194),(77,195),(77,262),(150,262),(151,186),(176,182),(176,262),(219,262),(219,150),(212,131),(198,124),(182,118),(100,118)],.5)*poly([(0,0),(216.5,0),(216.5,262),(0,262)],.4);A=np.minimum(shape,cut)*255
legsim=np.dstack([np.clip(L,0,255),A]).astype(np.uint8);cv2.imwrite(out+'/coast-skp-legs.png',legsim)
# The rest of him: the coat, and over the legs only the handle of the rod.
up=pad.copy();keep=np.maximum(1-poly(line+[(198,118),(219,122),(242,150),(242,262),(0,262),(0,176),(21,176)],.5),poly(rod,.5));up[...,3]*=np.clip(keep,0,1)
# its lower end, which was never painted further than the rail
up[196:]=0;cv2.imwrite(out+'/coast-skp-torso2.png',np.clip(up[:200],0,255).astype(np.uint8))
