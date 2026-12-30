import cv2,numpy as np,sys
from scipy import ndimage as nd
from PIL import Image
S=2;c=cv2.imread('/mnt/user-data/uploads/7c50178f-image.png')[0:960,30:1345];c=cv2.resize(c,None,fx=S,fy=S,interpolation=cv2.INTER_CUBIC);H,W=c.shape[:2];X0=30
def P(ps):
    m=np.zeros((H,W),np.uint8)
    for p in ps:cv2.fillPoly(m,[((np.array(p,float)-(X0,0))*S).astype(np.int32)],1)
    return m>0
exec(open('cfg5.py').read())
b,g,r=[c[...,i].astype(int) for i in range(3)]
blue=(b>85)&(b-np.maximum(r,g)>42)&(r<g+22)&~P(SOLID)
lab,n=nd.label(blue);e=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))
for x,y in HOLES:e|=set(np.unique(lab[int(y*S)-12:int(y*S)+13,int((x-X0)*S)-12:int((x-X0)*S)+13]))
e-={0};sz=nd.sum(blue,lab,range(1,n+1));e|={i+1 for i,q in enumerate(sz) if q>50};bg=np.isin(lab,list(e))|P(DROP)
for area,keep in GLOW:bg|=P([area])&~P([keep])&~((np.max(c,2)<92)&(b<88))
fg=cv2.morphologyEx((~bg).astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3)))
lab,n=nd.label(fg);sz=nd.sum(fg,lab,range(1,n+1));fg=np.isin(lab,[i+1 for i,s in enumerate(sz) if s>1500]).astype(np.uint8)
a=cv2.GaussianBlur(cv2.erode(fg,np.ones((3,3))).astype(np.float32),(0,0),1.2);a=np.clip((a-.2)/.6,0,1)
rim=cv2.erode(fg,np.ones((9,9)))==0;core=(cv2.erode(fg,np.ones((3,3)))>0)&~(rim&(b-np.maximum(r,g)>34)&(r<g+22))
idx=nd.distance_transform_edt(~core,return_distances=False,return_indices=True);c=c[idx[0],idx[1]]
cv2.imwrite('pirate5.png',np.dstack([c,(a*255).astype(np.uint8)]))
q=Image.open('pirate5.png');z=Image.new('RGBA',q.size,(255,0,200,255));z.alpha_composite(q);z.convert('RGB').save('v-p5.jpg');print(q.size)
