# The alien's spaceship, cut from Miguel's picture (next/ship/source.png) into moving parts. All boxes are in the pixels of that picture.
#   python3 tools/skins/cutship.py
import os,sys,json
R=os.path.dirname(os.path.abspath(__file__));exec(open(R+'/cutnew.py').read().split('# --- pirate')[0])
sys.path.insert(0,R+'/paint')
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve
Z=2;SRC=cv2.cvtColor(cv2.imread(IN+'ship/source.png'),cv2.COLOR_BGR2RGB);b=np.clip(cv2.resize(SRC,None,fx=Z,fy=Z,interpolation=cv2.INTER_CUBIC),0,255).astype(np.float32);s=b.shape;H,W=s[:2];r,g,bl=b[...,0],b[...,1],b[...,2];yy,xx=np.mgrid[0:H,0:W].astype(np.float32);xx=(xx+.5)/Z;yy=(yy+.5)/Z
C=lambda p:[(x*Z,y*Z) for x,y in p];M=lambda p,blur=1.,curve=False:mask(s,C(p),1,blur=blur,curve=curve)
def stroke(p,w=1.6):
    m=np.zeros((H,W),np.uint8);q=smooth(np.r_[[p[0]],p,[p[-1]]].astype(float))[6:-12];cv2.polylines(m,[np.int32(q*Z*16)],False,255,int(w*Z),cv2.LINE_AA,4);return m>90
# the sky behind it, row by row
B=np.zeros((H,3),np.float32)
for y in range(H):
    q=b[y,int(1215*Z):int(1290*Z)] if y<600*Z else b[y,int(1215*Z):int(1280*Z)];B[y]=np.median(q,0)
B=cv2.GaussianBlur(B[:,None],(1,0),1,sigmaY=30) if False else nd.gaussian_filter1d(B,25,axis=0)[:,None];B=np.broadcast_to(B,s)
# --- the outline, closed by hand where a glow or the glass breaks it
mx=b.max(2);ink=((mx<92)&(bl<86)&~((bl>70)&(r<30)))|((r<70)&(g<60)&(bl<70))
NOSE=[(1090,488),(1108,492),(1118,503),(1120,511),(1140,519),(1165,535),(1185,551),(1197,561),(1202,572),(1202,590),(1194,622),(1181,646),(1166,659),(1150,664),(1136,662),(1118,669),(1090,679),(1060,687),(1040,693)]
DISH=[(585,698),(602,709),(622,720),(642,729),(662,736),(680,740),(692,744),(706,749),(725,754.5),(750,759),(780,762),(815,763),(855,760.5),(890,754.5),(915,748.5),(935,742),(948,738.5),(965,735),(985,730),(1005,721),(1022,711),(1042,695)]
JETS=[(420,458),(400,456),(380,455),(362,461),(345,472),(330,488),(320,505),(312,530),(310,550),(312,575),(318,598),(328,617),(342,633),(355,642),(375,647),(398,648),(412,652)]
CAN=[(616,300),(622,293),(628,290),(634,271),(644,248),(660,219),(680,197),(700,180),(720,167),(740,158),(760,151),(770,148),(780,147),(790,150),(797,160),(800,178),(800,205),(797,232)]
CAN2=[(617,300),(617,312),(621,320),(622,345),(622,365),(627,384)]
SHIELD=[(980,420),(1010,419),(1040,421),(1058,426),(1067,434),(1080,463),(1092,493),(1096,500)]
TIP=[(500,293),(510,291),(524,285),(538,275),(546,264),(546,255),(539,250),(531,254),(520,267),(508,275),(500,277)]
FINT=[(306,360),(310,352),(322,347),(340,344),(370,342),(400,343),(440,348),(480,359),(510,371),(535,386),(548,400)]
block=ink.copy()
for p,w in((NOSE,1.4),(DISH,1.4),(JETS,1.4),(CAN,1.2),(CAN2,1.4),(SHIELD,1.2),(TIP,1.2),(FINT,1.6)): block|=stroke(p,w)
FIN=[(311,359),(324,351),(370,347),(430,352),(480,364),(515,379),(541,399),(545,425),(500,450),(440,478),(426,478),(411,440),(381,406),(350,384),(316,369)]
HULL=[(540,440),(620,470),(690,446),(700,450),(760,470),(850,500),(950,515),(1088,512),(1110,500),(1116,512),(1160,537),(1193,563),(1197,580),(1189,620),(1165,653),(1135,656),(1040,688),(1000,712),(945,734),(815,760),(700,744),(640,723),(600,702),(560,690),(430,640),(415,600),(412,540),(425,500),(440,480),(480,455)]
lab,n=nd.label(~block);inside=(lab!=lab[0,0])|(M(FIN)>.5)|(M(HULL)>.5);lab,n=nd.label(~inside);inside=lab!=lab[0,0];inside&=~((xx>1210)|((yy>766)))|((xx<1352)&(yy<300)&(xx>1200))
lab,n=nd.label(inside);sz=nd.sum(inside,lab,range(1,n+1));keep=np.zeros(n+1,bool);keep[1:]=sz>1800;inside=keep[lab]
solid=cv2.GaussianBlur(cv2.erode(inside.astype(np.uint8),np.ones((3,3),np.uint8)).astype(np.float32),(0,0),1.3);solid=np.clip((solid-.25)/.55,0,1)
# colours run outwards under the soft rim, so no sky shows in it
core=cv2.erode(inside.astype(np.uint8),np.ones((5,5),np.uint8))>0;i=nd.distance_transform_edt(~core,return_distances=False,return_indices=True);col=np.where((~core)[...,None],b[i[0],i[1]],b)
# --- glass and gaps: whatever is only the sky seen through is taken out, and the tint of the glass stays
def sky(c):
    up=(c-B)/(255-B);dn=(B-c)/np.maximum(B,1);a=np.clip(np.maximum(up,dn).max(2),0,1);a=np.clip((a-.05)/.95,0,1);f=np.clip((c-(1-a[...,None])*B)/np.maximum(a[...,None],.02),0,255);return a,f
def flood(seeds,poly):
    l,_=nd.label((~ink)&(M(poly,0)>.5));m=np.zeros((H,W),bool)
    for x,y in seeds: k=l[int(y*Z),int(x*Z)];m|=(l==k)&(k>0)
    return cv2.dilate(m.astype(np.uint8),np.ones((3,3),np.uint8)).astype(bool)
PANE=[(628,291),(636,270),(647,248),(662,220),(682,198),(702,181),(722,169),(742,160),(763,153),(752,166),(740,181),(727,202),(716,226),(706,252),(697,280),(690,306),(685,332),(680,352),(676,356),(662,345),(648,332),(638,318),(630,303)]
PANE2=[(623,323),(632,335),(645,346),(660,358),(672,367),(680,373),(676,383),(664,381),(640,381),(630,382),(624,365),(622,345)]
OPEN=[(778,156),(790,170),(791,200),(790,232),(768,246),(752,275),(752,300),(765,316),(780,328),(720,326),(700,332),(692,372),(692,356),(700,318),(708,286),(720,250),(736,214),(752,188),(764,168)]
GAP=[(688,374),(697,374),(700,440),(686,440)];HANDS=[(925,470),(950,472),(975,462),(988,440),(984,424),(1060,430),(1064,438),(1020,452),(985,470),(965,481),(930,481),(918,478)]
FRONT=[(1062,441),(1068,441),(1080,470),(1090,498),(1088,505),(1078,506),(1076,498),(1040,487),(1010,481),(975,480),(990,470),(1020,455)]
a,f=sky(b)
pane=np.maximum(M(PANE),M(PANE2));front=M(FRONT)
air=flood([(740,260),(770,190)],OPEN)|flood([(693,390),(694,410)],GAP)|flood([(955,476),(1010,436),(935,474)],HANDS);air=np.clip(cv2.GaussianBlur(air.astype(np.float32),(0,0),.8),0,1)
base=np.dstack([col,solid*255])
glass=np.clip(np.maximum(pane,front)*solid,0,1);ga=np.clip(a*1.1+.10,0,1);mixc=glass[...,None];base[...,:3]=base[...,:3]*(1-mixc)+f*mixc;base[...,3]=255*solid*(1-glass)+255*glass*ga
base[...,3]*=(1-air);base[...,:3]=np.where((air>.5)[...,None],col,base[...,:3])
# --- the parts
HEAD=[(750,285),(752,268),(758,254),(766,245),(776,238),(790,231),(805,227),(822,226),(840,228),(856,235),(869,246),(879,261),(886,282),(888,300),(886,317),(881,333),(873,348),(863,358),(850,362),(838,360),(826,355),(812,347),(798,338),(785,328),(772,316),(760,302)]
head=np.maximum.reduce([M(HEAD,curve=True),disc(s,780.5*Z,201*Z,14*Z),disc(s,863.5*Z,190*Z,14*Z),M([(770,206),(791,206),(791,222),(800,248),(780,256),(770,232)]),M([(850,196),(862,202),(852,216),(850,238),(836,238),(840,214)])])
MAN=[(753,348),(757,338),(770,334),(790,333),(802,336),(815,346),(850,360),(864,360),(871,372),(866,385),(861,394),(871,408),(880,424),(888,429),(897,424),(902,430),(916,432),(926,440),(933,452),(930,466),(917,477),(905,489),(893,489),(887,480),(876,475),(866,480),(856,484),(847,493),(842,502),(815,500),(790,491),(768,480),(759,462),(756,440),(756,418),(757,400),(764,386),(770,378),(764,373),(756,360)]
man=np.clip(np.maximum(M(MAN),head*(yy>330)),0,1)
ROD=[(850,484),(866,477),(886,477),(890,470),(905,440),(902,434),(898,420),(902,402),(914,389),(930,382),(946,379),(957,384),(964,386),(982,377),(1010,361),(1052,336),(1062,328),(1078,320),(1110,303),(1160,278),(1200,260),(1240,244),(1290,226),(1320,216),(1327,213),(1342,212),(1350,225),(1346,238),(1335,243),(1325,239),(1300,247),(1240,266),(1216,280),(1200,287),(1150,310),(1100,334),(1082,344),(1080,354),(1070,356),(1060,360),(1010,389),(985,404),(977,411),(985,425),(987,440),(979,457),(967,468),(950,473),(936,470),(925,462),(905,487),(870,490),(858,502),(840,506),(838,498)]
rod=M(ROD)
# the thin line under the rod, and its beads
ln=np.zeros((H,W),np.uint8)
for q in([(980,416),(1010,402),(1040,383),(1062,362),(1074,351)],[(1078,350),(1110,344),(1150,326),(1180,306),(1205,286),(1211,281)],[(1215,283),(1250,279),(1285,265),(1315,248),(1331,236)]): q=smooth(np.r_[[q[0]],q,[q[-1]]].astype(float),12)[12:-24];cv2.polylines(ln,[np.int32(q*Z*16)],False,255,int(2.2*Z),cv2.LINE_AA,4)
ln=cv2.GaussianBlur(ln.astype(np.float32)/255,(0,0),.8)
near_=M([(686,443),(700,448),(720,455),(750,466),(775,475),(800,484),(830,493),(860,500),(900,507),(940,511),(1000,514),(1060,513),(1092,508),(1104,500),(1126,512),(1122,560),(940,580),(800,560),(700,520),(676,470)])
LAMP=[(481,130),(492,130),(493,137),(498,144),(497,153),(494,158),(509,168),(528,184),(528,192),(518,196),(518,231),(522,236),(519,243),(505,254),(494,264),(490,267),(484,267),(479,263),(468,253),(454,242),(451,235),(455,230),(455,196),(446,193),(445,187),(464,169),(478,158),(475,152),(475,143),(480,137)]
lamp=M(LAMP)
skyish=((a<.30)&(bl>85))|((bl>r+45)&(bl>g+45)&(bl<150)&(r<60))
def fill(img,m): # smooth skin across a hole
    ys,xs=np.nonzero(m);idx=-np.ones(m.shape,int);idx[ys,xs]=np.arange(len(ys));n=len(ys);R_=[np.arange(n)];c=[np.arange(n)];v=[np.full(n,4.)];q=np.zeros((n,3))
    for dy,dx in((0,1),(1,0),(0,-1),(-1,0)): j=idx[ys+dy,xs+dx];k=j>=0;R_.append(np.nonzero(k)[0]);c.append(j[k]);v.append(-np.ones(k.sum()));q[~k]+=img[ys+dy,xs+dx][~k]
    A=coo_matrix((np.concatenate(v),(np.concatenate(R_),np.concatenate(c))),shape=(n,n)).tocsc();o=img.copy()
    for t in range(3): o[ys,xs,t]=spsolve(A,q[:,t])
    return o
_s=save
def save(name,im,k=.78,q=90,least=300):
    _s('ufo',name,im,k/Z,q,least);META['ufo'][name]=[round(v/Z,1) for v in META['ufo'][name]]
if __name__=='__main__':
    op=np.dstack([col,solid*255])
    hd=nofringe(part(op,head),skyish);save('head',hd)
    # happy eyes, painted on
    ell=lambda x,y,rx,ry,t:(lambda c,d:((xx-x)*c+(yy-y)*d,-(xx-x)*d+(yy-y)*c))(np.cos(np.radians(t)),np.sin(np.radians(t)))
    e=np.zeros((H,W),bool);soft=np.zeros((H,W),np.float32)
    for x,y,rx,ry,t in((826,301.5,34,22.5,37),(877.5,304,11.5,24,14)): u,v=ell(x,y,rx,ry,t);d=np.hypot(u/rx,v/ry);e|=d<1;soft=np.maximum(soft,np.clip((1.09-d)*7,0,1))
    skin=hd[...,:3].copy();rim=(hd[...,3]>250)&(M(HEAD,curve=True)>.9);e2=e&rim;edge=cv2.dilate(e2.astype(np.uint8),np.ones((3,3)))>0
    q=skin.copy();i2=nd.distance_transform_edt(~(rim&~e&(skin.max(2)>120)),return_distances=False,return_indices=True);q=np.where((edge&~e2)[...,None],skin[i2[0],i2[1]],skin);sm=fill(q,e2)
    calm=soft*(xx>860);k3=cv2.GaussianBlur((calm>.02).astype(np.float32),(0,0),2*Z)[...,None];sm=sm*(1-k3)+np.array([200,198,58],np.float32)*k3;o=np.dstack([sm,soft*hd[...,3]*np.clip(cv2.GaussianBlur(cv2.erode((M(HEAD,curve=True)>.5).astype(np.float32),np.ones((5*Z,5*Z))),(0,0),Z),0,1)]);m=np.zeros((H,W),np.uint8)
    def arc(p,w):
        q=smooth(np.r_[[p[0]],p,[p[-1]]].astype(float),14)[14:-28];n=len(q)
        for i,(x,y) in enumerate(q): t=i/(n-1);cv2.circle(m,(int(x*Z*16),int(y*Z*16)),max(1,int(w/2*(.35+.65*np.sin(np.pi*t)**.6)*Z*16)),255,-1,cv2.LINE_AA,4)
    arc([(800,307),(808,293),(824,287),(841,294),(850,310)],7.5);arc([(870,312),(873,300),(879,297),(885,307)],6.5)
    mm=cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),1.2)[...,None];o[...,:3]=o[...,:3]*(1-mm)+np.array([42,10,30],np.float32)*mm;o[...,3]=np.maximum(o[...,3],mm[...,0]*255*(hd[...,3]>200));save('lids',o)
    t=under(nofringe(part(op,man),skyish),head,M([(800,335),(818,344),(838,352),(838,377),(826,374),(808,352)]),flat(s,(84,104,62)));t[...,3]*=1-near_;t=down(t,16*Z,759*Z,850*Z);save('torso',t)
    rd=nofringe(part(op,rod),skyish);rd[...,3]*=(1-man)*(1-near_)
    bar=over(np.dstack([flat(s,(46,14,24)),M([(858,486),(870,503),(946,452),(930,428)])*255]),np.dstack([flat(s,(126,52,34)),M([(864,487),(871,497),(940,449),(931,434)])*255]));rd=over(bar,rd);rd=over(np.dstack([np.broadcast_to(np.array([206,160,164],np.float32),(H,W,3)),ln*255]),rd);save('rod',rd)
    la=nofringe(part(np.dstack([b,np.full((H,W),255.,np.float32)]),lamp),(bl>r+6)&(bl>62)&(r<150));save('lamp',la)
    nr=part(base,near_);band=grow((1-near_),5*Z)*(yy<506)*(xx<935)*(xx>752);nr[...,3]*=1-np.clip(cv2.GaussianBlur(((band>.5)&(r>95)&(g<72)&(bl<74)).astype(np.float32),(0,0),1)*1.5,0,1);save('near',nr)
    # the ship without them: the back of the seat and the inside of the cockpit go on behind him
    gone=np.clip(np.maximum.reduce([grow(man,4),grow(head,4),grow(rod,4)])-near_*0,0,1);room=M([(752,331),(795,333),(812,345),(836,398),(850,470),(862,484),(960,484),(985,482),(985,512),(760,498)])
    p=paint(np.dstack([base[...,:3],base[...,3]]),np.maximum(gone,(base[...,3]<200).astype(np.float32)),4,8);tt=np.clip((yy-330)/170,0,1);dark=np.dstack([74-40*tt,16+0*tt,54-10*tt]).astype(np.float32);fr=under(base,gone,room,dark)
    # what is left of the glass and of the hull where nothing was in front stays as it was
    fr[...,3]*=1-np.clip(grow(lamp,3)*(yy>131)*(yy<271),0,1);fr[...,3]*=1-np.clip(M([(480,262),(493,262),(492,271.5),(481,271.5)]),0,1);fr[...,3]*=1-np.clip(M([(746,240),(772,214),(788,234),(806,226),(812,334),(778,325),(750,324)]),0,1);fr[...,3]*=1-np.clip(M([(806,222),(1370,196),(1370,300),(1000,417),(976,470),(960,479),(864,477),(838,400),(812,345),(800,300)])*(1-M([(978,416),(1100,400),(1110,512),(975,512)])),0,1);fr=over(fr,nr);save('far',fr,.78,90,900)
    # the planet
    P=(xx>1290)&(xx<1462)&(yy>611.5)&(yy<750);bright=(np.maximum(r,g)>150)&P;disc_=np.hypot(xx-1376,yy-694.5)<48;m=(bright|disc_)&~((xx<1318)&(yy<650))&~((xx>1425)&(yy>712))&~((xx>1395)&(yy<642))&~((xx<1345)&(yy>745-6)&(xx<1342)&(yy>737))
    m&=~((M([(1316,712),(1321,705),(1329,701),(1332,711),(1322,715)])>.5)|(M([(1413,664),(1424,658),(1432,660),(1429,667),(1419,673)])>.5))&(yy>613)
    lab,n=nd.label(m);k=np.argmax(nd.sum(m,lab,range(1,n+1)))+1;m=lab==k;c2=cv2.erode(m.astype(np.uint8),np.ones((5,5),np.uint8))>0;j=nd.distance_transform_edt(~c2,return_distances=False,return_indices=True);pc=np.where((~c2)[...,None],b[j[0],j[1]],b);save('float',np.dstack([pc,255*np.clip((cv2.GaussianBlur(m.astype(np.float32),(0,0),1.6)-.2)/.6,0,1)]),1.)
    print(json.dumps(META['ufo']))
