# The two hens of Fowl Play, from Miguel's picture (tools/skins/next/hens/source.png, "Classic Style"): cut out along their outline, then into body, wing
# and head, so that they can flutter and look about.   python3 tools/skins/cuthens.py
import cv2,numpy as np,os,json
R=os.path.dirname(os.path.abspath(__file__));I=cv2.imread(R+'/next/hens/source.png')[:,:,:3];Z=3;OUT=R+'/../../src/bg/farm-hen-'
BOX={'brown':(20,52,336,360),'white':(28,396,340,704)}
# Measured in the enlarged cut-outs: the edge of the wing (just outside its outline), its shoulder, where the head turns, and the line of the neck.
G={'brown':dict(wing=[(196,470),(206,436),(236,416),(330,398),(420,378),(500,371),(560,373),(612,393),(656,432),(684,484),(689,530),(676,582),(646,632),(604,668),(560,694),(500,716),(430,724),(370,714),(328,690),(306,656),(300,640),(256,630),(224,602),(212,566),(222,536),(206,512)],shoulder=(600,470),neck=(690,430),line=[(430,392),(560,350),(700,470),(800,486),(930,492)],legs=(396,462,556,622),belly=794,toes=44,part=529),
   'white':dict(wing=[(218,496),(222,472),(238,456),(300,424),(400,390),(470,370),(540,364),(602,376),(654,411),(686,468),(693,516),(682,578),(655,630),(604,671),(540,702),(470,723),(420,727),(376,719),(338,692),(330,661),(298,652),(256,625),(237,584),(245,553),(226,528)],shoulder=(600,465),neck=(690,420),line=[(430,384),(560,342),(700,456),(800,470),(930,474)],legs=(392,458,544,610),belly=797,toes=44,part=519)}
def flood(back,seeds):
    h,w=back.shape;k=back.astype(np.uint8).copy();ff=np.zeros((h+2,w+2),np.uint8)
    for p in seeds:
        if k[p[1],p[0]]==1: cv2.floodFill(k,ff,p,2)
    return k==2
def cut(who):
    x0,y0,x1,y1=BOX[who];b=cv2.resize(I[y0:y1,x0:x1],None,fx=Z,fy=Z,interpolation=cv2.INTER_CUBIC);h,w=b.shape[:2];L=cv2.cvtColor(b,cv2.COLOR_BGR2LAB).astype(np.float32);hsv=cv2.cvtColor(b,cv2.COLOR_BGR2HSV);H,S,V=[hsv[...,i].astype(int) for i in range(3)];yy=np.arange(h)[:,None]
    if who=='brown': back=(H>24)&(H<75)&(S>40)
    else: # cream on cream: whatever is neither the outline (darker) nor one of her colours; and her shadow, by its olive tone
        d=np.abs(L-L[80:120,30:70].reshape(-1,3).mean(0));back=(d[...,0]<24)&(d[...,1]<8)&(d[...,2]<20);back|=(yy>h*.86)&(H>20)&(H<34)&(S<125)&(S>40);back|=(yy<48)&(H>14)&(H<80)
    back=cv2.morphologyEx(back.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8));legs=(505,int(h*.873)) if who=='brown' else (500,int(h*.875))
    out=flood(back,[(2,2),(w-3,2),(2,h-3),(w-3,h-3),(2,h//2),(w-3,h//2),(w//2,h-3),legs,(legs[0]-30,legs[1]),(legs[0],legs[1]+20),(legs[0]-20,legs[1]+22)]);fg=(~out).astype(np.uint8)
    n,lab,st,_=cv2.connectedComponentsWithStats(fg);fg=(lab==1+np.argmax(st[1:,4])).astype(np.uint8);fg=cv2.morphologyEx(fg,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
    # A clean edge: the outline's own colour right up to it, and a soft step of one source pixel.
    s=cv2.GaussianBlur(fg.astype(np.float32),(0,0),2.6);inn=2.2;dist=cv2.distanceTransform((s>.5).astype(np.uint8),cv2.DIST_L2,5);alpha=np.clip((dist-inn)/2.6,0,1)
    core=dist>inn+4.5;_,lb=cv2.distanceTransformWithLabels((~core).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);ys,xs=np.where(core);tab=np.zeros((lb.max()+1,3),np.float32);tab[lb[ys,xs]]=b[ys,xs];col=np.where(core[...,None],b,tab[lb]).astype(np.float32);col=np.where(core[...,None],col,cv2.GaussianBlur(col,(0,0),1.2))
    return col,alpha
def poly(p,h,w,soft):
    m=np.zeros((h*2,w*2),np.uint8);q=np.array(p,np.float32);n=len(q);c=[] # a smooth closed curve through the points
    for i in range(n):
        a,b,d,e=q[i-1],q[i],q[(i+1)%n],q[(i+2)%n]
        for t in np.linspace(0,1,12,endpoint=False): c.append(.5*((2*b)+(d-a)*t+(2*a-5*b+4*d-e)*t*t+(3*b-a-3*d+e)*t**3))
    cv2.fillPoly(m,[np.int32(np.array(c)*2)],255);return cv2.GaussianBlur(cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255,(0,0),soft)
def fill(col,hole,valid): # smooth colour from around the hole
    k=.12;s=cv2.resize(col,None,fx=k,fy=k,interpolation=cv2.INTER_AREA);v=(cv2.resize(((hole<.01)&valid).astype(np.float32),(s.shape[1],s.shape[0]),interpolation=cv2.INTER_AREA)>.98).astype(np.float32)[...,None];x=s*v+(s*v).sum((0,1))/v.sum()*(1-v)
    for _ in range(1500): x=np.where(v>0,s,cv2.blur(x,(3,3)))
    return cv2.resize(x,(col.shape[1],col.shape[0]),interpolation=cv2.INTER_CUBIC)
def save(name,col,a,sc):
    ys,xs=np.where(a>.004);x0,x1,y0,y1=max(0,xs.min()-6),min(a.shape[1],xs.max()+7),max(0,ys.min()-6),min(a.shape[0],ys.max()+7);c=col[y0:y1,x0:x1];q=a[y0:y1,x0:x1,None];w,h=round((x1-x0)*sc),round((y1-y0)*sc);p=cv2.resize(np.dstack([c*q,q*255]),(w,h),interpolation=cv2.INTER_AREA);A=p[...,3:]/255;p[...,:3]=np.where(A>0,p[...,:3]/np.maximum(A,1e-3),0)
    cv2.imwrite(OUT+name+'.webp',np.clip(p,0,255).round().astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90]);print(name,(w,h),os.path.getsize(OUT+name+'.webp'));return [round(v/Z,2) for v in(x0,y0,x1-x0,y1-y0)]
if __name__=='__main__':
    prev=[];meta={}
    for who in BOX:
        g=G[who];col,a=cut(who);h,w=a.shape;W=poly(g['wing'],h,w,1.1)*a
        # under the wing: her own colours carried on; the lines of the tail feathers stop where the wing begins
        ring=cv2.dilate((W>.02).astype(np.uint8),np.ones((17,17),np.uint8));valid=cv2.erode((a>.99).astype(np.uint8),np.ones((25,25),np.uint8))>0;under=fill(col,ring.astype(np.float32),valid);m=cv2.GaussianBlur((W>.02).astype(np.float32),(0,0),1.5);m=np.clip(m*1.6,0,1)[...,None];body=col*(1-m)+under*m
        # the head: everything over the line of the neck, fading out below it
        l=np.array(g['line'],np.float32);yl=np.interp(np.arange(w),l[:,0],l[:,1]);yl=np.convolve(np.pad(yl,40,'edge'),np.ones(81)/81,'valid');u=(yl[None]-np.arange(h)[:,None]);u=np.where((np.arange(w)[None]>g['line'][0][0]),u,-99);head=np.clip(u/46+1,0,1);head=head*head*(3-2*head)*a
        full=np.clip((u-24)/46,0,1);rest=a*(1-full) # the body goes on a little under the head
        # the legs stand by themselves, so that she can bend down to the ground; each goes on a little way up behind her belly
        lx=g['legs'];by=g['belly'];yy,xx=np.mgrid[0:h,0:w].astype(np.float32);low=np.clip((yy-by)/3,0,1)*((xx>lx[0]-60)&(xx<lx[3]+100));rest=rest*(1-low);legs=[]
        for n,(x0,x1) in enumerate(((lx[0],lx[1]),(lx[2],lx[3]))):
            c=col.copy();la=a*low;cutx=np.where(yy<by+g['toes'],(lx[1]+lx[2])/2,g['part']);la=la*(np.clip(cutx-xx+.5,0,1) if n==0 else np.clip(xx-cutx+.5,0,1));up=int(by+9);c[up-34:up]=c[up:up+1];ua=np.zeros_like(la);ua[up-34:up]=a[up:up+1]*((xx[0]>x0-8)&(xx[0]<x1+8));la=np.maximum(np.where(yy<up,0,la),ua);legs.append((c,la))
        meta[who]=dict(body=save(who+'-body',body,rest,.72),head=save(who+'-head',body,head,.72),wing=save(who+'-wing',col,W,.72),leg1=save(who+'-leg1',*legs[0],.72),leg2=save(who+'-leg2',*legs[1],.72),shoulder=[round(v/Z,2) for v in g['shoulder']],neck=[round(v/Z,2) for v in g['neck']],size=[w/Z,h/Z])
        mid=g['mid']=(600,556) if who=='brown' else (596,560)
        def comp(rb,rh,rw,l1=0,l2=0,dx=0,dy=0,bg=(70,170,110)): # body tips about the hip, the head and the wing on it
            H2=h+60;o=np.full((H2,w+260,3),bg,np.float32);M=lambda p,r:np.vstack([cv2.getRotationMatrix2D(p,r,1),[0,0,1]]);B=np.array([[1,0,dx*Z],[0,1,dy*Z],[0,0,1.]])@M(mid,-rb)
            for c,al,m in((legs[1][0],legs[1][1],M(((lx[2]+lx[3])/2,by-20),l2)),(legs[0][0],legs[0][1],M(((lx[0]+lx[1])/2,by-20),l1)),(body,rest,B),(body,head,B@M(g['neck'],-rh)),(col,W,B@M(g['shoulder'],-rw))):
                c=cv2.warpAffine(np.dstack([c*al[...,None],al*255]).astype(np.float32),m[:2],(w+260,H2));o=o*(1-c[...,3:]/255)+c[...,:3]
            return o
        prev.append(np.hstack([comp(0,0,0),comp(34,1,0,0,0,-1,7),comp(66,2,4,0,0,-3,16),comp(71,8,-4,0,0,-2,18)]))
    w=max(q.shape[1] for q in prev);cv2.imwrite('/tmp/v/m.png',cv2.resize(np.vstack([np.pad(q,((0,0),(0,w-q.shape[1]),(0,0))) for q in prev]),None,fx=.42,fy=.42,interpolation=cv2.INTER_AREA));print(json.dumps(meta))
