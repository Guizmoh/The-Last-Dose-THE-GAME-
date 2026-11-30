"""Les six tuiles de l'etage Egouts A.

Deux choses les distinguent des tuiles d'hopital :

1. elles portent de larges plages noires (le hors-carte) en haut pour la
   rangee du haut, en bas pour celle du bas. Un recadrage centre aurait rendu
   la moitie de certaines salles injouable, alors la fenetre 3:2 glisse la ou
   il y a le plus de decor ;

2. l'eau n'est pas du sol. On ne patauge pas dans un egout : le turquoise est
   bloque au meme titre que la pierre. Comme une salle doit rester d'un seul
   tenant, on relie ce qui ne communique pas par le chemin le MOINS cher, et
   l'eau coute huit fois la pierre : l'ouverture se fait dans une cloison
   chaque fois que c'est possible, et on ne traverse une mare que s'il n'y a
   vraiment pas d'autre passage.
"""
from PIL import Image
import numpy as np, json, io, base64, heapq
from scipy import ndimage as nd
import sys
sys.path.insert(0,'.')
from tuiles import W, H, PAS

A='/home/user/The-Last-Dose-THE-GAME-/assets/'
GW,GH=W//PAS,H//PAS

def recadre(f):
    im=Image.open(A+f).convert('RGB')
    w,h=im.size
    hh=int(round(w*H/W))
    a=np.asarray(im).astype(int)
    L=.299*a[...,0]+.587*a[...,1]+.114*a[...,2]
    plein=(L>46).mean(1)
    cum=np.concatenate([[0],np.cumsum(plein)])
    best,by=-1,0
    for y in range(0,h-hh+1,4):
        v=cum[y+hh]-cum[y]
        if v>best:best,by=v,y
    return im.crop((0,by,w,by+hh)).resize((W,H),Image.LANCZOS),by,100*best/hh

def cases(x):
    """moyenne par case de collision"""
    return x[:GH*PAS,:GW*PAS].reshape(GH,PAS,GW,PAS).mean((1,3))

def classe(im):
    a=np.asarray(im).astype(int)
    r,g,b=a[...,0],a[...,1],a[...,2]
    L=.299*r+.587*g+.114*b
    # l'eau : turquoise franc. Le vert ET le bleu l'emportent sur le rouge,
    # ce qui laisse de cote la mousse des murs, qui est jaune-vert.
    eauPx=((g>r+18)&(b>r+10)&(g>60)).astype(float)
    g_=cases(L); r_=cases(r.astype(float)); b_=cases(b.astype(float))
    eau=cases(eauPx)>.45
    tri=np.sort(g_.ravel())
    pv=tri[int(.26*len(tri))]; pc=tri[int(.74*len(tri))]
    vide=g_<=pv
    proche=nd.binary_dilation(vide,np.ones((3,3)))
    mur=(g_>=pc)&((r_-b_)>=6)&proche
    dur=nd.binary_opening(vide|mur,np.ones((2,2)))|eau   # l'eau ne s'erode pas
    return dur,eau

# Les quatre bouches de porte, en cases. Le jeu ouvre une salle par le
# milieu de chaque bord : il faut que ces bouches soient libres ET reliees
# au reste, sinon on entre dans une mare et on ne va nulle part.
DOORW=48//PAS//1          # demi-largeur d'ouverture, en cases (48 px monde)
def bouches():
    mx,my=GW//2,GH//2
    d=3                   # profondeur depuis le bord
    return [[(y,x) for y in range(0,d) for x in range(mx-3,mx+3)],
            [(y,x) for y in range(GH-d,GH) for x in range(mx-3,mx+3)],
            [(y,x) for x in range(0,d) for y in range(my-3,my+3)],
            [(y,x) for x in range(GW-d,GW) for y in range(my-3,my+3)]]

def relier(bloc,eau):
    """Relie tout le sol en creusant le chemin le moins cher. Pierre = 1,
       eau = 8 : on ouvre une cloison plutot que de combler une mare."""
    cout=np.where(~bloc,0,np.where(eau,8,1)).astype(float)
    perces=0
    # on degage d'abord les bouches de porte, puis on les laisse etre
    # rattachees comme n'importe quelle autre zone de sol
    for bo in bouches():
        for y,x in bo:bloc[y,x]=False
    cout=np.where(~bloc,0,np.where(eau,8,1)).astype(float)
    for _ in range(80):
        lab,n=nd.label(~bloc)
        if n<=1:break
        t=nd.sum(np.ones_like(lab),lab,range(1,n+1))
        # les ilots d'une ou deux cases ne valent pas un couloir : on les ferme
        petit=[i+1 for i,v in enumerate(t) if v<6]
        if petit:bloc|=np.isin(lab,petit);cout=np.where(~bloc,0,np.where(eau,8,1));continue
        gros=int(np.argmax(t))+1
        # Dijkstra depuis toute la grande zone
        D=np.full((GH,GW),np.inf);prev={}
        tas=[]
        for y,x in zip(*np.where(lab==gros)):
            D[y,x]=0;heapq.heappush(tas,(0.,int(y),int(x)))
        cible=None
        while tas:
            d,y,x=heapq.heappop(tas)
            if d>D[y,x]:continue
            if lab[y,x]>0 and lab[y,x]!=gros:cible=(y,x);break
            for dy,dx in((0,1),(0,-1),(1,0),(-1,0)):
                ny,nx=y+dy,x+dx
                if not(0<=ny<GH and 0<=nx<GW):continue
                nd2=d+cout[ny,nx]
                if nd2<D[ny,nx]:D[ny,nx]=nd2;prev[(ny,nx)]=(y,x);heapq.heappush(tas,(nd2,ny,nx))
        if cible is None:break
        p=cible
        while p in prev:
            y,x=p
            bloc[max(0,y-1):y+2,max(0,x-1):x+2]=False
            p=prev[p]
        cout=np.where(~bloc,0,np.where(eau,8,1))
        perces+=1
    return bloc,perces

def rect(bloc):
    vu=np.zeros_like(bloc);out=[]
    for y in range(GH):
        for x in range(GW):
            if not bloc[y,x] or vu[y,x]:continue
            w2=1
            while x+w2<GW and bloc[y,x+w2] and not vu[y,x+w2]:w2+=1
            h2=1
            while y+h2<GH and bloc[y+h2,x:x+w2].all() and not vu[y+h2,x:x+w2].any():h2+=1
            vu[y:y+h2,x:x+w2]=True
            out.append([x*PAS*2,y*PAS*2,w2*PAS*2,h2*PAS*2])
    return out

if __name__=='__main__':
    data={}
    for i in range(1,7):
        im,by,pc=recadre('egoutA-%d.png'%i)
        bloc,eau=classe(im)
        avant=nd.label(~bloc)[1]
        bloc,perces=relier(bloc,eau)
        lab,n=nd.label(~bloc)
        b=io.BytesIO();im.save(b,'WEBP',quality=84,method=6)
        m=rect(bloc)
        data['ego%d'%i]={'src':'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode(),
                         'murs':m}
        im.save('apercu_ego%d.png'%i)
        np.save('bloc_ego%d.npy'%i,bloc)
        print('ego%d  y=%-4d %2.0f%% decor · eau %4.1f%% · %2d zones -> %d (%d percees) · %3d murs'
              %(i,by,pc,100*eau.mean(),avant,n,perces,len(m)))
    json.dump(data,open('egoutA.json','w'))
