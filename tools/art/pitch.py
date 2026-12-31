# Matchday's pitch without the tufts of grass and the daisies: every mown stripe is filled again with its own even colour, with straight edges between them;
# the white lines, the bushes and all that is behind the pitch stay as they were painted.   python3 tools/art/pitch.py <folder with the old pictures> <out folder>
import cv2,numpy as np,sys
SRC,OUT=sys.argv[1:3];K={'landscape':(1.5311,0.),'portrait':(1.44,517.2)}   # how the two pictures were cut from the same painting: scale, down
# The edges between the stripes in the landscape picture: x where y is 830, and how fast x moves with y.
EDGE=[(545,-4.6),(738,-3.27),(893,-2.173),(1030,-1.34),(1196,-.635),(1290,.0),(1458,.826),(1663,1.573),(1838,2.86),(2017,3.474),(2180,4.75)]
DAISY=[(142,400),(186,423),(335,500),(378,517),(1540,413),(1580,430),(1622,457)]
for name,(k,dy) in K.items():
    im=cv2.imread('%s/pitch-2-%s.webp'%(SRC,name)).astype(np.float64);h,w=im.shape[:2];Y,X=np.mgrid[0:h,0:w].astype(np.float64);x=X*1.5311/k;y=(Y-dy)*1.5311/k;z=k/1.5311 # x, y: where that is in the landscape picture
    B,G,R=[im[...,i] for i in range(3)]
    lines=np.clip((B-100)/(172-100),0,1)*(R>165);noflower=np.ones((h,w))
    for a,b in DAISY: noflower[np.hypot(x-a*1.28,(y-700-b*1.28)*1.)<46]=0
    lines*=noflower
    dark=((R<92)&(y>1200)).astype(np.uint8);dark=cv2.morphologyEx(dark,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(31*z)|1,)*2));n,lab,st,_=cv2.connectedComponentsWithStats(dark);bush=np.zeros((h,w),np.uint8)
    for i in range(1,n):
        c=lab==i;xx=x[c];yy=y[c]
        if st[i][4]>2500*z*z and ((xx.min()<30) or (xx.max()>2470) or (xx.min()>2030 and yy.max()>1425) or (xx.max()<330 and yy.max()>1425)): bush[c]=1
    f=bush.copy();cv2.floodFill(cv2.copyMakeBorder(f,1,1,1,1,cv2.BORDER_CONSTANT),None,(0,0),2)
    cnt,_=cv2.findContours(bush,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);cv2.drawContours(bush,cnt,-1,1,-1);bushA=np.clip(cv2.GaussianBlur(cv2.dilate(bush,np.ones((3,3),np.uint8)).astype(np.float64),(0,0),.8),0,1)
    # which stripe
    e=np.array([x-(a+(y-830)*m) for a,m in EDGE]);side=(e>0).sum(0);new=np.zeros_like(im);keep=(lines<.02)&(bush==0)&(y>835);keep&=cv2.dilate((lines>.05).astype(np.uint8),np.ones((9,9),np.uint8))==0
    U=(x-1280)/1280;V=(y-1130)/310;base=np.stack([np.ones_like(U),U,V,U*V,V*V,U*U],-1);P=[]
    for s in range(len(EDGE)+1):
        m=keep&(side==s)&(np.abs(e).min(0)>14);ii=np.argwhere(m);ii=ii[np.random.default_rng(s).permutation(len(ii))[:60000]]
        A=base[ii[:,0],ii[:,1]];C=im[ii[:,0],ii[:,1]];small=(y[m].max()-y[m].min())<260;q=[0,1,2] if small else range(6);A=A[:,q];W=np.ones(len(A))
        for _ in range(12): c,*_r=np.linalg.lstsq(A*W[:,None],C*W[:,None],rcond=None);r=np.abs(A@c-C).max(1);W=1/(1+(r/4)**2)
        P.append((q,c))
    col=lambda s:(base[...,P[s][0]]@P[s][1])
    full=[col(s) for s in range(len(EDGE)+1)];new=full[0].copy()
    for i,(a,m) in enumerate(EDGE): t=np.clip(e[i]/np.hypot(1,m)*z/1.6+.5,0,1)[...,None];new=new*(1-t)+full[i+1]*t
    new+=np.random.default_rng(1).normal(0,.6,(h,w,1))
    white=im.copy();hard=(lines>.93);wm=cv2.inpaint(im.astype(np.uint8),((~hard)&(cv2.dilate(hard.astype(np.uint8),np.ones((9,9),np.uint8))>0)).astype(np.uint8)*255,4,cv2.INPAINT_TELEA).astype(np.float64)
    # the halfway line, nearest to us: its edges were frayed; straight ones instead
    ys=np.arange(int((1092/1.5311*k+dy)),h);cx=1280/1.5311*k;E=[]
    for r in ys: q=np.where(lines[r,int(cx-60*z):int(cx+60*z)]>.5)[0]+int(cx-60*z);E.append((q.min(),q.max()) if len(q) else (np.nan,np.nan))
    E=np.array(E,float)
    for j in (0,1):
        W=np.isfinite(E[:,j])*1.
        for _ in range(15): c=np.polyfit(ys,np.nan_to_num(E[:,j]),1,w=np.maximum(W,1e-6));W=np.isfinite(E[:,j])/(1+(np.abs(np.nan_to_num(E[:,j])-np.polyval(c,ys))/2)**2)
        E[:,j]=np.polyval(c,ys)
    xx=np.arange(w);tone=np.median(im[ys[0]:,int(cx-8*z):int(cx+8*z)],axis=(0,1));near=np.abs(xx-cx)<70*z
    for r,(l,rr) in zip(ys,E): m2=np.clip(np.minimum(xx-l+.5,rr-xx+.5),0,1);lines[r,near]=m2[near];wm[r,near]=np.where(hard[r,near][:,None],wm[r,near],tone)
    a=lines[...,None];g=new*(1-a)+wm*a;b=bushA[...,None];g=g*(1-b)+im*b
    # only on the pitch: far away, by the fence, the painting stays
    top=np.clip((y-836)/26,0,1);top[(y<1000)&(x>2440)]=top[(y<1000)&(x>2440)]*1;t=top[...,None];o=im*(1-t)+g*t
    cv2.imwrite('/tmp/pitch-%s.png'%name,np.clip(o,0,255).astype(np.uint8));from PIL import Image;Image.open('/tmp/pitch-%s.png'%name).save('%s/pitch-3-%s.webp'%(OUT,name),quality=86,method=6);print(name,o.shape)
