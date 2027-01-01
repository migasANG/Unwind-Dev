# Sketches for the alternative Autumn: relaxed, jazzy. They are not in the game.   python3 tools/sounds/autumn_mocks.py <samples folder> <out folder> a1|a2|a3|a4
from band import *
OUT,WHICH=sys.argv[2],sys.argv[3];T={};K={}
def tr(k): return T.setdefault(k,Track(2))
def P(w,**k):
    if w not in K: K[w]=Player(w,**k)
    return K[w]
def to(x,v): e=np.sqrt(np.convolve((x**2).mean(0),np.ones(13230)/13230,'same'));on=e>e.max()*.1;return x*db(v-20*np.log10(np.sqrt((x[:,on]**2).mean())+1e-9)) if on.any() else x
SW=.5
def sw(b): # where a beat falls when it swings: the second half of every beat comes late
    w=np.floor(b);f=b-w;return w+(f*2*SW if f<=.5 else SW+(f-.5)*2*(1-SW))
def sw16(b): w=np.floor(b*2)/2;f=(b-w)*2;return w+(f*2*SW if f<=.5 else SW+(f-.5)*2*(1-SW))/2
H={}
def kit(name,b,v,pan=0.,set_='virtuosity-drums',t='drums',late=0.,cut=None,secs=None): # one stroke on a small jazz kit
    lev=2 if v>.62 else 1;fs=sorted(glob.glob(I+set_+'/%s_%d_*.wav'%(name,lev))) or sorted(glob.glob(I+set_+'/%s_*.wav'%name));x=load(fs[rr((set_,name,lev),len(fs))-1])
    if secs: x=x[:,:int(secs*SR)].copy();n=int(.08*SR);x[:,-n:]*=np.linspace(1,0,n)
    if cut: x=fx(x,LowpassFilter(cut))
    tr(t).put(x/(np.abs(x).max()+1e-9)*.5*v*rng.normal(1,.06),max(0,b*BEAT+late+rng.normal(0,.004)),1.,pan)
def line(p,t,M,b0,n,v=1.,pan=0.,up=0,swing=sw,late=0.,join=.02,**k):
    for j,bar in enumerate(M):
        for q,m,d in bar: a=swing(q);e=swing(q+d);p.play(tr(t),m+up,b0+j*n+a,e-a+join,v*(1.05 if q%1==0 else .96),pan,early=-late,loose=.007,**k)
def chordal(p,t,c,b,d,v,pan=0.,roll=.012,**k): [p.play(tr(t),m,b+i*roll/BEAT,d,v*(1. if i==len(c)-1 else .84),pan+(i-1.5)*.08,loose=.004,**k) for i,m in enumerate(c)]
def walk(R,nx,beats): # from this root to the next one, a step for every beat
    a=R;up=nx>=R
    if beats==2: return [R,nx+(1 if nx<R else -1)]
    return [R,R+(4 if 0 else 7) if up and R+7<=45 else R-5,R+(5 if up else -2)+(0 if up else 0),nx+(-1 if up else 1)]
def finish(wet,lev,name,room=1.6,target=-18,desk={}):
    mix=0
    for k,t in T.items(): x=fx(t.x,*desk[k]) if k in desk else t.x;x=to(x,lev[k]);w=wet.get(k,.12);mix=mix+x+air(x,room,.022,4600,180)*w
    x=fx(mix,HighpassFilter(34),PeakFilter(300,-1.5,.7),HighShelfFilter(7000,1.),Compressor(-18,1.5,30,250));x=even(x,target,.85,7,until=LEN-2);x=even(x,target,.45,4,until=LEN-2,half=.75);n=int(2.*SR);e=int((LEN+TAIL)*SR);x=x[:,:e];x[:,-n:]*=np.linspace(1,0,n)**1.4
    x=ceiling(x,.9);print(name,report(x));save(x,OUT+'/'+name+'.mp3')
UP=lambda:P('si:meatbass');PNO=lambda:P('si:upright-piano-kw',take=1);GR=lambda:P('gm:000');SAXP=lambda:P('si:vcsl-tenor-sax',win=(.2,1.));EP=lambda:P('gm:004');JG=lambda:P('si:fp-eguitar-jazz');NY=lambda:P('si:fp-spanish-guitar');VIB=lambda:P('gm:011');FL=lambda:P('si:vsco-flute',win=(.3,1.5));ST=lambda:P('si:shiny-guitar');STR=lambda:P('gm:048',win=(.3,1.5));TPT=lambda:P('si:vsco-trumpet',win=(.2,1.2))
if WHICH=='a1': # Amber Cafe: a swing trio in no hurry, and a tenor sax that leans back. F major.
    SW=.64;tempo(92,28*4,3.2);seed(3)
    A=[[(41,[57,60,64,67])],[(38,[54,60,63,66])],[(43,[58,62,65,69])],[(36,[52,58,62,69])],[(45,[55,60,64,67]),(38,[54,60,63,69])],[(43,[53,58,62,65]),(36,[52,58,62,64])],[(41,[55,57,60,64])],[(43,[53,58,62,65]),(36,[52,58,61,64])]]
    B=[[(46,[57,62,65,69])],[(46,[55,61,65,67])],[(45,[55,60,64,67])],[(38,[54,60,64,69])],[(43,[53,58,62,65])],[(36,[53,58,62,67])],[(45,[55,60,64,67]),(44,[56,59,62,65])],[(43,[53,58,62,65]),(36,[52,58,62,64])]]
    MA=[[(.5,60,.5),(1,65,1),(2,69,1.5),(3.5,67,.5)],[(0,66,1.5),(1.5,69,.5),(2,72,1.5),(3.5,70,.5)],[(0,70,2.5),(3,67,.5),(3.5,69,.5)],[(0,64,1),(1,67,1),(2,69,1.5),(3.5,67,.5)],[(0,67,1.5),(1.5,64,.5),(2,66,1),(3,63,1)],[(0,62,1.5),(1.5,65,.5),(2,64,1),(3,67,1)],[(0,65,3)],[]]
    MB=[[(0,69,1.5),(1.5,70,.5),(2,74,2)],[(0,73,1.5),(1.5,72,.5),(2,70,1),(3,67,1)],[(0,72,2.5),(3,67,.5),(3.5,69,.5)],[(0,66,3)],[(0,67,.5),(.5,70,.5),(1,74,1.5),(2.5,72,.5),(3,70,1)],[(0,72,1.5),(1.5,70,.5),(2,67,2)],[(0,69,1.5),(1.5,72,.5),(2,71,1),(3,68,1)],[(0,67,2),(2,64,1),(3,67,1)]]
    F=[A[6],A[7]]+A+B+A+[A[6],[(41,[55,57,60,64])]];roots=[c for bar in F for c in bar]
    for b,bar in enumerate(F):
        w=4//len(bar);end=b>=27
        for i,(r,c) in enumerate(bar):
            nx=F[b+1][0][0] if b+1<len(F) and i==len(bar)-1 else (bar[i+1][0] if i+1<len(bar) else r);at=b*4+i*w
            if end: UP().play(tr('bass'),r-12 if r>43 else r,at,5,1.1,r=.8);[GR().play(tr('piano'),m,at+.1*k,5,.8,.1,r=1.2,cut=4200) for k,m in enumerate([53]+c+[72,77])];continue
            lo=lambda m:m-12 if m>45 else m
            if 10<=b<18: [UP().play(tr('bass'),lo(m),at+q,.95,1. if q%2==0 else .9,r=.08) for q,m in enumerate(walk(lo(r),lo(nx),w))] # in the middle the bass takes a walk
            else: UP().play(tr('bass'),lo(r),at,min(w,2)*.96,1.,r=.12);w==4 and UP().play(tr('bass'),lo(r)+(7 if lo(r)+7<=45 else -5),at+2,1.5,.85,r=.1);w==4 and b%2 and UP().play(tr('bass'),lo(nx)+(1 if lo(nx)<lo(r) else -1),at+sw(3.5),.4,.7,r=.06)
            hits=((0,.4),(1.5,1.6)) if w==4 and b%2==0 else ((1,.5),(2.5,1.2)) if w==4 else ((0,1.3),) if i==0 else ((.5,1.),)
            for q,d in hits: chordal(GR(),'piano',c,at+sw(q),d,.62,.12,r=.2,cut=3600)
        if not end:
            [kit('brushStir',b*4+q,.55,-.2,'swirly-drums','brush',cut=5200) for q in(0,2)];[kit('hihatPedal',b*4+q,.4,.35) for q in(1,3)];kit('kick',b*4,.28);b>1 and [kit('ride',b*4+sw(q),v,.3,cut=6500) for q,v in((0,.3),(1,.36),(1.5,.2),(2,.3),(3,.36),(3.5,.2))];b%4==3 and [kit('snare',b*4+sw(q),v,-.1,'swirly-drums',cut=4200) for q,v in((2.5,.25),(3,.3),(3.5,.34))]
    def horn(M,b0,v=1.): line(SAXP(),'sax',M,b0*4,4,v,-.1,late=.022,held=True,a=.035,r=.12,vib=15,late_=0,scoop=35,rate=4.9,swell=.25,cut=4200) if 0 else [SAXP().play(tr('sax'),m,(b0+j)*4+sw(q),sw(q+d)-sw(q)-.03,v,-.1,loose=.008,early=-.02,held=True,a=.035,r=.12,vib=15 if d>1 else 0,scoop=38 if d>=1 else 15,rate=4.9,swell=.25,cut=4200) for j,bar in enumerate(M) for q,m,d in bar]
    horn(MA,2);horn(MB,10);horn(MA,18)
    for b0 in(9,25): [GR().play(tr('piano'),m,b0*4+sw(q),.6,.95,.15,r=.3,cut=5000) for q,m in((0,72),(.5,74),(1,77),(2,76),(2.5,74),(3,70),(3.5,67))]
    [GR().play(tr('piano'),m,sw(q),.9,.9,.15,r=.3,cut=5000) for q,m in((1,72),(2,76),(2.5,74),(3,72),(4,70),(5,69),(5.5,67),(6,65),(7,64))]
    finish(dict(sax=.3,piano=.22,bass=.06,brush=.12,drums=.14),dict(sax=-20.5,piano=-24,bass=-23,brush=-36,drums=-33),'Autumn mock 1 - Amber Cafe',desk=dict(piano=(HighpassFilter(110),PeakFilter(320,-2,.8)),bass=(HighpassFilter(38),PeakFilter(700,3,.8),LowpassFilter(2600)),sax=(HighpassFilter(120),PeakFilter(2400,-2,.8))))
if WHICH=='a2': # Russet Bossa: a nylon guitar, a vibraphone, a flute. D minor.
    tempo(122,38*4,3.2);seed(4)
    V={'Dm':(38,[53,57,60,64]),'Bø':(35,[53,57,62,65]),'E7':(40,[53,56,62,65]),'Am':(45,[55,60,64,67]),'D7':(38,[54,60,64,69]),'Gm':(43,[53,58,62,69]),'C':(36,[52,58,62,69]),'F':(41,[57,60,64,67]),'Bb':(34,[53,57,62,65]),'Eø':(40,[55,58,62,67]),'A7':(33,[55,58,61,64]),'G13':(43,[53,59,64,69]),'D6':(38,[53,57,59,64])}
    A='Dm Dm Bø E7 Am D7 Gm C F Bb Eø A7 Dm G13 Eø D6'.split();B='Gm C F Bb Eø A7 Dm A7'.split();F_=['Dm','Eø','Dm','A7']+A+B+A[8:]+['Dm','D6']
    MA=[[(.5,69,1),(1.5,72,1),(2.5,76,1.5)],[(0,74,3)],[(.5,74,1),(1.5,72,1),(2.5,69,1.5)],[(0,68,2),(2.5,71,1.5)],[(0,72,2.5),(3,71,.5),(3.5,72,.5)],[(0,69,1.5),(1.5,66,2.5)],[(.5,70,1),(1.5,74,1),(2.5,77,1.5)],[(0,76,2),(2.5,74,1.5)],[(0,72,2.5),(3,69,1)],[(0,74,2.5),(3,72,1)],[(0,70,1.5),(1.5,74,2.5)],[(0,73,2),(2.5,70,1.5)],[(0,69,2.5),(3,72,1)],[(0,71,1.5),(1.5,76,2.5)],[(0,74,1.5),(1.5,70,.5),(2,67,2)],[(0,69,3)]]
    MB=[[(0,77,1.5),(1.5,79,.5),(2,82,2)],[(0,81,1),(1,79,.5),(1.5,76,2.5)],[(0,76,1.5),(1.5,77,.5),(2,81,2)],[(0,79,1),(1,77,.5),(1.5,74,2.5)],[(0,74,1.5),(1.5,76,.5),(2,79,2)],[(0,77,1),(1,76,.5),(1.5,73,2.5)],[(0,77,3),(3,76,1)],[(0,74,2),(2,73,2)]]
    for b,n in enumerate(F_):
        r,c=V[n];end=b==37;five=r+7 if r+7<=45 else r-5
        if end: chordal(NY(),'guitar',[r]+c+[69],b*4,5,1.,0,.05,r=1.2);UP().play(tr('bass'),r,b*4,5,1.,r=.8);VIB().play(tr('vibes'),81,b*4+.6,4,.8,.2,r=1.5,cut=5000);continue
        for q,m,d in((0,r,1.4),(1.5,five,.5),(2,five,1.4),(3.5,r,.5)): UP().play(tr('bass'),m,b*4+q,d,1. if q%2==0 else .7,r=.1)
        for q,d in(((0,.4),(1,.45),(2.5,.9)) if b%2==0 else ((.5,.5),(1.5,.9),(3,.8))): chordal(NY(),'guitar',c,b*4+q,d,.8,-.25,.008,r=.1)
        NY().play(tr('guitar'),r+12,b*4,1.5,.6,-.25,r=.2);NY().play(tr('guitar'),five+12,b*4+2,1.5,.55,-.25,r=.2)
        for q in range(8): kit('hihatClosed',b*4+q*.5,.26 if q%2==0 else .18,.4,cut=7000)
        for q in((0,1.5,3) if b%2==0 else (1,2.5)): b>1 and kit('crossstick',b*4+q,.42,-.15)
        [kit('kick',b*4+q,v) for q,v in((0,.3),(1.5,.18),(2,.28),(3.5,.18))];kit('brushStir',b*4,.4,.1,'swirly-drums','brush',cut=5000)
    line(VIB(),'vibes',MA,16,4,1.,.15,swing=lambda b:b,join=.35,r=.5,cut=5200);line(VIB(),'vibes',MA[8:],28*4,4,1.,.15,swing=lambda b:b,join=.35,r=.5,cut=5200)
    line(FL(),'flute',MB,20*4,4,1.,-.1,swing=lambda b:b,join=-.04,late=.01,held=True,a=.05,r=.14,vib=10,swell=.2,cut=5200);line(FL(),'flute',[[(0,77,3)],[(0,77,3)],[(0,79,3)],[(0,76,3)],[(0,77,3)],[(0,77,1.5),(1.5,79,2.5)],[(0,77,2),(2,74,2)],[(0,74,3)]],28*4,4,.5,-.25,swing=lambda b:b,join=-.04,held=True,a=.09,r=.2,vib=9,swell=.25,cut=4200)
    for b in(20,22,24,26): [VIB().play(tr('vibes'),m,b*4+4+q,1.2,.55,.25,r=.5,cut=4800) for q,m in((2.5,V[F_[b+1]][1][2]+12),(3,V[F_[b+1]][1][3]+12))]
    finish(dict(vibes=.3,flute=.32,guitar=.14,bass=.06,drums=.12,brush=.1),dict(vibes=-21,flute=-21,guitar=-23,bass=-23,drums=-31,brush=-38),'Autumn mock 2 - Russet Bossa',desk=dict(bass=(HighpassFilter(38),PeakFilter(700,3,.8),LowpassFilter(2600)),guitar=(HighpassFilter(90),PeakFilter(260,-2,.8))))
if WHICH=='a3': # Window Seat: soft hip-hop jazz for a rainy afternoon. Electric piano, a jazz guitar, a lazy beat. A flat.
    SW=.58;tempo(76,25*4,3.5);seed(6)
    L=[[(37,[53,56,60,63],0,4)],[(36,[52,58,63,68],0,4)],[(41,[51,56,60,67],0,4)],[(39,[54,58,61,65],0,2),(44,[54,58,60,65],2,2)]];M_=[[(46,[56,61,65,72],0,4)],[(39,[55,61,65,72],0,4)],[(44,[55,60,63,70],0,4)],[(36,[52,58,64,68],0,4)]]
    F_=L+L+L+M_+L+L+[[(37,[53,56,60,63],0,4)]]
    G=[[(.5,72,.5),(1,75,.75),(1.75,72,.25),(2,68,1.5)],[(.5,70,.5),(1,68,.5),(1.5,67,1),(2.75,63,.25),(3,64,1)],[(0,68,1.5),(1.75,67,.25),(2,63,.5),(2.5,60,1.5)],[(.5,65,.5),(1,68,.5),(1.5,70,1),(2.75,68,.25),(3,65,1)],
       [(.5,72,.5),(1,75,.5),(1.5,77,1),(2.75,75,.25),(3,72,1)],[(0,70,1),(1.5,68,.5),(2,67,1),(3.25,68,.25),(3.5,70,.5)],[(0,72,1.5),(1.75,70,.25),(2,68,.5),(2.5,67,1.5)],[(.5,65,.5),(1,63,.5),(1.5,61,1),(3,60,1)]]
    GM=[[(0,73,1),(1,72,.5),(1.5,70,1.5),(3.25,68,.25),(3.5,70,.5)],[(0,72,1),(1,70,.5),(1.5,67,2)],[(0,70,1),(1,68,.5),(1.5,67,1.5),(3.25,63,.25),(3.5,67,.5)],[(0,68,1),(1,67,.5),(1.5,64,2)]]
    for b,bar in enumerate(F_):
        end=b==24
        for r,c,q,d in bar:
            lo=r if r<=43 else r-12
            if end: chordal(EP(),'keys',c+[75],b*4,5,1.,0,.05,r=1.5,cut=3600);UP().play(tr('bass'),lo,b*4,5,1.,r=1.);VIB().play(tr('vibes'),84,b*4+1,4,.7,.3,r=1.5);continue
            chordal(EP(),'keys',c,b*4+q,d*.62 if d==4 else 1.6,.95,-.05,.016,r=.35,cut=3200)
            if d==4: chordal(EP(),'keys',c[1:],b*4+q+sw16(2.75),1.1,.6,-.05,.01,r=.3,cut=2800)
            if b>=4: UP().play(tr('bass'),lo,b*4+q,1.4,1.,r=.12);d==4 and [UP().play(tr('bass'),m,b*4+q+sw16(t_),l,v,r=.08) for t_,m,l,v in((1.75,lo,.25,.6),(2.5,lo+7 if lo+7<=45 else lo-5,.9,.85),(3.5,lo+12 if lo+12<=45 else lo,.4,.65))]
        if 4<=b<24:
            [kit('kick',b*4+sw16(q),v,cut=2600) for q,v in((0,.5),(1.75,.28),(2.5,.42))];[kit('crossstick' if b<12 or 12<=b<16 else 'snare',b*4+q,.5 if b<16 else .45,-.1,late=.018,cut=4200) for q in(1,3)]
            for q in range(8): kit('hihatClosed',b*4+sw16(q*.5),.3 if q%2==0 else .2,.3,cut=6000)
            b%4==3 and kit('hihatOpen',b*4+sw16(3.5),.2,.3,cut=5000,secs=.35)
    line(JG(),'guitar',G,16,4,1.,.08,swing=sw16,late=.02,join=.08,r=.16,cut=3600);line(JG(),'guitar',GM,48,4,1.,.08,swing=sw16,late=.02,join=.08,r=.16,cut=3600);line(JG(),'guitar',G[4:]+G[:3]+[G[7]],64,4,1.,.08,swing=sw16,late=.02,join=.08,r=.16,cut=3600)
    for b in(16,18,20,22): [VIB().play(tr('vibes'),m,b*4+sw16(q),1.5,.7,-.35,r=.8,cut=4600) for q,m in((3,F_[b][0][1][2]+12),(3.5,F_[b][0][1][3]+12))]
    for b in range(12,24): [STR().play(tr('pad'),m,b*4,4,.6,p,held=True,a=.7,r=.8,cut=1700) for m,p in zip(F_[b][0][1][1:3],(-.5,.5))]
    [VIB().play(tr('vibes'),m,q,2,.7,-.35,r=.8,cut=4600) for q,m in((2,72),(3,75),(6,70),(7,68),(10,72),(11,67),(14,65),(15,70))]
    finish(dict(keys=.18,guitar=.24,bass=.05,drums=.1,vibes=.4,pad=.4),dict(keys=-22,guitar=-20.5,bass=-22.5,drums=-27,vibes=-27,pad=-33),'Autumn mock 3 - Window Seat',desk=dict(bass=(HighpassFilter(38),PeakFilter(700,3,.8),LowpassFilter(2400)),keys=(HighpassFilter(100),PeakFilter(350,-2,.8)),guitar=(HighpassFilter(120),PeakFilter(2500,-2,.8))))
if WHICH=='a4': # Long Way Home: my own way. A steel-string guitar picks its way through open chords, a flugelhorn hums over it, brushes, a warm bass. D major.
    tempo(88,27*4,3.8);seed(8)
    C_={'D':(38,[50,57,62,64,66]),'Bm':(35,[47,54,62,64,69]),'G':(43,[43,55,59,62,66]),'A':(33,[45,52,57,62,64]),'F#':(42,[54,57,62,64,69]),'Em':(40,[52,59,62,66,67]),'Asus':(33,[45,52,57,62,67]),'Gm':(43,[43,55,58,62,69])}
    F_='D Bm D Bm G A F# G Em Asus D D G F# Em A Bm G Em Asus D Bm G Gm D D D'.split()
    ME=[[(0,69,2),(2,66,1),(3,64,1)],[(0,66,1.5),(1.5,64,.5),(2,62,2)],[(0,59,1),(1,62,1),(2,66,2)],[(0,64,4)],[(0,69,1.5),(1.5,71,.5),(2,69,1),(3,66,1)],[(0,62,1),(1,64,1),(2,66,2)],[(0,67,2),(2,66,1),(3,64,1)],[(0,62,2),(2,64,2)],[(0,66,3)],[]]
    MB=[[(0,71,2),(2,69,1),(3,66,1)],[(0,69,3),(3,66,1)],[(0,67,1.5),(1.5,66,.5),(2,64,2)],[(0,64,1),(1,66,1),(2,69,2)],[(0,74,2),(2,73,1),(3,71,1)],[(0,71,1.5),(1.5,69,.5),(2,66,2)],[(0,67,1),(1,69,1),(2,71,2)],[(0,69,2),(2,67,1),(3,64,1)],[(0,66,2),(2,69,2)],[(0,66,1.5),(1.5,64,.5),(2,62,2)],[(0,59,1),(1,62,1),(2,66,2)],[(0,67,2),(2,70,2)],[(0,69,4)]]
    for b,n in enumerate(F_):
        r,c=C_[n];end=b==26
        if end: chordal(ST(),'guitar',[38]+c+[74],b*4,6,1.,0,.07,r=2.);UP().play(tr('bass'),38,b*4,5,.9,r=1.);continue
        for i,q in enumerate((0,.5,1,1.5,2,2.5,3,3.5)): m=c[(0,2,3,4,1,3,2,4)[i]];ST().play(tr('guitar'),m,b*4+q,min(3,4-q+.5),(1. if q%2==0 else .68)*(.94 if b%2 else 1),-.15+.05*(i%3),loose=.008,r=.5,cut=6500)
        if b%4==3: ST().play(tr('guitar'),c[4]+12 if c[4]+12<80 else c[4],b*4+3,1,.6,.1,r=.5)
        if b>=2: UP().play(tr('bass'),r,b*4,2.6,1.,r=.25);UP().play(tr('bass'),r+7 if r+7<=45 else r-5 if r>40 else r+12,b*4+3,.9,.7,r=.12)
        if b>=4:
            kit('brushStir',b*4,.5,-.2,'swirly-drums','brush',cut=5000);kit('brushStir',b*4+2,.5,-.2,'swirly-drums','brush',cut=5000);[kit('snare',b*4+q,.26,.05,'swirly-drums',cut=3600) for q in(1,3)];[kit('kick',b*4+q,v,cut=2400) for q,v in((0,.36),(2.5,.24))]
        if b>=12: [STR().play(tr('pad'),m,b*4,4,.6,p,held=True,a=.8,r=.9,cut=2000) for m,p in zip((c[2],c[3],c[4]),(-.5,.1,.5))]
    bl=lambda M,b0,v=1.: [TPT().play(tr('horn'),m,(b0+j)*4+q,d-.05,v,.1,loose=.008,early=.02,held=True,a=.07,r=.18,vib=9 if d>=2 else 0,scoop=16,rate=4.7,swell=.25,cut=2300) for j,bar in enumerate(M) for q,m,d in bar]
    bl(ME,2);bl(MB,12)
    for b in(11,): [ST().play(tr('guitar'),m,b*4+q,1.2,.95,.1,r=.4) for q,m in((0,74),(1,73),(1.5,69),(2,66),(3,64))]
    [VIB().play(tr('vibes'),m,b*4+q,3,.7,.35,r=1.,cut=4600) for b in(12,14,16,18,20,22,24) for q,m in((1,C_[F_[b]][1][3]+12),(2.5,C_[F_[b]][1][4]+12))]
    finish(dict(guitar=.2,horn=.34,bass=.06,drums=.12,brush=.12,pad=.4,vibes=.4),dict(guitar=-21.5,horn=-21,bass=-23.5,drums=-32,brush=-37,pad=-31,vibes=-30),'Autumn mock 4 - Long Way Home',desk=dict(bass=(HighpassFilter(38),PeakFilter(700,3,.8),LowpassFilter(2400)),guitar=(HighpassFilter(80),PeakFilter(240,-2,.8)),horn=(HighpassFilter(150),PeakFilter(1800,-2,.8),LowpassFilter(3200))))
# ---------- Amber Cafe again, four ways (v1 .. v4): the same song, other players and another hour of the evening
# and Evening Stroll (v3) again, four ways (e1 .. e4): who walks along
if WHICH[0] in 've':
    O={'v1':dict(name='Amber Cafe B - Corner Table',bpm=86,sw=.64,seed=11,comp='guitar',bass='two',drums='brush',form=['A','B','C']),
       'v2':dict(name='Amber Cafe C - Last Orders',bpm=70,sw=.62,seed=12,comp='rolled',bass='two',drums='stir',form=['A','B','C4']),
       'v3':dict(name='Amber Cafe D - Evening Stroll',bpm=116,sw=.645,seed=13,comp='piano',bass='walk',drums='ride',form=['A','S','B','C']),
       'v4':dict(name='Amber Cafe E - Two Pianos Down',bpm=98,sw=.65,seed=14,comp='freddie',bass='mix',drums='ride',form=['A','B','C']),
       'e1':dict(name='Evening Stroll B - Flute and Guitar',bpm=112,sw=.64,seed=21,comp='guitar',bass='walk',drums='brush',form=['A','S','B','C'],key=2,solo='guitar',
                 who={'A':[('flute',1.,-.12,12,0),('guitar',.6,.2,0,1)],'S':[('guitar',1.,.12,0,0)],'B':[('flute',1.,-.12,0,0)],'C':[('flute',1.,-.12,0,0),('guitar',.6,.2,0,1)]}),
       'e2':dict(name='Evening Stroll C - Street Lights',bpm=104,sw=.655,seed=22,comp='rhodes',bass='walk',drums='soft',form=['A','S','B','C'],key=-2,solo='vibes',second=1,
                 who={'A':[('sax',1.,-.15,0,0),('vibes',.5,.25,12,1)],'S':[('vibes',1.,.15,0,0)],'B':[('sax',1.,-.15,0,0)],'C':[('sax',1.,-.15,0,0),('vibes',.55,.25,12,0)]}),
       'e3':dict(name='Evening Stroll D - Old Town Band',bpm=124,sw=.66,seed=23,comp='freddie',bass='mix',drums='ride',form=['A','S','B','C'],key=0,solo='piano',
                 who={'A':[('clarinet',1.,-.15,0,0),('horn',.75,.2,0,1)],'S':[('clarinet',1.,-.1,0,0)],'B':[('horn',1.,.12,0,0),('clarinet',.45,-.2,12,1)],'C':[('clarinet',1.,-.15,12,0),('horn',.85,.2,0,0)]}),
       'e4':dict(name='Evening Stroll E - Just the Trio',bpm=110,sw=.645,seed=24,comp='piano',bass='walk',drums='brush',form=['A','S','B','C'],key=3,solo='piano',second=1,
                 who={'A':[('piano',1.,.05,12,0)],'S':[('piano',1.,.05,0,0)],'B':[('piano',1.,.05,12,0)],'C':[('piano',1.,.05,12,0)]})}[WHICH]
    if O.get('key'): # the whole band in another key
        _play=Player.play;Player.play=lambda s,T_,m,*a,**k:_play(s,T_,m+O['key'],*a,**k)
    A=[[(41,[57,60,64,67])],[(38,[54,60,63,66])],[(43,[58,62,65,69])],[(36,[52,58,62,69])],[(45,[55,60,64,67]),(38,[54,60,63,69])],[(43,[53,58,62,65]),(36,[52,58,62,64])],[(41,[55,57,60,64])],[(43,[53,58,62,65]),(36,[52,58,61,64])]]
    B=[[(46,[57,62,65,69])],[(46,[55,61,65,67])],[(45,[55,60,64,67])],[(38,[54,60,64,69])],[(43,[53,58,62,65])],[(36,[53,58,62,67])],[(45,[55,60,64,67]),(44,[56,59,62,65])],[(43,[53,58,62,65]),(36,[52,58,62,64])]]
    MA=[[(.5,60,.5),(1,65,1),(2,69,1.5),(3.5,67,.5)],[(0,66,1.5),(1.5,69,.5),(2,72,1.5),(3.5,70,.5)],[(0,70,2.5),(3,67,.5),(3.5,69,.5)],[(0,64,1),(1,67,1),(2,69,1.5),(3.5,67,.5)],[(0,67,1.5),(1.5,64,.5),(2,66,1),(3,63,1)],[(0,62,1.5),(1.5,65,.5),(2,64,1),(3,67,1)],[(0,65,3)],[]]
    MC=[[(0,72,1),(1,69,.5),(1.5,67,.5),(2,69,1.5),(3.5,65,.5)],[(0,66,1),(1,69,.5),(1.5,72,1),(2.5,75,.5),(3,74,1)],[(0,70,2),(2.5,69,.5),(3,67,.5),(3.5,65,.5)],[(0,64,.5),(.5,67,.5),(1,70,.5),(1.5,74,1.5),(3,72,1)],[(0,72,1.5),(1.5,67,.5),(2,66,.5),(2.5,69,.5),(3,72,1)],[(0,70,1.5),(1.5,67,.5),(2,64,1),(3,67,1)],[(0,65,1),(1,67,.5),(1.5,69,2)],[]]
    MB=[[(0,69,1.5),(1.5,70,.5),(2,74,2)],[(0,73,1.5),(1.5,72,.5),(2,70,1),(3,67,1)],[(0,72,2.5),(3,67,.5),(3.5,69,.5)],[(0,66,3)],[(0,67,.5),(.5,70,.5),(1,74,1.5),(2.5,72,.5),(3,70,1)],[(0,72,1.5),(1.5,70,.5),(2,67,2)],[(0,69,1.5),(1.5,72,.5),(2,71,1),(3,68,1)],[(0,67,2),(2,64,1),(3,67,1)]]
    SO=[[(.5,74,.5),(1,77,.5),(1.5,76,.5),(2,74,.5),(2.5,72,.5),(3,70,1)],[(0,67,.5),(.5,70,.5),(1,73,.5),(1.5,77,1),(3,75,.5),(3.5,73,.5)],[(0,72,1),(1.5,67,.5),(2,69,.5),(2.5,72,.5),(3,76,1)],[(0,75,.5),(.5,74,.5),(1,72,.5),(1.5,69,.5),(2,66,1.5),(3.5,69,.5)],[(0,70,1),(1,74,.5),(1.5,77,1),(2.5,76,.5),(3,74,1)],[(0,72,.5),(.5,70,.5),(1,67,1),(2.5,65,.5),(3,64,1)],[(0,67,.5),(.5,69,.5),(1,72,1),(2,71,.5),(2.5,68,.5),(3,65,1)],[(0,67,1.5),(1.5,70,.5),(2,69,.5),(2.5,67,.5),(3,64,1)]]
    S2=[[(0,77,1.5),(1.5,74,.5),(2,72,.5),(2.5,70,.5),(3,69,1)],[(.5,70,.5),(1,73,.5),(1.5,75,.5),(2,77,1.5),(3.5,75,.5)],[(0,76,1),(1,72,.5),(1.5,69,.5),(2,67,1.5),(3.5,69,.5)],[(0,66,.5),(.5,69,.5),(1,72,.5),(1.5,75,1),(2.5,74,1.5)],[(.5,70,.5),(1,74,.5),(1.5,70,.5),(2,67,.5),(2.5,70,.5),(3,74,1)],[(0,76,1.5),(1.5,74,.5),(2,72,.5),(2.5,70,.5),(3,67,1)],[(0,69,.5),(.5,72,.5),(1,76,1),(2,75,.5),(2.5,71,.5),(3,68,1)],[(0,70,1),(1,67,.5),(1.5,65,.5),(2,64,1.5),(3.5,60,.5)]]
    if O.get('second'): SO=S2
    SEC={'A':(A,MA),'B':(B,MB),'C':(A,MC),'C4':(A[4:],MC[4:]),'S':(B,SO)}
    F=[A[6],A[7]];at=[];
    for s in O['form']: at.append((s,len(F)));F=F+SEC[s][0]
    F=F+[A[6],[(41,[55,57,60,64])]];N=len(F);SW=O['sw'];tempo(O['bpm'],N*4,3.4);seed(O['seed']);lo=lambda m:m-12 if m>45 else m
    def chord_at(b,q): bar=F[b];r,c=bar[min(len(bar)-1,int(q//(4/len(bar))))];return [r%12]+[x%12 for x in c]
    def under(m,b,q): # a second voice: the next note of the chord, a third to a sixth below
        for d in range(3,10):
            if (m-d)%12 in chord_at(b,q): return m-d
        return m-12
    def sing(who,M,b0,v=1.,pan=0.,up=0,second=False):
        for j,bar in enumerate(M):
            for q,m,d in bar:
                n=under(m,b0+j,q) if second else m;x=(b0+j)*4+sw(q);l=sw(q+d)-sw(q)
                if who=='sax': SAXP().play(tr('sax'),n+up,x,l-.03,v,pan,loose=.008,early=-.02,held=True,a=.035,r=.12,vib=15 if d>1 else 0,scoop=38 if d>=1 else 15,rate=4.9,swell=.25,cut=4200)
                elif who=='horn': TPT().play(tr('horn'),n+up,x,l-.03,v,pan,loose=.008,early=-.015,held=True,a=.05,r=.15,vib=10 if d>=1.5 else 0,scoop=22 if d>=1 else 8,rate=4.8,swell=.25,cut=2200)
                elif who=='flute': FL().play(tr('flute'),n+up,x,l-.02,v,pan,loose=.007,early=-.012,held=True,a=.045,r=.13,vib=12 if d>=1 else 0,late=.2,scoop=14 if d>=1 else 5,rate=5.,swell=.2,cut=5200)
                elif who=='clarinet': P('gm:071',win=(.15,.9)).play(tr('clarinet'),n+up,x,l-.03,v,pan,loose=.007,early=-.014,held=True,a=.035,r=.1,vib=8 if d>=1.5 else 0,late=.25,scoop=26 if d>=1 else 8,rate=4.9,swell=.25,cut=3600)
                elif who=='vibes': VIB().play(tr('vibes'),n+up,x,l+.5,v,pan,loose=.006,r=.6,cut=5000)
                elif who=='guitar': JG().play(tr('lead'),n+up,x,l+.05,v,pan,loose=.008,early=-.018,r=.16,cut=3800)
                elif who=='piano':
                    GR().play(tr('solo'),n+up,x,l+.03,v,pan,loose=.006,early=-.01,r=.25,cut=5200)
                    if d>=1.5: [GR().play(tr('solo'),p_,x,l,v*.55,pan,loose=.006,r=.25,cut=3600) for p_ in (under(n,b0+j,q)+up,)]
    for b,bar in enumerate(F):
        w=4//len(bar);end=b>=N-1;walkin=O['bass']=='walk' and b>=2 or O['bass']=='mix' and any(s in('B','S') and a<=b<a+8 for s,a in at)
        for i,(r,c) in enumerate(bar):
            nx=F[b+1][0][0] if b+1<N and i==len(bar)-1 else (bar[i+1][0] if i+1<len(bar) else r);x=b*4+i*w
            if end: UP().play(tr('bass'),r-12 if r>43 else r,x,5,1.1,r=.8);[(JG() if O['comp']=='guitar' else GR()).play(tr('comp'),m,x+.11*k,5,.8,.1,r=1.2,cut=4200) for k,m in enumerate([53]+c+[72,77])];continue
            if walkin: [UP().play(tr('bass'),lo(m),x+q,.95,1. if q%2==0 else .9,r=.08) for q,m in enumerate(walk(lo(r),lo(nx),w))]
            else:
                UP().play(tr('bass'),lo(r),x,min(w,2)*.96,1.,r=.12)
                if w==4: UP().play(tr('bass'),lo(r)+(7 if lo(r)+7<=45 else -5),x+2,1.5,.85,r=.1);b%2 and O['comp']!='rolled' and UP().play(tr('bass'),lo(nx)+(1 if lo(nx)<lo(r) else -1),x+sw(3.5),.4,.7,r=.06)
            if O['comp']=='guitar':
                for q,d in (((0,1.2),(1.5,.5),(2.5,1.3)) if w==4 and b%2==0 else ((.5,.9),(2,.4),(3,.9)) if w==4 else ((0,1.1),(1.5,.4))): chordal(JG(),'comp',c,x+sw(q),d,.62,.28,.01,r=.14,cut=2900)
            elif O['comp']=='rhodes':
                for q,d in (((0,1.3),(2.5,1.2)) if w==4 and b%2==0 else ((.5,1.2),(3,.8)) if w==4 else ((0,1.4),)): chordal(EP(),'comp',c,x+sw(q),d,.62,.2,.008,r=.2,cut=3000)
            elif O['comp']=='freddie': # four to the bar, short, on a guitar; the piano keeps to the melody
                for q in range(w): chordal(JG(),'comp',c[:3],x+q,.34 if q%2 else .5,.5 if q%2 else .42,.35,.006,r=.05,cut=2600)
            elif O['comp']=='rolled':
                chordal(GR(),'comp',[lo(r)+12]+c,x,w*.95,.62,.12,.05,r=.5,cut=3400);w==4 and chordal(GR(),'comp',[m+12 for m in c[1:3]],x+sw(2.5),1.2,.4,.2,.04,r=.5,cut=3800)
            else:
                for q,d in ((((0,.4),(1.5,1.2)) if b%4!=3 else ((.5,.4),(1.5,.4),(3.5,.4))) if w==4 and b%2==0 else ((1,.5),(2.5,.9)) if w==4 else ((0,.9),) if i==0 else ((.5,.8),)): chordal(GR(),'comp',c,x+sw(q),d,.6,.14,r=.18,cut=3600)
        if end: continue
        if O['drums'] in('ride','soft'):
            b>1 and [kit('ride',b*4+sw(q),v,.3,cut=6800) for q,v in((0,.32),(1,.4),(1.5,.22),(2,.32),(3,.4),(3.5,.22))];[kit('hihatPedal',b*4+q,.45,.35) for q in(1,3)];kit('kick',b*4,.28);walkin and [kit('kick',b*4+q,.16) for q in(1,2,3)];[kit('brushStir',b*4+q,.4,-.2,'swirly-drums','brush',cut=5200) for q in(0,2)]
            b%2 and b>1 and kit('snare',b*4+sw(3.5 if b%4==1 else 1.5),.2,-.1,'swirly-drums',cut=4200)
            b%8==1 and [kit('snare',b*4+sw(q),v,-.1,'swirly-drums',cut=4200) for q,v in((2,.24),(2.5,.28),(3,.34),(3.5,.4))]
        else:
            [kit('brushStir',b*4+q,.6,-.2,'swirly-drums','brush',cut=5000) for q in(0,2)];[kit('hihatPedal',b*4+q,.34,.35) for q in(1,3)];kit('kick',b*4,.24)
            if O['drums']=='brush' and b>1: [kit('snare',b*4+sw(q),v,-.1,'swirly-drums',cut=3600) for q,v in((1,.2),(1.5,.1),(3,.22),(3.5,.12))]
        if WHICH=='v2' and b>=10: [STR().play(tr('pad'),m,b*4,4,.6,p_,held=True,a=.8,r=.9,cut=1900) for m,p_ in zip(F[b][0][1][1:4],(-.5,.1,.5))]
    for s,b0 in at:
        M=SEC[s][1]
        if WHICH=='v1': # a guitar trio; the sax and the vibraphone take turns, and end together
            if s=='A': sing('sax',M,b0,1.,-.1)
            elif s=='B': sing('vibes',M,b0,1.,.2);sing('sax',[[] if j%2==0 else [(1.5 if m_[0][0]==0 and len(m_)<2 else 2.5,under(m_[-1][1],b0+j,3),1.4)] if m_ else [] for j,m_ in enumerate(M)],b0,.55,-.2)
            else: sing('sax',M,b0,1.,-.1);sing('vibes',M,b0,.5,.25,12)
        if WHICH=='v2': # nearly closing time: a soft horn, then the sax, then both
            if s=='A': sing('horn',M,b0,1.,.1)
            elif s=='B': sing('sax',M,b0,1.,-.1)
            else: sing('sax',M,b0,1.,-.12);sing('horn',M,b0,.75,.15,0,True)
        if WHICH=='v3': # out for a walk: two horns side by side, a piano solo, and home
            if s in('A','C'): sing('sax',M,b0,1.,-.15);sing('horn',M,b0,.8,.18,0,True)
            elif s=='S': sing('piano',M,b0,1.,.1)
            else: sing('horn',M,b0,1.,.12)
        if WHICH=='v4': # the piano has the song; the sax only comes in for the middle and the end
            if s=='A': sing('piano',M,b0,1.,.05,12)
            elif s=='B': sing('sax',M,b0,1.,-.1)
            else: sing('sax',M,b0,1.,-.12);sing('piano',[bar if j%2 else [] for j,bar in enumerate(MA)],b0,.6,.15,12)
        if 'who' in O: [sing(w_,M,b0,v_,p_,u_,bool(z_)) for w_,v_,p_,u_,z_ in O['who'][s]]
    fill={'v1':('guitar',0),'v2':('piano',12),'v3':('piano',12),'v4':('piano',12)}.get(WHICH) or (O['solo'],12 if O['solo']!='guitar' else 0)
    sing(fill[0],[[(1,60,1),(2,64,.5),(2.5,62,.5),(3,60,1)],[(0,58,1),(1,57,.5),(1.5,55,.5),(2,53,1),(3,52,1)]],0,.85,.15,fill[1])
    for s,b0 in at[1:]: sing(fill[0],[[(.5,62,.5),(1,65,1),(2,64,.5),(2.5,62,.5),(3,58,.5),(3.5,55,.5)]],b0-1,.55,.2,fill[1]) if not SEC[dict((b,a) for a,b in at).get(b0-8,'A') if b0-8>=2 else 'A'][1][-1] else None
    wet={'sax':.3,'horn':.36,'vibes':.32,'lead':.24,'solo':.22,'comp':.18,'bass':.06,'brush':.12,'drums':.13,'pad':.42,'flute':.34,'clarinet':.3};lev={'sax':-20.5,'horn':-21.5,'vibes':-22,'lead':-22.5,'solo':-22,'comp':-26 if O['comp'] in('guitar','freddie') else -25,'bass':-23 if not O['bass']=='walk' else -22,'brush':-35,'drums':-32.5,'pad':-32,'flute':-21,'clarinet':-21}
    if O['comp']=='rhodes': lev['comp']=-26
    if O['drums']=='soft': lev['drums']=-35
    if WHICH=='e4': lev['solo']=-20;lev['comp']=-26.5;lev['bass']=-21.5;lev['drums']=-33
    if WHICH=='v2': lev['horn']=-21;lev['comp']=-23.5
    bodyeq=(HighpassFilter(120),PeakFilter(2400,-2,.8));finish({k:wet[k] for k in T},{k:lev[k] for k in T},O['name'],desk={k:v for k,v in dict(comp=(HighpassFilter(110),PeakFilter(320,-2,.8)),solo=(HighpassFilter(110),PeakFilter(320,-1.5,.8)),bass=(HighpassFilter(38),PeakFilter(700,3,.8),LowpassFilter(2600)),sax=bodyeq,horn=(HighpassFilter(130),PeakFilter(900,-1.5,.8))).items() if k in T})
