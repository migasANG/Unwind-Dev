# The Night Ferryman's melody, the original one: a soft gong, a voice that glides from note to note (D, up to A, G, up to C, home to F), glass bells falling through, and a far choir.
# Here the gliding voice leads: a singing saw with a bowed glass and a cello under it, all three sliding together. The choir stays far behind, dark and without breath.
# Three semitones lower than the first one, so that it is in the key of Moonlit Coast and lies on top of it.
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
        f=hz(np.interp(t,[a+(b-a)*glide-.25,a+(b-a)*glide+.25],[f0,f1]))*2**(r0.normal(0,3)/1200)*(1+.005*np.sin(2*np.pi*r0.uniform(4.2,5.4)*t+r0.uniform(0,6)));ph=2*np.pi*np.cumsum(f)/SR+r0.uniform(0,6);v=0
        for h in range(1,10): fh=f*h;v=v+np.sin(ph*h)/h*(np.exp(-((fh-420)/200.)**2)+.30*np.exp(-((fh-820)/200.)**2))
        put('choir',amp*v*env/6,0,np.clip(pan+r0.uniform(-.35,.35),-1,1))
for v in [(146.8,146.8,.1,5.2,.9,0.),(220,233.1,.25,5.2,.95,-.3),(329.6,293.7,.4,5.1,.9,.3),(440,466.2,.55,5.0,.75,-.15),(698.5,587.3,.85,4.9,.5,.2)]: voice(*v)
# real singers among them
AAH=P('gm:052',win=(.3,1.4));OOH=P('gm:053',win=(.3,1.4))
for m0,m1,a,pan in((57,58,.25,-.4),(64,62,.4,.4),(69,70,.55,-.1)):
    AAH.play(tr('singers'),m0+KEY,a,2.75-a,1.,pan,held=True,a=.35,r=.5,cut=3200);AAH.play(tr('singers'),m1+KEY,2.55,2.3,1.,pan,held=True,a=.35,r=1.,cut=3200)
# --- the melody: D, up to A, G, up to C, and home to F, in one breath, with a small turn before it comes home
GT=[.50,1.02,1.36,2.20,2.44,3.02,3.34,3.80,3.94,4.10,4.24,4.42,4.64];GF=[587.3,587.3,880,880,784,784,1046.5,1046.5,932.3,932.3,880,880,698.5]
g=hz(2**np.interp(t,GT,np.log2(GF)));trem=np.clip((t-1.5)/.5,0,1);g=g*(1+.0085*np.clip((t-.8)/.5,0,1)*np.sin(2*np.pi*5.3*t+.4*np.sin(2*np.pi*.35*t)));ph=2*np.pi*np.cumsum(g)/SR
swell=np.interp(t,[.42,.72,1.0,1.5,2.2,2.5,3.0,3.45,4.0,4.3,4.75,5.3,6.1],[0,.75,.7,1,.86,.84,.8,1,.9,.84,.95,.7,0])
put('saw',(np.sin(ph)+.34*np.sin(2*ph+.3)+.16*np.sin(3*ph)+.07*np.sin(4*ph)+.03*np.sin(5*ph))*swell,0,.05)          # the singing saw
bow=1+.10*np.sin(2*np.pi*6.1*t);put('bowl',(np.sin(ph/2)+.45*np.sin(ph/2*2.003)+.22*np.sin(ph/2*3.01)+.10*np.sin(ph/2*5.02))*swell*bow,0,-.25)  # bowed glass, an octave under it
C=P('gm:042',win=(.25,1.2))
for m,a,d,sc in((62,.5,.8,0),(69,1.22,1.12,60),(67,2.32,.66,40),(72,3.1,.78,70),(70,3.9,.3,20),(69,4.2,.32,20),(65,4.55,1.1,50)): C.play(tr('cello'),m+KEY,a,d+.08,1.,-.1,held=True,a=.1,r=.22 if a<4.4 else 1.1,vib=16,late=.25,scoop=sc,cut=3000)
# --- glass bells, struck glass and a celesta together
CE=P('gm:008')
for i,(a,f) in enumerate(zip([.45,.7,.95,1.35,1.6,2.0,2.3,2.7,3.05,3.45],[1760,1396.9,1174.7,1864.7,1396.9,1174.7,2093,1760,1396.9,1174.7])):
    q=t[:int(2.6*SR)];pan=(-.6,.2,.6,-.3,.5,-.5,.3,-.2,.6,-.4)[i];put('glass',sum(k*np.sin(2*np.pi*hz(f)*r*q)*np.exp(-q/dc) for r,k,dc in [(1,1,.9),(2.76,.22,.35),(5.4,.06,.12)])*np.minimum(1,q*350),a,pan)
    CE.play(tr('celesta'),int(round(69+12*np.log2(f/440)))+KEY,a,1.6,.9,pan,r=.5)
# --- a harp far down rocks the boat: two notes to a stroke, dark
H=P('gm:046')
for i,m in enumerate((38,45,53,57, 34,46,53,58, 36,48, 38,45,53,62)): H.play(tr('harp'),m+12*(m<36)+KEY,(.12,.62,1.1,1.6,2.3,2.72,3.1,3.5,3.9,4.2,4.5,4.58,4.66,4.74)[i],2.4,(1.,.7,.75,.7)[i%4],-.2+.12*(i%4),r=.7,cut=3600)
LEVEL=dict(gong=-25,choir=-31,singers=-34,saw=-17.5,bowl=-22,cello=-21.5,glass=-27,celesta=-27,harp=-25.5);WET=dict(gong=.3,choir=.3,singers=.3,saw=.34,bowl=.34,cello=.25,glass=.45,celesta=.42,harp=.28)
mix=0
for k,tk in T.items():
    x=tk.x;e=np.sqrt(np.convolve((x**2).mean(0),np.ones(13230)/13230,'same'));on=e>e.max()*.1;x=x*db(LEVEL[k]-20*np.log10(np.sqrt((x[:,on]**2).mean())+1e-9));mix=mix+x+air(x,1.7,.025,3200,240)*WET[k]
x=fx(mix,HighpassFilter(95),PeakFilter(300,-2,.7),LowpassFilter(9500));x=x[:,:int(6.3*SR)];n=int(1.3*SR);x[:,-n:]*=np.cos(np.linspace(0,np.pi/2,n))**1.5;x=ceiling(x*db(-14-max(loud(x,.4)[1])),.8)
print('length %.1f s, loudness by half seconds'%(x.shape[1]/SR),[round(v) for v in loud(x,.25)[1][::5]]);save(x,sys.argv[2])
if '--game' in sys.argv:
    m=subprocess.run(['ffmpeg','-v','error','-i',sys.argv[2],'-c:a','libmp3lame','-b:a','112k','-f','mp3','-'],capture_output=True,check=True).stdout;p=HERE+'/../../src/game.js';s=open(p).read();s=re.sub(r"\bspirits: '[A-Za-z0-9+/=]*'",lambda _:"spirits: '%s'"%base64.b64encode(m).decode(),s);open(p,'w').write(s);print('in the game:',len(m),'bytes')
