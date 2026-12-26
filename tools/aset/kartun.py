# Tekstur Rocketbox -> gaya animasi: bidang warna rata, tepi tegas, iris besar. Perlu opencv-python-headless, numpy, pillow.
# ROCKETBOX=/jalan/ke/Microsoft-Rocketbox python kartun.py [nama...]
import cv2,numpy as np,json,base64,struct,glob,os,sys,re
from concurrent.futures import ProcessPoolExecutor
D=os.path.dirname(os.path.abspath(__file__));O=D+'/../../assets/chars/';R=os.environ.get('ROCKETBOX','Microsoft-Rocketbox').rstrip('/')+'/Assets/'
C=dict(re.findall(r"(\w+)='((?:Avatars|Animals)/[^']+)'",open(D+'/tex.py').read()));HERO={'raka','fikri','syekh','aisyah','hassan'}
def mesh(k):
  b=base64.b64decode(json.load(open(O+k+'.json'))['b64']);n=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+n]);T=dict(Float32Array='<f4',Uint8Array='u1',Int8Array='i1',Uint16Array='<u2');g={}
  for nm,t,off,ln in h['buf']:g[nm]=np.frombuffer(b,T[t],ln,4+n+off)
  return h,g
def rata(im,sp,sr,it=1):
  for _ in range(it):im=cv2.pyrMeanShiftFiltering(im,sp,sr,maxLevel=2)
  return im
def warna(im,sat=1.16,lv=11):
  hsv=cv2.cvtColor(im.astype(np.float32)/255,cv2.COLOR_BGR2HSV);v=hsv[...,2];q=np.floor(v*lv)/lv+.5/lv;f=v*lv-np.floor(v*lv);s=np.clip((f-.5)/.16+.5,0,1);q=(np.floor(v*lv)+s)/lv
  hsv[...,2]=np.clip(q*.75+v*.25,0,1);hsv[...,1]=np.clip(hsv[...,1]*sat,0,1);return (cv2.cvtColor(hsv,cv2.COLOR_HSV2BGR)*255).clip(0,255).astype(np.uint8)
def rambut(im): # pirang -> cokelat tua
  h,w=im.shape[:2];yy,xx=np.mgrid[0:h,0:w].astype(np.float32);yy/=h;xx=abs(xx/w-.5);a=cv2.cvtColor(im,cv2.COLOR_BGR2LAB)[...,1].astype(np.float32)
  luar=np.clip((np.maximum((xx/.185)**2+((yy-.33)/.20)**2,0)-1)*6,0,1);batas=np.clip((.46-yy)/.05,0,1);telinga=1-np.exp(-(((xx-.265)/.032)**2+((yy-.37)/.055)**2)**2)
  m=cv2.GaussianBlur(luar*batas*telinga*np.clip((147-cv2.GaussianBlur(a,(0,0),w/90))/6,0,1),(0,0),w/170)[...,None];Y=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32)[...,None]/255
  return np.clip(im*(1-m)+np.array([38,54,78],np.float32)*(Y*1.1+.02)*m,0,255).astype(np.uint8)
def mata(k,im):
  h,g=mesh(k);bn=[b['n'] for b in h['bones']];H=im.shape[0];si=g['si'].reshape(-1,4);sw=g['sw'].reshape(-1,4);pos=g['pos'].reshape(-1,3);uv=g['uv'].reshape(-1,2);gr=[x for x in h['groups'] if 'head' in x[2]];ok=np.zeros(len(pos),bool)
  for a,c,_ in gr:ok[g['idx'][a:a+c]]=1
  done=[]
  for e in('LEye','REye'):
    if e not in bn:continue
    j=bn.index(e);w=((si==j)*sw).sum(1);s=np.where(ok&(w>200))[0]
    if len(s)<8:continue
    P=pos[s];i=s[P[:,2].argmax()][None];u=uv[i].mean(0);near=s[P[:,2]>np.median(P[:,2])];A=np.linalg.norm(pos[near]-pos[i].mean(0),axis=1);B=np.linalg.norm(uv[near]-u,axis=1);m=(A>.004)&(A<.014);sk=np.median(B[m]/A[m]) if m.any() else 2.
    x,y=u[0]*H,(1-u[1])*H
    if any(abs(x-a)+abs(y-b)<H*.01 for a,b in done):continue
    r=.0083*sk*H;done.append((x,y));r*=1.22
    col=im[int(y+r*.42)%H,int(x)%H].astype(float);hsv=cv2.cvtColor(np.uint8([[col]]),cv2.COLOR_BGR2HSV)[0,0].astype(float);base=cv2.cvtColor(np.uint8([[[hsv[0] if hsv[1]>50 else 12,min(205,max(120,hsv[1]*1.15)),min(150,max(88,hsv[2]*1.2))]]]),cv2.COLOR_HSV2BGR)[0,0].astype(float)
    n=int(r*5);x0,y0=int(x)-n,int(y)-n;yy,xx=np.mgrid[y0:y0+2*n,x0:x0+2*n].astype(np.float32);rr=np.hypot(xx-x,yy-y);p=im[max(0,y0):y0+2*n,max(0,x0):x0+2*n].astype(np.float32);cy,cx=max(0,-y0),max(0,-x0);rr=rr[cy:cy+p.shape[0],cx:cx+p.shape[1]];yy=yy[cy:cy+p.shape[0],cx:cx+p.shape[1]];xx=xx[cy:cy+p.shape[0],cx:cx+p.shape[1]]
    def blend(p,col,m):return p*(1-m[...,None])+np.array(col,np.float32)*m[...,None]
    sm=lambda a,b,v:np.clip((v-a)/(b-a),0,1);p=blend(p,(238,242,246),1-sm(r*2.3,r*3.1,rr));t=sm(-r,r,yy-y)
    irc=base[None,None]*(.62+.85*t[...,None]);m=1-sm(r*.96,r*1.04,rr);p=p*(1-m[...,None])+irc*m[...,None];p=blend(p,(24,18,22),(sm(r*.80,r*.88,rr))*(1-sm(r*1.0,r*1.10,rr)));p=blend(p,(16,12,14),1-sm(r*.42,r*.50,rr))
    for dx,dy,q in((-.34,-.40,.27),(.36,.34,.13)):p=blend(p,(255,255,255),1-sm(r*q*.85,r*q,np.hypot(xx-x-dx*r,yy-y-dy*r)))
    im[max(0,y0):y0+2*n,max(0,x0):x0+2*n]=p.clip(0,255)
  return im
def go(k):
  out=[];hero=k in HERO;an='Animals' in C[k]
  for f in sorted(glob.glob(R+C[k]+'/Textures/*.tga')):
    b=os.path.basename(f)[:-4];part='body' if 'body' in b else 'head' if 'head' in b else 'op' if('opacity' in b or 'keff' in b) else 'body';typ='n' if 'normal' in b else 'c'
    if typ=='n' and part!='body':continue
    from PIL import Image
    pi=Image.open(f);al=np.array(pi)[...,3] if pi.mode=='RGBA' else None;im=cv2.cvtColor(np.array(pi.convert('RGB')),cv2.COLOR_RGB2BGR);im=cv2.resize(im,(1024,1024*im.shape[0]//im.shape[1]),interpolation=cv2.INTER_AREA)
    if typ=='n':im=rata(cv2.GaussianBlur(im,(0,0),3),10,22);sz=512 if hero else 256
    else:
      if part=='head':im=rata(cv2.bilateralFilter(im,9,34,7),9,17,2);im=warna(im,1.14,14);im=rambut(im) if k=='m16' else im;im=mata(k,im)
      elif part=='op':im=rata(im,8,18);im=warna(im,1.1,10)
      else:im=rata(cv2.bilateralFilter(im,9,40,7),12,24,2);im=warna(im,1.22,10)
      sz=1024 if hero and part!='op' else 512
    im=cv2.resize(im,(sz,sz*im.shape[0]//im.shape[1]),interpolation=cv2.INTER_AREA);rgb=cv2.cvtColor(im,cv2.COLOR_BGR2RGB)
    if al is not None and typ=='c' and part=='op':rgb=np.dstack([rgb,cv2.resize(al,(rgb.shape[1],rgb.shape[0]),interpolation=cv2.INTER_AREA)])
    fn=f'{O}{k}_{part}_{typ}.webp';Image.fromarray(rgb).save(fn,quality=84 if typ=='c' else 78,method=5);out.append((os.path.basename(fn),rgb.shape,os.path.getsize(fn)//1024))
  for f in(f'{k}_head_n',f'{k}_op_n'):
    if os.path.exists(O+f+'.webp'):os.remove(O+f+'.webp')
  return k,sum(o[2] for o in out)
if __name__=='__main__':
  with ProcessPoolExecutor(4) as e:
    for r in e.map(go,sys.argv[1:] or list(C)):print(*r,flush=True)
