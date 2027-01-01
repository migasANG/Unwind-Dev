# Cuts a finished song (a .wav) into its parts and puts it in the game: src/snd/<name>.mp3, its sizes in src/snd/index.json and in BANK of src/music.js.
#   python3 tools/sounds/pack_tape.py song.wav midnight 176 3 I:16,A:16,M:8,B:16,O:5 [kbit/s]       (parts with their bars; what is left after the last bar rings out)
import sys,json,re,subprocess,os,numpy as np
from pedalboard.io import AudioFile
wav,name,bpm,beats,parts=sys.argv[1:6];rate=sys.argv[6] if len(sys.argv)>6 else '128';R=os.path.dirname(os.path.abspath(__file__))+'/../../';S=R+'src/snd/'
f=AudioFile(wav);sr=f.samplerate;x=f.read(f.frames);bar=float(beats)*60/float(bpm);t=0;blob=b'';o=[];P=[(p.split(':')[0],int(p.split(':')[1])) for p in parts.split(',')]
for i,(n,b) in enumerate(P):
    a=int(t*bar*sr);t+=b;e=int(t*bar*sr)+int(.25*sr) if i<len(P)-1 else x.shape[1]
    with AudioFile('/tmp/part.wav','w',sr,2,bit_depth=16) as g: g.write(x[:,a:e])
    subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/part.wav','-c:a','libmp3lame','-b:a',rate+'k','-joint_stereo','1','-map_metadata','-1','-id3v2_version','0','/tmp/part.mp3'],check=True);d=open('/tmp/part.mp3','rb').read();blob+=d;o.append([n,len(d)])
open(S+name+'.mp3','wb').write(blob);idx=json.load(open(S+'index.json'));idx[name]=o;json.dump(idx,open(S+'index.json','w'))
p=R+'src/music.js';s=open(p).read();new=name+': '+json.dumps(o,separators=(',',':')).replace('"',"'");pat=r"\b%s: \[(?:\[[^\]]*\],?)*\]"%name;m=re.search(r"  var BANK = \{.*?\};\n",s,re.S);b=m[0]
b=re.sub(pat,lambda _:new,b) if re.search(pat,b) else b.replace(" };\n",", "+new+" };\n");s=s.replace(m[0],b);open(p,'w').write(s);print(name,len(blob)//1024,'KB, the song ends %.2f s after its last bar'%(x.shape[1]/sr-t*bar))
