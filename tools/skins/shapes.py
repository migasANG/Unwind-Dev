import cv2,numpy as np,vtracer,re,json
from seg import R
K=.61
T={'cap':(0,0),'girl':(910,0),'gent':(0,508),'fox':(910,508),'gon':(0,1016),'ferry':(910,1016),'tug':(0,1524)}
UP=2.5
def poly(k,pts,shape):
    ox,oy=T[k];m=np.zeros(shape,np.uint8);cv2.fillPoly(m,[np.array([[(x-ox)*K*UP,(y-oy)*K*UP] for x,y in pts],np.int32)],255,cv2.LINE_AA);return m
rim={ # top edge of the near side of the hull, left to right (display px)
'cap':[(10,274),(60,284),(120,297),(200,311),(300,323),(400,328),(500,322),(568,317),(588,287),(690,258),(728,228),(745,232)],
'girl':[(955,268),(1000,277),(1060,291),(1130,302),(1230,308),(1330,309),(1430,304),(1520,292),(1590,271),(1632,247),(1645,250)],
'gent':[(14,735),(30,732),(46,752),(80,786),(130,814),(200,834),(300,848),(400,853),(500,853),(600,844),(680,824),(730,803),(765,778),(782,780)],
'fox':[(938,797),(955,793),(1000,807),(1060,820),(1140,831),(1240,835),(1340,831),(1430,813),(1480,790),(1503,773),(1518,785)],
'gon':[(5,1150),(50,1150),(85,1158),(108,1190),(140,1230),(180,1262),(240,1294),(320,1317),(420,1329),(520,1331),(620,1320),(710,1297),(780,1262),(822,1222),(835,1186),(890,1186)],
'tug':[(12,1866),(100,1874),(240,1891),(275,1885),(305,1884),(345,1895),(375,1907),(480,1914),(600,1914),(680,1902),(750,1885),(800,1862),(825,1851),(835,1862)]}
floor={'cap':428,'girl':396,'gent':924,'fox':946,'gon':1415,'tug':2009}
hull={k:v+[(v[-1][0]+4,v[-1][1]+30),(v[-1][0]-20,floor[k]),(v[0][0]+30,floor[k]),(v[0][0]-4,v[0][1]+20)] for k,v in rim.items()}

side={'cap':[(735,270),(718,340),(690,385),(642,428),(84,428),(40,370),(6,300)],'girl':[(1640,285),(1600,360),(1566,394),(1042,394),(1000,360),(958,292)],
'gon':[(880,1230),(850,1290),(815,1350),(745,1416),(160,1416),(50,1310),(5,1200)],'tug':[(815,1915),(790,1960),(745,2011),(72,2011),(35,1940),(12,1885)]}
for k,v in side.items():hull[k]=rim[k]+v

person={
'cap':[(280,5),(465,5),(465,112),(448,188),(478,186),(508,200),(508,238),(496,252),(494,272),(482,292),(466,304),(470,332),(258,332),(262,300),(284,212),(300,160),(280,110)],
'girl':[(1205,20),(1445,20),(1445,150),(1412,178),(1438,192),(1438,226),(1422,240),(1412,256),(1398,262),(1406,286),(1415,312),(1230,312),(1240,262),(1205,250)],
'gent':[(350,520),(520,520),(520,600),(498,640),(500,682),(488,700),(505,702),(528,714),(528,750),(520,775),(505,792),(494,796),(503,856),(306,856),(312,790),(330,720),(360,690)],
'fox':[(1205,515),(1415,515),(1415,680),(1378,706),(1403,718),(1405,755),(1398,775),(1388,795),(1370,800),(1378,838),(1160,838),(1170,790),(1215,690)],
'ferry':[(1235,1040),(1440,1040),(1440,1180),(1420,1205),(1445,1207),(1460,1222),(1458,1255),(1440,1268),(1398,1268),(1404,1308),(1432,1322),(1436,1350),(1230,1350),(1240,1270),(1262,1215),(1235,1170)],
'tug':[(388,1630),(535,1630),(535,1800),(520,1822),(545,1826),(557,1840),(555,1870),(540,1888),(522,1890),(524,1920),(365,1920),(368,1870),(385,1810),(400,1790),(388,1740)]}
extra={
'cap':[('seat',[(96,272),(262,285),(275,330),(96,300)])],
'girl':[('stuff',[(1405,262),(1460,275),(1472,215),(1580,215),(1580,262),(1650,240),(1650,300),(1500,320),(1400,320)])],
'gent':[('stuff',[(490,800),(535,820),(533,762),(566,760),(566,728),(645,728),(645,758),(684,762),(680,808),(720,802),(775,768),(785,800),(600,860),(490,860)]),('back',[(145,790),(330,824),(330,856),(145,835)])],
'fox':[('lamp',[(925,520),(1135,520),(1135,590),(1130,740),(1030,745),(1030,760),(1135,790),(1170,815),(1170,840),(940,815),(990,760),(925,745)]),('back',[(1360,822),(1430,800),(1505,765),(1505,800),(1360,845)])],
'gon':[('lamp',[(70,1020),(275,1020),(300,1130),(300,1150),(270,1240),(210,1240),(180,1150),(150,1140),(118,1100),(122,1180),(150,1235),(190,1262),(180,1275),(100,1200),(70,1160)])],
'tug':[('dog',[(585,1920),(592,1885),(630,1870),(612,1830),(618,1812),(634,1806),(640,1786),(665,1774),(712,1772),(738,1800),(736,1845),(712,1850),(712,1880),(740,1885),(740,1905)])]}
art={}
LIFT={'ferryBody':1.45,'gonNear':1.35,'gonLamp':1.3}
LD={'ferryBody':4,'gonNear':7,'foxNear':8,'gentNear':8,'capNear':9,'girlNear':9,'tugNear':10,'capBody':11}
def layer(name,k,pts,kind):
    im,x,y,w,h=R[k];c=im[y:y+h,x:x+w];al=np.load(k+'.npy')
    c=cv2.resize(c,(int(w*UP),int(h*UP)),interpolation=cv2.INTER_LANCZOS4);al=cv2.resize(al.astype(np.float32),(int(w*UP),int(h*UP)),interpolation=cv2.INTER_CUBIC)
    c=cv2.medianBlur(c,5);c=cv2.bilateralFilter(c,11,30,5);c=cv2.GaussianBlur(c,(0,0),.8)
    m=poly(k,pts,al.shape)>127
    if kind=='near' and k=='cap': # the blue seen through the bow rail
        b,g,r=[c[...,i].astype(int) for i in range(3)];hole=(b>r+8);m&=~(hole&(poly(k,[(560,240),(760,225),(760,340),(560,330)],al.shape)>127))
    if kind=='near' and k=='gon':
        b,g,r=[c[...,i].astype(int) for i in range(3)];m&=~((b>92)&(b>r+45))
    if kind=='far' and k in('girl','gent','fox','cap'):
        b,g,r=[c[...,i].astype(int) for i in range(3)];m&=~((b>r+28)&(b>g+18))
    if k=='gon' and kind=='far' or k=='tug' and kind=='far':
        b,g,r=[c[...,i].astype(int) for i in range(3)];m&=~(b>98)|(r>150)
    a=((al>(.5 if kind!='near' else .35))&m).astype(np.uint8)
    if kind=='near' and k=='tug': a=m.astype(np.uint8)&(al>.12).astype(np.uint8)
    a=cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((5,5),np.uint8));a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
    n,l,st,_=cv2.connectedComponentsWithStats(a)
    for i in range(1,n):
        if st[i,4]<500:a[l==i]=0
    a=(cv2.GaussianBlur(a.astype(np.float32),(0,0),3)>.5).astype(np.uint8)*255
    if kind=='body': # stop at the rim, then carry the clothes on below it, for when they lean back
        rk='gon' if k=='ferry' else k
        if k=='ferry': r=[(1230,1312),(1300,1326),(1430,1330)]
        else: r=rim[rk]
        xs=[(x-T[k][0])*K*UP for x,y in r];ys=[(y-T[k][1])*K*UP-9 for x,y in r]
        for x in range(a.shape[1]):
            if not a[:,x].any():continue
            yy=int(np.interp(x,xs,ys));top=yy
            if not a[top-6:top+1,x].any():a[top:,x]=0;continue
            col=c[top-3,x].copy();c[top-2:top+36,x]=col;a[top-2:top+36,x]=255;a[top+36:,x]=0
        d=c.copy();d=cv2.blur(d,(9,1))
        for x in range(a.shape[1]):
            yy=int(np.interp(x,xs,ys));c[yy:yy+36,x]=d[yy:yy+36,x]
    if name in LIFT:
        g=LIFT[name];d=c.astype(np.float32);dark=(d.max(2,keepdims=True)<110);c=np.where(dark,np.clip(d*g+np.array([16,8,12]),0,255),d).astype(np.uint8)  # so it still shows on a dark sea
    cv2.imwrite(f'l_{name}.png',np.dstack([c,a]))
    vtracer.convert_file(f'l_{name}.png',f'l_{name}.svg',vtracer.Config(filter_speckle=9,color_precision=7,layer_difference=LD.get(name,12),corner_threshold=70,length_threshold=7,splice_threshold=50,simplify=.5,path_precision=0,optimize=2))
    s=open(f'l_{name}.svg').read();o=re.search(r'<svg[^>]*>(.*)</svg>',s,re.S).group(1).strip()
    art[name]=o;print(name,len(o))
for k in hull:layer(k+'Near',k,hull[k],'near')
for k in person:layer(k+'Body',k,person[k],'body')
for k,v in extra.items():
    for n,p in v:layer(k+n.capitalize(),k,p,'far')
names=['captain','raincoat','gentleman','fox','ferryman','boatman']
open('/home/claude/unwind-dev/src/anglers-art.js','w').write("  /* Traced art for the Coast skins (see tools/skins/cut.py). Each layer is drawn in the pixels of its own cut-out. */\n  var ANGLER_ART = {\n"+',\n'.join("    %s: '%s'"%(k,v.replace('\n','')) for k,v in art.items())+"\n  };\n")
print(sum(map(len,art.values())))
