import numpy as np,glob,os
from scipy.signal import bilinear,lfilter
for f in ['MUSIC','captain','raincoat','gentleman','fox','ferryman','boatman']:
    p='/tmp/c/rec-%s.f32'%f
    if not os.path.exists(p):continue
    x=np.fromfile(p,'<f4');SR=44100 if len(x)<285000 else 48000
    X=np.diff(x,prepend=0)*0+x
    # A-weighting-like: cut lows
    from scipy.signal import butter,sosfilt
    y=sosfilt(butter(1,300/(SR/2),'high',output='sos'),x)
    n=int(.4*SR);b=np.array([np.mean(y[i:i+n]**2) for i in range(0,len(y)-n,n//4)]);b=np.maximum(b,1e-9);top=np.sort(b)[::-1]
    act=b[b>top[0]/100];print('%-10s peak %.2f  loudest %.1f dB  average while sounding %.1f dB'%(f,np.abs(x).max(),10*np.log10(top[0]),10*np.log10(act.mean())), ' '.join('%d'%(10*np.log10(v)) for v in b[::4]))
