# The pictures the game uses: bg/coast-bare.webp (the island's empty ground, laid over the lighthouse) and bg/coast-<who>.webp, and the two new beams.
import cv2,numpy as np
from scipy import ndimage as N
from PIL import Image
K=2560/1672;OUT='/home/claude/unwind-dev/src/bg/'
def smooth(x,a,b):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def out(n,rgb,a,q=86):
    im=Image.fromarray(np.dstack([np.clip(rgb,0,255),np.clip(a,0,1)*255]).round().astype(np.uint8));im.save(OUT+n+'.webp',quality=q,method=6,alpha_quality=100 if 'beam' in n else 92);print(n,im.size)
# 1. the ground: only where it differs from the painting, with soft edges
sea=cv2.cvtColor(cv2.imread(OUT+'coast-sea.webp'),cv2.COLOR_BGR2RGB)[432:1123,1587:2560].astype(float);bare=cv2.cvtColor(cv2.imread('bare.png'),cv2.COLOR_BGR2RGB).astype(float)
d=np.abs(N.gaussian_filter(sea-bare,(1,1,0))).max(2);m=N.binary_dilation(N.binary_closing(d>2.2,iterations=3),iterations=9);m=N.binary_fill_holes(m);m[520:]=0;a=N.gaussian_filter(m.astype(float),4)
ys,xs=np.where(a>.01);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;print('bare box in the scene',[round(v,2) for v in ((1587+x0)/K,(432+y0)/K,(x1-x0)/K,(y1-y0)/K)]);out('coast-bare',bare[y0:y1,x0:x1],a[y0:y1,x0:x1],90)
# 2. the three, with their shade and the light of their doors on the grass
SP={'tower':('wtower',(1200,140),(1400,646),(1368,599),.78,[(1385,655,46,7,.34)],24),'rock':('skullrock',(1090,160),(1350,668),(1440.5,601),.72,[(1328,676,62,9,.42)],26),'lantern':('skullrock-lamp',(1090,160),(1350,668),(1440.5,601),.72,[],0),'cinema':('cinema',(900,220),(1002,703),(1271,604),.63,[(1160,706,120,14,.16)],26)}
for n,(name,(ox,oy),(px,py),(tx,ty),s,warm,down) in SP.items():
    A=cv2.cvtColor(cv2.imread(n+'-cut.png',-1),cv2.COLOR_BGRA2RGBA).astype(float);A=np.pad(A,((0,down),(0,0),(0,0)));H,W=A.shape[:2];a=A[...,3]/255;yy,xx=np.mgrid[:H,:W];X=xx+ox;Y=yy+oy
    # the feet go softly into the grass
    base=py if n!='cinema' else 700
    low=a*(Y>base-12);sh=np.zeros_like(a)
    for k in range(1,9):sh=np.maximum(sh,np.roll(low,k,0)*(1-k/9.))
    sh=N.gaussian_filter(sh,(2,4))*.55*(Y>base-4)
    w=np.zeros_like(a)
    for cx,cy,rx,ry,o in warm:w=np.maximum(w,o*np.exp(-(((X-cx)/rx)**2+((Y-cy)/ry)**2)*1.4)*(Y>cy-8))
    rgb=np.zeros((H,W,3));al=np.zeros((H,W))
    def over(c,k):
        global rgb,al
        n2=k+al*(1-k);rgb=np.where(n2[...,None]>1e-4,(c*k[...,None]+rgb*(al*(1-k))[...,None])/np.maximum(n2,1e-4)[...,None],rgb);al=n2
    over(np.array([6,22,34.]),sh);over(np.array([255,196,92.]),w);over(A[...,:3],a)
    ys,xs=np.where(al>.012);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    # colours carried under the clear parts, so nothing dark shows at the rims when it is scaled
    idx=N.distance_transform_edt(al<.02,return_distances=False,return_indices=True);rgb=rgb[idx[0],idx[1]]
    out('coast-'+name,rgb[y0:y1,x0:x1],al[y0:y1,x0:x1],88)
    print(name,'box',[round(v,1) for v in (tx+(ox+x0-px)*s,ty+(oy+y0-py)*s,(x1-x0)*s,(y1-y0)*s)])
# 3. beams in the manner of the lighthouse's own: 1152x242, the lamp at (1176,30)
B=np.array(Image.open(OUT+'coast-beam.webp').convert('RGBA')).astype(float);pa=N.gaussian_filter1d((B[...,3]/255).max(0),12);yy,xx=np.mgrid[:242,:1152]
def beam(n,h0,core,far,strength,spread=1.):
    u=1176-xx;cy=30+u*.1005;hw=h0/2+u*.0535*spread;soft=1.6+u*.006;e=np.abs(yy-cy);al=smooth(-e,-hw-soft,-hw+soft)*pa[None,:]*strength;al=np.clip(al+np.random.default_rng(5).normal(0,.0035,al.shape)*(al>.004),0,1);k=np.clip(u/700.,0,1)[...,None]
    out(n,np.array(core)*(1-k)+np.array(far)*k,al,94)
beam('coast-beam-blue',12,(150,242,255),(70,170,255),1.15)
beam('coast-beam-film',30,(255,240,196),(214,206,190),1.05,.95)
