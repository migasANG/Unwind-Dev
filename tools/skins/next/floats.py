import cv2,numpy as np
from scipy import ndimage as nd
K=4
def soft(m):a=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.6);return np.clip((a-.2)/.6,0,1)
def poly(ps,W,H):
    m=np.zeros((H,W),np.uint8);p=np.array(ps,np.float32).reshape(-1,1,2)
    cv2.fillPoly(m,[(np.array(ps,float)*K/3).astype(np.int32)],1);return m
def pull(img,m):  # colours at the edge come from inside
    core=cv2.erode(m,np.ones((9,9)))>0;i=nd.distance_transform_edt(~core,return_distances=False,return_indices=True);return img[i[0],i[1]]
def edge(img,pts,w=8):
    q=[(np.array(pts,float)*K/3*16).astype(np.int32)];cv2.polylines(img,q,False,(30,12,34),w,cv2.LINE_AA,4)
im=cv2.imread('/mnt/user-data/uploads/64391874-image.png')[530:930,1070:1490];c=cv2.resize(im,None,fx=K,fy=K,interpolation=cv2.INTER_CUBIC);H,W=c.shape[:2]
CH=[(710,86),(742,98),(751,125),(746,150),(740,168),(785,185),(808,235),(792,285),(768,312),(778,345),(804,355),(808,379),(930,393),(960,384),(1010,392),(1060,440),(1088,520),(1082,605),(1050,665),(1015,700),(990,703),(950,690),(955,725),(1005,728),(1017,742),(1009,812),(986,860),(965,1038),(735,1083),(690,1078),(686,1097),(500,1082),(350,1062),(330,1032),(315,1010),(317,985),(308,798),(290,780),(290,728),(345,705),(351,672),(415,655),(425,612),(460,602),(484,600),(520,572),(465,450),(470,410),(530,345),(590,342),(688,362),(690,340),(700,312),(655,285),(637,235),(655,190),(688,167),(671,140),(674,105)]
m=poly(CH,W,H);cv2.circle(m,(int(724*K/3),int(238*K/3)),int(24*K/3),0,-1);ln=np.zeros_like(m)
c=pull(c,m);cv2.imwrite('chest.png',np.dstack([c,(soft(m)*255).astype(np.uint8)]));print('chest',W,H)
im=cv2.imread('/mnt/user-data/uploads/2b678228-image.png')[120:460,385:805];c=cv2.resize(im,None,fx=K,fy=K,interpolation=cv2.INTER_CUBIC);H,W=c.shape[:2]
LOW=[(1292,872),(1300,885),(1330,870),(1420,834),(1500,813),(1600,784),(1700,748),(1800,697),(1900,634),(2000,567),(2100,498),(2200,443),(2300,411),(2380,393),(2440,402),(2466,432),(2482,440)]
TOP=[(2480,410),(2465,385),(2420,352),(2350,342),(2250,356),(2145,384),(2110,345),(2085,313),(2050,312),(2010,250),(1920,165),(1780,80),(1650,38),(1580,35),(1530,55),(1480,130),(1420,235),(1365,265),(1338,305),(1345,350),(1358,370),(1378,362),(1390,345),(1440,337),(1500,318),(1540,280),(1552,318),(1470,316),(1464,325),(1482,342),(1535,382),(1526,392),(1542,416),(1575,440),(1580,510),(1555,570),(1548,600),(1558,650),(1500,692),(1420,742),(1340,782),(1295,832)]
sh=lambda q:[(x-1260,y) for x,y in q]
m=poly(sh(LOW+TOP),W,H);bb,gg,rr=[c[...,i].astype(int) for i in range(3)];bl=((bb>85)&(bb-np.maximum(rr,gg)>42)&(rr<gg+22));lb,n=nd.label(bl);sz=nd.sum(bl,lb,range(1,n+1));m[cv2.dilate(np.isin(lb,[i+1 for i,q in enumerate(sz) if q>20000 or i+1==lb[int(290*K/3),int(280*K/3)]>0]).astype(np.uint8),np.ones((5,5)))>0]=0;m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((7,7),np.uint8));c=pull(c,m);edge(c,sh(LOW),9)
h=np.dstack([c,(soft(m)*255).astype(np.uint8)])
# level the brim
P=260;h=cv2.copyMakeBorder(h,P,P,P,P,cv2.BORDER_CONSTANT,value=(0,0,0,0));h2=h.astype(np.float32);h2[...,:3]*=h2[...,3:]/255
M=cv2.getRotationMatrix2D((h.shape[1]/2,h.shape[0]/2),-19,1);h2=cv2.warpAffine(h2,M,(h.shape[1],h.shape[0]),flags=cv2.INTER_CUBIC)
# the little wooden bowl of the first hat float, below
b=cv2.imread('hat.png',-1)[655:770,150:610].astype(np.float32);b=cv2.resize(b,None,fx=1.9,fy=2.7,interpolation=cv2.INTER_CUBIC);b[...,3]=np.clip(b[...,3],0,255);b[...,:3]*=b[...,3:]/255
ys,xs=np.where(h2[...,3]>60);x0,x1,y1=xs.min(),xs.max(),ys.max();cx=(x0+x1)//2;print('hat',x0,x1,ys.min(),y1)
o=np.zeros_like(h2);cx+=10;bw=b.shape[1];bx=cx-bw//2
low=min(np.where(h2[:,x,3]>60)[0].max() for x in range(bx+40,bx+bw-40,10));by=low-24;print('low',low)
o[by:by+b.shape[0],bx:bx+bw]=b
al=np.clip(h2[...,3:]/255,0,1);o=h2+o*(1-al);a=np.clip(o[...,3:],0,255);o[...,:3]=np.where(a>1,o[...,:3]*255/np.maximum(a,1),0);o[...,3:]=a;o=np.clip(o,0,255).astype(np.uint8)
ys,xs=np.where(o[...,3]>10);o=o[ys.min():ys.max()+1,xs.min():xs.max()+1];cv2.imwrite('hat2.png',o);print(o.shape)
