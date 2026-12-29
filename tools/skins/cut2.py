# Cuts the six anglers out of the reference picture, untouched, into layers that can move: far, rod, body, near.
import cv2,numpy as np,json,os,sys,subprocess
from seg import seg,R
import re
src=open('shapes.py').read();ns={};
exec(src[src.index("T={"):src.index("UP=2.5")],ns);exec(src[src.index("rim={"):src.index("art={}")],ns)
T,rim,person,extra=ns['T'],ns['rim'],ns['person'],ns['extra']
B=cv2.imread('b.png')
hull={k:v+ns['side'].get(k,ns['hull'][k][len(v):]) for k,v in rim.items()}
hull['gent']=rim['gent']+[(795,780),(795,925),(5,925),(5,735)]
hull['fox']=rim['fox']+[(1530,785),(1530,947),(925,947),(925,797)]
hull['gon']=rim['gon']+[(900,1190),(900,1416),(0,1416),(0,1150)]
person['cap']=[(280,5),(465,5),(465,112),(448,188),(478,186),(508,200),(508,238),(494,250),(489,270),(478,288),(466,302),(470,332),(258,332),(262,300),(284,212),(300,160),(280,110)]
person['gon']=[(368,1062),(560,1062),(560,1190),(545,1215),(556,1222),(580,1220),(599,1226),(602,1250),(590,1270),(552,1285),(540,1300),(560,1315),(566,1345),(355,1345),(365,1310),(405,1212),(370,1170)]
far={k:[p for _,p in v] for k,v in extra.items()}
far['cap']+=[[(20,40),(200,40),(210,110),(210,220),(110,225),(75,240),(80,300),(10,300)],[(455,312),(575,312),(575,332),(455,332)]]
far['girl']+=[[(955,0),(1125,0),(1140,60),(1140,210),(1060,215),(1110,250),(1180,270),(1240,285),(1240,315),(955,290),(910,280),(910,185),(955,130)]]
far['gent']+=[[(85,550),(260,550),(275,640),(275,730),(165,735),(165,785),(320,815),(330,856),(100,815)]]
far['fox']=[[(925,520),(1135,520),(1135,590),(1130,740),(1030,745),(1030,760),(1135,790),(1180,812),(1180,842),(930,815),(985,760),(925,745)],[(1360,822),(1430,800),(1505,765),(1505,800),(1360,845)]]
far['tug']=[[(572,1920),(572,1880),(588,1884),(600,1880),(630,1866),(612,1830),(618,1812),(634,1806),(640,1786),(665,1774),(704,1774),(709,1792),(716,1797),(731,1812),(733,1838),(722,1846),(708,1843),(706,1862),(703,1908)]]+[[(35,1700),(150,1610),(262,1625),(262,1586),(335,1586),(332,1640),(380,1685),(380,1715),(352,1715),(352,1910),(60,1890),(60,1725),(35,1725)]]
panel={'cap':(11,8,752,330),'girl':(778,8,750,330),'gent':(11,352,752,322),'fox':(778,352,750,322),'gon':(11,688,752,328),'tug':(778,688,750,328)}
hand={'cap':(478,215),'girl':(1412,208),'gent':(500,732),'fox':(1380,733),'gon':(572,1240),'tug':(530,1850)}
tip={'cap':(633,38),'girl':(1402,39),'gent':(624,379),'fox':(1389,380),'gon':(635,747),'tug':(1407,759)}
smooth=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
meta={};prev=[]
O='/home/claude/unwind-dev/src/bg/'
for k,(px,py,pw,ph) in panel.items():
    _,cx,cy,cw,ch=R[k];ox,oy=T[k]
    pt=lambda q:(cx+(q[0]-ox)*.61-px,cy+(q[1]-oy)*.61-py)
    c=B[py:py+ph,px:px+pw].copy()
    al=np.maximum(0,np.zeros((ph,pw),np.float32));m=np.load(k+'.npy');x0,y0=cx-px,cy-py
    H,W=min(ch,ph-y0),min(cw,pw-x0);al[max(0,y0):y0+H,x0:x0+W]=m[max(0,-y0):H,:W]
    full=np.clip(seg(c),0,1);b,g,r=[c[...,i].astype(int) for i in range(3)]
    def poly(ps):
        o=np.zeros((ph*4,pw*4),np.uint8)
        for q in ps:
            t=np.zeros_like(o);cv2.fillPoly(t,[np.array([[v*4 for v in pt(z)] for z in q],np.int32)],255);o=np.maximum(o,t)
        return cv2.resize(o,(pw,ph),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    a=smooth(al,.15,.6)
    # Bright spots inside a lantern count as solid.
    n,l,st,_=cv2.connectedComponentsWithStats((a<.9).astype(np.uint8),connectivity=4)
    for i in range(1,n):
        mm=l==i
        if st[i,4]<900 and st[i,0]>0 and (r[mm].mean()>140):a[mm]=1
    # Everything warm inside a part is solid as well.
    P={'near':poly([hull[k]]),'body':poly([person[k]]),'far':poly(far[k])}
    An=a if k not in('tug','gon') else smooth(al,.06,.2)
    blue=(b>r+30)&(b>g+20)&(b>105)
    near=P['near']*An
    if k=='cap': near*=1-(blue&(poly([[(560,235),(735,222),(735,300),(560,322)]])>.5))
    if k=='gon': near*=1-((b>95)&(b>r+45))
    solid_far=a.copy()
    if k=='gon': solid_far=np.maximum(smooth(al,.45,.8),(a==1)&(al<.8)&(r>150))
    if k=='tug': solid_far=np.maximum(a,smooth(al,.12,.4)*(poly([[(255,1620),(255,1580),(335,1580),(335,1660)],[(60,1660),(350,1660),(350,1900),(60,1890)]])>.5))
    farA=P['far']*solid_far
    if k!='tug': farA*=1-(blue&(farA<1.1)&(b>r+45))
    body=P['body']*a
    if k in('gon','cap'): body*=1-((b>92)&(b>r+(45 if k=='gon' else 62))&(poly([[(552,1190),(610,1190),(610,1330),(540,1330)]] if k=='gon' else [[(478,240),(520,240),(520,330),(462,330)]])>.5))
    # The rod: a narrow strip from the upper hand to the tip.
    hx,hy=pt(hand[k]);tx,ty=tip[k][0]-px,tip[k][1]-py
    yy,xx=np.mgrid[0:ph,0:pw];dx,dy=tx-hx,ty-hy;L=np.hypot(dx,dy);u=((xx-hx)*dx+(yy-hy)*dy)/L;v=np.abs((xx-hx)*-dy+(yy-hy)*dx)/L
    ra=smooth(np.maximum(full,al),.3,.7)
    notblue=((b<r+25)|(b<72)).astype(np.float32);ra=np.maximum(ra,cv2.GaussianBlur(notblue,(0,0),.5)*(v<11.5))*(1-((b>r+35)&(b>98)))
    rod=np.where((u>-2)&(u<L+4)&(v<(6.5 if k=='tug' else 13)),ra,0)*(1-body)
    if k=='tug': rod*=1-cv2.dilate(((np.minimum(np.minimum(r,g),b)>125)&(poly([[(625,1765),(715,1765),(715,1812),(625,1812)]])>.5)).astype(np.float32),np.ones((5,5),np.uint8))*(v>1.8)
    farA*=1-(rod>.3) if k!='tug' else 1
    if k=='tug':
        farA*=1-((b>100)&(b>r+55)&(poly([[(690,1765),(745,1765),(745,1915),(698,1915),(704,1806)]])>.5))
        farA*=1-((rod>.2)&(v<4))
        sm=np.clip((r-55)/115.,0,1)*poly([[(225,1515),(350,1515),(350,1587),(225,1587)]])*np.clip(np.arange(ph)/9.,0,1)[:,None];farA=np.maximum(farA,sm*.8);c=c.copy();c[sm>.02]=(206,196,180)
    # Fill behind the person, for the moment they lean back.
    ys=np.where((body>.5).any(1))[0]
    out={}
    def save(name,A,col,grow=True):
        A=A.astype(np.float32)
        if grow: # colours right at the edge come from just inside it, so no blue sky is carried along
            B_,G_,R_=[col[...,q].astype(int) for q in range(3)]
            bl=(B_>R_+40)&(B_>95)&(B_>G_+18)&(A<.97)
            ok=((A>.8)&~bl).astype(np.uint8);d,lab=cv2.distanceTransformWithLabels(1-ok,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
            idx=np.zeros((lab.max()+1,2),int);yy2,xx2=np.where(ok>0);idx[lab[yy2,xx2]]=np.c_[yy2,xx2];q=idx[lab];new=col[q[...,0],q[...,1]]
            col=np.where((bl|(A<.05))[...,None],(new*.55).astype(np.uint8),col)  # what little sky is left at an edge becomes part of the dark outline
        S=2;C2=cv2.resize(col,(pw*S,ph*S),interpolation=cv2.INTER_LANCZOS4);A2=np.clip(cv2.resize(A,(pw*S,ph*S),interpolation=cv2.INTER_CUBIC),0,1);A2=smooth(cv2.GaussianBlur(A2,(0,0),1.1),.12,.88)
        blur=cv2.GaussianBlur(C2,(0,0),1.2);C2=cv2.addWeighted(C2,1.35,blur,-.35,0)
        ys,xs=np.where(A2>.02);X0,X1,Y0,Y1=xs.min()//2*2,xs.max()+2,ys.min()//2*2,ys.max()+2
        im=np.dstack([C2,(A2*255).astype(np.uint8)]);out[name]=(im,X0,Y0);im=im[Y0:Y1,X0:X1]
        cv2.imwrite('/tmp/v/x.png',im);f=f'{O}coast-{k}-{name}.webp';subprocess.run(['cwebp','-quiet','-q','90','-alpha_q','95','-m','6','/tmp/v/x.png','-o',f],check=True)
        meta.setdefault(k,{})[name]=[round(X0/S-hx,2),round(Y0/S-hy,2),im.shape[1]/S,im.shape[0]/S]
    near[ys.max()+30:]=near[ys.max()+30:]
    # Carry the clothes on under the rim.
    bc=c.copy();ba=body.copy();rx=[pt(z) for z in rim[k]];rxs=[z[0] for z in rx];rys=[z[1] for z in rx]
    for x in range(pw):
        if ba[:,x].max()<.5:continue
        yr=int(np.interp(x,rxs,rys));top=yr-1
        if ba[top-3:top+1,x].max()<.5:ba[top+1:,x]=0;continue
        bc[top-1:top+14,x]=c[top-3,x];ba[top-1:top+14,x]=ba[top-3,x];ba[top+14:,x]=0
    save('far',farA,c);save('rod',rod,c,False);save('body',ba,bc);save('near',near,c)
    meta[k]['tip']=[round(tx-hx,2),round(ty-hy,2)];meta[k]['foot']=[round(np.where(ba.max(0)>.5)[0].min()-hx,1),round(np.where(ba.max(0)>.5)[0].max()-hx,1)]
    # check against the original
    full_=np.full((ph*2,pw*2,3),(60,30,20),np.float32)
    for nme in('far','rod','body','near'):
        if nme=='rod':pass
        im,_,_=out[nme];A=im[...,3:].astype(np.float32)/255;full_=full_*(1-A)+im[...,:3]*A
    prev.append(np.vstack([full_.astype(np.uint8),cv2.resize(c,(pw*2,ph*2))])[:1310,:1500])
# the float, from the captain's panel
fx,fy,fw,fh=684,270,42,40;c=B[fy:fy+fh,fx:fx+fw];b,g,r=[c[...,i].astype(int) for i in range(3)];A=cv2.GaussianBlur(((r>b+10)|(r>175)).astype(np.float32),(0,0),.6);yy,xx=np.mgrid[0:fh,0:fw]
A=np.maximum(A,(np.hypot(xx-21,yy-24.5)<13.6))*((np.hypot(xx-21,yy-24.5)<14.6)|((np.abs(xx-21)<4)&(yy<14)&(yy>4)))
im=np.dstack([cv2.resize(c,None,fx=2,fy=2,interpolation=cv2.INTER_LANCZOS4),(cv2.resize(A.astype(np.float32),None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC).clip(0,1)*255).astype(np.uint8)]);cv2.imwrite('/tmp/v/x.png',im);cv2.imwrite('/tmp/v/float.png',im);subprocess.run(['cwebp','-quiet','-q','92','/tmp/v/x.png','-o',O+'coast-float.webp'],check=True)
print(json.dumps(meta));json.dump(meta,open('meta.json','w'))
for i in range(0,6,2):
    h=max(p.shape[0] for p in prev[i:i+2]);cv2.imwrite(f'p{i//2}.png',np.hstack([cv2.copyMakeBorder(p,0,h-p.shape[0],0,8,cv2.BORDER_CONSTANT) for p in prev[i:i+2]]))
