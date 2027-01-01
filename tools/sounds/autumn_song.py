# Golden Hour (the alternative Autumn): a slow waltz for an old upright piano, a cello, strings, a harp, a double bass and a flute. Played and mixed here, and saved as
# one tape in four parts (src/snd/golden.mp3).   python3 tools/sounds/autumn_song.py <samples folder> <out folder> [pack]
from band import *
import json
OUT=sys.argv[2];BPM=92;ORDER=[('I',4),('A',16),('B',16),('C',16),('O',4)];N=sum(n for _,n in ORDER);tempo(BPM,N*3,5.,3);seed(11)
IN=[(41,[53,57,60,67]),(41,[53,58,61,65]),(41,[53,57,60,67]),(36,[53,58,60,65])]
A=[(41,[53,57,60,67]),(40,[53,57,60,64]),(38,[53,57,60,65]),(36,[53,57,60,62]),(34,[53,57,62,65]),(33,[53,57,60,65]),(43,[53,58,62,65]),(36,[52,58,60,64]),
   (41,[53,57,60,67]),(40,[55,57,61,64]),(38,[53,57,62,65]),(35,[53,55,59,62]),(34,[53,57,62,65]),(33,[52,55,60,64]),(36,[53,58,62,65]),(41,[53,57,60,62])]
B=[(38,[53,57,62,65]),(36,[52,57,60,64]),(34,[53,57,62,65]),(33,[53,57,60,65]),(43,[53,58,62,65]),(41,[53,57,62,65]),(40,[55,58,62,64]),(33,[55,57,61,64]),
   (38,[53,57,62,65]),(36,[52,57,60,64]),(34,[53,57,62,65]),(33,[53,57,60,65]),(43,[53,58,62,65]),(34,[55,58,61,65]),(36,[53,57,60,65]),(36,[52,58,60,64])]
O=[(41,[53,57,60,67]),(41,[53,58,61,65]),(41,[53,57,60,67]),(41,[53,57,60,67])]
MA=[[(0,72,2),(2,74,1)],[(0,76,2),(2,77,1)],[(0,81,2),(2,79,.5),(2.5,77,.5)],[(0,76,1),(1,74,2)],[(0,77,2),(2,74,1)],[(0,72,2),(2,69,1)],[(0,70,1.5),(1.5,72,.5),(2,74,1)],[(0,67,3)],
    [(0,72,2),(2,74,1)],[(0,76,2),(2,79,1)],[(0,77,1),(1,81,2)],[(0,79,1),(1,77,1),(2,74,1)],[(0,74,1.5),(1.5,76,.5),(2,77,1)],[(0,76,1),(1,72,2)],[(0,70,1),(1,74,1),(2,76,1)],[(0,77,3)]]
MB=[[(0,69,2),(2,65,1)],[(0,64,2),(2,60,1)],[(0,62,1),(1,65,1),(2,69,1)],[(0,65,3)],[(0,67,2),(2,70,1)],[(0,69,2),(2,65,1)],[(0,67,1),(1,70,1),(2,74,1)],[(0,73,2),(2,69,1)],
    [(0,74,2),(2,72,1)],[(0,72,1),(1,69,2)],[(0,70,1),(1,74,1),(2,77,1)],[(0,76,1),(1,72,2)],[(0,70,2),(2,74,1)],[(0,73,2),(2,70,1)],[(0,72,3)],[(0,74,1),(1,72,1),(2,70,1)]]
piano=Player('si:upright-piano-kw',1);piano2=Player('si:upright-piano-kw',2);harp=Player('si:vcsl-harp');cello=Player('gm:042',win=(.3,1.2));vc=Player('si:vsco-cellos',win=(.3,1.5));va=Player('si:vsco-violas',win=(.3,1.5));vn=Player('si:vsco-violins',win=(.3,1.5));flute=Player('si:vsco-flute',win=(.3,1.5));db_=Player('si:meatbass')
T={k:Track(2) for k in('tune','hand','harp','cello','pad','violins','flute','bass')};at=0
def hand(k,ch,nxt,v,soft=False): # the left hand: the bass rings, the chord opens above it
    b,c=ch;piano.play(T['hand'],b,k*3,2.9,1.15*v,-.15,r=.5)
    for q,m,w in((.5,c[0],.62),(1,c[1],.72),(1.5,c[2],.66),(2,c[3],.7),(2.5,c[2],.55)): piano.play(T['hand'],m,k*3+q,2.6-q*.6 if not soft else 2.4,w*v,-.1+.06*q,r=.45,loose=.009)
def pad(k,ch,v,hi=True): # the strings lie under it all
    b,c=ch;vc.play(T['pad'],b if b>=36 else b+12,k*3,3,.85*v,-.1,held=True,early=.12,a=.45,r=.7,cut=1800);vc.play(T['pad'],c[0],k*3,3,.6*v,.25,held=True,early=.12,a=.5,r=.7,cut=1800);va.play(T['pad'],c[1],k*3,3,.6*v,.35,held=True,early=.12,a=.5,r=.7,cut=2600);va.play(T['pad'],c[2],k*3,3,.5*v,-.35,held=True,early=.12,a=.55,r=.7,cut=2600)
def low(k,ch,v): b=ch[0];b=b-12 if b>=40 else b;db_.play(T['bass'],b,k*3,2.4,v,0,r=.35)
def line(t,M,k,play,join=.12): # a melody, every note into the next
    for j,bar in enumerate(M):
        for q,m,d in bar: play(t,m,(k+j)*3+q,d+join)
def touch(t,m,b,d): acc=1.+.1*np.sin(np.pi*((b/3)%4)/4);(piano if m<72 else piano).play(t,m,b,d+.5,.85*acc,.12,r=.5);piano2.play(t,m,b,d+.5,.28*acc,.12,r=.5,cut=3200,loose=0)
for name,n in ORDER:
    S={'I':IN,'A':A,'B':B,'C':A,'O':O}[name]
    for j,ch in enumerate(S):
        k=at+j;nx=S[(j+1)%len(S)]
        if name=='I':
            for i,m in enumerate([ch[0]]+ch[1]+[ch[1][1]+12,ch[1][2]+12]): harp.play(T['harp'],m,k*3+i*.5*(.86 if i<6 else .86),2.6,.9-.05*i,-.5+.15*i,r=.8)
            pad(k,ch,.9);low(k,ch,.9);piano.play(T['hand'],ch[0],k*3,2.9,1.,-.1,r=.5)
            if j==3: [touch(T['tune'],m,k*3+q,.5) for q,m in((1.5,67),(2,69),(2.5,70))]
            elif j in(0,2): [touch(T['tune'],m,k*3+q,1) for q,m in((1,79),(2,76 if j==0 else 77))]
        elif name=='A': hand(k,ch,nx,1.);low(k,ch,.9);pad(k,ch,.75)
        elif name=='B':
            hand(k,ch,nx,1.);low(k,ch,.95);pad(k,ch,.8)
            if j in(3,11): [touch(T['tune'],m,k*3+q,.5) for q,m in((1.5,77),(2,81),(2.5,84 if j==3 else 79))]
            if j==14: [harp.play(T['harp'],m,k*3+q,2,.8,-.4+.2*i,r=.8) for i,(q,m) in enumerate(((1,69),(1.5,72),(2,77),(2.5,81)))]
        elif name=='C':
            hand(k,ch,nx,1.);low(k,ch,1.);pad(k,ch,.9);c=ch[1]
            for i,m in enumerate([c[0]+12,c[1]+12,c[2]+12,c[3]+12,c[2]+12,c[1]+12]): harp.play(T['harp'],m,k*3+i*.5+.02,1.4,(.8,.55,.6,.68,.55,.5)[i],.35+.05*i,r=.6)
        else:
            b,c=ch;low(k,ch,1.);pad(k,ch,.9 if j<3 else 1.)
            if j<3: hand(k,ch,nx,.95);[touch(T['tune'],m,k*3+q,1) for q,m in(((1,79),(2,77)) if j==0 else ((1,77),(2,73)) if j==1 else ((1,72),(2,69)))]
            else:
                for i,m in enumerate([41,48,53,57,60,67,69,72,77]): (harp if i%2 else piano).play(T['harp' if i%2 else 'hand'],m,k*3+i*.17,6,.95-.03*i,-.4+.1*i,r=2.)
                pad(k+1,ch,.0001)
    if name=='A': line(T['tune'],MA,at,touch,0)
    if name=='B': line(T['cello'],MB,at,lambda t,m,b,d:cello.play(t,m,b,d,1.,-.12,held=True,a=.09,r=.22,vib=13,scoop=14,swell=.22,cut=4200,loose=.01,early=.05))
    if name=='C':
        line(T['violins'],MA,at,lambda t,m,b,d:[vn.play(t,m,b,d,.9,-.3,held=True,a=.11,r=.25,swell=.16,cut=5200,loose=.012,early=.06),vn.play(t,m-12,b,d,.42,.15,held=True,a=.13,r=.25,swell=.16,cut=4200,loose=.012,early=.05)])
        line(T['flute'],MA[8:],at+8,lambda t,m,b,d:flute.play(t,m,b,d-.06,.8,.3,held=True,a=.06,r=.16,vib=9,swell=.2,cut=5200,early=.035))
        # the cello answers under the long notes
        for j,q in((3,[(1,62,1),(2,60,1)]),(7,[(0,60,1),(1,58,1),(2,57,1)]),(11,[(0,59,2),(2,62,1)]),(15,[(0,60,1),(1,57,2)])): line(T['cello'],[q],at+j,lambda t,m,b,d:cello.play(t,m,b,d,.62,-.3,held=True,a=.1,r=.25,vib=10,swell=.25,cut=3000,early=.05))
    at+=n
# ---- the desk: a wooden hall, everybody close enough to hear the fingers, nobody in front of the others
desk={'tune':(HighpassFilter(110),PeakFilter(300,-1.5,.8),LowpassFilter(5200),Compressor(-30,1.8,8,180)),'hand':(HighpassFilter(48),PeakFilter(260,-2,.8),LowpassFilter(3600)),'harp':(HighpassFilter(120),HighShelfFilter(5000,1.)),'cello':(HighpassFilter(90),PeakFilter(320,-1.5,.9),PeakFilter(2400,-2,.8),Compressor(-32,2.6,20,220)),'pad':(HighpassFilter(70),PeakFilter(350,-2,.7),LowpassFilter(3200)),'violins':(HighpassFilter(180),PeakFilter(2800,-3.5,.8),LowpassFilter(7000),Compressor(-32,2.2,20,220)),'flute':(HighpassFilter(250),PeakFilter(2600,-2,.8)),'bass':(HighpassFilter(38),LowpassFilter(1400))}
LEVEL=dict(tune=-20.5,hand=-25.5,harp=-28.5,cello=-22.5,pad=-30,violins=-23.5,flute=-29,bass=-27);WET=dict(tune=.3,hand=.22,harp=.4,cello=.42,pad=.5,violins=.5,flute=.5,bass=.08)
mix=0
for k,t in T.items():
    x=fx(t.x,*desk[k]);e=np.sqrt(np.convolve((x**2).mean(0),np.ones(22050)/22050,'same'));on=e>e.max()*.06;x=x*db(LEVEL[k]-20*np.log10(np.sqrt((x[:,on]**2).mean())+1e-9)) # as loud as this while it plays
    y=x+air(x,2.3,.028,4200,200)*WET[k];mix=mix+y
    if 'stems' in sys.argv: save(y*3,OUT+'/stem-'+k+'.mp3')
mix=fx(mix,HighpassFilter(34),PeakFilter(260,-1.,.7),Compressor(-20,1.5,40,300))
np.save(OUT+'/mix.npy',mix.astype('float32'))
x=even(mix,-19,.95,7,until=LEN-3.2);x=even(x,-19,.6,4,until=LEN-3.2,half=.75);x=ceiling(x,.9);print(report(x))
save(x,OUT+'/autumn.mp3')
if 'pack' in sys.argv:
    D=HERE+'/../../src/snd/';idx=json.load(open(D+'index.json'));blob=b'';idx['golden']=[];t=0
    for n,b in ORDER:
        a=int(t*3*BEAT*SR);t+=b;e=int(t*3*BEAT*SR)+int((.25 if n!='O' else 4.)*SR);y=x[:,a:e].copy()
        if n=='O': k=int(1.5*SR);y[:,-k:]*=np.linspace(1,0,k)**1.5
        save(y,'/tmp/part.wav');subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/part.wav','-c:a','libmp3lame','-b:a','112k','-joint_stereo','1','-map_metadata','-1','-id3v2_version','0','/tmp/part.mp3'],check=True);d=open('/tmp/part.mp3','rb').read();blob+=d;idx['golden'].append([n,len(d)])
    open(D+'golden.mp3','wb').write(blob);json.dump(idx,open(D+'index.json','w'));print('golden.mp3',len(blob)//1024,'KB')
