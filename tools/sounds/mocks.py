# Sketches to choose from, for Counter-Snipe (s1 s2 s3) and Golden ticket (g1 g2 g3). They are not in the game.
#   python3 tools/sounds/mocks.py <samples folder> <out folder> s1
from band import *
from scipy.ndimage import gaussian_filter1d
OUT,WHICH=sys.argv[2],sys.argv[3]
T={};K={}
for m_ in(25,28) if WHICH[:2]=='s2' else(): BASS[m_]=[f for f in BASS[m_] if not f.endswith('1_2.wav')] # (these two takes slide down from too high, so they never sound quite in tune)
def tr(k): return T.setdefault(k,Track(2))
def P(w,**k):
    if w not in K: K[w]=Player(w,**k)
    return K[w]
HELD=dict(held=True,a=.12,r=.3)
def drum(D,bar,n,late=0,**p): # one bar written out: a figure for how hard, a dot for nothing
    for k,s in p.items():
        for i,c in enumerate(s.replace(' ','')):
            if c!='.': D.hit(k,bar*n+i,int(c)/9,late if k=='snare' else 0.)
def side(y,pan): return np.vstack([y*(1-pan*.6),y*(1+pan*.6)])
def active(x): e=np.sqrt(np.convolve((np.atleast_2d(x)**2).mean(0),np.ones(13230)/13230,'same'));return e>e.max()*.1
def to(x,v): on=active(x);return x*db(v-20*np.log10(np.sqrt((x[:,on]**2).mean())+1e-9)) if on.any() else x
def heavy(L,Rr,g=.11): # the wall: one player on each side, each through an amplifier of his own
    o=[]
    for x,a,k in((L,'left',g),(Rr,'right',g*1.05)): o.append(fx(amp(unit(x.x[0]),a,k),HighpassFilter(92),*WALL)[0])
    a=o[0]/(np.sqrt((o[0]**2).mean())+1e-9);b=o[1]/(np.sqrt((o[1]**2).mean())+1e-9);y=np.vstack([a+.1*b,b+.1*a])*.1;return y+air(y,.5,.01,4200)*.09
def solo(x,pan,wet=.24,dr=.05): y=side(fx(amp(unit(fx(x.x,LowpassFilter(1900),PeakFilter(480,2.5,.7))[0]),'right',dr),HighpassFilter(180),PeakFilter(700,4,.7),PeakFilter(3200,-8,.7),LowpassFilter(4600),Compressor(-20,1.8,14,180))[0],pan);return y+air(y,1.7,.045,4200,300)*wet
def neck(x,wet=.38,trem=0.): # a clean guitar, warm and far down the corridor
    y=fx(amp(unit(fx(x.x.mean(0),LowpassFilter(2200),PeakFilter(480,3,.7))[0]),'warm',.2),HighpassFilter(100),PeakFilter(800,2.5,.7),PeakFilter(3300,-4,.8),LowpassFilter(5500))[0]
    if trem: y=y*(1-trem*(.5+.5*np.sin(2*np.pi*(1/(BEAT/3))*np.arange(len(y))/SR)))
    y=np.vstack([y,y]);return y+air(y,2.1,.03,4600,220)*wet
def finger(B,grit=.95): # a bass guitar one can follow: the strings and the wood of it, not only the rumble
    x=B.x;low=fx(x,HighpassFilter(38),LowpassFilter(260),Compressor(-24,3.5,10,130))[0];mid=fx(amp(unit(x[0]),'warm',.16),HighpassFilter(190),PeakFilter(420,-2,.9),PeakFilter(850,7,.7),LowpassFilter(1500),LowpassFilter(1700),LowpassFilter(3000),Compressor(-22,2.5,6,110))[0];y=low/(np.sqrt((low**2).mean())+1e-9)+grit*mid/(np.sqrt((mid**2).mean())+1e-9);return np.vstack([y,y])*.1
def growl(B,grit=1.): # a bass that cuts through a metal band: a clean deep end, and the strings through a hot amplifier
    x=B.x;low=fx(x,HighpassFilter(40),LowpassFilter(210),Compressor(-26,4,10,120))[0];mid=fx(amp(unit(fx(x,HighpassFilter(70))[0]),'left',.06),HighpassFilter(240),PeakFilter(780,6,.8),PeakFilter(2600,-3,.8),LowpassFilter(2600),LowpassFilter(3400),Compressor(-22,3,6,100))[0]
    y=low/(np.sqrt((low**2).mean())+1e-9)+grit*mid/(np.sqrt((mid**2).mean())+1e-9);return np.vstack([y,y])*.1
def scoop(L,Rr,g=.1): # metal rhythm guitars, far left and far right, hollowed out in the middle, where the bass and the lead guitar are
    o=[fx(amp(unit(x.x[0]),a,k),HighpassFilter(125),PeakFilter(320,-3,.9),PeakFilter(850,-3.5,.7),PeakFilter(3300,-5,.9),LowpassFilter(7000))[0] for x,a,k in((L,'left',g),(Rr,'right',g*1.05))]
    a,b=[q/(np.sqrt((q**2).mean())+1e-9) for q in o];return np.vstack([a,b])*.1
def wail(T_,L_,bar0,n,v=1.,g='green',sway=1.,late=0.): # a singing metal lead: struck notes, long ones bent up into place, and a wide vibrato of the left hand
    N_=[((bar0+k)*n+q,m,d) for k,b in enumerate(L_) for q,m,d in b]
    for i,(st,m,d) in enumerate(N_):
        D_=NOTE[(g,'ord','f')];b=min(D_,key=lambda q:(abs(q-m),q));fl=D_[b][rr((g,'ord',b),len(D_[b]))-1];x=load(fl)[0];x=x[onset(x):];k=int((d*S16*(.97 if d>=4 else .93)+.05)*SR);t=np.arange(k)/SR;prev=N_[i-1][1] if i else m
        c=np.full(k,(m-b-off(fl,b))*100.);c-=(200 if 0<m-prev<=5 and d>=6 else 35 if d>=4 else 0)*np.clip(1-t/(.13 if d>=6 else .06),0,1)**1.5
        deep_=(46 if d>=6 else 34 if d>=4 else 12)*sway;e=np.clip((t-(.16 if d>=6 else .09))/.14,0,1);rate=5.7+.25*np.sin(st);c+=deep_*e*np.sin(2*np.pi*rate*(t-.09))
        y=np.interp(np.cumsum(2**(c/1200)),np.arange(len(x)),x,right=0.);f=int(.05*SR);y[-f:]*=np.linspace(1,0,f)**1.3;y[:40]*=np.linspace(0,1,40);y/=np.sqrt((y[:int(.09*SR)]**2).mean())+1e-9
        w=np.sqrt(np.maximum(np.convolve(y**2,np.ones(2205)/2205,'same'),1e-6));y*=np.maximum(w,.05)**-.5;y*=1+.1*e*np.sin(2*np.pi*rate*(t-.09)+.6);T_.put(y*.1*v*rng.normal(1,.02),max(0,st*S16+late+rng.normal(0,.002)))
def scream(x,pan=0.,dr=.05,wet=.17): # more amplifier, more sustain, and a little echo behind it
    y=fx(amp(unit(fx(x.x,LowpassFilter(3200),PeakFilter(600,2,.7))[0]),'lead',dr),HighpassFilter(150),PeakFilter(260,-2,.8),PeakFilter(1200,3.5,.7),PeakFilter(3100,-4,.8),LowpassFilter(5000),Compressor(-20,2.5,8,150))[0];n=int(3*S16*SR);e=np.r_[np.zeros(n),y[:-n]];y=side(y,pan);return y+np.vstack([e*.5,e])*.16+air(y,1.5,.03,4300,350)*wet
def tight(L,Rr,g=.045): # rhythm guitars with less dirt, and out of the way of the bass and of the tune
    o=[fx(amp(unit(x.x[0]),a,k),HighpassFilter(135),PeakFilter(260,-3,.8),PeakFilter(720,2,.7),PeakFilter(2000,-3.5,.7),PeakFilter(3600,-5,.8),LowpassFilter(6200))[0] for x,a,k in((L,'left',g),(Rr,'right',g*1.05))]
    a,b=[q/(np.sqrt((q**2).mean())+1e-9) for q in o];return np.vstack([a+.05*b,b+.05*a])*.1
def clear(x,pan=0.,dr=.022,wet=.09): # one lead guitar right in front, hardly any room around it
    y=side(fx(amp(unit(fx(x.x,LowpassFilter(2600),PeakFilter(480,1.5,.7))[0]),'right',dr),HighpassFilter(220),PeakFilter(900,3,.7),PeakFilter(2700,-6,.7),LowpassFilter(3900),Compressor(-20,2.2,8,140))[0],pan);return y+air(y,.9,.02,4600,350)*wet
def picked(T_,L_,bar0,n,v=1.,g='green'): # every note struck and stopped by itself
    for k,b in enumerate(L_):
        for q,m,d in b: pluck(T_,g,'ord',m,(bar0+k)*n+q,d*(.93 if d<4 else .97),v*(1.04 if q%4==0 else .94),'f',scoop=18 if d>=4 else 0,vib=16 if d>=6 else 0,rel=.035)
def under(m,c): # the nearest note of the chord that lies at least a third below
    q=m-3
    while q%12 not in [x%12 for x in c]: q-=1
    return q
def deep(B): x=B.x;low=fx(x,HighpassFilter(32),LowpassFilter(300),Compressor(-26,3,12,140))[0];mid=fx(amp(unit(x[0]),'warm',.3),HighpassFilter(170),LowpassFilter(2600))[0];y=low/(np.sqrt((low**2).mean())+1e-9)+.42*mid/(np.sqrt((mid**2).mean())+1e-9);return np.vstack([y,y])*.1
def third(m,scale): s=sorted(scale);p=m%12;return m-3 if p not in s else (lambda j:m-p+s[j%len(s)]+12*(j//len(s)))(s.index(p)-2)
def tune(T_,M,bar0,n,v=1.,harm=None,up=0,late=.004,g='green'): # a tune for a lead guitar, in sixteenths; harm: the scale for a second voice
    sing(T_,[(( bar0+k)*n+q,(m if harm is None else third(m,harm))+up,d) for k,b in enumerate(M) for q,m,d in b],v,late,11,g)
def line(p,t,M,beat0,n,v=1.,pan=0.,up=0,join=.08,**k): # a tune for anybody else, in beats
    for j,b in enumerate(M):
        for q,m,d in b: p.play(tr(t),m+up,beat0+j*n+q,d+join,v,pan,**k)
def finish(bus,wet,lev,name,strength=.4,target=-16.5,room=2.4,cut=0.):
    mix=0
    for k,x in bus.items():
        x=to(x,lev[k]);w=wet.get(k,0)
        if 'stems' in sys.argv: np.save(OUT+'/stem-'+WHICH+'-'+k+'.npy',x.astype('float32'))
        mix=mix+x+(air(x,room,.03 if room>1.5 else .015,4600,200)*w if w else 0)
    x=fx(mix,HighpassFilter(32),PeakFilter(320,-1.5,.7),HighShelfFilter(6500,1.5),Compressor(-15,1.5,35,220));x=even(x,target,strength,7,until=LEN-1.5)
    k=int(1.8*SR);e=int((LEN+TAIL-cut)*SR);x=x[:,:e];x[:,-k:]*=np.linspace(1,0,k)**1.5;x=ceiling(x,.9);print(name,report(x));save(x,OUT+'/'+name+'.mp3')
    if 'wav' in sys.argv: save(x,OUT+'/'+name+'.wav')
def letgo(beat,beats,*tracks): # the last chord dies away
    a=int(beat*BEAT*SR);n=int(beats*BEAT*SR)
    for t in tracks: t.x[:,a:a+n]*=np.linspace(1,0,min(n,t.x.shape[1]-a))**1.3;t.x[:,a+n:]=0
def sweep(t,beat,v=1.): # a cymbal played backwards, ending on that beat
    x=load(U+'c16/oh/rr1/cr_edge_vl4_rr1.flac')[:,:int(2.6*SR)];x=x[:,::-1]*np.linspace(0,1,x.shape[1])**2;t.put(x*v,beat*BEAT-2.6)
TREM=lambda:P('gm:044',win=(.3,1.5));CH=lambda:P('gm:052',win=(.3,1.5));OOH=lambda:P('gm:053',win=(.3,1.5));VIB=lambda:P('gm:011');BOX=lambda:P('gm:010');BELL=lambda:P('gm:014');CEL=lambda:P('gm:008');TIMP=lambda:P('gm:047');UP=lambda:P('si:meatbass');WH=lambda:P('gm:078',win=(.2,1.));TPT=lambda:P('si:vsco-trumpet',win=(.2,1.2));PNO=lambda:P('si:upright-piano-kw',take=1)
ORG=lambda:P('gm:019',win=(.3,1.5));REED=lambda:P('gm:020',win=(.2,1.2));ACC=lambda:P('gm:021',win=(.2,1.2));CLR=lambda:P('gm:071',win=(.2,1.2));PIZ=lambda:P('gm:045',win=(0,.2));TUBA=lambda:P('gm:058',win=(.1,.6));GLK=lambda:P('gm:009',win=(0,.4));HARP=lambda:P('si:vcsl-harp');STR=lambda:P('gm:048',win=(.3,1.5));HORN=lambda:P('gm:060',win=(.2,1.));FL=lambda:P('si:vsco-flute',win=(.3,1.5));CAL=lambda:P('gm:082',win=(.2,1.));VC=lambda:P('gm:042',win=(.3,1.2));STEEL=lambda:P('gm:025')
def hit(name,t,beat,v,secs=3.): x=load(I+'vcsl-orchestral-percussion/'+name+'.wav');tr(t).put(x[:,:int(secs*SR)]/(np.abs(x).max()+1e-9)*.4*v,beat*BEAT)
def rockbus(D,L,Rr,B,ld=None,l2=None,cl=None,trem=0.,g=.11):
    b=dict(drums=D.mix(),bass=deep(B),guitars=heavy(L,Rr,g))
    if ld is not None: b['lead']=solo(ld,-.4 if l2 is not None else .05)
    if l2 is not None: b['lead2']=solo(l2,.45)
    if cl is not None: b['clean']=neck(cl,trem=trem)
    return b

if WHICH=='s1': # Night Shift: D minor, 104. Somebody walks through a dark yard; then the band kicks the door in, twice.
    tempo(104,31*4,3.5);seed(5);D=Kit();L,Rr,B,ld,l2=[Track(1) for _ in range(5)];cl=Track(2)
    I1=[[50,57,62,65],[49,57,62,65],[48,57,62,65],[47,56,62,65],[46,53,58,62],[43,55,58,62],[45,52,57,62],[45,52,57,61]]
    def dark(b0,C_,mot,v=1.):
        for j,c in enumerate(C_):
            b=b0+j
            for i,q in enumerate((0,2,4,6,8,10,12,14)): m=[c[0],c[1],c[2],c[3],c[2],c[1],c[3],c[2]][i];pluck(cl,'green','ord',m,b*16+q,min(8,16-q+2),(.8 if i==0 else .55)*v,'mf',rel=.25)
            UP().play(tr('up'),c[0]-12 if c[0]>=46 else c[0],b*4,2.6,1.,r=.3);[UP().play(tr('up'),c[0]-12+u if c[0]>=46 else c[0]+u,b*4+q,.5,.6,r=.1) for q,u in((3,0),(3.5,0 if j%2 else -1))]
            TREM().play(tr('strings'),50 if j<4 else c[1],b*4,4,.6+.06*j,-.3,held=True,a=.5,r=.6,cut=1900);TREM().play(tr('strings'),57 if j<4 else c[2],b*4,4,.5+.06*j,.3,held=True,a=.5,r=.6,cut=1900)
            for q,g in((0,.9),(.42,.55)): TIMP().play(tr('timp'),38,b*4+q,1.2,g,cut=420)
            for q,m in mot[j]: VIB().play(tr('vibes'),m,b*4+q,3,.9,.25,r=.8,cut=5200)
            drum(D,b,16,rim='....2.......2...',closed='..1...1...1...1.' if j>1 else '................')
    dark(0,I1,[[(1,81),(2.5,77)],[(1,77),(2.5,76)],[(1,77),(2.5,74)],[(1,77),(2.5,80)],[(1,77),(2,74),(3,70)],[(1,74),(2.5,79)],[(1,76),(2.5,74)],[(1,73),(2,76),(3,79)]])
    drum(D,7,16,snare='........23344567',t2='......4...4.5...');sweep(tr('sweep'),32,1.)
    PROG=[38,38,43,38,(46,48),38,43,45]
    def verse(b0,full):
        for j,R in enumerate(PROG):
            s=(b0+j)*16;last_=j==7
            if isinstance(R,tuple):
                for h,r in enumerate(R): chord5(L,Rr,r,s+h*8,3.6,1.);bass(B,r-12,s+h*8,3.6,1.);chug(L,Rr,r,s+h*8+4,.8);chug(L,Rr,r,s+h*8+5,.7);chord5(L,Rr,r,s+h*8+6,1.7,.95);[bass(B,r-12,s+h*8+q,.9,.8) for q in(4,5)];bass(B,r-12,s+h*8+6,1.7,.9)
                drum(D,b0+j,16,kick='9...77..9...77..',snare='....9.......9...',half='7...7...7...7...',late=.006)
            elif last_: # climbing out of it
                for i,(q,m,d) in enumerate(((0,45,2.6),(3,45,.9),(4,46,2.6),(7,45,.9),(8,48,2.6),(11,45,.9),(12,49,1.8),(14,49,1.8))): (chord5(L,Rr,m,s+q,d,1.) if d>1 else chug(L,Rr,m,s+q,.8));bass(B,m-12,s+q,d,.95)
                drum(D,b0+j,16,kick='9..79..79..79.9.',snare='....8.......8.88',half='7...7...7.......',t1='..........6.....',t2='.............77.',late=.005)
            else:
                ev=[(0,0,2.4),(6,3,1.8),(10,5,1.7),(12,6,1.6),(14,5,1.6)] if j%2==0 else [(0,0,2.4),(6,3,1.8),(8,0,3.2),(12,-2,1.8),(14,-1,1.8)]
                for q,u,d in ev: chord5(L,Rr,R+u,s+q,d,1.);bass(B,R-12+u,s+q,d,1.)
                for q in((3,4,8,9) if j%2==0 else (3,4)): chug(L,Rr,R,s+q,.85);bass(B,R-12,s+q,.9,.75)
                drum(D,b0+j,16,kick='9..77...9.7.....' if j%2==0 else '9..7....9.7...7.',snare='....9..1....9..2' if full else '....9.......9..1',late=.006,**({'loose' if j%4 else 'crash':'7...............','half':'....7...7...7...'} if not full else {'half':'7.7.7.7.7.7.7.7.'}))
                if j==0: D.hit('crash',s,.95);D.hit('crash2',s,.7)
    verse(8,False)
    tune(ld,[[(8,74,2),(10,77,2),(12,76,2),(14,72,2)],[(0,74,8)]],11,16,.9);tune(ld,[[(0,69,2),(2,70,2),(4,73,2),(6,76,2),(8,79,2),(10,76,2),(12,73,4)]],15,16,.9)
    dark(16,[I1[0],I1[1],I1[4],I1[7]],[[(0,86),(1.5,81),(2.5,77)],[(1,80),(2.5,77)],[(.5,82),(2,77),(3,74)],[(1,73),(2,76),(3,81)]],1.05);drum(D,19,16,snare='........34455678');sweep(tr('sweep'),80,1.)
    M=[[(0,69,6),(6,72,2),(8,74,6),(14,72,2)],[(0,69,4),(4,67,2),(6,65,6),(12,64,2),(14,65,2)],[(0,67,6),(6,69,2),(8,70,4),(12,69,2),(14,67,2)],[(0,69,12),(12,72,2),(14,74,2)],[(0,77,6),(6,74,2),(8,76,6),(14,72,2)],[(0,74,4),(4,77,2),(6,81,8),(14,79,2)],[(0,77,2),(2,74,2),(4,70,4),(8,74,2),(10,77,2),(12,79,4)],[(0,76,4),(4,73,4),(8,76,2),(10,79,2),(12,81,4)]]
    verse(20,True);tune(ld,M,20,16);tune(l2,M,20,16,.9,harm={2,4,5,7,9,10,0},late=.009,g='black')
    s=28*16;chord5(L,Rr,38,s,30,1.);bass(B,26,s,30,1.);D.hit('kick',s,1.);D.hit('crash',s,1.);D.hit('crash2',s,.9);D.hit('snare',s,.8);tune(ld,[[(0,86,24)]],28,16)
    for j,(q,m) in enumerate(((1,81),(2.5,77),(5,80),(6.5,77),(9,74))): VIB().play(tr('vibes'),m,112+q,4,.85,.25,r=1.,cut=5200)
    UP().play(tr('up'),38,120,4,1.,r=1.);TREM().play(tr('strings'),50,114,9,.6,held=True,a=2.,r=2.,cut=1700)
    letgo(113,7,B,L,Rr);bus=rockbus(D,L,Rr,B,ld,l2,cl);bus.update({k:t.x for k,t in T.items()})
    finish(bus,dict(vibes=.5,strings=.4,timp=.4,up=.1,sweep=.3),dict(drums=-19,bass=-22,guitars=-22.5,lead=-20.5,lead2=-22.5,clean=-24,up=-26.5,strings=-32.5,timp=-29,vibes=-26.5,sweep=-30),'Counter-Snipe mock 1 - Night Shift')
if WHICH=='s2': # Crosshairs: E minor, 140. A clock, a music box, a choir; then a gallop with two lead guitars.
    tempo(140,43*4,3.5);seed(8);D=Kit();L,Rr,B,ld,l2=[Track(1) for _ in range(5)];cl=Track(2);tick=P('gm:115',win=(0,.08))
    def clock(b,v=1.): [tick.play(tr('tick'),76 if q%2==0 else 69,b*4+q,.3,(.9 if q%2==0 else .6)*v,.5 if q%2 else -.5,r=.05,loose=.001) for q in range(4)]
    box=[[76,83,84,83,79,83,78,83],[76,83,84,83,79,83,78,75],[76,84,79,84,76,84,79,72],[75,83,78,83,75,83,81,78]]
    PAD=[(40,[52,59,64]),(40,[52,59,64]),(36,[52,55,60]),(35,[51,54,59])]
    for b in range(8):
        clock(b,.8+.03*b);r,c=PAD[(b//2)%4] if b<8 else PAD[0];c_=box[(b//2)%4 if b//2<4 else 0]
        for i,m in enumerate(c_): BOX().play(tr('box'),m,b*4+i*.5,1.5,.9 if i%4==0 else .65,-.2+.05*i,r=.5,cut=6500)
        TREM().play(tr('strings'),r if r>=40 else r+12,b*4,4,.55+.05*b,-.3,held=True,a=.4,r=.4,cut=1700);TREM().play(tr('strings'),c[1],b*4,4,.45+.05*b,.3,held=True,a=.4,r=.4,cut=1900)
        UP().play(tr('up'),r if r<40 else r-12,b*4,3,1.,r=.3)
        if b%2==0: UP().play(tr('up'),(r if r<40 else r-12)+7,b*4+3,.8,.7,r=.1)
        if b>=4: [CH().play(tr('choir'),m,b*4,4,.5+.08*(b-4),p,held=True,a=.35,r=.5) for m,p in zip([x+12 for x in c],(-.4,0,.4))]
        if b>=4: [TIMP().play(tr('timp'),40 if b<6 else 47,b*4+q,1,.5+.08*(b-4),cut=700) for q in((0,2.5) if b<7 else (0,1,2,2.5,3,3.25,3.5,3.75))]
    drum(D,7,16,snare='....2.3.4.5.6789',t1='........5.5.....');sweep(tr('sweep'),32,1.1)
    def gallop(b,R,end,kind):
        s=b*16
        for q in(0,2,3,4,6,7,8,10,11): chug(L,Rr,R,s+q,1. if q%4==0 else .82);bass(B,R-12 if R>=40 else R,s+q,1.7 if q%4==0 else .9,1. if q%4==0 else .75)
        for q,u in zip((12,14),end): chord5(L,Rr,R+u,s+q,1.7,1.);bass(B,(R-12 if R>=40 else R)+u,s+q,1.7,1.)
        drum(D,b,16,kick='9.779.779.779.9.' if kind else '9.7.9.7.9.7.9.9.',snare='....9.......9...',half='7...7...7...7...',late=.004)
    V=[(40,(3,2)),(40,(5,6)),(40,(3,2)),(40,(-2,-1)),(43,(0,-1)),(38,(0,2)),(36,(0,2)),(35,(0,4))]
    for j,(R,e) in enumerate(V): gallop(8+j,R,e,1);(j in(0,4)) and D.hit('crash',(8+j)*16,.95)
    drum(D,15,16,t1='............77..',t2='..............89')
    B4=Track(1)
    for j,(r,c) in enumerate([(36,[55,60,64]),(38,[54,57,62]),(40,[55,59,64]),(35,[54,59,63])]): # a breath, with the sight steady on the target
        b=16+j;clock(b,1.);chord5(L,Rr,r if r>=38 else r,b*16,14,.8);[bass(B4,(r if r<40 else r-12)+u,b*16+q,1.8 if q%4==0 else .9,1. if q%4==0 else .82) for q,u in zip((0,2,3,4,6,7,8,10,11,12,14,15),((0,0,0,12,0,0,7,7,7,12,10 if j!=1 else 9,7) if (r if r<40 else r-12)<34 else (0,0,0,7,0,0,0,0,0,4 if j!=3 else 4,7,9 if j!=3 else 6)))];D.hit('kick',b*16,.9);D.hit('crash' if j==0 else 'ride',b*16,.8);D.hit('rim',b*16+8,.8)
        [CH().play(tr('choir'),m,b*4,4,.9,p,held=True,a=.2,r=.5) for m,p in zip([x+12 for x in c],(-.4,0,.4))]
        for i,q in enumerate((0,3,6,8,11,14)): pluck(cl,'green','ord',(c+[c[0]+12])[(0,1,2,3,2,1)[i]],b*16+q,6,.7,'mf',rel=.2)
    drum(D,19,16,snare='........45566789',kick='........7.7.7.7.')
    # One lead guitar with the tune; the bass has taken the place of the second one and answers it. The other guitars only hold the chords.
    L3,R3,B3=Track(1),Track(1),Track(1);W=[40,40,36,38,40,40,45,47]+[40,47,36,38,40,38,45,47]
    WALK={40:[28,28,40,28,35,28,38,35],36:[36,36,43,36,40,36,43,40],38:[38,38,45,38,42,38,45,42],45:[33,33,45,33,40,33,36,40],47:[35,35,47,35,42,35,39,42]}
    FILL={3:[38,38,42,45,42,40,38,35],7:[35,35,42,35,39,42,45,47],11:[38,38,45,42,38,40,42,38],13:[38,38,42,38,45,43,42,38],15:[35,39,42,47,42,39,35,35]}
    for j,R in enumerate(W): # the guitars gallop, far out on both sides; the bass runs its own line in the middle; two feet on the kick drum from the second half on
        b=20+j;s=b*16;late_=j>=8;lo=WALK[R][0];turn_=j%4==3
        chord5(L3,R3,R,s,3.3,1.,top8=False)
        for q in((4,6,7,8,10,11) if not turn_ else (4,6,7)): chug(L3,R3,R,s+q,1. if q%4==0 else .85)
        for q,u,d in(((12,0,1.7),(14,0,1.7)) if not turn_ else ((8,0,3.3),(12,0,3.3))): chord5(L3,R3,R+u,s+q,d,.95,top8=False)
        line_=FILL.get(j,WALK[R])
        for i,m in enumerate(line_):
            if late_ and j not in FILL and i%2: bass(B3,m,s+i*2,.9,.92);bass(B3,m,s+i*2+1,.9,.85)
            else: bass(B3,m,s+i*2,1.85,1.08 if i%4==0 else .95)
        drum(D,b,16,kick='9..77..79..77..7' if not late_ else '9666766697667666',snare='....9.......9...',half='6...6...6...6...' if not late_ else '................',bell='................' if not late_ else '5...5...5...5...',late=.003)
        if j%4==0: D.hit('crash' if j%8==0 else 'crash2',s,.9)
        if j==7: drum(D,b,16,snare='..........6.6.78',t1='........7.......')
        if j==15: drum(D,b,16,t1='........7.77....',t2='............8888')
    # Three riffs for the two lead guitars, all an octave lower than the first one, and every held note belongs to its chord.
    TRI={40:[4,7,11],36:[0,4,7],38:[2,6,9],45:[9,0,4],47:[11,3,6]}
    def over(m,R): # the second guitar: the next note of the chord above, or a third up the scale for the notes in passing
        if m%12 in TRI[R]: q=m+3;k=TRI[R]
        else: q=m+3;k=[4,6,7,9,11,0,3 if R==47 else 2]
        while q%12 not in k: q+=1
        return q
    run=lambda a:[(i*2,m,2) for i,m in enumerate(a)]
    RIFF_={'':[[(0,64,8),(8,67,4),(12,66,4)],[(0,64,4),(4,62,4),(8,64,4),(12,59,4)],[(0,60,8),(8,64,4),(12,67,4)],[(0,66,8),(8,62,8)],[(0,64,2),(2,66,2),(4,67,4),(8,71,8)],[(0,67,4),(4,66,2),(6,64,2),(8,67,4),(12,64,4)],[(0,69,8),(8,72,4),(12,69,4)],[(0,71,8),(8,66,4),(12,63,4)],
            run([64,67,71,67,64,59,64,67]),run([63,66,71,66,63,59,63,66]),run([64,67,72,67,64,60,64,67]),run([62,66,69,66,62,57,62,66]),[(0,67,4),(4,71,4),(8,76,8)],[(0,74,4),(4,72,2),(6,71,2),(8,69,4),(12,66,4)],[(0,69,4),(4,72,4),(8,76,8)],[(0,75,8),(8,71,8)]],
        'riff B':[[(0,64,2),(2,64,1),(3,67,1),(4,64,2),(6,69,2),(8,70,2),(10,69,2),(12,67,2),(14,64,2)],[(0,64,2),(2,64,1),(3,67,1),(4,64,2),(6,71,2),(8,74,4),(12,71,2),(14,69,2)],[(0,67,2),(2,67,1),(3,72,1),(4,67,2),(6,76,2),(8,74,2),(10,72,2),(12,71,2),(14,67,2)],[(0,69,4),(4,66,2),(6,69,2),(8,74,6),(14,71,2)],[(0,64,2),(2,64,1),(3,67,1),(4,64,2),(6,69,2),(8,70,2),(10,69,2),(12,67,2),(14,64,2)],[(0,64,2),(2,67,2),(4,71,2),(6,74,2),(8,76,6),(14,74,2)],[(0,72,4),(4,69,2),(6,72,2),(8,76,4),(12,72,2),(14,69,2)],[(0,71,4),(4,66,2),(6,71,2),(8,75,4),(12,71,4)],
            [(0,64,2),(2,64,1),(3,67,1),(4,64,2),(6,69,2),(8,70,2),(10,69,2),(12,67,2),(14,64,2)],[(0,63,2),(2,63,1),(3,66,1),(4,63,2),(6,71,2),(8,75,4),(12,71,2),(14,66,2)],[(0,67,2),(2,67,1),(3,72,1),(4,67,2),(6,76,2),(8,74,2),(10,72,2),(12,71,2),(14,67,2)],[(0,69,4),(4,66,2),(6,69,2),(8,74,6),(14,71,2)],[(0,64,2),(2,67,2),(4,71,2),(6,74,2),(8,76,6),(14,74,2)],[(0,74,4),(4,69,2),(6,74,2),(8,78,4),(12,74,2),(14,69,2)],[(0,72,2),(2,76,2),(4,72,2),(6,69,2),(8,72,4),(12,76,4)],[(0,75,8),(8,71,8)]],
        'riff C':[[(0,64,12),(12,66,4)],[(0,67,8),(8,66,4),(12,64,4)],[(0,67,12),(12,69,4)],[(0,69,8),(8,66,8)],[(0,71,12),(12,69,4)],[(0,67,8),(8,66,4),(12,67,4)],[(0,69,8),(8,72,8)],[(0,71,8),(8,66,8)],
            [(0,71,6),(6,69,2),(8,67,6),(14,66,2)],[(0,66,8),(8,63,8)],[(0,67,6),(6,69,2),(8,72,8)],[(0,74,8),(8,69,8)],[(0,71,12),(12,76,4)],[(0,74,8),(8,69,4),(12,66,4)],[(0,69,4),(4,72,4),(8,76,8)],[(0,75,8),(8,71,8)]]}
    s=36*16
    for q,m,d in((0,40,1.8),(2,43,1.8),(4,45,1.8),(6,46,1.8),(8,45,3.4),(12,43,1.7),(14,42,1.7),(16,40,30)): chord5(L,Rr,m,s+q,d,1.);bass(B,m-12,s+q,d,1.);D.hit('kick',s+q,.95);D.hit('snare' if q%4 else 'crash',s+q,.85)
    D.hit('crash',s+16,1.);D.hit('crash2',s+16,1.);pass
    for b in range(37,42): clock(b,1.1-.12*(b-37)+.1);[BOX().play(tr('box'),m,b*4+i*.5,1.5,.9,-.2+.05*i,r=.5,cut=6500) for i,m in enumerate(box[0]) if b>=38 and(b<41 or i==0)]
    BOX().play(tr('box'),76,168,4,1.,r=1.5,cut=6500)
    letgo(149,7,B,L,Rr);bus=rockbus(D,L,Rr,B,None,None,cl);bus['drums']=fx(bus['drums'],PeakFilter(3800,2.5,.7));bus.update(bass=growl(B,.68),bass2=growl(B3,.95),bass3=growl(B4,1.),guitars2=scoop(L3,R3));bus.update({k:t.x for k,t in T.items()})
    bus['clean']=fx(bus['clean'],HighpassFilter(200),PeakFilter(1500,5,.7),PeakFilter(3000,3,.8))
    for name,A_ in RIFF_.items():
        a,b=Track(1),Track(1);wail(a,A_,20,16);wail(a,[[(0,76,22)]],37,16)
        wail(b,[[(q,over(m,W[j]) if name!='riff B' else m-12,d) for q,m,d in bar] for j,bar in enumerate(A_)],20,16,.95,g='black',sway=.6,late=.006);wail(b,[[(0,71,22)]],37,16,.9,g='black',sway=.6)
        bus.update(lead=scream(a,-.3),lead2=scream(b,.38,.045))
        finish(bus,dict(box=.45,strings=.4,choir=.5,timp=.4,tick=.25,up=.1,sweep=.3),dict(drums=-18,bass=-19.8,bass2=-17.6,bass3=-17.5,guitars=-20.2,guitars2=-19,lead=-19.8,lead2=-21.3,clean=-16.8,box=-25.5,strings=-31.5,choir=-28.5,timp=-27.5,tick=-30,up=-25,sweep=-30),'Counter-Snipe mock 2 - Crosshairs'+(' '+name if name else ''),cut=3.)
if WHICH=='s2v': # Crosshairs again, with variants of riff B; everybody else as they were played last time (the stems of s2, in the out folder)
    tempo(140,43*4,3.5);seed(9);W=[40,40,36,38,40,40,45,47]+[40,47,36,38,40,38,45,47];TRI={40:[4,7,11],36:[0,4,7],38:[2,6,9],45:[9,0,4],47:[11,3,6]}
    def over(m,R):
        q=m+3;k=TRI[R] if m%12 in TRI[R] else [4,6,7,9,11,0,3 if R==47 else 2]
        while q%12 not in k: q+=1
        return q
    mot=lambda a,b,c,d: [(0,a,2),(2,a,1),(3,b,1),(4,a,2),(6,c,2),(8,d,2),(10,c,2),(12,b,2),(14,a,2)] # the figure it starts with
    gal=lambda a,b,c,d: [(0,a,2),(2,a,1),(3,a,1),(4,b,2),(6,a,1),(7,a,1),(8,c,2),(10,a,1),(11,a,1),(12,d,2),(14,b,2)]
    O1=mot(64,67,69,70);O2=[(0,64,2),(2,64,1),(3,67,1),(4,64,2),(6,71,2),(8,74,4),(12,71,2),(14,69,2)];C3=mot(67,72,76,74)[:5]+[(8,74,2),(10,72,2),(12,71,2),(14,67,2)];go=lambda a,b,c,d=12: [(0,a,2),(2,a,1),(3,b,1),(4,c,d)]
    V={'B1':('o'*16,[O1,O2,mot(60,64,67,69),[(0,62,2),(2,62,1),(3,66,1),(4,62,2),(6,69,2),(8,74,4),(12,69,2),(14,66,2)],O1,[(0,64,2),(2,64,1),(3,67,1),(4,64,2),(6,71,2),(8,76,6),(14,74,2)],mot(69,72,74,75),[(0,71,2),(2,71,1),(3,75,1),(4,71,2),(6,78,2),(8,75,4),(12,71,4)],
                O1,[(0,63,2),(2,63,1),(3,66,1),(4,63,2),(6,71,2),(8,75,4),(12,71,2),(14,66,2)],C3,[(0,62,2),(2,62,1),(3,66,1),(4,62,2),(6,69,2),(8,74,4),(12,69,2),(14,66,2)],O1,[(0,62,2),(2,62,1),(3,66,1),(4,62,2),(6,69,2),(8,74,4),(12,78,4)],mot(69,72,74,75),[(0,71,2),(2,71,1),(3,75,1),(4,71,2),(6,78,2),(8,75,8)]]),
       'B2':('ohohohohohohohoh'.replace('h','t'),[O1,go(64,67,71),C3,go(69,74,74),O1,go(64,67,76),[(0,72,2),(2,72,1),(3,76,1),(4,72,2),(6,69,2),(8,72,2),(10,74,2),(12,76,4)],[(0,75,12),(12,71,4)],O1,go(63,66,71),[(0,67,2),(2,67,1),(3,72,1),(4,67,2),(6,72,2),(8,76,8)],[(0,74,12),(12,69,4)],O1,[(0,62,2),(2,62,1),(3,66,1),(4,69,2),(6,74,2),(8,78,8)],[(0,76,4),(4,72,4),(8,69,2),(10,72,2),(12,76,4)],[(0,75,16)]]),
       'B3':('o'*16,[O1,O2,gal(60,64,67,69),gal(62,66,69,74),O1,gal(64,67,71,74),gal(69,72,76,74),gal(71,75,78,75),O1,gal(63,66,71,75),gal(64,67,72,76),gal(66,69,74,78),O1,gal(62,66,69,74),gal(69,72,76,72),[(0,71,2),(2,71,1),(3,71,1),(4,75,2),(6,71,1),(7,71,1),(8,78,4),(12,75,4)]]),
       'B4':('o'*8+'t'*8,[O1,O2,C3,[(0,69,2),(2,69,1),(3,74,1),(4,69,2),(6,66,2),(8,69,4),(12,66,2),(14,62,2)],O1,O2,[(0,72,2),(2,72,1),(3,76,1),(4,72,2),(6,69,2),(8,72,4),(12,69,2),(14,72,2)],[(0,71,2),(2,71,1),(3,75,1),(4,71,2),(6,66,2),(8,71,8)],
                O1,[(0,71,4),(4,75,4),(8,71,4),(12,66,4)],[(0,72,6),(6,71,2),(8,67,8)],[(0,74,6),(6,72,2),(8,69,8)],O1,[(0,74,6),(6,76,2),(8,74,4),(12,69,4)],[(0,72,6),(6,74,2),(8,76,8)],[(0,75,6),(6,76,2),(8,71,8)]])}
    for name,(how,A_) in V.items(): # o: the second guitar an octave below, t: in harmony above
        assert len(A_)==16 and all(sum(d for _,_,d in b)==16 for b in A_),(name,[i for i,b in enumerate(A_) if sum(d for _,_,d in b)!=16]);al=[m for b in A_ for _,m,_ in b]
        print(name,'range',min(al),max(al),'held outside the chord',[(j+1,m) for j,b in enumerate(A_) for _,m,d in b if d>=4 and m%12 not in TRI[W[j]]])
    if 'check' in sys.argv: sys.exit()
    bus={os.path.basename(f)[8:-4]:np.load(f).astype(float) for f in glob.glob(OUT+'/stem-s2-*.npy')};WET=dict(box=.45,strings=.4,choir=.5,timp=.4,tick=.25,up=.1,sweep=.3);LEV=dict(drums=-18,bass=-19.8,bass2=-17.6,bass3=-17.5,guitars=-20.2,guitars2=-19,lead=-19.8,lead2=-21.3,clean=-16.8,box=-25.5,strings=-31.5,choir=-28.5,timp=-27.5,tick=-30,up=-25,sweep=-30)
    bus['clean']=fx(bus['clean'],HighpassFilter(200),PeakFilter(1500,5,.7),PeakFilter(3000,3,.8))
    for name,(how,A_) in V.items():
        if len(sys.argv)>4 and sys.argv[4][0]=='B' and name not in sys.argv[4].split(','): continue
        a,b=Track(1),Track(1);wail(a,A_,20,16);wail(a,[[(0,76,22)]],37,16)
        wail(b,[[(q,over(m,W[j]) if how[j]=='t' else m-12,d) for q,m,d in bar] for j,bar in enumerate(A_)],20,16,.95,g='black',sway=.6,late=.006);wail(b,[[(0,71,22)]],37,16,.9,g='black',sway=.6)
        bus.update(lead=scream(a,-.3),lead2=scream(b,.38,.045));finish(bus,WET,LEV,'Counter-Snipe mock 2 - Crosshairs riff '+name,cut=3.)
if WHICH=='s3': # Showdown at the Tower: C minor, 80. A bell, somebody whistling, a trembling guitar; then it gets very heavy.
    tempo(80,27*4,4.);seed(13);D=Kit();L,Rr,B,ld,l2=[Track(1) for _ in range(5)];cl=Track(2)
    CC=[(48,[55,60,63]),(48,[55,60,63]),(44,[56,60,63]),(43,[55,59,62]),(48,[55,60,63]),(46,[53,58,62]),(44,[56,60,63]),(43,[55,59,65])]
    def lonely(b,c,v=1.):
        r,u=c
        for i,q in enumerate((0,4,6,8,12,14)): pluck(cl,'green','ord',[r,u[0],u[1],u[2],u[1],u[0]][i],b*16+q,min(12,16-q+4),(.95 if i==0 else .62)*v,'mf',rel=.4,vib=8 if i==0 else 0)
        [OOH().play(tr('choir'),m,b*4,4,.7*v,p,held=True,a=.6,r=.7) for m,p in zip([x for x in u],(-.45,0,.45))];UP().play(tr('up'),r-12,b*4,3.5,1.,r=.4)
    for b in range(6): lonely(b,[CC[0],CC[2],CC[0],CC[5],CC[2],CC[7]][b])
    for b in(0,2,4): BELL().play(tr('bell'),60,b*4,6,1.,-.3,r=2.)
    WM=[[],[(2.5,67,.5),(3,72,.5),(3.5,74,.5)],[(0,75,2.5),(2.5,74,.5),(3,72,1)],[(0,74,1.5),(1.5,70,.5),(2,65,2)],[(0,72,1.5),(1.5,70,.5),(2,68,1),(3,72,1)],[(0,71,3)]]
    line(WH(),'whistle',WM,0,4,1.,.1,up=12,held=True,a=.05,r=.2,vib=22,scoop=40,rate=5.6,cut=5200)
    drum(D,4,16,snare='2..2..2.2..2..22');drum(D,5,16,snare='2..2..3.3445567 8'.replace(' ','')[:16],t2='............5.6.');sweep(tr('sweep'),24,1.1)
    RV=[36,36,44,43,36,46,44,43]
    def verse(b0,full):
        for j,R in enumerate(RV):
            s=(b0+j)*16;lo=R-12 if R>=40 else R-12+12 if R-12<24 else R-12
            if R==36: ev=[(0,0,5.4),(6,3,1.8),(8,0,2.6),(12,1,2.6),(15,0,.9)] if j%4==0 else [(0,0,5.4),(6,-2 if False else 6,1.8),(8,5,2.6),(12,3,1.8),(14,1,1.8)]
            else: ev=[(0,0,7.2),(8,0,2.6),(11,0,.9),(12,0 if j!=3 else 1,3.4)]
            for q,u,d in ev: chord5(L,Rr,R+u,s+q,d,1.) if d>1 else chug(L,Rr,R+u,s+q,.9);bass(B,lo+u,s+q,d,1.)
            if R==36: chug(L,Rr,R,s+11,.85);bass(B,lo,s+11,.9,.8)
            drum(D,b0+j,16,late=.008,kick='9..7..9.....7..7' if not full else '9.77..9.77..7.77',snare='........9....1..' if not full else '....9..1....9..1',**({'loose':'8...7...7...7...'} if not full else {'half':'7.7.7.7.7.7.7.7.'}))
            if j%4==0: D.hit('crash',s,.95)
            if j==7: drum(D,b0+j,16,t1='..........78....',t2='.............789')
    TM=[[(0,72,1.5),(1.5,74,.5),(2,75,2)],[(0,74,1),(1,72,1),(2,67,2)],[(0,68,1.5),(1.5,70,.5),(2,72,2)],[(0,71,2),(2,67,2)],[(0,72,1.5),(1.5,74,.5),(2,75,1),(3,79,1)],[(0,77,1.5),(1.5,75,.5),(2,74,2)],[(0,75,1),(1,74,.5),(1.5,72,.5),(2,68,2)],[(0,71,3),(3,74,1)]]
    verse(6,False);line(TPT(),'trumpet',TM,24,4,1.,-.1,held=True,a=.035,r=.14,vib=14,scoop=18,cut=6000)
    for b in(14,15): lonely(b,CC[0] if b==14 else CC[7],1.1)
    BELL().play(tr('bell'),60,56,6,1.,-.3,r=2.);line(WH(),'whistle',[[(0,79,1.5),(1.5,77,.5),(2,75,1),(3,74,1)],[(0,71,3)]],56,4,1.,.1,up=0,held=True,a=.05,r=.2,vib=22,scoop=40,rate=5.6,cut=5200);drum(D,15,16,snare='........34455678');sweep(tr('sweep'),64,1.1)
    G=[[(q*4,m,d*4) for q,m,d in b] for b in TM];G[1]=[(0,74,2),(2,75,2),(4,72,4),(8,67,2),(10,70,2),(12,72,2),(14,74,2)];G[3]=[(0,71,4),(4,74,2),(6,77,2),(8,79,8)];G[5]=[(0,77,4),(4,79,2),(6,77,2),(8,74,4),(12,70,2),(14,74,2)];G[7]=[(0,71,2),(2,74,2),(4,77,2),(6,80,2),(8,79,6),(14,83,2)]
    verse(16,True);tune(ld,G,16,16,1.,up=12 if False else 0);tune(l2,G,16,16,.9,harm={0,2,3,5,7,8,11},late=.009,g='black');[[CH().play(tr('choir2'),m+12,(16+j)*4,4,.8,p,held=True,a=.25,r=.5) for m,p in zip(CC[j][1],(-.45,0,.45))] for j in range(8)]
    line(TPT(),'trumpet',TM[4:],80,4,.75,.2,held=True,a=.035,r=.14,vib=12,cut=5000)
    s=24*16;chord5(L,Rr,36,s,30,1.);bass(B,24,s,30,1.);D.hit('kick',s,1.);D.hit('crash',s,1.);D.hit('crash2',s,1.);tune(ld,[[(0,84,20)]],24,16);BELL().play(tr('bell'),60,96,6,1.1,-.3,r=2.);BELL().play(tr('bell'),60,102,6,.8,-.3,r=2.)
    line(WH(),'whistle',[[],[(1,79,1),(2,75,.5),(2.5,74,.5),(3,72,3)]],96,4,.9,.1,held=True,a=.05,r=.4,vib=22,scoop=40,rate=5.6,cut=5200)
    letgo(97,7,B,L,Rr);bus=rockbus(D,L,Rr,B,ld,l2,cl,trem=.55,g=.13);bus.update({k:t.x for k,t in T.items()})
    finish(bus,dict(bell=.5,whistle=.55,choir=.5,choir2=.5,trumpet=.4,up=.1,sweep=.3),dict(drums=-18.5,bass=-21.5,guitars=-21.5,lead=-20.5,lead2=-22.5,clean=-23,bell=-26,whistle=-24.5,choir=-30,choir2=-29,trumpet=-20.5,up=-25,sweep=-30),'Counter-Snipe mock 3 - Showdown at the Tower')

def waltz(C_,M,b0): return [(b0+j,c,m) for j,(c,m) in enumerate(zip(C_,M))]
if WHICH=='g1': # The Grand Carousel: a music box in the dark; somebody pulls the lever, and the whole fairground organ comes on. C major, up to D for the last round.
    tempo(132,(8+16+16+16+3)*3,3.5,3);seed(21);D=Kit();N3=3
    AC=[(48,[55,60,64]),(48,[55,60,64]),(43,[55,59,65]),(43,[53,59,62]),(43,[55,59,65]),(43,[53,59,62]),(48,[55,60,64]),(48,[55,60,64]),(48,[55,60,64]),(48,[58,60,64]),(41,[57,60,65]),(41,[57,60,65]),(38,[53,57,62]),(43,[53,59,62]),(48,[55,60,64]),(43,[53,59,62])]
    AM=[[(0,76,1),(1,79,1),(2,84,1)],[(0,83,1),(1,84,1),(2,79,1)],[(0,77,2),(2,79,1)],[(0,74,3)],[(0,74,1),(1,77,1),(2,83,1)],[(0,81,1),(1,83,1),(2,79,1)],[(0,76,2),(2,77,1)],[(0,79,3)],[(0,76,1),(1,79,1),(2,84,1)],[(0,86,1),(1,84,1),(2,82,1)],[(0,81,2),(2,84,1)],[(0,81,2),(2,77,1)],[(0,74,1),(1,77,1),(2,81,1)],[(0,79,1),(1,77,1),(2,71,1)],[(0,72,3)],[]]
    BC=[(45,[57,60,64]),(45,[57,60,64]),(40,[56,59,62]),(40,[56,59,64]),(40,[56,59,62]),(40,[56,59,64]),(45,[57,60,64]),(45,[57,60,64]),(38,[57,62,65]),(38,[57,62,65]),(45,[57,60,64]),(45,[57,60,64]),(47,[57,63,66]),(47,[57,63,66]),(40,[56,59,64]),(43,[53,59,62])]
    BM=[[(0,69,1),(1,72,1),(2,76,1)],[(0,75,1),(1,76,1),(2,72,1)],[(0,71,2),(2,74,1)],[(0,68,3)],[(0,68,1),(1,71,1),(2,77,1)],[(0,76,1),(1,74,1),(2,71,1)],[(0,72,2),(2,71,1)],[(0,69,3)],[(0,74,1),(1,77,1),(2,81,1)],[(0,80,1),(1,81,1),(2,77,1)],[(0,76,2),(2,72,1)],[(0,69,3)],[(0,75,1),(1,78,1),(2,81,1)],[(0,78,1),(1,75,1),(2,71,1)],[(0,76,2),(2,71,1)],[(0,79,1),(1,77,1),(2,74,1)]]
    # the dark: the middle tune, on a music box, one note at a time
    for j in range(8):
        r,c=BC[j];line(BOX(),'box',[BM[j]],j*3,3,1.,.1,up=12,r=.8,cut=6500);BOX().play(tr('box'),c[0]+12,j*3,3,.5,-.2,r=.6,cut=5000);TREM().play(tr('strings'),r,j*3,3,.6+.05*j,-.2,held=True,a=.5,r=.5,cut=1600);TREM().play(tr('strings'),c[1],j*3,3,.5+.05*j,.3,held=True,a=.5,r=.5,cut=1800)
        if j%2==0: UP().play(tr('up'),r-12,j*3,2.5,.9,r=.4)
    for i in range(12): D.hit('snare',7*12+i,.18+.06*i)
    [GLK().play(tr('glock'),m,21+i*.25,.6,.5+.04*i,.3,r=.3) for i,m in enumerate((79,81,83,84,86,88,89,91,93,95,96,98))]
    def om(b,c,k,up=0,big=False):
        r,u=c;r+=up;TUBA().play(tr('tuba'),r-12 if r>=45 else r,b*3,.85,1.,0,held=True,a=.02,r=.1);UP().play(tr('up'),r-12,b*3,1.2,1.,r=.2)
        for q in(1,2):
            for i,m in enumerate(u): ACC().play(tr('chords'),m+up,b*3+q,.42,.8 if q==1 else .65,-.35+.35*i,held=True,a=.012,r=.07,cut=3800);big and HORN().play(tr('horns'),m+up,b*3+q,.35,.7,.4-.3*i,held=True,a=.02,r=.08)
        D.hit('kick',b*12,.7);D.hit('snare',b*12+4,.34);D.hit('snare',b*12+8,.26);(k%4==0) and D.hit('crash',b*12,.5 if k else .9);hit('orchCymbalsShort_1_1' if k%2 else 'orchCymbalsShort_1_2','plates',b*3,.5,1.)
        if k%8==7: [D.hit('snare',b*12+q,.25+.05*i) for i,q in enumerate((6,7,8,9,10,11))]
    def lead(b,m,up,who): [p().play(tr(t),n+up+o,b*3+q,d-.04,v,pan,held=True,a=.02,r=.09,cut=cut,**x) for q,n,d in m for p,t,o,v,pan,cut,x in who]
    full=[(CAL,'organ',0,1.,-.12,5200,dict(vib=9,rate=6.2,late=.05)),(REED,'organ',0,.75,.15,4500,{}),(ACC,'organ',-12,.6,.1,4200,{})]
    for j in range(16): om(8+j,AC[j],j);lead(8+j,AM[j],0,full);AM[j] and GLK().play(tr('glock'),AM[j][0][1]+12,(8+j)*3,1.5,.8,.35,r=.5)
    [GLK().play(tr('glock'),m,(8+15)*3+i*.5,.8,.7,.35,r=.3) for i,m in enumerate((95,91,89,86,83,79))]
    for j in range(16): # the middle: a clarinet and plucked strings, the organ holds its breath
        b=24+j;r,c=BC[j];UP().play(tr('up'),r-12,b*3,1.4,1.,r=.25);[PIZ().play(tr('pizz'),m,b*3+q,.5,.9 if q==1 else .75,-.3+.3*i,r=.2) for q in(1,2) for i,m in enumerate(c)]
        lead(b,BM[j],0,[(CLR,'clarinet',0,1.,-.1,4800,dict(vib=6,scoop=10))]);STR().play(tr('pad'),c[1],b*3,3,.6,.3,held=True,a=.3,r=.4,cut=2400);D.hit('rim',b*12+4,.35);D.hit('rim',b*12+8,.28);(j%2==0) and hit('orchCymbalsShort_1_1','plates',b*3,.3,1.)
        if j%4==3: [BOX().play(tr('box'),m+12,b*3+1+i*.5,1,.8,.3,r=.4,cut=6500) for i,m in enumerate((c[0]+12,c[1]+12,c[2]+12,c[1]+12))]
    [D.hit('snare',39*12+i,.2+.05*i) for i in range(12)]
    for j in range(16): # everybody, a step higher
        b=40+j;om(b,AC[j],j,2,True);lead(b,AM[j],2,full+[(TPT,'trumpet',0,.8,.3,6000,dict(vib=8))]);m=AM[j] or AM[14]
        if j<15: [GLK().play(tr('glock'),n,b*3+i*.5,.6,.55,.35,r=.3) for i,n in enumerate([x+14 for x in(AC[j][1]+AC[j][1][::-1])])]
        lead(b,[[(0,c_,1.45),(1.5,AC[j][1][(i_+1)%3]+12,1.45)] for i_,c_ in enumerate([AC[j][1][j%3]+12])][0],2,[(FL,'flute',12,.7,-.4,6000,{})])
    b=56;[ACC().play(tr('chords'),m,b*3,1.,1.,0,held=True,a=.015,r=.15) for m in(57,62,66)];TUBA().play(tr('tuba'),38,b*3,1.,1.,held=True,a=.02,r=.15);lead(b,[(0,86,1)],0,full+[(TPT,'trumpet',0,.9,.3,6000,{})]);D.hit('kick',b*12,1.);D.hit('crash',b*12,1.);D.hit('snare',b*12,.8);[BOX().play(tr('box'),m,b*3+2+i,3,.9,.1,r=1.2,cut=6500) for i,m in enumerate((90,93,98))]
    bus=dict(drums=D.mix());bus.update({k:t.x for k,t in T.items()})
    finish(bus,dict(box=.5,strings=.45,organ=.22,chords=.15,tuba=.15,glock=.3,horns=.3,clarinet=.3,pizz=.3,pad=.4,trumpet=.3,flute=.35,plates=.25,up=.08),dict(drums=-25,box=-24,strings=-31,up=-27,organ=-19.5,chords=-25.5,tuba=-24,glock=-29,horns=-29,clarinet=-20.5,pizz=-25,pad=-31,trumpet=-25,flute=-30,plates=-34),'Golden Ticket mock 1 - The Grand Carousel')
if WHICH in('g2','g2b'): ALT=WHICH=='g2b'
if WHICH in('g2','g2b'): # Midnight Ride: A minor, a rock waltz. The music box again, then guitars, a theatre organ and a drummer who has had enough of slow rides.
    tempo(176,(16+16+8+16+5)*3,3.5,3);seed(34);D=Kit();L,Rr,B,ld,l2=[Track(1) for _ in range(5)]
    C_=[45,45,40,40,40,40,45,45,38,38,45,45,47,47,40,40];Q={45:[57,60,64],40:[56,59,64],38:[57,62,65],47:[57,63,66],41:[57,60,65],43:[55,59,62],48:[55,60,64]}
    M=[[(0,69,4),(4,72,4),(8,76,4)],[(0,75,4),(4,76,4),(8,72,4)],[(0,71,8),(8,74,4)],[(0,68,12)],[(0,68,4),(4,71,4),(8,77,4)],[(0,76,4),(4,74,4),(8,71,4)],[(0,72,8),(8,71,4)],[(0,69,12)],[(0,74,4),(4,77,4),(8,81,4)],[(0,80,4),(4,81,4),(8,77,4)],[(0,76,8),(8,72,4)],[(0,69,12)],[(0,75,4),(4,78,4),(8,81,4)],[(0,78,4),(4,75,4),(8,71,4)],[(0,76,12)],[(0,71,4),(4,74,4),(8,76,4)]]
    beats=lambda b:[(q/4,m,d/4) for q,m,d in b]
    for j in range(16):
        c=Q[C_[j]];line(BOX(),'box',[beats(M[j])],j*3,3,1.,.1,up=12,r=.8,cut=6500);(j%2==0) and BOX().play(tr('box'),c[0]+12,j*3,4,.5,-.2,r=.6,cut=5000)
        if j>=4: TREM().play(tr('strings'),C_[j],j*3,3,.35+.05*j,-.2,held=True,a=.3,r=.4,cut=1700);TREM().play(tr('strings'),c[1],j*3,3,.3+.05*j,.3,held=True,a=.3,r=.4,cut=1900)
        if j%2==0: UP().play(tr('up'),C_[j]-12,j*3,4,1.,r=.4)
        if j>=8: [OOH().play(tr('choir'),m,j*3,3,.3+.05*j,p,held=True,a=.3,r=.4) for m,p in zip(c,(-.4,0,.4))]
    for i in range(24): D.hit('snare',14*12+i,.12+.034*i)
    D.hit('t2',15*12+8,.8);D.hit('t2',15*12+10,.9);sweep(tr('sweep'),48,1.1)
    NC=[45,45,40,40,40,40,45,45,38,43,48,41,38,40,45,40]
    NM=[[(0,76,4),(4,75,2),(6,76,2),(8,81,4)],[(0,84,6),(6,83,2),(8,81,4)],[(0,80,4),(4,81,2),(6,80,2),(8,76,4)],[(0,83,8),(8,76,2),(10,77,2)],[(0,80,4),(4,79,2),(6,80,2),(8,83,4)],[(0,86,6),(6,83,2),(8,80,4)],[(0,81,4),(4,83,2),(6,81,2),(8,76,4)],[(0,81,4),(4,76,2),(6,79,2),(8,76,2),(10,73,2)],
        [(0,74,2),(2,77,2),(4,81,4),(8,80,2),(10,81,2)],[(0,83,6),(6,81,2),(8,79,2),(10,77,2)],[(0,76,2),(2,79,2),(4,84,4),(8,83,2),(10,84,2)],[(0,84,6),(6,81,2),(8,77,4)],[(0,86,4),(4,84,2),(6,83,2),(8,81,4)],[(0,80,2),(2,83,2),(4,88,4),(8,86,2),(10,83,2)],[(0,84,4),(4,83,2),(6,84,2),(8,81,4)],[(0,80,2),(2,81,2),(4,83,4),(8,88,3)]]
    def ride(b0,full,C_=C_):
        for j,R in enumerate(C_):
            b=b0+j;s=b*12;lo=R-12 if R>=40 else R;odd=j%2
            if not odd: chord5(L,Rr,R,s,3.6,1.);chug(L,Rr,R,s+4,.85);chug(L,Rr,R,s+6,.7);chord5(L,Rr,R,s+8,3.4,.9)
            else: chord5(L,Rr,R,s,3.6,1.);chug(L,Rr,R,s+4,.85);chug(L,Rr,R,s+6,.7);chord5(L,Rr,R+(3 if R in(45,38) else 1),s+8,1.7,.95);chord5(L,Rr,R+(2 if R in(45,38) else 0),s+10,1.7,.95)
            bass(B,lo,s,3.6,1.);bass(B,lo,s+4,1.8,.8);bass(B,lo+7 if lo+7<43 else lo-5,s+6,1.8,.75);bass(B,lo,s+8,3.5,.9)
            drum(D,b,12,kick=('9...6.7.....' if not odd else '......7.9...') if not full else ('9.6.6.7.6.6.' if not odd else '6.6.6.7.9.6.'),snare='............' if not odd else '9.........1.',half='7...6...6...',late=.005)
            if j%8==0: D.hit('crash',s,.95)
            if j%8==7: drum(D,b,12,snare='9.......6677',t1='....7.7.....')
            for i,m in enumerate(Q[R]): [ORG().play(tr('organ2'),m+12,b*3+q,.55,.8 if q==1 else .65,-.4+.4*i,held=True,a=.01,r=.06,cut=4200) for q in(1,2)]
    ride(16,False,NC if ALT else C_);line(CAL(),'organ',[beats(b) for b in(NM if ALT else M)],48,3,1.,-.1,join=-.04,held=True,a=.015,r=.08,vib=9,rate=6.2,late=.05,cut=5200);line(REED(),'organ',[beats(b) for b in(NM if ALT else M)],48,3,.8,.15,join=-.04,held=True,a=.015,r=.08,cut=4500)
    for j in range(8): # the lights flicker
        b=32+j;R=[41,41,48,48,38,38,40,40][j];c=Q[R];UP().play(tr('up'),R-12,b*3,2.6,1.,r=.3);[PIZ().play(tr('pizz'),m,b*3+q,.5,.9,-.3+.3*i,r=.2) for q in(1,2) for i,m in enumerate(c)];[CH().play(tr('choir'),m+12,b*3,3,.8,p,held=True,a=.2,r=.4) for m,p in zip(c,(-.4,0,.4))]
        line(CEL(),'celesta',[[[(0,81,1),(1,84,1),(2,89,1)],[(0,88,2),(2,84,1)],[(0,79,1),(1,84,1),(2,88,1)],[(0,86,2),(2,84,1)],[(0,77,1),(1,81,1),(2,86,1)],[(0,84,2),(2,81,1)],[(0,80,1),(1,83,1),(2,88,1)],[(0,86,1),(1,83,1),(2,80,1)]][j]],b*3,3,1.,.2,r=.8,cut=7000);D.hit('chik',b*12+4,.4);D.hit('chik',b*12+8,.35)
    for i in range(12): D.hit('snare',39*12+i,.2+.06*i)
    sweep(tr('sweep'),120,1.1);ride(40,True);H={9,11,0,2,4,5,8};tune(ld,M,40,12,1.);tune(l2,[[(q,under(m,Q[C_[j]]),d) for q,m,d in b] for j,b in enumerate(M)],40,12,.9,late=.008,g='black');line(CAL(),'organ',[beats(b) for b in M[8:]],48*3,3,.7,-.1,up=12,join=-.04,held=True,a=.015,r=.08,vib=9,rate=6.2,late=.05,cut=5200)
    s=56*12
    for q,m,d in((0,45,3.4),(4,45,1.7),(8,44,3.4),(12,45,30)): chord5(L,Rr,m,s+q,d,1.);bass(B,m-12,s+q,d,1.);D.hit('kick',s+q,1.);D.hit('snare',s+q,.8);D.hit('crash',s+q,.8)
    tune(ld,[[(0,81,4),(4,81,2),(8,80,4)],[(0,81,24)]],56,12);letgo(57*3+1,7,B,L,Rr);line(BOX(),'box',[[(0,81,1),(1,84,1),(2,88,1)],[(0,93,3)]],59*3,3,1.,.1,r=1.2,cut=6500)
    bus=rockbus(D,L,Rr,B,ld,l2);bus.update({k:t.x for k,t in T.items()})
    finish(bus,dict(box=.5,strings=.4,choir=.5,organ=.25,organ2=.3,pizz=.3,celesta=.5,sweep=.3,up=.1),dict(drums=-19,bass=-22.5,guitars=-22,lead=-20.5,lead2=-22.5,box=-25,strings=-32,choir=-30,organ=-20.5,organ2=-29,pizz=-26,celesta=-25,up=-26,sweep=-30),'Golden Ticket mock 2 - Midnight Ride'+(' (new tune)' if ALT else ''),strength=.55,cut=2.)
if WHICH=='g3': # Moonlit Fair: E minor, dreamy and a little spooky: a celesta, a harp, plucked strings, a clarinet and far voices.
    tempo(112,(4+16+16+8+3)*3,4.5,3);seed(55);D=Kit()
    EC=[(40,[59,64,67]),(36,[60,64,67]),(45,[57,60,64]),(47,[57,63,66]),(40,[59,64,67]),(36,[60,64,67]),(38,[57,62,66]),(43,[59,62,67]),(45,[57,60,64]),(38,[57,62,66]),(43,[59,62,67]),(36,[60,64,67]),(42,[57,60,64]),(47,[57,63,66]),(40,[59,64,67]),(40,[59,64,67])]
    EM=[[(0,71,2),(2,76,1)],[(0,79,2),(2,76,1)],[(0,72,2),(2,76,1)],[(0,75,3)],[(0,71,2),(2,76,1)],[(0,79,1),(1,81,1),(2,83,1)],[(0,81,2),(2,78,1)],[(0,79,3)],[(0,76,1),(1,79,1),(2,84,1)],[(0,83,1),(1,81,1),(2,78,1)],[(0,79,1),(1,83,1),(2,79,1)],[(0,76,3)],[(0,76,1),(1,72,1),(2,69,1)],[(0,71,1),(1,75,1),(2,78,1)],[(0,76,3)],[]]
    FC=[(36,[60,64,67]),(38,[57,62,66]),(47,[59,62,66]),(40,[59,64,67]),(36,[60,64,67]),(38,[57,62,66]),(43,[59,62,67]),(47,[57,63,66])]*2
    FM=[[(0,79,1),(1,76,1),(2,72,1)],[(0,74,2),(2,78,1)],[(0,78,1),(1,74,1),(2,71,1)],[(0,71,2),(2,76,1)],[(0,79,1),(1,84,1),(2,83,1)],[(0,81,2),(2,78,1)],[(0,83,2),(2,79,1)],[(0,78,1),(1,75,1),(2,71,1)],[(0,79,1),(1,76,1),(2,72,1)],[(0,74,2),(2,78,1)],[(0,78,1),(1,83,1),(2,86,1)],[(0,83,2),(2,79,1)],[(0,76,1),(1,79,1),(2,84,1)],[(0,86,2),(2,81,1)],[(0,83,2),(2,79,1)],[(0,75,1),(1,78,1),(2,81,1)]]
    def bed(b,c,v=1.,pz=True,arp=True):
        r,u=c;UP().play(tr('up'),r-12,b*3,2.4,1.*v,r=.35)
        if pz: [PIZ().play(tr('pizz'),m,b*3+q,.5,(.9 if q==1 else .7)*v,-.35+.35*i,r=.2) for q in(1,2) for i,m in enumerate(u)]
        if arp: [HARP().play(tr('harp'),m,b*3+i*.5,1.6,(.8 if i==0 else .55)*v,.4-.1*i,r=.5) for i,m in enumerate([r if r>=40 else r+12,u[0],u[1],u[2],u[1]+12,u[2]])]
        [VC().play(tr('pad'),r if r>=40 else r+12,b*3,3,.6*v,-.2,held=True,a=.35,r=.5,cut=1800)]+[STR().play(tr('pad'),m,b*3,3,.4*v,.3*(-1)**i,held=True,a=.35,r=.5,cut=2600) for i,m in enumerate(u[:2])]
    for j in range(4): TREM().play(tr('strings'),[40,40,41,47][j],j*3,3,.6+.1*j,-.2,held=True,a=.6,r=.5,cut=1600);TREM().play(tr('strings'),[59,59,60,57][j],j*3,3,.5+.1*j,.3,held=True,a=.6,r=.5,cut=1800);[CEL().play(tr('celesta'),m,j*3+q,2,.9,.15,r=.8,cut=7000) for q,m in [[(0,88),(1.5,83)],[(0,88),(1,91),(2,90)],[(0,89),(1.5,84)],[(0,87),(1,90),(2,93)]][j]];(j==0) and BELL().play(tr('bell'),64,0,6,.8,-.3,r=2.)
    hit('orchSuspendedCymbal_1_1','plates',9,.7,3.)
    for j in range(16): bed(4+j,EC[j],.9,True,j>=8);line(CEL(),'celesta',[EM[j]],(4+j)*3,3,1.,.12,r=.9,cut=7000);line(CLR(),'clarinet',[EM[j]] if j>=8 else [[]],(4+j)*3,3,.9,-.15,up=-12,held=True,a=.05,r=.2,vib=6,scoop=10,cut=4200);D.hit('rim',(4+j)*12+4,.22);D.hit('rim',(4+j)*12+8,.16)
    [CEL().play(tr('celesta'),m,19*3+i*.5,1.2,.8,.12,r=.6,cut=7000) for i,m in enumerate((76,79,83,88,91,95))]
    for j in range(16): # up into the lights
        b=20+j;bed(b,FC[j],1.05);line(STR(),'violins',[FM[j]],b*3,3,1.,-.2,held=True,a=.09,r=.25,cut=5500,early=.05);line(FL(),'flute',[FM[j]] if j>=8 else [[]],b*3,3,.8,.3,held=True,a=.05,r=.16,vib=9,cut=5200);[CH().play(tr('choir'),m+12,b*3,3,.7,p,held=True,a=.3,r=.5) for m,p in zip(FC[j][1],(-.45,0,.45))]
        [GLK().play(tr('glock'),FC[j][1][i%3]+24,b*3+q,1,.6,.4,r=.5) for i,q in enumerate((0,1.5))];D.hit('kick',b*12,.35);D.hit('ride',b*12+4,.3);D.hit('ride',b*12+8,.26);(j%8==0) and hit('orchSuspendedCymbal_1_1','plates',b*3,.6,3.)
    for j in range(8): b=36+j;k=j+8;bed(b,EC[k],.85,True,True);line(CEL(),'celesta',[EM[k]],b*3,3,1.,.12,r=.9,cut=7000);line(VC(),'cello',[EM[k]],b*3,3,1.,-.15,up=-12,held=True,a=.08,r=.22,vib=13,scoop=14,cut=4200)
    for i,m in enumerate((40,47,52,59,64,67,71,76,79,83,88)): HARP().play(tr('harp'),m,44*3+i*.16,5,.9-.03*i,-.4+.08*i,r=2.)
    BELL().play(tr('bell'),64,44*3,6,.7,-.3,r=2.5);[CEL().play(tr('celesta'),m,44*3+3+i,4,.9,.12,r=1.5,cut=7000) for i,m in enumerate((88,91,95))]
    bus=dict(drums=D.mix());bus.update({k:t.x for k,t in T.items()})
    finish(bus,dict(strings=.5,celesta=.5,bell=.6,pizz=.35,harp=.4,pad=.5,clarinet=.4,violins=.5,flute=.5,choir=.6,glock=.5,cello=.45,plates=.4,up=.1,drums=.15),dict(drums=-31,strings=-27,celesta=-21.5,bell=-29,pizz=-25.5,harp=-26,pad=-29,clarinet=-23,violins=-22,flute=-27,choir=-29,glock=-31,cello=-22,plates=-36,up=-25.5),'Golden Ticket mock 3 - Moonlit Fair',target=-17.5)
