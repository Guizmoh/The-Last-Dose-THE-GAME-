"""Decoupe les planches d'ennemis en animations utilisables par le jeu.

Convention des planches : des BLOCS de 4x4 cadres. Dans un bloc, les lignes
sont les orientations (face, dos, cote gauche, cote droit) et les colonnes
les images de l'animation. Les blocs se lisent de gauche a droite puis de
haut en bas : repos, marche, attaque, ... et la chute/mort en dernier.

La grille n'est pas devinable a partir des dimensions seules — certaines
planches espacent les sprites — donc on part de la grille attendue
(12x8 ou 8x12 cadres) et on glisse chaque coupure vers le creux le plus
proche de la projection. C'est la methode qui a marche pour les boss.
"""
from PIL import Image
import numpy as np, json, io, base64
from scipy import ndimage as nd

def masque(im):
    a=np.asarray(im.convert('RGBA')).astype(int)
    r,g,b,al=a[...,0],a[...,1],a[...,2],a[...,3]
    return ~(((r>238)&(g>238)&(b>238))|(al<16))

def coupes(prof,n,L):
    cut=[round(i*L/n) for i in range(n+1)]
    fen=max(3,L//(n*6))
    for i in range(1,n):
        a=max(1,cut[i]-fen);b=min(L-1,cut[i]+fen)
        cut[i]=a+int(np.argmin(prof[a:b]))
    return cut

def bandes(prof):
    """Nombre de bandes pleines d'une projection : c'est ce que l'image dit
    vraiment, et ca rattrape les planches dont les cellules ne sont pas
    carrees — le rapport largeur/hauteur mentait sur trois d'entre elles."""
    s=prof>max(1,prof.max()*.012)
    # une bande d'un ou deux pixels n'est pas un cadre, c'est une echarde
    mini=max(4,len(s)//40)
    n=0;deb=None
    for i,v in enumerate(s):
        if v and deb is None:deb=i
        elif not v and deb is not None:
            if i-deb>=mini:n+=1
            deb=None
    if deb is not None and len(s)-deb>=mini:n+=1
    return n

def m4(v):
    """Multiple de 4 le plus proche, au moins 4."""
    return max(4,int(round(v/4))*4)

def cadres(f):
    im=Image.open(f).convert('RGBA');W,H=im.size
    m=masque(im)
    bc,bl=bandes(m.sum(0)),bandes(m.sum(1))
    if bc==4:
        # planche a UNE animation par ligne : 4 images, pas de bloc 4x4
        nc,nl=4,bl
    elif bc%4==0 and 4<=bc<=16:
        nc,nl=bc,m4(bl)
    else:
        nc,nl=(12,8) if W>H else (8,12)
    cx=coupes(m.sum(0),nc,W);cy=coupes(m.sum(1),nl,H)
    return im,m,cx,cy,nc,nl

def ebarbe(sub,seuil=.10):
    sub=sub.copy();h,w=sub.shape
    col=sub.sum(0)
    for i in range(w):
        if 0<col[i]<seuil*h: sub[:,i]=False
        elif col[i]: break
    for i in range(w-1,-1,-1):
        if 0<col[i]<seuil*h: sub[:,i]=False
        elif col[i]: break
    return sub

# bloc, ligne : quelles animations on garde, et sous quel nom
#   d = face (dos de l ecran, le sprite nous regarde), c = cote droit
PRISES=[('marcheD',1,0),('marcheC',1,3),('attC',2,3),('attD',2,0),('mortC',-1,3),('mortD',-1,0)]

def animations(f,haut=112):
    im,m,cx,cy,nc,nl=cadres(f)
    if nc==4:
        return animations_lignes(f,im,m,cx,cy,nl,haut)
    nbx,nby=nc//4,nl//4
    nblocs=nbx*nby
    # fenetre commune a toute la planche : la creature garde sa place au sol
    FW=max(cx[i+1]-cx[i] for i in range(nc))
    FH=max(cy[j+1]-cy[j] for j in range(nl))
    out={}
    for nom,bloc,lig in PRISES:
        b=(nblocs+bloc) if bloc<0 else bloc
        bx,by=b%nbx,b//nbx
        for k in range(4):
            co=bx*4+k; li=by*4+lig
            x0,x1=cx[co],cx[co+1]; y0,y1=cy[li],cy[li+1]
            sub=ebarbe(m[y0:y1,x0:x1])
            if not sub.any():continue
            bas=int(np.where(sub)[0].max())+1
            cel=im.crop((x0,y0,x1,y1))
            px=np.asarray(cel).copy();px[...,3]=np.where(sub,px[...,3],0)
            cel=Image.fromarray(px)
            cadre=Image.new('RGBA',(FW,FH),(0,0,0,0))
            cadre.paste(cel,((FW-(x1-x0))//2,FH-bas),cel)   # cale par le bas
            kk=haut/FH
            out[nom+str(k)]=cadre.resize((max(3,round(FW*kk)),haut),Image.LANCZOS)
    return out


# Planche a une animation par ligne : ligne 0 le repos, 1 la marche,
# 2 l'attaque, l'avant-derniere la chute et la derniere le corps au sol.
LIGNES_SIMPLES=[('marcheD',1),('marcheC',1),('attC',2),('mortC',-1)]

def animations_lignes(f,im,m,cx,cy,nl,haut):
    FW=max(cx[i+1]-cx[i] for i in range(4))
    FH=max(cy[j+1]-cy[j] for j in range(nl))
    out={}
    for nom,li in LIGNES_SIMPLES:
        L=(nl+li) if li<0 else li
        for k in range(4):
            x0,x1=cx[k],cx[k+1];y0,y1=cy[L],cy[L+1]
            sub=ebarbe(m[y0:y1,x0:x1])
            if not sub.any():continue
            bas=int(np.where(sub)[0].max())+1
            cel=im.crop((x0,y0,x1,y1))
            px=np.asarray(cel).copy();px[...,3]=np.where(sub,px[...,3],0)
            cel=Image.fromarray(px)
            cadre=Image.new('RGBA',(FW,FH),(0,0,0,0))
            cadre.paste(cel,((FW-(x1-x0))//2,FH-bas),cel)
            kk=haut/FH
            out[nom+str(k)]=cadre.resize((max(3,round(FW*kk)),haut),Image.LANCZOS)
    return out
