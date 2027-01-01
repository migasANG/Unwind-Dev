# The alternative Spring from Miguel's refined picture (spring.png, 1 January 2027, the second one, with the path that reaches the door), made twice as large first (spring2.png).
# Takes out everything that moves by itself: the clouds, the heads of the big flowers and the duck family; what was behind them is filled in
# (LaMa: github.com/enesmsahin/simple-lama-inpainting, big-lama.pt). Tall screens get more sky on top.
#   python3 spring.py <folder with spring2.png> <folder for the pictures> <big-lama.pt>
import cv2,numpy as np,sys,json
src,out,lama=sys.argv[1:4];a0=cv2.imread(src+'/spring2.png');a=a0.astype(np.float32);H,W=a.shape[:2];S=2
def lift(x0,y0,x1,y1,strong):
    x0,y0,x1,y1=[v*S for v in(x0,y0,x1,y1)];l=cv2.blur(np.median(a[y0:y1,x0-24:x0-2],1)[:,None],(1,15))[:,0];r=cv2.blur(np.median(a[y0:y1,x1+2:x1+24],1)[:,None],(1,15))[:,0]
    t=((np.arange(x1-x0)+.5)/(x1-x0))[None,:,None];sky=l[:,None]*(1-t)+r[:,None]*t;box=a[y0:y1,x0:x1].copy();d=np.abs(box-sky).sum(2);al=np.clip((d-34)/(strong-34),0,1)
    al[cv2.morphologyEx((d>20).astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3)))==0]=0;n,lab,st,_=cv2.connectedComponentsWithStats((al>.05).astype(np.uint8))
    for i in range(1,n):
        if st[i,4]<800: al[lab==i]=0
    solid=al>.97;k=cv2.blur(solid.astype(np.float32),(13,13));inner=cv2.blur(box*solid[...,None],(13,13))/np.maximum(k,1e-3)[...,None];col=np.where(solid[...,None]|(k[...,None]<.01),box,inner)
    a[y0:y1,x0:x1]=sky;ys,xs=np.where(al>.02);q=[xs.min(),ys.min(),xs.max()+1,ys.max()+1];return np.dstack([col,al*255]).clip(0,255).astype(np.uint8)[q[1]:q[3],q[0]:q[2]],[float(v) for v in((x0+q[0])/S,(y0+q[1])/S,(q[2]-q[0])/S,(q[3]-q[1])/S)]
info={'clouds':{}}
for name,box in(('big',(262,80,500,190)),('small',(678,286,894,384)),('third',(1138,18,1368,122))):
    im,b=lift(*box,120);info['clouds'][name]=b
    if name!='third': cv2.imwrite(out+'/spring-alt-cloud-'+name+'.png',im)
# ---- the big flowers: [middle, reach] in the picture's own pixels; kind tells its petals from the leaves
F=[(59,727,38,'w'),(90,817,50,'w'),(159,755,40,'t'),(224,801,38,'y'),(317,871,37,'h'),(560,808,33,'p'),(620,839,33,'h'),(714,855,33,'w'),(783,893,21,'o'),(825,873,22,'o'),(1490,784,29,'w'),(1549,824,39,'p'),(1445,840,34,'y'),(1492,881,26,'y'),(1399,867,18,'y'),(1621,753,39,'t')]
hsv=cv2.cvtColor(a0,cv2.COLOR_BGR2HSV).astype(int);hole=np.zeros((H,W),np.uint8);heads=[]
yy,xx=np.mgrid[0:H,0:W]
for i,(cx,cy,r,kind) in enumerate(F):
    cx,cy,r=cx*S,cy*S,r*S;x0,y0,x1,y1=max(0,cx-int(r*1.5)),max(0,cy-int(r*1.5)),min(W,cx+int(r*1.5)),min(H,cy+int(r*1.5));c=a0[y0:y1,x0:x1];h,s,v=[hsv[y0:y1,x0:x1,k] for k in range(3)]
    d=np.hypot(xx[y0:y1,x0:x1]-cx,yy[y0:y1,x0:x1]-cy);green=(h>28)&(h<95)&(s>60)
    sure=(~green)&(d<r*1.05);m=np.full(c.shape[:2],cv2.GC_BGD,np.uint8);m[d<r*1.2]=cv2.GC_PR_BGD;m[sure]=cv2.GC_PR_FGD;m[sure&(d<r*.5)]=cv2.GC_FGD;m[green&(d<r*1.2)&(s>110)]=cv2.GC_BGD
    cv2.grabCut(c,m,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK);f=((m==1)|(m==3)).astype(np.uint8);f=cv2.morphologyEx(f,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(5,5)));n,lab,st,_=cv2.connectedComponentsWithStats(f);f=(lab==1+np.argmax(st[1:,4])).astype(np.uint8)
    cs,_=cv2.findContours(f,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);f=np.zeros_like(f);cv2.drawContours(f,cs,-1,1,-1);soft=cv2.GaussianBlur(f.astype(np.float32),(0,0),1.1);soft=np.clip(soft*1.5-.35,0,1)
    core=cv2.erode(f,np.ones((5,5)));k=cv2.blur(core.astype(np.float32),(11,11));inner=cv2.blur(c.astype(np.float32)*core[...,None],(11,11))/np.maximum(k,1e-3)[...,None];col=np.where((core>0)[...,None]|(k[...,None]<.02),c,inner)
    ys,xs=np.where(soft>.02);q=[xs.min(),ys.min(),xs.max()+1,ys.max()+1];heads.append((np.dstack([col,soft*255]).clip(0,255).astype(np.uint8)[q[1]:q[3],q[0]:q[2]],[x0+q[0],y0+q[1]],[cx,cy]))
    hole[y0:y1,x0:x1]|=cv2.dilate(f,cv2.getStructuringElement(2,(13,13)))
np.save('heads_hole.npy',hole)
# ---- the ducks and the rings round them
duck=np.zeros((H,W),np.uint8);cv2.ellipse(duck,(1062*S,815*S),(96*S,54*S),0,0,360,1,-1);DX,DY,DR,DB=950,768,1150,862
# all heads side by side in one picture
x=0;hh=max(h[0].shape[0] for h in heads);sheet=np.zeros((hh,sum(h[0].shape[1]+4 for h in heads),4),np.uint8);info['heads']=[]
for im,p,c in heads:
    sheet[:im.shape[0],x:x+im.shape[1]]=im;info['heads'].append([x,im.shape[1],im.shape[0],p[0]/S,p[1]/S,c[0]/S,c[1]/S]);x+=im.shape[1]+4
info['sheet']=[sheet.shape[1],hh];cv2.imwrite(out+'/spring-alt-heads.png',sheet)
m=((hole|duck)>0).astype(np.uint8);v=a.copy();v[m>0]=v[m>0]*.4+np.array((200,0,220))*.6;cv2.imwrite(out+'/check-mask.png',v[1150:])
import os
if os.path.exists(lama) and len(sys.argv)<5:
    import torch;net=torch._C.import_ir_module(torch._C.CompilationUnit(),lama,torch.device('cpu'),{},False)
    def fill(x0,y0,x1,y1,scale):
        g=a[y0:y1,x0:x1];mm=m[y0:y1,x0:x1];w,h=(x1-x0)//scale//8*8,(y1-y0)//scale//8*8;s=cv2.resize(g,(w,h),interpolation=cv2.INTER_AREA);ms=(cv2.resize(mm.astype(np.float32),(w,h),interpolation=cv2.INTER_AREA)>.02).astype(np.float32)
        I=torch.from_numpy(cv2.cvtColor(s/255.,cv2.COLOR_BGR2RGB)).float().permute(2,0,1)[None];M=torch.from_numpy(ms)[None,None]
        with torch.no_grad(): o=net._get_method('forward')(I,M)[0].permute(1,2,0).numpy()
        o=cv2.resize(cv2.cvtColor(np.clip(o*255,0,255).astype(np.float32),cv2.COLOR_RGB2BGR),(x1-x0,y1-y0),interpolation=cv2.INTER_CUBIC);al=cv2.GaussianBlur(mm.astype(np.float32),(0,0),2)[...,None];al=np.clip(al*1.6,0,1);a[y0:y1,x0:x1]=g*(1-al)+o*al
    fill(0,1320,960,1880,1);fill(900,1480,1760,1880,1);fill(1840,1480,2400,1800,1);fill(2640,1400,3344,1880,1)
cv2.imwrite(out+'/spring-alt-filled.png',a.clip(0,255).astype(np.uint8))
land=cv2.resize(a,(2560,1441),interpolation=cv2.INTER_AREA)[:1440];cv2.imwrite(out+'/spring-alt-landscape.png',land.clip(0,255).astype(np.uint8))
E0=3120-H;full=np.zeros((3120,W,3),np.float32);full[E0:]=a;row=cv2.blur(np.median(a[2:8],0)[None],(401,1))[0];mean=row.mean(0);y=(E0-np.arange(E0))[:,None,None];t=np.clip(y/500.,0,1);t=t*t*(3-2*t)
full[:E0]=row[None]*(1-t)+mean*t;full[:E0]+=(np.array([255,122,2],np.float32)-mean)*np.clip(y/E0,0,1)*.9;cv2.imwrite(out+'/spring-alt-portrait.png',full.clip(0,255).astype(np.uint8));json.dump(info,open(out+'/spring.json','w'));print(json.dumps(info))
