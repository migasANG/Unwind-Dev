# The boatman's tugboat float (Miguel's sheet of floats) and the fox's acorn, drawn large so it stays crisp.
import cv2,numpy as np,json,subprocess
from seg import seg
O='/home/claude/sk3/out/';sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
x0,y0,w,h=955,580,220,265;c=cv2.imread('i5.png')[y0:y0+h,x0:x0+w];al=np.clip(seg(c),0,1);b,g,r=[c[...,i].astype(np.float32) for i in range(3)]
yy,xx=np.mgrid[0:h,0:w];key=1-sm(b-np.maximum(r,g),35,80)
hull=np.zeros((h,w),np.uint8);cv2.fillPoly(hull,[np.array([[26,163],[60,178],[190,186],[186,205],[172,240],[150,252],[60,250],[36,220]],np.int32)],1)
a=np.maximum(sm(al,.3,.7),key*(al>.12));a=np.where((hull>0),np.maximum(a,sm(al,.08,.3)),a);a*=(yy>=7)&(yy<=252);a[(np.abs(xx-110)>95)]=0
n,l,st,_=cv2.connectedComponentsWithStats((a>.35).astype(np.uint8));k=1+np.argmax(st[1:,4]);keep=cv2.dilate((l==k).astype(np.uint8),np.ones((5,5)));a*=keep
cv2.imwrite('/tmp/v/tug0.png',np.dstack([c,(a*255).astype(np.uint8)]));ok=((a>.8)&~((b>np.maximum(r,g)+40)&(a<.97)&(hull==0))).astype(np.uint8);d,lab=cv2.distanceTransformWithLabels(1-ok,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);idx=np.zeros((lab.max()+1,2),int);Y,X=np.where(ok>0);idx[lab[Y,X]]=np.c_[Y,X];q=idx[lab];new=c[q[...,0],q[...,1]];c=np.where((ok==0)[...,None],(new*.6).astype(np.uint8),c)
a=sm(cv2.GaussianBlur(a.astype(np.float32),(0,0),.7),.15,.85);ys,xs=np.where(a>.02);X0,X1,Y0,Y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
cv2.imwrite('/tmp/v/x.png',np.dstack([c,(a*255).astype(np.uint8)])[Y0:Y1,X0:X1]);subprocess.run(['cwebp','-quiet','-q','92','-m','6','/tmp/v/x.png','-o',O+'coast-tug-float.webp'],check=True)
json.dump({'box':[int(X0)-111,int(Y0)-9,int(X1-X0),int(Y1-Y0)],'wl':int(247-9)},open('tug.json','w'));print(open('tug.json').read())
