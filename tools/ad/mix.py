import numpy as np,json,subprocess
SR=44100;B=60/104;TOTAL=int(SR*(93*B+.2));rng=np.random.default_rng(4)
SC=[('hook',0,8),('title',8,12),('rule',12,24),('winter',24,29),('spring',29,34),('summer',34,39),('autumn',39,44),('special',44,52),('moon',52,60),('win',60,72)]
rd=lambda f:np.fromfile(f,np.float32).reshape(-1,2)
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
mus=np.zeros((TOTAL,2));m=rd('music.f32');n=min(len(m),TOTAL);mus[:n]=m[:n];print('music rms',rms(mus[:int(44*B*SR)]))
mus*=10**((-23-rms(mus[int(24*B*SR):int(44*B*SR)]))/20)
fx=np.zeros((TOTAL,2))
for s,a,z in SC:
    x=rd(f'take2/{s}.f32').astype(float);i=int(a*B*SR);L=min(len(x),TOTAL-i)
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
for b in range(8,52):
    full=b>=24
    if 8<=b<12 or full or b>=14:
        if b%2==0:add(b*B,kick,.34 if full else .24)
        if full and b%4==3:add((b+.5)*B,kick,.2)
        if (full or b<12) and b%2==1:add(b*B,clap,.13)
        for h in (0,.5):add((b+h+(.03 if h else 0))*B,shk,(.035 if h else .05)*(1 if full else .7),.2)
add((8-1.6)*B,whoosh(1.6*B),.13)
for c in (24,29,34,39,44):add(c*B-.2,whoosh(.42,False),.13,.0)
for c in (12,52,60):add(c*B-.25,whoosh(.5,False),.07)
# short room for the music
ir=rng.standard_normal((int(1.1*SR),2))*np.exp(-np.arange(int(1.1*SR))/SR*5.5)[:,None];wet=np.zeros_like(mus);N=1<<int(np.ceil(np.log2(TOTAL+len(ir))))
for c in (0,1):wet[:,c]=np.fft.irfft(np.fft.rfft(mus[:,c],N)*np.fft.rfft(filt(ir[:,c],200,5000),N),N)[:TOTAL]
wet*=.18*np.sqrt((mus**2).mean())/np.sqrt((wet**2).mean())*2
tun=int(69*B*SR);sg=np.ones(TOTAL)*10**((-24-rms(fx[int(24*B*SR):int(44*B*SR)]))/20)
tg=10**((-22-rms(fx[tun:tun+int(9*SR)]))/20);sg[tun:]=tg;print('sfx gain',sg[0],'tune gain',tg)
mix=mus+wet+dr+fx*sg[:,None];f=int(.9*SR);mix[-f:]*=np.linspace(1,0,f)[:,None]**1.5
mix.astype(np.float32).tofile('mix.f32')
subprocess.run("ffmpeg -y -v error -f f32le -ar 44100 -ac 2 -i mix.f32 -af 'loudnorm=I=-15:TP=-1.2:LRA=12' -ar 48000 mix.wav",shell=True,check=True)
print(subprocess.run("ffmpeg -hide_banner -i mix.wav -af ebur128=peak=true -f null - 2>&1 | grep -A20 Summary | grep 'I:\\|LRA:\\|Peak:'",shell=True,capture_output=True,text=True).stdout)
w=np.fromfile('mix.f32',np.float32).reshape(-1,2);print([round(float(rms(w[int(i*SR):int((i+2)*SR)])),1) for i in range(0,int(TOTAL/SR)-1,2)])
