# The river of the alternative Spring, worked out from the finished picture (spring-alt-landscape.png, 2560 x 1440): which spots are water and how far the bank or
# the nearest rock is, which way the water runs there and how fast, its plain colour without the painted streaks, and the ways things float down it.
# Prints what src/weather.js (WATER, FLOW, TINT) and src/photo-scenes.js (FLOATS) hold.   python3 river.py <folder with the picture>
import cv2,numpy as np,base64,sys
D=sys.argv[1];b=cv2.imread(D+'/spring-alt-landscape.png');BX,BY,BW,BH=1024,1040,1168,400;X0,Y0=960,1040;c=b[Y0:,X0:2260]
hsv=cv2.cvtColor(c,cv2.COLOR_BGR2HSV).astype(int);H,S,V=hsv[...,0],hsv[...,1],hsv[...,2];w=((H>95)&(H<112)&(S>110)&(V>165)).astype(np.uint8);w=cv2.morphologyEx(w,cv2.MORPH_OPEN,np.ones((3,3)))
n,lab,st,_=cv2.connectedComponentsWithStats(w);m=(lab==1+np.argmax(st[1:,4])).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(9,9)))
cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);m3=np.zeros_like(m);cv2.drawContours(m3,[max(cs,key=cv2.contourArea)],-1,1,-1);m3=(cv2.GaussianBlur(m3.astype(np.float32),(0,0),1.6)>.5).astype(np.uint8)
q=m3[BY-Y0:,BX-X0:BX-X0+BW]
# below the picture the river goes on the way it was going; and behind the leaves on the right it is as wide as above them
q=np.hstack([q,np.zeros((q.shape[0],240),np.uint8)]);E=80;ext=np.zeros((E,q.shape[1]),np.uint8);r=np.where(q[-1])[0];
for i in range(E): ext[i,r.min()+int(.6*i):r.max()+int(1.6*i)]=1
pad=np.vstack([q,ext]);H,W=pad.shape;d=cv2.distanceTransform(np.vstack([np.zeros((1,W),np.uint8),pad])[1:],cv2.DIST_L2,5)[:BH,:BW]
# the leaves on the right are not a bank: no foam there
leaf=(np.arange(BW)[None]+BX>2085)&(np.arange(BH)[:,None]+BY>1282);d=np.where(leaf,np.maximum(d,24),d)
soft=np.clip(cv2.GaussianBlur(pad.astype(np.float32),(0,0),1.1)[:BH,:BW]*1.6-.45,0,1);im=np.dstack([np.zeros_like(soft),np.clip(d/32,0,1)*255,soft*255]).round().astype(np.uint8)   # R: water, G: how far the shore is
ok,e=cv2.imencode('.webp',cv2.resize(im,(BW//2,BH//2),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,70]);open(D+'/water.txt','w').write(base64.b64encode(e.tobytes()).decode());print('water',len(e))
# its colour, without the streaks
g=b[BY:BY+BH,BX:BX+BW].astype(np.float32);mm=cv2.erode(m3[BY-Y0:,BX-X0:BX-X0+BW],np.ones((5,5))).astype(np.float32);k=cv2.GaussianBlur(mm,(0,0),42);t=cv2.GaussianBlur(g*mm[...,None],(0,0),42)/np.maximum(k,1e-4)[...,None]
for i in range(6): t=np.where((k>.004)[...,None],t,cv2.GaussianBlur(t,(0,0),60))
t=cv2.resize(t,(36,12),interpolation=cv2.INTER_AREA).clip(0,255).astype(np.uint8);open(D+'/tint.txt','w').write(base64.b64encode(t[...,::-1].tobytes()).decode());print('tint',t.nbytes,t[0,8].tolist(),t[-1,24].tolist())
# which way it runs: the left bank is 0, the right one 1, and the water lies smoothly between them
S=4;h,w=H//S,W//S;c=(cv2.resize(pad.astype(np.float32),(w,h),interpolation=cv2.INTER_AREA)>.5);n,lab,st,_=cv2.connectedComponentsWithStats(c.astype(np.uint8));c=lab==1+np.argmax(st[1:,4])
dry=(~c).astype(np.uint8);top=np.where(c.any(1))[0].min();dry[:top+1]=0;n2,l2,st2,_=cv2.connectedComponentsWithStats(dry,connectivity=4);L=l2==l2[h-1,0];R=l2==l2[h-1,w-1];print('banks',L.sum(),R.sum(),l2[h-1,0]!=l2[h-1,w-1])
psi=np.where(R,1.,np.where(L,0.,.5));known=np.pad(c|L|R,1,mode='constant',constant_values=False)
for it in range(12000):
    p=np.pad(psi,1,mode='edge');a=np.zeros_like(psi);k=np.zeros_like(psi)
    for dy,dx in((0,1),(2,1),(1,0),(1,2)): kn=known[dy:dy+h,dx:dx+w];a+=p[dy:dy+h,dx:dx+w]*kn;k+=kn
    psi=np.where(c,a/np.maximum(k,1),psi)
gy,gx=np.gradient(psi);vx,vy=gy.copy(),-gx.copy()
if (vy*c)[-16:].sum()<0: vx,vy=-vx,-vy
mag=np.hypot(vx,vy)
def bl(a,s): k=cv2.GaussianBlur(c.astype(np.float32),(0,0),s);return cv2.GaussianBlur((a*c).astype(np.float32),(0,0),s)/np.maximum(k,1e-4)
sp=np.clip(mag/bl(mag,11),.1,1.3);ux,uy=vx/np.maximum(mag,1e-6),vy/np.maximum(mag,1e-6);fx,fy=bl(ux*sp,1.6),bl(uy*sp,1.6);fx=np.where(c,fx,bl(ux*sp,3));fy=np.where(c,fy,bl(uy*sp,3))
GW,GH=73,25;small=lambda a:cv2.resize(a[:BH//S,:BW//S].astype(np.float32),(GW,GH),interpolation=cv2.INTER_AREA);fx,fy=np.nan_to_num(fx),np.nan_to_num(fy);by=np.clip(np.round(np.dstack([small(fx),small(fy)])/1.4*127+128),0,255).astype(np.uint8);open(D+'/flow.txt','w').write(base64.b64encode(by.tobytes()).decode());print('flow',by.nbytes)
v=b[BY:,BX:BX+BW].copy()
for yy in range(0,BH//S,5):
    for xx in range(0,BW//S,6):
        if c[yy,xx]: p=(xx*S+2,yy*S+2);cv2.arrowedLine(v,p,(int(p[0]+fx[yy,xx]*18),int(p[1]+fy[yy,xx]*18)),(0,0,160),1,cv2.LINE_AA,tipLength=.35)
cv2.imwrite(D+'/check-flow.png',v)
# where things float: followed down the river at the speed the picture of the water moves at (size and speed as in src/weather.js)
size=lambda y:.2+np.clip((y-12)/390*.86,0,1);at=lambda a,x,y:float(cv2.remap(a.astype(np.float32),np.float32([[x/S-.5]]),np.float32([[y/S-.5]]),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)[0,0]);dist=cv2.distanceTransform(pad,cv2.DIST_L2,5);out=[]
for x in (246,258,271):
    y=40.;t=0;P=[(x,y)]
    while y<470 and t<300: a1,b1=at(fx,x,y),at(fy,x,y);l=max(np.hypot(a1,b1),.05);s=size(y)*(50+(30-50)*abs(b1)/l);x+=a1*s*.05;y+=b1*s*.05;t+=.05;P.append((x,y))
    k=[P[int(i*(len(P)-1)/18)] for i in range(19)];out.append('['+str(round(t,1))+',['+','.join('[%d,%d]'%(round(p[0]+BX),round(p[1]+BY)) for p in k)+']]');print(out[-1],'nearest the bank',round(min(float(dist[min(int(p[1]),H-1),int(p[0])]) for p in P if p[1]<BH),1))
open(D+'/floats.txt','w').write('\n'.join(out))
