import sys,os,json;sys.path.insert(0,os.path.dirname(__file__));from clay import *
BODY='M90 93C126 72 172 40 236 42C294 46 330 68 341 98C346 110 343 122 334 132C312 154 278 167 232 167C172 167 126 139 90 121C86 111 86 103 90 93Z'
def rays(s,x,y,a0,a1,n,wave=1.6):
    a=np.degrees(np.arctan2(s.yy-y,s.xx-x));a=np.where(a<a0-90,a+360,a);u=(a-a0)/(a1-a0)*n;return wave*np.abs(np.sin(np.pi*u))**.7,1-ss(0,.22,np.abs(u-np.round(u)))
def scales(s,r=11.5):
    e=np.ones((s.H,s.W),np.float32)*2;dx=np.zeros_like(e);xs=np.arange(86,300,r*1.12)
    for i,x in enumerate(xs):
        for y in np.arange(30+(i%2)*r*.92,185,r*1.84):
            q=np.hypot((s.xx-x)/1.12,s.yy-y)/r;k=(q<1)&(s.xx<x+r*.95);e=np.where(k,q,e);dx=np.where(k,(s.xx-x)/r,dx)
    return e,dx
def paint(out,P,px=.6):
    s=Sheet(380,214);box={}
    # the tail, on its own so it can beat
    t=Sheet(380,214);w,l=rays(t,112,107,140,220,15);T='M112 84C76 84 44 52 20 32C10 25 3 36 7 48C17 70 29 88 29 107C29 126 17 146 7 168C3 180 11 189 21 182C46 162 76 130 112 130C116 112 116 102 112 84Z';far=ss(95,15,t.xx)
    t.part(T,P['fin'],[(P['tip'],far*.85),(P['fin2'],l*.55),('#ffffff',ss(.9,1,far)*.35)],bump=w,depth=.5,flat=.02,rim=.3,spec=.05,drop=0,out=2.6);box['tail']=t.save(out+'-tail.webp',px)
    # fins behind the body
    w,l=rays(s,214,190,-122,-52,13);D='M146 70C154 40 176 14 214 10C236 8 250 12 262 22C270 32 284 46 300 60C252 44 196 46 146 70Z';up=ss(64,14,s.yy)
    s.part(D,P['fin'],[(P['tip'],up*.8),(P['fin2'],l*.55)],bump=w,depth=.5,flat=.02,rim=.3,spec=.05,out=2.6)
    for F,o in(('M150 150C144 172 128 188 112 196C108 178 114 160 126 142Z',(136,120)),('M214 160C214 180 202 196 186 203C180 188 184 172 192 158Z',(214,130))):
        w,l=rays(s,o[0],o[1],80,130,8);s.part(F,P['fin'],[(P['tip'],ss(150,200,s.yy)*.8),(P['fin2'],l*.5)],bump=w,depth=.5,flat=.02,rim=.3,spec=.05,out=2.6)
    # the body
    e,dx=scales(s);on=ss(272,250,s.xx+.16*(s.yy-105)**2/18)*ss(.02,.12,s.mask(BODY,3));mid=106-14*np.sin((s.xx-90)/250*np.pi)
    v=(s.yy-mid);back=ss(-6,-44,v+4*s.grain*.4);belly=ss(12,44,v)
    lay=[(P['side'],np.ones_like(e)),(P['back'],back),(P['belly'],belly)]
    if P.get('spots'):
        r=np.random.default_rng(4)
        for i in range(26): lay.append((P['spots'],s.ell(112+r.random()*140,72+r.random()*52,2.2+r.random()*1.9,2+r.random()*1.5,.8)*.85*on))
    lay+=[(P['dark'],on*ss(.80,1.0,e)*(e<=1)*.42),('#ffffff',on*ss(.75,.35,np.abs(e-.55)*2)*ss(.1,-.7,dx)*(e<=1)*.20)]
    # face: gill cover, cheek, the line along the side
    g=s.line('M262 52C286 76 288 132 262 158',4.4,blur=.4);lay+=[(P['dark'],g*.75),('#ffffff',s.line('M267 56C291 80 292 130 267 154',3,blur=.8)*.35),(P['dark'],s.line('M278 84C290 98 291 118 281 132',2.4,blur=.5)*.4),('#ff8f8f',s.ell(303,122,13,9,7)*.45)]
    s.part(BODY,P['side'],lay,bump=np.where(e<=1,1.5*np.sqrt(np.clip(1-e*e,0,1)),0)*on+1.6*cv2.GaussianBlur(s.mask('M264 40C290 74 290 136 264 170L350 170L350 40Z'),(0,0),1.4*s.S),depth=.78,flat=.004,spec=.34,rim=.6,out=3)
    # mouth and eye
    s.over(OUT,s.line('M343 115C335 124 323 126 313 122',3.2));s.over(hx('#ffffff'),s.line('M338 100C334 93 328 86 321 81',3.2,blur=1.2)*.42)
    s.over(OUT,s.ell(302,91,15.5,15.5));s.over(hx(P['iris']),s.ell(302,91,12.8,12.8));s.over(hx('#fff6d0'),s.ell(299,95,9.5,8.5,3)*.55);s.over(hx('#120d22'),s.ell(303,91,8.6,9.2));s.over(np.ones(3,np.float32),s.ell(299,86.500,3.900,4.200));s.over(np.ones(3,np.float32),s.ell(307.500,96,1.700,1.800)*.85)
    s.a*=1-(1-ss(84,108,s.xx))*(np.abs(s.yy-107)<24)   # the body melts into the root of the tail
    box['body']=s.save(out+'-body.webp',px)
    f=Sheet(380,214);w,l=rays(f,262,112,118,205,9);f.part('M256 112C236 106 206 116 190 134C184 142 190 150 200 150C224 152 248 142 258 128C262 122 262 116 256 112Z',P['fin'],[(P['tip'],ss(250,196,f.xx)*.8),(P['fin2'],l*.5)],bump=w,depth=.55,flat=.02,rim=.3,spec=.06,drop=0,out=2.4);box['fin']=f.save(out+'-fin.webp',px)
    return box
CHAR=dict(back='#2d5f97',side='#8cc3dd',belly='#ffc3a0',fin='#e8643f',fin2='#a93a2c',tip='#ffb27c',dark='#1f4a7c',iris='#ffcf5a',spots=None)
GOLD=dict(back='#c9431a',side='#ff9b2c',belly='#ffeab6',fin='#f26a22',fin2='#b63a14',tip='#ffc55e',dark='#a53a10',iris='#ffe07a')
if __name__=='__main__':
    B=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../src/bg/');print(json.dumps({'char':paint(B+'coast-fish-char',CHAR,.5),'gold':paint(B+'coast-fish-gold',GOLD)}))
