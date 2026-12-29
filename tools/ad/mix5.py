import numpy as np,json,subprocess
SR=44100;B=60/104;TOTAL=int(SR*(145*B+.2));rng=np.random.default_rng(4)
SC=[('house',0,14),('rule',14,40),('cabin',40,50),('leaves',50,60),('sea',60,70),('hint',70,95),('win',95,119)]
rd=lambda f:np.fromfile(f,np.float32).reshape(-1,2)
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
mus=np.zeros((TOTAL,2));m=rd('music5.f32');n=min(len(m),TOTAL);mus[:n]=m[:n];print('music rms',rms(mus[:int(44*B*SR)]))
mus*=10**((-31.5-rms(mus[int(40*B*SR):int(70*B*SR)]))/20)
fx=np.zeros((TOTAL,2))
for s,a,z in SC:
    x=rd(f'take5/{s}.f32').astype(float)
    if s=='win':  # pressing the button stops the end-level music, as in the game: it fades, and the tune starts there
        y=rd('take5/win_long.f32').astype(float);p=int(11.4*B*SR);q=int(13.7*B*SR);x=y[:p+int(.45*SR)].copy();x[p:]*=(np.linspace(1,0,len(x)-p)**1.6)[:,None]
        u=np.zeros((max(len(x),p+len(y)-q),2));u[:len(x)]+=x;u[p:p+len(y)-q]+=y[q:];x=u
    i=int(a*B*SR);L=min(len(x),TOTAL-i)
    if s!='win':L=min(L,int((z-a)*B*SR+.35*SR))
    x=x[:L].copy();
    if s!='win':k=int(.35*SR);x[-k:]*=np.linspace(1,0,k)[:,None]
    fx[i:i+L]+=x;print(s,'peak',round(abs(x).max(),2),'rms',round(rms(x),1))
dr=np.zeros((TOTAL,2))
def add(t,x,g,pan=0):
    i=int(t*SR);x=x[:max(0,TOTAL-i)];dr[i:i+len(x),0]+=x*g*(1-max(0,pan));dr[i:i+len(x),1]+=x*g*(1+min(0,pan))
def env(d,k):return np.exp(-np.arange(int(d*SR))/SR*k)
def filt(x,lo,hi):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);F*=1/(1+(lo/np.maximum(f,1))**4)*1/(1+(f/hi)**4);return np.fft.irfft(F,len(x))
t=np.arange(int(.32*SR))/SR;kick=np.sin(2*np.pi*(50*t+ (110-50)/28*(1-np.exp(-28*t))))*np.exp(-t*11)
clap=filt(rng.standard_normal(int(.2*SR)),900,5200)*env(.2,26);clap/=abs(clap).max()
shk=filt(rng.standard_normal(int(.08*SR)),5000,12000)*env(.08,55);shk/=abs(shk).max()
def whoosh(d,up=True):
    x=filt(rng.standard_normal(int(d*SR)),400,3800);u=np.linspace(0,1,len(x));e=(u**2.2 if up else np.sin(np.pi*u)**2);x=x*e;return x/abs(x).max()
for b in range(40,70):                       # a heartbeat and a brush, nothing more
    if b%4==0:add(b*B,kick,.16)
    if b%4==2:add(b*B,kick,.09)
    for h in (0,.5):add((b+h+(.03 if h else 0))*B,shk,.016 if h else .024,.2)
for c in (40,50,60,70):add(c*B-.3,whoosh(.7,False),.035)
# short room for the music
ir=rng.standard_normal((int(1.1*SR),2))*np.exp(-np.arange(int(1.1*SR))/SR*5.5)[:,None];wet=np.zeros_like(mus);N=1<<int(np.ceil(np.log2(TOTAL+len(ir))))
for c in (0,1):wet[:,c]=np.fft.irfft(np.fft.rfft(mus[:,c],N)*np.fft.rfft(filt(ir[:,c],200,5000),N),N)[:TOTAL]
wet*=.18*np.sqrt((mus**2).mean())/np.sqrt((wet**2).mean())*2
tun=int(106.35*B*SR);sg=np.ones(TOTAL)*10**((-29-rms(fx[int(40*B*SR):int(70*B*SR)]))/20)
tg=10**((-29.5-rms(fx[tun:tun+int(9*SR)]))/20);sg[tun:]=tg;print('sfx gain',sg[0],'tune gain',tg)
fi=int(99.7*B*SR);fan=10**((-28-rms(fx[fi:fi+int(3*SR)]))/20);sg[fi:tun]=fan;print('fanfare gain',fan)   # the level-clear sound, clearly on top
mix=mus+wet+dr+fx*sg[:,None];f=int(.9*SR);mix[-f:]*=np.linspace(1,0,f)[:,None]**1.5
mix.astype(np.float32).tofile('mix5.f32')
subprocess.run("ffmpeg -y -v error -f f32le -ar 44100 -ac 2 -i mix5.f32 -af 'volume=0.3dB,alimiter=limit=0.7:level=false' -ar 48000 mix5.wav",shell=True,check=True)
print(subprocess.run("ffmpeg -hide_banner -i mix5.wav -af ebur128=peak=true -f null - 2>&1 | grep -A20 Summary | grep 'I:\\|LRA:\\|Peak:'",shell=True,capture_output=True,text=True).stdout)
w=np.fromfile('mix5.f32',np.float32).reshape(-1,2);print([round(float(rms(w[int(i*SR):int((i+2)*SR)])),1) for i in range(0,int(TOTAL/SR)-1,2)])
