import torch,torch.nn as nn,torch.nn.functional as F,numpy as np,time
from PIL import Image
torch.set_num_threads(2)
sd=torch.load('/tmp/dl_RealESRGAN_x4plus_anime_6B.pth',map_location='cpu',weights_only=True); sd=sd.get('params_ema',sd)
class RDB(nn.Module):
    def __init__(s,n=64,g=32):
        super().__init__()
        for i in range(5): setattr(s,f'conv{i+1}',nn.Conv2d(n+i*g,g if i<4 else n,3,1,1))
    def forward(s,x):
        f=[x]
        for i in range(4): f.append(F.leaky_relu(getattr(s,f'conv{i+1}')(torch.cat(f,1)),.2))
        return s.conv5(torch.cat(f,1))*.2+x
class RRDB(nn.Module):
    def __init__(s): super().__init__(); s.rdb1=RDB();s.rdb2=RDB();s.rdb3=RDB()
    def forward(s,x): return s.rdb3(s.rdb2(s.rdb1(x)))*.2+x
class Net(nn.Module):
    def __init__(s):
        super().__init__(); c=lambda a,b:nn.Conv2d(a,b,3,1,1)
        s.conv_first=c(3,64); s.body=nn.Sequential(*[RRDB() for _ in range(6)]); s.conv_body=c(64,64); s.conv_up1=c(64,64); s.conv_up2=c(64,64); s.conv_hr=c(64,64); s.conv_last=c(64,3)
    def forward(s,x):
        f=s.conv_first(x); f=f+s.conv_body(s.body(f)); l=lambda t:F.leaky_relu(t,.2)
        f=l(s.conv_up1(F.interpolate(f,scale_factor=2))); f=l(s.conv_up2(F.interpolate(f,scale_factor=2))); return s.conv_last(l(s.conv_hr(f)))
n=Net(); n.load_state_dict(sd); n.eval()
im=np.asarray(Image.open('/home/claude/unwind-dev/src/bg/summer-landscape.webp').convert('RGB'))[20:500,0:760]
for name,y0,y1 in (('crown',0,480),):
    src=torch.from_numpy(im[y0:y1].copy()).permute(2,0,1)[None].float()/255; H,W=src.shape[2:]; out=torch.zeros(1,3,H*4,W*4); t=time.time(); T=232; P=12
    with torch.inference_mode():
        for y in range(0,H,T):
            for x in range(0,W,T):
                a,b,c,d=max(0,y-P),min(H,y+T+P),max(0,x-P),min(W,x+T+P); o=n(src[:,:,a:b,c:d]); y2,x2=min(H,y+T),min(W,x+T)
                out[:,:,y*4:y2*4,x*4:x2*4]=o[:,:,(y-a)*4:(y2-a)*4,(x-c)*4:(x2-c)*4]
    Image.fromarray((out[0].clamp(0,1).permute(1,2,0).numpy()*255+.5).astype('uint8')).save(f'{name}4.png'); print(name,W*4,H*4,time.time()-t,flush=True)
