# the island without its lighthouse, cottage and near fence (973x691, cut from coast-sea at 1587,432)
import cv2,numpy as np
from scipy import ndimage as N
sea=cv2.imread('/home/claude/unwind-dev/src/bg/coast-sea.webp')
X0,Y0=1587,432;I0=sea[Y0:Y0+691,X0:X0+973].copy();H,W=I0.shape[:2]
yy,xx=np.mgrid[:H,:W];GX=[0,320,345,400,460,560,650,740,800,850,920,973];GY=[493,493,491,487,485,484,485,489,493,497,505,513];gy=np.interp(np.arange(W),GX,GY)
# the fence's feet and the steps, out of the grass
B,Gc,R=[I0[...,k].astype(int) for k in range(3)]
woody=((R>Gc*1.02)&(yy>gy[None]-2)&(yy<gy[None]+14)&(xx>400)&(xx<758));woody=N.binary_dilation(woody,iterations=3)
step=(yy>gy[None]-2)&(yy<gy[None]+3)&(xx>455)&(xx<585)
I1=cv2.inpaint(I0,(woody|step).astype(np.uint8)*255,4,cv2.INPAINT_TELEA).astype(float)
I=I0.astype(float)
L=N.gaussian_filter1d(I[:,250:330].mean(1),6,axis=0);Rr=N.gaussian_filter1d(I[:,690:715].mean(1),6,axis=0);Rr[335:]=L[335:]+(Rr[300:330]-L[300:330]).mean(0)
t=np.clip((xx-290)/410,0,1)[...,None];sky=L[:,None]*(1-t)+Rr[:,None]*t;sky+=np.random.default_rng(3).normal(0,.8,(H,W,1))
m=np.zeros((H,W));m[20:520,322:726]=1;m=N.gaussian_filter(m,12);m=np.clip(m*1.3-.1,0,1);m[:,726:]=0;m[:,722:726]*=.6
m[yy>gy[None]]=0
O=I1*(1-m[...,None])+sky*m[...,None]
# the left bushes stay, without the rails in front of them
d=np.abs(I-sky).max(2);bush=(d>13)&(xx>330)&(xx<463)&(yy>428)&(yy<=gy[None]);bush=N.binary_fill_holes(N.binary_opening(bush,iterations=1))
rail=(R>Gc*.95)&(R>70)&bush;rail=N.binary_dilation(rail,iterations=2)
Ib=cv2.inpaint(I0,rail.astype(np.uint8)*255,5,cv2.INPAINT_TELEA).astype(float)
k=N.gaussian_filter(bush.astype(float),.9)[...,None];O=O*(1-k)+Ib*k
# what is left of the cottage, under bushes drawn later
h=np.zeros((H,W),np.uint8);h[372:486,716:757]=1;h[372:395,740:757]=0
O=cv2.inpaint(np.clip(O,0,255).astype(np.uint8),h*255,7,cv2.INPAINT_TELEA).astype(float)
cv2.imwrite('plate.png',np.clip(O,0,255).astype(np.uint8));cv2.imwrite('/tmp/a/plate.png',cv2.resize(np.clip(O,0,255).astype(np.uint8)[340:600,280:973],None,fx=2.4,fy=2.4))
