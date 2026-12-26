# Pakaian tokoh pemain akhwat, diturunkan dari tekstur Aisyah: jilbab merah muda, tunik hijau laut, bawahan biru malam.
# python akhwat.py  (jalankan setelah kartun.py; roknya dibuat di js/people.js)
import cv2,numpy as np
from PIL import Image
from kartun import mesh,O
def baca(f):return np.array(Image.open(O+f+'.webp'))
def tulis(a,f,q=86):Image.fromarray(a).save(O+f+'.webp',quality=q,method=5)
def hx(c):return np.array([c>>16&255,c>>8&255,c&255],np.float32)
def kain(Y,mid,c):  # terang-gelap kain lama dipertahankan, warnanya diganti
  k=np.clip(Y/mid,.35,1.5)[...,None];g=hx(c);return np.clip(np.where(k<1,g*(k*.72+.28),g+(255-g)*(k-1)*.35),0,255)
h,g=mesh('aisyah');pos=g['pos'].reshape(-1,3);uv=g['uv'].reshape(-1,2);idx=g['idx'].reshape(-1,3);a,c,_=[x for x in h['groups'] if 'body' in x[2]][0]
bn=[q['n'] for q in h['bones']];kk=np.array([1 if('Foot' in n or 'Toe' in n) else 0 for n in bn]);D=kk[g['si'].reshape(-1,4)[np.arange(len(pos)),g['sw'].reshape(-1,4).argmax(1)]]
b=baca('aisyah_body_c')[...,:3];N=b.shape[0];ty=np.full((N,N),9.,np.float32);sepatu=np.zeros((N,N),bool)  # tinggi badan tiap piksel
for t in idx[a//3:(a+c)//3]:
  p=np.c_[uv[t,0]*N,(1-uv[t,1])*N];x0,y0=np.floor(p.min(0)-1).astype(int);x1,y1=np.ceil(p.max(0)+1).astype(int);yy,xx=np.mgrid[max(0,y0):min(N,y1),max(0,x0):min(N,x1)];d=(p[1,0]-p[0,0])*(p[2,1]-p[0,1])-(p[2,0]-p[0,0])*(p[1,1]-p[0,1])
  if abs(d)<1e-6 or not xx.size:continue
  u=((xx-p[0,0])*(p[2,1]-p[0,1])-(p[2,0]-p[0,0])*(yy-p[0,1]))/d;v=((p[1,0]-p[0,0])*(yy-p[0,1])-(xx-p[0,0])*(p[1,1]-p[0,1]))/d;m=(u>-.06)&(v>-.06)&(u+v<1.06);ty[yy[m],xx[m]]=(pos[t[0],1]*(1-u-v)+pos[t[1],1]*u+pos[t[2],1]*v)[m]
  if D[t].sum()>1 and p[:,1].max()<N*.30:sepatu[yy[m],xx[m]]=1
yy,xx=np.mgrid[0:N,0:N]/N;Y=cv2.cvtColor(b,cv2.COLOR_RGB2GRAY).astype(np.float32);sepatu=cv2.dilate(sepatu.astype(np.uint8),np.ones((9,9)))>0;tangan=(yy<.30)&((xx<.337)|(xx>.663))&~sepatu;kaki=sepatu;celana=(yy>.62)&((xx<.298)|(xx>.702))&(ty<.43);tun=~(tangan|kaki|celana)
o=b.astype(np.float32);o[celana]=kain(Y,92,0x2c3a60)[celana];T=kain(Y,100,0x1f7a78);T=np.where((ty<.405)[...,None]&(ty>.385)[...,None],hx(0xf0c987),T);o[tun]=T[tun];o[kaki]=np.minimum(kain(Y,90,0x2a2430),70)[kaki]
lengan=(yy>.37)&(yy<.63)&((np.abs(xx-.066)<.006)|(np.abs(xx-.934)<.006))&(ty<9);o[lengan]=hx(0xf0c987);tulis(o.astype(np.uint8),'akhwat_body_c')
H=baca('aisyah_head_c')[...,:3];hs=cv2.cvtColor(H,cv2.COLOR_RGB2HSV);Y=cv2.cvtColor(H,cv2.COLOR_RGB2GRAY).astype(np.float32);N=H.shape[0];yy,xx=np.mgrid[0:N,0:N]/N
mata=np.hypot(xx-.263,yy-.932)<.10;mulut=(xx<.135)&(yy>.72)&(yy<.85);kerudung=(hs[...,1]<62)&(Y>70)&~mata&~mulut;w=cv2.GaussianBlur(cv2.morphologyEx(kerudung.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8)).astype(np.float32),(0,0),1.2)[...,None]
wajah=H.astype(np.float32)*np.array([1.05,1.03,1.02],np.float32);o=np.clip(wajah,0,255)*(1-w)+kain(Y,214,0xe9a3a0)*w
# alis sedikit lebih tebal dan bibir lebih lembut supaya wajahnya tidak kembar dengan Aisyah
R=np.hypot((xx-.5)/.052,(yy-.408)/.026);bb=np.clip(1.25-R,0,1)[...,None]*.45;o=o*(1-bb)+np.array([206,120,104],np.float32)*bb
for s in(-1,1):
  t=np.clip((np.abs(xx-.5)-.030)/.078,0,1);ok=((xx-.5)*s>.030)&((xx-.5)*s<.108);yb=.252-.012*np.sin(t*2.2)+.004*t;m=np.clip(1.3-np.abs(yy-yb)/(.0062*(1-.55*t)+.0008),0,1)*ok;o=o*(1-m[...,None]*.85)+np.array([52,34,28],np.float32)*m[...,None]*.85
tulis(np.clip(o,0,255).astype(np.uint8),'akhwat_head_c')
P=baca('aisyah_op_c');Y=cv2.cvtColor(P[...,:3],cv2.COLOR_RGB2GRAY).astype(np.float32);m=(Y>90)[...,None];P[...,:3]=np.where(m,kain(Y,205,0xe9a3a0),P[...,:3]).astype(np.uint8);tulis(P,'akhwat_op_c')
