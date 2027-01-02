# the island without its lighthouse, made whole: bushes carried on where the lighthouse and the cottage stood
import cv2,numpy as np
from scipy import ndimage as N
P=cv2.imread('/home/claude/skins3/plate.png').astype(float);H,W=P.shape[:2];yy,xx=np.mgrid[:H,:W]
GX=[0,320,345,400,460,560,650,740,800,850,920,973];GY=[493,493,491,487,485,484,485,489,493,497,505,513];gy=np.interp(np.arange(W),GX,GY)
B,G,R=P[...,0],P[...,1],P[...,2]
def bushmask(x0,x1,y0):
    m=(G>B*.62)&(xx>=x0)&(xx<x1)&(yy>y0)&(yy<=gy[None]);m=N.binary_closing(m,iterations=2);m=N.binary_fill_holes(m);l,k=N.label(m);s=N.sum(m,l,range(1,k+1));return l==1+np.argmax(s)
rail=(R>G*.98)&(R>50)&(yy>430)&(yy<=gy[None]+1)&(xx>735);rail=N.binary_dilation(rail,iterations=3)
I=cv2.inpaint(P.astype(np.uint8),rail.astype(np.uint8)*255,6,cv2.INPAINT_TELEA).astype(float)
O=P.copy()
# the broken bit of cloud and bush between the two
sk=P[:,690:700].mean(1);mm=((xx>=700)&(xx<742)&(yy>330)&(yy<=gy[None])).astype(float);mm=N.gaussian_filter(mm,2)*(yy<=gy[None])
O=O*(1-mm[...,None])+np.repeat(sk[:,None],W,1)*mm[...,None]
def stamp(mask,src,dx,dy,flip=None,dark=1.):
    global O
    a=N.gaussian_filter(mask.astype(float),.8);S=src*dark
    if flip is not None:a=a[:,::-1];S=S[:,::-1];dx=dx+(2*flip-(W-1))
    M=np.float32([[1,0,dx],[0,1,dy]]);a=cv2.warpAffine(a,M,(W,H));S=cv2.warpAffine(S,M,(W,H),borderMode=cv2.BORDER_REPLICATE);a=a*(yy<=gy[None]);O=O*(1-a[...,None])+S*a[...,None]
big=bushmask(800,973,350);mid=bushmask(741,973,350)&(xx<945)
lft=bushmask(385,458,425)
# keep what was there on top
top=(mid|((xx>=741)&(G>B*.62)&(yy>350)&(yy<=gy[None])))
# the cloud's round end, which the cottage's roof hid
cl=np.median(P[:,748:756],axis=1);lobe=((xx-756)**2/41.**2+(yy-398)**2/40.**2<1)|((yy>398)&(xx>716)&(xx<760)&(yy<440));lobe=lobe&(xx<762);c0=cl[364:372].mean(0);c1=cl[392:400].mean(0);t=np.clip((yy-360)/50.,0,1)[...,None];k=N.gaussian_filter(lobe.astype(float),.8)[...,None];k=np.where(xx[...,None]>748,k*np.clip((762-xx[...,None])/14.,0,1),k);O=O*(1-k)+(c0*(1-t)+c1*t)*k
k=N.gaussian_filter((top&(xx>=744)).astype(float),.8)[...,None];O=O*(1-k)+P*k
k=N.gaussian_filter((lft|((xx<440)&(yy>425)&(yy<=gy[None]))).astype(float),.8)[...,None];k=k*(xx<456)[...,None];O=O*(1-k)+P*k
stamp(big&(xx<948),I,-238,66,dark=.9)
stamp(big&(xx<948),I,-158,44,dark=.97)
stamp(lft,I,2,8,flip=458,dark=.95)
stamp(lft,I,62,16,dark=.92)
# the old fence starts at its first whole post
f=((xx>738)&(xx<757)&(yy>455)&(yy<=gy[None]+2)&(O[...,2]>O[...,1]*.8));f=N.binary_dilation(f,iterations=2);O=cv2.inpaint(np.clip(O,0,255).astype(np.uint8),f.astype(np.uint8)*255,5,cv2.INPAINT_TELEA).astype(float)
cv2.imwrite('bare.png',np.clip(O,0,255).astype(np.uint8));cv2.imwrite('/tmp/a/bare.png',cv2.resize(np.clip(O,0,255).astype(np.uint8)[300:600,250:973],None,fx=2,fy=2))
