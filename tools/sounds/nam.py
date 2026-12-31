# Plays a guitar through the capture of a real amplifier (a .nam file of the Neural Amp Modeler, version 0.5, WaveNet). Only numpy.
import json,numpy as np
from scipy.signal import resample_poly
class Amp:
    def __init__(s,path):
        d=json.load(open(path));w=np.array(d['weights'],np.float32);s.i=0
        def take(*sh): n=int(np.prod(sh));x=w[s.i:s.i+n].reshape(sh);s.i+=n;return x
        s.arr=[]
        for l in d['config']['layers']:
            c,k=l['channels'],l['kernel_size'];assert l['activation']=='Tanh' and not l['gated'];a=dict(re=take(c,l['input_size']),L=[])
            for dil in l['dilations']: a['L'].append((dil,take(c,c,k),take(c),take(c,l['condition_size']),take(c,c),take(c)))
            a['head']=take(l['head_size'],c);a['hb']=take(l['head_size']) if l['head_bias'] else 0;s.arr.append(a)
        s.scale=float(take(1)[0]);assert s.i==len(w)
    def __call__(s,x,sr=44100): # one channel in, one channel out
        up,dn=(160,147) if sr==44100 else (1,1);u=np.r_[np.zeros(9000),resample_poly(x,up,dn)].astype(np.float32)[None];h=0;y=u
        for a in s.arr:
            y=a['re']@y
            for dil,K,b,mix,W,wb in a['L']:
                z=K[:,:,2]@y
                for t in (1,2): q=np.zeros_like(y);q[:,t*dil:]=y[:,:-t*dil];z+=K[:,:,2-t]@q
                z+=mix@u;z+=b[:,None];np.tanh(z,out=z);h=h+z;y=y+W@z+wb[:,None]
            h=a['head']@h+(a['hb'][:,None] if np.ndim(a['hb']) else 0)
        return resample_poly((h[0]*s.scale)[9000:].astype(np.float64),dn,up)[:len(x)]
