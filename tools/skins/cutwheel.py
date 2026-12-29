# The captain's ship's wheel, cut out of Miguel's picture so that it can turn, and the hull behind its handles.
import numpy as np,cv2,sys,math
from PIL import Image,ImageDraw,ImageFilter
B=sys.argv[1]
f=Image.open(B+'/coast-cap-far.webp').convert('RGBA');n=Image.open(B+'/coast-cap-near.webp').convert('RGBA')
c=f.copy();c.alpha_composite(n,(320,468));X,Y,S=474,459,256;cx,cy=602-X,587-Y
a=c.crop((X,Y,X+S,Y+S));Z=4
def handles(w,r0,r1):
    m=Image.new('L',(S*Z,S*Z),0);d=ImageDraw.Draw(m)
    for i in range(8):
        t=i*math.pi/4;p=lambda r:((cx+r*math.cos(t))*Z,(cy+r*math.sin(t))*Z)
        d.line([p(r0),p(r1-w/2)],fill=255,width=int(w*Z));q=p(r1-w/2);d.ellipse([q[0]-w/2*Z,q[1]-w/2*Z,q[0]+w/2*Z,q[1]+w/2*Z],fill=255)
    return m
def disc(m,r):ImageDraw.Draw(m).ellipse([(cx-r)*Z,(cy-r)*Z,(cx+r)*Z,(cy+r)*Z],fill=255);return m
sm=lambda m:m.resize((S,S),Image.LANCZOS)
arr=np.array(a).astype(int)
m=np.array(sm(disc(handles(25,70,119),79.5))).astype(int)
w=arr.copy();w[...,3]=np.minimum(w[...,3],m);Image.fromarray(w.astype('uint8')).save(B+'/coast-cap-wheel.webp',quality=88,method=6,alpha_quality=90)
# hull: everything within the handles' reach, painted over from around it
h=np.array(sm(disc(handles(34,60,126),84)))>40
rgb=np.array(a.convert('RGB'));al=arr[...,3].copy()
hide=(h|(al<200)).astype('uint8')
out=cv2.inpaint(rgb,hide,5,cv2.INPAINT_TELEA)
yy,xx=np.mgrid[0:S,0:S];top=490+(xx+X-470)*0.02-Y
al2=np.where(h,np.where((yy>top)&(yy<648-Y),255,0),al);al2[yy>=648-Y]=0
R=np.hypot(xx-cx,yy-cy);al2=np.where(R<=125.5,al2,0)
Image.fromarray(np.dstack([out,al2]).astype('uint8')).save(B+'/coast-cap-hull.webp',quality=82,method=6,alpha_quality=80)
