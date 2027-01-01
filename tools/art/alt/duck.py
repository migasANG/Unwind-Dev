# The duck of the alternative Spring, cut out of Miguel's picture, and her duckling: the same duck in yellow, rounder and with a bigger head (the painted ones are melted together).
#   python3 duck.py <folder with spring2.png> <folder for the picture>
import cv2,numpy as np,sys
src,out=sys.argv[1:3];a=cv2.imread(src+'/spring2.png')[1550:1670,1995:2165];K=3;c=cv2.resize(a,None,fx=K,fy=K,interpolation=cv2.INTER_CUBIC);h,w=c.shape[:2];P=lambda l:(np.array(l,np.float32)*K).astype(np.int32)
# the piece of her breast behind the duckling
hid=np.zeros((h,w),np.uint8);cv2.fillPoly(hid,[P([(127.5,78),(128,72),(122,79),(112,86),(106,92),(108,98.5),(113,96.5),(119,92),(124,86)])],1,cv2.LINE_AA)
hsv=cv2.cvtColor(c,cv2.COLOR_BGR2HSV).astype(int);H,S,V=hsv[...,0],hsv[...,1],hsv[...,2];blue=(H>88)&(H<118)&(S>70);yel=np.zeros((h,w),bool);poly=np.zeros((h,w),np.uint8);cv2.fillPoly(poly,[P([(127.6,80.5),(114,89),(113.5,95.5),(122,104),(126,119),(170,119),(170,46),(153,54),(150,74)])],1);yel=poly>0
m=((~blue)&(~yel)).astype(np.uint8);m[int(104*K):]=0;n,lab,st,_=cv2.connectedComponentsWithStats(m);m=(lab==lab[int(70*K),int(80*K)]).astype(np.uint8)
body=c.astype(np.float32);shade=np.array([232,226,224],np.float32);body[hid>0]=shade
m=m|hid;m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(9,9)));m=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(7,7)));cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);cc=max(cs,key=cv2.contourArea);m=np.zeros_like(m);cv2.drawContours(m,[cc],-1,1,-1)
soft=np.clip(cv2.GaussianBlur(m.astype(np.float32),(0,0),2.6)*1.9-.55,0,1);core=cv2.erode(m,np.ones((9,9)));k=cv2.blur(core.astype(np.float32),(21,21));inner=cv2.blur(body*core[...,None],(21,21))/np.maximum(k,1e-3)[...,None];col=np.where((core>0)[...,None],body,np.where((k>.02)[...,None],inner,body));col=np.where((hid>0)[...,None],cv2.GaussianBlur(col,(0,0),3),col)
ys,xs=np.where(soft>.02);x0,y0,x1,y1=xs.min(),ys.min(),xs.max()+1,ys.max()+1;mum=np.dstack([col,soft*255])[y0:y1,x0:x1]
# the duckling
L=mum[...,:3].mean(2)/255;hs=cv2.cvtColor(mum[...,:3].clip(0,255).astype(np.uint8),cv2.COLOR_BGR2HSV).astype(int);white=np.clip(1-hs[...,1]/90.,0,1)*np.clip((L-.45)/.2,0,1);u=np.clip((L-.84)/.15,0,1)[...,None]
yellow=np.array([44,182,246])*(1-u)+np.array([112,230,255])*u;ck=mum.copy();ck[...,:3]=mum[...,:3]*(1-white[...,None])+yellow*white[...,None]
hx,hy=110*K-x0,30*K-y0;hh,ww=ck.shape[:2]   # the middle of the head
pad=int(12*K);ckp=cv2.copyMakeBorder(ck,pad,pad,pad,pad,cv2.BORDER_CONSTANT);yy,xx=np.mgrid[0:hh+2*pad,0:ww+2*pad].astype(np.float32);hx+=pad;hy+=pad;r=np.hypot(xx-hx,yy-hy)/(36*K);f=1-.26*np.clip((1.3-r)/.9,0,1);ck=cv2.remap(ckp,(hx+(xx-hx)*f).astype(np.float32),(hy+(yy-hy)*f).astype(np.float32),cv2.INTER_LINEAR)
ck=cv2.resize(ck,None,fx=.86*.62,fy=1*.62,interpolation=cv2.INTER_AREA);ys,xs=np.where(ck[...,3]>6);ck=ck[ys.min():ys.max()+1,xs.min():xs.max()+1]
mum=cv2.resize(mum,None,fx=.84,fy=.84,interpolation=cv2.INTER_AREA);W=mum.shape[1]+6+ck.shape[1];sh=np.zeros((max(mum.shape[0],ck.shape[0]),W,4),np.float32);sh[:mum.shape[0],:mum.shape[1]]=mum;sh[:ck.shape[0],mum.shape[1]+6:]=ck
cv2.imwrite(out+'/spring-alt-duck.png',sh.clip(0,255).astype(np.uint8));print('mum',mum.shape[:2],'duckling at',mum.shape[1]+6,ck.shape[:2],'sheet',sh.shape)
