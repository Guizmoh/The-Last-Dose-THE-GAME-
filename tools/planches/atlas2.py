import sys;sys.path.insert(0,'.')
import json,io,base64
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
import decoupe2 as D, ennemis
SEUIL={'45':200}
ERO={'45':0}
_m0=ennemis.masque
def charge(num):
    if num=='cmdt':
        im=Image.open('/home/user/The-Last-Dose-THE-GAME-/assets/planche-commandant.webp').convert('RGBA');nc,nl=22,4
    else:
        import glob
        f=[x for x in glob.glob(num+'.*') if x.endswith(('.webp','.png'))][0]
        im=Image.open(f).convert('RGBA');nc,nl=D.GRILLE.get(num,(12,8) if im.width>im.height else (8,12))
    a=np.asarray(im);
    m=(a[...,3]>=SEUIL[num]) if num in SEUIL else (a[...,3]>=100 if num=='cmdt' else D.masque(im))
    return im,m,nc,nl
def corps(num):
    im,m,nc,nl=charge(num);H,W=m.shape;best=None
    cell=W*H/(nc*nl)
    for er in range(0,7):
        for lim in (.07,.045,.03):
            k=nd.binary_erosion(m,iterations=er) if er else m
            lab,n=nd.label(k,np.ones((3,3)));t=nd.sum(k,lab,range(1,n+1))
            ob=nd.find_objects(lab)
            gros=[i+1 for i in range(n) if t[i]>cell*lim]
            trop=sum(1 for i in gros if ob[i-1][1].stop-ob[i-1][1].start>W/nc*1.75 or ob[i-1][0].stop-ob[i-1][0].start>H/nl*1.6)
            sc=abs(len(gros)-nc*nl)+3*trop+er*.01
            if best is None or sc<best[0]:best=(sc,er,lim,lab,gros,ob,trop)
        if best[0]<.5:break
    sc,er,lim,lab,gros,ob,trop=best
    cx=np.array([(ob[i-1][1].start+ob[i-1][1].stop)/2 for i in gros]);cy=np.array([(ob[i-1][0].start+ob[i-1][0].stop)/2 for i in gros])
    li=D.grappes(cy,nl);co=D.grappes(cx,nc)
    # chaque pixel rejoint le corps le plus proche
    mk=np.isin(lab,gros);d,(iy,ix)=nd.distance_transform_edt(~mk,return_indices=True)
    own=np.where(m&(d<W/nc*.55),lab[iy,ix],0)
    cas={}
    for g,l,c in zip(gros,li,co):cas.setdefault((l,c),[]).append(g)
    axe=[np.median(cx[co==c]) for c in range(nc)]
    pied={(l,c):ob[g-1][0].stop+er for g,l,c in zip(gros,li,co)}
    # dans la rangee qui regarde a droite, une flamme posee a GAUCHE d'un
    # corps appartient au tireur precedent
    fl,nf=nd.label(m&~mk&(own>0),np.ones((3,3)));of=nd.find_objects(fl)
    inv={g:(l,c) for g,l,c in zip(gros,li,co)};par={(l,c):g for g,l,c in zip(gros,li,co)}
    for i in range(nf):
        if (fl[of[i]]==i+1).sum()<14:continue
        g=own[of[i]][fl[of[i]]==i+1][0];l,c=inv[g]
        if l%4==3 and c%4 and of[i][1].stop<ob[g-1][1].start and (l,c-1) in par:
            own[of[i]][fl[of[i]]==i+1]=par[(l,c-1)]
    print(num.ljust(5),'corps',len(gros),'/',nc*nl,'erosion',er,'trop',trop,'vides',nc*nl-len(cas))
    return im,own,cas,axe,nc,nl,pied
def cadre(im,own,ids,axe,k,pied):
    s=np.isin(own,ids);s[min(s.shape[0],pied):]=False;ys,xs=np.where(s)
    # les echardes : moins de 6 px, loin du corps, on jette
    lab,n=nd.label(s,np.ones((3,3)))
    if n>1:
        t=nd.sum(s,lab,range(1,n+1));
        for i in range(n):
            if t[i]<14:s&=lab!=i+1
        ys,xs=np.where(s)
    x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    dm=int(np.ceil(max(axe-x0,x1-axe)))+1
    px=np.asarray(im)[y0:y1].copy();out=np.zeros((y1-y0,dm*2,4),np.uint8)
    X0=int(round(axe))-dm
    a=max(0,X0);b=min(im.width,X0+dm*2)
    seg=px[:,a:b].copy();seg[...,3]=np.where(s[y0:y1,a:b],seg[...,3],0);out[:,a-X0:b-X0]=seg
    # anneau blanc eventuel : planches sur fond blanc
    r=Image.fromarray(out)
    if k<1:r=r.resize((max(2,round(r.width*k)),max(2,round(r.height*k))),Image.LANCZOS)
    return r
PR=[('marcheD',1,0),('marcheU',1,1),('marcheC',1,3),('attD',2,0),('attC',2,3),('mortC',-1,3)]
def creature(num,nom,cible):
    im,own,cas,axe,nc,nl,pied=corps(num);sel={}
    if num=='cmdt':
        T=[('marcheD',4,0),('marcheU',4,1),('marcheC',4,3),('attD',8,0),('attC',8,3),('mortC',14,3)]
        for n,c0,l in T:
            for i in range(4):sel[n+str(i)]=(l,c0+i)
    elif nc==4:
        for n,l in(('marcheD',1),('marcheC',1),('attC',2),('mortC',5)):
            for i in range(4):sel[n+str(i)]=(l,i)
    else:
        nbx,nby=nc//4,nl//4
        for n,b,l in PR:
            b=b%(nbx*nby) if b<0 else b
            for i in range(4):sel[n+str(i)]=((b//nbx)*4+l,(b%nbx)*4+i)
    # hauteur debout, mesuree
    q=sel['marcheD0'];s=np.isin(own,cas[q]);ys=np.where(s.any(1))[0];h=ys.max()-ys.min()+1
    k=min(1,cible*1.5/h);out={}
    for n,q in sel.items():
        if q in cas:out[nom+'_'+n]=cadre(im,own,cas[q],axe[q[1]],k,pied[q])
        else:print('   manque',nom,n)
    if nom=='patient':out[nom+'_attD2']=out[nom+'_attD1']
    if nom=='vigile':out[nom+'_attD2']=out[nom+'_attD1']
    if nom=='infecte_g':out={a:b.transpose(Image.FLIP_LEFT_RIGHT) for a,b in out.items()}
    return out,float(round(cible*1.5/(h*k),3))
if __name__=='__main__':
    sp={};sc={}
    L=dict(D.NOMS);L['cmdt']='cmdt';C=dict(D.CIBLE);C['cmdt']=88
    for num,nom in L.items():
        o,f=creature(num,nom,C.get(nom,68));sp.update(o);sc[nom]=f
    # rangement
    cl=sorted(sp,key=lambda k:(-sp[k].height,-sp[k].width));x=y=lh=0;W=1400;pl={}
    for c in cl:
        i=sp[c]
        if x+i.width>W:x=0;y+=lh+1;lh=0
        pl[c]=(x,y,i.width,i.height);x+=i.width+1;lh=max(lh,i.height)
    at=Image.new('RGBA',(W,y+lh+1));[at.paste(sp[c],pl[c][:2]) for c in cl]
    for q,aq in((88,100),(80,80),(76,60)):
        t=io.BytesIO();at.save(t,'WEBP',quality=q,alpha_quality=aq,method=4);print(q,aq,len(t.getvalue())//1024,'ko')
    b=io.BytesIO();at.save(b,'WEBP',quality=80,alpha_quality=80,method=6);open('atlas2.webp','wb').write(b.getvalue())
    json.dump({'ech':3,'sc':sc,'r':{k:list(v) for k,v in pl.items()}},open('atlas2.json','w'),separators=(',',':'))
    print(at.size,len(sp),'cadres',len(b.getvalue())//1024,'ko',sc)
    ks=sorted(sc)
    for part in range(3):
        sub=ks[part*7:(part+1)*7];Hh=140;Ww=78
        o=Image.new('RGBA',(24*Ww+70,Hh*len(sub)),(80,80,92,255));d=ImageDraw.Draw(o)
        for a,k in enumerate(sub):
            d.text((2,a*Hh+60),k,fill='white')
            for bb,j in enumerate(['marcheD','marcheU','marcheC','attD','attC','mortC']):
                for i in range(4):
                    f=sp.get(f'{k}_{j}{i}')
                    if f is None:continue
                    if f.width>150:f=f.resize((150,int(f.height*150/f.width)))
                    o.alpha_composite(f,(max(0,70+(bb*4+i)*Ww+(Ww-f.width)//2),a*Hh+Hh-f.height))
        o.convert('RGB').save(f'../scratchpad/qa/n{part}.png')
