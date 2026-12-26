# Makes the itch zip from a public folder, small enough to upload through the browser (3.8 MB).
# Only this copy's biggest pictures are saved again a little lighter.  python3 tools/itch-zip.py public-event "/path/out.zip"
import cv2,os,shutil,sys,tempfile,zipfile
src,out=sys.argv[1:3]; LIMIT=3_760_000
Q={'keeper-pieces':72,'keeper-chart':70,'spring-alt-portrait':70,'winter-alt-portrait':70,'pitch-landscape':74,'pitch-portrait':74,'spring-alt-landscape':74,'summer-landscape':74,'spring-landscape':74,'winter-landscape':74}
tmp=tempfile.mkdtemp(); d=os.path.join(tmp,'g'); shutil.copytree(src,d)
def pack():
    if os.path.exists(out): os.remove(out)
    with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
        z.write(d+'/index.html','index.html')
        for f in sorted(os.listdir(d+'/bg')): z.write(d+'/bg/'+f,'bg/'+f,zipfile.ZIP_STORED)
    return os.path.getsize(out)
size=pack()
for n,q in Q.items():
    if size<=LIMIT: break
    p=d+'/bg/'+n+'.webp'; im=cv2.imread(p,cv2.IMREAD_UNCHANGED); old=os.path.getsize(p); cv2.imwrite(p+'.t.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q])
    if os.path.getsize(p+'.t.webp')<old: os.replace(p+'.t.webp',p)
    else: os.remove(p+'.t.webp')
    size=pack(); print(n,old,'->',os.path.getsize(p),'zip',size)
print('zip',size); shutil.rmtree(tmp); sys.exit(size>LIMIT)
