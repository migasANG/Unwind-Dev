# The Night Ferryman's melody: the original tune (D, up to A, G, up to C, home to F), now played out loud by a cello with a harp and a celesta on every note of it,
# over a harp that rocks the boat and a soft bass. Of the old airy choir only a breath is left, far behind. Three semitones lower, so that it is in the key of Moonlit Coast and lies on top of it.
#   python3 tools/sounds/ferryman.py <samples folder> <out.wav> [--game]
from band import *
import base64
tempo(60,5,1.9,4);seed(21) # one beat is one second
KEY=-3;K={}
def P(w,**k):
    if w not in K: K[w]=Player(w,**k)
    return K[w]
T={}
def tr(k): return T.setdefault(k,Track(2))
# --- the tune: [note, when, how long, how strong]
TUNE=[(74,.55,.42,.86),(77,.98,.34,.82),(81,1.33,1.02,1.),(79,2.4,.42,.88),(81,2.83,.3,.84),(84,3.14,.76,1.),(82,3.92,.27,.84),(81,4.2,.27,.8),(77,4.48,1.5,.95)]
C=P('gm:042',win=(.25,1.2));H=P('gm:046');CE=P('gm:008')
for i,(m,a,d,v) in enumerate(TUNE):
    C.play(tr('lead'),m-12+KEY,a,d+.05,v,-.05,held=True,a=.05,r=.14 if a<4.4 else 1.1,vib=17 if d>.6 else 6,late=.22,scoop=16 if i in(0,2,5) else 0,cut=4600)
    H.play(tr('harplead'),m+KEY,a,2.4,v,.12,r=.5,cut=9000);CE.play(tr('celesta'),m+12+KEY,a+.004,1.7,v,.2,r=.4)
# a second cello answers under the long notes
for m,a,d in((65,1.8,.55),(64,2.42,.5),(62,2.95,.9),(64,3.95,.5),(57,4.5,1.4)): C.play(tr('answer'),m-5*0+KEY,a,d,.9,-.4,held=True,a=.08,r=.3 if a<4.4 else 1.1,vib=12,late=.25,cut=2600)
# --- the harp under it: D minor, B flat, C, and D minor again, rolled
B=.2425;ARP=[50,57,62,65,69,65,62,57,62, 46,53,58,62,65,62, 48,55,60]
for i,m in enumerate(ARP): H.play(tr('harp'),m+KEY+(0 if m>48 else 12),.12+i*B,1.9,(1.,.66,.76,.8,.72)[i%5] if i not in(0,9,15) else 1.,-.3+.1*(i%6),r=.5,cut=5200)
for i,m in enumerate((50,57,62,65,69,74)): H.play(tr('harp'),m+KEY,4.48+i*.055,2.2,.95-.04*i,-.25+.1*i,r=.8,cut=5200)
BS=P('gm:032')
for m,a,d in((38,.12,2.0),(34,2.3,1.4),(36,3.76,.66),(38,4.48,1.5)): BS.play(tr('bass'),m+12*(m<36)+KEY+(0 if m>=36 else 0),a,d,1.,0.,r=.35,cut=1400)
# --- what is left of the choir, and three bells of glass
AAH=P('gm:052',win=(.3,1.4))
for m0,m1,pan in((57,58,-.4),(65,62,.4)): AAH.play(tr('choir'),m0+KEY,.3,2.0,1.,pan,held=True,a=.5,r=.5,cut=1800);AAH.play(tr('choir'),m1+KEY,2.35,2.6,1.,pan,held=True,a=.4,r=1.1,cut=1800)
for m,a,pan in((93,1.62,.55),(96,3.45,-.5),(89,4.86,.4)): CE.play(tr('glass'),m+KEY,a,1.5,.8,pan,r=.5)
LEVEL=dict(lead=-16.5,harplead=-18.5,celesta=-23,answer=-25.5,harp=-24,bass=-25,choir=-36,glass=-30);WET=dict(lead=.2,harplead=.22,celesta=.26,answer=.25,harp=.2,bass=.05,choir=.3,glass=.35)
mix=0
for k,tk in T.items():
    x=tk.x;e=np.sqrt(np.convolve((x**2).mean(0),np.ones(13230)/13230,'same'));on=e>e.max()*.1;x=x*db(LEVEL[k]-20*np.log10(np.sqrt((x[:,on]**2).mean())+1e-9));mix=mix+x+air(x,1.3,.02,3800,240)*WET[k]
x=fx(mix,HighpassFilter(75),PeakFilter(300,-1.5,.8),LowpassFilter(11000));x=x[:,:int(6.3*SR)];n=int(1.5*SR);x[:,-n:]*=np.cos(np.linspace(0,np.pi/2,n))**1.5;x=ceiling(x*db(-14-max(loud(x,.4)[1])),.8)
print('length %.1f s, loudness by half seconds'%(x.shape[1]/SR),[round(v) for v in loud(x,.25)[1][::5]]);save(x,sys.argv[2])
if '--game' in sys.argv:
    m=subprocess.run(['ffmpeg','-v','error','-i',sys.argv[2],'-c:a','libmp3lame','-b:a','112k','-f','mp3','-'],capture_output=True,check=True).stdout;p=HERE+'/../../src/game.js';s=open(p).read();s=re.sub(r"\bspirits: '[A-Za-z0-9+/=]*'",lambda _:"spirits: '%s'"%base64.b64encode(m).decode(),s);open(p,'w').write(s);print('in the game:',len(m),'bytes')
