# The alternative Autumn from Miguel's refined picture (autumn.png, 1 January 2027), made twice as large first (autumn2.png, by a small network trained on drawings).
# Takes the cloud and the two birds out of the sky, so that they can move, and paints the sky and the top of the big tree further up for tall screens.
#   python3 autumn.py <folder with autumn2.png> <folder for the pictures>
import cv2,numpy as np,sys
src,out=sys.argv[1],sys.argv[2];a=cv2.imread(src+'/autumn2.png').astype(np.float32);H,W=a.shape[:2];S=2
def lift(x0,y0,x1,y1,strong):
    """What stands in front of the plain sky in this box: the sky behind it, and the thing itself with its soft edge."""
    x0,y0,x1,y1=[v*S for v in(x0,y0,x1,y1)];l=np.median(a[y0:y1,x0-24:x0-2],1);r=np.median(a[y0:y1,x1+2:x1+24],1)
    l=cv2.GaussianBlur(l[:,None],(1,0),0) if 0 else cv2.blur(l[:,None],(1,15))[:,0];r=cv2.blur(r[:,None],(1,15))[:,0]
    t=((np.arange(x1-x0)+.5)/(x1-x0))[None,:,None];sky=l[:,None]*(1-t)+r[:,None]*t;box=a[y0:y1,x0:x1]
    d=np.abs(box-sky).sum(2);al=np.clip((d-10)/(strong-10),0,1);al[cv2.morphologyEx((d>14).astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3)))==0]=0
    n,lab,st,_=cv2.connectedComponentsWithStats((al>.05).astype(np.uint8))
    for i in range(1,n):
        if st[i,4]<400: al[lab==i]=0
    col=np.where(al[...,None]>.05,sky+(box-sky)/np.maximum(al[...,None],.05),box);solid=al>.97
    # the colour of the soft edge is the colour just inside it
    k=cv2.blur(solid.astype(np.float32),(13,13));inner=cv2.blur(box*solid[...,None],(13,13))/np.maximum(k,1e-3)[...,None];col=np.where(solid[...,None],box,np.where(k[...,None]>.01,inner,col))
    a[y0:y1,x0:x1]=sky;ys,xs=np.where(al>.02);q=[xs.min(),ys.min(),xs.max()+1,ys.max()+1]
    return np.dstack([col,al*255]).clip(0,255).astype(np.uint8)[q[1]:q[3],q[0]:q[2]],[(x0+q[0])/S,(y0+q[1])/S,(q[2]-q[0])/S,(q[3]-q[1])/S]
for name,box,st in(('cloud-big',(1036,132,1350,256),60),('gull-1',(808,170,966,222),60),('gull-2',(902,248,1014,288),60)):
    im,b=lift(*box,st);cv2.imwrite(out+'/autumn-alt-'+name+'.png',im);print(name,b)
land=cv2.resize(a,(2560,1441),interpolation=cv2.INTER_AREA)[:1440];cv2.imwrite(out+'/autumn-alt-landscape.png',land)
# ---- tall screens: 1238 rows of sky on top ----
E=3120-H;full=np.zeros((3120,W,3),np.float32);full[E:]=a;row=np.median(a[2:8],0);row[:1500]=row[1500:1600].mean(0);row=cv2.blur(row[None],(401,1))[0];mean=row.mean(0);top=np.array([150,178,249],np.float32)
# the sky at the seam goes on, loses its differences from left to right, and gets slowly rosier
y=(E-np.arange(E))[:,None,None];t=np.clip(y/500.,0,1);t=t*t*(3-2*t);u=np.clip(y/E,0,1)
full[:E]=row[None]*(1-t)+mean*t;full[:E]+=(top-mean)*u*.9
# the crown: round clumps of leaves that carry on the ones the picture cuts off (x, y from the seam, radius, colour, and the stretch of the picture's top edge it grows out of)
c=lambda x:a[3,x].copy()
clumps=[(-30,-205,215,np.array([24,112,249.])),(330,-262,232,np.array([22,104,248.])),(1120,-128,205,c(1150),1096,1210),(735,-215,214,np.array([24,136,251.])),(1492,-142,126,np.array([22,118,249.])),(1339,-116,170,c(1340),1222,1454),(990,45,108,c(1020),968,1084),(815,-2,147,c(815),676,955),(492,-68,190,c(540),392,660),(170,20,213,c(170),0,376)]
Q=3;CH,CW=620,1640;art=np.zeros((CH*Q,CW*Q,3),np.float32);al=np.zeros((CH*Q,CW*Q),np.float32);yy,xx=np.mgrid[0:CH*Q,0:CW*Q].astype(np.float32);xx=xx/Q;yy=yy/Q-CH
for x,yc,r,col,*seg in clumps:
    d=np.hypot(xx-x,yy-yc);m=np.clip((r-d)*Q,0,1);up=np.clip(-yy/420,0,1)[...,None];shade=col*(1-.0*up)+np.array([14,30,6.])*up*.9;edge=np.clip((d-(r-34))/34,0,1)*np.clip((yy-yc)/r,0,1)*np.clip(-yy/60,0,1);
    if seg:   # where it meets the picture it has the picture's own colours, column by column
        line=cv2.blur(a[2:5,seg[0]:seg[1]].mean(0)[None],(25,1),borderType=cv2.BORDER_REPLICATE)[0];w=np.clip(1+yy/230,0,1)[...,None];w=w*w*(3-2*w);shade=shade*(1-w)+line[np.clip(xx.astype(int)-seg[0],0,len(line)-1)]*w
    shade=shade-edge[...,None]*np.array([4,10,3.])
    art=art*(1-m[...,None])+shade*m[...,None];al=al*(1-m)+m
art=cv2.resize(art,(CW,CH),interpolation=cv2.INTER_AREA);al=cv2.resize(al,(CW,CH),interpolation=cv2.INTER_AREA)[...,None];reg=full[E-CH:E,:CW];full[E-CH:E,:CW]=reg*(1-al)+art
full=full.clip(0,255).astype(np.uint8);cv2.imwrite(out+'/autumn-alt-portrait.png',full);print('portrait',full.shape)
