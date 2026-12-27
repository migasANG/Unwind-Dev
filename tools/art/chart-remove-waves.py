# Takes the three little waves above the serpent off the painted chart, and off the serpent piece in the atlas.
import cv2,numpy as np
from PIL import Image
B='/home/claude/unwind-dev/src/bg/'
im=cv2.cvtColor(np.array(Image.open(B+'keeper-chart-2.webp').convert('RGB')),cv2.COLOR_RGB2BGR)
x0,y0,x1,y1=280,1410,520,1540; r=im[y0:y1,x0:x1].copy(); g=cv2.cvtColor(r,cv2.COLOR_BGR2GRAY)
ink=((cv2.medianBlur(g,31).astype(int)-g)>42).astype(np.uint8)
n,l,st,_=cv2.connectedComponentsWithStats(cv2.dilate(ink,np.ones((3,9),np.uint8)))
m=np.zeros_like(ink)
for i in range(1,n):
    if st[i,2]>50 and st[i,3]<46: m[l==i]=1; print('stroke',st[i][:4])
m=cv2.dilate(m,np.ones((7,7),np.uint8)); p=cv2.inpaint(r,m,6,cv2.INPAINT_TELEA)
gr=im[1100:1100+y1-y0-0,560:560+x1-x0].astype(np.float32); gr-=cv2.GaussianBlur(gr,(0,0),6)
s=cv2.GaussianBlur(m.astype(np.float32),(0,0),2)[:,:,None]; im[y0:y1,x0:x1]=np.clip(p+gr*.7*s,0,255).astype(np.uint8)
cv2.imwrite('/tmp/v/chart.png',im); cv2.imwrite('/tmp/v/nw.png',np.hstack([r,im[y0:y1,x0:x1]]))
Image.fromarray(cv2.cvtColor(im,cv2.COLOR_BGR2RGB)).save(B+'keeper-chart-2.webp',quality=88,method=6)
a=np.array(Image.open(B+'keeper-pieces-2.webp')); q=a[1852:1852+276,392:392+520]; cv2.imwrite('/tmp/v/aw0.png',cv2.cvtColor(q,cv2.COLOR_RGBA2BGRA))
q[0:86,0:215,3]=0; Image.fromarray(a).save(B+'keeper-pieces-2.webp',quality=86,method=6); cv2.imwrite('/tmp/v/aw1.png',cv2.cvtColor(q,cv2.COLOR_RGBA2BGRA))
