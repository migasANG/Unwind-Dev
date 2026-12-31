# Real instruments for the songs: picks the notes, trims and evens them out, and packs each instrument into one file, src/snd/<name>.mp3
# (many small MP3s one after the other; src/music.js knows where each one starts).   python3 tools/sounds/bank.py <folder with the unpacked packages> [names]
# Sources: MuseScore_General / FluidR3 (MIT, see src/snd/licenses.txt) and VSCO 2 CE and VCSL by Sam Gossner (CC0).
import subprocess,sys,os,glob,json,re,numpy as np
R=os.path.dirname(os.path.abspath(__file__));SRC=sys.argv[1];OUT=R+'/../../src/snd/';os.makedirs(OUT,exist_ok=True);SR=32000
GM=SRC+'/_nice2dev_assets-audio-gm/x/package/files/gm/';V=[SRC+'/_minicut_music-samples-%d/x/package/'%i for i in(1,2)]
def read(p,sr=SR): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
def pitch(x,sr=SR): # fundamental, from the middle of the note
    a=x[int(.12*sr):int(.12*sr)+8192];a=a-a.mean();a=a*np.hanning(len(a));f=np.fft.rfft(a,32768);ac=np.fft.irfft(np.abs(f)**2);lo,hi=int(sr/1400),int(sr/38);k=ac[lo:hi];p=np.argmax(k);best=k[p]
    for q in range(1,p):
        if k[q]>.88*best and k[q]>=k[q-1] and k[q]>=k[min(q+1,len(k)-1)]: p=q;break
    q=p+lo;y0,y1,y2=ac[q-1],ac[q],ac[q+1];q=q+.5*(y0-y2)/(y0-2*y1+y2);return 69+12*np.log2(sr/q/440)
def start(x): # from just before the sound begins
    e=np.abs(x);t=e.max()*.02;i=np.argmax(e>t);return x[max(0,i-int(.004*SR)):]
def soft(x,cut): # a gentle top
    a=1-np.exp(-2*np.pi*cut/SR);y=np.empty_like(x);l=0.
    for i,v in enumerate(x): l+=(v-l)*a;y[i]=l
    return y
def longer(x,secs,at=.55,to=None): # a held note goes on: pieces of its steady middle, faded into each other
    n=int(secs*SR);end=int((to or len(x)/SR-.18)*SR);a=int(at*SR);seg=x[a:end];f=int(.16*SR);y=x[:end].copy();u=np.linspace(0,1,f);w0,w1=np.cos(u*np.pi/2),np.sin(u*np.pi/2)
    while len(y)<n:
        # where the piece fits best onto the end
        tail=y[-f:];c=np.correlate(seg[:f+int(.05*SR)],tail,'valid');k=int(np.argmax(c));s=seg[k:];y=np.r_[y[:-f],tail*w0+s[:f]*w1,s[f:]]
    return y[:n]
def rings(x,secs): # a struck note that goes on fading at the pace it had
    n=len(x);w=int(.12*SR);e=np.sqrt(np.convolve(x**2,np.ones(w)/w,'same'));a,b=int(1.0*SR),int(min(n/SR-.55,2.3)*SR);k=min(-.35,np.polyfit(np.arange(a,b)/SR,np.log(e[a:b]+1e-6),1)[0]);t=np.arange(n)/SR;y=longer(x*np.exp(-k*t),secs,.9,b/SR);return y*np.exp(k*np.arange(len(y))/SR)
def pack(name,notes,rate='48k'):
    blob=b'';idx=[]
    for m,x in notes:
        x=np.clip(x,-1,1);x=x.copy();f=int(.05*SR);x[-f:]*=np.linspace(1,0,f);p='/tmp/bank.mp3';subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a',rate,'-map_metadata','-1','-id3v2_version','0',p],input=x.astype(np.float32).tobytes(),check=True);d=open(p,'rb').read();idx.append([m if isinstance(m,str) else round(float(m),2),len(d)]);blob+=d
    open(OUT+name+'.mp3','wb').write(blob);print(name,len(blob)//1024,'KB',[i[0] for i in idx]);INDEX[name]=idx
def level(x,secs=.35,to=.16): # every note equally loud at its beginning
    r=np.sqrt((x[:int(secs*SR)]**2).mean());return x*min(to/r,.97/np.abs(x).max())
def gm(prog,keys,secs,cut=None,hold=None,to=.16,win=.35,ring=0):
    d=glob.glob(GM+'%03d-*'%prog)[0];o=[]
    for k in keys:
        x=start(read(d+'/%d.mp3'%k));x=soft(x,cut) if cut else x;x=rings(x,ring) if ring else x;x=longer(x,hold) if hold and len(x)<hold*SR else x;x=x[:int(secs*SR)];n=int(min(.5,secs*.35)*SR);x[-n:]*=np.linspace(1,0,n)**1.5;o.append((k,level(x,win,to)))
    return o
def vs(pat,want,secs,to=.16,win=.35,hold=None,pre=0): # recorded sets, by the pitch they really have
    c={}
    for v in V:
        for f in glob.glob(v+pat):
            x=start(read(f));m=pitch(x);c.setdefault(round(m),(m,x))
    o=[]
    for w in want:
        k=min(c,key=lambda q:abs(q-w));m,x=c[k]
        if any(abs(m-q)<.6 for q,_ in o): continue
        x=longer(x,hold,.7) if hold and len(x)<hold*SR else x;x=x[:int(secs*SR)];n=int(min(.5,secs*.35)*SR);x[-n:]*=np.linspace(1,0,n)**1.5;o.append((m,level(x,win,to)))
    return o
def dr(k,secs,to=.2,win=.08): x=start(read(GM+'drums/%d.mp3'%k))[:int(secs*SR)];n=int(secs*.5*SR);x[-n:]*=np.linspace(1,0,n)**2;return level(x,win,to)
def wav(pat,secs,to=.2,win=.12): f=sorted(sum([glob.glob(v+pat) for v in V],[]))[0];x=start(read(f))[:int(secs*SR)];n=int(secs*.5*SR);x[-n:]*=np.linspace(1,0,n)**2;return level(x,win,to)
def breathy(k,x): # somebody really whistling: air around the note, a pitch that wanders, and a slide into it
    n=len(x);t=np.arange(n)/SR;g=np.random.default_rng(k);w=lambda rate,amt:np.interp(t*rate,np.arange(int(n/SR*rate)+3),g.normal(0,amt,int(n/SR*rate)+3))
    c=w(2.2,9)+w(7,5)+14*np.sin(2*np.pi*(5.3*t+.25*np.sin(2*np.pi*.7*t)))*np.clip((t-.25)/.4,0,1)-130*np.exp(-t/.035);q=np.cumsum(2**(c/1200));y=np.interp(q-q[0],np.arange(n),x)*(1+w(6,.07))
    f0=440*2**((k-69)/12);b=np.fft.rfft(g.normal(0,1,n));f=np.fft.rfftfreq(n,1/SR);b*=np.exp(-((f-f0*1.02)/(f0*.20))**2)+.16*np.exp(-((f-3*f0)/(f0*1.2))**2);b=np.fft.irfft(b,n);env=np.sqrt(soft(y*y,18).clip(0));return y+b/np.sqrt((b**2).mean())*env*(.17+.5*np.exp(-t/.05))
INDEX=json.load(open(OUT+'index.json')) if os.path.exists(OUT+'index.json') else {}
JOBS={
 'piano':lambda:pack('piano',gm(0,[36,44,52,60],5.2,2600,to=.14,ring=5.2)+gm(0,[64,68,72,76,80,84],4.2,2600,to=.14,ring=4.2)),
 'harp':lambda:pack('harp',gm(46,[48,56,60,64,68,72,76,80,84,88],2.4)),
 'guitar':lambda:pack('guitar',gm(24,[40,44,48,52,56,60,64,68,72,76,80],2.0)),
 'bass':lambda:pack('bass',gm(32,[28,32,36,40,44,48,52],1.5,to=.2)),
 'clarinet':lambda:pack('clarinet',gm(71,[56,60,64,68,72,76,80,84],3.0,hold=3.0,to=.14)),
 'cello':lambda:pack('cello',vs('VSCO-2-CE/Strings/Cello Section/susvib/*v1*.wav',[41,47,53,60,64,71],4.6,hold=4.6,win=.9,to=.13)),
 'bowed':lambda:pack('bowed',vs('VSCO-2-CE/Strings/Cello Section/spic/*v2_RR1*.wav',[36,39,43,46,50,53,57,62],.7,win=.12,to=.2)),
 'whistle':lambda:pack('whistle',[(k,level(breathy(k,x),.35,.13)) for k,x in gm(78,[72,76,80,84,88],2.2,hold=2.2,to=.13)]),
 'harmonica':lambda:pack('harmonica',gm(22,[60,64,68,72,76,80,84],2.4,hold=2.4,to=.13)),
 'accordion':lambda:pack('accordion',gm(21,[56,60,64,68,72,76,80,84,88],2.2,hold=2.2,to=.13)),
 'glock':lambda:pack('glock',gm(9,[76,80,84,88,92,96,100],1.8,win=.12,to=.14)),
 'trumpet':lambda:pack('trumpet',gm(56,[60,64,68,72,76,80,84],1.8,to=.15)),
 'trombone':lambda:pack('trombone',gm(57,[48,52,56,60,64,68],1.8,to=.15)),
 'tuba':lambda:pack('tuba',vs('VSCO-2-CE/Brass/Tuba/sus/*v2*.wav',[31,36,41,45,50],1.2,to=.2)),
 'horn':lambda:pack('horn',vs('VSCO-2-CE/Brass/F Horn/sus/*v2*.wav',[43,48,53,57,62,65],2.4,hold=2.4,to=.14)),
 'timpani':lambda:pack('timpani',gm(47,[36,40,44,48,52],1.7,win=.2,to=.2)),
 'kit':lambda:pack('kit',[('bass',wav('VSCO-2-CE/VSCO 1 Percussion/drums/bass/bdrum_mp*.wav',.9,.24)),('snare',dr(38,.32)),('rim',dr(37,.16,.14)),('tamb',dr(54,.3,.12)),('shaker',dr(70,.12,.1)),('hat',dr(42,.12,.1)),('wood',wav('VCSL/Idiophones/Struck Idiophones/Woodblock/wood_click_f*.wav',.2,.16)),('clave',wav('VCSL/Idiophones/Struck Idiophones/Claves/*.wav',.25,.14)),('triangle',dr(81,1.2,.08)),('cymbal',dr(49,1.8,.12)),('clap',dr(39,.22,.18))]),
}
if __name__=='__main__':
    for n in(sys.argv[2:] or JOBS): JOBS[n]()
    json.dump(INDEX,open(OUT+'index.json','w'));print('total',sum(os.path.getsize(f) for f in glob.glob(OUT+'*.mp3'))//1024,'KB')
