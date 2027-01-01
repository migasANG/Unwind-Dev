# The Night Ferryman's melody, the original one: a far choir that swells and turns, a voice gliding over it, a soft gong and glass bells falling through.
# Cleaned (no breath, no hiss), three semitones lower so that it is in the key of Moonlit Coast and lies on top of it, and with a harp and a cello added.
#   python3 tools/sounds/ferryman.py <samples folder> <out.wav> [--game]
from band import *
import base64
tempo(60,5,1.6,4);seed(21) # one beat is one second
r0=np.random.default_rng(7);KEY=-3;N=int(6.6*SR);t=np.arange(N)/SR;hz=lambda f:f*2**(KEY/12);K={}
def P(w,**k):
    if w not in K: K[w]=Player(w,**k)
    return K[w]
T={}
def tr(k): return T.setdefault(k,Track(2))
def put(k,y,at=0.,pan=0.):
    y=wide(y,pan);x=tr(k).x;i=int(at*SR);n=min(y.shape[1],x.shape[1]-i);x[:,i:i+n]+=y[:,:n]
# --- the gong, rounder than it was: it opens the piece and is gone
put('gong',sum(a*np.sin(2*np.pi*hz(f)*t+r0.uniform(0,6))*np.exp(-t/dc) for f,a,dc in [(73.4*2,1,1.9),(110.6*2,.5,1.5),(173.9*2,.3,1.1),(241*2,.14,.7)])*np.minimum(1,t*50))
# --- the choir: five singers to a part, who all slide to the next chord in the middle
def voice(f0,f1,a,b,amp,pan,glide=.5):
    env=np.interp(t,[a,a+.8,b-1.2,b],[0,1,.85,0])**1.3
    for s in range(6):
        f=hz(np.interp(t,[a+(b-a)*glide-.25,a+(b-a)*glide+.25],[f0,f1]))*2**(r0.normal(0,6)/1200)*(1+.005*np.sin(2*np.pi*r0.uniform(4.2,5.4)*t+r0.uniform(0,6)));ph=2*np.pi*np.cumsum(f)/SR+r0.uniform(0,6);v=0
        for h in range(1,10): fh=f*h;v=v+np.sin(ph*h)/h*(np.exp(-((fh-420)/200.)**2)+.55*np.exp(-((fh-880)/230.)**2)+.10*np.exp(-((fh-2600)/500.)**2))
        put('choir',amp*v*env/6,0,np.clip(pan+r0.uniform(-.35,.35),-1,1))
for v in [(146.8,146.8,.1,5.2,.9,0.),(220,233.1,.25,5.2,.95,-.3),(329.6,293.7,.4,5.1,.9,.3),(440,466.2,.55,5.0,.75,-.15),(698.5,587.3,.85,4.9,.5,.2)]: voice(*v)
# real singers among them
AAH=P('gm:052',win=(.3,1.4));OOH=P('gm:053',win=(.3,1.4))
for m0,m1,a,pan in((57,58,.25,-.4),(64,62,.4,.4),(69,70,.55,-.1)):
    AAH.play(tr('singers'),m0+KEY,a,2.75-a,1.,pan,held=True,a=.35,r=.5,cut=3200);AAH.play(tr('singers'),m1+KEY,2.55,2.3,1.,pan,held=True,a=.35,r=1.,cut=3200)
# --- the melody: D, up to A, G, up to C, and home to F, in one breath
g=hz(np.interp(t,[.6,1.5,1.75,2.5,2.75,3.45,3.75,4.35,4.6],[587.3,880,880,784,784,1046.5,1046.5,698.5,698.5]));ph=2*np.pi*np.cumsum(g*(1+.010*np.clip((t-.9)/.6,0,1)*np.sin(2*np.pi*5.2*t)))/SR
put('tune',(np.sin(ph)+.28*np.sin(2*ph)+.10*np.sin(3*ph)+.04*np.sin(4*ph))*np.interp(t,[.55,1.3,2.,2.6,3.5,4.4,5.3],[0,.9,.8,.9,1,.8,0])**1.1,0,.05)
for m,a,d in((81,1.35,1.2),(79,2.5,1.),(84,3.45,.9),(77,4.3,1.1)): OOH.play(tr('tune2'),m+KEY,a,d,.9,.1,held=True,a=.18,r=.35,vib=12,late=.15,cut=4200)
# --- glass bells, struck glass and a celesta together
CE=P('gm:008')
for i,(a,f) in enumerate(zip([.45,.7,.95,1.35,1.6,2.0,2.3,2.7,3.05,3.45],[1760,1396.9,1174.7,1864.7,1396.9,1174.7,2093,1760,1396.9,1174.7])):
    q=t[:int(2.6*SR)];pan=(-.6,.2,.6,-.3,.5,-.5,.3,-.2,.6,-.4)[i];put('glass',sum(k*np.sin(2*np.pi*hz(f)*r*q)*np.exp(-q/dc) for r,k,dc in [(1,1,.9),(2.76,.22,.35),(5.4,.06,.12)])*np.minimum(1,q*350),a,pan)
    CE.play(tr('celesta'),int(round(69+12*np.log2(f/440)))+KEY,a,1.6,.9,pan,r=.5)
# --- added: a harp that rocks the boat under it, and a cello that answers the melody
H=P('gm:046')
for i,m in enumerate([50,57,62,65,69,74, 46,53,58,62,65,70, 50,57,62,65,69,74]): H.play(tr('harp'),m+KEY+(0 if m>48 else 12),.12+i*.245 if i<12 else .12+12*.245+(i-12)*.17,2.2,(1.,.72,.8,.86,.8,.74)[i%6],-.3+.1*(i%6),r=.6,cut=6000)
C=P('gm:042',win=(.25,1.2))
for m,a,d in((57,1.0,.85),(62,1.85,.75),(58,2.6,.95),(65,3.55,.55),(64,4.1,.35),(62,4.45,1.)): C.play(tr('cello'),m+KEY,a,d,1.,-.15,held=True,a=.09,r=.3 if a<4.4 else 1.,vib=15,late=.2,scoop=14,cut=3200)
LEVEL=dict(gong=-25,choir=-21.5,singers=-25,tune=-21.5,tune2=-27,glass=-23.5,celesta=-26.5,harp=-24,cello=-25);WET=dict(gong=.3,choir=.45,singers=.5,tune=.5,tune2=.55,glass=.5,celesta=.5,harp=.35,cello=.4)
mix=0
for k,tk in T.items():
    x=tk.x;e=np.sqrt(np.convolve((x**2).mean(0),np.ones(13230)/13230,'same'));on=e>e.max()*.1;x=x*db(LEVEL[k]-20*np.log10(np.sqrt((x[:,on]**2).mean())+1e-9));mix=mix+x+air(x,2.,.025,4000,220)*WET[k]
x=fx(mix,HighpassFilter(95),PeakFilter(300,-2,.7),LowpassFilter(9500));x=x[:,:int(6.3*SR)];n=int(1.3*SR);x[:,-n:]*=np.cos(np.linspace(0,np.pi/2,n))**1.5;x=ceiling(x*db(-13-max(loud(x,.4)[1])),.9)
print('length %.1f s, loudness by half seconds'%(x.shape[1]/SR),[round(v) for v in loud(x,.25)[1][::5]]);save(x,sys.argv[2])
if '--game' in sys.argv:
    m=subprocess.run(['ffmpeg','-v','error','-i',sys.argv[2],'-c:a','libmp3lame','-b:a','112k','-f','mp3','-'],capture_output=True,check=True).stdout;p=HERE+'/../../src/game.js';s=open(p).read();s=re.sub(r"\bspirits: '[A-Za-z0-9+/=]*'",lambda _:"spirits: '%s'"%base64.b64encode(m).decode(),s);open(p,'w').write(s);print('in the game:',len(m),'bytes')
