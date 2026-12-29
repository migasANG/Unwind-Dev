# python3 edit.py out.mp4            full render
# python3 edit.py --at 1,3.5,... out.jpg   frames at these beats
import numpy as np,cv2,subprocess,sys,os
B=60/104;FPS=30;W,H=1920,1080
SC=[('house',0,17),('rule',17,46),('cabin',46,57),('leaves',57,68),('sea',68,79),('hint',79,111),('win',111,140),('end',140,170)]
# camera: (beat in scene, zoom, centre x, centre y); the board sits right of the middle, words on the left
CAM={'house':[(0,1.0,.5,.5),(17,1.12,.47,.5)],'rule':[(0,1.14,.4386,.46),(29,1.22,.41,.45)],
'cabin':[(0,1.12,.4464,.46),(11,1.17,.4274,.45)],'leaves':[(0,1.17,.4274,.45),(11,1.12,.4464,.46)],'sea':[(0,1.12,.4464,.46),(11,1.17,.4274,.45)],
'hint':[(0,1.18,.4237,.4237),(32,1.24,.4033,.405)],'win':[(0,1.14,.4386,.45),(7.4,1.14,.4386,.45),(9.4,1.1,.4545,.515),(29,1.12,.4465,.52)],'end':[(0,1.18,.4238,.47),(30,1.12,.4465,.48)]}
CP=[('a1',1.5,16.4),('a2',6.5,16.4),('a3',10,16.4),('b1',18.2,25.4),('b2',26.4,35.4),('b3',36.4,45.4),('c1',47.2,56.6),('c2',58.2,67.6),('c3',69.2,78.6),
('d1',80.2,87.4),('d2',88.2,96.6),('d3',97.6,105),('d4',100.4,105),('d5',105.8,110.7),('w1',112.2,119.6),('w2',120.6,129.4),('w3',130.4,139.4),
('e1',141.6,299),('e2',144.2,299),('e3',148.6,299),('e4',149.6,299),('e5',153.8,299),('e6',155.2,299)]
WIPE={}
FADE={'rule':.9,'cabin':1,'leaves':1,'sea':1,'hint':.9,'win':.9,'end':1.4}
ease=lambda u:u*u*(3-2*u)
def cam(s,b):
    K=CAM[s]
    if b<=K[0][0]:return K[0][1:]
    for p,q in zip(K,K[1:]):
        if b<=q[0]:u=ease((b-p[0])/(q[0]-p[0]));return [p[i]+(q[i]-p[i])*u for i in (1,2,3)]
    return K[-1][1:]
class Clip:
    def __init__(s,n):s.c=cv2.VideoCapture(f'take4/{n}.mp4');s.i=-1;s.f=None;s.n=n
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
    a=cv2.imread(f'caps4/{n}.png',-1).astype(np.float32);ys,xs=np.where(a[...,3]>0);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;CI[n]=(a[y0:y1,x0:x1],x0,y0)
def caption(img,n,a,z,b):
    if b<a or b>z:return
    im,x,y=CI[n];u=min(1,(b-a)/1.5);o=min(1,(b-a)/1.2)*min(1,(z-b)/.9);k=1+2.2*(u-1)**3+1.2*(u-1)**2;dy=(1-k)*46-(1-min(1,(z-b)/.4))**2*0;s=.9+.1*k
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
    if n=='end':
        g=np.clip(np.linspace(.42,-.25,W),0,1)[None,:,None]*np.linspace(1,.75,H)[:,None,None]*min(1,d/1.2);img=(img*(1-g)).astype(np.uint8)
    for c in CP:caption(img,*c,b)
    end=170*B
    if t>end-.8:img=(img*max(0,(end-t)/.8)).astype(np.uint8)
    return img
if sys.argv[1]=='--at':
    fs=[]
    for x in sys.argv[2].split(','):fs.append(cv2.resize(frame(round(float(x)*B*FPS)/FPS),(640,360),interpolation=cv2.INTER_AREA))
    while len(fs)%4:fs.append(np.zeros_like(fs[0]))
    cv2.imwrite(sys.argv[3],np.vstack([np.hstack(fs[i:i+4]) for i in range(0,len(fs),4)]),[cv2.IMWRITE_JPEG_QUALITY,90])
else:
    out=sys.argv[1];part=out[:-4]+'.part.mp4';N=int(round(170*B*FPS))
    ff=subprocess.Popen(f"ffmpeg -y -v error -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r {FPS} -i - -i mix4.wav -map 0:v -map 1:a -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -vf scale=out_color_matrix=bt709:out_range=tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -shortest -movflags +faststart".split()+[part],stdin=subprocess.PIPE)
    for i in range(N):ff.stdin.write(frame(i/FPS).tobytes())
    ff.stdin.close();assert ff.wait()==0;os.replace(part,out)
