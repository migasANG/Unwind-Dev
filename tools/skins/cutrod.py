# New rods, hanging charms and floats, from Miguel's later pictures.
import cv2,numpy as np,json,subprocess,os
from look3 import P,I
O='/home/claude/sk3/out/';os.makedirs(O,exist_ok=True)
sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
circ=lambda x,y,r:[(x+r*np.cos(q),y+r*np.sin(q)) for q in np.linspace(0,6.3,28)]
R={
'cap':dict(hand=(48,155),tip=(264,20),rod=[[(54,163),(50,148),(62,132),(165,32),(250,6),(277,6),(277,24),(267,31),(240,48),(210,76),(180,86),(125,120),(100,129),(75,127),(66,150)],circ(92.5,145.5,20.5)],
 thread=[(214,61),(228,53),(242,44),(252,36)],charms=[dict(p=[(230,36),(238,35),(244,41),(244,51),(254,62),(254,95),(215,95),(215,62),(226,52),(226,41)],top=(234,36),at=(188,57))],
 flt=('cap',[(272,200),(334,200),(334,276),(272,276)],(303,203),267)),
'girl':dict(hand=(48,155),tip=(277,15),rod=[[(56,165),(50,148),(62,130),(82,98),(125,48),(160,28),(230,3),(286,3),(286,22),(276,25),(210,62),(188,86),(140,124),(100,140),(84,155),(66,152)]],charms=[],
 flt=('girl',[(274,214),(345,214),(345,276),(274,276)],(310,217),268)),
'gent':dict(hand=(328,170),tip=(549,28),rod=[[(336,182),(326,162),(335,140),(395,88),(480,36),(535,14),(558,14),(558,34),(549,40),(500,73),(440,107),(398,134),(385,142),(352,150)],circ(371.5,163.5,24.6)],
 charms=[dict(p=[(541,46),(546,40),(551,48),(551,60),(550,112),(530,152),(503,137),(503,110),(520,75),(533,60)],top=(547,41),at=(463,68))],
 flt=('gent',[(560,198),(584,198),(584,224),(601,240),(601,262),(592,274),(580,279),(582,296),(562,296),(564,279),(552,274),(543,262),(543,240),(560,224)],(572,201),283)),
'fox':dict(hand=(65,155),tip=(280,22),rod=[[(75,165),(68,148),(76,135),(108,90),(140,50),(205,15),(240,10),(291,10),(291,29),(281,30),(270,34),(225,60),(214,62),(214,84),(180,114),(125,120),(90,142)]],
 charms=[dict(p=[(207,56),(222,59),(240,60),(252,80),(251,99),(232,99),(213,86),(214,66)],top=(209,58),at=(172,69))],
 flt=('foxf',[(55,22),(76,22),(76,40),(91,55),(91,70),(85,75),(83,88),(67,99),(51,88),(48,75),(43,70),(43,55),(55,40)],(65,25),93)),
'gon':dict(hand=(22,162),tip=(240,20),rod=[[(38,167),(24,152),(30,128),(80,72),(130,50),(180,24),(225,10),(250,10),(250,28),(240,31),(215,44),(195,53),(150,78),(112,96),(108,104),(94,104),(85,130),(55,156)]],
 charms=[dict(p=[(97,104),(102,104),(102,118),(107,124),(107,139),(91,139),(91,124),(97,118)],top=(99.5,103),at=(99.5,103)),dict(p=[(140.5,73),(145.5,73),(145.5,93),(156,100),(156,121),(129,121),(129,100),(140.5,93)],top=(143,72),at=(143,72)),dict(p=[(181,52),(186,52),(186,62),(197,70),(197,91),(169,91),(169,70),(181,62)],top=(183,51),at=(183,51))],
 flt=('gonf',[(48,188),(100,188),(100,256),(48,256)],(74,191),250)),
'tug':dict(hand=(52,148),tip=(265,18),rod=[[(60,165),(55,146),(62,133),(110,83),(135,68),(200,28),(255,8),(277,8),(277,26),(267,30),(225,52),(180,73),(150,84),(130,95),(100,121),(75,139)]],
 thread=[(176,74),(184,69),(192,63)],charms=[dict(p=[(180,64),(189,62),(191,76),(205,95),(197,119),(171,119),(164,96),(177,76),(179,68)],top=(184,64),at=(184,64))],
 flt=('tug',[(290,188),(338,188),(338,260),(290,260)],(313,190),251))}
NEAR={'cap':((62,140),(110,102)),'girl':((62,144),(100,113)),'gent':((343,156),(400,103)),'fox':((81,137),(112,109)),'gon':((32,149),(75,109)),'tug':((68,134),(105,107))}  # along the rod, just outside the hand
F=3;meta={}
def crop(k):
    i,x,y,w,h=P[k];return I[i][y:y+h,x:x+w].copy(),np.load(k+'.npy')
def poly(ps,w,h):
    o=np.zeros((h*4,w*4),np.uint8)
    for q in ps:
        t=np.zeros_like(o);cv2.fillPoly(t,[(np.array(q,np.float32)*4).astype(np.int32)],255);o=np.maximum(o,t)
    return cv2.resize(o,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255
def key(c,al,lo,hi):
    b,g,r=[c[...,i].astype(np.float32) for i in range(3)];return 1-sm(b-np.maximum(r,g),lo,hi)
def save(name,A,col,org):
    h,w=A.shape;b,g,r=[col[...,i].astype(int) for i in range(3)];bl=(b>np.maximum(r,g)+34)&(A<.98)
    ok=((A>.8)&~bl).astype(np.uint8);d,lab=cv2.distanceTransformWithLabels(1-ok,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    idx=np.zeros((lab.max()+1,2),int);y,x=np.where(ok>0);idx[lab[y,x]]=np.c_[y,x];q=idx[lab];new=col[q[...,0],q[...,1]];col=np.where((bl|(A<.05))[...,None],(new*.5).astype(np.uint8),col)
    sz=(w*F,h*F);C=cv2.resize(col,sz,interpolation=cv2.INTER_LANCZOS4);A2=sm(cv2.GaussianBlur(np.clip(cv2.resize(A.astype(np.float32),sz,interpolation=cv2.INTER_CUBIC),0,1),(0,0),1.3),.12,.88)
    C=cv2.addWeighted(C,1.4,cv2.GaussianBlur(C,(0,0),1.7),-.4,0);ys,xs=np.where(A2>.02);X0,X1,Y0,Y1=int(xs.min()),int(xs.max())+1,int(ys.min()),int(ys.max())+1
    cv2.imwrite('/tmp/v/x.png',np.dstack([C,(A2*255).astype(np.uint8)])[Y0:Y1,X0:X1]);subprocess.run(['cwebp','-quiet','-q','90','-alpha_q','95','-m','6','/tmp/v/x.png','-o',f'{O}coast-{name}.webp'],check=True)
    return [round(X0/F-org[0],2),round(Y0/F-org[1],2),round((X1-X0)/F,2),round((Y1-Y0)/F,2)]
for k,s in R.items():
    c,al=crop(k);h,w=al.shape;lo,hi=(52,84) if k=='gon' else (30,72);K=key(c,al,lo,hi)
    yy,xx=np.mgrid[0:h,0:w];hx,hy=s['hand'];tx,ty=s['tip']
    ch=[poly([q['p']],w,h) for q in s['charms']];A=K*poly(s['rod'],w,h)*(1-poly([circ(hx,hy,15.5)],w,h))
    for q in ch:A*=1-q
    # the line leaves from the tip: nothing white below it
    A*=1-((yy>ty+9)&(xx>tx-1))
    n,l,st,_=cv2.connectedComponentsWithStats((A>.4).astype(np.uint8))
    for i in range(1,n):
        if st[i,4]<14:A[l==i]=0
    if s.get('thread'):
        q=(np.array(s['thread'],np.float32)*16).astype(np.int32);t=np.zeros((h,w),np.uint8);cv2.polylines(t,[q],False,255,1,cv2.LINE_AA,4);t=t/255.*.8*(A<.5);c=np.where((t>.05)[...,None],np.array([120,128,150],np.uint8),c);A=np.maximum(A,t)
    # carry the rod on under the hand
    (ax,ay),(bx,by)=NEAR[k];d=np.array([bx-ax,by-ay],float);d/=np.hypot(*d);u=(xx-ax)*d[0]+(yy-ay)*d[1];v=np.abs(-(xx-ax)*d[1]+(yy-ay)*d[0])
    A*=1-((u<0)&(v<14));seg=A*((u>=0)&(u<(4.5 if k=='gon' else 7.5))&(v<8))*(1-(cv2.dilate(poly(s['rod'][1:],w,h),np.ones((3,3))) if len(s['rod'])>1 else 0))
    for t in((4,8,12,16,20) if k=='gon' else (7,14,21,28)):
        sx,sy=int(round(-t*d[0])),int(round(-t*d[1]));M=np.float32([[1,0,sx],[0,1,sy]]);a2=cv2.warpAffine(seg.astype(np.float32),M,(w,h));c2=cv2.warpAffine(c,M,(w,h));use=(a2>A);c=np.where(use[...,None],c2,c);A=np.maximum(A,a2)
    m={'rod':save(k+'-rod',A,c,s['hand']),'tip':[tx-hx,ty-hy],'charms':[]}
    c,al=crop(k)
    for i,q in enumerate(s['charms']):
        a=K*ch[i];m['charms'].append({'b':save(f'{k}-charm{i or ""}',a,c,q['top']),'at':[round(q['at'][0]-hx,1),round(q['at'][1]-hy,1)]})
    fk,fp,top,wl=s['flt'];c,al=crop(fk);h,w=al.shape;a=(sm(al,.35,.75) if k in('fox','gent','gon') else np.maximum(key(c,al,30,72),sm(al,.5,.9)))*poly([fp],w,h);yy=np.mgrid[0:h,0:w][0]
    if k=='girl':a*=(yy>=216)
    if k=='gon':a=np.where(yy<207,key(c,al,30,72)*poly([[(64,188),(84,188),(84,208),(64,208)]],w,h),a)
    n,l,st,_=cv2.connectedComponentsWithStats((a>.4).astype(np.uint8))
    for i in range(1,n):
        if st[i,4]<300 and st[i,1]>top[1]+12:a[l==i]=0
    m['flt']=save(k+'-float',a,c,top);m['wl']=wl-top[1];meta[k]=m
json.dump(meta,open('rods.json','w'));print(json.dumps(meta))
