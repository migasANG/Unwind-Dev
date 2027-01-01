# The Night Ferryman's sound (A, the original one without its wind, is the one in the game) and the other versions that were tried, all built from the original one (the demo version's: make.py of 0.9.1.45, same seed, so the same gong, choir, gliding tune and bells, note for note).
#   python3 tools/sounds/ferry.py <samples folder> <out folder> [--game]     (--game puts A into src/game.js)
import subprocess,sys,os,re,base64
H=os.path.dirname(os.path.abspath(__file__));src=subprocess.run(['git','-C',H,'show','2d5c271:tools/sounds/make.py'],capture_output=True,text=True,check=True).stdout
# the original, up to its mix, with every part kept by itself
src=src.replace("R=os.path.dirname(os.path.abspath(__file__))","R=%r"%H).split("p=R+'/../../src/game.js'")[0]
src=src.replace("y+=.55*a*np.sin(2*np.pi*f*t+rng","gong+=.55*a*np.sin(2*np.pi*f*t+rng").replace("t=np.arange(n)/SR;y=np.zeros(n)\nfor f,a,dc in [(73.4","t=np.arange(n)/SR;y=np.zeros(n);gong=np.zeros(n);choir=[];bells=np.zeros(n)\nfor f,a,dc in [(73.4")
src=src.replace(":y+=1.15*voice(*v)",":choir.append(1.15*voice(*v))").replace("y+=.16*(np.sin(ph)","tune=.16*(np.sin(ph)").replace("y[k:]+=.17*a","bells[k:]+=.17*a").replace("y+=.1*br*","whisper=.1*br*")
src=src.replace("S['spirits']=","y=gong+sum(choir)+tune+bells+whisper\nS['spirits']=").replace("S['spirits']=out('spirits',","ORIG=(")
i=src.index("ORIG=(");j=src.index("\n",i) if "\n" in src[i:] else len(src);src=src[:i]+"ORIG=fades(np.tanh(low(sea(y,.4,2.4,3200)[:int(5.9*SR)],7000)*.9),.004,1.2)\n"
assert src.count('choir.append')==1 and 'whisper=' in src and src.count('bells[k:]')==1
O={'__name__':'orig'};exec(compile(src,'original','exec'),O)
from band import *
from pedalboard import Reverb
OUT=sys.argv[2];os.makedirs(OUT,exist_ok=True);N=int(6.6*SR);t=np.arange(N)/SR;K={}
def P(w,**k):
    if w not in K: K[w]=Player(w,**k)
    return K[w]
pad=lambda x:np.pad(x,(0,N-len(x)));st=lambda x,p=0.:np.stack([x*np.cos((p+1)*np.pi/4),x*np.sin((p+1)*np.pi/4)])*2**.5
gong=st(pad(O['gong']));CH=[pad(v) for v in O['choir']];tune0=pad(O['tune']);bells0=pad(O['bells'])
rms=lambda x:np.sqrt((x**2).mean()+1e-20)
# a clean room instead of the long tail of noise it had
def room(x,wet,size=.72,damp=.55): return x+wet*Reverb(room_size=size,damping=damp,wet_level=1.,dry_level=0.,width=1.)(fx(x,HighpassFilter(180)).astype(np.float32),SR)
choir=lambda top=3200:fx(sum(st(v,p) for v,p in zip(CH,(0,-.45,.45,-.2,.3))),LowpassFilter(top),LowpassFilter(top))
# the bells one by one across the stereo, as they fall
def bell(soft=1.):
    y=np.zeros((2,N))
    for i,(w0,f) in enumerate(zip([.45,.7,.95,1.35,1.6,2.0,2.3,2.7,3.05,3.45],[1760,1396.9,1174.7,1864.7,1396.9,1174.7,2093,1760,1396.9,1174.7])):
        k=int(w0*SR);q=t[:N-k]
        for r,a,dc in [(1,1,.9),(2.76,.45*soft,.45),(5.4,.2*soft*soft,.2)]:y[:,k:]+=st(.17*a*np.sin(2*np.pi*f*r*q)*np.exp(-q/dc)*np.minimum(1,q*400),(-.5,.2,.55,-.25,.45,-.45,.3,-.15,.5,-.35)[i])
    return y
# the tune as it was: the same five notes and the same glide, D A G C F
g=np.interp(t,[.6,1.6,2.6,3.6,4.4],[587,880,784,1046,698])*(1+.012*np.sin(2*np.pi*5.4*t));ph=2*np.pi*np.cumsum(g)/SR;env=np.interp(t,[.55,1.5,3.6,4.4,5.4],[0,1,.9,.7,0])
def lead(h): return sum(a*np.sin(ph*k) for k,a in h)*env
def sidestep(x,by,depth): e=np.convolve(np.abs(by),np.ones(4410)/4410,'same');e/=e.max();return x*(1-depth*e)
def finish(x,name):
    x=fx(x[:,:int(6.4*SR)],HighpassFilter(45));n=int(1.5*SR);x[:,-n:]*=np.cos(np.linspace(0,np.pi/2,n))**1.5;x=ceiling(x*db(-14.5-max(loud(x,.4)[1])),.85);save(x,'/tmp/_f.wav');subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/_f.wav','-b:a','192k',OUT+'/'+name+'.mp3'],check=True);print(name,'%.1f s'%(x.shape[1]/SR))
# 0: what the demo plays, only brought to the same loudness, to compare with
finish(st(pad(O['ORIG'])[:N]),'Night Ferryman 0 - as in the demo')
# A: the original itself, without the whispers and the hiss
finish(room(gong*.95+choir()+st(tune0)+bell(.8),.30),'Night Ferryman A - cleaned')
if '--game' in sys.argv:
    m=subprocess.run(['ffmpeg','-v','error','-i','/tmp/_f.wav','-c:a','libmp3lame','-b:a','128k','-map_metadata','-1','-f','mp3','-'],capture_output=True,check=True).stdout;p=H+'/../../src/game.js';s=open(p).read();s,k=re.subn(r"\bspirits: '[A-Za-z0-9+/=]*'",lambda _:"spirits: '%s'"%base64.b64encode(m).decode(),s);assert k==1;open(p,'w').write(s);print('in the game:',len(m),'bytes');sys.exit()
# B: the same, and its tune steps forward
T=lead([(1,1),(2,.30),(3,.13),(4,.05)]);b=lambda c,l:gong*.9+sidestep(choir(2600)*c,T,.35)+st(T*l,.05)+bell(.8)*.85
finish(room(b(.72,.50),.30),'Night Ferryman B - tune in front')
# C: B with real players on the same notes: a cello slides with the tune an octave lower, singers join the choir, a harp touches the bells
C=P('gm:042',win=(.25,1.2));A=P('gm:052',win=(.3,1.4));HP=P('gm:046');tk={k:Track(2) for k in('cello','sing','harp')}
for m,a,d,s in((62,.6,.75,0),(69,1.25,1.0,110),(67,2.2,.95,60),(72,3.1,.9,110),(65,4.0,1.3,90)): C.play(tk['cello'],m,a,d,1.,-.15,held=True,a=.16,r=.28 if a<4 else 1.,vib=18,late=.25,scoop=s,cut=2800)
for m0,m1,p in((57,58,-.45),(64,62,.45),(69,70,-.15)): A.play(tk['sing'],m0,.35,2.3,1.,p,held=True,a=.6,r=.5,cut=1900);A.play(tk['sing'],m1,2.45,2.1,1.,p,held=True,a=.4,r=1.1,cut=1900)
for a,m in zip([.45,.7,.95,1.35,1.6,2.0,2.3,2.7,3.05,3.45],[81,77,74,82,77,74,84,81,77,74]): HP.play(tk['harp'],m,a,2.,.8,.3,r=.6,cut=6000)
fit=lambda k,level,ref:tk[k].x[:,:N]*(level*rms(ref)/rms(tk[k].x[:,:N]))
base=b(.6,.44);finish(room(base+fit('cello',.85,st(T*.44))+fit('sing',.42,choir(2600)*.6)+fit('harp',.9,bell(.8)),.30),'Night Ferryman C - with real players')
# D: darker and more like a ghost: the tune on bowed glass, doubled an octave down, the gong deeper, the bells further away
beat=1+.16*np.sin(2*np.pi*3.1*t+1);G=(sum(a*np.sin(ph*k*r) for k,r,a in((1,1,1),(1,1.0035,.7),(2,1.001,.25),(3,1.002,.10)))*.6+.75*np.sin(ph/2)+.25*np.sin(ph/2*3.003))*env*beat
deep=st(pad(sum(a*np.sin(2*np.pi*f*t[:len(O['t'])])*np.exp(-t[:len(O['t'])]/d) for f,a,d in((36.7*2,.8,3.4),(55*2,.35,2.8),(92.5*2,.12,1.6)))*np.minimum(1,t[:len(O['t'])]*30)))*.5
finish(room(gong*.8+deep+sidestep(choir(1900)*.62,G,.3)+st(G*.48,-.05)+room(bell(.5)*.5,.9,.9,.6),.42,.85,.6),'Night Ferryman D - ghostly glass')
