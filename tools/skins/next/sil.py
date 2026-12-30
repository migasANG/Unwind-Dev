import cv2,numpy as np
for n,d in(('pirate5',1),('wizard2',1)):
    a=cv2.imread(n+'.png',-1)[...,3].astype(np.float32)/255;H,W=a.shape
    a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((7,7)))
    M=np.float32([[1,0,-13],[0,1,13]]);s=cv2.warpAffine(a,M,(W,H));rim=np.clip(a-cv2.GaussianBlur(s,(0,0),5),0,1)*a   # light from the moon, up and ahead
    yy=np.linspace(0,1,H)[:,None];base=np.dstack([30+22*yy*np.ones((1,W)),14+10*yy*np.ones((1,W)),8+8*yy*np.ones((1,W))])
    c=base+rim[...,None]*np.array([215,190,160])*.75
    cv2.imwrite('sil-'+n+'.png',np.dstack([np.clip(c,0,255),a*255]).astype(np.uint8))
