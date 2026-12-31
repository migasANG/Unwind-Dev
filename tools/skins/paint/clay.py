# A soft painter: every shape is blown up like a balloon, lit from the upper left, and outlined, so it sits with the painted scenes.
import re,cv2,numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve
hx=lambda s:np.array([int(s[i:i+2],16) for i in(1,3,5)],np.float32)/255
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
OUT=hx('#221a3a')
class Sheet:
    def __init__(s,w,h,S=4,ox=0,oy=0):
        s.w,s.h,s.S,s.ox,s.oy=w,h,S,ox,oy;s.W,s.H=int(w*S),int(h*S);s.rgb=np.zeros((s.H,s.W,3),np.float32);s.a=np.zeros((s.H,s.W),np.float32)
        s.yy,s.xx=np.mgrid[0:s.H,0:s.W].astype(np.float32);s.xx=s.xx/S+ox;s.yy=s.yy/S+oy
        r=np.random.default_rng(3);n=cv2.resize(r.normal(0,1,(s.H//10+2,s.W//14+2)).astype(np.float32),(s.W,s.H),interpolation=cv2.INTER_CUBIC);s.grain=n+.6*cv2.resize(r.normal(0,1,(s.H//4+2,s.W//4+2)).astype(np.float32),(s.W,s.H),interpolation=cv2.INTER_CUBIC)
    def pts(s,d,n=26):
        t=re.findall(r'[MLCQZ]|-?\d*\.?\d+',d);out=[];i=0;p=None;c=None;polys=[]
        while i<len(t):
            if t[i] in 'MLCQZ': c=t[i];i+=1
            if c=='Z': polys.append(out);out=[];continue
            k={'M':1,'L':1,'Q':2,'C':3}[c];q=[np.array([float(t[i+2*j]),float(t[i+2*j+1])]) for j in range(k)];i+=2*k
            if c in 'ML':
                if c=='M' and out: polys.append(out);out=[]
                out.append(q[0]);c='L' if c=='M' else c
            else:
                for u in np.linspace(0,1,n)[1:]:
                    v=1-u;out.append(v*v*p+2*v*u*q[0]+u*u*q[1] if k==2 else v**3*p+3*v*v*u*q[0]+3*v*u*u*q[1]+u**3*q[2])
            p=q[-1]
        if out: polys.append(out)
        return [np.array(o) for o in polys]
    def mask(s,d,blur=0,grow=0):
        m=np.zeros((s.H,s.W),np.uint8)
        for o in (s.pts(d) if isinstance(d,str) else d): cv2.fillPoly(m,[np.int32(np.round((o-[s.ox,s.oy])*s.S*16))],255,cv2.LINE_AA,4)
        m=m.astype(np.float32)/255
        if grow:
            k=int(round(abs(grow)*s.S))*2+1;e=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k));m=cv2.dilate(m,e) if grow>0 else cv2.erode(m,e)
        return cv2.GaussianBlur(m,(0,0),blur*s.S) if blur else m
    def ell(s,x,y,rx,ry,blur=0,rot=0):
        a=np.radians(rot);dx,dy=s.xx-x,s.yy-y;u=(dx*np.cos(a)+dy*np.sin(a))/rx;v=(-dx*np.sin(a)+dy*np.cos(a))/ry;d=np.sqrt(u*u+v*v);e=max(blur/min(rx,ry),.6/(s.S*min(rx,ry)))
        return 1-ss(1-e,1+e,d)
    def line(s,pts,w,taper=(1,1),blur=0):
        """A brush stroke through the points: full width in the middle, thinner towards the ends."""
        P=s.pts(pts)[0] if isinstance(pts,str) else np.array(pts,float);n=240;d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];q=np.linspace(0,d[-1],n);P=np.stack([np.interp(q,d,P[:,i]) for i in(0,1)],1);m=np.zeros((s.H,s.W),np.uint8)
        for i,(x,y) in enumerate(P):
            u=i/(n-1);k=min(1,(u*4)**.7*taper[0]+(1-taper[0]),((1-u)*4)**.7*taper[1]+(1-taper[1]));cv2.circle(m,(int((x-s.ox)*s.S*16),int((y-s.oy)*s.S*16)),max(1,int(w/2*k*s.S*16)),255,-1,cv2.LINE_AA,4)
        m=m.astype(np.float32)/255;return cv2.GaussianBlur(m,(0,0),blur*s.S) if blur else m
    def balloon(s,m,flat=0):
        """Height of a balloon with this outline (a Poisson problem, solved small and scaled up)."""
        f=max(1,max(s.W,s.H)/230);q=cv2.resize(m,(int(s.W/f),int(s.H/f)),interpolation=cv2.INTER_AREA)>.5;H,W=q.shape;idx=-np.ones((H+2,W+2),int);ys,xs=np.nonzero(q);idx[ys+1,xs+1]=np.arange(len(ys));n=len(ys)
        r=[np.arange(n)];c=[np.arange(n)];v=[np.full(n,4.+flat)]
        for dy,dx in((0,1),(1,0),(0,-1),(-1,0)):
            j=idx[ys+1+dy,xs+1+dx];k=j>=0;r.append(np.nonzero(k)[0]);c.append(j[k]);v.append(-np.ones(k.sum()))
        u=spsolve(coo_matrix((np.concatenate(v),(np.concatenate(r),np.concatenate(c))),shape=(n,n)).tocsc(),np.ones(n));g=np.zeros((H,W),np.float32);g[ys,xs]=np.sqrt(np.maximum(u,0))*1.9
        g=cv2.resize(g,(s.W,s.H),interpolation=cv2.INTER_CUBIC)*f;return cv2.GaussianBlur(g,(0,0),1.1*f)
    def part(s,d,col,paint=(),bump=None,flat=0,depth=1,out=3,lite=1,rimc='#8fb4ff',rim=.55,warm=.35,spec=.12,shadow='#4a3f8c',drop=.35,alpha=1,edge=None,outc=None,dropoff=(3,7)):
        """d: outline; col: base colour; paint: [(colour, mask)], laid on in order; bump: extra height; out: outline width."""
        m=s.mask(d) if not isinstance(d,np.ndarray) else d;h=s.balloon(m,flat)*depth
        if bump is not None: h=h+bump*s.S
        h=h.astype(np.float32);gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=5)/128;gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=5)/128;nz=1/np.sqrt(1+gx*gx+gy*gy);nx,ny=-gx*nz,-gy*nz
        A=np.ones((s.H,s.W,3),np.float32)*hx(col)
        for c,k in paint: A+=(hx(c)-A)*np.clip(k,0,1)[...,None]
        L=np.array([-.46,-.62,.64]);L/=np.linalg.norm(L);dif=nx*L[0]+ny*L[1]+nz*L[2]
        t=ss(-.25,.95,dif)+.018*s.grain;t=.72*t+.28*(np.floor(t*5)+ss(.3,.7,t*5-np.floor(t*5)))/5
        sh=A*(.42+.58*hx(shadow))*.80;li=np.clip(A*1.06*lite+.05,0,1);C=sh+(li-sh)*np.clip(t,0,1)[...,None]
        edgeN=np.clip(1-nz,0,1)
        r=ss(.35,.9,edgeN)*np.clip(nx*.8+ny*.35,0,1);C+=(hx(rimc)-C)*(r*rim)[...,None]          # cool light from the snow and the sky
        r=ss(.3,.9,edgeN)*np.clip(-nx*.9-ny*.2,0,1);C+=(hx('#ffd9a0')-C)*(r*warm)[...,None]        # warm light from the lanterns
        H=np.array([-.3,-.42,.86]);sp=np.clip(nx*H[0]+ny*H[1]+nz*H[2],0,1)**38;C+=(1-C)*(sp*spec)[...,None]
        if drop and s.a.max()>0:   # it casts a soft shadow on what is already there
            M=np.float32([[1,0,dropoff[0]*s.S],[0,1,dropoff[1]*s.S]]);k=cv2.GaussianBlur(cv2.warpAffine(m,M,(s.W,s.H)),(0,0),5*s.S);s.rgb*=1-(k*drop)[...,None]*(1-hx('#5a4a9a'))
        if out: s.over(OUT if outc is None else hx(outc),cv2.GaussianBlur(s.mask(d,grow=out*.86) if isinstance(d,str) else cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(out*s.S)*2+1,)*2)),(0,0),.35*s.S))
        s.over(np.clip(C,0,1),m*alpha if edge is None else m*edge);return m
    def over(s,c,m):
        a=m[...,None];na=a+s.a[...,None]*(1-a);s.rgb=np.where(na>1e-4,(c*a+s.rgb*s.a[...,None]*(1-a))/np.maximum(na,1e-4),s.rgb);s.a=na[...,0]
    def save(s,path,px,q=90,pad=2):
        """px: picture pixels per unit. Returns the box [x, y, w, h] in units."""
        ys,xs=np.nonzero(s.a>.01);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;p=int(pad*s.S);x0,y0,x1,y1=max(0,x0-p),max(0,y0-p),min(s.W,x1+p),min(s.H,y1+p)
        a=s.a[y0:y1,x0:x1];c=s.rgb[y0:y1,x0:x1]*a[...,None];w,h=max(1,round((x1-x0)/s.S*px)),max(1,round((y1-y0)/s.S*px));a2=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA);c2=cv2.resize(c,(w,h),interpolation=cv2.INTER_AREA)/np.maximum(a2,1e-3)[...,None]
        im=np.dstack([np.clip(c2,0,1)[...,::-1],np.clip(a2,0,1)]);cv2.imwrite(path,np.uint8(im*255+.5),[cv2.IMWRITE_WEBP_QUALITY,q] if path.endswith('webp') else []);return [round(float(v),1) for v in(x0/s.S+s.ox,y0/s.S+s.oy,(x1-x0)/s.S,(y1-y0)/s.S)]
