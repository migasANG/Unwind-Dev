"""The mother duck's three quacks, made from one real quack. python3 quack.py <duck-1.mp3> [out.wav]
   Source: duck-1 of game-sound-effects 0.2.6 (npm), a Freesound recording that FSD50K marks CC0 1.0. A quack is a row of about ten short pulses: the longer ones get
   a few more of them, each slightly different in pitch and loudness, so no two sound alike. With --game it goes into the game as the sample `quack`."""
import sys,re,base64,subprocess,os,numpy as np
from scipy.signal import butter,sosfiltfilt,resample
from scipy.io import wavfile
SR=44100;ROOT=os.path.dirname(os.path.abspath(__file__))+'/../..'
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
x=sosfiltfilt(butter(3,260/(SR/2),'high',output='sos'),x)
e=np.sqrt(np.convolve(x**2,np.ones(66)/66,'same'));a,b=int(.024*SR),int(.103*SR);pk=[i for i in range(a,b) if e[i]==e[max(0,i-190):i+190].max() and e[i]>.12*e.max()]
def quack(more,rate,gain):
    # pulses run from just before one peak to just before the next; some in the middle are played twice, or backwards and forwards through their order
    cut=[p-90 for p in pk];seg=[x[cut[i]:cut[i+1]+60] for i in range(len(cut)-1)];order=list(range(len(seg)));mid=len(seg)//2;ins=[mid-1,mid-2,mid,mid-1,mid+1,mid][:more];order=order[:mid+1]+ins+order[mid+1:]
    o=np.zeros(int(.7*SR));o[:cut[0]]=x[:cut[0]];i=cut[0];fade=60;w=np.linspace(0,1,fade);o[i-0:i]=x[cut[0]:cut[0]]
    for k,q in enumerate(order):
        s=seg[q].copy();s[-fade:]*=w[::-1];
        if k:s[:fade]*=w
        o[i:i+len(s)]+=s;i+=len(s)-fade
    t=x[cut[-1]:int(.2*SR)].copy();t[:fade]*=w;t[-1200:]*=np.linspace(1,0,1200);o[i:i+len(t)]+=t;o=o[:i+len(t)]
    n=len(o);r=resample(o,int(n/rate));return r*gain/np.abs(r).max()
V={'a':[(0,(4,.98,1.)),(.36,(1,1.06,.75)),(.62,(4,.94,.9))]}
def make(P):
    o=np.zeros(int(1.3*SR))
    for at,p in P:s=quack(*p);i=int(at*SR);o[i:i+len(s)]+=s
    r=np.random.default_rng(3);n=int(.4*SR);h=r.standard_normal(n)*np.exp(-np.arange(n)/SR/.05);h=sosfiltfilt(butter(2,[500/(SR/2),4500/(SR/2)],'band',output='sos'),h);h/=np.sqrt((h**2).sum());o=o+.10*np.fft.irfft(np.fft.rfft(o,1<<17)*np.fft.rfft(h,1<<17))[:len(o)]
    o=np.tanh(o/np.abs(o).max()*1.25)/np.tanh(1.25)*.92;o[-2000:]*=np.linspace(1,0,2000);return o
if __name__=='__main__':
    o=make(V['a']);out=sys.argv[2] if len(sys.argv)>2 else '/tmp/duck/quack.wav';wavfile.write(out,SR,(o*32767).astype(np.int16));print('pulses',len(pk))
    if '--game' in sys.argv:
        m=subprocess.run(['ffmpeg','-v','error','-i',out,'-b:a','80k','-f','mp3','-'],capture_output=True,check=True).stdout;p=ROOT+'/src/game.js';s=open(p).read();d="quack: '%s'"%base64.b64encode(m).decode()
        s=re.sub(r"quack: '[^']*'",d,s,count=1) if re.search(r"\n\s*quack: '",s) else s.replace("  var SAMPLES = { ","  var SAMPLES = { "+d+",\n    ",1);open(p,'w').write(s);print('in the game:',len(m),'bytes')
