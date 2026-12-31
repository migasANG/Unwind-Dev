# The hens of Fowl Play in every pose they need, on one long strip each: standing, bending down to the ground step by step, looking up and down, the head
# going forward and back as she walks, and the wing lifting. She bends like a real neck does (the drawing is bent along a spine, not cut), so her body stays
# where it is and nothing tips over.   python3 tools/skins/henposes.py      writes src/bg/farm-hen3-<brown|white>.webp and prints the measures
import os,sys,numpy as np,cv2,skia
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import cuthens as C
Z=3.;W,H=690,560;OX,OY=24,34          # one frame, in the drawing's own measures (the same as HENS in src/event-scenes.js), and where its 0,0 is in it
SC=.46                                  # how large the frames are saved
AX=np.array([262.,292.]);DIR=np.array([400.,146.])-AX;DIR/=np.hypot(*DIR);NOR=np.array([-DIR[1],DIR[0]]) # the spine: from the middle of the body to the head
HIP=np.array([279.,424.])
def rot(p,c,a): a=np.radians(a);d=p-c;return np.stack([c[0]+d[...,0]*np.cos(a)-d[...,1]*np.sin(a),c[1]+d[...,0]*np.sin(a)+d[...,1]*np.cos(a)],-1)
def bend(p,theta,stretch=0.,tilt=0.,drop=0.,fwd=0.,nod=0.,s0=12.,s1=128.):
    d=p-AX;s=d@DIR;n=d@NOR;e=s-np.clip(.5*(n+34),-30,86);u=np.clip((e-s0+20)/(s1-s0),0,1) # the bend runs slantwise: from the nape down to under the wattle; the breast stays
    tail=(p[...,0]<217)&(p[...,1]<214);u=np.where(tail,0,u)
    # the spine as a curve: its direction turns little by little; the neck can also grow longer
    T=np.linspace(0,1,400);ang=np.radians(theta);ph=ang*T*T*(3-2*T);L=(s1-s0)*(1+stretch);cum=lambda f:np.concatenate([[0],np.cumsum((f[1:]+f[:-1])/2*L/399)]);cx=cum(np.cos(ph));cy=cum(np.sin(ph))
    a=np.interp(u,T,ph);x=s-(s0+u*(s1-s0));X=s0+np.interp(u,T,cx)+x*np.cos(a)-n*np.sin(a);Y=np.interp(u,T,cy)+x*np.sin(a)+n*np.cos(a)
    q=AX+X[...,None]*DIR+Y[...,None]*NOR;f=u*u*(3-2*u);q=q+np.stack([f*fwd,0*f],-1);q=q+(rot(q,AX+DIR*110,nod)-q)*f[...,None]
    q=rot(q,HIP,tilt);q[...,1]+=drop;return q,np.where(tail,-999,u*1000+s*.01)
def image(rgb,a): # premultiplied RGBA for skia
    q=np.dstack([rgb[...,::-1]*a[...,None],a*255]);return skia.Image.fromarray(np.clip(q,0,255).round().astype(np.uint8).copy(order='C'),colorType=skia.kRGBA_8888_ColorType)
def draw(cv,img,f,step=10):
    w,h=img.width(),img.height();gx=np.arange(0,w+step,step,dtype=float).clip(0,w);gy=np.arange(0,h+step,step,dtype=float).clip(0,h);gx=np.unique(gx);gy=np.unique(gy);PX,PY=np.meshgrid(gx,gy);src=np.stack([PX,PY],-1);dst,s=f(src/Z);nx=len(gx)
    i,j=np.meshgrid(np.arange(nx-1),np.arange(len(gy)-1));q=(j*nx+i).ravel();key=s.reshape(-1)[q];q=q[np.argsort(key,kind='stable')] # what is nearer to the head lies on top
    dst=(dst.reshape(-1,2)+[OX,OY]);tx=src.reshape(-1,2);P=skia.Paint(AntiAlias=True);P.setShader(img.makeShader(skia.TileMode.kDecal,skia.TileMode.kDecal,skia.SamplingOptions(skia.FilterMode.kLinear,skia.MipmapMode.kLinear)))
    for b in range(0,len(q),8000):
        k=q[b:b+8000];idx=np.stack([k,k+1,k+nx,k+1,k+nx+1,k+nx],-1).ravel();u,inv=np.unique(idx,return_inverse=True)
        cv.drawVertices(skia.Vertices(skia.Vertices.kTriangles_VertexMode,[skia.Point(*map(float,v)) for v in dst[u]],[skia.Point(*map(float,v)) for v in tx[u]],None,[int(v) for v in inv]),P,skia.BlendMode.kModulate)
REST=dict(theta=0)
DOWN=dict(theta=86,stretch=.5,tilt=15,drop=14,nod=0)
mix=lambda t:{k:v*t for k,v in DOWN.items()}
POSES=[('rest',{},0)]+[('down%d'%i,mix(t),0) for i,t in enumerate((.10,.27,.48,.70,.86,.95,1.02))]+[('up',dict(theta=-7,nod=-3),0),('low',dict(theta=8,nod=2),0),('high',dict(theta=-12,nod=-6),0),('fwd1',dict(theta=2,fwd=7),0),('fwd2',dict(theta=3,fwd=13),0),('back',dict(theta=-2,fwd=-8),0),('wing1',dict(tilt=-3),10),('wing2',dict(tilt=-5),20),('wing3',dict(tilt=-3),-6)]
def main():
    v={'side':C.cut('side')};col0,a=v['side'];g=C.G;h,w=a.shape;yy,xx=np.mgrid[0:h,0:w].astype(np.float32);low=np.clip((yy-g['belly'])/3,0,1);OUT=os.path.dirname(os.path.abspath(__file__))+'/../../src/bg/farm-hen3-'
    for who in('brown','white'):
        col=C.white(col0,a,'side') if who=='white' else col0;WG=C.poly(g['wing'],h,w,1.1)*a;ring=cv2.dilate((WG>.02).astype(np.uint8),np.ones((23,23),np.uint8));valid=cv2.erode((a>.99).astype(np.uint8),np.ones((41,41),np.uint8))>0;under=C.fill(col,ring.astype(np.float32),valid);m=cv2.GaussianBlur((WG>.02).astype(np.float32),(0,0),1.5);m=np.clip(m*1.6,0,1)[...,None]
        bare=image(col*(1-m)+under*m,a*(1-low));wing=image(col,WG);sh=np.array(g['shoulder'])/Z;K=2.;fr=[]
        for name,p,wr in POSES:
            S=skia.Surface(int(W*K),int(H*K));cv=S.getCanvas();cv.scale(K,K);f=lambda q:bend(q,**{**REST,**p})
            stiff=lambda q:(bend(rot(q,sh,wr),0,tilt=p.get('tilt',0),drop=p.get('drop',0))[0],q[...,0]*0) # the wing lies on her back and does not bend
            draw(cv,bare,f);draw(cv,wing,stiff)
            b=np.frombuffer(S.makeImageSnapshot().tobytes(),np.uint8).reshape(int(H*K),int(W*K),4).astype(np.float32)
            fr.append(cv2.resize(b,(round(W*SC),round(H*SC)),interpolation=cv2.INTER_AREA))
        strip=np.hstack(fr);A=strip[...,3:]/255;rgb=np.where(A>0,strip[...,:3]/np.maximum(A,1e-3),0);o=np.dstack([rgb,strip[...,3:]]);o=np.clip(o,0,255).round().astype(np.uint8)
        order=S.imageInfo().colorType();o=o if order==skia.kBGRA_8888_ColorType else o[...,[2,1,0,3]]
        cv2.imwrite(OUT+who+'.webp',o,[cv2.IMWRITE_WEBP_QUALITY,82]);print(who,o.shape,os.path.getsize(OUT+who+'.webp'));bg=np.full(o.shape[:2]+(3,),(70,170,110),np.float32);t=o[...,3:]/255.;cv2.imwrite('/tmp/v/hp-%s.png'%who,bg*(1-t)+o[...,:3]*t)
    print({'n':len(POSES),'names':[p[0] for p in POSES],'frame':[W,H],'at':[OX,OY]})
if __name__=='__main__': main()
