# The fox's ears bend like ears: the head is warped as one piece, softly from the root to the tip, so there is no cut to see.
# Each ear is a strip of poses, from folded back to leaning in.  Run after cutparts.py (it reads the whole head from there).
import numpy as np,cv2,os,json,re
from PIL import Image
R=os.path.dirname(os.path.abspath(__file__));OUT=R+'/../../src/bg/'
head=np.load('/tmp/foxhead.npy').astype(np.float32)     # RGBA of the head with both ears
pm=head.copy();pm[...,:3]*=pm[...,3:]/255
PAD=40;pm=cv2.copyMakeBorder(pm,PAD,PAD,PAD,PAD,cv2.BORDER_CONSTANT)
# root: middle of the ear's base; tip; box: what each strip covers [x, y, w, h]; turn: +1 when a positive angle leans in
EARS={'ear1':dict(root=(164,92),tip=(139,2),box=(78,-34,158,160),out=-1),'ear2':dict(root=(292,90),tip=(327,8),box=(228,-34,146,160),out=1)}
ANG=[-44,-39,-34,-29,-24,-20,-16,-12.5,-9,-6,-3,0,3,6,9,12.5,16,20,24]        # below 0: away from the middle
def sm(x):x=np.clip(x,0,1);return x*x*x*(x*(6*x-15)+10)
def pose(e,deg):
    x0,y0,w,h=e['box'];Z=1;gy,gx=np.mgrid[-70:200:2,40:400:2].astype(np.float32)
    r=np.array(e['root'],np.float32);ax=np.array(e['tip'],np.float32)-r;L=np.hypot(*ax);ax/=L;nx=np.array([-ax[1],ax[0]])
    dx,dy=gx-r[0],gy-r[1];d=(dx*ax[0]+dy*ax[1])/L;side=dx*nx[0]+dy*nx[1]
    k=sm((d+.22)/1.0)*(1-sm((np.abs(side)-50)/34))                              # still at the skull and beyond the ear
    a=np.deg2rad(deg*e['out']*-1)*k*1.18
    away=max(0,-deg)/44;ln=1-.16*away*sm((d+.1)/.9)*(1-sm((np.abs(side)-50)/34))
    px,py=dx*np.cos(a)-dy*np.sin(a),dx*np.sin(a)+dy*np.cos(a);fx,fy=r[0]+px*ln,r[1]+py*ln
    # the warp is worked out forwards on a grid, then turned round for the picture
    from scipy.interpolate import griddata
    ty,tx=np.mgrid[y0:y0+h:4,x0:x0+w:4];q=np.stack([fx.ravel(),fy.ravel()],1)
    mx=griddata(q,gx.ravel(),(tx,ty),'linear').astype(np.float32);my=griddata(q,gy.ravel(),(tx,ty),'linear').astype(np.float32)
    mx=cv2.resize(mx,(w,h),interpolation=cv2.INTER_LINEAR) if False else griddata((tx.ravel(),ty.ravel()),mx.ravel(),tuple(np.mgrid[y0:y0+h,x0:x0+w][::-1]),'nearest').astype(np.float32) if False else up(mx,w,h);my=up(my,w,h)
    im=cv2.remap(pm,mx+PAD,my+PAD,cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT);im=np.clip(im,0,255);al=im[...,3:];im[...,:3]=np.where(al>0,im[...,:3]*255/np.maximum(al,1),0);return np.clip(im,0,255)
def up(m,w,h):
    H,W=m.shape;yy,xx=np.mgrid[0:h,0:w].astype(np.float32);return cv2.remap(m,xx/4,yy/4,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)+np.maximum(0,xx/4-(W-1))*0
META={}
for n,e in EARS.items():
    x0,y0,w,h=e['box'];sheet=np.zeros((h,w*len(ANG),4),np.float32)
    yy,xx=np.mgrid[0:h,0:w]
    for i,a in enumerate(ANG):sheet[:,i*w:(i+1)*w]=pose(e,a)
    # the strip ends in the middle of the plain orange, where the still head carries on underneath
    m=np.clip((h-2-yy)/3.,0,1)*(np.clip((w-2-xx)/3.,0,1) if n=='ear1' else np.clip((xx-1)/3.,0,1));sheet[...,3]*=np.tile(m,(1,len(ANG)))
    Image.fromarray(sheet.astype(np.uint8)).save(OUT+'coast-fox-%s.webp'%n,quality=80,method=6,alpha_quality=80);META[n]=[x0,y0,w,h];print(n,os.path.getsize(OUT+'coast-fox-%s.webp'%n))
p=R+'/../../src/anglers.js';s=open(p).read()
for n,v in META.items():s,c=re.subn(r"(    fox: .*?%s: )\[[^\]]*\]"%n,lambda m:m.group(1)+json.dumps(v),s);assert c==1
open(p,'w').write(s)
