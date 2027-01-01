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
# --- the spirits: a dark gong, a far choir that swells and turns, and glass bells falling through it (no breath or whispers: they sounded like wind)
n=int(5.0*SR);t=np.arange(n)/SR;y=np.zeros(n)
for f,a,dc in [(73.4,1,2.6),(110.6,.55,2.2),(173.9,.4,1.8),(241,.25,1.3),(329,.16,.9),(447,.1,.6)]:y+=.55*a*np.sin(2*np.pi*f*t+rng.uniform(0,6))*np.exp(-t/dc)*np.minimum(1,t*60)
def voice(f0,f1,a,b,amp,glide=.5):
    v=np.zeros(n);env=np.interp(t,[a,a+.9,b-1.1,b],[0,1,.8,0])**1.4
    for _ in range(5):
        f=np.interp(t,[a+(b-a)*glide-.25,a+(b-a)*glide+.25],[f0,f1])*2**(rng.normal(0,7)/1200)*(1+.006*np.sin(2*np.pi*rng.uniform(4.2,5.6)*t+rng.uniform(0,6)));ph=2*np.pi*np.cumsum(f)/SR+rng.uniform(0,6)
        for h in range(1,9):
            fh=f*h;v+=np.sin(ph*h)/h*(np.exp(-((fh-360)/170.)**2)+.5*np.exp(-((fh-820)/210.)**2)+.12*np.exp(-((fh-2600)/500.)**2))
    return amp*v*env/5
# D minor with its ninth, sinking to B flat and back up into the open fifth
for v in [(146.8,146.8,.15,4.9,.9),(220,233.1,.3,4.9,.95),(329.6,293.7,.45,4.8,.9),(440,466.2,.6,4.7,.75),(698.5,587.3,.9,4.6,.5)]:y+=1.15*voice(*v)
g=np.interp(t,[.6,1.6,2.6,3.6,4.4],[587,880,784,1046,698]);ph=2*np.pi*np.cumsum(g*(1+.012*np.sin(2*np.pi*5.4*t)))/SR;y+=.16*(np.sin(ph)+.2*np.sin(2*ph))*np.interp(t,[.6,1.5,3.6,4.5],[0,1,.8,0])
for i,(w0,f) in enumerate(zip([.45,.7,.95,1.35,1.6,2.0,2.3,2.7,3.05,3.45],[1760,1396.9,1174.7,1864.7,1396.9,1174.7,2093,1760,1396.9,1174.7])):
    k=int(w0*SR);q=t[:n-k]
    for r,a,dc in [(1,1,.9),(2.76,.45,.45),(5.4,.2,.2)]:y[k:]+=.17*a*np.sin(2*np.pi*f*r*q)*np.exp(-q/dc)*np.minimum(1,q*400)
# Its room: not a hiss of echoes but a dozen clear, darker ones that melt into each other.
def hall(x,wet,secs):
    y=np.concatenate([x,np.zeros(int(secs*SR))]);v=low(y,2600);tail=np.zeros(len(y))
    for d,g in [(.0297,.83),(.0371,.81),(.0411,.80),(.0437,.79),(.0533,.77),(.0617,.75)]:
        k=int(d*SR);w=v.copy()
        for i in range(k,len(w),k):w[i:i+k]+=g*w[i-k:i-k+len(w[i:i+k])]
        tail+=w
    for d in (.0051,.0123):
        k=int(d*SR);w=np.zeros(len(tail));g=.6
        for i in range(0,len(w),k):
            m=len(w[i:i+k]);w[i:i+m]=-g*tail[i:i+m]+(tail[i-k:i-k+m]+g*w[i-k:i-k+m] if i else 0)
        tail=w
    return y+wet*low(tail,2400)/6
S['spirits']=out('spirits',fades(np.tanh(low(hall(y,.34,2.4)[:int(5.9*SR)],7000)*.6)/.6,.004,1.2),.92,'96k')
import sys
p=R+'/../../src/game.js';s=open(p).read()
if len(sys.argv)>1:   # only some of them: python3 make.py spirits
    for k in sys.argv[1:]:s=re.sub(r"\b%s: '[A-Za-z0-9+/=]*'"%k,lambda _:"%s: '%s'"%(k,S[k]),s)
else:s=re.sub(r"  var SAMPLES = \{[\s\S]*?\n?\s*shot: '","  var SAMPLES = { "+",\n    ".join("%s: '%s'"%kv for kv in S.items())+",\n    shot: '",s,count=1)
open(p,'w').write(s);print({k:len(v) for k,v in S.items()})
