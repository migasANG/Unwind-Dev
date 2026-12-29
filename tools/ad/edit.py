# python3 edit.py out.mp4            full render
# python3 edit.py --at 1,3.5,... out.jpg   frames at these beats
import numpy as np,cv2,subprocess,sys,os
B=60/104;FPS=30;W,H=1920,1080
SC=[('hook',0,8),('title',8,12),('rule',12,24),('winter',24,29),('spring',29,34),('summer',34,39),('autumn',39,44),('special',44,52),('moon',52,60),('win',60,72),('coast',72,93)]
# camera: (beat in scene, zoom, centre x, centre y); the board sits right of the middle, words on the left
CAM={'hook':[(0,1.5,.38,.62),(1.5,1.5,.38,.62),(3,1.2,.417,.4167),(8,1.25,.41,.42)],'title':[(0,1.06,.5,.5),(4,1.0,.5,.5)],
'rule':[(0,1.22,.41,.46),(12,1.27,.405,.47)],
'winter':[(0,1.16,.4311,.45),(5,1.22,.4133,.45)],'spring':[(0,1.16,.4311,.45),(5,1.22,.4133,.45)],'summer':[(0,1.16,.4311,.45),(5,1.22,.4133,.45)],'autumn':[(0,1.16,.4311,.45),(5,1.22,.4133,.45)],
'special':[(0,1.42,.38,.55),(8,1.25,.40,.45)],'moon':[(0,1.42,.38,.62),(8,1.24,.4033,.48)],
'win':[(0,1.18,.4237,.45),(5.5,1.18,.4237,.45),(7,1.1,.4545,.515),(12,1.12,.4465,.52)],'coast':[(0,1.12,.55,.45),(21,1.0,.5,.5)]}
# captions: name, in, out (absolute beats)
CP=[('hook1',.2,7.4),('hook2',3.6,7.4),('title1',8.05,11.7),('title2',8.9,11.7),('rule1',12.5,18.4),('rule2',19.7,22.1),('rule3',22.4,23.8),('winter',24.35,28.9),('spring',29.35,33.9),('summer',34.35,38.9),('autumn',39.35,43.8),
('sp1',44.6,51.6),('sp2',46.1,51.6),('sp3',48,51.6),('moon1',52.6,59.6),('moon2',53.9,59.6),('win1',60.4,65.6),('win2',66.6,71.8),('end1',73.6,99),('end2',75.4,99),('end3',77.6,99),('end4',78.4,99)]
WIPE={'winter':(1,0),'spring':(0,-1),'summer':(1,0),'autumn':(0,1),'special':(-1,0),'rule':(0,1)}   # the way the new scene comes from
FADE={'moon':.35,'win':.45,'coast':1.2}
ease=lambda u:u*u*(3-2*u)
def cam(s,b):
    K=CAM[s]
    if b<=K[0][0]:return K[0][1:]
    for p,q in zip(K,K[1:]):
        if b<=q[0]:u=ease((b-p[0])/(q[0]-p[0]));return [p[i]+(q[i]-p[i])*u for i in (1,2,3)]
    return K[-1][1:]
class Clip:
    def __init__(s,n):s.c=cv2.VideoCapture(f'take2/{n}.mp4');s.i=-1;s.f=None;s.n=n
    def get(s,i):
        while s.i<i:
            ok,f=s.c.read()
            if not ok:break
            s.f=f;s.i+=1
        return s.f
clips={}
def scene(n,b0,t):
    i=max(0,int(round((t-b0*B)*FPS)));c=clips.setdefault(n,Clip(n));f=c.get(i);h,w=f.shape[:2];z,cx,cy=cam(n,(t/B-b0));hw=.5/z;cx=min(max(cx,hw),1-hw);cy=min(max(cy,hw),1-hw)
    k=W/(w*2*hw);M=np.float32([[k,0,-(cx-hw)*w*k],[0,k,-(cy-hw)*h*k]]);return cv2.warpAffine(f,M,(W,H),flags=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
CI={}
for n,_,_ in CP:
    a=cv2.imread(f'caps/{n}.png',-1).astype(np.float32);ys,xs=np.where(a[...,3]>0);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;CI[n]=(a[y0:y1,x0:x1],x0,y0)
def caption(img,n,a,z,b):
    if b<a or b>z:return
    im,x,y=CI[n];u=min(1,(b-a)/.75);o=min(1,(b-a)/.45)*min(1,(z-b)/.4);k=1+2.2*(u-1)**3+1.2*(u-1)**2;dy=(1-k)*46-(1-min(1,(z-b)/.4))**2*0;s=.9+.1*k
    h,w=im.shape[:2];cx=x if x<900 and w<1500 else x+w/2;M=np.float32([[s,0,x*(1) - (0 if cx==x else 0)],[0,s,0]])
    ox=(w*(1-s)/2 if x+w/2>860 and x+w/2<1060 else 0);yy=y+dy+h*(1-s)/2;xx=x+ox;ix,iy=int(np.floor(xx)),int(np.floor(yy));M=np.float32([[s,0,xx-ix],[0,s,yy-iy]])
    p=cv2.warpAffine(im,M,(w+4,h+4),flags=cv2.INTER_LINEAR);Y0,X0=max(0,iy),max(0,ix);Y1,X1=min(H,iy+h+4),min(W,ix+w+4)
    if Y1<=Y0 or X1<=X0:return
    p=p[Y0-iy:Y1-iy,X0-ix:X1-ix];al=p[...,3:]/255*o;r=img[Y0:Y1,X0:X1].astype(np.float32);img[Y0:Y1,X0:X1]=np.clip(r*(1-al)+p[...,:3]*al+.5,0,255)
def frame(t):
    b=t/B
    for k,(n,a,z) in enumerate(SC):
        if b<z or k==len(SC)-1:break
    img=scene(n,a,t);d=t-a*B
    if n in WIPE and d<.3:                      # push: the old scene leaves the way an arrow would
        pn,pa,_=SC[k-1];old=scene(pn,pa,t);u=ease(1-(1-d/.3)**2.2);dx,dy=WIPE[n];out=np.empty_like(img);X=int(round(W*u))*dx;Y=int(round(H*u))*dy
        sh=lambda im,x,y:cv2.warpAffine(im,np.float32([[1,0,x],[0,1,y]]),(W,H))
        out=cv2.add(sh(old,-X,-Y),sh(img,W*dx-X,H*dy-Y));img=out
    if n in FADE and d<FADE[n]:pn,pa,_=SC[k-1];u=ease(d/FADE[n]);img=cv2.addWeighted(img,u,scene(pn,pa,t),1-u,0)
    if n=='title':                              # a calm backdrop for the name
        u=min(1,d/.25);g=cv2.GaussianBlur(cv2.resize(img,(480,270)),(0,0),5);g=cv2.resize(g,(W,H));w8=.86*u;img=cv2.addWeighted(img,1-w8,cv2.addWeighted(g,.7,np.full_like(g,235),.3,0),w8,0)
        if d<.35:img=cv2.addWeighted(img,1-.75*(1-d/.35)**2,np.full_like(img,255),.75*(1-d/.35)**2,0)
    if n=='coast':
        g=np.linspace(.42,0,W)[None,:,None]*np.linspace(1,.75,H)[:,None,None]*min(1,d/1.2);img=(img*(1-g)).astype(np.uint8)
    for c in CP:caption(img,*c,b)
    end=93*B
    if t>end-.8:img=(img*max(0,(end-t)/.8)).astype(np.uint8)
    return img
if sys.argv[1]=='--at':
    fs=[]
    for x in sys.argv[2].split(','):fs.append(cv2.resize(frame(round(float(x)*B*FPS)/FPS),(640,360),interpolation=cv2.INTER_AREA))
    while len(fs)%4:fs.append(np.zeros_like(fs[0]))
    cv2.imwrite(sys.argv[3],np.vstack([np.hstack(fs[i:i+4]) for i in range(0,len(fs),4)]),[cv2.IMWRITE_JPEG_QUALITY,90])
else:
    out=sys.argv[1];part=out[:-4]+'.part.mp4';N=int(round(93*B*FPS))
    ff=subprocess.Popen(f"ffmpeg -y -v error -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r {FPS} -i - -i mix.wav -map 0:v -map 1:a -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -vf scale=out_color_matrix=bt709:out_range=tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -shortest -movflags +faststart".split()+[part],stdin=subprocess.PIPE)
    for i in range(N):ff.stdin.write(frame(i/FPS).tobytes())
    ff.stdin.close();assert ff.wait()==0;os.replace(part,out)
