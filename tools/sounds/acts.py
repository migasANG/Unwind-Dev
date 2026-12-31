# What the Coast's people sound like when they are tapped: the pirate and his parrot, the boatman and his dog, and the wizard's spells. Each one is a short
# recording made of real, free (CC0) sounds, laid out on the moments of the animation in src/game.js (anglerAct).
#   python3 tools/sounds/acts.py <samples folder>      writes src/snd/act-*.mp3.   Sources and licences: src/snd/licenses.txt
import sys,os,subprocess,numpy as np
from pedalboard import Pedalboard,Reverb,Compressor,Limiter,HighpassFilter,LowpassFilter,HighShelfFilter,LowShelfFilter,time_stretch
SR=44100;A=sys.argv[1]+'/crowd-src/';G=A+'npm/game-sound-effects/package/public/sounds/';ESC=A+'esc/audio/';VC=A+'si/samples/';OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../src/snd/')
def rd(p,a=0,b=None):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy();assert len(x),p;return x[int(a*SR):int(b*SR) if b else None]
def fade(x,i=.004,o=.05):
    x=x.copy();n=max(1,int(i*SR));x[:n]*=np.linspace(0,1,n);n=min(len(x),max(1,int(o*SR)));x[-n:]*=np.linspace(1,0,n)**1.5;return x
def norm(x,to=.5): return x*(to/np.abs(x).max())
def rate(x,r): return np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x).astype(np.float32) # like a tape at another speed
def bend(x,semi=0,stretch=1.,formants=True): return time_stretch(x[None].astype(np.float32),SR,stretch,pitch_shift_in_semitones=semi,preserve_formants=formants)[0] # pitch and length by themselves
def fx(x,*e): return Pedalboard(list(e))(x[None] if x.ndim==1 else x,SR)[0 if x.ndim==1 else slice(None)]
class Mix:
    def __init__(s,secs): s.d=np.zeros((2,int(secs*SR)),np.float32);s.w=np.zeros_like(s.d)
    def add(s,x,at,vol=1.,pan=0.,wet=.2): # wet: how much of it goes into the air around
        i=int(at*SR);x=x[:max(0,s.d.shape[1]-i)];l,r=np.cos((pan+1)*np.pi/4)*1.414,np.sin((pan+1)*np.pi/4)*1.414;s.d[:,i:i+len(x)]+=np.stack([x*l,x*r])*vol;s.w[:,i:i+len(x)]+=np.stack([x*l,x*r])*vol*wet
    def out(s,name,room=.55,damp=.5,top=.75,lufs=-17.,kb=80):
        w=Pedalboard([HighpassFilter(180),Reverb(room_size=room,damping=damp,wet_level=1.,dry_level=0,width=1.)])(s.w,SR);y=s.d+w[:,:s.d.shape[1]];e=np.array([np.sqrt((y[:,i:i+4410]**2).mean()) for i in range(0,y.shape[1]-4410,2205)]);e=e[e>e.max()*.1];y=y*(10**(lufs/20)/np.sqrt((e**2).mean()));y=Pedalboard([Limiter(threshold_db=-2.5,release_ms=90)])(y,SR);y=y*(.86/max(.86,np.abs(y).max()));n=int(.25*SR);y[:,-n:]*=np.linspace(1,0,n);p=OUT+name+'.mp3'
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','%dk'%kb,'-map_metadata','-1','-id3v2_version','0',p],input=y.T.astype(np.float32).tobytes(),check=True);print(name,os.path.getsize(p)//1024,'KB','peak %.2f'%np.abs(y).max())
rng=np.random.default_rng(4)
def pirate():
    m=Mix(5.4);sq=norm(rd(A+'npm/_storytype_sounds-earshot/package/files/parrot-squawk.mp3'));e=np.abs(sq)>.06;sq=fade(sq[max(0,np.argmax(e)-200):len(sq)-np.argmax(e[::-1])+900],.006,.09)
    # Awk! Awk! Aaaaark! The same macaw, never twice the same way.
    m.add(fade(rate(sq,1.22),.004,.07),.31,.72,-.35,.22);m.add(fade(rate(sq,1.12),.004,.07),.77,.8,-.35,.22);m.add(fade(bend(rate(sq,1.0),0,.66),.004,.16),1.09,1.,-.3,.26)
    flap=norm(rd(G+'opengameart/wing_flap-2.mp3'));
    for i in range(8): m.add(fx(rate(flap,rng.uniform(.9,1.15)),HighpassFilter(250)),.3+i*.262+rng.uniform(-.015,.015),.2*(.7+.3*rng.random()),-.35,.12)
    c=[norm(rd(G+'rpg-audio/handleCoins.mp3')),norm(rd(G+'rpg-audio/handleCoins2.mp3'))]
    for i,t in enumerate((1.86,2.02,2.2,2.36,2.55,2.8,3.05,3.3)): m.add(fade(rate(c[i%2],rng.uniform(.86,1.12)),.002,.08),t,.34 if i<4 else .22,.4,.3)
    # The captain: a big chest, a little gravel, and all the time in the world.
    h=rate(rd(ESC+'3-119459-A-26.wav',1.96,4.05),.88);h=bend(h,-6.2,1.,True);h=fx(h,HighpassFilter(75),LowShelfFilter(220,5),HighShelfFilter(4200,-4),Compressor(-22,3,4,90));m.add(fade(norm(h,.62),.02,.25),2.36,1.,.06,.2);return m.out('act-pirate',.42,.55)
def dog():
    m=Mix(4.);d=[rd(ESC+'3-155312-A-0.wav',2.37,2.93),rd(ESC+'3-155312-A-0.wav',2.9,3.55)]
    a,b=[fx(fade(norm(x),.003,.2),HighpassFilter(140),LowShelfFilter(300,2.5)) for x in d];at=lambda x:np.argmax(np.abs(x)>.18)/SR
    m.add(rate(a,.97),.33-at(a),.95,.25,.1);m.add(rate(b,1.0),1.14-at(b),1.,.25,.1)
    # The boatman finds it very funny, in a low, easy way.
    h=rate(rd(ESC+'3-119459-A-26.wav',0,1.55),.93);h=bend(h,-7,1.,True);h=fx(h,HighpassFilter(80),LowpassFilter(2600),LowShelfFilter(240,4),Compressor(-24,3,4,90));m.add(fade(norm(h,.5),.02,.3),1.5,.62,-.12,.14);return m.out('act-dog',.35,.6)
def wizard():
    m=Mix(7.6);tree=norm(rd(VC+'vcsl-hand-percussion/markTrees_1_1.wav'));N={'C4':60,'E4':64,'Gs4':68,'C5':72,'E5':76,'Gs5':80,'C6':84,'E6':88,'Gs6':92,'C7':96};ch={v:norm(rd(VC+'vcsl-hand-chimes/%s_1.wav'%k),.5) for k,v in N.items()}
    def chime(n): b=min(ch,key=lambda q:abs(q-n));x=rate(ch[b],2**((n-b)/12))[:int(1.9*SR)];return fade(x*np.exp(-np.arange(len(x))/SR/.55),.002,.3)
    harp={}
    import re,glob
    S={'C':0,'Cs':1,'D':2,'Ds':3,'E':4,'F':5,'Fs':6,'G':7,'Gs':8,'A':9,'As':10,'B':11}
    for f in glob.glob(VC+'vcsl-folk-harp/*_1.wav'): q=re.match(r'([A-G]s?)(-?\d)',os.path.basename(f));harp[S[q[1]]+12*(int(q[2])+1)]=norm(rd(f),.5)
    def pluck(n): b=min(harp,key=lambda q:abs(q-n));return fade(rate(harp[b],2**((n-b)/12)),.002,.3)
    # The circle of runes: the bar chimes are stroked upwards, and a harp climbs with them, one string for every rune.
    m.add(fade(rate(tree,1.12),.25,.5),.18,.42,-.3,.5)
    for i,n in enumerate((60,62,64,67,69,71,72,74,76,79,81,84)): m.add(pluck(n),.5+i*.085,.3+.012*i,-.45+i*.07,.45)
    # Every firework: it goes up with a breath of air, opens with a soft, far away boom, rings like a hand chime, and glitters down.
    w=norm(rd(G+'opengameart/whoosh-4.mp3',0,.75));boom=norm(rd(G+'freesound/firework-4.mp3',1.545,3.0));crack=norm(rd(G+'freesound/firework-1.mp3',1.76,2.36))
    for i,(x,t,size) in enumerate(((120,2.0,1),(-62,2.65,.95),(62,3.3,1.05),(150,3.95,1.05),(-78,4.65,.95),(50,4.85,1.5),(156,5.05,.85))):
        p=np.clip(x/220,-.7,.7);up=fade(fx(rate(w[:int(.46*SR)][::-1],.95+.05*i),HighpassFilter(500),LowpassFilter(5200)),.2,.03);m.add(up,t-.44,.3,p*.5,.2)
        b=fx(rate(boom,.72 if size>1.2 else .85+.04*(i%3)),LowpassFilter(1500 if size>1.2 else 1100),HighpassFilter(45));m.add(fade(b,.003,.5),t,.6*size,p*.6,.35)
        for k,n in enumerate([(72,79,84),(76,81,88),(79,84,91),(81,88,93),(76,84,88),(72,79,88,96),(79,84,91)][i]): m.add(chime(n),t+.02+k*.055,.25*(1-.12*k)*min(1.15,size),p+(-.15+.1*k),.4)
        m.add(fade(fx(rate(tree[int(1.1*SR):int(2.3*SR)][::-1],1.25),HighpassFilter(2600)),.05,.7),t+.2,.24*size,p,.45);m.add(fx(rate(crack,1.05),HighpassFilter(2400),LowpassFilter(9000)),t+.4,.3*size,p,.3)
    cym=norm(rd(VC+'vcsl-orchestral-percussion/orchSuspendedCymbal_1_1.wav'));m.add(fade(fx(cym,HighpassFilter(900)),.02,.9),4.84,.16,.1,.4)
    # The owl, and the last of it drifting off.
    o=fx(norm(rd(G+'freesound/owl-2.mp3',.05,2.45)),HighpassFilter(230),LowpassFilter(1500));m.add(fade(norm(o),.02,.25),1.62,.34,-.5,.3);m.add(fade(rate(tree,.94)[::-1],.4,.9),5.55,.2,.2,.6);return m.out('act-wizard',.72,.35,lufs=-18.,kb=96)
if __name__=='__main__':
    for f in ([globals()[n] for n in sys.argv[2:]] or (pirate,dog,wizard)): f()
