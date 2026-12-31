import sys,os,json;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from clay import *
B=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../src/bg/coast-peng-')
NAVY='#33417f';DEEP='#1f2756';box={}
def down(s,k=1): # short soft feathers: noise pulled out downwards
    r=np.random.default_rng(9);n=cv2.resize(r.normal(0,1,(s.H//16+2,s.W//5+2)).astype(np.float32),(s.W,s.H),interpolation=cv2.INTER_CUBIC);return cv2.GaussianBlur(n,(0,0),.7*s.S)*.24*k
def new(): return Sheet(400,480)
# ---- body
s=new()
s.part('M262 392C296 398 322 418 330 440C304 446 270 440 250 420Z',DEEP,out=3.2,drop=0)
body='M200 138C266 138 306 196 316 268C326 350 300 424 200 432C100 424 74 350 84 268C94 196 134 138 200 138Z'
white='M190 150C250 160 284 232 282 312C280 378 244 420 190 422C136 420 100 378 98 312C96 232 130 160 190 150Z'
bl=s.mask(white,3.5)
s.part(body,NAVY,[(DEEP,ss(250,330,s.xx+.2*(s.yy-280))*.7),('#fdfaf4',bl),('#ffcf5e',bl*ss(268,196,s.yy)*.85),('#ff9d3c',bl*ss(226,186,s.yy)*.55),('#c9d6f5',bl*ss(330,430,s.yy)*.55)],bump=down(s),depth=.9,spec=.05,rim=.75,warm=.45,out=3.4)
box['body']=s.save(B+'body.webp',.62)
# ---- feet
for n,d in(('foot','M160 430C156 412 172 402 196 402C220 402 238 414 232 432C226 444 216 436 208 441C200 447 190 447 184 441C176 436 166 444 160 430Z'),):
    s=new();s.part(d,'#f58a2a',[('#ffc35c',ss(428,404,s.yy)*.7),('#b9501a',(s.line('M184 416L183 440',2.6,blur=.6)+s.line('M208 416L209 440',2.6,blur=.6))*.7)],depth=.7,spec=.2,out=3,drop=0);box[n]=s.save(B+n+'.webp',.62)
# ---- wing (the near one; the far one is the same, mirrored)
s=new();W='M196 60C170 66 134 118 122 178C116 208 128 222 146 212C178 194 214 140 222 92C224 70 212 56 196 60Z'
s.part(W,NAVY,[('#5268b4',ss(170,120,s.xx+.25*(s.yy-140))*.75),(DEEP,ss(188,224,s.xx+.1*(s.yy-140))*.6)],bump=down(s,.8),depth=.7,rim=.6,warm=.55,spec=.08,out=3.4,drop=0);box['wing']=s.save(B+'wing.webp',.62)
# ---- head, in three moods: eyes open, happy, and mouth open
def headof(mood):
    s=new()
    for d in('M206 34C200 16 188 6 176 6C182 14 186 24 188 36Z','M216 34C218 18 212 6 204 0C204 12 202 24 200 36Z'): s.part(d,NAVY,out=3,depth=.6,drop=0)
    H='M200 24C266 24 306 66 305 122C304 176 262 208 200 208C138 208 96 176 95 122C94 66 134 24 200 24Z'
    face='M178 96C168 58 116 56 106 104C98 152 126 192 178 197C240 194 280 156 266 104C252 58 194 60 178 96Z'
    f=s.mask(face,2.6)
    lay=[(DEEP,ss(250,306,s.xx)*.65),('#5268b4',s.ell(168,44,60,20,14)*.5),('#fffdf8',f),('#c9d6f5',f*ss(150,200,s.yy)*.5),('#ff8d8d',f*s.ell(122,148,17,12,9)*.75),('#ff8d8d',f*s.ell(244,146,18,12,9)*.75)]
    s.part(H,NAVY,lay,bump=down(s,.9),depth=.92,spec=.07,rim=.8,warm=.5,out=3.4,drop=0)
    open_=mood=='open'
    # beak
    if open_:
        s.part('M150 146C160 178 202 180 214 146C196 152 168 152 150 146Z','#e2701f',[('#a8421a',ss(176,150,s.yy)*.6)],depth=.5,out=3,drop=.25,spec=.1)
        s.over(hx('#7a1f2c'),s.mask('M158 148C166 170 198 171 206 148C190 153 172 153 158 148Z'));s.over(hx('#ff8f8f'),s.mask('M168 162C176 156 190 156 197 162C190 170 175 170 168 162Z',.8))
        s.part('M144 140C158 122 174 116 184 116C196 116 212 124 222 140C206 154 160 154 144 140Z','#ffa733',[('#ffd674',ss(140,118,s.yy)*.7)],depth=.8,out=3,spec=.4,drop=.2)
    else:
        s.part('M158 154C168 168 196 168 206 154C192 160 172 160 158 154Z','#e2701f',depth=.5,out=2.8,drop=.2)
        s.part('M146 140C158 124 174 118 183 118C194 118 210 125 219 140C208 154 194 162 183 163C172 162 156 154 146 140Z','#ffa733',[('#ffd674',ss(144,120,s.yy)*.75),('#e2701f',ss(150,164,s.yy)*.55)],depth=.85,out=3,spec=.42,drop=.25)
        for x in(173,192): s.over(hx('#a8421a'),s.ell(x,131,2.6,1.7,.6)*.8)
    # eyes
    for x,y,k in((139,112,1),(226,110,1.04)):
        if mood=='happy':
            s.over(hx('#1a1430'),s.line('M%f %fC%f %f %f %f %f %f'%(x-17,y+8,x-11,y-12,x+11,y-12,x+17,y+8),7,taper=(.75,.75)));continue
        s.over(hx('#8b93c9'),s.ell(x,y+1,16.5*k,19.5*k,2.5)*.45);s.over(hx('#130e22'),s.ell(x,y,14*k,17*k));s.over(hx('#4a3550'),s.ell(x+1,y+8,9.5*k,7*k,3)*.75)
        s.over(np.ones(3,np.float32),s.ell(x-4.5,y-6.5,5.2,6));s.over(np.ones(3,np.float32),s.ell(x+5,y+7,2.3,2.4)*.8)
    return s
for m in('head','happy','open'):
    s=headof(m)
    if m!='head':   # only what changes: the face
        s.a*=s.ell(181,132,72,56,6)
    box[m]=s.save(B+m+'.webp',.62)
s=new();s.part('M144 140C158 122 174 116 184 116C196 116 212 124 222 140C206 154 160 154 144 140Z','#ffa733',[('#ffd674',ss(140,118,s.yy)*.7)],depth=.8,out=3,spec=.4,drop=0);box['beak']=s.save(B+'beak.webp',.62)   # over whatever he is holding
print(json.dumps(box));json.dump(box,open('/tmp/v/peng.json','w'))
