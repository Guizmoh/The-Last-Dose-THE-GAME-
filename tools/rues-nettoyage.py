from PIL import Image
import numpy as np
from scipy import ndimage as nd
import re,base64,io,json
s=open('/home/user/The-Last-Dose-THE-GAME-/index.html').read();out={}
S=Image.new('RGB',(960,1920))
for i,n in enumerate(['RUE_CARREFOUR','RUE_LARGE','RUE_LONGUE']):
    b=re.search("const "+n+"='data:image/webp;base64,([^']+)'",s).group(1)
    a=np.asarray(Image.open(io.BytesIO(base64.b64decode(b))).convert('RGB')).astype(int)
    m=a.max(2)>34
    k=nd.binary_opening(nd.binary_fill_holes(m),np.ones((9,9)))
    l,c=nd.label(k);t=nd.sum(k,l,range(1,c+1));k=nd.binary_fill_holes(l==1+int(np.argmax(t)))
    k=nd.binary_opening(k,np.ones((11,3)))|nd.binary_opening(k,np.ones((3,11)))
    # liseré : on garde 1 px de contour sombre
    r=a.copy();r[~k]=(9,7,12)
    bord=nd.binary_dilation(k,iterations=1)&~k;r[bord]=(20,15,20)
    # rouge criard colle au bord du haut
    dd=nd.distance_transform_edt(k);cr=k&(dd<5)&(a[...,0]-a[...,1]>70)&(a[...,0]-a[...,2]>70)
    r[cr]=(20,15,20)
    im=Image.fromarray(r.astype(np.uint8));bio=io.BytesIO();im.save(bio,'WEBP',quality=88,method=6)
    out[n]='data:image/webp;base64,'+base64.b64encode(bio.getvalue()).decode();print(n,len(b)*3//4,len(bio.getvalue()))
    S.paste(im.resize((960,640),0),(0,640*i))
S.save('qa/rues2.png');json.dump(out,open('qa/rues.json','w'))
