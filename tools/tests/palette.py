# Colours for Colourful arrows: every one far lighter (dark scenes) or far darker (light scenes) than what is really behind the board,
# as different from each other as possible, also for red-green colour blindness, and clear of the special arrows' colours.
import numpy as np, json, random
from PIL import Image
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
unlin=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,0,None)**(1/2.4)-.055)
M1=np.array([[.4122214708,.5363325363,.0514459929],[.2119034982,.6806995451,.1073969566],[.0883024619,.2817188376,.6299787005]])
M2=np.array([[.2104542553,.793617785,-.0040720468],[1.9779984951,-2.428592205,.4505937099],[.0259040371,.7827717662,-.808675766]])
I1,I2=np.linalg.inv(M1),np.linalg.inv(M2)
hx=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)])/255.
tohex=lambda r:'#%02x%02x%02x'%tuple(int(round(x*255)) for x in np.clip(r,0,1))
lab=lambda rl:np.cbrt(rl@M1.T)@M2.T
Y=lambda rl:rl@np.array([.2126,.7152,.0722])
CVD=[np.array([[.367322,.860646,-.227968],[.280085,.672501,.047413],[-.01182,.04294,.968881]]),np.array([[.152286,1.052583,-.204868],[.114503,.786281,.099216],[-.003882,-.048116,1.051998]])]
def views(rl): return [lab(rl)]+[lab(np.clip(rl@m.T,0,None)) for m in CVD]
C={'Dawn':('#3d2f5b','#0f6a79'),'Morning':('#123f4a','#6a3fb0'),'Noon':('#10385a','#7a3aa8'),'Dusk':('#fff1e0','#94ece6'),'Night':('#e7ecff','#8ee8c6'),'Winter':('#12365a','#5a3fc0'),'Spring':('#143c24','#6a3fb0'),'Summer':('#0d3555','#5a3fc0'),'Autumn':('#311705','#2f4f8f'),'Matchday':('#0f3320','#6a3fb0'),'Fowl':('#1f3a17','#6a3fb0'),'Counter-Snipe':('#eaf3ff','#8ee8c6'),'Golden':('#fff1d9','#94ece6')}
TL=['#b3122e','#0f8a8a','#8a4b1c','#b08d00','#7a3fd0','#c85a00','#b83563'];TD=['#ff6b6b','#5fe0d0','#e0a070','#ffe14a','#d7b4ff','#ffc069','#ffa6b8']
def cands(dark):
    o=[]
    for L in (np.arange(.80,.975,.02) if dark else np.arange(.26,.50,.02)):
        for c in np.arange(.085,.33,.02):
            for h in range(0,360,8):
                a=np.radians(h);r=(I1@((I2@np.array([L,c*np.cos(a),c*np.sin(a)]))**3))
                if r.min()>-1e-4 and r.max()<1.0001:o.append(np.clip(r,0,1))
    return np.array(o)
rng=random.Random(4);out={}
for n,(ink,comp) in C.items():
    dark=n in('Dusk','Night','Counter-Snipe','Golden');px=[]
    for v in 'pd':
        a=np.asarray(Image.open(f'/tmp/v/bgs/panel-{v}-{n}.png').convert('RGB'),float)/255;H,W=a.shape[:2]
        px.append(a[int(H*.24):int(H*.64),int(W*(.1 if v=='p' else .32)):int(W*(.9 if v=='p' else .68))].reshape(-1,3)[::7])
    y=Y(lin(np.concatenate(px)));lo,mid,hi=np.percentile(y,[5,50,95]);K=cands(dark);yk=Y(K)
    ctr=(yk+.05)/(hi+.05) if dark else (lo+.05)/(yk+.05);cm=(yk+.05)/(mid+.05) if dark else (mid+.05)/(yk+.05)
    ok=ctr>=min(4.5,np.percentile(ctr,50));K=K[ok];ctr=ctr[ok];cm=cm[ok]
    V=np.stack(views(K));T=np.stack(views(lin(np.array([hx(t) for t in (TD if dark else TL)+[comp]]))));S=np.stack(views(lin(hx(ink)[None])))
    W3=np.array([1,.6,.6])
    dt=np.linalg.norm(V[0][:,None]-T[0][None],axis=2).min(1);keep=dt>.05;K,V,ctr,cm,dt=K[keep],V[:,keep],ctr[keep],cm[keep],dt[keep]
    def dist(i,J,extra):  # smallest distance over the three ways of seeing
        P=np.concatenate([V[:,J],extra],1) if len(J) else extra
        d=np.linalg.norm(V[:,:,None]-P[:,None],axis=3);return (d/W3[:,None,None]).min(0).min(1) if i is None else (np.linalg.norm(V[:,i][:,None]-P,axis=2)/W3[:,None]).min()
    best=None
    for t in range(60):
        J=[rng.randrange(len(K))]
        while len(J)<5:
            d=dist(None,J,S);J.append(int(np.argmax(d+.25*np.minimum(dt,.1)+np.random.rand(len(d))*.012)))
        for _ in range(3):
            for q in range(5):
                R=J[:q]+J[q+1:];J[q]=int(np.argmax(dist(None,R,S)+.15*np.minimum(dt,.1)))
        s=min(dist(J[q],J[:q]+J[q+1:],S) for q in range(5))
        if best is None or s>best[0]:best=(s,J)
    s,J=best;out[n]=[tohex(unlin(K[j])) for j in J];iy=Y(lin(hx(ink)));ic=(iy+.05)/(hi+.05) if dark else (lo+.05)/(iy+.05)
    print(n.ljust(14),'behind %.2f %.2f %.2f'%(lo,mid,hi),'apart %.3f'%s,'worst contrast',np.round(ctr[J],1),'typical',np.round(cm[J],1),'ink %.1f'%ic,out[n])
json.dump(out,open('/tmp/v/pal.json','w'))
