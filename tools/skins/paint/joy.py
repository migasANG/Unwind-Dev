# The two children of the igloo laughing (joy) and blinking (lids): painted over their own faces, in the pixels of the picture.
import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H);from clay import *
B=os.path.join(H,'../../../src/bg/coast-flo-');HEAD={1:[783,776,371,330],2:[1442,790,376,324]};box={}
INK=hx('#33060a')
def fill(img,m): # skin across a hole, as smooth as its rim
    ys,xs=np.nonzero(m);idx=-np.ones(m.shape,int);idx[ys,xs]=np.arange(len(ys));n=len(ys);r=[np.arange(n)];c=[np.arange(n)];v=[np.full(n,4.)];b=np.zeros((n,3))
    for dy,dx in((0,1),(1,0),(0,-1),(-1,0)):
        j=idx[ys+dy,xs+dx];k=j>=0;r.append(np.nonzero(k)[0]);c.append(j[k]);v.append(-np.ones(k.sum()));b[~k]+=img[ys+dy,xs+dx][~k]
    A=coo_matrix((np.concatenate(v),(np.concatenate(r),np.concatenate(c))),shape=(n,n)).tocsc();o=img.copy()
    for q in range(3): o[ys,xs,q]=spsolve(A,b[:,q])
    return o
for n,eyes,mouth,cheeks,tilt in((1,((981,961,17,23),(1053,960,15,22)),(1015,990,25,37),((960,986),(1070,985)),0),(2,((1533,981,16,23),(1607,985,17,23)),(1571,1012,26,38),((1518,1008),(1626,1014)),.05)):
    x,y,w,h=HEAD[n];X0,Y0,W,Hh=(930,905,175,140) if n==1 else(1485,925,175,140);S=8
    im=cv2.imread(B+'head%d.webp'%n,-1).astype(np.float32)/255;kx=im.shape[1]/w;ky=im.shape[0]/h;rgb=im[...,2::-1]
    Y,X=np.mgrid[0:im.shape[0],0:im.shape[1]];X=(X+.5)/kx+x;Y=(Y+.5)/ky+y
    hole=lambda L:np.any([((X-a)/b)**2+((Y-c)/d)**2<1 for a,c,b,d in L],axis=0)
    mx,my,mw,mh=mouth;M=(mx,my+15,mw+4,23)
    up=lambda q:cv2.warpAffine(q.astype(np.float32),np.float32([[S/kx,0,(x-X0)*S],[0,S/ky,(y-Y0)*S]]),(W*S,Hh*S),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    for name,holes in(('lids',list(eyes)),('joy',list(eyes)+[M])):
        s=Sheet(W,Hh,S,X0,Y0);s.rgb=np.clip(up(fill(rgb,hole(holes))),0,1);a=np.max([s.ell(p,q,r+2.5,t+2.5,3) for p,q,r,t in holes],axis=0);s.a=np.ones_like(a)
        T=lambda p,q:(p,q+(p-(eyes[0][0]+eyes[1][0])/2)*tilt)
        for i,(p,q,r,t) in enumerate(eyes):
            f=-1 if i==0 else 1
            if name=='joy': # ^ ^, thick in the middle, with a soft fold under it
                pts='M%f %fC%f %f %f %f %f %f'%(p-r-1,q+8,p-r*.6,q-13,p+r*.6,q-13,p+r+1,q+8)
                s.over(hx('#e2683f'),s.line('M%f %fC%f %f %f %f %f %f'%(p-r+3,q+14,p-6,q+6,p+6,q+6,p+r-3,q+14),3,blur=1.4)*.55);s.over(INK,s.line(pts,7.6,(.55,.55),blur=.8))
            else:
                s.over(INK,s.line('M%f %fC%f %f %f %f %f %f'%(p-r,q+3,p-r*.5,q+11,p+r*.5,q+11,p+r,q+3),6.4,(.6,.6),blur=.8))
        if name=='joy':
            for p,q in cheeks: k=s.ell(p,q,19,14,9);s.over(hx('#ff4f3c'),k*.5);a=np.maximum(a,s.ell(p,q,25,20,6))
            L,R,top,bot=mx-mw,mx+mw,my,my+mh
            shape='M%f %fC%f %f %f %f %f %fC%f %f %f %f %f %fC%f %f %f %f %f %fZ'%(L,top,L+14,top+11,R-14,top+11,R,top,R+2,top+22,mx+17,bot,mx,bot,mx-17,bot,L-2,top+22,L,top)
            m=s.mask(shape,.7);s.over(INK,s.mask(shape,.8,2.2))
            for e,f in((L,-1),(R,1)): s.over(INK,s.line([[e-f*3,top+5],[e+f*.5,top],[e+f*3,top-4]],6,(0,.6),blur=.8))   # the corners go up, as in his own smile
            s.over(hx('#4a0808'),m);t=m*ss(top+12.5,top+17,s.yy-.010*(s.xx-mx)**2);s.over(hx('#f5321f'),t);s.over(hx('#ff6a55'),t*s.ell(mx-2,top+22,13,4,4)*.6);s.over(hx('#b01410'),t*ss(bot-8,bot+2,s.yy)*.45)
            s.over(hx('#ffb27c'),s.ell(mx,bot+7,12,2.6,2)*.35);a=np.maximum(a,s.ell(mx,my+14,mw+19,33,6))
        face=np.clip(up(im[...,3]),0,1);s.a=np.clip(a,0,1)*(face>.98);box[name+str(n)]=s.save(B+name+'%d.webp'%n,.85,q=94)
print(json.dumps(box));json.dump(box,open('/tmp/v/joy.json','w'))
