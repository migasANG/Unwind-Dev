# The alternative Spring, Summer and Autumn, cleaned: broken flowers, frozen leaves and frozen ripples are painted over, so that the ones that move can take
# their place. Reads the old pictures (argument: their folder), writes /tmp/clean-<season>-<landscape|portrait>.png; tools/art/plant.js puts the flowers in.
import cv2,numpy as np,sys,subprocess,json
SRC=sys.argv[1];only=sys.argv[2:] or ['spring','summer','autumn'];R={'spring':.55387/.41667,'summer':1.41716/1.26984,'autumn':1.41716/1.26984};GEO={'spring':(.41667,-592,.55387,1992),'summer':(1.26984,-226,1.41716,1765),'autumn':(1.26984,-114,1.41716,1640)}
J=json.loads(subprocess.run(['node','-e',"const f=require('%s');console.log(JSON.stringify({spring:f.spring,summer:f.summer}))"%(__file__.replace('seasons.py','flowers.js') if __file__.startswith('/') else './'+__file__.replace('seasons.py','flowers.js'))],capture_output=True,text=True).stdout)
def to(s,port): # from the landscape picture's pixels to this picture's
    k,ly,pk,py=GEO[s];return (lambda p:[(x*R[s],(y+ly)/k*pk+py) for x,y in p]) if port else (lambda p:p)
def fill(im,m): # a smooth patch: the colours around the hole flow into it (for skies and even ground)
    ys,xs=np.where(m>0);n,lab,st,_=cv2.connectedComponentsWithStats(m);out=im.astype(np.float32)
    for i in range(1,n):
        x,y,w,h=st[i][:4];p=12;x0,y0,x1,y1=max(0,x-p),max(0,y-p),min(im.shape[1],x+w+p),min(im.shape[0],y+h+p);q=out[y0:y1,x0:x1].copy();k=(lab[y0:y1,x0:x1]==i);f=max(1,int(max(w,h)/60));mean=q[~k].mean(0);q[k]=mean
        a=cv2.inpaint(np.clip(q,0,255).astype(np.uint8),k.astype(np.uint8)*255,3,cv2.INPAINT_TELEA).astype(np.float32);q[k]=a[k]
        for _ in range(900): b=cv2.blur(q,(3,3));q[k]=b[k]
        out[y0:y1,x0:x1]=q
    return out
g=np.random.default_rng(1)
for s in only:
    for port in (0,1):
        im=cv2.imread('%s/%s-alt-%s.webp'%(SRC,s,'portrait' if port else 'landscape'));h,w=im.shape[:2];Z=R[s] if port else 1.;t=to(s,port);P=lambda l:np.int32(np.round(t(l)));m=np.zeros((h,w),np.uint8);hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV).astype(int);H,S,V=hsv[...,0],hsv[...,1],hsv[...,2];E=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*int(round(r*Z))+1,)*2)
        if s in('spring','summer'):
            roi=np.zeros((h,w),np.uint8)
            if s=='spring':
                cv2.fillPoly(roi,[P([(0,1080),(100,1080),(100,1215),(330,1215),(560,1215),(560,1075),(850,1075),(1010,1215),(900,1270),(1200,1342),(1340,1440),(0,1440)])],255);cv2.fillPoly(roi,[P([(1280,1110),(1640,1020),(2130,1000),(2240,985),(2330,985),(2560,1040),(2560,1440),(1960,1440),(2020,1330),(1800,1300),(1700,1210),(1420,1210),(1280,1180)])],255);cv2.fillPoly(roi,[P([(1290,1185),(1420,1185),(1800,1200),(1800,1300),(1560,1262),(1370,1240),(1300,1225)])],255);cv2.fillPoly(roi,[P([(1280,1360),(1330,1370),(1440,1440),(1280,1440)])],255)
                cv2.fillPoly(roi,[P([(325,1205),(460,1205),(640,1250),(770,1300),(735,1345),(560,1300),(400,1240)])],0) # the garden path
                for q in ([(2172,1080),(2560,1080),(2560,1225),(2172,1225)],[(0,1135),(236,1135),(236,1262),(190,1262),(0,1200)]): cv2.fillPoly(roi,[P(q)],0) # fences
            else: cv2.fillPoly(roi,[P([(0,1150),(260,1165),(760,1165),(1100,1160),(1300,1120),(2400,1120),(2560,1200),(2560,1440),(0,1440)])],255)
            col=(((H<27)|(H>138))&(S>62)&(V>165))|((S<70)&(V>222));f=((col)&(roi>0)).astype(np.uint8);f=cv2.morphologyEx(f,cv2.MORPH_OPEN,np.ones((3,3),np.uint8));m|=cv2.dilate(f,E(7 if s=='spring' else 11))
            for q in J[s]['big']:
                x,y,r,_,dn,sd=q;a=P([(x,y),(x+sd,y+dn)]);cv2.circle(m,tuple(int(v) for v in a[0]),int(r*1.12*Z),1,-1);cv2.line(m,tuple(int(v) for v in a[0]),tuple(int(v) for v in a[1]),1,int(13*Z))
            m=(m>0).astype(np.uint8);im=cv2.inpaint(im,m*255,5*Z,cv2.INPAINT_TELEA);soft=cv2.GaussianBlur(im,(0,0),5*Z);a=cv2.GaussianBlur(cv2.erode(m,E(4)).astype(np.float32),(0,0),3*Z)[...,None]*.8;im=np.clip(im*(1-a)+soft*a,0,255).astype(np.uint8)
        if s=='spring': # the white lines on the river stand still: water only
            r2=np.zeros((h,w),np.uint8);cv2.fillPoly(r2,[P([(1115,1172),(1360,1168),(1355,1205),(1250,1200),(1250,1235),(1290,1250),(1460,1290),(1700,1310),(1760,1345),(1850,1390),(2000,1410),(2080,1440),(1440,1440),(1250,1365),(1200,1352),(1165,1310),(1050,1290),(990,1270),(1000,1235),(1090,1200)])],255)
            loc=cv2.GaussianBlur(im,(0,0),16*Z).astype(int);d=im.astype(int)-loc;blue=(H>94)&(H<118);w2=((d[...,2]>13)&(r2>0)&(S<205)&(H>88)&(H<118)).astype(np.uint8);w2=cv2.dilate(cv2.morphologyEx(w2,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8)),E(4));im=cv2.inpaint(im,w2*255,4*Z,cv2.INPAINT_TELEA)
        if s=='autumn':
            L=lambda x,y,rx,ry,a=0:cv2.ellipse(m,tuple(int(v) for v in P([(x*1.7067,y*1.7067)])[0]),(int(rx*1.7067*Z),int(ry*1.7067*Z)),a,0,360,1,-1)
            for q in ((1290,158,42,32),(895,260,26,18),(1076,263,24,20),(761,301,44,30,-25),(492,335,28,17),(328,376,44,46),(619,372,40,32,30)): L(*q)
            im=np.clip(fill(im,m)+g.normal(0,.5,im.shape),0,255).astype(np.uint8);m[:]=0
            for q in ((407,667,28,20),(351,692,24,14),(554,667,26,16),(600,688,18,16,45),(628,694,24,16),(476,741,52,42),(1311,748,46,33),(1217,782,60,34),(1006,562,46,10),(980,589,24,8),(1040,755,22,10),(1043,717,38,14)): L(*q)
            im=np.clip(fill(im,m)+g.normal(0,.5,im.shape),0,255).astype(np.uint8);m[:]=0
            for q in ((104,577,30,27),(1054,811,26,17,35)): L(*q)
            im=cv2.inpaint(im,m*255,7*Z,cv2.INPAINT_NS) # these two lie across an edge, which has to go on
            q=P([(88*1.7067,552*1.7067),(120*1.7067,604*1.7067),(143*1.7067,600*1.7067)]);x0,y0=q[0];xe,y1=q[1];x2=q[2][0] # the foot of the big tree: trunk on this side, meadow on that
            for y in range(y0,y1): im[y,x0:xe]=im[y,x0-2];im[y,xe:x2]=im[y,x2+2]
            im[y0:y1,xe-3:xe+4]=cv2.GaussianBlur(im[y0:y1,xe-9:xe+10],(0,0),1.3)[:,6:13]
        cv2.imwrite('/tmp/clean-%s-%s.png'%(s,'portrait' if port else 'landscape'),im);print(s,port,im.shape)
