import cv2,numpy as np,onnxruntime as o
s=o.InferenceSession('isnet.onnx');n=s.get_inputs()[0].name
def seg(im):
    h,w=im.shape[:2];x=cv2.resize(cv2.cvtColor(im,cv2.COLOR_BGR2RGB),(1024,1024),interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
    x=(x/max(x.max(),1)-.5)/1.;y=s.run(None,{n:x.transpose(2,0,1)[None]})[0][0,0];y=(y-y.min())/(y.max()-y.min());return cv2.resize(y,(w,h),interpolation=cv2.INTER_CUBIC)
A=cv2.imread('a.png');B=cv2.imread('b.png')
R={} if A is None else {'cap':(B,120,45,470,270),'girl':(B,860,70,470,250),'gent':(B,75,385,490,262),'fox':(B,890,380,380,275),'gon':(B,78,738,552,252),'ferry':(A,35,840,510,290),'tug':(B,865,690,520,305)}
if __name__=='__main__':
    out=[]
    for k,(im,x,y,w,h) in R.items():
        c=im[y:y+h,x:x+w];m=np.clip(seg(c),0,1);np.save(k+'.npy',m)
        g=np.full_like(c,(200,60,255));v=(c*m[...,None]+g*(1-m[...,None])).astype(np.uint8);v=cv2.resize(v,(w*2,h*2));p=np.zeros((620,1110,3),np.uint8);p[:v.shape[0],:v.shape[1]]=v;out.append(p)
        
    out.append(np.zeros_like(out[0]));cv2.imwrite('seg.png',np.vstack([np.hstack(out[i:i+2]) for i in range(0,8,2)]))
