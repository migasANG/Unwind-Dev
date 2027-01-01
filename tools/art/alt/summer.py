"""The alternative Summer from Miguel's picture (summer.png, 1 January 2027), made twice as large first (summer2.png): its five clouds are taken out, since they drift, and the sky behind them filled in.
   Tall screens get more sky on top.   python3 -I summer.py summer2.png out-folder"""
import cv2,numpy as np,sys,json
src,out=sys.argv[1:3];S=2;a=cv2.imread(src).astype(np.float32);H,W=a.shape[:2];yy,xx=np.mgrid[0:H,0:W].astype(np.float32);px,py=xx/S,yy/S
def fill(c,known):
    k=known.astype(np.float32)
    def go(c,w):
        if min(w.shape)<=4: return c/np.maximum(w,1e-6)[...,None]
        sz=(max(1,w.shape[1]//2),max(1,w.shape[0]//2));c2=cv2.resize(c,sz,interpolation=cv2.INTER_AREA);w2=cv2.resize(w,sz,interpolation=cv2.INTER_AREA);s=np.minimum(w2*4,1);q=s/np.maximum(w2,1e-9);low=go(c2*q[...,None],s);return c+(1-w)[...,None]*cv2.resize(low,(w.shape[1],w.shape[0]),interpolation=cv2.INTER_CUBIC)
    return go(c*k[...,None],k)
ell=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
B,G,R=a[...,0],a[...,1],a[...,2]
# The sky: a pure blue, less and less of it towards the horizon. Its rows say what it looks like where a cloud is.
boxes={'big':(210,360,566,506),'small':(326,44,586,166),'third':(1039,24,1312,150),'fourth':(939,286,1245,417),'fifth':(1510,184,1672,268)}
inside=np.zeros((H,W),bool)
for x0,y0,x1,y1 in boxes.values(): inside|=(px>=x0)&(px<=x1)&(py>=y0)&(py<=y1)
blue=(B-R>70)&(B>G+12)&(py<560)&((px<1000)|(py<420));blue=cv2.erode(blue.astype(np.uint8),ell(6))>0;row=np.zeros((H,3),np.float32)
for y in range(1120):
    m=blue[y]&~inside[y]
    if m.sum()>40: row[y]=np.median(a[y][m],0)
row=cv2.GaussianBlur(row,(1,61),12);base=np.repeat(row[:,None],W,1);known=blue&~inside;sky=base+cv2.GaussianBlur(fill(a-base,known),(0,0),8)
info={};gone=np.zeros((H,W),np.float32);made={}
for n,(x0,y0,x1,y1) in boxes.items():
    b=(px>=x0)&(px<=x1)&(py>=y0)&(py<=y1)
    if n=='big': b&=~((px<290)&(py<418))
    white=np.array([255,252,250],np.float32);d=np.abs(a-sky).sum(-1);m=(b&(d>40)&(R-sky[...,2]>14)).astype(np.uint8);k,lab,st,_=cv2.connectedComponentsWithStats(m);m=(lab==1+np.argmax(st[1:,4])).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,ell(6));f=cv2.copyMakeBorder(m,1,1,1,1,cv2.BORDER_CONSTANT,value=0);q=f.copy();cv2.floodFill(q,None,(0,0),1);m=((f>0)|(q==0))[1:-1,1:-1].astype(np.uint8)
    inn=cv2.erode(m,ell(3))>0;col=np.where(inn[...,None],a,fill(a,inn));al=((a-sky)*(col-sky)).sum(-1)/np.maximum(((col-sky)**2).sum(-1),1);al=np.where(inn,1,np.clip(al,0,1))*(cv2.dilate(m,ell(2))>0);ys,xs=np.where(al>.03);c=[xs.min(),ys.min(),xs.max()+1,ys.max()+1]
    info[n]=[float(v)/S for v in(c[0],c[1],c[2]-c[0],c[3]-c[1])];made[n]=np.dstack([col,al*255])[c[1]:c[3],c[0]:c[2]];gone=np.maximum(gone,cv2.GaussianBlur((cv2.dilate(m,ell(7))>0).astype(np.float32),(0,0),2))
known=blue&(gone<.004);sky=base+fill(a-base,known);sky=np.where(known[...,None],sky,base+cv2.GaussianBlur(sky-base,(0,0),3));o=a*(1-gone[...,None])+sky*gone[...,None];wr=lambda n,i:cv2.imwrite(out+'/summer-alt-'+n+'.png',np.clip(np.round(i),0,255).astype(np.uint8))
for n in('big','small'): wr('cloud-'+n,made[n])
wr('filled',o);wr('landscape',cv2.resize(o,(2560,1441),interpolation=cv2.INTER_AREA)[:1440])
E0=3120-H;full=np.zeros((3120,W,3),np.float32);full[E0:]=o;r=cv2.blur(np.median(o[2:8],0)[None],(401,1))[0];mean=r.mean(0);y=(E0-np.arange(E0))[:,None,None];t=np.clip(y/500.,0,1);t=t*t*(3-2*t)
full[:E0]=r[None]*(1-t)+mean*t;full[:E0]+=(np.array([255,122,2],np.float32)-mean)*np.clip(y/E0,0,1)*.9;wr('portrait',full);json.dump(info,open(out+'/summer.json','w'));print(json.dumps(info))
