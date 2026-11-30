"""Les cartes de l'hopital et de la maison reprennent le traitement des
egouts : on degage les quatre bouches de porte AVANT de relier, puis on
relie tout par le chemin le moins cher. Sans ca, un mur pouvait se trouver
en travers juste derriere une porte, et la salle etait coupee en deux."""
import io,json,base64,sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0,'/tmp/claude-0/-home-user-The-Last-Dose-THE-GAME-/7fd770e8-e7cd-556f-b944-219e91215d84/images')
from egoutA import classe,relier,rect

F='/home/user/The-Last-Dose-THE-GAME-/index.html'
s=io.open(F,encoding='utf-8').read()
i=s.index('const CARTES=');j=s.index('\n',i)
t=json.loads(s[i+len('const CARTES='):j-1])

for k in list(t.keys()):
    if not (k.startswith('hop') or k.startswith('mai') or k.startswith('ego')):continue
    im=Image.open(io.BytesIO(base64.b64decode(t[k]['src'].split(',',1)[1]))).convert('RGB')
    bloc,eau=classe(im,not k.startswith('ego'))   # l'eau ne bloque que dans les egouts
    avant=nd.label(~bloc)[1]
    bloc,p=relier(bloc,eau,not k.startswith('ego') and not k.startswith('egout'))
    apres=nd.label(~bloc)[1]
    av=len(t[k]['murs'])
    t[k]['murs']=rect(bloc)
    # Les egouts gardent leurs bouches hors ligne : sinon le decoupage des
    # voies rouvrirait les mares aux portes. L'hopital et la maison, eux,
    # passent par les voies du jeu, qui sont calees sur les vraies portes.
    if k.startswith('ego'):t[k]['portes']=1
    else:t[k].pop('portes',None)
    print('%-5s eau %4.1f%% · %d zones -> %d (%d percees) · %3d murs -> %3d'
          %(k,100*eau.mean(),avant,apres,p,av,len(t[k]['murs'])))

s=s[:i]+'const CARTES='+json.dumps(t,separators=(',',':'))+';'+s[j:]
io.open(F,'w',encoding='utf-8').write(s)
print('ecrit')
