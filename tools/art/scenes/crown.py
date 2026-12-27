import cv2,numpy as np
A=cv2.imread('crown4.png'); H,W=A.shape[:2]
m=np.zeros((H,W),np.uint8)
for x,y,r in ((432,93,18),(440,78,14),(153,390,6),(694,328,16),(753,567,25),(690,781,20),(650,790,14),(686,503,34),(655,348,8)): cv2.circle(m,(x*2,y*2),r*2,255,-1)
s=cv2.resize(A,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA); A=np.where(cv2.GaussianBlur(m,(0,0),3)[...,None]>90,cv2.resize(cv2.GaussianBlur(cv2.inpaint(s,cv2.resize(m,(W//2,H//2)),9,cv2.INPAINT_TELEA),(0,0),2),(W,H)),A)
f=A.astype(int); b,g,r=f[...,0],f[...,1],f[...,2]
a=((1-np.clip((b-np.maximum(g,r)+4)/26,0,1))*255).astype(np.uint8)
yy,xx=np.mgrid[0:H,0:W]; a[(yy>2*(930-(xx/2-1150)*.45))&(xx>2300)]=0      # the cottage's roof
n,l,st,_=cv2.connectedComponentsWithStats((a>120).astype(np.uint8)); k=1+np.argmax(st[1:,4]); body=(l==k).astype(np.uint8)
c,_=cv2.findContours(body,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); full=np.zeros((H,W),np.uint8); cv2.drawContours(full,c,-1,255,-1); full=cv2.GaussianBlur(cv2.erode(full,np.ones((5,5),np.uint8)),(0,0),1.5)
# fades out above its own branches; the right-hand lobes go further down
edge=np.interp(xx[0]/2,[0,380,640,760,1100,1500],[690,690,720,860,960,960]); fade=np.clip((edge[None]-yy/2)/90,0,1); full=(full*fade).astype(np.uint8)
h2=np.zeros((H,W),np.uint8); cv2.circle(h2,(570*2,690*2),100*2,255,-1); cv2.circle(h2,(990*2,920*2),100*2,255,-1); full=(full*(1-cv2.GaussianBlur(h2,(0,0),14)/255.)).astype(np.uint8)
cv2.imwrite('crown.png',np.dstack([A,full]))
ap=A[2*545:2*720,2*860:2*1020]; h=cv2.cvtColor(ap,cv2.COLOR_BGR2HSV)
red=((h[...,0]<14)|(h[...,0]>170))&(h[...,1]>120); red=cv2.morphologyEx(red.astype(np.uint8)*255,cv2.MORPH_CLOSE,np.ones((25,25),np.uint8)); n,l,st,_=cv2.connectedComponentsWithStats(red); red=(l==1+np.argmax(st[1:,4])).astype(np.uint8)*255
cv2.imwrite('apple.png',np.dstack([ap,cv2.GaussianBlur(red,(0,0),1.5)])); print(ap.shape,cv2.boundingRect(red))
v=np.dstack([A,full]).astype(float); q=v[...,3:]/255; cv2.imwrite('chk.png',cv2.resize((v[...,:3]*q+np.array([255,0,255])*(1-q)).astype(np.uint8),(W//2,H//2)))
