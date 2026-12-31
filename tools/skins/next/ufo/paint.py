import cv2,numpy as np,math,subprocess,sys
from scipy.spatial import cKDTree
S=3;X0,Y0,X1,Y1=280,10,960,530;W,H=(X1-X0)*S,(Y1-Y0)*S
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);px=xx/S+X0;py=yy/S+Y0;PT=np.stack([px.ravel(),py.ravel()],1)
C=np.array([424.,234.])
hx=lambda s:np.array([int(s[i:i+2],16) for i in(1,3,5)],np.float32)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
OUT=hx('#2c0f2c')
RAMP={'cream':[(-.45,'#5d3560'),(.0,'#8f5f83'),(.25,'#c08f92'),(.5,'#e6bba2'),(.75,'#fbdcbd'),(.93,'#fff3e0')],
'navy':[(-.5,'#141641'),(.1,'#25306f'),(.4,'#3d53a3'),(.7,'#6381d6'),(.92,'#a9c4ff')],
'gold':[(-.5,'#5a1c22'),(.05,'#a4481f'),(.35,'#d97a24'),(.62,'#f9a93a'),(.85,'#ffdc84'),(.96,'#fff6cf')],
'steel':[(-.5,'#4a4a7c'),(.1,'#8088bd'),(.4,'#b9c3ea'),(.7,'#e9efff'),(.95,'#ffffff')]}
def ramp(m,t):
    r=RAMP[m];xs=[a for a,_ in r];cs=np.stack([hx(c) for _,c in r])
    # gentle steps, like the painted planes of the picture
    q=t*7;t=(.55*t+.45*(np.floor(q)+ss(.25,.75,q-np.floor(q)))/7)
    return np.stack([np.interp(t,xs,cs[:,i]) for i in range(3)],-1).astype(np.float32)
L=np.array([.52,-.62,.50]);L/=np.linalg.norm(L)
def bez(*p,n=500):
    t=np.linspace(0,1,n)[:,None];p=[np.array(q,float) for q in p]
    return (1-t)**3*p[0]+3*(1-t)**2*t*p[1]+3*(1-t)*t*t*p[2]+t**3*p[3]
def over(dst,rgb,a): dst[...]=dst*(1-a[...,None])+rgb*a[...,None]
aa=lambda d:np.clip(.5-d*S,0,1)   # d: distance outside, in picture pixels
def tube(img,P,seg,warm=0,o=2.7,led=()):
    """P: points; seg: list of (from,to,half width,material) in shares of the length; led: (from,to,offset)."""
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];T=d[-1]
    s=np.linspace(0,T,int(T*6));Q=np.stack([np.interp(s,d,P[:,i]) for i in(0,1)],1)
    tg=np.gradient(Q,axis=0);tg/=np.linalg.norm(tg,axis=1)[:,None]
    sel=(px>Q[:,0].min()-25)&(px<Q[:,0].max()+25)&(py>Q[:,1].min()-25)&(py<Q[:,1].max()+25);idx=np.nonzero(sel.ravel())[0]
    dist,i=cKDTree(Q).query(PT[idx]);v=PT[idx]-Q[i];nn=np.stack([-tg[i,1],tg[i,0]],1);e=(v*nn).sum(1);al=(v*tg[i]).sum(1)
    sh=s[i]/T;hw=np.zeros(len(idx));mat=np.zeros(len(idx),int);names=list(RAMP);wd=np.zeros(len(s))
    S_=s/T
    for a,b,w,m in seg:
        k=(S_>=a)&(S_<=b);f=(S_[k]-a)/(b-a) if k.any() else 0
        wd[k]=(w[0]+(w[1]-w[0])*f) if isinstance(w,tuple) else w
    hw=wd[i]
    base=np.zeros((len(idx),3),np.float32);u=np.clip(e/np.maximum(hw,1e-3),-1,1);z=np.sqrt(1-u*u);N=np.c_[nn*u[:,None],z]
    t=N@L
    for a,b,w,m in seg:
        k=(sh>=a)&(sh<=b);base[k]=ramp(m,t[k])
    # cool rim light from the engine's side and the sky
    rim=ss(.72,.98,np.abs(u))*np.clip(N[:,0]*-.75+N[:,1]*.5,0,1);base+=(hx('#9fb0ff')-base)*(rim*.95)[:,None]
    # thin bright edge highlight
    hl=ss(.93,.985,t);base+=(255-base)*(hl*.8)[:,None]
    if warm:
        to=C-PT[idx];r=np.linalg.norm(to,axis=1)+1e-3;to/=r[:,None]
        k=np.clip((N[:,:2]*to).sum(1)+.15,0,1)*warm*np.clip(1.35-r/120,0,1);base+=(hx('#ffc65a')*1.08-base)*np.clip(k*.8,0,.85)[:,None]
    # joints between the parts
    for a,b,w,m in seg:
        for c in(a,b):
            if 0<c<1: g=1-ss(.5,1.3,np.abs(s[i]-c*T));base+=(OUT-base)*(g*.9)[:,None]
    glow=np.zeros(len(idx),np.float32)
    for a,b,off in led:
        dd=np.hypot(np.maximum(np.maximum(a*T-s[i],s[i]-b*T),0),e-off*hw)
        g=aa(dd-2.7);base+=(hx('#111a44')-base)*g[:,None];g=aa(dd-1.75);base+=(hx('#35c4ff')-base)*g[:,None];g=aa(dd-.85);base+=(hx('#dcfbff')-base)*g[:,None];glow=np.maximum(glow,aa(dd-2.2))
    flat=np.hypot(e,al);lay=np.zeros((H*W,3),np.float32);A=np.zeros(H*W,np.float32);A2=A.copy()
    lay[idx]=base;A[idx]=aa(flat-(hw+o));A2[idx]=aa(flat-hw)
    over(img,OUT,A.reshape(H,W));over(img,lay.reshape(H,W,3),A2.reshape(H,W))
    if led:
        G=np.zeros(H*W,np.float32);G[idx]=glow;G=G.reshape(H,W);G=cv2.GaussianBlur(G,(0,0),5*S)*1.3+cv2.GaussianBlur(G,(0,0),2*S)*.5
        img[...]=255-(255-img)*(1-np.clip(G,0,1)[...,None]*hx('#2fb8ff')/255*.8)
def ball(img,x,y,r,m,o=2.3,warm=0):
    dx,dy=px-x,py-y;d=np.hypot(dx,dy);over(img,OUT,aa(d-r-o));u=np.clip(d/r,0,1);z=np.sqrt(1-u*u)
    t=dx/r*L[0]+dy/r*L[1]+z*L[2];c=ramp(m,t.ravel()).reshape(H,W,3);rim=(ss(.75,1,u)*np.clip(-dx/r*.75+dy/r*.5,0,1)*.8)[...,None];c=c+(hx('#9fb0ff')-c)*rim
    over(img,c,aa(d-r))
def screen(img,g,col,k=1): img[...]=255-(255-img)*(1-np.clip(g*k,0,1)[...,None]*hx(col)/255)
def svg(body,defs=''):
    open('l.html','w').write(f'<body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" width="{X1-X0}" height="{Y1-Y0}" viewBox="{X0} {Y0} {X1-X0} {Y1-Y0}"><defs>{defs}</defs>{body}</svg>')
    subprocess.run(['node','lay.js'],check=True);im=cv2.imread('l.png',cv2.IMREAD_UNCHANGED).astype(np.float32);return im[...,2::-1],im[...,3]/255
def put(img,body,defs=''): c,a=svg(body,defs);over(img,c,a)

src=cv2.imread('clean.png')[...,::-1].astype(np.float32);bg=cv2.resize(src[Y0:Y1,X0:X1],(W,H),interpolation=cv2.INTER_CUBIC);img=bg.copy()
# --- light of the crystal in the air and on the ship
d=np.hypot(px-C[0],py-C[1])
lum=bg.mean(2);ship=np.clip((bg[...,0]-70)/90,0,1)*(py>318)*(px<665)
img+=(hx('#ffc36a')-img)*(ship*np.clip(1-d/235,0,1)**1.3*.62)[...,None]
screen(img,np.exp(-(d/52)**2),'#ffb648',.55);screen(img,np.exp(-(d/95)**2),'#3f8dff',.38)
# --- foot, arm and ring
front=img.copy()
tube(img,np.array([[509,392.],[509,318.]]),[(0,.42,(15,13),'navy'),(.42,.52,16,'gold'),(.52,.8,(13,10.5),'cream'),(.8,.9,13.5,'navy'),(.9,1,11,'gold')],warm=.5)
arm=bez((509,320),(520,262),(520,200),(478,176));tube(img,arm,[(0,.07,9.5,'navy'),(.07,.62,(8,7.4),'cream'),(.62,.69,9.6,'gold'),(.69,.9,(7.4,7),'cream'),(.9,1,9,'navy')],warm=.8,led=[(.14,.54,.05)])
# the hull's edge, the box and the fin stand in front of the foot
m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.int32([[(x-X0)*S,(y-Y0)*S] for x,y in[(280,326),(420,326),(450,331),(470,343),(495,362),(524,386),(536,386),(538,372),(546,364),(613,364),(623,373),(624,388),(660,391),(660,530),(280,530)]])],255,cv2.LINE_AA);m=cv2.GaussianBlur(m,(0,0),1)/255.
over(img,front,m)
# soft contact shadow of the foot
R=74;th=np.radians(np.linspace(-47,-318,900));ring=np.c_[C[0]+R*np.cos(th),C[1]+R*np.sin(th)]
tube(img,ring,[(0,.045,10,'navy'),(.045,.075,11.5,'gold'),(.075,.2,(8,8.6),'cream'),(.2,.225,10.6,'gold'),(.225,.285,10,'navy'),(.285,.31,10.6,'gold'),(.31,.62,(8.6,8.2),'cream'),(.62,.645,10.4,'gold'),(.645,.705,9.8,'navy'),(.705,.73,10.4,'gold'),(.73,.93,(8.2,6),'cream'),(.93,.965,8.6,'gold'),(.965,1,(7.4,5),'navy')],warm=1.25,led=[(.335,.6,-.1),(.76,.9,-.05)])
# two emitters that hold the crystal up
for sg in(-1,1):
    y=C[1]+sg*66
    tube(img,np.array([[C[0],y],[C[0],C[1]+sg*50]]),[(0,.34,9.5,'navy'),(.34,.55,10.5,'gold'),(.55,1,(8,4.6),'cream')],warm=1,o=2)
j=np.array([C[0]+R*math.cos(math.radians(-45)),C[1]+R*math.sin(math.radians(-45))])
ball(img,*j,13.5,'gold');ball(img,*j,9.5,'navy',1.4)
over(img,hx('#1e8fe0'),aa(np.hypot(px-j[0],py-j[1])-5.4));over(img,hx('#8df1ff'),aa(np.hypot(px-j[0]+.4,py-j[1]+.4)-3.9));over(img,hx('#ffffff'),aa(np.hypot(px-j[0]+1.4,py-j[1]+1.5)-1.5))
e=ring[-1];ball(img,*e,6.2,'steel',2.2);over(img,hx('#8df1ff'),aa(np.hypot(px-e[0],py-e[1])-3));screen(img,np.exp(-(np.hypot(px-e[0],py-e[1])/11)**2),'#38c8ff',.7)
# --- the crystal: cut faces, inner light, sharp edges
cx,cy=C
V=dict(T=(cx+1,cy-43),B=(cx-1,cy+43),a=(cx-25,cy-15),b=(cx-10,cy-21),c=(cx+11,cy-19),d=(cx+25,cy-12),e=(cx-25,cy+13),f=(cx-9,cy+18),g=(cx+12,cy+20),h=(cx+25,cy+15))
g=lambda i,a,b,x='x1="0" y1="0" x2="1" y2="1"':f'<linearGradient id="{i}" {x}><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient>'
F=[('T','a','b',None,'#ffe9a0','#ffb840'),('T','b','c',None,'#fffbe0','#ffd35c'),('T','c','d',None,'#ffb03a','#dd6a1e'),('a','b','f','e','#ffb63c','#ffd976'),('b','c','g','f','#ffe99a','#fff8d4'),('c','d','h','g','#f08626','#ffb640'),('e','f','B',None,'#ffa836','#ee7a22'),('f','g','B',None,'#ffe48c','#ffb53c'),('g','h','B',None,'#ee7f24','#c4501f')]
pts=lambda k:' '.join('%.1f,%.1f'%V[q] for q in k if q)
hull=pts('Tdh')+' '+pts('Bea');hull=' '.join('%.1f,%.1f'%V[q] for q in ['T','d','h','B','e','a'])
D=''.join(g('f%d'%i,f[4],f[5]) for i,f in enumerate(F))+'<radialGradient id="in"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".45" stop-color="#fff6c4" stop-opacity=".6"/><stop offset="1" stop-color="#ffd968" stop-opacity="0"/></radialGradient><linearGradient id="bm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5fd8ff" stop-opacity="0"/><stop offset=".5" stop-color="#c9f8ff" stop-opacity=".85"/><stop offset="1" stop-color="#5fd8ff" stop-opacity="0"/></linearGradient><filter id="s"><feGaussianBlur stdDeviation=".7"/></filter><filter id="s2"><feGaussianBlur stdDeviation="2"/></filter><clipPath id="k"><polygon points="'+hull+'"/></clipPath>'
def band(y,r,ry,bk): 
    f='0 0 1' if bk else '0 0 0';p=f'M{cx-r} {y}A{r} {ry} {f} {cx+r} {y}'
    return f'<g transform="rotate(-7 {cx} {y})"><path d="{p}" fill="none" stroke="#1c9cff" stroke-width="7" opacity=".55" filter="url(#s2)"/><path d="{p}" fill="none" stroke="#1f7fd8" stroke-width="{2.6 if bk else 4.4}"/><path d="{p}" fill="none" stroke="{"#7fd9ff" if bk else "#d6fbff"}" stroke-width="{1.3 if bk else 2.2}"/></g>'
b=f'<rect x="{cx-7}" y="{cy-51}" width="14" height="102" fill="url(#bm)" filter="url(#s)"/>'+band(cy-22,40,9,1)+band(cy+23,40,9,1)
b+=f'<polygon points="{hull}" fill="#2c0f2c" stroke="#2c0f2c" stroke-width="5.600" stroke-linejoin="round"/>'
b+=''.join(f'<polygon points="{pts(f[:4])}" fill="url(#f{i})" stroke="url(#f{i})" stroke-width=".6"/>' for i,f in enumerate(F))
b+=f'<g clip-path="url(#k)"><ellipse cx="{cx}" cy="{cy}" rx="15" ry="25" fill="url(#in)" opacity=".75"/><polygon points="{cx-20},{cy-11} {cx-14},{cy-14} {cx-13},{cy+9} {cx-20},{cy+6}" fill="#fff" opacity=".6"/><polygon points="{cx+15},{cy-10} {cx+18},{cy-9} {cx+18},{cy+10} {cx+15},{cy+13}" fill="#fff1bd" opacity=".55"/><polygon points="{cx-2},{cy+22} {cx+7},{cy+23} {cx},{cy+36}" fill="#fff" opacity=".45"/><path d="M{cx-22} {cy+18}L{cx-2} {cy+40}" stroke="#8fd8ff" stroke-width="2.500" opacity=".8"/></g>'
ed=lambda q,o,w=1.1:f'<path d="M{V[q[0]][0]} {V[q[0]][1]}L{V[q[1]][0]} {V[q[1]][1]}" stroke="#fffbe6" stroke-width="{w}" opacity="{o}" stroke-linecap="round"/>'
b+=ed('Tb',.95)+ed('Tc',.8)+ed('ab',.9)+ed('bc',1,1.4)+ed('cd',.7)+ed('bf',.9)+ed('cg',.75)+ed('ef',.6)+ed('fg',.8)+ed('gh',.5)+ed('fB',.6)+ed('gB',.5)+ed('Ta',.8,1.5)
b+=band(cy-22,40,9,0)+band(cy+23,40,9,0)
star=lambda x,y,r,c='#fff',o=1:f'<path d="M{x} {y-r}Q{x+r*.13} {y-r*.13} {x+r} {y}Q{x+r*.13} {y+r*.13} {x} {y+r}Q{x-r*.13} {y+r*.13} {x-r} {y}Q{x-r*.13} {y-r*.13} {x} {y-r}Z" fill="{c}" opacity="{o}"/>'
b+=star(cx-10,cy-21,10)+star(cx+40,cy-1,4.5,'#fff0b0')+star(cx-41,cy+3,4,'#fff0b0')+star(cx+33,cy-38,3.2,'#bff4ff')+star(cx-34,cy+37,3.6,'#bff4ff')
put(img,b,D);screen(img,np.exp(-(d/30)**2),'#ffcf60',.14)

# --- canopy
ang=math.radians(67);HX,HY=636,436;LL=385
def loc(x,y): return np.stack([HX+x*math.cos(ang)+y*math.sin(ang),HY-x*math.sin(ang)+y*math.cos(ang)],-1)
domeL=np.r_[bez((0,0),(10,-70),(70,-163),(190,-163)),bez((190,-163),(300,-155),(372,-70),(LL,0))[1:]];dome=loc(domeL[:,0],domeL[:,1])
t=np.linspace(math.pi,0,500);W_=21;near=loc(LL/2+LL/2*np.cos(t),W_*np.sin(t));far=loc(LL/2+LL/2*np.cos(t),-W_*np.sin(t)*.9)
lx=(px-HX)*math.cos(ang)-(py-HY)*math.sin(ang);ly=(px-HX)*math.sin(ang)+(py-HY)*math.cos(ang)
poly=np.r_[dome,near[::-1]];gm=np.zeros((H,W),np.uint8);cv2.fillPoly(gm,[np.int32((poly-[X0,Y0])*S*16)],255,cv2.LINE_AA,4);gm=gm/255.
dd=cKDTree(dome).query(PT)[0].reshape(H,W).astype(np.float32)
tube(img,far,[(0,.03,4,'navy'),(.03,.97,3.4,'cream'),(.97,1,4,'navy')],warm=0,o=1.8)
fres=np.clip(np.exp(-dd/9)*.62+np.exp(-dd/40)*.30,0,1);shade=.11+.09*ss(60,300,lx)
tint=hx('#4d86f0')+(hx('#a6dcff')-hx('#4d86f0'))*np.clip(fres*1.3,0,1)[...,None]
over(img,tint,gm*np.clip(shade+fres,0,.8))
# warm light of the lantern caught in the glass
wl=np.exp(-(np.hypot(px-592,(py-262)*.55)/26)**2);screen(img,wl*gm,'#ffb04a',.2)
def soft(ptsL,o,blur=1.2,col='#ffffff',fade=None):
    a=np.zeros((H,W),np.uint8);q=loc(np.array([p[0] for p in ptsL],float),np.array([p[1] for p in ptsL],float));cv2.fillPoly(a,[np.int32((q-[X0,Y0])*S*16)],255,cv2.LINE_AA,4);a=cv2.GaussianBlur(a,(0,0),blur*S)/255.*gm*o
    if fade is not None:a=a*fade
    over(img,hx(col),a)
def arc(a,b,o1,o2):   # a sheen that follows the curve of the glass
    k=domeL[int(a*len(domeL)):int(b*len(domeL))];ctr=np.array([190,-45.]);f=np.sin(np.linspace(0,math.pi,len(k)))[:,None]**.6
    A=ctr+(k-ctr)*o1;B=ctr+(k-ctr)*(o1-(o1-o2)*f);return np.r_[A,B[::-1]]
soft(arc(.5,.9,.91,.72),.5,.7,fade=.45+.55*ss(120,330,lx));soft(arc(.53,.8,.66,.62),.3,.8);soft(arc(.14,.33,.89,.76),.34,.8);soft(arc(.92,.955,.9,.76),.5,.6)
soft([(150,4),(205,-112),(236,-112),(186,10)],.15,1.2);soft([(198,12),(248,-108),(258,-108),(210,14)],.15,1.2)
# rib and edge of the glass
rib=loc(*bez((118,18),(94,-40),(106,-108),(137,-150)).T);tube(img,rib,[(0,.05,6,'gold'),(.05,1,(4.4,3),'cream')],warm=.7,o=1.9)
tube(img,dome,[(0,1,2.3,'steel')],o=2)
over(img,hx('#7fd4ff'),aa(np.abs(dd-4.6)-.55)*gm*.75)
tube(img,near,[(0,.05,9.5,'navy'),(.05,.075,9.8,'gold'),(.075,.3,(7.2,7.6),'cream'),(.3,.32,9,'gold'),(.32,.36,8.4,'navy'),(.36,.38,9,'gold'),(.38,.7,7.6,'cream'),(.7,.72,9,'gold'),(.72,.93,(7.4,6.8),'cream'),(.93,.95,8.6,'gold'),(.95,1,8,'navy')],led=[(.42,.66,.05)])
# clasp at the tip, telescopic support, hinge
tip=loc(np.array([LL-10.,LL+9]),np.array([0.,0]));tube(img,tip,[(0,.25,10,'gold'),(.25,.8,11,'navy'),(.8,1,8.5,'steel')])
q=loc(np.array(92.),np.array(17.));p0=np.array([691.,464.]);k=q-p0
tube(img,np.array([p0+k*.4,q]),[(0,1,3.2,'steel')],o=2);tube(img,np.array([p0,p0+k*.56]),[(0,.1,6.6,'gold'),(.1,.85,5.6,'navy'),(.85,1,6.8,'gold')],o=2.1)
ball(img,*q,5.6,'gold',2);ball(img,*p0,8,'gold');ball(img,*p0,4,'navy',1.2)
ball(img,HX,HY,18.5,'cream',2.6);ball(img,HX,HY,12.5,'navy',1.6)
for a in range(6):
    A=math.radians(a*60+20);ball(img,HX+15.4*math.cos(A),HY+15.4*math.sin(A),1.5,'gold',.7)
r=np.hypot(px-HX,py-HY);over(img,hx('#1b86dd'),aa(r-7.2));over(img,hx('#8df1ff'),aa(r-5.2));over(img,hx('#fff'if 0 else'#ffffff'),aa(np.hypot(px-HX+1.8,py-HY+2)-2));screen(img,np.exp(-(r/17)**2),'#38c8ff',.4)
small=cv2.resize(np.clip(img,0,255),(X1-X0,Y1-Y0),interpolation=cv2.INTER_AREA);base=cv2.resize(bg,(X1-X0,Y1-Y0),interpolation=cv2.INTER_AREA)
out=src.copy();dl=np.abs(small-base).max(2,keepdims=True);out[Y0:Y1,X0:X1]=np.where(dl>.8,small,src[Y0:Y1,X0:X1])
cv2.imwrite('hq.png',np.clip(out,0,255)[...,::-1].astype(np.uint8));cv2.imwrite('hqz.png',np.clip(out,0,255)[30:520,330:930,::-1].astype(np.uint8))
