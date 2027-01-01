# Street Lights, for the alternative Autumn: a walk home after dark, a tenor sax with a tune of its own, a vibraphone that answers, Rhodes, double bass and a very quiet drummer. E flat.
#   python3 tools/sounds/street_lights.py <samples folder> <out folder> [name]
from band import *
from scipy.signal import stft,istft
from pedalboard import Reverb
from scipy.ndimage import median_filter,gaussian_filter
OUT=sys.argv[2];NAME=sys.argv[3] if len(sys.argv)>3 else 'Street Lights';KEY=-2;SW=.655;T={};K={}
def tr(k): return T.setdefault(k,Track(2))
def sw(b): w=np.floor(b);f=b-w;return w+(f*2*SW if f<=.5 else SW+(f-.5)*2*(1-SW))
# --- no noise: every recording is cleaned before it is played. What lies between the harmonics of a note (breath, tape, the room it was recorded in) is taken out, the note stays.
def hush(x,left=.1,over=2.6,top=None):
    N=4096;f,_,Z=stft(x,SR,nperseg=N,noverlap=N*3//4);A=np.abs(Z);floor=median_filter(A,(61,1))+1e-9;G=np.clip((A/floor-1)/(over-1),left,1)
    head=np.exp(-np.arange(A.shape[1])*N/4/SR/.05);G=G+(1-G)*head*.35;G=gaussian_filter(G,(.6,.8))
    if top: G[f>top]*=.25
    return istft(Z*G,SR,nperseg=N,noverlap=N*3//4)[1][:len(x)]
class Clean(Player):
    top=None
    def raw(s,m):
        b,x,off=Player.raw(s,m);k=('c',b,len(x),round(float(x[2000:2100].sum()),6))
        if k not in s.mem: s.mem[k]=hush(x,top=s.top)
        return b,s.mem[k],off
def P(w,top=None,**k):
    if w not in K: K[w]=Clean(w,**k);K[w].top=top
    return K[w]
SAX=lambda:P('si:vcsl-tenor-sax',7000,win=(.2,1.));VIB=lambda:P('gm:011',9000);EP=lambda:P('gm:004',7000);UP=lambda:P('si:meatbass',5000);STR=lambda:P('gm:048',6000,win=(.3,1.5))
def kit(name,b,v,pan=0.,cut=None,secs=.5,late=0.): # one clean stroke: it ends before its recording's hiss would be heard
    fs=sorted(glob.glob(I+'virtuosity-drums/%s_1_*.wav'%name)) or sorted(glob.glob(I+'virtuosity-drums/%s_*.wav'%name));x=load(fs[rr((name,1),len(fs))-1]);n=int(secs*SR);x=x[:,:n].copy();n=x.shape[1];x*=np.cos(np.linspace(0,np.pi/2,n))**1.5
    if cut: x=fx(x,LowpassFilter(cut))
    tr('drums').put(x/(np.abs(x).max()+1e-9)*.5*v*rng.normal(1,.06),max(0,b*BEAT+late+rng.normal(0,.004)),1.,pan)
# --- the song
A=[[(41,[57,60,64,67])],[(38,[54,60,63,66])],[(43,[58,62,65,69])],[(36,[52,58,62,69])],[(45,[55,60,64,67]),(38,[54,60,63,66])],[(43,[53,58,62,65]),(36,[52,58,62,64])],[(41,[55,57,60,64])],[(43,[53,58,62,65]),(36,[52,58,61,64])]]
B=[[(46,[57,62,65,69])],[(46,[56,61,65,68]),(39,[55,61,65,68])],[(45,[55,60,64,67])],[(38,[54,60,64,69])],[(43,[53,58,62,65])],[(36,[53,58,62,67])],[(45,[55,60,64,67]),(44,[56,59,62,65])],[(43,[53,58,62,65]),(36,[52,58,62,64])]]
# The tune: one long note on every new chord, always the one that colours it, and three steps that lead to the next.
PICK=[(2.5,60,.5),(3,62,.5),(3.5,65,.5)]
M1=[[(0,69,2.1),(2.5,67,.5),(3,65,.5),(3.5,67,.5)],[(0,66,2.1),(2.5,62,.5),(3,63,.5),(3.5,66,.5)],[(0,70,2.1),(2.5,69,.5),(3,67,.5),(3.5,69,.5)],[(0,64,2.4),(3,67,.5),(3.5,69,.5)],[(0,72,1.5),(1.5,71,.5),(2,70,1),(3,69,.5),(3.5,66,.5)],[(0,67,1.5),(1.5,70,.5),(2,69,.5),(2.5,67,.5),(3,64,1)],[(0,65,3.2)],PICK]
M2=[[(0,69,1.5),(1.5,72,.5),(2,69,.5),(2.5,67,.5),(3,65,.5),(3.5,67,.5)],[(0,66,1.5),(1.5,69,.5),(2,72,1),(3,70,.5),(3.5,66,.5)],[(0,70,2.1),(2.5,74,.5),(3,72,.5),(3.5,70,.5)],[(0,69,1.5),(1.5,67,.5),(2,64,1.3),(3.5,67,.5)],[(0,72,1),(1,76,1),(2,75,.5),(2.5,72,.5),(3,70,.5),(3.5,66,.5)],[(0,67,1),(1,70,.5),(1.5,74,.5),(2,70,.5),(2.5,69,.5),(3,67,.5),(3.5,64,.5)],[(0,65,2.6)],[(2.5,69,.5),(3,70,.5),(3.5,72,.5)]]
MB=[[(0,74,2.1),(2.5,72,.5),(3,70,.5),(3.5,72,.5)],[(0,73,2.1),(2.5,70,.5),(3,68,.5),(3.5,70,.5)],[(0,72,2.8),(3.5,71,.5)],[(0,69,1.5),(1.5,66,.5),(2,69,.5),(2.5,72,1.3)],[(0,70,1.5),(1.5,74,.5),(2,76,1.5),(3.5,74,.5)],[(0,74,1.5),(1.5,72,.5),(2,70,1),(3,67,1)],[(0,72,1.5),(1.5,69,.5),(2,71,1.5),(3.5,68,.5)],[(0,67,1.5),(1.5,64,.7)]+PICK]
M3=M1[:3]+[[(0,64,1.5),(1.5,67,.5),(2,69,1),(3,70,.5),(3.5,71,.5)],[(0,72,1),(1,74,.5),(1.5,76,1.5),(3,74,.5),(3.5,72,.5)],[(0,70,1.5),(1.5,74,.5),(2,69,.5),(2.5,67,.5),(3,64,1)],[(0,65,1.5),(2,67,.5),(2.5,69,.5),(3,72,1)],[(0,70,1.5),(1.5,69,.5),(2,67,1),(3,64,1)]]
SOLO=[[(0,76,.5),(.5,72,.5),(1,69,.5),(1.5,72,1),(3,74,.5),(3.5,76,.5)],[(0,75,1),(1,72,.5),(1.5,70,.5),(2,66,1),(3.5,69,.5)],[(0,70,.5),(.5,74,.5),(1,77,1.5),(3,76,.5),(3.5,74,.5)],[(0,76,1),(1.5,74,.5),(2,70,.5),(2.5,69,.5),(3,67,1)],[(0,72,.5),(.5,76,.5),(1,79,1),(2,78,.5),(2.5,75,.5),(3,72,1)],[(0,74,1),(1,70,.5),(1.5,74,.5),(2,73,.5),(2.5,70,.5),(3,67,.5),(3.5,64,.5)],[(0,69,1.5),(2,72,.5),(2.5,76,.5),(3,77,1)],[(0,74,1),(1,70,1)]]
# what the vibraphone says when the sax takes a breath
ANS=[[],[(1,78,.5),(1.5,75,.5),(2,72,.5)],[],[(1.5,76,.5),(2,74,.5),(2.5,70,.5)],[],[],[(1.5,72,.5),(2,76,.5),(2.5,79,.5),(3,77,1)],[(0,74,.5),(.5,77,.5),(1,76,1)]]
FORM=[('intro',[A[6],A[7]]),('A',A),('A2',A),('B',B),('S',A),('A3',A),('end',[A[6],A[7],[(41,[55,57,60,64])]])];F=[c for _,s in FORM for c in s];N=len(F);tempo(100,N*4,3.6);seed(31);lo=lambda m:m-12 if m>45 else m
def sax(M,b0,v=1.):
    for j,bar in enumerate(M):
        for i,(q,m,d) in enumerate(bar):
            x=(b0+j)*4+sw(q);l=sw(q+d)-sw(q);long_=d>=1.3;nxt=bar[i+1][0] if i+1<len(bar) else 9;slur=abs(nxt-(q+d))<.02
            if long_ and q==0 and j%2==0: SAX().play(tr('sax'),m-1+KEY,x-.13,.14,v*.55,-.06,loose=.003,held=True,a=.02,r=.03,cut=3600) # a little note leans into it
            SAX().play(tr('sax'),m+KEY,x,l+(.05 if slur else -.06),v*(1. if long_ else .88 if q%1 else .94),-.06,loose=.007,early=-.016,held=True,a=.03 if not long_ else .045,r=.07 if slur else .16,vib=17 if long_ else 5 if d>=1 else 0,late=.32,scoop=30 if long_ else 12 if q%1==0 else 0,rate=4.8,swell=.3 if long_ else .1,cut=4300)
def vib(M,b0,v=1.,up=0):
    for j,bar in enumerate(M):
        for q,m,d in bar: VIB().play(tr('vibes'),m+up+KEY,(b0+j)*4+sw(q),sw(q+d)-sw(q)+.6,v*(1. if q%1==0 else .86),.24,loose=.006,r=.7,cut=5200)
b=0;where={}
for s,c in FORM: where[s]=b;b+=len(c)
for b,bar in enumerate(F):
    w=4//len(bar);sec=[s for s,_ in FORM if where[s]<=b][-1];j=b-where[sec];end=b==N-1;walkin=sec in('A2','B','S','A3')
    for i,(r,c) in enumerate(bar):
        nx=F[b+1][0][0] if b+1<N and i==len(bar)-1 else (bar[i+1][0] if i+1<len(bar) else r);x=b*4+i*w
        if end: UP().play(tr('bass'),r+KEY,x,5,1.1,r=.9);[EP().play(tr('comp'),m+KEY,x+.13*k,5.5,.8,.1,r=1.4,cut=3600) for k,m in enumerate([53]+c+[67])];[VIB().play(tr('vibes'),m+KEY,x+1.2+.3*k,4,.7,.24,r=1.2,cut=5200) for k,m in enumerate((72,76,79,84))];continue
        if walkin:
            R=lo(r);U=lo(nx);steps=[R,U+(1 if U<R else -1)] if w==2 else [R,R+(7 if U>=R and R+7<=46 else -5 if R-5>=30 else 4),R+(5 if U>=R else -2),U+(-1 if U>=R else 1)]
            for q,m in enumerate(steps): UP().play(tr('bass'),m+KEY,x+q,.94,1. if q%2==0 else .9,loose=.005,r=.07)
        else:
            UP().play(tr('bass'),lo(r)+KEY,x,min(w,2)*.96,1.,r=.12)
            if w==4: UP().play(tr('bass'),lo(r)+(7 if lo(r)+7<=45 else -5)+KEY,x+2,1.5,.86,r=.1)
        for q,d in (((0,1.3),(2.5,1.2)) if w==4 and b%2==0 else ((.5,1.2),(3,.8)) if w==4 else ((0,1.5),)):
            for k,m in enumerate(c): EP().play(tr('comp'),m+KEY,x+sw(q)+k*.012,d,.62*(1. if k==len(c)-1 else .84),.18+(k-1.5)*.1,loose=.004,r=.25,cut=3000)
    if end: continue
    if sec in('B','A3','end'): [STR().play(tr('pad'),m+KEY,b*4,4.05,.6,p_,held=True,a=.5,r=.6,cut=2200) for m,p_ in zip(bar[0][1][1:4],(-.5,.1,.5))]
    if sec!='intro':
        [kit('hihatPedal',b*4+q,.34,.3,cut=7500,secs=.16) for q in(1,3)];kit('kick',b*4,.24,secs=.35)
        if walkin: [kit('ride',b*4+sw(q),v,.3,cut=6000,secs=.9) for q,v in((0,.26),(1,.32),(1.5,.17),(2,.26),(3,.32),(3.5,.17))]
        else: kit('crossstick',b*4+3,.16,-.15,cut=4200,secs=.18)
        if walkin and j%4==3: kit('crossstick',b*4+sw(3.5),.14,-.15,cut=4200,secs=.18)
vib([[(0,72,.5),(.5,76,.5),(1,79,1),(2.5,77,.5),(3,76,1)],[(0,74,1),(1.5,70,.5)]],0,.9);sax([PICK],1)
sax(M1,where['A']);vib(ANS,where['A'],.7);sax(M2,where['A2'],1.02);vib([ANS[6]],where['A2']+6,.7);sax(MB,where['B'],1.04);sax([PICK],where['S']+7);vib(SOLO,where['S'],1.);sax(M3,where['A3'],1.06);vib([[],ANS[1],[],[]],where['A3'],.6)
vib([[(0,77,1.5),(2,76,.5),(2.5,72,.5),(3,69,1)]],where['end'],.7);sax([[],[(0,70,1.5),(1.5,69,.5),(2,67,1),(3,64,1)],[(0,69,3.6)]],where['end'],.9)
# --- the desk
LEV=dict(sax=-19.5,vibes=-23.5,comp=-26,bass=-22,drums=-35,pad=-34);WET=dict(sax=-15,vibes=-14,comp=-19,bass=-34,drums=-24,pad=-14)
DESK=dict(sax=(HighpassFilter(110),PeakFilter(420,-1.5,.8),PeakFilter(1500,1.5,.8),PeakFilter(3000,-2.5,1.)),vibes=(HighpassFilter(170),),comp=(HighpassFilter(120),PeakFilter(320,-2,.8)),bass=(HighpassFilter(38),PeakFilter(700,2.5,.8),LowpassFilter(2600)),drums=(HighpassFilter(45),),pad=(HighpassFilter(200),))
def to(x,v): e=np.sqrt(np.convolve((x**2).mean(0),np.ones(13230)/13230,'same'));on=e>e.max()*.1;return x*db(v-20*np.log10(np.sqrt((x[:,on]**2).mean())+1e-9))
mix=0;bus=0
for k,t in T.items(): x=to(fx(t.x,*DESK[k]),LEV[k]);mix=mix+x;bus=bus+x*db(WET[k]+12)
room=fx(bus,HighpassFilter(200),LowpassFilter(3800),Reverb(room_size=.55,damping=.75,wet_level=.33,dry_level=0.,width=1.)) # a smooth room, no hiss of echoes
x=fx(mix+room,HighpassFilter(34),PeakFilter(300,-1.2,.7),LowpassFilter(12000),Compressor(-18,1.4,30,250));x=even(x,-18,.8,6,until=LEN-2);x=even(x,-18,.4,4,until=LEN-2,half=.75);n=int(2.2*SR);e=int((LEN+TAIL)*SR);x=x[:,:e];x[:,-n:]*=np.linspace(1,0,n)**1.4
x=ceiling(x,.9);print(NAME,'%.0f s,'%(x.shape[1]/SR),report(x));save(x,OUT+'/'+NAME+'.mp3')
