# Searchlight (Counter-Snipe): the band. Played here, note by note, from recordings of a real drum kit under several microphones, two different electric
# guitars straight from the pickup, a bass and a tenor sax (all CC0, see src/snd/licenses.txt), through captures of real amplifiers (nam.py; the
# captures are from github.com/pelennor2170/NAM_models, in <samples folder>/amps) and a mixing desk made of pedalboard effects, and saved as a tape: four parts of eight bars (A1 A2 B A3). The quiet parts in between are played live by src/music.js.
#   python3 tools/sounds/searchlight.py <samples folder> <out folder>        add the word pack to write src/snd/searchlight.mp3 and index.json; then rebank
import sys,os,glob,re,json,subprocess,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)) if '__file__' in globals() else 'tools/sounds');import nam
from functools import lru_cache
from scipy.signal import resample_poly,butter,sosfilt,lfilter
from pedalboard import Pedalboard,HighpassFilter,LowpassFilter,PeakFilter,LowShelfFilter,HighShelfFilter,Compressor,Limiter
from pedalboard.io import AudioFile
SRC,OUT=sys.argv[1:3];C=SRC+'/crowd-src/';U=C+'karoryfer.unruly-drums/Samples/';G=C+'karoryfer.black-and-green-guitars/Samples/';I=C+'si/samples/'
SR=44100;BEAT=60/116;S16=BEAT/4;BAR=4*BEAT;TAIL=2.6;PC={'c':0,'db':1,'d':2,'eb':3,'e':4,'f':5,'gb':6,'g':7,'ab':8,'a':9,'bb':10,'b':11}
rng=np.random.default_rng(116)
@lru_cache(None)
def load(p):
    with AudioFile(p) as a: x=a.read(a.frames);r=a.samplerate
    if r!=SR: x=np.stack([resample_poly(c,SR,int(r)) for c in x])
    return x.astype(np.float64)
db=lambda v:10**(v/20)
fx=lambda x,*b:Pedalboard(list(b))(np.atleast_2d(x).astype(np.float32),SR).astype(np.float64)
class Track: # a piece of tape as long as one part
    def __init__(s,ch=2): s.x=np.zeros((ch,int((8*BAR+TAIL)*SR)))
    def put(s,y,t,g=1.,pan=0.):
        y=np.atleast_2d(y);a=max(0,int(round(t*SR)));y=y[:,:s.x.shape[1]-a]
        if s.x.shape[0]==1: s.x[0,a:a+y.shape[1]]+=y.mean(0)*g;return
        l,r=np.cos((pan+1)*np.pi/4)*1.414,np.sin((pan+1)*np.pi/4)*1.414;s.x[0,a:a+y.shape[1]]+=y[0]*g*l;s.x[1,a:a+y.shape[1]]+=y[-1]*g*r
def air(x,rt,pre=.02,top=5000,low=180): # the room they play in: thousands of soft echoes that die away, the high ones first, and not the same ones left and right
    g=np.random.default_rng(int(rt*1000));n=int((rt*1.15+pre)*SR);t=np.arange(n)/SR;out=[]
    for c in (0,1):
        h=np.zeros(n);w=g.normal(0,1,n)
        for lo,hi,k in((low,500,1.),(500,1200,.95),(1200,2600,.8),(2600,top,.55)): h+=sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),w)*10**(-3*t/(rt*k))
        h*=np.clip(t/.018,0,1);h=np.r_[np.zeros(int(pre*SR)),h][:n];h/=np.sqrt((h**2).sum());X=np.atleast_2d(x);m=X.shape[1]+n;y=np.fft.irfft(np.fft.rfft(X[min(c,X.shape[0]-1)],m)*np.fft.rfft(h,m))[:X.shape[1]];out.append(y)
    return np.stack(out)
# ---------------------------------------------------------------- the drummer
last={}
def rr(k,n=4): # never the same recording twice in a row
    v=int(rng.integers(1,n+1));v=v%n+1 if last.get(k)==v else v;last[k]=v;return v
def top(path): return max(int(re.search(r'_vl(\d)',f)[1]) for f in glob.glob(path+'_vl*_rr1.flac'))
@lru_cache(None)
def layers(mic,n): return top(U+mic+'/rr1/'+n)
def rec(mic,n,vl,r): return load(U+'%s/rr%d/%s_vl%d_rr%d.flac'%(mic,r,n,vl,r))
class Kit:
    def __init__(s): s.kick=Track(1);s.snare=Track(1);s.over=Track(2);s.hat=Track(2);s.tom=Track(2);s.choke=[]
    def hit(s,n,step,v,late=0.):
        v=float(np.clip(v*rng.normal(1,.055),.05,1));t=max(0,step*S16+rng.normal(0,.0026)+late)
        if n=='kick':
            l=max(1,round(v*8));r=rr(n);s.kick.put(rec('k20/in','kick_clean',l,r),t,1.25);s.over.put(rec('k20/oh','kick_clean',l,r),t,.42)
        elif n in('snare','rim','ghost'):
            m={'snare':'s14_center','rim':'s14_rimshot','ghost':'s14_center'}[n];L=layers('s14/top',m);l=max(1,round(v*L));r=rr(m);s.snare.put(rec('s14/top',m,l,r),t,1.);s.snare.put(-rec('s14/btm',m,l,r),t,.45)
            s.over.put(rec('s14/ohl',m,l,r),t,.62,-.55);s.over.put(rec('s14/ohr',m,l,r),t,.62,.55)
        elif n in('t1','t2'):
            m='s14_tom_clean';l=max(1,round(v*6));r=rr(m);q={'t1':.86,'t2':.64}[n];f=lambda x:np.stack([np.interp(np.arange(0,x.shape[1]-1,q),np.arange(x.shape[1]),c) for c in x])
            s.tom.put(f(rec('s14/top',m,l,r)),t,1.,-.25 if n=='t1' else .4);s.tom.put(f(rec('s14/ohl',m,l,r)),t,.55,-.6);s.tom.put(f(rec('s14/ohr',m,l,r)),t,.55,.6)
        elif n in('tight','closed','half','loose','open','chik'):
            m='hh_footchik' if n=='chik' else 'hh_%s_shank'%n;l=max(1,round(v*layers('h14/cl',m)));r=rr(m);c,a,b=[rec('h14/'+k,m,l,r) for k in('cl','ohl','ohr')];s.choke.append((t,c,a,b))
        elif n in('ride','bell'):
            m='ride_bow' if n=='ride' else 'ride_bell';l=max(1,round(v*layers('r20/cl',m)));r=rr(m);k=int(3.2*SR);w=np.r_[np.ones(k//2),np.linspace(1,0,k-k//2)**1.5];s.over.put(rec('r20/oh',m,l,r)[:,:k]*w,t,.62,.1);s.over.put(rec('r20/cl',m,l,r)[:,:k]*w,t,.9,.45)
        elif n in('crash','crash2'):
            l=max(1,round(v*5));r=rr('crash');k=int(4.2*SR);w=np.r_[np.ones(k//3),np.linspace(1,0,k-k//3)**1.6];x=rec('c16/oh','cr_edge',l,r)[:,:k]*w;x=x[::-1] if n=='crash2' else x;s.over.put(x,t,1.7);s.over.put(rec('c16/cl','cr_edge',l,r)[:,:k]*w,t,.8,-.5 if n=='crash' else .5)
    def mix(s):
        s.choke.sort(key=lambda q:q[0]) # one hi-hat: the next stroke ends the one before
        for i,(t,c,a,b) in enumerate(s.choke):
            n=c.shape[1];w=np.ones(n)
            if i+1<len(s.choke): e=int((s.choke[i+1][0]-t)*SR);w[min(e,n):]=0;f=min(e,n,int(.012*SR));w[max(0,min(e,n)-f):min(e,n)]=np.linspace(1,0,f)
            s.hat.put(c*w,t,1.,.42);s.hat.put(a*w,t,.55,-.3);s.hat.put(b*w,t,.55,.6)
        k=fx(s.kick.x,HighpassFilter(34),PeakFilter(62,4.5,.9),PeakFilter(330,-6,.8),PeakFilter(3600,6,.8),Compressor(-20,4,6,90),LowpassFilter(9500))
        n=fx(s.snare.x,HighpassFilter(95),PeakFilter(195,3.5,1.),PeakFilter(620,-3.5,1.2),PeakFilter(4800,4,.7),Compressor(-20,3.5,7,110))
        o=fx(s.over.x,HighpassFilter(150),PeakFilter(420,-3,.8),HighShelfFilter(9000,1.5));h=fx(s.hat.x,HighpassFilter(420),HighShelfFilter(8000,-1.5));m=fx(s.tom.x,HighpassFilter(60),PeakFilter(105,5,.9),PeakFilter(420,-5,.8),PeakFilter(3500,4,.8),Compressor(-18,3,8,120))
        d=np.vstack([k,k])*1.15+np.vstack([n,n])*1.05+o*.85+h*.62+m*1.05;return fx(d+air(np.vstack([n,n])*.6+o*.4+m*.7+np.vstack([k,k])*.12,.55,.012,5200)*.22,Compressor(-12,1.7,25,160))
# ---------------------------------------------------------------- the string players
NOTE={}
for g in('green','black'):
    for k in('ord','stac'):
        for f in glob.glob(G+g+'/'+k+'/*.wav'):
            q=re.match(r'(?:twang|staccato)_([a-g]b?)(\d)(?:_(p|mf|f))?_rr(\d)',os.path.basename(f));NOTE.setdefault((g,k,q[3] or 'f'),{}).setdefault(PC[q[1]]+12*int(q[2]),[]).append(f)
def onset(x): p=np.abs(x);return max(0,int(np.argmax(p>p.max()*.08))-60)
@lru_cache(None)
def off(f,m,a=.2): # how far a recording is from its name, in half tones (only small differences are believed)
    x=load(f).mean(0);x=x[onset(x):];x=x[int(a*SR):int(a*SR)+16384];x=x-x.mean();n=len(x)
    if n<6000: return off(f,m,.06) if a>.1 else 0.
    F=np.fft.irfft(np.abs(np.fft.rfft(x,2*n))**2)[:n];F/=np.arange(n,0,-1);w=SR/(440*2**((m-69)/12));lo,hi=int(w/1.045),int(w*1.045)+2;i=lo+int(np.argmax(F[lo:hi]))
    if i in(lo,hi-1) or F[i]<.5*F[0]: return 0.
    d=(F[i-1]-F[i+1])/(2*(F[i-1]-2*F[i]+F[i+1]));return float(12*np.log2(w/(i+d)))
def pluck(track,g,k,m,step,dur,v,dyn='f',scoop=0.,vib=0.,late=0.,bend=None,rel=.03,det=0.,exact=None):
    # one string: m midi, dur in sixteenths; scoop: cents it is pushed up from; vib: cents; bend: [(sixteenths after the start, half tones)]
    d=NOTE[(g,k,dyn if k=='ord' else 'f')];b=min(d,key=lambda q:(abs(q-m),q));fl=d[b][(rr((g,k,b),len(d[b]))-1)];x=load(fl)[0];x=x[onset(x):];n=int((dur*S16+rel)*SR);t=np.arange(n)/SR
    c=np.full(n,(m-b-(off(fl,b) if k=='ord' else 0))*100+det+rng.normal(0,.7))
    if scoop: c-=scoop*np.exp(-t/.035)
    if vib: c+=vib*np.clip((t-.22)/.3,0,1)*np.sin(2*np.pi*5.3*t+rng.uniform(0,.6))
    if bend: c+=100*np.interp(t/S16,[q[0] for q in bend],[q[1] for q in bend])
    p=np.cumsum(2**(c/1200));y=np.interp(p,np.arange(len(x)),x,right=0.);f=int(rel*SR);y[-f:]*=np.linspace(1,0,f);y[:40]*=np.linspace(0,1,40);r=np.sqrt((y[:int(.09*SR)]**2).mean())+1e-9
    track.put(y/r*.1*v*rng.normal(1,.04),max(0,step*S16+rng.normal(0,.0016)+late) if exact is None else exact)
AMPS=SRC+'/amps/pelennor2170_NAM_models/';HEAD={}
def amp(x,which,gain): # through a real amplifier and its loudspeaker
    f={'left':'Phillipe P Bug6262-Crunch-NoDrive-Cab-ESR0,004','right':'Phillipe P Bug333-Crunch-NoDrive-Cab-ESR0,005','lead':'Phillipe P Bug1990-Lead-NoDrive-Cab-ESR0,011','clean':'Phillipe P JVM-CL-GR-NoDrive-Cab-ESR0,007','warm':'Phillipe P Bug333-Clean-Cab-ESR0,007'}[which]
    A=HEAD.setdefault(which,None) or nam.Amp(AMPS+f+'.nam');HEAD[which]=A;return A(np.r_[x*gain,np.zeros(400)])[:len(x)]
def sing(T,L,v,late=0.,vb=22,g='green'):
    # A tune the way a guitarist plays it: small steps are hammered on and pulled off without picking again, long notes are pushed up to from below and sing.
    # L: [(step, midi, sixteenths)], one after the other.
    i=0
    while i<len(L):
        j=i+1
        while j<len(L) and j-i<3 and abs(L[j][1]-L[j-1][1])<=3 and abs(L[j-1][0]+L[j-1][2]-L[j][0])<.2 and L[j-1][2]<=4.1 and (L[j][0]%4!=0 or L[j][2]<3): j+=1
        G=L[i:j];st=G[0][0];tot=G[-1][0]+G[-1][2]-st;d=NOTE[(g,'ord','f')];m0=G[0][1];b=min(d,key=lambda q:(abs(q-m0),q));fl=d[b][rr((g,'ord',b),len(d[b]))-1];x=load(fl)[0];x=x[onset(x):];cut=.94 if G[-1][2]>3 else .88;n=int((tot*S16*cut+.06)*SR);t=np.arange(n)/SR
        c=np.zeros(n);am=np.ones(n)
        for k,(q,m,dd) in enumerate(G):
            w=(q-st)*S16;up=np.clip((t-w)/.016,0,1);prev=G[k-1][1] if k else m;c+=(m-prev)*100*up*up*(3-2*up);am+=np.where(t>w,(.35 if k else 0)*np.exp(-(t-w)/.06),0)
            if dd>3.4:
                if k==0 and q%4==2: c+=np.where(t<.2,-200*(1-np.clip((t-.05)/.13,0,1)**.8),0)*(t<.2)
                elif k==0: c-=40*np.exp(-t/.04)
                z=np.clip((t-w-.26)/.35,0,1);c+=vb*z*np.sin(2*np.pi*5.1*(t-w)+.3*np.sin(t*2))
        c+=(m0-b-off(fl,b))*100;y=np.interp(np.cumsum(2**(c/1200)),np.arange(len(x)),x,right=0.);f=int(.06*SR);y[-f:]*=np.linspace(1,0,f)**1.5;y[:40]*=np.linspace(0,1,40);ref=np.sqrt((y[:int(.09*SR)]**2).mean())+1e-9;y=y/ref*am
        e=np.sqrt(np.maximum(np.convolve(y**2,np.ones(2205)/2205,'same'),1e-6));y=y*(np.maximum(e,.05)**-.35);T.put(y*.1*v*rng.normal(1,.03),max(0,st*S16+late+rng.normal(0,.003)));i=j
def chord5(L,Rr,R,step,dur,v,top8=True): # a power chord: root, fifth and octave, struck together by both players
    for T,g,pan in((L,'green',0),(Rr,'black',1)):
        lt=rng.normal(0,.0035)
        for i,m in enumerate([R,R+7,R+12][:3 if top8 else 2]): pluck(T,g,'ord',m,step,dur,v*(1,.86,.62)[i],'f',late=lt+i*.0025,rel=.05,det=(-2.5,2.5)[pan])
def chug(L,Rr,R,step,v,dur=.8): # the side of the hand on the strings
    for T,g in((L,'green'),(Rr,'black')):
        for i,m in enumerate([R,R+7]):
            K=Track(1);K.x=np.zeros((1,int(.32*SR)));pluck(K,g,'stac',m,0,dur,v*(1.05,.5)[i],rel=.035,exact=0);y=fx(K.x,LowpassFilter(1500),PeakFilter(125,4,1.))[0];T.put(y,max(0,step*S16+rng.normal(0,.0028)))
BASS={}
for f in glob.glob(I+'growlybass/*.wav'): q=re.match(r'([A-G]s?)(\d)_(\d)',os.path.basename(f));BASS.setdefault({'C':0,'Cs':1,'D':2,'Ds':3,'E':4,'F':5,'Fs':6,'G':7,'Gs':8,'A':9,'As':10,'B':11}[q[1]]+12*(int(q[2])+1),[]).append(f)
SAX={{'C':0,'E':4,'Gs':8}[re.match(r'([A-G]s?)',os.path.basename(f))[1]]+12*(int(re.search(r'(\d)_',os.path.basename(f))[1])+1):f for f in glob.glob(I+'vcsl-tenor-sax/*.wav')}
def bass(T,m,step,dur,v):
    b=min(BASS,key=lambda q:abs(q-m));fl=BASS[b][rr(('b',b),len(BASS[b]))-1];x=load(fl).mean(0);x=x[onset(x):];n=int((dur*S16+.04)*SR);y=np.interp(np.arange(n)*2**((m-b-off(fl,b))/12),np.arange(len(x)),x,right=0.);y[-int(.04*SR):]*=np.linspace(1,0,int(.04*SR));y[:50]*=np.linspace(0,1,50);r=np.sqrt((y[:int(.15*SR)]**2).mean())+1e-9;T.put(y/r*.1*v*rng.normal(1,.03),max(0,step*S16+rng.normal(.002,.003)))
def sax(T,m,step,dur,v): # breath first, then the note; it leans into the long ones
    b=min(SAX,key=lambda q:abs(q-m));x=load(SAX[b]).mean(0);x=x[onset(x):];n=int((dur*S16+.09)*SR);t=np.arange(n)/SR;long=dur>3.4;c=np.full(n,(m-b)*100.)-(45 if long else 18)*np.exp(-t/.05)+(15 if long else 0)*np.clip((t-.3)/.35,0,1)*np.sin(2*np.pi*5.1*t)-25*np.clip((t-(n/SR-.09))/.09,0,1)
    y=np.interp(np.cumsum(2**(c/1200)),np.arange(len(x)),x,right=0.);e=np.clip(t/.025,0,1)*(1-(.28*np.exp(-((t-.22)/.13)**2) if long else 0))*np.clip((n/SR-t)/.09,0,1);r=np.sqrt((y[int(.05*SR):int(.3*SR)]**2).mean())+1e-9;T.put(y/r*.1*v*e,max(0,step*S16+rng.normal(.006,.006)))
# ---------------------------------------------------------------- the song (the same tune and chords as in src/music.js)
CA=[[38,53,60,64],[38,53,60,64],[43,53,59,64],[38,53,60,64],[46,57,62,65],[45,55,61,64],[38,53,60,64],[45,55,61,64]]
MA=[[[.5,69],[1,72],[1.5,74],[2.5,72]],[[0,69],[1.5,67],[2,65]],[[.5,67],[1,71],[1.5,74],[2.5,77]],[[0,74],[2,72],[2.5,69]],[[.5,74],[1,77],[1.5,79],[2.5,77]],[[0,76],[1.5,73],[2,69]],[[0,74],[.5,72],[1,69],[1.5,68],[2,67],[2.5,65]],[[0,62]]]
CB=[[43,53,58,62],[38,53,60,64],[39,55,58,62],[45,55,61,64],[43,53,58,62],[38,53,60,64],[46,57,62,65],[45,55,61,64]]
MB=[[[0,70],[1.5,69],[2,67]],[[0,69],[1.5,67],[2,65]],[[0,67],[1,70],[2,74]],[[0,73],[2,69]],[[0,74],[1.5,72],[2,70]],[[0,69],[1.5,72],[2,74]],[[0,77],[1.5,74],[2,70]],[[0,69],[1,73],[2,76]]]
def notes(M): # (bar, step, midi, length in sixteenths)
    return [(k,n[0]*4,n[1],min(8,((b[i+1][0] if i+1<len(b) else 4)-n[0])*4)) for k,b in enumerate(M) for i,n in enumerate(b)]
def below(m,c): # the second lead guitar: a third under the first, in the scale of the moment
    s=sorted({2,4,5,7,9,11 if any(q%12==11 for q in c) else 10,1 if any(q%12==1 for q in c) else 0});p=m%12
    if p not in s: return m-3
    j=s.index(p)-2;return m-p+s[j%len(s)]+(12*(j//len(s)))
# The riff: two bars. Open chords (step, half tones up, length), and the hand-muted strokes between them.
RIFF=[([(0,0,4.4),(8,3,2.6),(12,5,1.8),(14,3,1.7)],[6,7,11]),([(0,0,4.4),(10,6,1.8),(12,5,1.8),(14,3,1.7)],[6,7,8])]
FLAT=[([(0,0,4.6),(8,0,2.6),(12,0,3.4)],[6,7]),([(0,0,4.6),(8,0,2.6),(12,-2,1.8),(14,0,1.7)],[6,7])] # where the harmony leaves home, the riff stays on its chord
def part(name):
    A=name[0]=='A';ch=CA if A else CB;D=Kit();L,Rr=Track(1),Track(1);B=Track(1);ld,l2=Track(1),Track(1);cl=Track(2);sx=Track(1);H=D.hit;end=name=='A3'
    for k in range(8):
        o=k*16;R=ch[k][0];odd=k%2;home=R in(38,43);sh=(RIFF if home else FLAT)[odd]
        if end and k==7: # the last bar: everybody together, and let it ring
            for q,m,d in((0,38,1.8),(2,41,1.8),(4,43,3.4),(8,38,26)): chord5(L,Rr,m,o+q,d,1.05);bass(B,m-12,o+q,d,1.1);H('kick',o+q,1.)
            H('crash',o,.8);H('snare',o+2,.8);H('snare',o+6,.9);H('snare',o+7,.6);H('crash',o+8,1.);H('crash2',o+8,.9);H('snare',o+8,.95)
            for q,m,d in((0,74,1.8),(2,77,1.8),(4,79,3.4),(8,74,22)): pluck(ld,'green','ord',m,o+q,d,1.,scoop=60 if d>3 else 15,vib=26 if d>6 else 0,rel=.3);pluck(l2,'green','ord',m-5 if m!=77 else 72,o+q,d,.8,vib=22 if d>6 else 0,rel=.3)
            continue
        if name=='A1': # they hold back: half the speed of the beat, one heavy chord a bar and an answer at the end of it
            chord5(L,Rr,R,o,5.4 if not odd else 7.2,.92);bass(B,R-12,o,5.6,1.)
            for q in((10,11) if not odd else (11,)): chug(L,Rr,R,o+q,.8);bass(B,R-12,o+q,.85,.8)
            if k<7: [chord5(L,Rr,R+u,o+q,1.8,.85) for q,u in(((12,3),(14,5)) if home and not odd else ((12,0),(14,{46:0,45:-2}.get(R,3))))];[bass(B,R-12+u,o+q,1.8,.9) for q,u in(((12,3),(14,5)) if home and not odd else ((12,0),(14,{46:0,45:-2}.get(R,3))))]
            H('crash' if k==0 else 'loose',o,.75 if k==0 else .7);[H('loose' if q%8==0 else 'half',o+q,.62 if q%8==0 else .5) for q in(4,8,12)];[H('closed',o+q,.3) for q in(2,6,10,14)]
            H('kick',o,.95);H('kick',o+(6 if not odd else 3),.6);H('kick',o+10,.8);H('snare',o+8,.88,.007)
            if odd: H('kick',o+14,.55)
            [H('ghost',o+q,.2) for q in((5,13) if not odd else (7,11))]
            if k==3: H('snare',o+14,.5);H('snare',o+15,.7)
            if k==7:
                for q,n,v in((10,'t1',.6),(11,'t1',.7),(12,'t1',.8),(13,'t2',.75),(14,'t2',.9),(15,'snare',.95)): H(n,o+q,v)
        elif A: # all of it: the riff, a backbeat, two lead guitars the last time round
            op,mu=sh;full=name=='A3'
            if k==3: op=[(0,0,4.4),(10,3,1.8),(12,5,1.8),(14,3,1.7)] # the tune holds its A here: keep out of its way
            for q,u,d in op: chord5(L,Rr,R+u,o+q,d,1.);bass(B,R-12+u,o+q,d,1.)
            for i,q in enumerate(mu): chug(L,Rr,R,o+q,.95 if i%2==0 else .8);bass(B,R-12,o+q,.85,.85 if i%2==0 else .7)
            if k in(0,4): H('crash' if k==0 else 'crash2',o,.85)
            cy='bell' if full else 'half';[H(cy if full or q else 'loose',o+q,(.6 if full else .72)*(1 if q%8 else .92)) for q in(0,4,8,12) if not(q==0 and k in(0,4))]
            if full: [H('ride',o+q,.35) for q in(2,6,10,14)];[H('chik',o+q,.5) for q in(4,12)]
            else: [H('closed',o+q,.42) for q in(2,6,10,14)]
            kick=[(0,1.),(6,.8),(7,.6),(10,.85)] if not odd else [(0,1.),(6,.65),(8,.75),(10,.9)]
            if full and k==6: kick=[(0,1.)]+[(q,.75 if q%2==0 else .62) for q in(8,9,10,11,13,14,15)]
            for q,v in kick: H('kick',o+q,v)
            H('snare' ,o+4,.9,.006);H('rim' if full else 'snare',o+12,.97,.006);[H('ghost',o+q,.2) for q in((9,) if odd else (9,15))]
            if k==3 and not full: [H('snare',o+q,v) for q,v in((14,.6),(15,.75))]
            if k==7: # (only the second time through: the third one ends)
                for q,n,v in((8,'snare',.6),(9,'snare',.7),(10,'t1',.8),(11,'t1',.7),(13,'t1',.8),(14,'t2',.9),(15,'t2',.8)): H(n,o+q,v)
        else: # the middle: wide chords that ring, a clean guitar that picks them apart, a ride cymbal and the sax; near the end it gathers itself again
            low=R if R<45 else R-0;chord5(L,Rr,low,o,11.5 if k not in(3,7) else 7.5,.8);bass(B,low-12,o,5.6,.95);bass(B,low-12,o+6,1.8,.8);bass(B,(low+7 if low+7<=46 else low-5)-12,o+8,3.6,.85);nx=ch[(k+1)%8][0] if k<7 else 45;bass(B,(nx-1 if nx>R else nx+1)-12,o+12,1.8,.8);bass(B,low-12,o+14,1.7,.8)
            if k==3: [chug(L,Rr,R,o+q,.8+.03*i) for i,q in enumerate((8,10,11,12,14,15))]
            if k==7: [chug(L,Rr,45,o+q,.72+.04*i) for i,q in enumerate((8,9,10,11,12,13))];chord5(L,Rr,45,o+14,1.8,1.)
            v4=[ch[k][1],ch[k][2],ch[k][3],ch[k][1]+12];
            for i,q in enumerate((0,3,6,8,11,14)):
                m=v4[(0,1,2,3,2,1)[i]];pluck(cl,'green','ord',m,o+q,min(10,16-q+3),.62 if q%8==0 else .5,'mf',rel=.2)
            if k==0: H('crash',o,.6)
            [H('ride',o+q,.62 if q%8==0 else .5) for q in(0,4,8,12)];[H('ride',o+q,.36) for q in(6,14)];[H('chik',o+q,.45) for q in(4,12)]
            H('kick',o,.8);H('kick',o+10,.6);H('rim',o+8,.72,.009);[H('ghost',o+q,.18) for q in((3,13) if odd else (5,11))]
            if odd: H('kick',o+6,.5)
            if k==3: [H('t2',o+q,.45+.05*i) for i,q in enumerate((12,14,15))]
            if k==7: [H('snare',o+q,.3+.07*i) for i,q in enumerate((9,10,11,12,13,14,15))];[H('kick',o+q,.7) for q in(12,14)]
    if name=='A1':
        T1=[(k*16+q,m,d) for k,q,m,d in notes(MA)];sing(cl,T1,1.,.006,10)
        for q,m,d in T1:
            if q%4==0: pluck(cl,'green','ord',m-12,q,d*.98,.4,'mf',rel=.12,late=.012)
        for q,m,d in((6,65,1.6),(8,67,1.8),(10,68,1.6),(12,69,3.8)): sax(sx,m-12,7*16+q,d,.6)
    elif A:
        T1=[(k*16+q,m,d,CA[k]) for k,q,m,d in notes(MA) if not(end and k==7)];sing(ld,[x[:3] for x in T1],1.,.004)
        if name=='A3': sing(l2,[(q,below(m,c),d) for q,m,d,c in T1],.95,.009,18)
        if name=='A2':
            sing(ld,[(7*16+q,m,d) for q,m,d in((4,69,2),(6,72,2),(8,74,4),(12,76,2),(14,73,2))],1.)
    else:
        for k,q,m,d in notes(MB): sax(sx,m,k*16+q,d*.95,1.)
    # ---- the desk
    pk=lambda x:x/(np.abs(x).max()+1e-9);g={'A1':.10,'A2':.2,'B':.08,'A3':.22}[name];gl=fx(amp(pk(L.x[0]),'left',g),HighpassFilter(92),*WALL)[0];gr=fx(amp(pk(Rr.x[0]),'right',g*1.05),HighpassFilter(92),*WALL)[0]
    gl/=np.sqrt((gl**2).mean())+1e-9;gr/=np.sqrt((gr**2).mean())+1e-9;gt=np.vstack([gl+.1*gr,gr+.1*gl])*.1;gt=gt+air(gt,.5,.01,4200)*.09
    low=fx(B.x,HighpassFilter(32),LowpassFilter(300),Compressor(-26,3,12,140))[0];mid=fx(amp(pk(B.x[0]),'warm',.3),HighpassFilter(170),LowpassFilter(2600))[0];bs=low/(np.sqrt((low**2).mean())+1e-9)+.42*mid/(np.sqrt((mid**2).mean())+1e-9)
    side=lambda y,pan:np.vstack([y*(1-pan*.6),y*(1+pan*.6)]);lead=lambda x,pan:side(fx(amp(pk(x),'lead',.16),HighpassFilter(200),PeakFilter(650,5,.7),PeakFilter(1900,-2,1.),PeakFilter(3400,-9,.7),LowpassFilter(5200),Compressor(-20,2,12,160))[0],pan) if np.abs(x).max()>0 else np.zeros((2,len(x)))
    two=name=='A3';le=lead(ld.x[0],-.45 if two else .06)+(lead(l2.x[0],.45)*.86 if two else 0);le=le+air(le,1.7,.045,4200,300)*.24
    neck=fx(cl.x.mean(0),LowpassFilter(1500),LowpassFilter(2600),PeakFilter(480,3,.7))[0];cc=fx(amp(pk(neck),'warm',.22),HighpassFilter(110),PeakFilter(800,3,.7),PeakFilter(3300,-5,.8),LowpassFilter(5500))[0];cc=np.vstack([cc,cc]);cc=cc+air(cc,1.9,.03,4600,220)*(.3 if A else .42)
    s1=fx(sx.x,HighpassFilter(120),PeakFilter(700,1.5,.8),HighShelfFilter(6000,-2),Compressor(-22,2,14,160))[0];s1=side(s1,-.05);s1=s1+air(s1,1.6,.03,4800,220)*.26
    m=dict(drums=D.mix(),bass=np.vstack([bs,bs]),guitars=gt,lead=le,clean=cc,sax=s1);want=LEVEL[name]
    for k in m: m[k]=m[k]*db(want[k]-rms(m[k])) if k in want else m[k]*0
    return m
# How loud each player is, on average over a part (dB).
WALL=[PeakFilter(240,-1.5,.9),PeakFilter(720,3.5,.7),PeakFilter(3300,-7.5,.75),LowpassFilter(6000)] # rounder and less glassy than the microphone heard it
LEVEL={'A1':dict(drums=-19,bass=-22.5,guitars=-24.5,clean=-20,sax=-31),'A2':dict(drums=-18,bass=-22,guitars=-21.5,lead=-20.5),'B':dict(drums=-19.5,bass=-22,guitars=-25.5,clean=-23.5,sax=-19.5),'A3':dict(drums=-17.5,bass=-22,guitars=-21.5,lead=-19.5)}
def rms(x): q=x[:,:int(8*BAR*SR)];return 20*np.log10(np.sqrt((q**2).mean())+1e-9)
def ceiling(x,top=.86): # only the very highest peaks are held back, gently and ahead of time
    from scipy.ndimage import maximum_filter1d,uniform_filter1d
    e=maximum_filter1d(np.abs(x).max(0),int(.006*SR));g=np.minimum(1,top/np.maximum(e,1e-9));k=np.exp(-1/(.09*SR));h=1-lfilter([1-k],[1,-k],1-g);g=uniform_filter1d(np.minimum(g,np.maximum(h,g)),int(.004*SR));return np.clip(x*g,-.98,.98)
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True);done={}
    for n in('A1','A2','B','A3'):
        rng=np.random.default_rng({'A1':7,'A2':21,'B':33,'A3':48}[n]);last.clear();m=part(n);print(n,' '.join('%s %.1f'%(k,rms(v)) for k,v in m.items()));done[n]=sum(m.values())
        if 'stems' in sys.argv: 
            for k,v in m.items():
                with AudioFile('%s/%s-%s.wav'%(OUT,n,k),'w',SR,2) as f: f.write((v*.5).astype(np.float32))
    for n,x in done.items(): # the same desk for all four
        x=fx(x,HighpassFilter(32),PeakFilter(320,-1.5,.7),HighShelfFilter(6500,1.5),Compressor(-13,1.4,35,220));k=int(.9*SR);w=np.ones(x.shape[1]);w[-k:]=np.linspace(1,0,k)**1.5;x=x*w;done[n]=x
    peak=max(np.sqrt((x[:,:int(8*BAR*SR)]**2).mean()) for x in done.values())
    for n,x in done.items():
        x=ceiling(x/peak*.1);print(n,'level %.1f peak %.2f'%(rms(x),np.abs(x).max()))
        with AudioFile('%s/%s.wav'%(OUT,n),'w',SR,2,bit_depth=16) as f: f.write(x.astype(np.float32))
    if 'pack' in sys.argv:
        D=os.path.dirname(os.path.abspath(__file__))+'/../../src/snd/';idx=json.load(open(D+'index.json'));blob=b'';idx['searchlight']=[]
        for n in('A1','A2','B','A3'):
            subprocess.run(['ffmpeg','-v','error','-y','-i','%s/%s.wav'%(OUT,n),'-c:a','libmp3lame','-b:a','128k','-joint_stereo','1','-map_metadata','-1','-id3v2_version','0','/tmp/tape.mp3'],check=True);d=open('/tmp/tape.mp3','rb').read();blob+=d;idx['searchlight'].append([n,len(d)])
        for old in('power','drive','ebass'): idx.pop(old,None) # the instruments that the tape has replaced
        open(D+'searchlight.mp3','wb').write(blob);json.dump(idx,open(D+'index.json','w'));print('searchlight.mp3',len(blob)//1024,'KB')
