"""Fabrique la carte jouable de l'etage Hopital A a partir des six tuiles.

Trois etapes :
  1. assemblage des tuiles en une planche 3144x1568 ;
  2. classement des pixels : vide (noir), mur (pierre claire qui borde le
     vide), sol (le reste) ;
  3. mise en relation : on perce les cloisons la ou elles sont les plus
     minces jusqu'a ce que TOUT le sol soit d'un seul tenant. C'est la
     garantie demandee : on ne peut pas se retrouver bloque.
"""
from PIL import Image
import numpy as np
from scipy import ndimage as nd

TW,TH=1048,784
ORDRE=[['12.png','13.png','14.png'],['15.png','16.webp','17.png']]

def planche():
    big=Image.new('RGB',(TW*3,TH*2))
    for ry,row in enumerate(ORDRE):
        for cx,f in enumerate(row):
            im=Image.open(f).convert('RGB')
            if im.size!=(TW,TH): im=im.resize((TW,TH),Image.LANCZOS)
            big.paste(im,(cx*TW,ry*TH))
    return big

def classe(big):
    a=np.asarray(big).astype(np.int16)
    r,g,b=a[...,0],a[...,1],a[...,2]
    L=(0.299*r+0.587*g+0.114*b)
    vide=L<52
    proche=nd.binary_dilation(vide,np.ones((17,17),bool))
    mur=((L>112)&((r-b)>10))&proche
    bloc=vide|mur
    # on enleve le grain : eclats de blocage isoles, puis trous minuscules
    bloc=nd.binary_opening(bloc,np.ones((5,5),bool))
    bloc=nd.binary_closing(bloc,np.ones((5,5),bool))
    libre=~bloc
    lab,n=nd.label(libre)
    if n:
        t=nd.sum(np.ones_like(lab),lab,range(1,n+1))
        petits=np.isin(lab,[i+1 for i,v in enumerate(t) if v<900])
        libre&=~petits
    return vide,libre

def relier(libre,largeur=15):
    """Perce les cloisons les plus minces jusqu'a un sol d'un seul tenant."""
    H,W=libre.shape
    perces=[]
    for tour in range(400):
        lab,n=nd.label(libre)
        if n<=1: break
        t=nd.sum(np.ones_like(lab),lab,range(1,n+1))
        # distance au sol le plus proche, et identite de ce sol
        d,(iy,ix)=nd.distance_transform_edt(lab==0,return_indices=True)
        proprio=lab[iy,ix]
        best=None
        # une arete : deux pixels bloques voisins dont les sols les plus
        # proches different. Le cout est l'epaisseur du mur a cet endroit.
        for dy,dx in ((0,1),(1,0)):
            A=proprio[:H-dy,:W-dx];B=proprio[dy:,dx:]
            DA=d[:H-dy,:W-dx];DB=d[dy:,dx:]
            m=(A>0)&(B>0)&(A!=B)
            if not m.any(): continue
            cout=np.where(m,DA+DB,1e9)
            k=np.argmin(cout)
            c=cout.flat[k]
            if best is None or c<best[0]:
                y,x=np.unravel_index(k,cout.shape)
                best=(c,y,x,dy,dx)
        if best is None: break
        c,y,x,dy,dx=best
        p1=(iy[y,x],ix[y,x]);p2=(iy[y+dy,x+dx],ix[y+dy,x+dx])
        # on creuse un couloir droit entre les deux bords de sol
        nstep=int(max(abs(p2[0]-p1[0]),abs(p2[1]-p1[1])))+1
        for s in range(nstep+1):
            yy=int(round(p1[0]+(p2[0]-p1[0])*s/max(1,nstep)))
            xx=int(round(p1[1]+(p2[1]-p1[1])*s/max(1,nstep)))
            y0,y1=max(0,yy-largeur),min(H,yy+largeur+1)
            x0,x1=max(0,xx-largeur),min(W,xx+largeur+1)
            libre[y0:y1,x0:x1]=True
        perces.append((int(p1[1]),int(p1[0]),int(p2[1]),int(p2[0]),float(c)))
    return libre,perces

if __name__=='__main__':
    big=planche();big.save('hopA_brut.png')
    vide,libre=classe(big)
    lab,n=nd.label(libre)
    t=nd.sum(np.ones_like(lab),lab,range(1,n+1))
    print('avant : %d zones, la plus grande = %.1f %% du sol'%(n,100*max(t)/t.sum()))
    libre,perces=relier(libre)
    lab,n=nd.label(libre)
    t=nd.sum(np.ones_like(lab),lab,range(1,n+1))
    print('apres : %d zones, la plus grande = %.1f %% du sol · %d percees'
          %(n,100*max(t)/t.sum(),len(perces)))
    np.save('hopA_libre.npy',libre)
    pal=np.array([[70,205,120],[235,170,60],[18,10,26]],np.uint8)
    cls=np.where(libre,0,np.where(vide,2,1)).astype(np.uint8)
    mix=(pal[cls]*0.62+np.asarray(big)*0.38).astype(np.uint8)
    Image.fromarray(mix).resize((1572,784),Image.NEAREST).save('hopA_cls4.png')
    print('ecrit hopA_cls4.png')
