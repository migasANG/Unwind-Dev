# The fans of Matchday: every voice is made on its own (its pitch, its throat, when it joins in), and all of them stand in one stadium.
import numpy as np
from bank import *
rng=np.random.default_rng(12)
def wob(n,rate,amt): # a slow, never repeating wobble
    k=max(4,int(n/SR*rate)+3);return np.interp(np.linspace(0,k-1,n),np.arange(k),rng.normal(0,amt,k))
def voice(n,f0,F,amp,tilt,rough,size):
    # harmonics of f0(t), shaped by the mouth F(t) = three formants [Hz]; size: how long the throat is
    ph=2*np.pi*np.cumsum(f0)/SR;out=np.zeros(n);BW=(95,120,190);G=(1,.62,.3);H=int(min(42,5200/f0.min()))
    sub=1+rough*np.sin(ph/2+rng.random()*6)
    for h in range(1,H+1):
        f=h*f0;a=np.zeros(n)
        for q in range(3): fc=F[q]*size;b=BW[q]*(1+.0002*fc);a+=G[q]/(1+((f-fc)/b)**2)**.75
        a=(a+.05)*(f/200)**-tilt*(f<5000);out+=a*np.sin(h*ph+h*h*.21)
    return out*amp*sub
def track(t,pts): return np.interp(t,[p[0] for p in pts],[p[1] for p in pts])
def ease(t,a,b): u=np.clip((t-a)/(b-a),0,1);return u*u*(3-2*u)
def room(x,wet=.34,rt=1.5):
    n=int(rt*SR);h=rng.normal(0,1,n)*np.exp(-6.9*np.arange(n)/n);h=soft(h,2300);h[:int(.03*SR)]=0
    for d,g in((.061,.5),(.097,.4),(.142,.33),(.211,.22)): h[int(d*SR)]+=g*np.abs(h).max()*9
    m=len(x)+n;y=np.fft.irfft(np.fft.rfft(x,m)*np.fft.rfft(h,m))[:len(x)];y*=np.sqrt((x**2).mean()/((y**2).mean()+1e-12));return x+wet*y
def crowd(secs,N,pitchf,mouth,env,late,breath=.05,span=(.88,1.16)):
    n=int(secs*SR);t=np.arange(n)/SR;mix=np.zeros(n)
    for i in range(N):
        d=max(0,rng.normal(late*1.2,late));u=np.clip(t-d,0,None)*rng.uniform(.93,1.1);wom=rng.random()<.24
        f0=pitchf(u,wom)*(1+wob(n,5,.005)+wob(n,1.3,.007));F=mouth(u);a=env(u)*(t>=d);far=rng.random()
        v=voice(n,f0,F,a*rng.uniform(.6,1),rng.uniform(.35,.8),rng.uniform(0,.35)*(rng.random()<.6),rng.uniform(*span)*(1.13 if wom else 1))
        v=v/np.sqrt((v**2).mean()+1e-9)*rng.uniform(.5,1);v=soft(v,5200-3200*far);k=int(far*.05*SR);mix[k:]+=v[:n-k]
    if breath: b=rng.normal(0,1,n)*env(t);b=soft(b,2600);b-=soft(b,420);mix+=b/np.sqrt((b**2).mean())*np.sqrt((mix**2).mean())*breath
    return room(mix)
U,O_,A=(330,760,2300),(480,860,2450),(700,1130,2600)
def mouthW(t,back=1.5): # w - o - a - o
    return [track(t,[(0,U[q]),(.1,U[q]),(.24,O_[q]),(.5,A[q]),(back,A[q]),(back+.5,O_[q])]) for q in range(3)]
def base(w): return (rng.normal(352,17) if w else rng.normal(182,8))
def whoa(peak,secs,up,fall,top):
    def p(t,w): b=base(w);return b*track(t,[(0,.78),(.12,.82),(up,peak*rng.uniform(.95,1.06)),(top,peak*rng.uniform(.93,1.04)),(fall,.72)])
    return crowd(secs,26,p,lambda t:mouthW(t,top),lambda t:(.35+.65*ease(t,.1,.34))*ease(t,0,.06)*(1-ease(t,fall-.45,fall+.05)),.045,.018)
def oh(m,secs=1.7): # sung together, a little out of tune, the way fans sing
    hz=440*2**((m-69)/12)
    def p(t,w): return np.full_like(t,hz*(2 if w else 1)*2**(rng.normal(0,28)/1200))*track(t,[(0,.93),(.09,1.0),(9,1.0)])
    return crowd(secs,38,p,lambda t:[np.full_like(t,O_[q]+30) *1.0 for q in range(3)],lambda t:ease(t,0,.07)*(1-ease(t,secs-.35,secs-.05)),.03,.04,(.9,1.12))
def claps(N=36,secs=.5):
    x=start(read(GM+'drums/39.mp3'))[:int(.16*SR)];n=int(secs*SR);mix=np.zeros(n)
    for i in range(N):
        r=2**(rng.normal(0,3)/12);y=np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x);k=int(max(0,rng.normal(.045,.017))*SR);y=y[:n-k];mix[k:k+len(y)]+=y*rng.uniform(.3,1)
    return room(mix,.3,.9)
if __name__=='__main__':
    P=[('whoa',level(whoa(1.42,2.5,.5,2.1,.95),.9,.17)),('whoa2',level(whoa(1.28,2.1,.4,1.75,.75),.8,.17)),('goal',level(whoa(1.62,3.9,.55,3.6,2.6),1.2,.18)),('claps',level(claps(),.12,.2))]+[(m,level(oh(m),.7,.16)) for m in(53,57,60,64,67)]
    pack('fans',P,'56k');json.dump(INDEX,open(OUT+'index.json','w'))
