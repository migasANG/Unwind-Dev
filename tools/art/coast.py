"""The Coast at night: his painting (scenes/coast.png, 1672 x 941; enlarged twice by an upscaler) taken apart, so that what moved before still moves.
   python3 -I tools/art/coast.py enlarged.png out-folder
   Lifted out of it: the stars (drawn by the game, so that they twinkle), four clouds, the beam of the lighthouse, the moon's trail and the lighthouse's own on the water, and the lines of the swell.
   What was behind them is filled with the sky and the sea around it. Places are written down in the pixels of the 1672 x 941 picture."""
import sys,json,numpy as np,cv2
src,D=sys.argv[1],sys.argv[2];K=2
I=cv2.cvtColor(cv2.imread(src),cv2.COLOR_BGR2RGB).astype(np.float32);H,W=I.shape[:2];yy,xx=np.mgrid[0:H,0:W].astype(np.float32);px,py=xx/K,yy/K
def fill(a,known):   # smooth: from ever smaller pictures (push and pull)
    k=known.astype(np.float32)
    def go(c,w):
        if min(w.shape)<=4: return c/np.maximum(w,1e-6)[...,None]
        sz=(max(1,w.shape[1]//2),max(1,w.shape[0]//2));c2=cv2.resize(c,sz,interpolation=cv2.INTER_AREA);w2=cv2.resize(w,sz,interpolation=cv2.INTER_AREA);s=np.minimum(w2*4,1);q=s/np.maximum(w2,1e-9);low=go(c2*q[...,None],s);up=cv2.resize(low,(w.shape[1],w.shape[0]),interpolation=cv2.INTER_CUBIC);return c+(1-w)[...,None]*up
    return go(a*k[...,None],k)
def grow(m,r): return cv2.dilate(m.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1)))>0
def shrink(m,r): return cv2.erode(m.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1)))>0
box=lambda x0,y0,x1,y1:(px>=x0)&(px<=x1)&(py>=y0)&(py<=y1)
sky=py<619;tower=(py>340)&(px>1338)&(px<1672)&((px<1416)|(py>430))|(py>545)&(px>1235)
L=I@np.array([.3,.59,.11],np.float32)
# --- stars
base=cv2.medianBlur(I.astype(np.uint8),41).astype(np.float32);d=L-base@np.array([.3,.59,.11],np.float32);moon=np.hypot(px-835,py-173)<62
st=(d>9)&sky&~tower&~moon&~((px>800)&(py>390)&(py<480)&(px<1340));n,lab,stat,cen=cv2.connectedComponentsWithStats(st.astype(np.uint8),connectivity=8);stars=[];sm=np.zeros((H,W),bool)
for i in range(1,n):
    x,y,w,h,a=stat[i]
    if w>26 or h>26 or a<6: continue
    m=lab==i;e=float(d[m].sum())/200;r=np.sqrt(e/np.pi)/K;cx,cy=(xx[m]*d[m]).sum()/d[m].sum()/K,(yy[m]*d[m]).sum()/d[m].sum()/K;stars.append([round(float(cx),1),round(float(cy),1),round(float(max(.7,r*1.12)),2),round(float(min(1,d[m].max()/190)),2)]);sm|=m
sm=grow(sm,5);print('stars',len(stars))
# --- clouds: clearly brighter and bluer than the sky
C=[(17,183,387,305),(424,316,694,406),(1016,261,1248,345),(1376,102,1672,217)];cm=np.zeros((H,W),bool)
for c in C: cm|=box(c[0]-9,c[1]-9,c[2]+9,c[3]+9)
# --- the beam: a wedge from the lamp to the left
q=1352-px;top,low=394+q*.040,410+q*.176;beam=(px<1354)&(px>200)&(py>top-8)&(py<low+10)&sky;tower&=~((px<1349)&(py>385)&(py<412))
hold=sky&~sm&~cm&~beam&~grow(tower,14)&~(np.hypot(px-1376,py-400)<20)
# the sky: gently curved all over, and the two glows in it
def terms(x,y):
    u,v=x/836-1,y/310-1;T=[u**a*v**b for a in range(5) for b in range(6) if a+b<=6];rm=np.hypot(x-835,y-173);rl=np.hypot(x-1376,y-400);T+=[np.exp(-rm/s) for s in(25,50,90,160)]+[np.exp(-rl/s) for s in(15,30,60)];return np.stack([t.astype(np.float32) for t in T],-1)
far=hold&~(np.hypot(px-835,py-173)<66);ids=np.flatnonzero(far.ravel())[::97];A=terms(px.ravel()[ids],py.ravel()[ids]);co=np.linalg.lstsq(A,I.reshape(-1,3)[ids],rcond=None)[0]
sm8=terms(cv2.resize(px,(W//8,H//8),interpolation=cv2.INTER_AREA),cv2.resize(py,(W//8,H//8),interpolation=cv2.INTER_AREA))@co;model=cv2.resize(sm8.astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC);res=fill(I-model,hold);S=np.where(hold[...,None],I,model+cv2.GaussianBlur(res,(0,0),6));print('sky fits to',np.abs((I-model)[far]).mean())
def soft(m,r): return cv2.GaussianBlur(m.astype(np.float32),(0,0),r)[...,None]
out=I.copy();gone=(sm|beam)&sky&~tower
names=[];place=[]
def save(name,rgb,a,x0,y0,x1,y1):
    X0,Y0,X1,Y1=[int(round(v*K)) for v in(x0,y0,x1,y1)];im=np.dstack([rgb[Y0:Y1,X0:X1],a[Y0:Y1,X0:X1]*255]);cv2.imwrite(D+'/coast-'+name+'.png',cv2.cvtColor(np.clip(np.round(im),0,255).astype(np.uint8),cv2.COLOR_RGBA2BGRA));return [x0,y0,x1-x0,y1-y0]
info={'stars':stars};back=np.zeros((H,W),bool)
for i,c in enumerate(C):
    b=box(c[0]-9,c[1]-9,c[2]+9,c[3]+9)&~sm;dd=np.abs(I-S).sum(-1);m=b&(dd>19);n,lab,stat,_=cv2.connectedComponentsWithStats(m.astype(np.uint8));k=1+np.argmax(stat[1:,4]);m=lab==k;m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((25,25),np.uint8));inv=np.zeros((H+2,W+2),np.uint8);f=m.copy();cv2.floodFill(f,inv,(0,0),1);m=(m>0)|(f==0);xs=np.where(m)[1];low_=(py>c[3]-16)&(xx>=xs.min())&(xx<=xs.max());m|=low_&(cv2.morphologyEx((m&low_).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((1,161),np.uint8))>0);m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))>0;back|=grow(m,7)
    if i<3: inn=shrink(m,4);col=fill(I,inn);col=np.where(inn[...,None],I,col);a=np.clip((cv2.GaussianBlur(m.astype(np.float32),(0,0),3.2)-.58)*3.4+.5,0,1);ys,xs=np.where(m);info['cloud%d'%(i+1)]=save('cloud-%d'%(i+1),col,a,int(xs.min()/K)-2,int(ys.min()/K)-2,int(xs.max()/K)+3,int(ys.max()/K)+3)
    else: ys,xs=np.where(m);info['cloud4']=[float(xs.min()/K),float(ys.min()/K),float(ys.max()/K)]
# the beam itself, as light: how much of a warm white lies over the sky
F=np.array([255,236,200],np.float32);num=((I-S)*(F-S)).sum(-1);a=np.nan_to_num(np.clip(num/np.maximum(((F-S)**2).sum(-1),1),0,1));a=np.nan_to_num(fill(np.repeat(a[...,None],3,2),~grow(sm,3))[...,0]);a=cv2.GaussianBlur(a,(0,0),2.2);edge=np.clip((py-top+8)/5,0,1)*np.clip((low+10-py)/7,0,1)*np.clip((px-230)/150,0,1);a=np.where(beam,np.clip(a-.006,0,1)*edge,0);info['beam']=save('beam',np.broadcast_to(F,I.shape),a,200,370,1352,612);print('beam up to',a.max())
g=soft(gone|back,2.5);out=out*(1-g)+S*g
# --- the sea
sea=py>=620.9;isle=(px>1105)&(py<694)&~((px>1310)&(px<1445)&(py>674));tr=box(700,620.9,970,941);re=box(1310,674,1445,941)
v=cv2.medianBlur(I.astype(np.uint8),61).astype(np.float32);ln=(L-v@np.array([.3,.59,.11],np.float32)>3.2)&sea&~isle&(py>645);ln=grow(ln,4)&~(box(752,618,918,941)|box(1338,674,1414,941))
ks=sea&~isle&~tr&~re&~ln;M=fill(I,ks);M=np.where(ks[...,None],I,cv2.GaussianBlur(M,(0,0),3))
# under the trail the sea is as on both sides of it, row by row
info['trail']=None
for name,(x0,x1,y0) in {'trail':(700,970,621),'lamp':(1310,1445,676)}.items():
    X0,X1,Y0=int(x0*K),int(x1*K),int(y0*K);t=np.linspace(0,1,X1-X0,dtype=np.float32)[None,:,None];l=cv2.GaussianBlur(M[Y0:,X0-16:X0-4].mean(1,keepdims=True),(1,0),0,sigmaY=5) if False else M[Y0:,X0-24:X0-4].mean(1,keepdims=True);r=M[Y0:,X1+4:X1+24].mean(1,keepdims=True);l=cv2.GaussianBlur(l,(1,0) if False else (1,41),8).reshape(l.shape);r=cv2.GaussianBlur(r,(1,41),8).reshape(r.shape);M[Y0:,X0:X1]=l*(1-t)+r*t
    w=I[Y0:,X0:X1];b=M[Y0:,X0:X1];F2=np.array([255,226,172],np.float32);a=np.clip((w[...,0]-b[...,0])/(F2[0]-b[...,0]),0,1);a=np.clip((a-.02)*1.15,0,1);edge=np.minimum(1,np.minimum(np.arange(X1-X0),np.arange(X1-X0)[::-1])/((50 if name=='trail' else 28)*K)).astype(np.float32)[None];a=a*edge;col=np.clip((w-(1-a[...,None])*b)/np.maximum(a[...,None],.1),0,255);col=np.where(a[...,None]>.1,col,F2);A4=np.zeros((H,W),np.float32);A4[Y0:,X0:X1]=a;C4=np.zeros_like(I);C4[Y0:,X0:X1]=col;info[name]=save(name,C4,A4,x0,y0,x1,941)
# the swell: bright blue lines
F3=np.array([62,98,224],np.float32);a=np.clip(((I-M)*(F3-M)).sum(-1)/((F3-M)**2).sum(-1),0,1);a=np.where(ln,np.clip((a-.02)*1.02,0,1),0);a*=1-np.maximum(np.where(tr,np.clip(np.minimum(px-700,970-px)/50,0,1),0),np.where(re,np.clip(np.minimum(px-1310,1445-px)/28,0,1),0));rows=a.sum(1);info['swell']=save('swell',np.broadcast_to(F3,I.shape),a,0,645,1672,941)
g=soft((sea&~isle&ln)|tr|re&(py>677),1.2);g=np.where((py<620.9)[...,None],0,g);out=out*(1-g)+M*g;t=np.linspace(0,1,600)[:,None]
for r in range(1236,1242): out[r,1370:1970]=I[r,1340:1366].mean(0)*(1-t)+I[r,1974:2000].mean(0)*t
cv2.imwrite(D+'/coast-sea.png',cv2.cvtColor(np.clip(np.round(out+np.random.default_rng(1).uniform(-.5,.5,out.shape)),0,255).astype(np.uint8),cv2.COLOR_RGB2BGR));json.dump(info,open(D+'/coast.json','w'));print({k:v for k,v in info.items() if k!='stars'});print('rows of the swell',[round(float(y)/K) for y in np.where((rows[1:-1]>rows[:-2])&(rows[1:-1]>=rows[2:])&(rows[1:-1]>rows.max()*.25))[0]][:60])
