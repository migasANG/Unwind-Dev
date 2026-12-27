import cv2,numpy as np
K=4
def P(shape,polys=(),circ=(),ell=(),rect=()):
    m=np.zeros(shape[:2],np.uint8); q=lambda p:np.round(np.array(p,float)*K*16).astype(np.int32)
    for p in polys: cv2.fillPoly(m,[q(p)],255,cv2.LINE_AA,4)
    for x,y,r in circ: cv2.circle(m,(int(x*K*16),int(y*K*16)),int(r*K*16),255,-1,cv2.LINE_AA,4)
    for x,y,a,b in ell: cv2.ellipse(m,(int(x*K),int(y*K)),(int(a*K),int(b*K)),0,0,360,255,-1,cv2.LINE_AA)
    for x0,y0,x1,y1 in rect: cv2.rectangle(m,(int(x0*K),int(y0*K)),(int(x1*K),int(y1*K)),255,-1)
    return m
def harmonic(im,unk,box):   # smooth fill of the unknown pixels from the known ones around them
    x0,y0,x1,y1=[v*K for v in box]; s=8; sub=im[y0:y1,x0:x1]; u=unk[y0:y1,x0:x1]
    h,w=sub.shape[0]//s,sub.shape[1]//s; kn=(u<4).astype(np.float32); wt=cv2.resize(kn,(w,h),interpolation=cv2.INTER_AREA)
    c=cv2.resize(sub.astype(np.float32)*kn[...,None],(w,h),interpolation=cv2.INTER_AREA)/np.maximum(wt,1e-3)[...,None]; k=wt>.6
    f=np.where(k[...,None],c,np.nan); 
    for y in range(h):
        r=f[y]; ok=k[y]; f[y]=np.where(ok[:,None],r,np.nanmean(r[ok],0) if ok.any() else np.nan)
    for y in range(h):
        if np.isnan(f[y]).any(): f[y]=f[y-1]
    c0=f.astype(np.float32); g=c0.copy()
    for _ in range(6000):
        p=cv2.copyMakeBorder(g,1,1,1,1,cv2.BORDER_REPLICATE); g=(p[:-2,1:-1]+p[2:,1:-1]+p[1:-1,:-2]+p[1:-1,2:])/4; g[k]=c0[k]
    out=im.copy(); out[y0:y1,x0:x1]=np.clip(cv2.resize(g,(x1-x0,y1-y0),interpolation=cv2.INTER_CUBIC),0,255); return out
def mix(a,b,m,feather=0):
    if feather: m=cv2.GaussianBlur(m,(0,0),feather*K)
    w=(m/255.)[...,None]; return np.clip(a*(1-w)+b*w+.5,0,255).astype(np.uint8)
def cut(im,box,name,mask=None,bg=None,keep=None):
    x0,y0,x1,y1=[v*K for v in box]; s=im[y0:y1,x0:x1]
    if mask is None:
        m=np.zeros(s.shape[:2],np.uint8); e=8
        cv2.grabCut(s,m,(e,e,s.shape[1]-2*e,s.shape[0]-2*e),np.zeros((1,65)),np.zeros((1,65)),7,cv2.GC_INIT_WITH_RECT); m=((m==1)|(m==3)).astype(np.uint8)*255
        n,l,st,_=cv2.connectedComponentsWithStats(m); 
        m=np.where(np.isin(l,[i for i in range(1,n) if st[i,4]>300]),255,0).astype(np.uint8)
        a=cv2.GaussianBlur(cv2.erode(m,np.ones((3,3),np.uint8)),(0,0),1.2)
    else: a=mask[y0:y1,x0:x1]
    cv2.imwrite(name+'.png',np.dstack([s,a])); full=np.zeros(im.shape[:2],np.uint8); full[y0:y1,x0:x1]=a; return full
def erase(im,m,grow=2.2,r=9):   # inpaint at quarter size: only small, soft areas
    d=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(grow*K)*2+1,)*2)); ys,xs=np.where(d>0); p=40
    x0,x1,y0,y1=max(0,xs.min()-p),min(im.shape[1],xs.max()+p),max(0,ys.min()-p),min(im.shape[0],ys.max()+p)
    s=im[y0:y1,x0:x1]; sm=cv2.resize(s,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA); dm=cv2.resize(d[y0:y1,x0:x1],(sm.shape[1],sm.shape[0]),interpolation=cv2.INTER_NEAREST)
    f=cv2.resize(cv2.GaussianBlur(cv2.inpaint(sm,(dm>0).astype(np.uint8),r,cv2.INPAINT_TELEA),(0,0),2),(s.shape[1],s.shape[0]),interpolation=cv2.INTER_CUBIC)
    o=im.copy(); o[y0:y1,x0:x1]=mix(s,f,d[y0:y1,x0:x1],.5); return o

def ground(im,f,n=110):     # the ground goes on below the old edge: the last rows, spread and slowly shifted
    H,W=im.shape[:2]; row=cv2.GaussianBlur(im[H-10*K:H-2*K].astype(np.float32).mean(0)[None],(0,0),1.2*K)[0]
    t=np.arange(n*K)[:,None]/K; x=np.arange(W)[None]/K; mx=np.clip(f(x,t),0,W/K-1)*K
    e=cv2.remap(np.repeat(row[None],8,0),mx.astype(np.float32),np.full(mx.shape,3,np.float32),cv2.INTER_LINEAR); e=e*(1-.16*(t/n)[...,None])
    o=np.vstack([im,np.clip(e,0,255).astype(np.uint8)]); a=o[H-14*K:H+14*K].copy(); b=cv2.GaussianBlur(a,(0,0),3*K); w=np.clip(1-abs(np.arange(28*K)/K-14)/9,0,1)[:,None,None]; o[H-14*K:H+14*K]=(a*(1-w)+b*w).astype(np.uint8); return o
def dab(im,ells,grow=1): return erase(im,P(im.shape,ell=ells),grow,7)
# ---- farm
A=cv2.imread('farm4.png'); S=A.shape
sails=P(S,polys=[[(754,72),(772,46),(846,83),(836,112),(856,121),(850,128),(756,81)],[(904,20),(932,39),(890,115),(866,103),(858,122),(850,119),(862,98),(898,22)],[(880,126),(959,163),(941,197),(866,159),(872,136),(852,125),(856,118)],[(819,130),(846,142),(850,122),(857,124),(845,150),(808,224),(774,207)]])
sky=harmonic(A,cv2.dilate(cv2.max(sails,P(S,polys=[[(806,140),(848,94),(884,135),(892,200),(806,200)]],rect=[(880,158,934,200)])),np.ones((25,25),np.uint8)),(690,0,1010,196))
m=cv2.dilate(sails,np.ones((13,13),np.uint8)); m[196*K:]=0
m=cv2.max(m,P(S,polys=[[(804,142),(848,94),(884,138),(884,160),(804,196)]])); m[190*K:,:860*K]=0; m[198*K:]=0
B=mix(A,sky,m,.6)
cock=(1392,8,1466,92); s=A[cock[1]*K:cock[3]*K,cock[0]*K:cock[2]*K].astype(int); d=np.clip((190-s[...,0])*255/70,0,255).astype(np.uint8); dm=np.zeros(S[:2],np.uint8); dm[cock[1]*K:cock[3]*K,cock[0]*K:cock[2]*K]=d; dm[90*K:]=0
cut(A,cock,'cock',dm); sk2=harmonic(B,cv2.dilate(P(S,rect=[cock]),np.ones((9,9),np.uint8)),(1340,0,1500,90)); g=cv2.dilate(dm,np.ones((37,37),np.uint8)); g[88*K:]=0; B=mix(B,sk2,g,.5)
for n,b in (('hen1',(1330,386,1402,447)),('hen2',(1406,388,1470,446)),('bluebird',(1222,222,1274,262)),('robin',(120,84,180,128))): B=erase(B,cut(A,b,n))
for n,b in (('cloud1',(1072,22,1256,94)),('cloud2',(534,150,658,200))):
    s=A[b[1]*K:b[3]*K,b[0]*K:b[2]*K].astype(float); bg=harmonic(A,P(S,rect=[(b[0]+4,b[1]+3,b[2]-4,b[3]-3)]),b)[b[1]*K:b[3]*K,b[0]*K:b[2]*K].astype(float)
    a=np.clip((s[...,2]-bg[...,2]-18)/70,0,1); col=np.where(a[...,None]>.05,np.clip((s-bg*(1-a[...,None]))/np.maximum(a[...,None],.05),0,255),s); cv2.imwrite(n+'.png',np.dstack([col,a*255]).astype(np.uint8))
    o=np.zeros(S[:2],np.uint8); o[b[1]*K:b[3]*K,b[0]*K:b[2]*K]=(a>.02)*255; o=cv2.dilate(o,np.ones((9,9),np.uint8)); f=B.copy(); f[b[1]*K:b[3]*K,b[0]*K:b[2]*K]=bg; B=mix(B,f,o,.4)
B=dab(B,[(290,419,18,12),(645,428,14,10),(1050,443,14,16),(1082,440,24,17),(1096,447,12,10),(1125,444,14,10),(1298,441,15,9),(1495,440,15,11),(1537,447,16,9),(1370,432,44,17),(1440,432,42,17),(345,447,16,8),(1212,455,14,7)])
B=ground(B,lambda x,t:np.clip(x+1.5*t,318,1480)); cv2.imwrite('farmB.png',B)
# ---- fair
A=cv2.imread('fair4.png'); S=A.shape
unk=P(S,circ=[(1349,169,196)],rect=[(1140,165,1166,255),(1158,150,1200,215),(1300,205,1600,255),(1535,140,1672,255)])
sky=A.copy(); L=np.median(A[:,1134*K:1144*K],1); R=np.median(A[:,1516*K:1534*K],1); L=cv2.GaussianBlur(L[:,None].astype(np.float32),(1,0),sigmaX=.1,sigmaY=6*K)[:,0] if 0 else L
from numpy import convolve
def sm(v):
    k=np.ones(49*K)/(49*K); return np.stack([convolve(np.pad(v[:,c].astype(float),(24*K,25*K-1),'reflect',reflect_type='odd'),k,'valid') for c in range(3)],1)
top=sm(L[:228*K]); rt=top.copy(); rt[:118*K]=sm(R[:118*K]); off=rt[116*K]-top[116*K]; rt[118*K:]=top[118*K:]+off*np.linspace(1,0,110*K)[:,None]
u=np.clip((np.arange(S[1])/K-1134)/391,0,1)[None,:,None]; sky[:228*K]=top[:,None]*(1-u)+rt[:,None]*u; sky[228*K:300*K]=sky[228*K-1]
wm=P(S,circ=[(1349,169,186)]); wm[:, :1159*K]=0; wm=cv2.max(wm,P(S,rect=[(1159,174,1200,200)])); wm=cv2.max(wm,P(S,rect=[(1222,236,1535,300)])); wm=cv2.max(wm,P(S,rect=[(1300,200,1535,240)])); B=mix(A,sky,wm,2.2); wn=cv2.erode(wm,np.ones((9,9),np.uint8)); B=mix(B,sky,wn,.5)
right=P(S,polys=[[(1545,260),(1545,226),(1562,218),(1590,222),(1590,300),(1545,300)]])
clean=A[:,1040*K:1135*K].copy(); clean[296*K:320*K,2*K:40*K]=clean[322*K:322*K+1,2*K:40*K]; patch=np.zeros_like(A); pm=np.zeros(S[:2],np.uint8); src=A[:,1040*K:1135*K]
for i in range(4):
    x=(1222+i*95)*K; q=(src if i==0 else clean); q=q if i%2==0 else q[:,::-1]; patch[:,x:x+95*K]=q
dark=np.clip((112-patch[...,2].astype(int))*255/22,0,255).astype(np.uint8); dark[300*K:]=255; dark[:237*K]=0; dark[392*K:]=0; dark[:, :1222*K]=0; dark[:,1602*K:]=0
hide=np.zeros(S[:2],np.uint8); hide[236*K:404*K,1222*K:1590*K]=255; ramp=np.ones(S[1]); ramp[1222*K:1234*K]=np.linspace(0,1,12*K); ramp[1576*K:1590*K]=np.linspace(1,0,14*K); hide[:300*K,1540*K:]=0; hide[236*K:300*K,1526*K:1540*K]=np.linspace(255,0,14*K).astype(np.uint8)
dark=(np.minimum(dark,hide)*ramp[None]).astype(np.uint8); B=mix(B,patch,dark)
B[392*K:404*K,1330*K:1580*K]=(lambda a,b,t:a[:,None]*(1-t)+b[:,None]*t)(A[392*K:404*K,1322*K].astype(float),A[392*K:404*K,1586*K].astype(float),np.linspace(0,1,250*K)[None,:,None])
yell=lambda b:P(S,rect=[b])
f=(243,28,338,72); s=A[f[1]*K:f[3]*K,f[0]*K:f[2]*K].astype(int); a=np.clip((s[...,2]-s[...,0]-10)*255/80,0,255).astype(np.uint8); a[:, :int(4.6*K)]=0; fm=np.zeros(S[:2],np.uint8); fm[f[1]*K:f[3]*K,f[0]*K:f[2]*K]=a; cut(A,f,'flag',fm)
sk=harmonic(A,P(S,rect=[(240,26,342,76)]),(200,0,420,80)); g=cv2.dilate(fm,np.ones((13,13),np.uint8)); g[:, :int(248*K)]=0; B=mix(B,sk,g,.4)
b=(434,40,664,120); s=A[b[1]*K:b[3]*K,b[0]*K:b[2]*K].astype(float); bg=harmonic(A,P(S,rect=[(b[0]+3,b[1]+3,b[2]-3,b[3]-3)]),b)[b[1]*K:b[3]*K,b[0]*K:b[2]*K].astype(float); a=np.clip((s[...,2]-bg[...,2]-22)/42,0,1)
cv2.imwrite('cloudn.png',np.dstack([np.where(a[...,None]>.05,np.clip((s-bg*(1-a[...,None]))/np.maximum(a[...,None],.05),0,255),s),a*255]).astype(np.uint8)); o=np.zeros(S[:2],np.uint8); o[b[1]*K:b[3]*K,b[0]*K:b[2]*K]=(a>.02)*255; f2=B.copy(); f2[b[1]*K:b[3]*K,b[0]*K:b[2]*K]=bg; B=mix(B,f2,cv2.dilate(o,np.ones((9,9),np.uint8)),.4)
cut(A,(1330,320,1424,394),'pony1'); cut(A,(1488,316,1582,392),'pony2')
xs=[1322,1357,1395,1435,1478,1517,1554,1590]
c=P(S,polys=[[(1456,230),(1448,232),(1322,289),(1322,291),(1590,291),(1590,289),(1464,232)]],circ=[(1456,223,9.6)],ell=[((xs[i]+xs[i+1])/2,290,(xs[i+1]-xs[i])/2,16) for i in range(7)],rect=[(1434.5,316,1478,408),(1424,300,1487,318),(1332,406,1576,420)]); c[:289*K]=np.minimum(c[:289*K],P(S,polys=[[(1456,230),(1447,232),(1320,290),(1592,290),(1465,232)]],circ=[(1456,223,9.6)])[:289*K]); c=cv2.max(c,P(S,polys=[[(1332,406),(1577,406),(1576,432),(1570,434),(1336,434),(1331,430)]]))
cut(A,(1316,208,1596,438),'carousel',c); # the old balloons: every column of the tent wall goes straight down behind them
y0,y1=237,342
bm=P(S,ell=[(90,300,32,34),(131,272,32,37),(176,299,32,35)],rect=[(94,326,102,340),(126,300,137,344),(164,326,176,340)])
top=A[(y0-1)*K:(y0+1)*K].astype(float).mean(0); bot=A[(y1+3)*K:(y1+5)*K].astype(float).mean(0); rw=lambda y:A[y*K:(y+2)*K].astype(float).mean(0)
bot[99*K:113*K]=rw(364)[99*K:113*K]; bot[125*K:138*K]=bot[123*K]; bot[149*K:167*K]=rw(371)[149*K:167*K]
bot=cv2.medianBlur(bot[None].astype(np.uint8).repeat(3,0),5)[1].astype(float)
fy=np.clip((np.arange(S[0])/K-y0)/(y1-y0),0,1)[:,None,None]; wall=(bot[None]*(.94+.06*fy)).astype(np.uint8)
sh=P(S,ell=[(86,238,20,20),(108,238,20,20),(142,240,24,22),(181,240,22,22)]); wall=mix(wall,(wall*.8).astype(np.uint8),sh,1.5); B=mix(B,wall,cv2.dilate(bm,np.ones((9,9),np.uint8)),.4)
st=P(S,polys=[[(97,330),(101,330),(118,372),(131,404),(127,404),(112,372)],[(129,335),(134,335),(133,405),(129,405)],[(170,328),(166,328),(142,370),(131,404),(135,404),(150,370)]],rect=[(113,403,148,426)]); sw=cv2.dilate(st,np.ones((17,17),np.uint8)); sg=sw.copy(); sw[376*K:]=0; sg[:376*K]=0; B=mix(B,wall,sw,.4); cp=B.copy(); cp[377*K:428*K,100*K:166*K]=B[377*K:428*K,300*K:366*K]; B=mix(B,cp,P(S,rect=[(107,379,160,424)]),1.5)
cr=B.copy(); cr[255*K:377*K,99*K:141*K]=np.median(B[255*K:377*K,104*K:122*K],1)[:,None]; cr[330*K:377*K,99*K:141*K]=np.median(B[322*K:330*K,104*K:122*K],(0,1)); B=mix(B,cr,P(S,rect=[(99.5,268,140,376)]),.3)
B=dab(B,[(201,424,13,10),(236,437,18,17),(1287,436,19,16),(178,428,8,12)])
Lm=sm(np.median(A[:176*K,684*K:712*K],1)); Rm=sm(np.median(A[:176*K,1040*K:1064*K],1)); Lm[138*K:]=Rm[138*K:]+(Lm[137*K]-Rm[137*K]); u=np.clip((np.arange(S[1])/K-700)/350,0,1)[None,:,None]; sk=B.copy(); sk[:176*K]=Lm[:,None]*(1-u)+Rm[:,None]*u
mm=P(S,circ=[(833,77,124)]); mm[176*K:]=0; mm[:, 899*K:]=np.minimum(mm[:,899*K:],np.where(np.arange(S[0])[:,None]<120*K,255,0).astype(np.uint8)); B=mix(B,sk,mm,3)
# the old wires and bulbs go; new ones are drawn in the game
bl=[(232,83),(216,97),(199,109),(300,119),(168,128),(140,142),(339,142),(108,156),(379,159),(74,167),(419,173),(695,176),(458,183),(658,185),(758,183),(499,189),(620,190),(539,193),(580,193),(781,194),(1117,202),(812,205),(1078,214),(849,216),(1040,222),(887,224),(925,228),(1002,227),(964,229),(3,176),(1100,208)]
def poly(p,off=7): return [(x,y-off) for x,y in p]
wm=np.zeros(S[:2],np.uint8)
for x,y in bl: cv2.circle(wm,(x*K,y*K),33*K,255,-1)
q=lambda p:np.round(np.array(p,float)*K).astype(np.int32)
bs=sorted(set(bl)); la=[(0,164)]+poly([b for b in bs if b[0]<240 and b[0]>5])+[(245,74)]; lb=[(245,74)]+poly([b for b in bs if 240<b[0]<727])+[(727,160)]; lc=[(727,160)]+poly([b for b in bs if 727<b[0]<1140 and b[0]!=1100])+[(1165,172)]
for l in(la,lb,lc): cv2.polylines(wm,[q(l)],False,255,40*K)
keep=P(S,polys=[[(245,86),(440,240),(440,300),(50,300),(50,244)],[(16,262),(16,176),(22,176),(36,160),(52,176),(52,262)]],rect=[(718,160,737,400),(238,20,251,100),(456,208,640,300)]); wm=np.where(keep>0,0,wm).astype(np.uint8)
wm=np.maximum(wm,P(S,rect=[(1128,140,1172,236)])); wm[252*K:]=0; un=np.maximum(cv2.dilate(wm,np.ones((5,5),np.uint8)),cv2.dilate(keep,np.ones((25,25),np.uint8))); un[:,:int(56*K)]=np.maximum(un[:,:int(56*K)],P(S,rect=[(16,150,56,260)])[:,:int(56*K)])
f2=harmonic(B,un,(0,40,1176,248)); B=mix(B,f2,np.where(keep>0,0,cv2.GaussianBlur(wm,(0,0),3*K)*np.clip((249-np.arange(S[0])/K)/10,0,1)[:,None]).astype(np.uint8))
a0,a1=1141,1165; L=B[172*K:394*K,(a0-1)*K:a0*K].mean(1,keepdims=True); Q=B[172*K:394*K,a1*K:(a1+1)*K].mean(1,keepdims=True); u=np.linspace(0,1,(a1-a0)*K)[None,:,None]; L=cv2.GaussianBlur(L,(1,0),sigmaX=.1,sigmaY=1.5*K).reshape(L.shape) if 0 else L; B[172*K:394*K,a0*K:a1*K]=L*(1-u)+Q*u  # pole gone
B=ground(B,lambda x,t:np.clip(x,372,1090)); cv2.imwrite('fairB.png',B)
# bulbs
h=cv2.cvtColor(cv2.resize(A,(S[1]//4,S[0]//4),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2HSV); q=((h[...,0]>17)&(h[...,0]<34)&(h[...,2]>235)).astype(np.uint8); n,l,st,ce=cv2.connectedComponentsWithStats(q); print([(round(float(ce[i][0])),round(float(ce[i][1]))) for i in range(1,n) if 40<st[i,4]<260 and st[i,2]<22 and st[i,3]<22 and ce[i][1]<235])
