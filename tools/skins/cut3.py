# The six final anglers, cut out of Miguel's four reference pictures into layers that can move: far, rod, body, near.
import cv2,numpy as np,json,subprocess,os,sys
from seg import seg
from look import P,I
OUT=sys.argv[1] if len(sys.argv)>1 else '/home/claude/sk2/out/';os.makedirs(OUT,exist_ok=True)
sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
S={ # far: x limit of the upper left part, y below which everything belongs to the boat, right end; floor; rim under the person; inside strip
'cap':dict(up=205,T=205,R=462,floor=318,rim=[(150,255),(200,262),(300,267),(345,264)],L=(197,249),Rr=(314,257),hand=(313,203),tip=(508,78),
 body=[(210,90),(308,90),(308,140),(302,170),(300,188),(318,188),(328,198),(328,212),(325,228),(318,240),(308,248),(312,272),(196,272),(198,240),(203,205),(202,190),(222,175),(210,140)],
 extra=[[(287,247),(304,247),(304,262),(300,280),(291,280),(287,262)],[(258,262),(272,260),(280,290),(258,290)],[(318,260),(334,262),(334,290),(312,290)]]),
'girl':dict(up=203,T=205,R=447,floor=317,rim=[(150,255),(206,261),(311,263),(345,260)],L=(203,250),Rr=(314,250),hand=(316,200),tip=(530,56),
 body=[(200,95),(330,95),(330,150),(308,158),(306,190),(320,184),(330,198),(324,212),(320,226),(306,232),(313,266),(204,266),(208,240),(190,222),(190,190),(198,172)],extra=[]),
'gent':dict(up=203,T=195,R=466,floor=312,rim=[(150,258),(205,264),(313,268),(345,266)],L=(203,250),Rr=(316,251),hand=(313,202),tip=(525,73),
 body=[(225,84),(322,84),(322,122),(308,130),(310,165),(300,172),(306,190),(318,188),(327,200),(323,215),(320,228),(306,235),(314,272),(203,272),(210,215),(232,165),(225,125)],extra=[]),
'fox':dict(src='shell',up=200,T=205,R=447,floor=314,rim=[(150,250),(181,254),(211,257),(311,259),(345,256)],L=(164,241),Rr=(315,241),hand=(313,202),tip=(498,79),
 body=[(213,80),(318,80),(328,162),(305,180),(306,190),(320,186),(328,200),(324,215),(322,226),(306,235),(310,264),(183,264),(183,235),(205,190),(225,172),(213,160)],
 gone=[(196,80),(332,80),(332,235),(313,238),(315,262),(181,262),(178,246),(183,232),(188,216),(200,188)],one=1,extra=[]),
'gon':dict(up=200,T=187,R=482,floor=299,rim=[(150,232),(203,246),(250,250),(301,250),(345,245)],L=(200,245),Rr=(308,246),hand=(308,205),tip=(496,94),
 body=[(205,115),(297,115),(300,165),(292,182),(282,194),(300,196),(318,192),(325,202),(318,214),(300,222),(290,228),(300,240),(306,256),(198,256),(203,230),(212,200),(226,186),(205,170)],extra=[]),
'tug':dict(up=218,T=150,R=488,floor=299,rim=[(150,229),(214,236),(306,241),(345,241)],L=(212,234),Rr=(311,239),hand=(313,200),tip=(520,77),
 body=[(224,78),(310,78),(310,150),(305,172),(306,188),(318,186),(328,200),(322,218),(318,228),(306,230),(308,246),(210,246),(214,215),(222,175),(240,165),(224,130)],
 solid=[(222,205),(233,176),(298,176),(304,232),(306,246),(213,246),(217,215)],extra=[[(128,210),(222,210),(222,300),(128,300)]])}
HULL={'cap':[(58,232),(68,265),(80,295),(98,316),(130,318),(395,318),(415,305),(432,285),(443,262),(450,225)],'girl':[(60,262),(66,280),(84,305),(97,318),(390,318),(406,303),(421,280),(436,245)],
'gent':[(52,205),(60,240),(75,270),(95,298),(110,312),(412,312),(422,303),(442,282),(455,260),(462,232)],'fox':[(61,255),(78,285),(101,303),(121,315),(391,315),(411,295),(431,270),(436,250)],
'gon':[(46,205),(48,230),(53,255),(71,282),(98,300),(400,300),(421,281),(446,250),(458,215)]}
meta={};prev=[];W,H=614,0
def panel(k):
    i,x,y,w,h=P[k];return I[i][y:y+h,x:x+w].copy(),np.load(k+'.npy')
def poly(ps,w,h):
    o=np.zeros((h*4,w*4),np.uint8)
    for q in ps:
        t=np.zeros_like(o);cv2.fillPoly(t,[np.array(q,np.float32).__mul__(4).astype(np.int32)],255);o=np.maximum(o,t)
    return cv2.resize(o,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255
def fill(a,c,lim=700):  # bright spots inside a lantern count as solid
    n,l,st,_=cv2.connectedComponentsWithStats((a<.9).astype(np.uint8),connectivity=4)
    for i in range(1,n):
        mm=l==i
        if st[i,4]<lim and c[...,2][mm].mean()>140:a[mm]=1
    return a
for k,s in S.items():
    cb,ab=panel(s.get('src',k));cp,ap=(cb,ab) if 'src' not in s else panel(k)
    h,w=ab.shape;yy,xx=np.mgrid[0:h,0:w]
    if k=='fox':  # the branch and jar need a look of their own
        x1,y1=230,262;m=np.clip(seg(cb[:y1,:x1]),0,1);fade=np.clip((235-yy[:y1,:x1])/20.,0,1)*np.clip((205-xx[:y1,:x1])/12.,0,1);ab[:y1,:x1]=np.maximum(ab[:y1,:x1],m*fade);np.save('branch.npy',m)
    chan=lambda c:[c[...,i].astype(int) for i in range(3)]
    b,g,r=chan(cb);a=fill(sm(ab,.15,.6),cb)
    sky=(b>r+40)&(b>g+25)&(b>75)
    region=((xx<s['up'])|(yy>s['T']))&(xx<s['R'])&(yy<=(345 if k=='cap' else s['floor']))
    far=a*region
    if k=='cap':  # only the wheel goes below the waterline
        wheel=poly([[(258,318),(334,318),(334,334),(306,345),(286,345),(258,334)]],w,h)>.5;far*=(yy<=s['floor'])|wheel
    if k!='tug':
        hp=poly([HULL[k]],w,h);far*=1-(sky&(yy>238)&(hp<.5));far=np.where((hp>.9)&(yy>268)&(yy<=s['floor']-1),1,far)
    if k=='tug':far=np.where(poly([[(16,226),(300,246),(450,232),(478,214),(478,235),(440,298),(44,298),(14,240)]],w,h)>.5,np.maximum(far,sm(ab,.05,.2)),far)
    gone=poly([s.get('gone',s['body'])],w,h);gone=cv2.dilate(gone,np.ones((9,9) if k=='gon' else (5,5),np.uint8)) if 'gone' not in s else gone;far*=1-gone
    # rod
    bp,gp,rp=chan(cp);a2=fill(sm(ap,.15,.6),cp);hx,hy=s['hand'];tx,ty=s['tip'];dx,dy=tx-hx,ty-hy;L=np.hypot(dx,dy)
    u=((xx-hx)*dx+(yy-hy)*dy)/L;v=np.abs((xx-hx)*-dy+(yy-hy)*dx)/L
    body=poly([s['body']],w,h)*a2
    if 'solid' in s: body=np.maximum(body,poly([s['solid']],w,h))
    strip=(u>0)&(u<L+6)&(v<(9 if k=='tug' else 14))
    rod=np.where(strip,a2,0)*(1-body)*(1-((bp>rp+35)&(bp>98)))
    if k=='tug': rod*=1-cv2.dilate(((np.minimum(np.minimum(rp,gp),bp)>125)&(poly([[(368,155),(416,155),(416,185),(368,185)]],w,h)>.5)).astype(np.float32),np.ones((5,5),np.uint8))*(v>1.8)
    far*=1-((rod>.2)&(v<(4 if k=='tug' else 14))) if 'src' not in s else 1
    if k=='tug': far*=1-((v<11)&(u>-4)&(u<L+8)&(poly([[(384,158),(430,158),(430,200),(356,200),(358,184),(369,177),(374,166)]],w,h)<.5))
    if 'src' in s: # the old fox's own rod
        u1=((xx-315)*(499-315)+(yy-194)*(79-194))/217.;v1=np.abs((xx-315)*(79-194)*-1+(yy-194)*(499-315))/217.;far*=1-((u1>0)&(v1<11)&(yy<205))
    # inside of the boat behind the person
    (xl,yl),(xr,yr)=s['L'],s['Rr'];rx=[q[0] for q in s['rim']];ry=[q[1] for q in s['rim']]
    c=cb.copy()
    for x in range(xl,xr+1):
        t=(x-xl)/(xr-xl);y0=int(round(yl+(yr-yl)*t));y1=int(np.interp(x,rx,ry))+3
        if s.get('one'):t=1
        for y in range(y0,y1):
            if gone[y,x]<.05 and far[y,x]>.5: continue
            c[y,x]=(1-t)*cb[min(yl+y-y0,h-1),xl]+t*cb[min(yr+y-y0,h-1),xr];far[y,x]=1
    # near: the hull in front of the person
    x0,x1=min(q[0] for q in s['body'])-12,330;ribbon=[(x0,int(np.interp(x0,rx,ry)))]+[q for q in s['rim'] if x0<q[0]<x1]+[(x1,int(np.interp(x1,rx,ry))),(x1,s['floor']-8),(x0,s['floor']-8)]
    near=poly([ribbon]+s['extra'],w,h)*np.where(yy<s['floor']-6,np.maximum(a,(yy>np.interp(xx,rx,ry)+1)*1.),a)
    if k=='cap':
        ex=poly(s['extra'],w,h)*(yy<np.interp(xx,rx,ry));warm=(r>b+25);near=np.where(ex>.3,near*cv2.GaussianBlur((warm|(r+g+b<110)).astype(np.float32),(0,0),.5),near);
    # clothes carry on below the rim
    bc=cp.copy();ba=body.copy()
    for x in range(w):
        if ba[:,x].max()<.5:continue
        top=int(np.interp(x,rx,ry))-1
        if k=='cap' and near[top-20:top+2,x].max()>.3 and 255<x<336: # behind the wheel's handles
            q=top
            while q>top-24 and near[q,x]>.05:q-=1
            bc[q:top+14,x]=cp[q-2,x];ba[q:top+14,x]=1 if ba[q-2,x]>.5 else 0;ba[top+14:,x]=0;continue
        if ba[top-3:top+1,x].max()<.5:ba[top+1:,x]=0;continue
        bc[top-1:top+14,x]=cp[top-3,x];ba[top-1:top+14,x]=ba[top-3,x];ba[top+14:,x]=0
    if k=='tug': # smoke is see-through
        lum=np.clip((r-45)/125.,0,1)*((yy<49)&(xx>125)&(xx<190));far=np.where((yy<48)&(xx>125)&(xx<190),lum*.85,far);c[(yy<48)&(xx>125)&(xx<190)]=(212,200,186)
    out={}
    def save(name,A,col,grow=True):
        A=A.astype(np.float32)
        if grow:
            B_,G_,R_=chan(col);bl=(B_>R_+40)&(B_>95)&(B_>G_+18)&(A<.97)
            ok=((A>.8)&~bl).astype(np.uint8);d,lab=cv2.distanceTransformWithLabels(1-ok,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
            idx=np.zeros((lab.max()+1,2),int);y2,x2=np.where(ok>0);idx[lab[y2,x2]]=np.c_[y2,x2];q=idx[lab];new=col[q[...,0],q[...,1]]
            col=np.where((bl|(A<.05))[...,None],(new*.55).astype(np.uint8),col)
        F=2.5;sz=(int(w*F),int(h*F));C2=cv2.resize(col,sz,interpolation=cv2.INTER_LANCZOS4);A2=np.clip(cv2.resize(A,sz,interpolation=cv2.INTER_CUBIC),0,1)
        if name!='far' or k!='tug':A2=sm(cv2.GaussianBlur(A2,(0,0),1.3),.12,.88)
        else:
            A3=sm(cv2.GaussianBlur(A2,(0,0),1.3),.12,.88);A3[:int(47*F)]=A2[:int(47*F)];A2=A3
        C2=cv2.addWeighted(C2,1.4,cv2.GaussianBlur(C2,(0,0),1.5),-.4,0)
        ys,xs=np.where(A2>.02);X0,X1,Y0,Y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
        im=np.dstack([C2,(A2*255).astype(np.uint8)]);out[name]=im
        cv2.imwrite('/tmp/v/x.png',im[Y0:Y1,X0:X1]);subprocess.run(['cwebp','-quiet','-q','90','-alpha_q','95','-m','6','/tmp/v/x.png','-o',f'{OUT}coast-{k}-{name}.webp'],check=True)
        off=(1 if ('src' in s and name in('far','near')) else 0)  # the boat came from another picture, one pixel along
        meta.setdefault(k,{})[name]=[round(X0/F-hx-off,2),round(Y0/F-hy,2),round((X1-X0)/F,2),round((Y1-Y0)/F,2)]
    save('far',far,c);save('rod',rod,cp,False);save('body',ba,bc);save('near',near,cb,False)
    meta[k]['tip']=[tx-hx,ty-hy]
i=4;x,y=P['cap'][1:3];fc=I[4][y+278:y+278+38,x+556:x+556+38];b,g,r=[fc[...,q].astype(int) for q in range(3)];Y,X=np.mgrid[0:38,0:38]
A=((np.hypot(X-19.3,Y-23)<13.4)|((np.abs(X-17.2)<3.6)&(Y>5)&(Y<14))).astype(np.float32)
im=np.dstack([cv2.resize(fc,None,fx=2.5,fy=2.5,interpolation=cv2.INTER_LANCZOS4),(sm(cv2.GaussianBlur(cv2.resize(A,None,fx=2.5,fy=2.5),(0,0),1.3),.15,.85)*255).astype(np.uint8)]);cv2.imwrite('/tmp/v/x.png',im);cv2.imwrite('/tmp/v/float.png',im)
subprocess.run(['cwebp','-quiet','-q','92','/tmp/v/x.png','-o',OUT+'coast-float.webp'],check=True)
json.dump(meta,open('meta.json','w'));print(meta)
