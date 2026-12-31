# The hens of Fowl Play, from Miguel's character sheet (tools/skins/next/hens/sheet-2.png). The side view is cut into body, head, wing and two legs, so
# that she can walk, peck, look about and flutter; the front and the back view stay whole, for when she turns round. The second hen is the same drawing
# in white.   python3 tools/skins/cuthens.py
import cv2,numpy as np,os,json
R=os.path.dirname(os.path.abspath(__file__));I=cv2.imread(R+'/next/hens/sheet-2.png')[:,:,:3];Z=3;OUT=R+'/../../src/bg/farm-hen2-';SC=1/3*1.02;D=1560/1456
BOX={'side':(70,20,590,529),'front':(594,96,874,512),'back':(892,96,1174,512)}
P=lambda l:[(x*D,y*D) for x,y in l] # points as measured in an enlargement of the side view
G=dict(wing=P([(345,762),(352,718),(382,684),(440,648),(520,615),(600,588),(680,578),(770,580),(850,592),(918,622),(968,672),(1002,738),(1010,800),(1003,868),(985,912),(948,965),(904,1003),(853,1040),(796,1066),(735,1086),(680,1092),(625,1090),(562,1070),(526,1040),(520,1010),(540,988),(478,987),(420,964),(388,924),(384,886),(404,852),(428,842),(388,824),(356,798)]),
 shoulder=P([(880,720)])[0],neck=P([(930,600)])[0],line=P([(640,600),(800,500),(960,690),(1120,775),(1340,800)]),legs=[v*D for v in(636,727,840,927)],belly=1226*D,part=([v*D for v in(1200,1284,1300,1320,1340,1420)],[v*D for v in(783,793,806,846,869,869)]),mid=P([(850,815)])[0])
def flood(back,seeds):
    h,w=back.shape;k=back.astype(np.uint8).copy();ff=np.zeros((h+2,w+2),np.uint8)
    for x,y in seeds:
        x=int(min(max(x,0),w-1));y=int(min(max(y,0),h-1))
        if k[y,x]==1: cv2.floodFill(k,ff,(x,y),2)
    return k==2
def parts3(b): hsv=cv2.cvtColor(b.astype(np.uint8),cv2.COLOR_BGR2HSV);return [hsv[...,i].astype(int) for i in range(3)]
def cut(view):
    x0,y0,x1,y1=BOX[view];b=cv2.resize(I[y0:y1,x0:x1],None,fx=Z,fy=Z,interpolation=cv2.INTER_CUBIC);h,w=b.shape[:2];H,S,V=parts3(b);yy=np.arange(h)[:,None]
    back=(H>25)&(H<90)&(S>30) # grass, bushes and her shadow
    if view=='side': xx=np.arange(w)[None];top=(yy<310)&(xx>790*D);back|=top&~((V<212)&((H<16)|(H>170))&(S>140));back|=(xx<135*D)&(S<178) # behind the comb there is a barn: there, whatever is not her dark outline; and a crate behind the tail
    else: back|=(yy<60)&(S<110)
    back=cv2.morphologyEx(back.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8));mx=w//2
    legs=[(783*D,1250*D),(783*D,1270*D)] if view=='side' else [(mx,h*.93),(mx,h*.95),(mx-6,h*.94),(mx+6,h*.94)]
    out=flood(back,[(2,2),(w-3,2),(2,h-3),(w-3,h-3),(2,h//2),(w-3,h//2),(mx,h-3),(mx,2)]+legs);fg=(~out).astype(np.uint8)
    n,lab,st,_=cv2.connectedComponentsWithStats(fg);fg=(lab==1+np.argmax(st[1:,4])).astype(np.uint8);fg=cv2.morphologyEx(fg,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11)))
    s=cv2.GaussianBlur(fg.astype(np.float32),(0,0),2.8);inn=2.6;dist=cv2.distanceTransform((s>.5).astype(np.uint8),cv2.DIST_L2,5);alpha=np.clip((dist-inn)/2.8,0,1)
    core=dist>inn+4.5;_,lb=cv2.distanceTransformWithLabels((~core).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);ys,xs=np.where(core);tab=np.zeros((lb.max()+1,3),np.float32);tab[lb[ys,xs]]=b[ys,xs];col=np.where(core[...,None],b,tab[lb]).astype(np.float32);col=np.where(core[...,None],col,cv2.GaussianBlur(col,(0,0),1.2))
    return col,alpha
def white(col,a,view): # the same hen with white feathers: orange becomes cream, light for light; comb, beak, eyes, cheeks and legs stay as they are
    h,w=a.shape;H,S,V=parts3(np.clip(col,0,255));L=cv2.cvtColor(np.clip(col,0,255).astype(np.uint8),cv2.COLOR_BGR2LAB)[...,0].astype(np.float32);keep=np.zeros((h,w),np.float32);yy,xx=np.mgrid[0:h,0:w]
    def add(m,grow,close=9,holes=False):
        m=(m&(a>.02)).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8));m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((close,close),np.uint8))
        if holes: c,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);cv2.drawContours(m,[q for q in c if cv2.contourArea(q)>400],-1,1,-1)
        if grow: m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*grow+1,)*2))
        np.maximum(keep,cv2.GaussianBlur(m.astype(np.float32),(0,0),1.6),out=keep)
    red=((H<7)|(H>171))&(S>150)&(V>120)
    if view=='side': zone=((yy<330*D)&(xx>780*D))|((xx>1170*D)&(yy>470*D)&(yy<720*D));beak=(xx>1225*D)&(yy>350*D)&(yy<520*D);eye=(xx>1040*D)&(xx<1210*D)&(yy>310*D)&(yy<490*D);cheeks=[(1053,508,57,48)];cheeks=[tuple(v*D for v in q) for q in cheeks]
    else: zone=(yy<h*.21)|((abs(xx-w/2)<w*.14)&(yy>h*.32)&(yy<h*.53)&(view=='front'));beak=(view=='front')&(abs(xx-w/2)<w*.1)&(yy>h*.27)&(yy<h*.43);eye=(view=='front')&(abs(xx-w/2)>w*.08)&(abs(xx-w/2)<w*.24)&(yy>h*.2)&(yy<h*.37);cheeks=[]
    add(red&zone,5);add(beak&(H>16)&(H<34)&(V>150),15,31 if view=='front' else 9,True);add(eye&(V<120)&(S<190),2,25,True)
    leg=((xx>620*D)&(xx<940*D)) if view=='side' else ((abs(xx-w/2)>w*.07)&(abs(xx-w/2)<w*.2));keep=np.maximum(keep,np.maximum(np.clip((yy-(G['belly'] if view=='side' else h*.862))/3,0,1),np.clip((yy-(G['belly']-8 if view=='side' else h*.85))/3,0,1)*leg*((H>13)&(S>150))))
    # light for light: the dark lines, the shadows, the plain feathers, the shine
    xs=[60,85,112,128,143,158,172,190,215];tint=np.array([(80,110,152),(94,132,174),(138,176,210),(168,202,229),(192,220,240),(204,230,248),(214,238,252),(226,244,255),(240,250,255)],np.float32);out=np.stack([np.interp(L,xs,tint[:,i]) for i in range(3)],-1).astype(np.float32)
    for cx,cy,rx,ry in cheeks: m=np.clip((1-np.sqrt(((xx-cx)/rx)**2+((yy-cy)/ry)**2))*9,0,1)[...,None]*.85;out=out*(1-m)+np.array((170,178,250),np.float32)*m
    if view=='front': # her cheeks are only a breath of pink here
        for sx in(-1,1): m=np.exp(-(((xx-(w/2+sx*w*.187))/(w*.045))**2+((yy-h*.36)/(h*.027))**2)**2)[...,None]*.6;out=out*(1-m)+np.array((170,178,250),np.float32)*m
    k=keep[...,None];return out*(1-k)+col*k
def poly(p,h,w,soft):
    m=np.zeros((h*2,w*2),np.uint8);q=np.array(p,np.float32);n=len(q);c=[] # a smooth closed curve through the points
    for i in range(n):
        a,b,d,e=q[i-1],q[i],q[(i+1)%n],q[(i+2)%n]
        for t in np.linspace(0,1,12,endpoint=False): c.append(.5*((2*b)+(d-a)*t+(2*a-5*b+4*d-e)*t*t+(3*b-a-3*d+e)*t**3))
    cv2.fillPoly(m,[np.int32(np.array(c)*2)],255);return cv2.GaussianBlur(cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255,(0,0),soft)
def fill(col,hole,valid): # smooth colour from around the hole
    k=.08;s=cv2.resize(col,None,fx=k,fy=k,interpolation=cv2.INTER_AREA);v=(cv2.resize(((hole<.01)&valid).astype(np.float32),(s.shape[1],s.shape[0]),interpolation=cv2.INTER_AREA)>.98).astype(np.float32)[...,None];x=s*v+(s*v).sum((0,1))/v.sum()*(1-v)
    for _ in range(1500): x=np.where(v>0,s,cv2.blur(x,(3,3)))
    return cv2.resize(x,(col.shape[1],col.shape[0]),interpolation=cv2.INTER_CUBIC)
def save(name,col,a,sc=SC):
    ys,xs=np.where(a>.004);x0,x1,y0,y1=max(0,xs.min()-6),min(a.shape[1],xs.max()+7),max(0,ys.min()-6),min(a.shape[0],ys.max()+7);c=col[y0:y1,x0:x1];q=a[y0:y1,x0:x1,None];w,h=round((x1-x0)*sc),round((y1-y0)*sc);p=cv2.resize(np.dstack([c*q,q*255]),(w,h),interpolation=cv2.INTER_AREA);A=p[...,3:]/255;p[...,:3]=np.where(A>0,p[...,:3]/np.maximum(A,1e-3),0)
    cv2.imwrite(OUT+name+'.webp',np.clip(p,0,255).round().astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90]);print(name,(w,h),os.path.getsize(OUT+name+'.webp'));return [round(v/Z,2) for v in(x0,y0,x1-x0,y1-y0)]
if __name__=='__main__':
    views={v:cut(v) for v in BOX};prev=[];meta={};g=G
    for who in('brown','white'):
        col,a=views['side'];col=white(col,a,'side') if who=='white' else col;h,w=a.shape;W=poly(g['wing'],h,w,1.1)*a
        # under the wing: her own colours carried on; the lines of the tail feathers stop where the wing begins
        ring=cv2.dilate((W>.02).astype(np.uint8),np.ones((23,23),np.uint8));valid=cv2.erode((a>.99).astype(np.uint8),np.ones((41,41),np.uint8))>0;under=fill(col,ring.astype(np.float32),valid);m=cv2.GaussianBlur((W>.02).astype(np.float32),(0,0),1.5);m=np.clip(m*1.6,0,1)[...,None];body=col*(1-m)+under*m
        # the head: everything over the line of the neck, fading out below it
        l=np.array(g['line'],np.float32);yl=np.interp(np.arange(w),l[:,0],l[:,1]);yl=np.convolve(np.pad(yl,64,'edge'),np.ones(129)/129,'valid');u=(yl[None]-np.arange(h)[:,None]);u=np.where((np.arange(w)[None]>g['line'][0][0]),u,-99);head=np.clip(u/76+1,0,1);head=head*head*(3-2*head)*a
        full=np.clip((u-40)/76,0,1);rest=a*(1-full) # the body goes on a little under the head
        # the legs stand by themselves, so that she can bend down to the ground; each goes on a little way up behind her belly
        lx=g['legs'];by=g['belly'];yy,xx=np.mgrid[0:h,0:w].astype(np.float32);low=np.clip((yy-by)/3,0,1);rest=rest*(1-low);legs=[];cutx=np.interp(yy,*g['part'])
        for n,(x0,x1) in enumerate(((lx[0],lx[1]),(lx[2],lx[3]))):
            c=col.copy();la=a*low;la=la*(np.clip(cutx-xx+.5,0,1) if n==0 else np.clip(xx-cutx+.5,0,1));up=int(by+14);c[up-60:up]=c[up:up+1];ua=np.zeros_like(la);ua[up-60:up]=a[up:up+1]*((xx[0]>x0-14)&(xx[0]<x1+14));la=np.maximum(np.where(yy<up,0,la),ua);legs.append((c,la))
        q=meta[who]=dict(body=save(who+'-body',body,rest),head=save(who+'-head',body,head),wing=save(who+'-wing',col,W),leg1=save(who+'-leg1',*legs[0]),leg2=save(who+'-leg2',*legs[1]))
        for v in('front','back'): c2,a2=views[v];q[v]=save(who+'-'+v,white(c2,a2,v) if who=='white' else c2,a2)
        mid=g['mid']
        def comp(rb,rh,rw,l1=0,l2=0,dx=0,dy=0,bg=(70,170,110)):
            H2=h+60;o=np.full((H2,w+260,3),bg,np.float32);M=lambda p,r:np.vstack([cv2.getRotationMatrix2D(p,r,1),[0,0,1]]);B=np.array([[1,0,dx*Z],[0,1,dy*Z],[0,0,1.]])@M(mid,-rb)
            for c,al,m in((legs[1][0],legs[1][1],M(((lx[2]+lx[3])/2,by-20),l2)),(legs[0][0],legs[0][1],M(((lx[0]+lx[1])/2,by-20),l1)),(body,rest,B),(body,head,B@M(g['neck'],-rh)),(col,W,B@M(g['shoulder'],-rw))):
                c=cv2.warpAffine(np.dstack([c*al[...,None],al*255]).astype(np.float32),m[:2],(w+260,H2));o=o*(1-c[...,3:]/255)+c[...,:3]
            return o
        def flat(v):
            c,al=views[v];c=white(c,al,v) if who=='white' else c;o=np.full((h+60,al.shape[1]+60,3),(70,170,110),np.float32);y=h-al.shape[0];x=30;s=al[...,None];o[y:y+al.shape[0],x:x+al.shape[1]]=o[y:y+al.shape[0],x:x+al.shape[1]]*(1-s)+c*s;return o
        prev.append(np.hstack([comp(0,0,0),comp(3,5,9,20,-20),comp(34,1,0,0,0,-2,12),comp(66,2,4,0,0,-3,26),comp(71,8,-4,0,0,-3,29),flat('front'),flat('back')]))
    meta['pts']={k:[round(v/Z,2) for v in g[k]] for k in('shoulder','neck','mid')};meta['legs']=[round(v/Z,2) for v in((lx[0]+lx[1])/2,(lx[2]+lx[3])/2,by)]
    ys,xs=np.where(views['side'][1]>.5);meta['feet']=round(ys.max()/Z,2)
    for v in('front','back'): ys,xs=np.where(views[v][1]>.5);meta[v+'Box']=[round(q/Z,2) for q in(xs.min(),ys.min(),xs.max(),ys.max())]
    cv2.imwrite('/tmp/v/m.png',cv2.resize(np.vstack(prev),None,fx=.21,fy=.21,interpolation=cv2.INTER_AREA));cv2.imwrite('/tmp/v/big.png',np.vstack([np.hstack([q[:,:1700],q[:,-1900:]]) for q in prev]));print(json.dumps(meta))
