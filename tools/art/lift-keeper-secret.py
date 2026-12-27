import cv2,numpy as np
im=cv2.imread('/tmp/v/chart.png').astype(np.uint8)
at=cv2.imread('/home/claude/unwind-dev/src/bg/keeper-pieces-2.webp',cv2.IMREAD_UNCHANGED)
def lift(x0,y0,x1,y1,W,polys):
    r=im[y0:y1,x0:x1].copy(); g=cv2.cvtColor(r,cv2.COLOR_BGR2GRAY)
    base=cv2.medianBlur(g,61); ink=((base.astype(int)-g)>20).astype(np.uint8)
    hsv=cv2.cvtColor(r,cv2.COLOR_BGR2HSV); red=((r[:,:,2].astype(int)-r[:,:,1])>105)&(r[:,:,1]<90); ink|=red.astype(np.uint8)
    # fill the whole outline, so nothing of the drawing is left inside
    m=cv2.dilate(ink,np.ones((9,9),np.uint8)); m[W-y0:]=0
    keep=np.zeros_like(m)
    for q in polys: cv2.fillPoly(keep,[(np.array(q)*1.18).astype(np.int32)],1)
    m*=keep
    n,l,st,_=cv2.connectedComponentsWithStats(m); 
    for i in range(1,n):
        if st[i,4]<900: m[l==i]=0
    small=cv2.resize(r,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA); ms=(cv2.resize(m,(small.shape[1],small.shape[0]),interpolation=cv2.INTER_AREA)>0).astype(np.uint8)
    p=cv2.inpaint(small,ms,7,cv2.INPAINT_TELEA); p=cv2.GaussianBlur(p,(0,0),5); p=cv2.resize(p,(r.shape[1],r.shape[0]),interpolation=cv2.INTER_CUBIC).astype(np.float32)
    # paper grain, borrowed from an empty bit of the same chart
    gr=im[1100:1190,560:760].astype(np.float32); gr=gr-cv2.GaussianBlur(gr,(0,0),8); gr=np.tile(np.block([[[gr],[gr[:,::-1]]],[[gr[::-1]],[gr[::-1,::-1]]]]) if 0 else np.vstack([np.hstack([gr,gr[:,::-1]]),np.hstack([gr[::-1],gr[::-1,::-1]])]),(6,4,1))[:r.shape[0],:r.shape[1]]
    p=p+gr*.8
    soft=cv2.GaussianBlur(m.astype(np.float32),(0,0),3)[:,:,None]; soft=np.maximum(soft,m[:,:,None].astype(np.float32)); soft[W-y0:]=0
    patch=np.clip(p*soft+r*(1-soft),0,255)
    # the ink itself: what the drawing takes away from the paper
    a=np.max((patch-r)/np.maximum(patch,1),axis=2); a=np.clip((a-.05)*1.25,0,1)*(m>0); a[W-y0:]=0
    col=np.where(a[:,:,None]>.02,(r-(1-a[:,:,None])*patch)/np.maximum(a[:,:,None],.02),40); col=np.clip(col,0,255)
    return patch.astype(np.uint8),np.dstack([col,a*255]).astype(np.uint8)
S=lift(236,552,826,980,966,[[(6,248),(50,236),(70,180),(78,112),(112,78),(150,82),(182,44),(212,8),(290,12),(288,66),(366,70),(368,140),(492,212),(488,232),(424,278),(420,300),(372,364),(36,364),(8,268)]])
E=lift(262,1440,782,1660,1634,[[(24,186),(26,120),(60,84),(100,84),(134,120),(138,186)],[(148,186),(152,120),(182,85),(218,85),(250,120),(256,186)],[(257,186),(257,108),(294,42),(340,8),(396,16),(434,34),(434,68),(396,82),(340,80),(300,124),(298,186)]])
cv2.imwrite('/tmp/v/sp.png',S[0]);cv2.imwrite('/tmp/v/si.png',S[1]);cv2.imwrite('/tmp/v/ep.png',E[0]);cv2.imwrite('/tmp/v/ei.png',E[1])

H=np.zeros((652,1184,4),np.uint8)
for (p,i),y in ((S,0),(E,430)):
    h,w=p.shape[:2]; H[y:y+h,0:w]=np.dstack([p,np.full((h,w),255,np.uint8)]); H[y:y+h,592:592+w]=i
cv2.imwrite('/tmp/v/secret.png',H); print(S[0].shape,E[0].shape)
