# The second set of instruments: close, natural recordings of single players, all CC0 (see src/snd/licenses.txt), and the fans of Matchday, who are real
# people too. Same packing as bank.py.   python3 tools/sounds/acoustic.py <samples folder> [names]
import sys,glob,re,json,os
import bank
from bank import *
S=SRC+'/crowd-src/';I=S+'si/samples/';N={'C':0,'Cs':1,'C#':1,'Db':1,'D':2,'Ds':3,'D#':3,'Eb':3,'E':4,'F':5,'Fs':6,'F#':6,'Gb':6,'G':7,'Gs':8,'G#':8,'Ab':8,'A':9,'As':10,'A#':10,'Bb':10,'B':11}
def midi(n,o=1): m=re.search(r'(?:^|_)([A-G][s#b]?)(-?\d)(?=[_.])',n);return N[m[1]]+12*(int(m[2])+o)
def tune(x,m): # how far the recorded note is from its name (only small differences are believed)
    p=pitch(x) if len(x)>.12*SR+8192 else m;p=p if np.isfinite(p) else m;d=p-m;d-=12*round(d/12);return m+(d if abs(d)<.45 else 0)
def one(p,m,secs,to=.16,win=.35,cut=None,tail=.35):
    x=start(read(p));m=tune(x,m);x=soft(x,cut) if cut else x;x=x[:int(secs*SR)];n=int(min(.6,len(x)/SR*tail)*SR);x=x.copy();x[-n:]*=np.linspace(1,0,n)**1.5;return (round(m,2),level(x,win,to))
def pick(files,want,secs,o=1,**k):
    d={midi(os.path.basename(f),o):f for f in files};out=[]
    for w in want:
        m=min(d,key=lambda q:abs(q-w))
        if m in [a for a,_ in out]: continue
        out.append((m,one(d[m],m,secs,**k)))
    return [b for _,b in out]
def vib(x,seed,depth=11,rate=5.2,late=.38): # the left hand: it settles on the note, then begins to rock
    r=np.random.default_rng(seed);n=len(x);t=np.arange(n)/SR;w=lambda q,a:np.interp(t*q,np.arange(int(n/SR*q)+3),r.normal(0,a,int(n/SR*q)+3));e=np.clip((t-late)/.55,0,1)
    c=e*(depth*(1+w(1.3,.18)))*np.sin(2*np.pi*(rate*t+w(1.1,.12)))+w(2.3,2.6);a=1+e*.07*np.sin(2*np.pi*rate*t+.6)+w(3,.025);q=np.cumsum(2**(c/1200));return np.interp(q-q[0],np.arange(n),x)*a
def cello(want,secs):
    o=[]
    for i,w in enumerate(want):
        d={midi(os.path.basename(f),2):f for f in glob.glob(S+'cello/Samples/sus/*_mp_%s.wav'%'dg'[i%2])};m=min(d,key=lambda q:abs(q-w));x=start(read(d[m]));k=tune(x,m)
        if len(x)<(secs+.3)*SR: x=longer(x,secs+.3,.6)
        x=vib(x,i)[:int(secs*SR)];n=int(.5*SR);x[-n:]*=np.linspace(1,0,n)**1.5;o.append((round(k,2),level(x,.8,.15)))
    return o
# ---- the fans
def shelf(x,lo=170,hi=5200): # no rumble, no hiss: only the voices
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X*(1/(1+(lo/np.maximum(f,1))**6))/(1+(f/hi)**6),len(x))
def voices(x,much): # brings the shouting out of the noise between it: strong lines stay, the even hiss around them sinks
    n=1024;h=256;w=np.hanning(n);x=np.r_[np.zeros(n),x,np.zeros(n)];y=np.zeros(len(x));k=np.ones(33)/33
    for i in range(0,len(x)-n,h):
        X=np.fft.rfft(x[i:i+n]*w);a=np.abs(X)+1e-9;m=np.exp(np.convolve(np.log(a),k,'same'));g=np.clip((a/m),.12,4)**much;y[i:i+n]+=np.fft.irfft(X*g)*w
    return y[n:-n]/1.5
def hall(x,wet=.2,rt=1.3): # the same stand for all of them
    g=np.random.default_rng(3);n=int(rt*SR);h=g.normal(0,1,n)*np.exp(-6.9*np.arange(n)/n);h=soft(h,2600);h[:int(.03*SR)]=0;m=len(x)+n;y=np.fft.irfft(np.fft.rfft(x,m)*np.fft.rfft(h,m))[:len(x)];y*=np.sqrt((x**2).mean()/((y**2).mean()+1e-12));return x+wet*y
def cry(p,a,secs,much=.35,fade=.45,to=.17,win=.5,rate=1.,wet=.2,pad=0):
    x=read(p)[int(a*SR):];x=x if a else start(x);x=np.interp(np.arange(0,len(x)-1,rate),np.arange(len(x)),x)[:int(secs*SR)];x=np.r_[x,np.zeros(int(pad*SR))];x=hall(voices(shelf(x),much),wet);n=int(fade*SR);x[-n:]*=np.linspace(1,0,n)**1.4;f=int(.006*SR);x[:f]*=np.linspace(0,1,f);return level(x,win,to)
def crowd_of(hits,N,spread,secs,seed): # many people clapping together, nobody quite at the same moment
    g=np.random.default_rng(seed);n=int(secs*SR);y=np.zeros(n)
    for i in range(N):
        x=hits[g.integers(len(hits))];r=2**(g.normal(0,2.2)/12);x=np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x);far=g.random();x=soft(x,7500-5000*far);k=int(np.clip(g.normal(.05,spread),0,.16)*SR);x=x[:n-k];y[k:k+len(x)]+=x/np.abs(x).max()*g.uniform(.35,1)*(1-.5*far)
    return y
def fans():
    C=I+'crowd-shouts/' # nothing recorded inside a stadium: the loudspeakers there play other people's songs
    cl=[start(read(f))[:int(.2*SR)] for f in glob.glob(I+'body-percussion/bodyClap_*.wav')+glob.glob(I+'body-percussion/bodyFingerClap_2*.wav')]
    clap=lambda s:level(hall(shelf(crowd_of(cl,11,.009,.42,s),300,5200),.16,.6)*np.r_[np.ones(int(.16*SR)),np.linspace(1,0,int(.42*SR)-int(.16*SR))**1.8],.14,.2)
    # A "hey" from everybody: two groups of men and one bigger crowd, a few times over, so that it is a stand and not a table.
    def hey(seed):
        g=np.random.default_rng(seed);n=int(.95*SR);y=np.zeros(n)
        for p,k in((C+'heyGroup_1_1.wav',2),(C+'heyGroup2_1_1.wav',3),(C+'bigHey_1_1.wav',1)):
            x=start(read(p));x/=np.sqrt((x[:int(.3*SR)]**2).mean())
            for i in range(k): r=2**(g.normal(0,.7)/12);q=np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x);a=int(abs(g.normal(0,.022))*SR);q=q[:n-a];y[a:a+len(q)]+=q*g.uniform(.5,1)
        y=hall(voices(shelf(y,170,4600),.35),.2,.9);f=int(.5*SR);y[-f:]*=np.linspace(1,0,f)**1.5;return level(y,.3,.18)
    # Goal: the short shout first, then the same people cheering several times over, each time a little higher or lower, a moment apart.
    def goal():
        n=int(5.2*SR);y=np.zeros(n);a=start(read(C+'cheerShort_1_1.wav'));b=start(read(C+'cheer_1_1.wav'));q=lambda x,k:np.interp(np.arange(0,len(x)-1,k),np.arange(len(x)),x)
        for x,k,at,v in((a,.92,0,1),(a,1.04,.05,.7),(b,1,.16,.9),(b,.88,.3,.8),(b,1.1,.42,.5)): z=q(x,k);z=z/np.sqrt((z**2).mean());o=int(at*SR);z=z[:n-o].copy();f=min(len(z),int(.5*SR));z[-f:]*=np.linspace(1,0,f);y[o:o+len(z)]+=z*v
        y=hall(voices(shelf(y),.3),.24);f=int(2.2*SR);y[-f:]*=np.linspace(1,0,f)**1.4;return level(y,.5,.17)
    P=[('hey',hey(1)),('hey2',hey(5)),('whoa',cry(C+'surprise_1_1.wav',0,2.7,.3)),('whoa2',cry(C+'surprise_1_1.wav',0,2.5,.3,rate=.88)),('yeah',cry(C+'cheerShort_1_1.wav',0,2.6,.25)),('cheer',cry(C+'cheer_1_1.wav',0,4.6,.3,fade=1.6)),('goal',goal()),('claps',clap(2)),('claps2',clap(9))]
    pack('fans',P,'64k')
def calm(x,much=.75,swing=.5): # a held note without its wavering: the loudness is evened out, and the pitch wobble is halved
    w=int(.05*SR);e=np.sqrt(np.convolve(x**2,np.hanning(w)/np.hanning(w).sum(),'same'))+1e-6;slow=np.sqrt(np.convolve(x**2,np.hanning(w*9)/np.hanning(w*9).sum(),'same'))+1e-6;a,b=int(.12*SR),len(x)-int(.2*SR);ref=np.median(e[a:b]);g=np.ones(len(x));g[a:b]=(ref/e[a:b])**much;g=np.convolve(np.pad(g,w,'edge'),np.hanning(w)/np.hanning(w).sum(),'same')[w:-w];return x*np.clip(g,.4,2.2)
def eq(x,pts): # a drawn tone curve: [Hz, dB] points
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);h=np.interp(np.log2(np.maximum(f,20)),[np.log2(a) for a,_ in pts],[b for _,b in pts]);return np.fft.irfft(X*10**(h/20),len(x))
def amp(x,drive=9.): # a guitar plugged into a warm amplifier: the strings push the valves together, and a 12-inch speaker rounds it off
    x=eq(x/np.abs(x).max(),[(20,-40),(70,-18),(120,-3),(400,0),(1200,4),(5000,2),(9000,-12),(16000,-40)]);n=len(x);X=np.fft.rfft(x);u=np.fft.irfft(np.r_[X,np.zeros(3*(n//2))],4*(n//2)*2)*4 # four times finer, so that no false tones fold back
    y=np.tanh(drive*u+.25)-np.tanh(.25);y=np.tanh(1.6*y);Y=np.fft.rfft(y);y=np.fft.irfft(Y[:n//2+1],2*(n//2))/4
    return eq(y,[(20,-60),(60,-20),(95,-2),(140,1),(400,-2),(900,-1),(2200,3),(3300,1),(4600,-8),(6500,-26),(16000,-60)])
def power(want,secs):
    d={midi(os.path.basename(f)):f for f in glob.glob(I+'power-chords-di/*_2.wav')};o=[]
    for m in want: x=amp(start(read(d[m])))[:int(secs*SR)];x=x.copy();n=int(.6*SR);x[-n:]*=np.linspace(1,0,n)**1.5;o.append((m,level(x,.35,.15)))
    return o
def dr2(n,secs,to=.2,win=.08): x=start(read(I+n+'.wav'))[:int(secs*SR)];k=int(secs*.5*SR);k=min(k,len(x)//2);x=x.copy();x[-k:]*=np.linspace(1,0,k)**2;return level(x,win,to)
G=lambda n:[f for f in glob.glob(I+n+'/*_1.wav')]
JOBS={
 'nylon':lambda:pack('nylon',pick(glob.glob(S+'spg/samples/*.flac'),[40,43,47,50,53,57,60,64,67,71,74,77,81,84],2.3,win=.25,to=.15),'56k'),
 'solo':lambda:pack('solo',cello([36,41,45,48,51,54,57,60,63,66,69,72],3.7),'56k'),
 'upright':lambda:pack('upright',pick(glob.glob(I+'meatbass/*_1.wav'),[27,30,33,36,39,42,45,48,51],1.7,to=.2,win=.3),'56k'),
 'kawai':lambda:pack('kawai',pick(glob.glob(I+'upright-piano-kw/*_1.wav'),[36,42,48,54,60,63,69,72,75,81,84],3.0,win=.3,to=.14,tail=.4),'56k'),
 # The flute, blown softly and without vibrato: the louder takes have overtones as strong as the note itself and sound like a trumpet down here. Real,
 # long notes from the original library (VSCO-2-CE, Woodwinds/Flute/susNV), nothing looped. The vibrato is added when they are played.
 'flute':lambda:pack('flute',[(m,level(calm(x),.6,.14)) for m,x in pick(glob.glob(S+'vsco/Woodwinds/Flute/susNV/*_v1_1.wav'),[64,69,72,76,81,84],3.1,o=2,win=.6,to=.14,tail=.12)],'64k'),
 # the marching band of Matchday and the rock band of Counter-Snipe
 'tpt':lambda:pack('tpt',pick(glob.glob(I+'vsco-trumpet/*_2.wav'),[53,57,60,63,67,70,74,77,81],2.0,win=.4,to=.15,tail=.14),'56k'),
 'alto':lambda:pack('alto',pick(glob.glob(I+'weresax/*_2.wav'),[49,53,57,61,65,69,73,77],2.0,win=.4,to=.15,tail=.14),'56k'),
 'tenor':lambda:pack('tenor',pick(glob.glob(I+'vcsl-tenor-sax/*.wav'),[48,52,56,60,64,68,72,76],1.9,win=.4,to=.15,tail=.14),'56k'),
 'bone':lambda:pack('bone',pick(glob.glob(I+'vsco-trombone/*_2.wav'),[41,46,50,53,60,63],1.8,win=.4,to=.15,tail=.14),'56k'),
 'sousa':lambda:pack('sousa',pick(glob.glob(I+'war-tuba/*.wav'),[29,32,35,38,41,44,47],1.1,win=.3,to=.2,tail=.2),'56k'),
 'strings':lambda:pack('strings',[(m,level(soft(longer(x,4.4,.5),3800),1.,.14)) for m,x in pick(glob.glob(I+'vsco-cellos/*_1.wav'),[43,50,53,57,60,64,67],2.4,win=.8,to=.14,tail=.02)],'48k'),
 'jazzbox':lambda:pack('jazzbox',pick(glob.glob(I+'fp-eguitar-jazz/*.wav'),[40,45,50,55,59,64,71,77],2.3,win=.25,to=.15),'56k'),
 'rockkit':lambda:pack('rockkit',[('kick',dr2('big-rusty-drums/kick_2_1',.45,.26)),('snare',dr2('big-rusty-drums/snare_2_1',.42,.22)),('snare2',dr2('big-rusty-drums/snare_2_2',.42,.22)),('ghost',dr2('big-rusty-drums/snare_1_1',.25,.14)),('hat',dr2('big-rusty-drums/hihatClosed_2_1',.16,.13)),('hat2',dr2('big-rusty-drums/hihatClosed_2_2',.16,.13)),('open',dr2('big-rusty-drums/hihatOpen_2_1',.7,.14)),('ride',dr2('virtuosity-drums/ride_2_1',1.2,.13)),('bell',dr2('virtuosity-drums/rideBell_2_1',1.2,.13)),('crash',dr2('big-rusty-drums/crash_2_1',1.9,.17,.2)),('tom1',dr2('big-rusty-drums/tomHigh_2_1',.6,.22)),('tom2',dr2('big-rusty-drums/tomLow_2_1',.8,.24)),('stick',dr2('big-rusty-drums/crossstick_2_1',.2,.16))],'64k'),
 'folkharp':lambda:pack('folkharp',pick(G('vcsl-folk-harp'),[48,52,56,60,64,68,72,76,80,84],1.75,win=.2,to=.15),'56k'),
 'brushes':lambda:pack('brushes',[('kick',dr2('swirly-drums/kick_2_1',.5,.24)),('snare',dr2('swirly-drums/snare_2_1',.4)),('soft',dr2('swirly-drums/snare_1_1',.3,.14)),('hat',dr2('swirly-drums/hihatPedal_2_1',.22,.12)),('ride',dr2('swirly-drums/ride_2_1',1.3,.13)),('ride2',dr2('swirly-drums/ride_1_1',.9,.11)),('stir',dr2('swirly-drums/brushStir_1_1',.7,.1,.3)),('low',dr2('swirly-drums/tomLow_2_1',.9,.22)),('mid',dr2('swirly-drums/tomMid_2_1',.7,.2)),('bongo',dr2('vcsl-hand-percussion/darbukaTek_2_1',.3,.16)),('bongo2',dr2('vcsl-hand-percussion/darbukaDoum_2_1',.5,.2)),('slap',dr2('vcsl-hand-percussion/cajonSlap_2_1',.3,.18))],'64k'),
 # Harvest Road: a real clarinet and a real horn, both played softly (VSCO-2-CE), and a drummer with brushes
 'clar':lambda:pack('clar',pick([f for f in glob.glob(S+'vsco/Woodwinds/Clarinet/susLong/*_rr1_sum.wav') if ('_v1_' if re.search('_(F4|A#4)_',f) else '_v2_') in f],[50,53,58,62,65,70,74,77,82],2.7,o=2,win=.6,to=.14,tail=.12),'56k'),
 'horn':lambda:pack('horn',pick([f for f in glob.glob(S+'vsco/Brass/F Horn/sus/*_v1_1.wav')],[50,53,57,60],3.3,o=2,win=.8,to=.14,tail=.14),'56k'),
 'brush':lambda:pack('brush',[('stir',dr2('swirly-drums/brushStir_1_1',.8,.1,.34)),('stir2',dr2('swirly-drums/brushStir_1_2',.8,.1,.34)),('tap',dr2('swirly-drums/snare_1_1',.3,.12)),('tap2',dr2('swirly-drums/snare_1_2',.3,.12)),('foot',dr2('swirly-drums/hihatPedal_1_1',.22,.1)),('ride',dr2('swirly-drums/ride_1_1',1.4,.1))],'56k'),
 'fans':fans,
}
if __name__=='__main__':
    for n in(sys.argv[2:] or JOBS): JOBS[n]();json.dump(bank.INDEX,open(OUT+'index.json','w'))
    print('total',sum(os.path.getsize(f) for f in glob.glob(OUT+'*.mp3'))//1024,'KB')
