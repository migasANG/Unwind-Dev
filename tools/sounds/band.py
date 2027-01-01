# The studio: everything a song is played and mixed with here, from free recordings (src/snd/licenses.txt), to be saved as one tape.
#   from band import *     (the samples folder is sys.argv[1], or /home/claude/samples)
# It has the rock band of searchlight.py (Kit, chord5, chug, sing, pluck, bass, sax, amp, WALL) and, here, any other instrument: Player('gm:042') or Player('si:vsco-cellos').
import sys,os,glob,re,subprocess,numpy as np
HERE=os.path.dirname(os.path.abspath(__file__));_a=sys.argv;SAMPLES=_a[1] if len(_a)>1 and os.path.isdir(_a[1]) else '/home/claude/samples'
_s=open(HERE+'/searchlight.py').read();_s=_s[:_s.index('# ---------------------------------------------------------------- the song')]
_s=_s.replace('sys.argv[1:3]','(%r,"/tmp")'%SAMPLES).replace('int((8*BAR+TAIL)*SR)','int((LEN+TAIL)*SR)');LEN=20.;__file__=HERE+'/band.py';exec(compile(_s,'searchlight.py','exec'))
WALL=[PeakFilter(240,-1.5,.9),PeakFilter(720,3.5,.7),PeakFilter(3300,-7.5,.75),LowpassFilter(6000)]
_amp=amp
def amp(x,which,gain): # the same, ten seconds at a time (a long piece would not fit in memory)
    out=np.zeros(len(x));n=10*SR;pre=int(.4*SR);f=int(.01*SR)
    for a in range(0,len(x),n):
        i=max(0,a-pre);q=x[i:a+n]
        if np.abs(q).max()<1e-7: continue
        y=_amp(q,which,gain);k=a-i;y=y[max(0,k-f):].copy();b=max(0,a-f)
        if a: w=np.linspace(0,1,f);y[:f]*=w;out[b:b+f]*=1-w
        out[b:b+len(y)]+=y[:len(out)-b]
    return out
def tempo(bpm,beats,tail=3.,meter=4): # how fast, and how many beats the piece has; one step is a sixteenth
    global BEAT,S16,BAR,LEN,TAIL;BEAT=60/bpm;S16=BEAT/4;BAR=meter*BEAT;LEN=beats*BEAT;TAIL=tail;sys._getframe(1).f_globals.update(BEAT=BEAT,S16=S16,BAR=BAR,LEN=LEN,TAIL=TAIL)
def seed(n): globals().__setitem__('rng',np.random.default_rng(n));last.clear()
NN={'C':0,'Cs':1,'D':2,'Ds':3,'E':4,'F':5,'Fs':6,'G':7,'Gs':8,'A':9,'As':10,'B':11}
def _start(x): e=np.abs(x);i=int(np.argmax(e>e.max()*.02));return x[max(0,i-int(.004*SR)):]
def _tune(x,m): # cents away from the name (only small differences are believed)
    a=x[int(.25*SR):int(.25*SR)+16384]
    if len(a)<6000: return 0.
    a=a-a.mean();n=len(a);F=np.fft.irfft(np.abs(np.fft.rfft(a,2*n))**2)[:n];F/=np.arange(n,0,-1);w=SR/(440*2**((m-69)/12));lo,hi=int(w/1.045),int(w*1.045)+2
    if hi>=n-1 or hi-lo<3: return 0.
    i=lo+int(np.argmax(F[lo:hi]))
    if i in(lo,hi-1) or F[i]<.5*F[0]: return 0.
    d=(F[i-1]-F[i+1])/(2*(F[i-1]-2*F[i]+F[i+1]));return float(1200*np.log2(w/(i+d)))
def _longer(x,secs,at=.6): # a held note goes on: pieces of its steady middle, faded into each other where they fit best
    n=int(secs*SR);end=len(x)-int(.18*SR);a=min(int(at*SR),end//2);seg=x[a:end];f=min(int(.16*SR),len(seg)//3);y=x[:end].copy();u=np.linspace(0,1,f);w0,w1=np.cos(u*np.pi/2),np.sin(u*np.pi/2)
    while len(y)<n: t=y[-f:];c=np.correlate(seg[:f+int(.05*SR)],t,'valid');k=int(np.argmax(c));s=seg[k:];y=np.r_[y[:-f],t*w0+s[:f]*w1,s[f:]]
    return y
class Player:
    def __init__(s,which,take=None,win=(.02,.5)): # win: the part of a note its loudness is taken from
        k,n=which.split(':');s.win=win;s.d={};s.mem={}
        if k=='gm':
            for f in glob.glob(SAMPLES+'/_nice2dev_assets-audio-gm/x/package/files/gm/%s-*/*.mp3'%n): s.d.setdefault(int(re.match(r'\d+',os.path.basename(f))[0]),[]).append(f)
        elif k=='si':
            for f in sorted(glob.glob(I+n+'/*.wav')):
                q=re.match(r'([A-G]s?)(\d)_(\d)',os.path.basename(f))
                if q and(take is None or int(q[3])==take): s.d.setdefault(NN[q[1]]+12*(int(q[2])+1),[]).append(f)
            if take is not None and not s.d: raise ValueError(which)
        elif k=='cello':
            for f in glob.glob(C+'cello/Samples/sus/*_mp_*.wav'): q=re.search(r'([a-g][b#]?)(-?\d)',os.path.basename(f));s.d.setdefault(f,[])
        assert s.d,which
    def raw(s,m):
        b=min(s.d,key=lambda q:(abs(q-m),q));f=s.d[b][(rr((id(s),b),len(s.d[b]))-1) if len(s.d[b])>1 else 0]
        if f not in s.mem: x=_start(load(f).mean(0));a=x[int(s.win[0]*SR):int(s.win[1]*SR)];s.mem[f]=(x/(np.sqrt((a**2).mean())+1e-9)*.1,_tune(x,b))
        return (b,)+s.mem[f]
    def note(s,m,secs,a=.004,r=.15,vib=0.,scoop=0.,cut=None,held=False,rate=5.1,late=.3,swell=0.,ends=None):
        # a: how softly it begins, r: how it is let go, vib: cents, held: bowed or blown (it lasts as long as it must), swell: how much it grows and sinks again
        b,x,off=s.raw(m);n=int((secs+r)*SR);t=np.arange(n)/SR;c=np.full(n,(m-b)*100+off+rng.normal(0,1.))
        if scoop: c-=scoop*np.exp(-t/.05)
        if vib: e=np.clip((t-late)/.45,0,1);c+=vib*e*np.sin(2*np.pi*(rate*t+.05*np.sin(1.7*t))+rng.uniform(0,.5))
        p=np.cumsum(2**(c/1200))
        if held and p[-1]>len(x)-int(.2*SR): x=_longer(x,p[-1]/SR+.1)
        y=np.interp(p,np.arange(len(x)),x,right=0.);f=max(8,int(r*SR));y[-f:]*=np.cos(np.linspace(0,np.pi/2,f))**2
        if a>.005: k=min(n,int(a*SR));y[:k]*=np.sin(np.linspace(0,np.pi/2,k))**2
        if swell: y*=1-swell+swell*np.sin(np.pi*np.clip(t/(secs+.01),0,1))**.8
        if vib: y*=1+.05*np.clip((t-late)/.45,0,1)*np.sin(2*np.pi*rate*t+.7)
        return fx(y,LowpassFilter(cut))[0] if cut else y
    def play(s,T,m,beat,beats,v=1.,pan=0.,loose=.006,early=0.,**k): # into a track, at a beat
        T.put(s.note(m,beats*BEAT,**k)*v*rng.normal(1,.03),max(0,beat*BEAT-early+rng.normal(0,loose)),1.,pan)
def rms(x): q=x[:,:int(LEN*SR)];return 20*np.log10(np.sqrt((q**2).mean())+1e-9)
def unit(x): return x/(np.abs(x).max()+1e-9)
def wide(y,pan=0.): return np.vstack([y*np.cos((pan+1)*np.pi/4)*1.414,y*np.sin((pan+1)*np.pi/4)*1.414])
def loud(x,half=1.5): # loudness as the ear hears it (ITU-R BS.1770), three seconds at a time: (times, LUFS)
    from scipy.signal import lfilter as L
    b1,a1=[1.5308412300503478,-2.6509799951547297,1.1690790799215869],[1.,-1.6636551132560204,.7125954280732254];b2,a2=[1.,-2.,1.],[1.,-1.9891696736297957,.9891990357870394] # (44.1 kHz)
    y=L(b2,a2,L(b1,a1,x,axis=-1),axis=-1);p=np.r_[0,np.cumsum((y**2).sum(0))];h=int(.1*SR);w=int(half*SR);c=np.arange(0,x.shape[1],h);lo,hi=np.maximum(0,c-w),np.minimum(x.shape[1],c+w);return c/SR,-.691+10*np.log10((p[hi]-p[lo])/(hi-lo)+1e-12)
def even(x,to,strength=.9,most=6.,until=None,half=1.5): # the hand on the fader: slowly, so that no part is louder than another
    t,l=loud(x,half);m=10*np.log10((10**(l/10)).mean());x=x*db(to-m);l=l+to-m;g=np.clip((to-l)*strength,-most*2,most)
    if until is not None: k=int(np.argmin(abs(t-until)));g[k:]=g[k]
    from scipy.ndimage import gaussian_filter1d
    g=gaussian_filter1d(g,8,mode='nearest');return x*db(np.interp(np.arange(x.shape[1])/SR,t,g))
def report(x,secs=None):
    t,l=loud(x);k=t<(secs or LEN)-.5;return 'loudness %.1f LUFS, every 3 s between %.1f and %.1f, peak %.2f'%(10*np.log10((10**(l[k]/10)).mean()),l[k].min(),l[k].max(),np.abs(x).max())
def ceiling(x,top=.9): # only the very highest peaks are held back, gently and ahead of time
    from scipy.ndimage import maximum_filter1d,uniform_filter1d
    e=maximum_filter1d(np.abs(x).max(0),int(.006*SR));g=np.minimum(1,top/np.maximum(e,1e-9));k=np.exp(-1/(.09*SR));h=1-lfilter([1-k],[1,-k],1-g);g=uniform_filter1d(np.minimum(g,np.maximum(h,g)),int(.004*SR));return np.clip(x*g,-.98,.98)
def save(x,path,rate='192k'):
    w=path.rsplit('.',1)[0]+'.wav'
    with AudioFile(w,'w',SR,2,bit_depth=16) as f: f.write(np.clip(x,-.99,.99).astype(np.float32))
    if path.endswith('.mp3'): subprocess.run(['ffmpeg','-v','error','-y','-i',w,'-c:a','libmp3lame','-b:a',rate,'-map_metadata','-1',path],check=True);os.remove(w)
