import numpy as np,cv2
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
hx=lambda h:lin(np.array([int(h[i:i+2],16) for i in (1,3,5)])/255.).astype(np.float32);Y=np.array([.2126,.7152,.0722])
cs=38
def kern(ang,n):
    k=np.zeros((31,31),np.float32);a=np.radians(ang);cv2.line(k,(int(15-np.cos(a)*n/2),int(15-np.sin(a)*n/2)),(int(15+np.cos(a)*n/2),int(15+np.sin(a)*n/2)),1,1,cv2.LINE_AA);return k/k.sum()
def run(bg,col,w,pad,rim,n):
    S=4;H=cs*4*S;im=np.tile(hx(bg),(H,H,1));cx=[H//2-cs*S//2,H//2+cs*S//2]
    for c in cx:
        if pad:cv2.line(im,(c,cs*S),(c,H-cs*S),[float(v) for v in hx(rim)],int(round((w+2*pad)*S)),cv2.LINE_AA)
    for c in cx:cv2.line(im,(c,cs*S),(c,H-cs*S),[float(v) for v in hx(col)],int(round(w*S)),cv2.LINE_AA)
    im=cv2.resize(im,(cs*4,cs*4),interpolation=cv2.INTER_AREA);r=[]
    for ang in (0,30,60,90,120,150):
        b=cv2.GaussianBlur(cv2.filter2D(im,-1,kern(ang,n)),(0,0),1);y=b@Y;m=cs*2;row=y[m-3:m+3].mean(0);a=row[[m-cs//2,m+cs//2]].mean();g=row[m-3:m+3].mean();hi,lo=max(a,g),min(a,g);r.append((hi+.05)/(lo+.05))
    return min(r),np.mean(r)
w=cs*.17
for name,bg,cols,rims in (('LIGHT winter panel','#a9c6ee',['#12365a','#2f0bd9','#6e3238'],('#fdfeff','#0a1020')),('LIGHT roof behind','#8a8790',['#12365a','#2f0bd9'],('#fdfeff','#0a1020')),('DARK night','#1c2650',['#e7ecff','#77ec17','#fdc39b'],('#070913','#ffffff')),('MID dusk','#905a80',['#fff1e0','#fec92f','#0bf982'],('#100e1b','#ffffff'))):
    print(name)
    for lab,ww,pad,ri in (('today: no outline',w,0,0),('outline opposite tone',w,cs*.068,0),('outline same tone',w,cs*.068,1),('thicker x1.35, no outline',w*1.35,0,0),('thicker x1.35 + thin opposite',w*1.35,cs*.035,0),('thicker x1.35 + thin same',w*1.35,cs*.035,1),('thicker x1.5 + thin opposite',w*1.5,cs*.035,0)):
        q=[run(bg,c,ww,pad,rims[ri],16) for c in cols];print('  %-32s worst %.2f  average %.2f'%(lab,min(x[0] for x in q),np.mean([x[1] for x in q])))
