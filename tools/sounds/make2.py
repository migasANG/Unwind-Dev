# The newer fishermen's sounds, made from scratch: a parrot, an owl, a tractor beam. Adds them to SAMPLES in src/game.js.
import numpy as np,wave,subprocess,os,base64,re
from scipy.signal import butter,sosfilt,fftconvolve
R=os.path.dirname(os.path.abspath(__file__));SR=44100;rng=np.random.default_rng(23)
def out(name,x,peak,rate='56k'):
    x=x/np.abs(x).max()*peak;p='/tmp/%s.wav'%name;w=wave.open(p,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes());w.close()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',p,'-ac','1','-b:a',rate,'/tmp/%s.mp3'%name],check=True);return base64.b64encode(open('/tmp/%s.mp3'%name,'rb').read()).decode()
def band(x,a,b,o=2):return sosfilt(butter(o,[a/(SR/2),b/(SR/2)],'band',output='sos'),x)
def low(x,a,o=2):return sosfilt(butter(o,a/(SR/2),output='sos'),x)
def fades(x,a,b):
    a,b=int(a*SR),int(b*SR);x=x.copy();x[:a]*=np.linspace(0,1,a);x[-b:]*=np.linspace(1,0,b)**2;return x
def air(x,wet,secs,dark):
    n=int(secs*SR);t=np.arange(n)/SR;ir=low(rng.normal(size=n),dark)*np.exp(-t*5/secs);ir/=np.sqrt((ir**2).sum());y=np.concatenate([x,np.zeros(n)]);y+=wet*fftconvolve(x,ir)[:len(y)] if len(fftconvolve(x,ir))>=len(y) else wet*np.pad(fftconvolve(x,ir),(0,len(y)-len(x)-n+1));return y
S={}
# --- the parrot: a hoarse voice through a small beak. The roughness is a fast flutter of the pitch and the loudness.
def squawk(L,pts,rough,seed):
    n=int(L*SR);t=np.arange(n)/SR;u=t/L;f=np.exp(np.interp(u,[p[0] for p in pts],np.log([p[1] for p in pts])));f*=1+rough*np.sin(2*np.pi*78*t+seed)+.02*low(rng.normal(size=n),180)/.06;ph=2*np.pi*np.cumsum(f)/SR;y=np.zeros(n)
    for h in range(1,14):
        fh=f*h;y+=np.sin(ph*h+h*seed)*(np.exp(-((fh-1700)/520.)**2)+.8*np.exp(-((fh-2900)/600.)**2)+.35*np.exp(-((fh-4600)/900.)**2)+.12)/h**.35
    y=y/np.abs(y).max()+band(rng.normal(size=n),1500,5200)*.35;y*=1-.42*(.5+.5*np.sin(2*np.pi*78*t+seed+1));return np.tanh(y*1.5)*np.interp(u,[0,.05,.25,.75,1],[0,1,.85,.7,0])
x=np.zeros(int(1.75*SR))
for at,s in [(0,squawk(.34,[(0,620),(.2,980),(.6,860),(1,520)],.09,1.)),(.46,squawk(.24,[(0,700),(.3,1080),(1,640)],.08,2.)),(.78,squawk(.62,[(0,560),(.18,1120),(.55,980),(1,430)],.11,3.))]:i=int(at*SR);x[i:i+len(s)]+=s
S['squawk']=out('squawk',fades(air(low(x,6500),.16,.5,4000)[:int(1.8*SR)],.003,.3),.85,'64k')
# --- the owl: hoo, hoo-hoo, hoooo, soft and round, with a little breath
def hoo(L,f0,f1,v):
    n=int(L*SR);t=np.arange(n)/SR;u=t/L;f=np.interp(u,[0,.18,1],[f0*.92,f0,f1])*(1+.007*np.sin(2*np.pi*5.2*t)*np.clip(u*3-1,0,1));ph=2*np.pi*np.cumsum(f)/SR;y=np.sin(ph)+.16*np.sin(2*ph+.4)+.07*np.sin(3*ph)+band(rng.normal(size=n),300,900)*.05;return v*y*np.sin(np.pi*np.clip(u,0,1)**.62)**1.1
x=np.zeros(int(2.3*SR))
for at,s in [(0,hoo(.34,392,370,.8)),(.5,hoo(.17,400,392,.6)),(.72,hoo(.2,400,385,.65)),(1.02,hoo(.95,415,345,1))]:i=int(at*SR);x[i:i+len(s)]+=s
S['hoot']=out('hoot',fades(air(x,.4,1.2,1800)[:int(2.9*SR)],.004,.7),.85,'48k')
# --- the beam: a wobbling theremin over a warm hum, up as it lifts, held, and down as it lets go
n=int(4.6*SR);t=np.arange(n)/SR;en=np.interp(t,[0,.5,3.2,3.9,4.6],[0,1,.9,.35,0]);g=np.exp(np.interp(t,[0,.5,2.6,3.1,3.35,4.4],np.log([220,330,659,622,659,185])))*(1+.022*np.sin(2*np.pi*6.1*t));ph=2*np.pi*np.cumsum(g)/SR
y=.55*(np.sin(ph)+.22*np.sin(2*ph)+.08*np.sin(3*ph))*np.interp(t,[0,.4,3.2,4.2,4.6],[0,1,.9,.4,0]);w=.62+.38*np.sin(2*np.pi*np.cumsum(np.interp(t,[0,2.6,4.6],[5,11,5]))/SR)
for f,a in [(82.4,.6),(123.5,.4),(164.8,.35),(247.2,.18)]:y+=a*np.sin(2*np.pi*f*t+rng.uniform(0,6)+.8*np.sin(2*np.pi*.7*t))*en*w
for i,(w0,f) in enumerate([(.3,1318.5),(.75,1568),(1.2,1975.5),(1.65,1568),(2.1,1975.5),(2.5,2637)]):k=int(w0*SR);q=t[:n-k];y[k:]+=.14*np.sin(2*np.pi*f*q+1.4*np.sin(2*np.pi*f*1.5*q)*np.exp(-q*9))*np.exp(-q*6)
S['ufo']=out('ufo',fades(air(low(y,5200),.3,1.1,2600)[:int(5.2*SR)],.004,.8),.85,'48k')
p=R+'/../../src/game.js';s=open(p).read()
for k,v in S.items():s=re.sub(r"\n    %s: '[^']*',"%k,'',s);s=s.replace("\n    shot: '","\n    %s: '%s',\n    shot: '"%(k,v),1)
open(p,'w').write(s);print({k:len(v) for k,v in S.items()})
