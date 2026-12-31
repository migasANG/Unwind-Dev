import cv2,numpy as np
im=cv2.imread('src.png').astype(np.float32);H,W=im.shape[:2];S=4
def poly(p):
    m=np.zeros((H*S,W*S),np.uint8);cv2.fillPoly(m,[np.int32([[(420+x/2)*S,(90+y/2)*S] for x,y in p])],255,cv2.LINE_AA)
    return cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
obj=poly([(-120,420),(0,470),(60,482),(100,506),(150,545),(208,593),(233,601),(236,562),(252,549),(388,549),(406,566),(406,598),(462,602),(460,505),(474,476),(530,464),(610,466),(690,476),(672,400),(672,340),(740,250),(740,-60),(-120,-60)])
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
r=np.hypot(xx-607,yy-240)
near=np.clip((205-np.hypot((xx-575),(yy-240)))/45,0,1)
hole=poly([(263,582),(387,582),(387,600),(263,600)])
# sky model from clean pixels
ok=(obj>.99)&(near<=0)&(yy>50)
med=cv2.medianBlur(im.astype(np.uint8),9).astype(np.float32);ok&=np.abs(im-med).max(2)<6
ok2=ok.copy();ok2&=~((xx>330)&(xx<360)&(yy>90))&(xx>362)
x=(xx-570)/200;y=(yy-230)/200
B=np.stack([np.ones_like(x),x,y,x*x,x*y,y*y,y**3],-1);sky=np.zeros_like(im)
for c in range(3):
    k=np.linalg.lstsq(B[ok2],im[...,c][ok2],rcond=None)[0];sky[...,c]=B@k
sky+=np.random.default_rng(1).normal(0,.7,sky.shape)
a=(np.maximum(obj*near,hole))[...,None]
out=im*(1-a)+sky*a
cv2.imwrite('clean.png',np.clip(out,0,255).astype(np.uint8))
