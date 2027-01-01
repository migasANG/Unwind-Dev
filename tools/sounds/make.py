# Miguel's dog recording cut into its two barks, and the whale (song, blow, dive) made from scratch.
import numpy as np,wave,subprocess,os,base64,re
from scipy.signal import butter,sosfilt,fftconvolve
R=os.path.dirname(os.path.abspath(__file__));SR=44100;rng=np.random.default_rng(11)
def out(name,x,peak,rate='56k'):
    x=x/np.abs(x).max()*peak;p='/tmp/%s.wav'%name;w=wave.open(p,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes());w.close()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',p,'-ac','1','-b:a',rate,'/tmp/%s.mp3'%name],check=True);return base64.b64encode(open('/tmp/%s.mp3'%name,'rb').read()).decode()
def band(x,a,b,o=2):return sosfilt(butter(o,[a/(SR/2),b/(SR/2)],'band',output='sos'),x)
def low(x,a,o=2):return sosfilt(butter(o,a/(SR/2),output='sos'),x)
def high(x,a,o=2):return sosfilt(butter(o,a/(SR/2),'high',output='sos'),x)
def fades(x,a,b):
    a,b=int(a*SR),int(b*SR);x=x.copy();x[:a]*=np.linspace(0,1,a);x[-b:]*=np.linspace(1,0,b)**2;return x
S={}
# --- the dog: Miguel's recording just as it is, both barks and the air around them. Only the silence at the ends is cut.
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',R+'/dog-barking-twice.wav','-ac','1','/tmp/dog.wav'],check=True)
w=wave.open('/tmp/dog.wav');d=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768.
S['woof']=out('woof',fades(d[int(.02*SR):int(1.45*SR)],.003,.25),.95,'112k')
# --- open water: a long soft tail
def sea(x,wet,secs=1.5,dark=1800):
    n=int(secs*SR);t=np.arange(n)/SR;ir=low(rng.normal(size=n),dark)*np.exp(-t*4.2/secs);ir[:int(.012*SR)]=0;ir/=np.sqrt((ir**2).sum())
    y=np.concatenate([x,np.zeros(n)]);v=fftconvolve(x,ir)[:len(y)];y[:len(v)]+=wet*v;return y
# --- the song: two calls, a rising moan and a falling answer, each a voice with its own slow colour
def call(L,pts,am,seed):
    n=int(L*SR);t=np.arange(n)/SR;u=t/L;f=np.exp(np.interp(u,[p[0] for p in pts],np.log([p[1] for p in pts])));m=int(.09*SR);f=np.convolve(np.pad(f,m//2,'edge'),np.ones(m)/m,'same')[m//2:m//2+n]
    f*=1+.011*np.sin(2*np.pi*4.6*t+seed)*np.clip(u*3,0,1)+.004*np.sin(2*np.pi*7.3*t);ph=2*np.pi*np.cumsum(f)/SR;y=np.zeros(n)
    for h in range(1,12):
        fh=f*h;form=np.exp(-((fh-430-260*np.sin(np.pi*u))/330.)**2)+.55*np.exp(-((fh-1150)/420.)**2)+.35*np.exp(-(fh/260.)**2)
        y+=form/h**.55*np.sin(ph*h+h*seed)
    y+=.5*np.sin(ph*.5)*np.exp(-(f/420)**2)                                   # a hint of growl underneath
    y*=1+am*np.sin(2*np.pi*(11+6*u)*t);br=band(rng.normal(size=n),300,1500)*.02;env=np.sin(np.pi*np.clip(u,0,1)**.7)**.8;return (y/np.abs(y).max()+br)*env
a=call(1.25,[(0,155),(.35,190),(.7,330),(.9,390),(1,360)],.07,1.);b=call(1.15,[(0,470),(.18,520),(.5,330),(.8,215),(1,180)],.05,2.3)
x=np.zeros(int(2.45*SR));x[:len(a)]+=a;p=int(1.22*SR);x[p:p+len(b)]+=.8*b;S['whale']=out('whale',fades(low(sea(x,.3,1.7,1100),3800),.01,.5),.85,'48k')
# --- the blow: a deep breath out through a big chest, then the fountain, then drops falling back
n=int(2.1*SR);t=np.arange(n)/SR;N=rng.normal(size=n)
puff=(band(N,180,620)*1.5+band(N,700,2200)*.8)*np.interp(t,[0,.03,.12,.35,.6,2.1],[0,1,.9,.4,.1,0])+.7*np.sin(2*np.pi*np.cumsum(np.interp(t,[0,.3],[120,62]))/SR)*np.interp(t,[0,.02,.3,2.1],[0,1,0,0])
jet=(band(N,1200,5200)*.75+high(rng.normal(size=n),5000)*.25)*np.interp(t,[0,.06,.2,1.15,1.6,2.1],[0,.3,.75,.6,.18,0])*(1+.25*low(rng.normal(size=n),9)/.012*.35).clip(.4,1.6)
rain=np.zeros(n)
for _ in range(95):
    s=int((.45+1.5*rng.beta(2.2,1.9))*SR);L=int(rng.uniform(.012,.035)*SR)
    if s+L<n:
        q=np.arange(L)/SR;f0=rng.uniform(900,3200);rain[s:s+L]+=rng.uniform(.15,.6)*np.sin(2*np.pi*(f0*q+f0*9*q*q))*np.exp(-q*150)
S['spout']=out('spout',fades(sea(puff+jet+rain*.55,.16,.6,5000)[:int(2.3*SR)],.004,.3),.85,'56k')
# --- into the water: a heavy body, a wash, and bubbles
n=int(1.25*SR);t=np.arange(n)/SR;N=rng.normal(size=n)
th=np.sin(2*np.pi*np.cumsum(np.interp(t,[0,.28],[130,48]))/SR)*np.interp(t,[0,.015,.32,1.25],[0,1,0,0]);wash=(band(N,250,1100)*1.2+band(N,1100,4200)*.7)*np.interp(t,[0,.05,.25,.7,1.25],[0,1,.55,.2,0])
bub=np.zeros(n)
for _ in range(40):
    s=int((.18+.85*rng.random())*SR);L=int(rng.uniform(.03,.07)*SR)
    if s+L<n:q=np.arange(L)/SR;f0=rng.uniform(260,900);bub[s:s+L]+=rng.uniform(.1,.5)*np.sin(2*np.pi*(f0*q+f0*4*q*q))*np.exp(-q*60)*np.minimum(1,q*400)
S['plunge']=out('plunge',fades(sea(th*.8+wash+bub*.6,.2,.6,3500)[:int(1.4*SR)],.004,.3),.85,'56k')
# --- the spirits: the ferryman has a theme of his own now, see ferryman.py
import sys
p=R+'/../../src/game.js';s=open(p).read()
for k in sys.argv[1:] or S:   # all of them, or only some: python3 make.py plunge
    s=re.sub(r"\b%s: '[A-Za-z0-9+/=]*'"%k,lambda _:"%s: '%s'"%(k,S[k]),s)
open(p,'w').write(s);print({k:len(v) for k,v in S.items()})
