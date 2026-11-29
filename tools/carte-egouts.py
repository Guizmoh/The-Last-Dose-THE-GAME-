"""Les six tuiles de l'etage Egouts A, preparees comme celles de l'hopital.

Une difference : ces tuiles-la portent de larges plages noires (le hors-carte)
en haut pour la rangee du haut, en bas pour celle du bas. Un recadrage centre
aurait donc rendu la moitie de certaines salles injouable. On fait donc
glisser la fenetre 3:2 la ou il y a le plus de decor.
"""
from PIL import Image
import numpy as np, json, io, base64
from scipy import ndimage as nd
import sys
sys.path.insert(0,'.')
from tuiles import murs, W, H

A='/home/user/The-Last-Dose-THE-GAME-/assets/'

def recadre(f):
    im=Image.open(A+f).convert('RGB')
    w,h=im.size
    hh=int(round(w*H/W))
    a=np.asarray(im).astype(int)
    L=.299*a[...,0]+.587*a[...,1]+.114*a[...,2]
    plein=(L>46).mean(1)                      # part de decor par ligne
    cum=np.concatenate([[0],np.cumsum(plein)])
    best,by=-1,0
    for y in range(0,h-hh+1,4):
        v=cum[y+hh]-cum[y]
        if v>best:best,by=v,y
    print('  %-16s fenetre y=%d · %.0f %% de decor'%(f,by,100*best/hh))
    return im.crop((0,by,w,by+hh)).resize((W,H),Image.LANCZOS)

if __name__=='__main__':
    data={}
    for i in range(1,7):
        im=recadre('egoutA-%d.png'%i)
        b=io.BytesIO();im.save(b,'WEBP',quality=84,method=6)
        data['ego%d'%i]={'src':'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode(),
                         'murs':murs(im)}
        im.save('apercu_ego%d.png'%i)
        print('ego%-3d %4.0f ko · %3d murs'%(i,len(b.getvalue())/1024,len(data['ego%d'%i]['murs'])))
    json.dump(data,open('egoutA.json','w'))
