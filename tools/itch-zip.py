# Makes the itch zip from a public folder, small enough to upload through the browser (3.8 MB).
# Only this copy's biggest pictures are saved again a little lighter, evenly.  python3 tools/itch-zip.py public-event "/path/out.zip"
import os,shutil,sys,tempfile,zipfile
from PIL import Image
src,out=sys.argv[1:3]; LIMIT=3_760_000
tmp=tempfile.mkdtemp(); d=os.path.join(tmp,'g'); shutil.copytree(src,d); B=d+'/bg/'
def pack():
    if os.path.exists(out): os.remove(out)
    with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
        z.write(d+'/index.html','index.html')
        for f in sorted(os.listdir(B)): z.write(B+f,'bg/'+f,zipfile.ZIP_STORED)
    return os.path.getsize(out)
size=pack(); q=80
while size>LIMIT and q>=50:
    for f in os.listdir(src+'/bg'):
        p=src+'/bg/'+f
        if os.path.getsize(p)<60000: continue
        Image.open(p).save(B+f,quality=q,method=6,alpha_quality=80)
        if os.path.getsize(B+f)>=os.path.getsize(p): shutil.copy(p,B+f)
    size=pack(); print('quality',q,'zip',size); q-=4
shutil.copytree(B,'/tmp/itchbg',dirs_exist_ok=True); shutil.rmtree(tmp); sys.exit(size>LIMIT)
