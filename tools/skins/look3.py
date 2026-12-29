import cv2,numpy as np
from seg import seg
I={i:cv2.imread(f'i{i}.png') for i in(1,2,3,4)}
# rod and float regions (x,y,w,h); the gentleman also needs his whole boat
P={'cap':(1,280,40,365,300),'girl':(1,935,40,365,300),'gent':(3,10,404,636,316),'fox':(1,935,430,365,300),'gon':(2,310,808,330,170),'gonf':(1,510,825,130,290),'tug':(1,935,825,365,290),'foxf':(4,1170,600,130,130)}
if __name__=='__main__':
  for k,(i,x,y,w,h) in P.items():
    c=I[i][y:y+h,x:x+w];m=np.clip(seg(c),0,1);np.save(k+'.npy',m);S=3 if w<500 else 2
    v=(c*m[...,None]+np.array([200,60,255])*(1-m[...,None])).astype(np.uint8);a,b=[cv2.resize(q,None,fx=S,fy=S,interpolation=3) for q in(c,v)]
    for o in(a,b):
        for g in range(0,w,20):cv2.line(o,(g*S,0),(g*S,h*S),(255,255,255) if g%100==0 else (150,150,150),1);g%40==0 and cv2.putText(o,str(g),(g*S+2,10),0,.4,(255,255,255),1)
        for g in range(0,h,20):cv2.line(o,(0,g*S),(w*S,g*S),(255,255,255) if g%100==0 else (150,150,150),1);g%40==0 and cv2.putText(o,str(g),(2,g*S+12),0,.4,(255,255,255),1)
    cv2.imwrite(f'g_{k}.png',np.hstack([a,b]) if w<500 else np.vstack([a,b]))
