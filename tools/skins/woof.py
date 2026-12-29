import numpy as np,subprocess,sys
from scipy.signal import lfilter,butter
SR=22050;rng=np.random.default_rng(4)
def reson(x,f,bw):
    y=np.zeros_like(x);a=b=0.
    r=np.exp(-np.pi*bw/SR);c=2*r*np.cos(2*np.pi*f/SR);g=(1-r)*np.sqrt(1+r*r-2*r*np.cos(4*np.pi*f/SR))
    for i in range(len(x)):
        v=g[i]*x[i]+c[i]*a-r[i]**2*b;y[i]=v;b=a;a=v
    return y
def bark(L,p):
    n=int(SR*L);t=np.arange(n)/SR;u=t/L
    # pitch jumps up fast and falls: "w-oof"
    f0=np.interp(u,[0,.12,.3,.6,1],[210,430,400,270,150])*p;f0*=1+.035*np.interp(rng.normal(size=60).cumsum()*.25,[-3,3],[-1,1])[np.minimum((u*60).astype(int),59)]
    ph=np.cumsum(f0)/SR;saw=2*(ph%1)-1;pul=np.where((ph%1)<.32,1.,-.45)
    sub=.5+.5*np.sign(np.sin(np.pi*ph));rough=.75+.25*sub                      # every other pulse weaker: the growl in it
    nz=rng.normal(size=n);src=(.6*saw+.5*pul)*rough+nz*np.interp(u,[0,.08,.25,.7,1],[.9,.35,.18,.25,.5])
    F1=np.interp(u,[0,.15,.4,.75,1],[330,820,860,520,340]);F2=np.interp(u,[0,.15,.4,.75,1],[800,1450,1350,950,760]);F3=np.interp(u,[0,.2,1],[2300,2750,2300])
    y=reson(src,F1,np.full(n,130.))*1.+reson(src,F2,np.full(n,180.))*.75+reson(src,F3,np.full(n,320.))*.28
    y+=.25*lfilter(*butter(2,[180/(SR/2),420/(SR/2)],'band'),src)
    env=np.interp(u,[0,.05,.16,.42,.7,1],[0,.8,1,.72,.22,0])**1.15
    y=np.tanh(y/np.abs(y).max()*2.3)*env
    y[:int(.004*SR)]*=np.linspace(0,1,int(.004*SR));return y
out=np.concatenate([bark(.21,1.),np.zeros(int(.03*SR))])
# the room it is in: a short, soft tail over the water
tail=np.zeros(len(out)+int(.18*SR));tail[:len(out)]=out
for d,g in [(.031,.16),(.047,.12),(.071,.08),(.103,.05)]:
    k=int(d*SR);tail[k:k+len(out)]+=out*g
tail/=np.abs(tail).max()*1.05
import wave
w=wave.open('/tmp/woof.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((tail*32000).astype('<i2').tobytes());w.close()
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/woof.wav','-ac','1','-b:a','48k',sys.argv[1]],check=True)
