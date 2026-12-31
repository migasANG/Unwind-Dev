# Cuts what ink.js drew to its edges and saves it for the game; prints the boxes for src/anglers.js.   python3 tools/skins/paint/pack.py
import cv2,numpy as np,os,json
R=os.path.dirname(os.path.abspath(__file__))+'/../../../src/bg/coast-';Z=4
def go(name,out,k,oy=0):
    i=cv2.imread('/tmp/ink/%s.png'%name,-1).astype(np.float32);a=i[...,3];ys,xs=np.where(a>2);x0,x1,y0,y1=max(0,xs.min()-4)//4*4,min(i.shape[1],xs.max()+8)//4*4,max(0,ys.min()-4)//4*4,min(i.shape[0],ys.max()+8)//4*4
    c=i[y0:y1,x0:x1];p=c.copy();p[...,:3]*=c[...,3:]/255;w,h=round((x1-x0)/Z*k),round((y1-y0)/Z*k);p=cv2.resize(p,(w,h),interpolation=cv2.INTER_AREA);al=p[...,3:];p[...,:3]=np.where(al>0,p[...,:3]/np.maximum(al/255,1e-3),0);cv2.imwrite(R+out+'.webp',np.clip(p,0,255).round().astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90]);print(out,(w,h),os.path.getsize(R+out+'.webp'));return [x0/Z,y0/Z+oy,(x1-x0)/Z,(y1-y0)/Z]
F={}
for w in('char','gold'):
    for l in('tail','body','fin'): F.setdefault(l,go('fish-%s-%s'%(w,l),'fish-%s-%s'%(w,l),.5 if w=='gold' else .8))
P={l:go('peng-'+l,'peng-'+l,.8,-10) for l in('body','scarf','head','eyes','happy','shut','open','feet','bump')};P['wing']=go('peng-wing','peng-wing',.8);P['star']=go('peng-star','peng-star',.7)
f=lambda d:'{ '+', '.join('%s: %s'%(k,json.dumps([round(x,2) for x in v])) for k,v in d.items())+' }'
print('  var FISH_BOX = '+f(F)+';');print('  var PENG_BOX = '+f(P)+';')
