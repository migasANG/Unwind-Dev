# The way of the duck family in the alternative Spring (WAY in src/photo-scenes.js): up the river along its near side, round the pool, and back along the far side,
# so that the ones coming never swim through the ones going. They swim at a steady pace for their size.   python3 ducks.py <folder with riv mask from river.py>
import numpy as np,cv2,sys
P=[(1840,1572),(1796,1478),(1706,1396),(1590,1334),(1470,1287),(1375,1250),(1305,1222),(1268,1196),(1290,1172),(1362,1166),(1480,1180),(1620,1204),(1760,1240),(1890,1296),(1990,1376),(2040,1470),(2066,1572)]
P=np.array(P,float);Q=[]
for i in range(len(P)-1):
    a,b,c,d=P[max(i-1,0)],P[i],P[i+1],P[min(i+2,len(P)-1)]
    for t in np.linspace(0,1,80,endpoint=False): Q.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
Q=np.array(Q+[P[-1]]);sc=lambda y:.77+(y-1248)*.00146;t=[0]
for i in range(1,len(Q)): t.append(t[-1]+np.hypot(*(Q[i]-Q[i-1]))/(31*sc((Q[i][1]+Q[i-1][1])/2)))
t=np.array(t);T=t[-1];turn=t[np.argmin(Q[:,0])];loop=T+15;print('swim',round(T,1),'turn at',round(turn,1),'loop',round(loop,1))
N=26;out=[]
for u in sorted(list(np.linspace(0,T,N))+[turn-.34,turn-.01,turn+.01,turn+.34]):
    x,y=np.interp(u,t,Q[:,0]),np.interp(u,t,Q[:,1]);s=1 if u<turn else -1;d=abs(u-turn);f=.3 if d<.1 else 1;out.append([float(round(u/loop*100,2)),round(x),round(y),s*f])
print('[',round(loop,1),', ',str(out).replace(' ',''),']',sep='')
m=cv2.imdecode(np.frombuffer(__import__('base64').b64decode(open(sys.argv[1]+'/water.txt').read()),np.uint8),1)[...,2]
for x,y in Q[::40]:
    if y<1438:
        for dx in(-48*sc(y),48*sc(y)):
            px,py=int((x+dx-1024)/2),int((y-1040)/2)
            if not(0<=px<m.shape[1]) or m[py,px]<128: print('on land',round(x),round(y),round(dx))
