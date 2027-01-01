# The Night Ferryman's theme: a boat song in D minor for the few seconds he is awake. A harp rocks the boat, a cello and a far voice share the tune, a choir and low
# strings lie under it, a bell marks the crossing, and glass answers from above.   python3 tools/sounds/ferryman.py <samples folder> <out.wav> [--game]
from band import *
import base64
tempo(262,24,2.6,6);seed(21) # one beat is an eighth; six of them rock the boat once
K={}
def P(w,**k):
    if w not in K: K[w]=Player(w,**k)
    return K[w]
T={}
def tr(k): return T.setdefault(k,Track(2))
HARP=lambda:P('gm:046');CEL=lambda:P('cello') if 0 else P('gm:042',win=(.25,1.2));OOH=lambda:P('gm:053',win=(.3,1.4));AAH=lambda:P('gm:052',win=(.3,1.4));LOW=lambda:P('gm:049',win=(.3,1.4));CB=lambda:P('gm:043',win=(.2,1.));BELL=lambda:P('gm:014',win=(.02,.8));GLS=lambda:P('gm:008');MB=lambda:P('gm:010');TMP=lambda:P('gm:047');HRN=lambda:P('gm:060',win=(.2,1.2))
#      harp, rocking                      choir            bass
BARS=[([38,45,50,53,57,62],[50,57,62,65],38),([34,41,50,53,57,62],[50,58,62,65],34),([43,50,55,58,62,67],[55,58,62,64],31),([38,45,50,53,57,62],[50,57,62,65],38)]
for b,(h,c,lo) in enumerate(BARS):
    at=b*6
    if b==2: # two harmonies here: G minor, then A with its leading note
        seq=[43,50,58,45,52,61]
    else: seq=h
    if b<3:
        for i,m in enumerate(seq): HARP().play(tr('harp'),m,at+i,4.5,(1.05,.8,.86,.95,.82,.9)[i],-.25+.08*i,r=.5)
        for i,m in enumerate((seq[3]+12,seq[4]+12,seq[5]+12)): HARP().play(tr('harp'),m,at+3.5+i,3.5,.5,.3,r=.5)
    else:
        for i,m in enumerate([38,45,50,53,57,62,65,69,74]): HARP().play(tr('harp'),m,at+i*.42,8,.95-.03*i,-.3+.07*i,r=1.2)
    halves=[(c,0,6.2)] if b!=2 else [([55,58,62,67],0,3.1),([57,61,64,67],3,3.2)]
    for ch,a,d in halves:
        for i,m in enumerate(ch): AAH().play(tr('choir'),m,at+a,d,.8,(-.5,-.15,.2,.5)[i],loose=.01,held=True,a=.16 if at+a else .3,r=.35 if b<3 else 1.5,cut=3000);LOW().play(tr('strings'),m-(12 if i==0 else 0),at+a,d,.8,(.4,.1,-.2,-.5)[i],loose=.01,held=True,a=.12,r=.35 if b<3 else 1.5,cut=2400)
    for m,a,d in ([(lo,0,6)] if b!=2 else [(31,0,3),(33,3,3)]): CB().play(tr('bass'),m,at+a,d,1.,0.,held=True,a=.04,r=.25 if b<3 else 1.2)
TUNE=[(0,69,3),(3,74,2),(5,76,1),(6,77,3),(9,76,1),(10,74,2),(12,70,2),(14,74,1),(15,73,2),(17,76,1),(18,74,6.5)]
for a,m,d in TUNE:
    end=a>=18
    CEL().play(tr('cello'),m-12,a,d+.05,1.,-.12,early=.03,held=True,a=.05,r=.16 if not end else 1.3,vib=17,late=.18,scoop=18 if a else 0,swell=.2)
    OOH().play(tr('voice'),m,a,d+.06,.95,.15,early=.02,held=True,a=.07,r=.2 if not end else 1.5,vib=13,late=.22,scoop=25,swell=.25)
HRN().play(tr('horn'),65,18,6,.8,-.3,held=True,a=.12,r=1.3);HRN().play(tr('horn'),62,6,5.6,.7,-.3,held=True,a=.15,r=.4)
for a,m,v in((0,62,1.),(6,58,.55),(12,55,.6),(18,62,.95),(18,50,.7)): BELL().play(tr('bell'),m,a,9,v,.2,r=1.)
for a,m in((1.5,81),(2.5,86),(4.5,88),(7.5,89),(8.5,86),(10.5,81),(13,82),(14.5,86),(16,85),(17,88),(19,86),(20,93),(21,98)): GLS().play(tr('glass'),m,a,5,.8,.45 if a%1 else .3,r=.6);MB().play(tr('glass'),m,a+.02,4,.35,-.4,r=.6)
for a,v in((0,1.),(6,.6),(12,.6),(15,.7),(18,1.)): TMP().play(tr('drum'),38 if a!=6 else 41,a,5,v,0.,r=.6)
for i in range(7): TMP().play(tr('drum'),38,17+i/7,.5,.18+.07*i,0.,r=.1)
LEVEL=dict(harp=-21,choir=-27,strings=-27,bass=-25,cello=-21,voice=-22.5,horn=-30,bell=-26,glass=-29,drum=-29);WET=dict(harp=.3,choir=.5,strings=.4,bass=.1,cello=.4,voice=.55,horn=.5,bell=.5,glass=.6,drum=.35)
mix=0
for k,t in T.items():
    x=t.x;e=np.sqrt(np.convolve((x**2).mean(0),np.ones(13230)/13230,'same'));on=e>e.max()*.1;x=x*db(LEVEL[k]-20*np.log10(np.sqrt((x[:,on]**2).mean())+1e-9));mix=mix+x+air(x,2.1,.025,4200,200)*WET[k]
x=fx(mix,HighpassFilter(38),PeakFilter(320,-2,.7),HighShelfFilter(6500,-1.),Compressor(-20,1.6,25,220));x=x[:,:int(6.9*SR)];n=int(1.5*SR);x[:,-n:]*=np.cos(np.linspace(0,np.pi/2,n))**1.5;x=x*db(-11.5-max(loud(x,.4)[1]));x=ceiling(x,.92)
t,l=loud(x,.25);print('length %.1f s, loudness by half seconds'%(x.shape[1]/SR),[round(v) for v in l[::5]])
save(x,sys.argv[2] if sys.argv[2].endswith('.wav') else '/tmp/ferryman.wav')
if '--game' in sys.argv:
    m=subprocess.run(['ffmpeg','-v','error','-i',sys.argv[2],'-c:a','libmp3lame','-b:a','112k','-f','mp3','-'],capture_output=True,check=True).stdout;p=HERE+'/../../src/game.js';s=open(p).read();s=re.sub(r"\bspirits: '[A-Za-z0-9+/=]*'",lambda _:"spirits: '%s'"%base64.b64encode(m).decode(),s);open(p,'w').write(s);print('in the game:',len(m),'bytes')
