"""Redecoupe des creatures par SILHOUETTES, pas par grille.

La grille coupait des jambes (infirmiere rousse), mettait quatre nourrissons
dans une image et laissait la flamme d'un tir dans l'image d'a cote. Ici on
part des composantes connexes : les gros morceaux sont des corps, on les range
en lignes et colonnes d'apres leur centre, et chaque petit morceau (flamme,
crachat, echarde) rejoint le corps le plus proche.
Chaque cadre est serre sur son contenu, symetrique autour de l'axe du corps
(le jeu dessine centre et cale par les pieds)."""
from PIL import Image
import numpy as np, json, io, base64, glob, sys
from scipy import ndimage as nd
sys.path.insert(0,'.')
from atlas_ennemis import NOMS,CIBLE
from ennemis import masque
GRILLE={'53':(8,12),'68':(4,6),'70':(4,6)}
def grappes(v,n):
    """range des centres 1D en n paquets par les plus grands ecarts"""
    o=np.argsort(v);s=np.array(v)[o];d=np.diff(s)
    c=np.sort(np.argsort(d)[-(n-1):]) if n>1 else []
    lab=np.zeros(len(v),int);k=0
    for i,idx in enumerate(o):
        lab[idx]=k
        if i in c:k+=1
    return lab
def lire(num):
    f=[x for x in glob.glob(num+'.*') if x.endswith(('.webp','.png'))][0]
    im=Image.open(f).convert('RGBA');W,H=im.size;m=masque(im)
    nc,nl=GRILLE.get(num,(12,8) if W>H else (8,12))
    # erosion legere : separe deux corps qui se touchent d'un pixel
    for er in (0,1,2,3,4):
        k=nd.binary_erosion(m,iterations=er) if er else m
        lab,n=nd.label(k,np.ones((3,3)))
        t=nd.sum(k,lab,range(1,n+1));cell=W*H/(nc*nl)
        gros=[i+1 for i in range(n) if t[i]>cell*.07]
        ob=nd.find_objects(lab)
        trop=[i for i in gros if ob[i-1][1].stop-ob[i-1][1].start>W/nc*1.75 or ob[i-1][0].stop-ob[i-1][0].start>H/nl*1.6]
        if len(gros)>=nc*nl and not trop:break
    cx=[(ob[i-1][1].start+ob[i-1][1].stop)/2 for i in gros];cy=[(ob[i-1][0].start+ob[i-1][0].stop)/2 for i in gros]
    bas=[ob[i-1][0].stop for i in gros]
    return im,m,lab,gros,ob,cx,cy,bas,nc,nl,er,trop
if __name__=='__main__':
    for num,nom in NOMS.items():
        im,m,lab,gros,ob,cx,cy,bas,nc,nl,er,trop=lire(num)
        cs=grappes(cx,nc);ls=grappes(cy,nl)
        c={}
        for a,b in zip(ls,cs):c[(a,b)]=c.get((a,b),0)+1
        print(num,nom.ljust(11),im.size,(nc,nl),'corps',len(gros),'/',nc*nl,'erosion',er,'trop larges',len(trop),
              'cases vides',nc*nl-len(c),'doubles',sum(v>1 for v in c.values()))
