import cv2,numpy as np
from seg import seg
I={i:cv2.imread(f'i{i}.png') for i in(1,2,3,4)}
P={'cap':(4,12,12,614,350),'girl':(1,642,12,614,350),'gent':(3,12,420,614,346),'shell':(1,642,420,614,346),'fox':(2,642,420,614,346),'gon':(1,12,825,614,346),'tug':(1,642,825,614,346)}
if __name__=='__main__':
  for k,(i,x,y,w,h) in P.items():
    c=I[i][y:y+h,x:x+w];m=np.clip(seg(c),0,1);np.save(k+'.npy',m)
    v=(c*m[...,None]+np.array([200,60,255])*(1-m[...,None])).astype(np.uint8);o=np.vstack([cv2.resize(c,None,fx=2,fy=2,interpolation=3),cv2.resize(v,None,fx=2,fy=2)])
    for g in range(0,w,50):
        for q in(0,h*2):cv2.line(o,(g*2,q),(g*2,q+h*2),(255,255,255) if g%100==0 else (150,150,150),1);cv2.putText(o,str(g),(g*2+2,q+12),0,.4,(255,255,255),1)
    for g in range(0,h,50):
        for q in(0,h*2):cv2.line(o,(0,q+g*2),(w*2,q+g*2),(255,255,255) if g%100==0 else (150,150,150),1);cv2.putText(o,str(g),(2,q+g*2+12),0,.4,(255,255,255),1)
    cv2.imwrite(f'g_{k}.png',o)
