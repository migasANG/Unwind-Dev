"""The captain as Miguel's picture has him, sitting on deck behind the rail: his cut-out (src/coast-skp-torso.webp) in two parts, so that he keeps his seat.
   python3 captainsit.py <old torso.webp> <near.webp> <out folder>     -> coast-skp-seat (his legs: they never move), coast-skp-coat (coat, arms, hands and handle:
   this leans a little from the hips), coast-skp-near2 (the rail in front of him without the scrap of sky beside its post)"""
import cv2,numpy as np,sys
t=cv2.imread(sys.argv[1],-1).astype(np.float32);near=cv2.imread(sys.argv[2],-1).astype(np.float32);out=sys.argv[3];H,W=t.shape[:2];S=6;ink=(40,10,16)
def poly(p,soft=.5,h=H,w=W):
    m=np.zeros((h*S,w*S),np.uint8);cv2.fillPoly(m,[np.round(np.array(p,np.float32)*S).astype(np.int32)],255,cv2.LINE_AA);return np.clip(cv2.GaussianBlur(cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255,(0,0),soft),0,1)
def curve(P,n=24):
    P=np.array(P,np.float32);Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[]
    for i in range(1,len(Q)-2):
        a,b,c,d=Q[i-1:i+3]
        for u in np.linspace(0,1,n,endpoint=False):o.append(.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3))
    return np.array(o+[Q[-2]])
def stroke(im,al,P,w,col,soft=.4):
    m=np.zeros((H*S,W*S),np.uint8);cv2.polylines(m,[np.round(np.array(P)*S).astype(np.int32)],False,255,int(round(w*S)),cv2.LINE_AA);a=cv2.GaussianBlur(cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255,(0,0),soft);im[:]=im*(1-a[...,None])+np.array(col,np.float32)*a[...,None];np.maximum(al,a,out=al)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
line=[(21,172.5),(40,176.5),(58,173.5),(68,168.5),(75,160),(80,151),(90,145),(104,141),(122,140.5),(147,148),(156,149.5),(163,144),(170,133),(182,126.5)]   # where the coat ends
rod=[(138,117),(149,122),(151,131),(137,151),(130,167),(113,194),(104,200),(86,193),(99,170),(112,149),(126,130)]
# --- his legs, whole: what the handle hides is filled in from both sides, and they go on a little under the coat
L=t[...,:3].copy();hole=(cv2.dilate((poly(rod,.1)>.05).astype(np.uint8),np.ones((9,9)))>0)|(poly(line+[(182,90),(0,90),(0,172)],.1)>.05)
L[:197]=cv2.inpaint(np.clip(L[:197],0,255).astype(np.uint8),(hole[:197]*255).astype(np.uint8),4,cv2.INPAINT_TELEA).astype(np.float32);L[196:]=L[195:196]
dark=np.array([30,16,36],np.float32);under=poly([(24,176),(22,160),(66,140),(90,126),(150,128),(178,118),(188,127),(170,140),(156,152),(120,146),(84,152),(66,172),(40,180)],.6)
L=L*1.22+6;L=L*(1-under[...,None])+dark*under[...,None]
A=poly(line+[(198,124.5),(212,132),(220,148),(219,H),(24,H),(24,176)]);A=np.maximum(A,under)*poly([(23,110),(218.5,110),(218.5,H),(23,H)],.5)
cv2.imwrite(out+'/coast-skp-seat.png',np.clip(np.dstack([L,A*255]),0,255).astype(np.uint8))
# --- the rest of him: no scraps of cabin, sky or rail at his back, and the ink line there that the cut had lost
back=curve([(13.5,70),(14.4,88),(14.6,104),(15.4,124),(16.6,146),(18.6,162),(22,173.5)]);c=t[...,:3].copy();a=t[...,3]/255
a=a*np.maximum(1-poly(line+[(198,118),(219,122),(242,150),(242,H),(0,H),(0,176),(21,176)],.45),poly(rod,.45))
fill=poly(np.vstack([back,[(40,173.5),(40,70)]]),.4);body=np.array([86,40,24],np.float32);o=np.clip(a,0,1)[...,None];c=np.where(fill[...,None]>.02,c*o+body*(1-o),c);a=np.maximum(a,fill)
# the lining of the collar, where sky had been cut out of it, and the scrap behind the epaulette
col=poly([(33,26),(33,16),(40,9),(46,13),(40,22),(35,29)],.5)*(1-a);o=a[...,None];c=np.where(col[...,None]>.02,c*o+np.array([196,158,170],np.float32)*(1-o),c);a=np.maximum(a,col);a*=1-poly([(0,40),(12,40),(11,47),(8.6,52),(7,58),(7.2,64),(10,69),(14,71),(14,76),(0,76)],.35)
left=np.vstack([back,[(0,173.5)],[(0,70)]]);keep=1-poly(left,.4);a=np.where(yy>66,a*keep,a)
# the gold of the rail's post was painted into the corner of his coat: coat again
gold=(xx<27)&(yy>138)&(c[...,2]>c[...,0]*.75);gold=cv2.dilate(gold.astype(np.uint8),np.ones((5,5)))*((xx<30)&(yy>134)&(yy<180)).astype(np.uint8)
c=cv2.inpaint(np.clip(c,0,255).astype(np.uint8),gold*255,5,cv2.INPAINT_TELEA).astype(np.float32);a=np.maximum(a,poly(np.vstack([back[-60:],[(40,175.5),(40,138)]]),.4))
stroke(c,a,back,2.7,ink);stroke(c,a,np.vstack([back[-3:],curve([(22,173.5),(40,177),(58,174),(68,169),(75,160.5)])]),2.5,ink)
c[200:]=0;a[200:]=0;cv2.imwrite(out+'/coast-skp-coat.png',np.clip(np.dstack([c,a*255])[:200],0,255).astype(np.uint8))
# --- the post of the rail: a clean round top
n=near;h,w=n.shape[:2];blue=(n[...,0]>n[...,2]*1.05)&(np.mgrid[0:h,0:w][1]<36)&(np.mgrid[0:h,0:w][0]<30);m=cv2.dilate(blue.astype(np.uint8),np.ones((2,2)))
yy,xx=np.mgrid[0:h,0:w];m=np.where((xx>33)&(yy<27),1,m);n[...,3]*=1-cv2.GaussianBlur(m.astype(np.float32),(0,0),.6);cv2.imwrite(out+'/coast-skp-near2.png',np.clip(n,0,255).astype(np.uint8))
