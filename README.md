# The Last Dose — THE GAME

> **Direction du jeu :** l'histoire et le cahier des charges vivent dans
> [`DIRECTION.md`](DIRECTION.md). Le thème a changé — la drogue est abandonnée
> au profit d'une histoire de **corruption**. Ce README-ci ne parle que de la
> technique.

Twin-stick shooter roguelite, inspiré de *The Binding of Isaac*.
Thème : l'addiction et le sevrage.

## Jouer

Ouvrir `index.html` dans un navigateur. Aucune dépendance, aucun build,
un seul fichier.

## Commandes

| Action | Clavier / souris | Tactile |
|---|---|---|
| Se déplacer | `Z Q S D` (WASD) | stick gauche |
| Viser / tirer | maintenir la souris (visée libre), ou les flèches | stick droit |
| Sprint | `Maj` | pousser le stick à fond |
| Roulade (invincible) | `Espace` | double-tap à gauche |
| Poser une bombe | `E` | — |
| Lancer une bombe | clic molette | — |
| Pause | `P` (automatique si la fenêtre perd le focus) | — |
| Cacher les chiffres | `Tab` | — |
| Réglages | `Échap` ou l'engrenage | engrenage |
| Couper le son | `M` | — |

## Système de dose

Les objets ajoutent de la **dose**. Plus elle est haute, plus tu frappes fort —
et plus la réalité se déforme : faux ennemis, color grading, écran qui respire.
À 100, c'est l'**overdose** : puissance extrême, puis redescente et perte de vie.
La tolérance monte à chaque prise et réduit l'euphorie suivante.

## Les vingt créatures

Découpées de `assets/planche-ennemis.webp` (20 groupes × 4 poses), deux poses
gardées par créature, mises à l'échelle du jeu et embarquées dans
`assets/atlas-ennemis.webp` — 48 sprites, 512×115, 67 ko.

Le découpage a demandé trois passes : les sprites se touchent sur la planche,
donc une division régulière laissait des échardes du voisin, et un filtre
« garde la plus grosse forme » coupait les bras et les tentacules détachés d'un
pixel. La bonne méthode : **dilater le masque de 2 px pour recoller les
morceaux proches, garder le plus gros bloc, puis revenir au masque d'origine**.

### Quatre niveaux, deux étages chacun

Le jeu raconte une descente, et la descente a maintenant des marches nommées.
Huit étages, quatre mondes, et une phrase de passage entre chaque monde.

| Étage | Monde | Habitants | Boss | Sortie |
|---|---|---|---|---|
| 1A | La Rue | toxicomane, policier | Le Fournisseur | — |
| 1B | La Rue, la nuit | policier, chiens, toxicomane | Le Commandant | *Tu soulèves la plaque et tu plonges dans la bouche d'égout.* |
| 2A | Les Égouts | larve, rampeur, cracheur | La Tisseuse | — |
| 2B | Les Égouts profonds | + tentaculé | Suture | *Tes jambes lâchent. Le noir monte. Tu t'évanouis.* |
| 3A | L'Hôpital | infirmière, combinaison étanche | **La Surveillante** | *Tu arraches la perfusion et tu fonces dehors. La rue a changé.* |
| 3B | Le Couloir | infecté, mutant, rampeur, tentaculé | Le Dernier Souffle | *Le sol s'ouvre. Tu tombes, et tu tombes encore.* |
| 4A | L'Overdose | araignée, chien, drone, expérimenté | Les Voix | — |
| 4B | La Dernière Dose | abomination, mutant, tentaculé | La Dose | — |

L'étage A pose son monde, l'étage B le pousse à bout. 3B est la chambre : le
décor passe en négatif, le mobilier en dortoir, et ce sont des infectés et des
mutants — la famille et les amis — qui viennent.

**La Surveillante** est un boss neuf : chef de service, 300 PV, elle alterne
gerbes de seringues et soins forcés.

Le mobilier suit l'étage, plus une liste unique : `LEVELS[].themes` impose sa
courte liste de thèmes, sinon on retombe sur l'ancien tirage. Des lits
d'hôpital dans les égouts, c'était fini de l'univers.

Une teinte **`egout`** a été ajoutée au nuancier : humide, verte, sans le rouge
de `rot`.

Les **égouts** ont enfin leur propre décor : deux salles de souterrain
(`assets/egout-1.png`, `egout-2.png`) — murs de pierre, grosse conduite de
cuivre et son volant, eau verte, ponton de bois. Elles restent dans l'éditeur (2A et 2B sont désormais
d'un seul tenant),
avec leurs murs livrés comme ceux des grandes cartes : 58 et 47 rectangles,
50 obstacles mesurés en salle. Ils ne réutilisent plus la géométrie de
l'hôpital reteintée.

> À faire : le long couloir de 3B demande encore du décor qui n'existe pas.

### Un univers par étage

Les vagues mélangeaient les deux bestiaires : un spectre abstrait au milieu de
la rue, une infirmière dans les égouts. Chaque étage ne tire plus que dans son
monde, et `LEVELS[].w` est la seule source de vérité.

| Niveau | Habitants, et eux seuls |
|---|---|
| 1 · La Rue | toxicomane, policier |
| 2 · La Rechute | prisonnier, pyromane, brute, chien |
| 3 · Le Centre | infirmière, combinaison étanche |
| 4 · L'Overdose | chien de labo, expérimenté, drone, araignée |
| 5 · Le Manque | larve, rampeur, infecté, mutant, cracheur, tentaculé |
| 6 · Le Néant | rampeur, tentaculé, abomination |
| 7 · La Toile | araignée, larve, rampeur, tentaculé |
| 8 · Le Réveil | brute, sniper, pyromane, prisonnier |

La Rue et Le Centre sont volontairement étroits — deux espèces chacun : un
étage doit se reconnaître à ses habitants. Le décor suivait déjà la règle (le
thème `rue` ne sort que du niveau 1), c'est le bestiaire qui dérivait.

À forte dose la salle se garnit d'une créature de plus : elle est tirée dans
le pool **de cet étage**, plus dans une liste d'abstractions.

Les **hallucinations** — les silhouettes transparentes qui flottaient au-delà
de 25 % de tolérance — ont été retirées : elles brouillaient la lecture du
combat sans rien apporter.

### L'apparition

Un cercle qui grossissait ne disait rien. Maintenant, en une seconde :

1. une **brèche** s'ouvre au sol, noire, bord incandescent qui bat ;
2. deux **ondes** s'en écartent, cernées de noir pour tenir sur un sol clair ;
3. une **colonne de lumière** chaude monte, avec un cœur clair ;
4. des **braises** s'élèvent, chacune avec son ombre ;
5. sur le dernier tiers la **silhouette sort de terre** — épaules, cou, tête,
   liseré chaud, et deux yeux qui s'allument juste avant ;
6. à l'arrivée : poussière au ras du sol, braises qui retombent, écrasement
   de réception, secousse brève et un coup sec.

Tout est procédural : aucune image, aucune allocation par frame, et les
phases dérivent de `q.x/q.y`, donc deux brèches voisines ne battent pas
ensemble.

Elles apparaissent aussi dans la liste d'ennemis de l'éditeur et dans le bac à
sable (section *Nouveaux ennemis*).

## Le pistolet et la bombe lancée

Découpés de `assets/planche-armes.webp` (6 × 3). Toute une ligne partage son
cadre, sinon le pistolet sauterait pendant que l'éclair de bouche apparaît.
L'atlas est stocké à l'**échelle 4** : à l'écran chaque cadre fait le quart de
sa largeur en unités monde, donc deux pixels de planche pour un pixel d'écran.
84 ko pour 18 cadres.

**Le pistolet** se dessine dans la main, tourné vers la visée, retourné quand
on vise à gauche — sinon il se dessinerait la crosse en l'air. Les six images
ne sont pas tirées au hasard : `P.gun` compte le temps depuis le dernier tir
et chaque image a sa fenêtre.

| Temps depuis le tir | Image |
|---|---|
| < 0,035 s | l'amorce |
| < 0,13 s | l'éclair de bouche |
| < 0,22 s | le recul |
| < 0,38 s | la fumée |
| < 0,75 s | le canon qui fume encore |
| au-delà | au repos |

Le recul repousse l'arme de 5 px vers l'arrière pendant 14 centièmes. Réglage
*Pistolet dans la main* pour la cacher. Pendant une roulade elle est rangée.

Elle se dessine **avant le corps** : la tête repasse devant le canon, comme
un bras tendu sous le menton. Dessinée après, elle barrait le visage.

**La bombe** suivait déjà une parabole, mais on ne voyait qu'un sachet de
poudre. Elle porte maintenant le bidon de la planche, et surtout : l'angle du
dessin est la **tangente de l'arc**, pas la direction du lancer. On la voit
donc monter le nez en l'air puis piquer. Une ombre au sol dit où elle va
retomber. À l'arrivée, mèche allumée qui clignote ; à l'explosion, la boule de
feu puis la fumée qui monte.

**Le taser** prend la troisième ligne, l'arc turquoise. Il naît en point et se
déroule en traînée ; on tourne de `ang+π` pour que la tête soit devant et la
queue derrière, et on recule le centre d'une demi-largeur pour que la tête
tombe pile sur le projectile. Sans ça la traînée précédait le tir. Réglage
*volt* pour revenir au zigzag d'avant.

## L'hôpital et la maison, d'un seul tenant

**3A** et **3B** ne sont plus une suite de salles tirées au sort sur des tuiles :
ce sont les six images de chaque lieu, assemblées en **un étage continu** de
1536 × 1024 qu'on parcourt à pied (`PLANS`, `startPlan`).

**Un mur peint est un mur.** On ne décrit que le sol (salles, couloirs,
seuils) ; tout le reste est plein, au pixel près (`planMurs`). Un mur oublié
est donc impossible.

- **Portes.** Celles de l'hôpital coulissent à l'approche et passent au rouge
  quand la salle se ferme. Dans la maison, l'ouverture reste libre et une
  porte n'apparaît que pendant le combat.
- **Le hall et le salon sont verrouillés.** Le boss s'ouvre après 4 salles
  nettoyées à l'hôpital, 3 dans la maison ; un bandeau dit combien il en reste.
- **Les salles pas encore visitées restent dans l'ombre**, et des groupes
  attendent dans les couloirs.
- **Les types de salles changent à chaque partie**, le plan non.
- **La maison est meublée** avec la planche de meubles, à l'échelle du plan
  (`MAIDECO`). L'hôpital n'a que ce qui était peint sur ses images.

Trois garde-fous contre les blocages :

- un pas qui finirait dans un mur ou un meuble est **annulé** (`dedans`), pour
  le héros comme pour les monstres. Sans ça, deux obstacles qui se touchent se
  renvoient le corps coincé dans leur angle et l'éjectent hors de l'étage ;
- **pas de poche derrière les meubles** : un monstre glissé derrière une
  commode y était à l'abri des tirs, et la salle ne se rouvrait jamais. Un
  meuble adossé est plein jusqu'au mur ;
- un monstre n'apparaît jamais dans un mur (`placeLibre`).

Corrigé au passage : **battre le boss de 3B terminait le jeu**. 4A et 4B
étaient inaccessibles, et le vrai dernier boss ne déclenchait aucune fin.

**Les teintes de couleur par étage ont été retirées.** Sépia, pourriture,
égout, négatif, overdose : les huit étages jouent maintenant sur leur décor
tel quel. Le contraste et la netteté du décor restent, eux — c'est un autre
réglage.

## Les plantes

Deux modèles au lieu d'un (`assets/plante-1.webp`, `plante-2.webp`), tirés au
sort pour varier. Le tirage dérive de la **position** du prop, donc il est
stable : une plante ne clignote pas d'un modèle à l'autre entre deux images.

L'ancienne traînait un **bout de fond opaque** — une dalle de sol sous le pot
et entre les feuilles. Ce n'était pas un défaut d'alpha : le sprite était en
alpha binaire, sans un seul pixel semi-transparent. C'était du décor resté
collé au découpage, et aucun seuil de couleur ne pouvait l'enlever sans percer
les feuilles, trop proches du fond en teinte. Les nouvelles arrivent sur fond
blanc franc : un seuil suffit, et l'alpha est reforcé en binaire après
réduction pour qu'aucune frange ne subsiste. 3 ko chacune, 38×57.

## Les 64 meubles de maison

Découpés de `assets/planche-meubles.webp` (8 × 8). Lits, canapés, fauteuils,
tables, bibliothèques, commodes, lampes, tapis, plantes, tableaux, cuisine,
salle de bain, portes, fenêtres, escaliers.

Cette planche-là n'a **pas de fond blanc** mais un crème chaud avec une
vignette : le seuil habituel ne séparait rien, il trouvait du contenu dans
79 % de l'image. Ce qui sépare, c'est le **contour sombre** que porte chaque
objet — on le ferme, on remplit l'intérieur, et on tient la silhouette ; le
fond, lui, n'a pas de contour. Un objet aux morceaux détachés, comme la
suspension et sa chaîne, garde les blocs qui font au moins 12 % du plus gros.

116 ko pour 64 meubles, découpe sans alpha résiduel.

Ils entrent dans le jeu comme les props de rue : `MSA.r[clé]`, empreinte au
sol `FOOT_RUE`, et une liste `MSBLOCK` de ce qui bloque. Les **tapis,
tableaux, appliques et lustres** ne bloquent pas ; le reste, si. Ils
apparaissent dans l'éditeur sous *Meubles de maison*, et la recherche les
trouve.

Trois plans de pièce les emploient — `tplChambre`, `tplSalon`, `tplCuisine` —
et **seul** l'étage 3B, Le Couloir, les prend : c'est sa chambre, il lui
fallait ses meubles, pas du mobilier d'hôpital.

La règle tient en une ligne, dans `genProps`, et elle est là plutôt que
répartie dans les plans :

```js
if(MSA.r[rotK(k)[0]] && th!=='maison') continue;
```

Un lit de famille dans les égouts casserait l'univers aussi sûrement qu'un
toxicomane dans l'hôpital. Vérifié : `maison` n'apparaît que dans les thèmes
de 3B, et même un plan mal assigné ne pourrait rien en sortir ailleurs.

## Les vingt créatures des planches

Découpées de vingt planches (`assets/planche-creature-*.webp`) bâties en
**blocs de 4 × 4 cadres** : dans un bloc, les lignes sont les orientations
(face, dos, côté gauche, côté droit) et les colonnes les images de
l'animation. Les blocs se lisent de gauche à droite puis de haut en bas —
repos, marche, attaque, … et la chute en dernier.

La grille n'est pas devinable à partir des dimensions seules : certaines
planches espacent les sprites, donc les cellules ne sont pas carrées. On part
de la grille attendue (12 × 8 ou 8 × 12 cadres) et on **glisse chaque coupure
vers le creux le plus proche** de la projection — la méthode des planches de
boss. Chaque cadre est calé **par le bas**, donc les pieds restent au sol.

Trois planches ne suivaient pas cette convention et sortaient incomplètes :
deux sont faites d'**une animation par ligne** (4 images, 6 lignes, pas de
bloc), et une a des colonnes si espacées que le rapport largeur/hauteur
mentait sur sa grille. On compte donc les bandes pleines dans l'image plutôt
que de déduire la grille des dimensions, en ignorant les bandes d'un ou deux
pixels. S'il manque encore une image dans une boucle de quatre, on la bouche
avec la précédente plutôt que de perdre l'animation. **320 cadres, les vingt
complètes.**

On garde quatre animations par créature — marche de face, marche de côté,
attaque de côté, mort de côté. Le jeu retourne déjà les sprites vers le
joueur, donc la vue de côté sert les deux sens. **305 cadres, 536 ko**,
échelle 3 : un cadre de 84 px fait 56 px monde, la taille d'un ennemi, avec
une fois et demie de réserve de finesse.

**Taille.** Un humanoïde doit au moins égaler le héros. Mesuré sur les pixels
de l'atlas, ils arrivaient à 35 px de haut contre 60 pour lui — des enfants.
Chaque créature porte donc son facteur de dessin, calculé pour viser une
hauteur voulue : 68 à 72 px pour les humanoïdes, 88 pour le colosse, 46 pour
le nourrisson, 54 pour les quadrupèdes. Le facteur est un nombre dans
l'atlas, pas une planche plus lourde.

Une **seule voie de dessin** pour les vingt : l'animation vient de l'état de
la créature, pas d'une table par créature. Aucune n'a de code à elle — elles
réutilisent les comportements existants (`chase`, `lunge`, `turret`, `spit`,
`float`, `elite`).

**L'attaque se déclenche sur `atkT`.** Les comportements de tir la posent au
moment du tir — il a fallu la brancher dans les trois endroits où l'on tire
(`turret`, `spit`, `float`), pas seulement le premier. Celles qui foncent
n'avaient rien du tout : elles te touchaient bel et bien mais ne frappaient
jamais à l'image. Elles la posent maintenant au corps à corps, avec leur
propre repos d'une seconde. Vérifié : les neuf créatures testées jouent leur
attaque.

Les créatures de l'ancien atlas reviennent **en variantes à côté des
nouvelles** : chaque étage mélange ses nouveaux habitants et ceux d'avant qui
appartiennent au même monde. Une collision a été corrigée au passage — le
nouveau `medecin` écrasait l'ancien en silence dans la table des ennemis ; il
s'appelle maintenant `toubib`, et les deux existent.

| Étage | Habitants |
|---|---|
| 1A · La Rue | camé, policier |
| 1B · La Rue la nuit | policier, camé, rôdeuse, soldat, furie |
| 2A · Les Égouts | rôdeur, nourrisson, patient |
| 2B · Les Égouts profonds | nourrisson, patient, rôdeur, charognard |
| 3A · L'Hôpital | infirmière rousse, infirmière brune, médecin, vigile, drone médical |
| 3B · Le Couloir | grand infecté, griffu, colosse |
| 4A · L'Overdose | cristal, charognard, griffu, drone |
| 4B · La Dernière Dose | brasier, colosse, commando, grand infecté |

Humanoïdes au début, monstrueux vers la fin, et le personnel soignant à
l'hôpital.

## Le Vieux, mini-boss de l'étage 1A

Découpé de `assets/planche-commandant.webp`. Cette planche n'a **pas de pas
régulier** : ses sprites sont groupés par animation avec des écarts inégaux,
donc ni la grille par dimensions ni les bandes pleines ne donnaient le bon
découpage. On repère les **groupes** séparés par du vide, on mesure la
largeur d'un sprite seul (le plus petit groupe), et on divise chaque groupe
par ce pas. Sept groupes, vingt-deux sprites par ligne — ça tombe juste.

Il rejoint l'atlas des créatures sous la clé `cmdt` : mêmes noms
d'animation, donc **aucun code à lui**.

Il tient **deux rôles**. En créature ordinaire (`GEN.cmdt`, 120 PV, tourelle
en éventail) il peut sortir dans une vague. En **mini-boss de 1A**
(`BOSSDEF.vieux`, 260 PV, dix attaques en séquence, phrase de rage) il occupe
la salle 3 de la rue. Un boss pouvait déjà venir de deux atlas ; il en
accepte maintenant un troisième, celui des créatures, avec le même choix de
pose — l'état du boss remplaçant celui de la créature. Mesuré en jeu :
39 × 82 px monde, et ses deux impacts partent bien pendant ses attaques.

**Netteté.** Première version : ses cadres étaient rangés comme ceux des
autres créatures et dessinés **2,8 fois plus grand** — illisible. Ils sont
maintenant stockés à la taille à laquelle ils sont dessinés, facteur **0,99**
au lieu de 2,80. Sa planche le peint en 100 px de haut et il en fait 86 à
l'écran, donc il reste un agrandissement de 1,29 — c'est la limite de la
planche, pas du moteur.

### Les impacts au bout des canons

Première ligne de `assets/planche-impacts.webp`, images **1, 4, 5 et 6** : on
saute les deux plus grosses pour garder un éclair rapide plutôt qu'une
explosion. 4,4 ko pour les quatre.

Il a **deux pistolets**, donc deux impacts par tir. Les positions sont
**mesurées sur la planche**, pas estimées : les éclairs qu'elle dessine sont
à 18 px du centre et 50 px au-dessus des pieds, soit 12 et 33 en unités
monde. Comme l'écart latéral est symétrique autour de la visée, l'effet se
retourne tout seul quand il se tourne. L'effet vient **par-dessus**
l'éclair déjà dessiné sur ses images de tir — c'est volontaire, pour voir ce
que ça donne ; les images de tir sans leur éclair sont à un changement de
ligne si c'est trop.

## Tic, le rampant

Découpé de `assets/planche-rampant.webp` (4 × 6). La créature part accroupie
et finit à plat : les deux premières bandes donnent la reptation, les quatre
suivantes l'effondrement. Chaque image est calée **par le bas**, donc les
pattes restent au sol pendant que le corps s'aplatit.

**Taille.** Mesuré, pas estimé : une pose de reptation fait **120 × 52 px
monde** pour un héros de 48 × 60 — sa longueur vaut donc deux fois la hauteur
du héros. Le rayon de contact suit, à 23.

Il ne charge pas droit. Trois états :

| État | Ce qu'il fait | Image |
|---|---|---|
| rôde | tourne en cercle autour de toi, une part vers toi, une part perpendiculaire ; il change de main de temps en temps | colonne de gauche lue 3 4 5 5 4 3 — il se ramasse et se redresse |
| se ramasse | 0,38 s, il vise | la pose la plus basse |
| saute | vraie parabole sur `e.z`, il passe par-dessus ce qui traîne et retombe sur toi | bras devant |

À la réception : secousse, poussière, et un cœur si tu es encore dessous.

**Les cadavres tombent dans le sens où ils meurent.** L'angle est celui du
recul reçu, à défaut celui qui l'éloigne de toi ; au-delà d'un quart de tour
l'image est retournée plutôt que mise la tête en bas, et le pivot est au
milieu du corps, pas aux pieds. Trois Tic tués ensemble gisent donc dans trois
directions différentes.

Bouton *tic (le rampant)* dans le bac à sable, et dans la liste d'ennemis de
l'éditeur.

## Bombes

On en ramasse sur les ennemis (une chance sur six), on en lance avec `E`.
La bombe part en cloche, allume sa mèche, puis souffle :

- dégâts dégressifs avec la distance, recul, et **ton profil élémentaire**
  s'applique — une bombe gèle si tu portes du froid ;
- les **balles ennemies du rayon sont balayées**, ce qui en fait aussi un
  outil défensif ;
- **si tu es encore dans le souffle, tu prends un cœur.** Un cercle
  d'avertissement montre le rayon pendant toute la mèche.

| Objet | Effet |
|---|---|
| Poudre noire | +2 bombes, souffle +60 % |
| Mèche courte | mèche plus rapide, rayon +35 % |
| Démineur | tes explosions ne te blessent plus, +1 bombe par salle |
| Éclats | l'explosion projette une gerbe de projectiles |
| Ceinture d'explosifs | un tir sur six part en bombe — elle te blesse aussi |

L'arme **Mortier** lobe des bombes sans toucher à ton stock.

Vérifié en jeu : l'ennemi passe de 51 à 37 pendant que tu restes intact à
distance, rester collé coûte un cœur, le Démineur annule ce risque.

## Armes à mécanique propre

Cinq armes qui changent la façon de se placer plutôt que les chiffres :

| Arme | Ce qu'elle fait | Mesuré |
|---|---|---|
| **Mortier** | lobe des bombes à mèche | — |
| **Lance-dés** | chaque salve emprunte au hasard la forme de tir d'une autre arme possédée | salves de tailles différentes d'un tir à l'autre |
| **Harpon** | plante un croc et ramène la cible à bout portant | cible ramenée de 300 à 223 px |
| **Miroir** | les balles ennemies qui passent près de toi repartent vers leur camp | 12 balles effacées, 12 projectiles rendus |
| **Klaxon** | ne fait presque pas mal : aspire la foule et la sonne | foule aspirée de 200 à 151 px |

Le Lance-dés est la réponse structurelle à « une arme qui synergise avec
toutes » : il rejoue littéralement le tir des autres.

## Transformations

Trois objets du même rôle et tu changes de **manière de jouer**, pas seulement
de chiffres. En attendant de vrais sprites, le personnage prend une couleur
différente (un filtre de teinte appliqué au dessin).

| Transformation | Déclencheur | Ce qui change | Couleur |
|---|---|---|---|
| **Carcasse** | 3× `force` | Le contact ne te blesse plus : **il blesse**. +2 cœurs, −15 % de vitesse. Les boss restent dangereux. | peau **Brute** |
| **Frénésie** | 3× `cadence` | Tant que tu ne lâches pas la gâchette, la cadence monte, jusqu'à **+90 %** après 3 s. | peau **Toxicomane** |
| **La Meute** | 3× `escorte` | +3 invocations, et **elles encaissent les balles** à ta place. | teinte violette |
| **Marionnettiste** | 3× `controle` | Tout **ralentit en permanence** (×0,72), et chaque mort te laisse un pantin. | peau **Expérimenté** |
| **Increvable** | 3× `survie` | Au coup fatal, **une fois par salle**, tu restes debout avec 3 s d'invincibilité. | peau **Infecté** |

Quatre transformations changent vraiment de sprite. Ces quatre créatures
existent aussi comme ennemis, mais leur **version ennemie est blanchie**
(cheveux et tenue pâles) pour qu'on ne te confonde pas avec elles. La Meute n'a
pas de peau dédiée et garde un filtre de teinte.

Le bac à sable a une section *Transformations* : un bouton par transformation
la déclenche sur-le-champ, sans attendre les trois objets.

Chacune est vérifiée en jeu, pas seulement déclarée : la Carcasse tue un
*gaper* au contact sans perdre un PV, la Frénésie passe de 21 à 42 tirs sur la
même fenêtre de 0,7 s, la Meute efface 400 balles, le Marionnettiste fait
tomber le facteur de vitesse ennemie de 1 à 0,72, et l'Increvable encaisse le
premier coup mortel puis meurt au second.

## Tout s'accumule

Rien ne remplace rien :

- **Les armes** rempilent leurs modificateurs à chaque exemplaire. Au
  **troisième du même modèle**, une *Maîtrise* s'ajoute (dégâts ×1,2, cadence
  ×1,1, portée ×1,1) : concentrer devient une vraie option face à diversifier.
  Mesuré sur le revolver : ×1,3 → ×1,69 → **×2,64** → ×3,43.
- **Les objets** aussi. Ils peuvent retomber en double : trois fois sur quatre
  le tirage sort un objet jamais vu, sinon n'importe lequel. Avant, une fois
  les 32 objets ramassés plus rien ne tombait. Mesuré : trois *Poudre* donnent
  3,5 → 4,9 → 6,86 → 9,604 de dégâts, deux *Nuée* donnent +4 tirs.
- Deux exemplaires du même objet déclenchent la règle de doublon de son rôle.

## Armes qui changent la forme du jet

Quatre armes ne modifient pas les chiffres : elles **remplacent entièrement**
l'éventail de tir par défaut (champ `pat` lu dans `shoot()`).

| Arme | Forme | Mesuré |
|---|---|---|
| **Vrille** | la salve pivote de 0,62 rad à chaque tir : un tourbillon qui balaie autour de toi | 4 projectiles répartis sur un tour complet, angle de départ 1,22 → 1,88 → 2,46 |
| **Fil barbelé** | deux fils qui s'enroulent l'un autour de l'autre | 2 projectiles au même angle, phases d'ondulation opposées |
| **Canon à onde** | un mur courbe, court et lent, mais infranchissable | 6 projectiles sur 1,5 rad, vitesse 258 au lieu de 430 |
| **Lance-chaîne** | les tirs s'étirent en ligne et traversent | 3 projectiles au même angle, vitesses 473 / 416 / 359 |

## Armes

Les armes **s'accumulent** au lieu de se remplacer. Chaque exemplaire ramassé
empile ses modificateurs via `WMOD` : un paquet `mul` (multiplié par le nombre
d'exemplaires), `add` (additif), `once` (une seule fois) et `set` (drapeau).
`prof()` plie simplement tous ces paquets, donc ajouter une arme = ajouter une
ligne de données.

Chaque arme possède aussi un **profil d'effets** (`FXP`) : couleur, halo, forme
du flash de bouche, type de traînée, style d'impact, éjection de douilles.

## Synergies

Déclaratives : `need` liste les conditions (`'arme'`, `'@flag'` pour une stat,
`'|'` pour passer en mode OU), `mod(a)` transforme le profil de tir. Posséder
les deux pièces d'une paire débloque la synergie automatiquement.

## Effets de tir composables

`pierce`, `bounce`, `homing`, `poison`, `burn`, `chill` (ralentit), `vamp`
(vol de vie), `cloud` (nuage toxique à l'impact), `boomerang` (la lame revient),
`elec` (le courant saute), `boom` (explosion), `split`, `critAdd`, `kbAdd`.

## Patterns de tir ennemis

Les projectiles acceptent `turn` (courbure continue), `acc` (accélération) et
`wait`/`go` (tir différé, avec télégraphe à l'écran). Au-dessus : `ring`, `fan`,
`wall` (mur avec un couloir de passage), `flower` (rosace), `burstRing` (anneau
suspendu) et `curveRing` (anneau incurvé contra-rotatif).

L'intensité monte avec la profondeur (`dns()`), et les boss maintiennent une
pression de fond entre deux patterns.

## Salles spéciales

| Type | Effet |
|---|---|
| `treasure` | un objet gratuit |
| `shop` | **marché noir** — on paie en demi-cœurs |
| `challenge` | trois vagues enchaînées, arme + objet + pilule à la clé |
| `stash` | planque, quelques pilules |
| `armory` | une arme |
| `mini` / `boss` | mini-boss et boss d'étage |

## Raccourcis de debug (hash d'URL)

| Hash | Effet |
|---|---|
| `#niveau-3` | démarrer au niveau 3 |
| `#niveau-3-boss` | aller direct au boss du niveau 3 |
| `#niveau-3-mini` | aller direct au mini-boss |
| `#arme-magnum` | démarrer avec une arme |
| `#armes-taser,verre` | démarrer avec plusieurs armes |
| `#ennemi-swirl` | salle de test remplie d'un seul type d'ennemi |
| `#plan-9` | forcer un plan de salle précis |
| `#variante-police` | forcer une variante d'ennemi |

La console expose `window.__ld` : `kill()`, `tp(x,y)`, `pill()`, `rooms()`,
`bullets()`, `tears()`, `parts()`, `setOpen()`.

## Salves toujours évitables

Aucune figure circulaire n'est fermée. Un couloir libre, large d'au moins un
cran et demi de la salve, est laissé à chaque tir et tourne de 2,4 rad d'une
salve à l'autre, pour qu'on ne puisse pas camper au même endroit. La brèche
des murs s'élargit jusqu'à 146 px de plus quand l'écran se charge.

Mesure sur les quatre figures et cinq densités :

| Figure | Couloir le plus étroit |
|---|---|
| anneau | 0,72 rad |
| anneau incurvé | 0,72 rad |
| anneau suspendu | 0,77 rad |
| rosace | 1,19 rad |
| mur | brèche de 182 px |

## Performance

Mesures refaites dans ce dépôt (conteneur sans GPU, donc pessimistes) :

| Projectiles à l'écran | Avant dégradation auto | Après |
|---|---|---|
| ~1 900 | 31 fps | **60 fps** |
| ~5 500 | 15 fps | **60 fps** |
| ~12 500 | 6 fps | **57 fps** |

Un ancien chiffre de ce fichier annonçait 4 200 projectiles à 60 fps : il était
faux, la mesure réelle tombait à 31 fps dès 1 900. D'où la **dégradation
automatique** : au-delà de 900 projectiles le halo additif et les traînées sont
coupés, au-delà de 1 400 chaque tir devient un carré plein. Sous 900, rien ne
change.

Deux autres optimisations :

- `prof()` replie 191 synergies et toutes les armes, et était appelé une
  dizaine de fois par image. Il est désormais **mis en cache pour la durée de
  l'image** : 4 000 lectures coûtent 0,3 ms.
- Un **contour d'encre** façon cel-shading a été essayé puis retiré. Au filtre
  canvas : 22 fps. À l'ombre portée : le contour seul faisait tomber une scène
  chargée de 60 à 24 fps, les ombres Canvas2D allouant une surface par dessin.
  Il ne reste que la **vignette** et la **lumière chaude du joueur**, qui ne
  coûtent rien (61 fps avec, 60 sans) et se règlent au curseur *Vignette et
  lumière*.

L'autre raison de la marge : **le sang est tamponné une seule fois** dans un
canvas de décals persistant puis jamais redessiné — on peut noyer le sol pour
un coût nul.

Il y a **deux** calques de décals, et c'est nécessaire :

| Calque | Dessiné | Pour |
|---|---|---|
| `dctx` | avant les murs de devant | flaques au sol |
| `dcmctx` | après les murs de devant | giclées **sur** les murs |

Sans le second, une giclée posée sur le mur du haut était recouverte par la
bande de mur (`curFGT`), dessinée plus tard : on ne voyait rien. Les deux
calques partagent le même repère (`setTransform(1/PX,…)`) ; l'oubli de cette
ligne sur `dcmctx` envoyait les giclées au double de leurs coordonnées, donc
hors champ — c'était le vrai bug, pas le choix du calque.

Une mort à moins de **70 px** d'un mur emploie la planche de droite (la variante
« mur ») : la tache est posée à cheval sur la ligne du mur, remontée d'un
sixième de sa hauteur, donc nettement plus de giclée sur le mur que de flaque
au sol, et grossie de 15 %.

Les **deux dernières lignes** de la planche (16 à 20, versions A et B) sont des
éclaboussures fines et des traînées. Trop légères pour une mort, parfaites
ailleurs :

- un tir qui **blesse sans tuer** en laisse une, petite et tournée dans l'axe
  du tir (62 % du temps) ;
- une mort en sème deux à quatre de plus autour de la flaque principale.

Mesuré : 2,6 s de tir sur une abomination qui survit → +702 pixels de sang au
sol, aucune flaque.

Deux curseurs permettent de doser : *densité des effets d'arme* et *lueur des
projectiles*.

## L'audit : on ne pouvait pas traverser une salle sur sept

Trois vérifications automatiques ont été écrites, qui rejouent le jeu et le
mesurent au lieu de l'observer.

**Les sprites** — pour chacune des 21 créatures : les quatre jeux d'images
existent-ils en quatre poses, et la pose de mort a-t-elle la même carrure que
la pose vivante ? Une mort deux fois plus petite trahirait une planche mal
découpée. *Résultat : rien à signaler.*

**Les boîtes de collision** — une boîte plus grande que le dessin bloque dans
le vide ; une boîte nulle laisse traverser un meuble plein. *Résultat : rien à
signaler, sur les huit étages.*

**Les passages** — depuis le centre de chaque salle, on inonde le sol avec le
test de collision du jeu lui-même et on vérifie que chaque porte **qui existe**
est atteinte. Départ : **222 salles sur 255**. Trente-trois salles où une porte
était murée pour de bon.

| étage | avant | après |
|---|---|---|
| 1A, 1B, 2A, 2B | 0 défaut | 0 |
| 3A hôpital | 1 | 0 |
| **3B maison** | **14 à 21** | **0** |
| 4A | 12 | 0 |
| 4B | 6 | 0 |

**256 salles sur 256**, tous étages confondus.

### Deux causes, deux correctifs

**Le mobilier en travers des portes.** Les plans de salle sont dessinés à la
main et praticables, mais le jeu pose *ensuite* du mobilier par-dessus : un lit
en travers d'une porte coupait la salle en deux. On trace maintenant une voie
de chaque porte ouverte jusqu'au centre, et tout meuble bloquant qui tombe
dedans s'en va. Une porte injoignable est pire qu'un meuble manquant. 4A est
passé de 12 défauts et 56 520 cases de sol isolées à **zéro et zéro**.

**Les murs des cartes importées.** Le chargeur ne dégageait que la *bouche* de
chaque porte : un mur en travers du milieu de la pièce coupait tout de même la
salle. Il dégage désormais une **voie entière**, de la porte au centre, et
seule la part de mur qui tombe dedans s'en va.

Au passage, le détecteur de murs hors ligne raisonne maintenant sur le sol
**érodé d'une case** : le héros occupe une bonne demi-case de chaque côté, et
un couloir d'une seule case que la grille déclarait praticable ne l'était pas
pour lui. Les maisons avaient jusqu'à **neuf zones de sol séparées**.

L'eau des égouts, elle, reste bloquée : 56 cases franchissables sur 829.

## Les portes verrouillées

Dans l'éditeur, chaque porte a trois états au lieu de deux :

- **ouverte** — elle suit la règle du jeu, fermée pendant la vague ;
- **verrouillée** — murée **tant que la salle n'est pas nettoyée**, puis elle
  s'ouvre : de quoi forcer un passage ;
- **murée** — elle n'existe pas, même la salle finie.

Celle par laquelle on entre reste toujours praticable : on ne s'enferme pas
par accident.

## Le sol ne saute plus quand on touche au contraste

Le décor au sol d'une salle — taches, journaux, tapis — était tiré au hasard
à chaque reconstruction de l'image. Or bouger le curseur de contraste ou de
netteté **reconstruit la salle** : les taches de sang et les papiers sautaient
d'un endroit à l'autre à chaque cran.

Ce tirage-là passe maintenant par un **hasard à graine**, fixée par la salle :
la même salle redonne toujours le même sol. Tout le reste du jeu garde le
hasard normal. Mesuré : l'empreinte du calque de sol est identique après six
crans de curseur, alors qu'elle changeait à chaque cran.

## Les Égouts A : tes six images, d'un seul tenant

L'ancienne carte plaçait cinq salles annexes au hasard sur neuf emplacements.
L'un d'eux, tout à gauche, s'ouvrait **exactement en face d'un mur** : une
partie sur deux environ, on entrait dans une salle dont on ne ressortait pas.
Cette carte est supprimée. 2A tourne maintenant sur les **six images
d'égouts assemblées**, avec le même moteur que l'hôpital et la maison.

| | |
|---|---|
| salles | A, B, C à l'ouest · D au nord · E, F, G à l'est · H, l'îlot du boss |
| départ | G, au sud-est |
| fermeture | une **herse** tombe quand on entre, se lève une fois la salle finie |
| boss | l'îlot central s'ouvre après trois salles nettoyées |
| eau | arrête les corps, laisse passer les balles |

Mesuré : toutes les salles atteignables à 100 %, aucune poche où rester
coincé, parcours complet au clavier du départ jusqu'à 2B.

## Les monstres contournent les murs

Un monstre marchait tout droit
vers toi. Séparé par un pilier, il poussait contre le mur, et la porte ne se
rouvrait pas tant qu'il vivait. Une distance à pied est maintenant étalée
depuis ta position, par cases de 32 px (16 dans les salles séparées), cinq fois par seconde ; sans vue
directe, le monstre descend cette pente. Les tireurs à pied avancent jusqu'à
te voir.

| pilote équipé, combat le plus long | sans | avec |
|---|---|---|
| 2A, avec le détour | plus de 130 s | 24 s |
| 3A, avec des tireurs qui se déplacent | 35 s | 13 s |

Le détour vaut maintenant pour tous les étages.

## Les Égouts B d'un seul tenant

Dans les deux anciennes salles de 2B, les murs invisibles ne suivaient pas le
dessin : le héros marchait dessus et se faisait piéger. 2B reprend la carte
de 2A **retournée**, départ ailleurs, eau brune, monstres plus nombreux. Le
retournement et la teinte se font au chargement, sans image en plus.

## Des tirs qui partent, des boss qui durent

- Plaqué contre un mur, la balle naissait dans la pierre et mourait. Elle naît
  maintenant devant les pieds, avec l'élan du déplacement réel, et un monstre
  collé à toi est touché.
- Les cracheurs et patients reculent moins : plus de poursuite sans fin.
- Un boss tombait en six secondes ou en deux minutes selon l'arme. Les gros
  coups sont amortis, et passé 40 s (26 s pour un mini-boss) il fatigue.
- Le soin de la Surveillante la ramenait à ses PV de base, bien au-dessous de
  ses PV réels aux étages avancés : elle se blessait en se soignant.

| combats de plus de 50 s, au pilote | étage | nombre |
|---|---|---|
| | 1A | 0 sur 54 |
| | 2A | 0 sur 56 |
| | 2B | 2 sur 42 |
| | 3A | 2 sur 75 |

## La rue répond

| on touche | il se passe |
|---|---|
| baril rouge (2 balles) | il clignote une demi-seconde, puis saute : dégâts dans le cercle, toi compris |
| bouche d'incendie (3) | un jet de dix secondes repousse les ennemis et arrête leurs balles |
| poubelle, sac, carton, caisse, cône | ils cassent ; une fois sur dix, un soin |
| voiture | l'alarme et les phares |
| journal au sol | en marchant dessus, un titre satirique (`GAZETTE`) |

Les balles ennemies déclenchent aussi le décor, et une explosion en entraîne
une autre. Cela vaut partout où ces objets sont posés, éditeur compris. La
grande plante n'est plus que dans la première salle, et les policiers
arrivent plus souvent en 1A.

## Première mission annexe : le générateur (2A)

Dans le couloir ouest des Égouts A, un générateur est en panne. Facultatif.

- **Ce qu'on voit** : la machine fume, un écriteau « EN PANNE », un cercle au
  sol, un éclair bleu sur la carte.
- **Ce qu'on fait** : tenir le cercle 13 secondes. Le bruit attire trois
  petites vagues. Sortir ne fait pas tout perdre, la jauge redescend lentement.
- **Ce que ça change** : le hall du boss demande une salle de moins, et un
  objet tombe à côté de toi.

Au pilote, sans soin : tenu 10 fois sur 12 en 22 secondes au plus.
Réglages : `GENE_T` (durée), `GENE_R` (rayon), `GENE_V` (moments des vagues) ;
la place est dans `PLANS.ego.gene`.

## Deuxième mission annexe : la brèche (2B)

Au départ des Égouts B, une grille a cédé. Facultatif aussi.

- **Ce qu'on voit** : un trou rougeoyant, des yeux au fond, trois tentacules.
- **Ce qu'on fait** : s'approcher la réveille ; couper les trois racines pendant
  qu'elle crache des monstres (quatre à la fois, neuf au plus).
- **Ce que ça change** : les monstres du couloir prennent un gros coup, un
  objet tombe, et il n'y a plus d'embuscade dans les couloirs de l'étage.

Au pilote, sans soin : refermée 8 fois sur 8, en 1 à 23 secondes selon l'arme.
Réglages : `BRE_MAX`, les PV de `racine` dans `GEN`, la place dans `PLANS.egb`.

## Troisième mission annexe : quelqu'un dans le casier (3A)

Trois casiers dans le grand couloir de l'hôpital, à des places tirées au hasard
parmi cinq. Facultatif.

- **Ce qu'on perçoit** : l'un fait « toc toc toc », les autres « grrr… »
  (au son et à l'écrit).
- **Ce qu'on fait** : rester devant un casier 0,8 seconde pour l'ouvrir.
- **Le bon** : quelqu'un de vivant, qui refuse de sortir. Il donne un objet, une
  pilule, et le plan : les salles spéciales s'affichent sur la carte.
- **Le mauvais** : un monstre en sort.

Réglages : `CAS_T`, et les places dans `casiers` et `casY` de `PLANS.hop`.

## Viser quand on est acculé

- **Souris posée sur le héros** : le tir s'arrêtait net. Il part maintenant vers
  le monstre le plus proche (moins de 170 px), sinon dans la dernière direction.
- **Mortier** : la bombe tombe là où l'on vise, de 86 px à sa portée. Avant,
  elle passait toujours par-dessus les monstres proches.
- Mesuré au pilote : les 31 armes blessent toutes un groupe collé dans un angle.
  Combats interminables (2B et 3A) : 0 sur 150.

- **Monstre collé au héros** : la balle naissait devant lui et sautait par-dessus,
  surtout quand l'image ralentit. Le contact se juge maintenant sur tout le
  trajet, depuis le corps du héros (`tearHits`, `t.ox/t.oy`). Dealer collé,
  5 tirs : 0 dégât avant, 22 après.
- **Canon à onde** : portée d'environ 35 px portée à 130. **Vrille** : un tir
  droit s'ajoute au tourbillon. Contre Le Vieux avec cette seule arme : plus de
  120 s avant, 27 à 66 s après.
- **1B et 2A** : un renfort dans quelques vagues ; le 2A a enfin des tireurs dès
  la deuxième vague.

En 4A, vagues un peu plus fournies en tireurs : l'étage ne coûtait presque aucun
cœur (0,01 par salle), il en coûte 0,17 à 0,37.

## Des sbires qui tiennent, et plus de soin gratuit

- **Fin de salle** : on ne récupère plus de vie. Seul l'objet « Pansement » rend
  encore un demi-cœur par salle vidée. Restent les demi-cœurs lâchés par les
  monstres (6 %).
- **Vie des monstres ordinaires** : multipliée par étage, de 2,2 en 1A à 4,2 en
  4B (`SBIRE`, un chiffre par étage). Boss et mini-boss ne changent pas, et les
  géants (colosse, abomination) prennent un bonus réduit : ils étaient déjà longs.

| | 1A | 1B | 2A | 2B | 3A | 3B | 4A | 4B |
|---|---|---|---|---|---|---|---|---|
| `SBIRE` | 2,2 | 2,6 | 2,9 | 3,2 | 3,5 | 3,8 | 4 | 4,2 |

Au pilote, 1A : 4 morts sur 10 (2 sur 9 avant).

## Des salles plus grandes

- **Égouts, hôpital, maison** : l'échelle du plan passe de 2 à 2,5 (`ECH`), soit
  56 % de surface en plus pour chaque salle. Murs, portes, meubles, missions,
  caméra et carte suivent ce seul chiffre.
- **Rues : les avenues.** Une rue sur deux, et toujours celles d'un boss, d'un
  mini-boss ou d'un défi, fait 1392 px de long au lieu de 960. La caméra défile et
  des flèches rouges montrent les ennemis hors champ. Le décor est composé avec les
  morceaux des trois rues existantes (`AVEN`, `monteAvenue`) : aucune image de plus.
- `tools/essais/` contient les essais automatiques du jeu.

## Mission annexe : le survivant (3B)

Facultative, dans la maison. Quelqu'un se cache au fond du couloir ou dans le
cagibi : c'est le personnage que tu n'as pas choisi.

- Reste une seconde à côté : il te suit, dans tes pas, et t'attend dans le couloir
  quand tu entres dans une salle.
- Mène-le à la porte d'entrée, au sud (panneau SORTIE, point vert sur la carte).
- Il encaisse quatre coups. Jusqu'à trois embuscades vous attendent en route.
- Dehors : il te rend toute ta vie et laisse un objet et une pilule. S'il meurt, tu
  perds seulement le cadeau. On peut aussi l'ignorer.

Réglages : `PLANS.mai.survie`, `perron`, `SURV_PV`, `SURV_PAS`.

**Plafond de vie des sbires** : jamais plus de 4,6 s de ton tir réel, plus 0,35 s
par étage (×1,7 pour un géant). Sans lui, un joueur malchanceux aux objets passait
10 à 13 s sur chaque ennemi des étages 3A et 3B.

## Le décor se casse partout

- **Maison** : chaises, chevets, plantes, fauteuils, commodes, vitrines et
  bibliothèques (les pages volent). Lits et armoires tiennent bon.
- **Égouts et hôpital** : leur mobilier est peint dans l'image. On y pose donc de
  petits tas à part (`TAS`) : caisses, barils, chariots, perfusions, moniteurs.
  Toujours loin des murs et des portes, pour ne jamais fermer un passage.
- **Bouteilles d'azote** (hôpital, 4A, 4B) : le nuage gèle les monstres proches et
  efface les balles. Sans danger pour toi, au contraire du baril.
- Chaque matière a ses éclats et son bruit (`MATIERE`, `FAIT`), et des débris
  restent au sol. `CASSE` donne le nombre de coups ; 5 à 10 % de chance de pilule.

## Mission annexe : la planque (1B)

Une des bagarres de l'étage devient une avenue éteinte, balayée par deux
projecteurs. Un policier et un dealer y font affaire. Point bleu sur la carte.

- **Écouter** : rester dans le cercle bleu, hors de la lumière, le temps de cinq
  phrases (un peu plus de six secondes en tout, même en plusieurs fois).
  L'enregistrement retire un quart de sa vie au boss de l'étage (`PREUVE`).
- **Se faire repérer** : la lumière, les tirs et la trop grande proximité
  remplissent une jauge au-dessus de la tête. Pleine, les portes se ferment et
  c'est une bagarre (cinq ennemis).
- La mallette (un objet et une pilule) reste sur place dans les deux cas.
- Facultatif : les portes sont ouvertes, on peut traverser et partir.

Code : `entrePlanque`, `majPlanque`, `faisceau`, `alertePlanque`. L'étage la
reçoit par `planque:1` dans `LEVELS`.

## Reprendre une partie

À chaque descente, la partie est gardée dans le navigateur : objets, armes,
PV, bilan. L'écran titre propose alors **Continuer** (touche C, clic ou
toucher). On repart au début de l'étage. Mourir ou finir efface la partie ;
en commencer une autre ne l'efface pas avant sa première descente. Les étages
de l'éditeur et les départs de test ne sont pas gardés.

Les icônes d'armes remplissent leur case : les plus petites n'étaient qu'un
point de couleur.

## Lire ce qui se passe

Une règle d'ordre : **ce qui fait mal se dessine en dernier**.

| avant | maintenant |
|---|---|
| tirs ennemis sous tes tirs et la fumée | toujours au-dessus de tout |
| étincelles et nuages par-dessus les ennemis | au sol, sous les personnages |
| nuages violets opaques | les tiens sont verts et transparents |
| escorte violette, comme les balles ennemies | verte, jaune ou bleue |
| halos qui s'additionnent jusqu'au blanc | plus il y a de tirs, plus chacun est discret |
| ennemis sombres sur sol sombre | liseré clair, réglable (*Contour clair des ennemis*) |
| sang rouge vif partout | vif dans l'air et sur les murs, sombre au sol |
| bandeaux « SYNERGIE », « RÉACTION » sur la salle | dans la marge, sous la carte |

Sous la carte, une ligne dit toujours quoi faire : le nombre d'ennemis
restants, « Explore : encore 2 salles », « Va au boss ». Salle finie, des
flèches au sol montrent les sorties, pâles vers une salle déjà nettoyée.

## Les dégâts selon la distance

Par défaut on cogne **plus fort de près** : coller à l'ennemi rapporte, le
tenir à distance coûte. On ne mesure pas la distance au moment du tir mais
**l'âge de la larme rapporté à sa durée de vie** — une larme fraîche vient de
partir, une larme en fin de course a traversé la salle. C'est la même chose,
et ça marche pour toutes les armes sans toucher à leur code.

Deux familles changent la règle : `pres` l'amplifie, `loin` la **retourne**.

| | bout portant | bout de course |
|---|---|---|
| par défaut | ×1,25 | ×0,75 |
| fusil à pompe, marteau | ×1,36 | ×0,64 |
| fléchettes, clous | **×0,64** | **×1,36** |
| pompe + Canon scié | ×1,47 | ×0,53 |
| fléchettes + Lunette | ×0,53 | ×1,47 |
| pompe + Lunette | ×1,25 | ×0,75 |

La dernière ligne est le sel de la règle : les deux familles **se neutralisent**
quand on les mélange. Deux objets neufs la poussent d'un côté ou de l'autre —
le **Canon scié** et la **Lunette**.

## Le Frisson : une jauge qu'il faut mériter

L'ancienne jauge était une jauge de dose : elle montait quand on ramassait des
objets et donnait des bonus passifs. **Elle ne demandait rien.** Celle-ci
demande tout : elle ne monte que quand on **frôle** — une balle qui passe à
quelques pixels, un ennemi qu'on rase. Jouer avec le feu, et rien d'autre.

| palier | ce qu'on gagne |
|---|---|
| 25 % | un peu plus vite |
| 50 % | un peu plus fort |
| 75 % | une bombe, une seule par remplissage |
| 100 % | **quinze secondes de surboost**, puis retour à zéro |

Elle redescend doucement dès qu'on joue prudemment : c'est ce qui en fait une
jauge d'**audace** et pas un compteur de temps.

La jauge de dose reste, mais seulement comme **compteur narratif** de la fin
de partie — plus aucun bonus passif, plus d'overdose, plus de renfort gratuit.

### L'éprouvette

Une jauge verticale qui se remplit comme un liquide : surface qui ondule,
bulles qui montent, trois graduations aux paliers. La couleur suit le palier —
vert, ambre, orange, rouge — et pendant le surboost elle bat en blanc bleuté.

## Les boss : trois fautes trouvées en mesurant

**On ne pouvait toucher Le Vieux qu'en lui tirant dessus d'en bas.** Sa boîte
de coup était un **cercle** de rayon `min(largeur, hauteur)`. Pour une
silhouette haute et étroite — 77 px de large pour 165 de haut — ça donnait un
disque de 29 px au milieu du corps : **35 % de sa hauteur**, et une larme
tirée de côté passait dessous. C'est une **ellipse** maintenant, calée sur la
silhouette dessinée : **75 % de couverture**, mesuré.

**Il ne se tournait jamais.** Les planches de créature sont peintes de profil
vers la gauche, et rien ne les retournait : on le voyait tirer dans son dos.
La silhouette est mise en miroir quand le joueur passe à droite.

**Sa phase 2 arrivait trop tôt et trop fort.** Elle se déclenche maintenant à
**15 % de PV** au lieu de 50, et ses salves perdent **deux balles** chacune.

## Relecture complète : ce qui n'allait pas

Le jeu a été repris comme si quelqu'un d'autre l'avait écrit. Les fautes de
fond, par gravité :

- **Gel complet.** Entrer dans une salle avec le Frisson à 70 % ou plus
  plantait `spawnWave`, et la boucle ne redemandait plus d'image. La cause est
  corrigée, et la boucle survit maintenant à une erreur.
- **Tir à la souris dévié.** Chaque larme héritait de 85 % de la vitesse du
  héros : en tirant de côté pendant une esquive, elle partait jusqu'à 26° à
  côté du curseur. À la souris, seul l'élan dans l'axe du tir est gardé. Aux
  flèches, rien ne change.
- **Sprites.** Les planches étaient découpées sur une grille fixe : morceaux du
  voisin, corps tronqués, mort d'une autre créature. Elles sont redécoupées par
  silhouette (`tools/planches/`).
- **Ordre d'affichage.** Les balles passaient derrière le héros, les cadavres
  devant les vivants.
- **La rue.** Images nettoyées, murs propres à chacune des trois rues, issues
  condamnées par une barrière au lieu d'un rectangle noir.

### L'écran

L'agrandissement est entier, donc il reste des marges. Le HUD couvre désormais
toute la fenêtre (`MGX`, `MGY`) et y range chiffres, armes et carte. Sur un
écran sans marge, ils reviennent par-dessus le jeu et s'effacent dès qu'un
personnage passe dessous (`sousHud`).

### L'équilibre après la correction du tir

Le pilote (`__ld.auto`) vise maintenant à la souris et contourne les meubles.
Relevé par étage, équipement simulé, 1 à 7 parties terminées : c'est un ordre de grandeur.

| | avant | après |
|---|---|---|
| 1A, sans bombe | environ une victoire sur deux | environ une victoire sur deux |
| boss de 1B à 3B | 4 à 13 s | 7 à 21 s le plus souvent |
| boss de 4B | 9 et 15 s | pas remesuré, le pilote n'y est pas arrivé à temps |

Les boss suivent la puissance du joueur à l'exposant **0,80** et le commun à
**0,56** (0,50 avant pour tous). Les balles gagnent 2,5 % de vitesse par étage
après la rue, et les salles du fond ont toujours deux vagues.

### Murs de 3A et 3B

Corrigé depuis : voir « L'hôpital et la maison, d'un seul tenant ».

## La rue

1A ne montre plus que les trois silhouettes des dernières planches — le
dealer, le policier, le clone. Rien d'horrifique, rien des anciennes
planches ; les chiens arrivent la nuit, en 1B.

**Les apparitions ne collaient plus aux bords.** On tirait une position au
hasard et on rejetait tout ce qui tombait à moins de 230 px du joueur : dans
une salle de rue, large mais peu haute, ça ne laissait que les deux bouts. On
garde une marge plus courte et on tire au sort parmi **toutes** les positions
valables. Dispersion verticale mesurée : ±51 px → **±88 px**, et le centre
de la salle est enfin utilisé.

**Le haut de la rue n'avale plus personne.** Ce « mur » est une façade
d'immeuble vue de haut : elle masquait le héros, les ennemis et les tirs sur
toute la largeur. Et dans toutes les salles, le **couloir de porte est
découpé** de la bande de masquage — on ne disparaît plus en franchissant la
porte du haut.

## Les deux bombes

| geste | ce qui se passe |
|---|---|
| **clic molette** (ou R1/B à la manette) | elle part en arc et **explose où elle tombe** |
| **E** | elle reste **à tes pieds** et part après sa mèche |

L'une est l'outil d'urgence, l'autre l'outil de piège. Un encart l'explique au
premier vrai combat.

## Les filtres de décor étaient injoignables

Une entrée à un seul élément dans la table des réglages est un **titre de
section**… sauf les commandes à boutons, qui n'ont pas de curseur et donc pas
de libellé. Sans liste d'exceptions, `['rendu']` et `['filtre']` devenaient
des titres et leurs boutons n'étaient **jamais construits** : la *Netteté du
rendu* et les quatre *Filtres de décor* n'existaient pas dans l'interface.
Deux réglages sur trente, invisibles. C'est réparé.

## Le panneau de réglages

- l'**éditeur** en premier, tout en haut ;
- une **recherche** : taper « vignette » ne laisse que la vignette, et ouvre
  d'office les sections qui répondent (accents ignorés) ;
- **Tout replier / Tout déplier**, et chaque titre se replie d'un clic ;
- le pliage est gardé d'une partie à l'autre.

## Ouvrir un niveau du jeu dans l'éditeur

L'éditeur ne savait faire que du neuf. Or les salles du jeu ne sont pas des
données : elles sont **fabriquées à l'exécution** — un décor, un thème, et un
plan tiré au sort parmi les modèles. On rejoue donc cette fabrication à vide
et on récupère ce qu'elle a produit sous forme de props éditables : ce qui
arrive dans l'éditeur est exactement ce que le jeu aurait posé.

**Les vingt-huit salles de base** sont chargeables, décor, murs et mobilier
compris :

| étage | salles | props | murs |
|---|---|---|---|
| 1A, 1B | 3 décors de rue chacun | 13 à 18 | — |
| 2A | ego1 à ego6 | 24 à 32 | 52 à 87 |
| 2B (éditeur) | egout1, egout2 | 32 | 48 à 61 |
| 3A | hop1 à hop6 | 14 à 28 | 21 à 34 |
| 3B | mai1 à mai6 | 12 à 17 | 38 à 67 |
| 4A, 4B | 1 décor chacun | 4 à 6 | — |

Un bouton **Autre tirage** rejoue le plan sur le même décor, puisque c'est un
tirage. Une fois chargée, la salle s'édite comme n'importe quelle autre :
sélection, groupes, annulation.

## Sélection multiple et groupes dans l'éditeur

Trois façons de prendre plusieurs props à la fois :

- **Maj + glisser** : un rectangle de sélection. Un prop est pris dès que sa
  boîte touche le rectangle.
- **Maj + clic** : ajoute ou retire un prop du lot.
- **Alt sur le premier, Alt sur le dernier** : tout le bloc entre les deux,
  dans l'ordre de la liste. Le second Alt lève l'ancre, pour que le suivant
  reparte d'une page blanche.

Le lot se **déplace**, se **redimensionne** (molette ou +/−), se **duplique**
et se **supprime** d'un bloc.

Un piège qu'il a fallu désamorcer : cliquer un prop appelle `edDevant()`, qui
le **remonte au premier plan en réordonnant la liste** — ce qui invaliderait
tous les indices retenus. Quand on empoigne un prop du lot, on ne réordonne
donc pas.

### Les groupes

Un groupe est un **nom porté par le prop** (`o.g`), pas une liste d'indices :
il survit aux ajouts, aux suppressions, au réordonnancement et au
rechargement de la salle. Le panneau liste les groupes avec leur effectif et,
pour chacun : **sélectionner**, **y mettre la sélection** (c'est le passage
d'une catégorie à l'autre), **dissoudre** (les props restent) et **supprimer**
(les props partent). L'annulation couvre tout ça.

## La molette redimensionne

Dans l'éditeur, la molette au-dessus d'un prop change sa taille — aussi
directement qu'on le déplace. Maj pour aller vite. Au-dessus du panneau
latéral, elle fait défiler la liste comme d'habitude.

Un geste de molette, c'est quarante crans : une photo d'annulation par cran
aurait rempli la pile. On n'en garde qu'une par demi-seconde, soit **une
annulation par geste** (mesuré : six crans → deux entrées, pas six).

## Ctrl+Z dans l'éditeur, sur un clavier AZERTY

`e.code` est la **position** de la touche, pas la lettre : sur un AZERTY, la
touche marquée Z renvoie `KeyW`. Ctrl+Z ne pouvait pas marcher. On lit
maintenant la lettre réellement tapée.

L'éditeur est aussi passé **tout en haut** du panneau de réglages, et les
titres de section se **replient** d'un clic.

## L'équilibre : le jeu cessait d'exister à l'étage 2

Mesuré, pas supposé. La puissance du joueur est **géométrique** — chaque
objet multiplie les dégâts, la cadence ou le nombre de projectiles — alors
que les PV des ennemis ne suivaient que le numéro de salle (×1,115 par
salle). Les deux courbes n'ont rien à voir :

| | fin 1A | fin 2A | fin 3A | fin 4B |
|---|---|---|---|---|
| DPS du joueur | 30 | 135 | 1 280 | 8 442 |
| temps pour tuer un dealer | 0,50 s | 0,27 s | **0,07 s** | **0,04 s** |
| temps pour tuer un colosse | 2,67 s | 1,42 s | 0,36 s | **0,19 s** |

À partir de l'étage 3, tout mourait avant d'avoir fini d'apparaître.

### Les PV suivent la puissance réelle, amortie

Les PV ont désormais **deux termes** : le numéro de salle donne la montée de
fond (×1,08 par salle), et la **puissance mesurée du joueur** donne le reste,
amortie (exposant 0,50 à l'époque de ce relevé, 0,56 depuis). Doubler ses dégâts rend bien les ennemis plus
durs — mais **×1,41, pas ×2**. Prendre un objet reste un gain net de 40 % ;
il ne fait simplement plus disparaître le jeu.

| | fin 1A | fin 2A | fin 3A | fin 4B |
|---|---|---|---|---|
| temps pour tuer un dealer | 0,56 s | 0,46 s | 0,29 s | 0,29 s |
| temps pour tuer un colosse | 2,99 s | 2,38 s | 1,47 s | 1,51 s |

On devient **deux fois** plus rapide sur toute une partie, au lieu de douze.

Les PV de base des ennemis, eux, ne bougent presque pas (+1 sur les plus
fragiles seulement) : le problème n'était pas le début de partie, c'était ce
qui arrive **après les power-ups**.

### Moins de power-ups

Une salle de combat sur trois lâchait une arme ou un objet **en plus** des
récompenses garanties. Sur la cinquantaine de salles d'une partie, ça faisait
sept récompenses de rab, et la courbe de puissance en prend chacune en
multiplicateur. C'est tombé à une sur dix : **20,7 objets et 7,7 armes** en
fin de partie au lieu de 23 et 10.

Les cœurs et les pilules ne bougent pas : les combats durent plus longtemps,
donc on encaisse plus, et le +1 PV par salle nettoyée reste le filet.

### Le pilote automatique

Pour tester plusieurs parties sans en jouer vingt à la main, le jeu embarque
un pilote (`__ld.auto`) et un mode turbo (`__ld.turbo`) qui rejoue seize
images par image. Il n'est pas bon — c'est voulu, il mesure un joueur moyen.

## Les encarts d'explication

Deux polices embarquées en base64 (SIL OFL, voir `assets/fonts/LICENCE.md`) :
**Oswald** pour les titres, condensée et dure, **Special Elite** pour les
textes, machine à écrire fatiguée. Les polices système faisaient ressembler
les encarts à une boîte de dialogue de navigateur.

L'encart n'est plus une boîte de dialogue : c'est un avis punaisé sur
l'écran, avec les bandes de chantier des barrières de la rue en haut et en
bas, et la touche **dessinée comme une touche** plutôt qu'écrite en bleu.

## Les filtres de décor

Le décor porte bien plus de texture que les personnages : briques, pavés,
mousse, salissures. À l'écran, ça noie les ennemis et les balles. Quatre
filtres aplatissent **le fond et lui seul** — héros, ennemis et projectiles
sont dessinés après, donc ils ressortent nets sur un décor calme.

| filtre | ce qu'il fait |
|---|---|
| **Aplat** | la luminance passe par paliers : la texture devient des à-plats |
| **Contrasté** | courbe en S, couleurs plus franches, tout le détail reste |
| **Encre** | à-plats + contour sombre sur les arêtes, façon bande dessinée |
| **Estompé** | décor désaturé, assombri, sans relief : tout le reste ressort |

Deux détails qui font la différence entre un filtre et une bouillie :

- **on met en paliers la luminance, pas chaque canal.** Quantifier le rouge,
  le vert et le bleu séparément faisait virer les gris sombres au magenta.
  En décalant les trois canaux du même écart, la teinte est conservée.
- **un flou 3×3 avant la mise en paliers.** Sans lui, la texture oscille
  autour d'une limite de palier et on obtient du poivre et sel ; le contour
  d'*Encre*, lui, suivait le grain au lieu de suivre les formes.

Le coût est payé **une fois par salle**, quand le décor est cuit dans son
tampon : 2 ms sans filtre, 19 à 26 ms avec. Rien par image.

## Les salves qu'on peut vraiment esquiver

L'éventail était **le seul motif sans porte**. Les anneaux, les rosaces et
les murs avaient leur couloir depuis longtemps ; lui envoyait treize balles
sur 2,2 rad en pleine face. Mesuré : le plus grand écart entre deux balles
voisines passe de **0,18 à 0,73 rad** — à 200 px, un couloir de 147 px au
lieu de 37. Les petites salves ne changent pas : à cinq balles bien
écartées, il y a déjà de la place.

### Le Commandant

Il arrive tôt, et sa phase 2 doublait tout d'un coup. Un boss peut
maintenant être marqué `doux` : il accélère à peine (×1,12 au lieu de
×1,35) et tire comme en phase 1.

| | pic de balles à l'écran |
|---|---|
| phase 1 | 94 |
| phase 2 avant | 254 (×2,70) |
| phase 2 après | **126 (×1,34)** |

### La leçon de roulade

Au premier boss rencontré, une fois dans la vie du joueur : l'écran se fige,
une carte explique que la roulade rend invincible, puis Le Vieux envoie une
salve **volontairement sans trou** — 34 balles sur 150 px de rayon, recentrée
pour tenir dans la salle. Il reste 20 px entre deux balles pour un héros qui
en fait 26 : on ne passe pas, même en diagonale. La seule sortie est de
rouler à travers.

## Un boss qui ne rend jamais la main

La boucle de boss enchaîne les phases d'une liste : chaque phase a sa branche,
et c'est la branche qui rappelle `done()` pour revenir en position d'attente.
Deux boss citaient des phases **qui n'existaient pas** :

| boss | phases fantômes | effet |
|---|---|---|
| LE VIEUX (sous-boss 1A) | `burst`, `cross` | figé à la 5ᵉ phase |
| LA SURVEILLANTE (3A) | `cross`, `heal` | figée à la 4ᵉ phase |

Aucune branche, donc aucun `done()`, donc le boss restait planté là jusqu'à
la fin du monde — sans tirer, sans bouger. Les trois phases existent
maintenant pour de bon :

- **burst** — les deux pistolets du Vieux en rafale alternée, un canon puis
  l'autre, décalés de 12 px comme ses impacts de bouche.
- **cross** — tir croisé : chaque canon vise de l'autre côté, les deux gerbes
  se coupent devant lui. Le couloir sûr est dans son axe, tout près.
- **heal** — la Surveillante se recoud et remet ses collègues sur pied. Elle
  ne tire pas pendant ce temps : c'est la fenêtre pour la punir.

Et un filet : `BOSSMODES` liste les phases qui ont une branche. Une phase
inconnue retombe sur l'éventail au lieu de geler le combat. Les quinze boss
sont vérifiés par un test.

## Les Égouts A

Six tuiles, comme l'Hôpital A et la Maison A. Une différence : ces tuiles-là
portent de larges plages noires — le hors-carte — en haut pour la rangée du
haut, en bas pour celle du bas. Un recadrage centré aurait rendu la moitié de
certaines salles injouable, alors la fenêtre 3:2 **glisse vers le décor** :
y=340 pour les trois du haut, y=0 pour celles du bas, 67 à 75 % de décor
retenu au lieu du cadrage aveugle.

Les murs sont détectés hors ligne comme pour les autres cartes. 2A les
assemble d'un seul tenant (voir plus haut) ; les deux salles livrées avant
elles restent dans l'éditeur.

### L'eau n'est pas du sol

On ne patauge pas dans un égout : le turquoise bloque au même titre que la
pierre. La teinte le distingue de la mousse des murs, qui est jaune-vert —
l'eau veut le vert **et** le bleu au-dessus du rouge.

Une salle doit pourtant rester d'un seul tenant, et on doit pouvoir y entrer.
Deux garde-fous :

- **le chemin le moins cher.** Quand deux morceaux de sol ne communiquent
  pas, on les relie par Dijkstra avec la pierre à 1 et l'eau à 8. L'ouverture
  se fait donc dans une cloison chaque fois que c'est possible, et on ne
  traverse une mare que s'il n'y a vraiment pas d'autre passage.
- **les bouches de porte.** Les quatre ouvertures sont dégagées avant la mise
  en relation, puis rattachées comme n'importe quelle autre zone.

Résultat mesuré en jeu : **1031 cases d'eau sur 1063 sont infranchissables**.
Les 32 qui restent sont des gués — une bouche de porte qui donne sur l'eau,
et un passage de 12 cases dans ego6 pour rejoindre une zone de 89 cases qui
serait sinon inaccessible. Les quatre portes de chacune des dix-huit salles
de carte sont vérifiées par un test : on entre, et on atteint le centre.

### Les portes ne sont plus démurées à la hache

Le chargeur jetait **tout** rectangle de mur qui mordait un couloir de porte,
pour ne jamais murer une entrée. Une grande mare qui frôlait une porte
redevenait donc franchissable sur toute sa surface — et les longs murs des
cartes d'hôpital disparaissaient pour la même raison. Il les **découpe**
maintenant : seule la part qui gêne la porte s'en va. Les cartes d'égout, qui
dégagent déjà leurs bouches hors ligne, gardent leurs murs tels quels.

## La rue, et seulement la rue

1A et 1B ne sortent plus que ce qu'on croise vraiment dehors : **dealers**
(came, toxico), **flics** (policier2, flic, soldat, et le Vieux en sous-boss)
et **chiens** (chienlab). Les rôdeuses, les furies et les pyros sont rendues
aux égouts — elles cassaient l'univers du premier niveau aussi sûrement
qu'une infirmière sur un trottoir.

## La taille du héros

Il est peint en 24×30, soit 48×60 px monde. À côté des décors importés — dont
les meubles et les conduites sont à l'échelle d'une vraie pièce — il faisait
petit. Un facteur de dessin le remet à sa place : **1,25 par défaut**, réglable
de 0,8 à 1,8 par *Taille du héros*.

La **boîte de contact ne bouge pas** : c'est la silhouette qui grandit, pas sa
prise. Changer le rayon aurait modifié l'esquive, le toucher et l'équilibrage
de tout le jeu pour une question d'image. La coupe d'occlusion aux épaules,
elle, suit le facteur — sinon la tête ne dépasserait plus au bon endroit.

## Netteté : où elle se gagne, et où il n'y a rien à gagner

Trois choses différentes étaient confondues sous le mot « flou ».

**1. La résolution de rendu.** Le jeu était peint dans un tampon de 480×320
puis agrandi par le navigateur. Tout ce qui n'est pas du pixel art collé —
balles, lueurs, rayons, particules, ombres, textes dans la scène — y perdait
sa finesse, et un grand écran donnait de grosses marches d'escalier. Le canvas
du jeu passe maintenant à la résolution réelle de l'écran, comme le HUD.

La contrainte : le facteur d'agrandissement doit rester **entier**, sinon on
retrouve les pixels de tailles inégales. On prend donc le plus grand diviseur
de `z` (pixels écran par pixel de jeu) sous un plafond :

| `z` | tampon | agrandissement |
|---|---|---|
| 2 | 960×640 | ×1 |
| 3 | 1440×960 | ×1 |
| 4 | 960×640 | ×2 (exact) |
| 6 | 1440×960 | ×2 (exact) |

Mesuré en scène surchargée (520 projectiles, 8 ennemis) : 52 fps à 960×640,
46 fps à 1440×960, contre 54 fps à l'ancien 480×320. Si la machine passe sous
46 fps, le jeu **redescend d'un cran tout seul** et n'y remonte pas : une
bascule dans les deux sens clignoterait à chaque pic de charge. Réglage
*Netteté du rendu* : Auto, Maximum, Rapide (l'ancien tampon).

**2. Le décor.** Les planches sont des WebP un peu mous. Une passe unique à la
construction du niveau remonte le contraste et la saturation, puis applique un
masque flou à 4 voisins. Ça mord un peu dans le détail fin : c'est le prix
assumé d'un décor qui se lit d'un coup d'œil. Curseurs *Contraste du décor* et
*Netteté du décor*.

**2 bis. La vignette n'habille plus le héros.** La lumière chaude et
l'assombrissement des bords servent à poser l'ambiance du décor ; sur le
personnage ils ne faisaient que le noyer dans un coin sombre. Il est donc
redessiné **après** la vignette. Une exception : quand un meuble le cache, on
ne repasse pas — le fantôme et la tête nette ont déjà été dessinés plus haut,
et le remettre entier annulerait la perspective du meuble.

**3. Les personnages.** Il faut le dire franchement : **le héros est peint en
24×30 pixels**, il n'y a pas un détail de plus dans la planche. On ne peut donc
pas en « révéler » ; on peut seulement mieux le montrer. Au premier affichage,
une planche agrandie est fabriquée une fois pour toutes :

- **EPX (×2) ou Scale3x (×3)** : deux algorithmes de pixel art qui cassent
  l'escalier des diagonales en demi-marches **sans jamais flouter** — les bords
  restent durs, la silhouette se lit mieux ;
- contraste et saturation légèrement remontés (0,22, pas plus : au-delà le
  capuchon s'écrase en noir) ;
- un **contour sombre** d'un pixel d'origine, pour qu'il se détache du sol
  quelle que soit la salle — c'est lui, le trait noir autour du héros. Il se
  coupe tout seul avec le réglage *Contour sombre du héros*, sans perdre
  l'agrandissement EPX.

Les planches d'ennemis et de cadavres reçoivent le même agrandissement, en une
passe sur la planche entière, mais **sans contour** : il tomberait dans la
gouttière d'un pixel entre deux cadres, qui n'est jamais dessinée.

Tout cela ne sert que si l'agrandissement tombe juste (`z` vaut 2 ou 3) ; sinon
on retombe sur la planche d'origine, qui reste parfaitement nette. Réglage
*Héros en haute définition*.

## Structure

Fichier unique HTML/JS/Canvas 2D (~1 Mo). Les assets pixel art sont des atlas
WebP encodés en base64 dans le fichier ; les icônes ajoutées après coup sont
dessinées en ASCII via `pxSprite()`.

## Éditeur de niveau

Ouvrir les réglages (⚙️) → **Bac à sable** → *Ouvrir l'éditeur de niveau*.
Échap pour sortir.

Le panneau est découpé en **sections repliables** avec une barre fixe en haut
(onglets, *▶ Tester*, *Enregistrer*, *Tout déplier / Tout replier*). Chaque
section porte une pastille qui résume son contenu sans l'ouvrir — le décor
choisi, l'outil courant, le nombre de rectangles, de salles, d'assets. L'état
ouvert/fermé, le pas d'aimantation et l'affichage de la grille sont gardés dans
le navigateur.

| Section | Contenu |
|---|---|
| Décor de fond | les cinq décors livrés + les tiens |
| À poser | outil (props / ennemis / zones / limites), hitbox, grille, aimantation, palette avec recherche |
| Zones & portes | liste des rectangles un par un (taille et position, suppression à l'unité) + les quatre portes |
| Importer mes assets | décor, prop, planche à découper, ennemi |
| Mes assets | renommer, basculer obstacle/décor, régler PV et comportement, supprimer |
| Salle en cours | renommer, tester, enregistrer, dupliquer, vider, annuler le dernier |
| Mes salles | bibliothèque, sélection, suppression |
| Sauvegarde | export/import JSON, chargement de fichier |

### Onglet « Salle »

| Action | Comment |
|---|---|
| Choisir le décor | boutons *Hôpital A/B*, *Carrefour*, *Rue large*, *Rue longue* |
| Poser un prop | choisir *Props*, cliquer une vignette, cliquer dans la salle |
| Pivoter | *Orientation* : 0°, 90°, 180°, 270° — s'applique à la pose |
| Pivoter un prop déjà posé | touche `R` avec la souris dessus (dans le vide, `R` change l'orientation courante) |
| Poser un ennemi | choisir *Ennemis*, choisir le type, cliquer |
| Déplacer | glisser l'élément |
| Effacer | clic droit dessus, ou *Annuler le dernier* |
| Bouger les murs | choisir *Murs*, tirer les poignées blanches |
| Essayer | *▶ Tester* — la partie démarre dans cette salle |
| Chercher un prop | champ de recherche, en français (*voiture*, *poubelle*, *arbre*…) |
| Aimanter | *Aimantation* : libre, 4, 8, 16 ou 32 px |
| Voir la grille | bouton *Grille* (suit le pas d'aimantation) |
| Dupliquer la salle | *Dupliquer* dans *Salle en cours* |
| Renommer | champ texte en haut de *Salle en cours* |
| Annuler / refaire | `Ctrl+Z` / `Ctrl+Maj+Z`, ou les boutons de la barre fixe |
| Peindre une traînée | garder le clic enfoncé et glisser |
| Semer au hasard | *Semer ×6* ou *×14* |
| Border la salle | *Border la salle* pose une rangée en haut et en bas |
| Retourner la salle | *Miroir horizontal* (props, ennemis, zones et portes) |
| Passer un prop devant | cliquer dessus : le dernier touché repasse au premier plan |
| Dupliquer un prop | `Ctrl+D` avec la souris dessus |
| Effacer un prop | `Suppr` avec la souris dessus |
| Déplacer au pixel | flèches (`Maj` : quatre crans) |
| Redimensionner | `+` / `−` avec la souris dessus (`Maj` : 25 % au lieu de 5 %) |
| Taille d'origine | `0` |
| Grille / hitbox / test | `G` / `H` / `T` |

La section *Raccourcis* du panneau liste tout cela dans l'éditeur. Chaque
geste qui modifie la salle est photographié : la pile d'annulation garde
quarante pas.

### La pile d'étages, en fausse 3D

L'éditeur ne connaissait qu'**un seul** plan. Il en garde maintenant une pile,
et `ED.floor` n'est qu'un raccourci vers celui qu'on regarde : tout le reste
du jeu, qui lit `ED.floor.cells`, continue de marcher sans rien savoir du
changement.

Chaque étage est un **plateau en losange**, empilé sur le précédent
(projection isométrique : `x-y` donne l'horizontale, `x+y` la verticale, et la
hauteur de l'étage décale le tout vers le haut). On voit d'un coup quelle
salle est où, à quel étage, et de quel type — l'étage qu'on modifie est en
clair, les autres en retrait, chacun avec son nom et son compte de salles.

| Geste | Effet |
|---|---|
| clic | poser ou enlever une salle sur l'étage en clair |
| clic droit | changer son type |
| **double-clic** | **ouvrir cette salle dans l'éditeur** |
| ◀ Étage / Étage ▶ | changer d'étage |
| + / − | ajouter ou supprimer un étage (il en reste toujours un) |

Le plan à plat reste dessous pour le travail au pixel. Les deux écrivent dans
le même étage.

### Assembler un étage à partir de plusieurs morceaux d'image

On coche les décors importés qui forment la carte, on dit combien de colonnes,
et **chaque morceau devient une salle** : son décor, ses murs détectés, et ses
portes ouvertes **vers ses voisines seulement**. Le plan de l'étage est rempli
dans la foulée — départ en haut à gauche, boss en bas à droite — et chaque case
retient *sa* salle, pas une au hasard : l'étage se rejoue à l'identique.

Pourquoi une salle par morceau plutôt qu'une seule grande image : le décor
d'une salle est redessiné dans un tampon de 480×320. Une carte de six tuiles
écrasée là-dedans serait illisible ; découpée en six salles, chaque tuile garde
sa taille d'origine à l'écran.

La **maison** est assemblée de la même façon : `assets/maison-A-1..6.png`,
3 × 2 tuiles de 1024², 3072 × 2048 en tout, sans couture — porche d'entrée en
bas, escalier central, cuisine, deux salles de bain, chambres et séjour.

Mesuré sur les six tuiles d'hôpital (`assets/hopital-A-1..6.png`) :
**6 salles en 3 × 2, 346 murs détectés, 292 ms**, portes correctes sur les six
(la salle du coin n'ouvre que vers ses deux voisines).

### Pièces, portes et murs automatiques

Trois outils, un seul résultat : des rectangles dans `walls`, que le jeu
transforme en obstacles. Rien de neuf côté moteur, seulement une façon plus
rapide de les poser. Onglet *À poser → Pièces & portes*.

| Outil | Geste | Effet |
|---|---|---|
| **Pièce** | tirer un rectangle | quatre murs : le contour, épaisseur réglable (6–48 px) |
| **Pièce** | clic droit sur un mur | l'enlève |
| **Porte** | clic sur un mur | y perce une ouverture, largeur réglable (24–160 px) |
| **Détecter** | un bouton | déduit les murs du décor de fond |

**Le détecteur** est le même procédé que pour la carte d'hôpital, porté en JS :

1. le décor est redessiné dans une grille grossière (une case = 6 à 32 px) ;
2. chaque case est classée — **le quart le plus sombre est du vide, le quart
   le plus clair et chaud qui borde ce vide est un mur**, le reste est du sol.
   Les seuils sont pris **en rang**, pas en valeur absolue : un décor clair et
   un décor sombre n'ont pas les mêmes niveaux, et le curseur de contraste
   déplace encore tout. Le curseur *Sensibilité* glisse ces deux rangs ;
3. hors des limites de la salle : bloqué d'office, et les quatre portes de la
   salle restent dégagées (bouton pour désactiver) ;
4. **on perce les cloisons les plus minces jusqu'à ce que toute la salle
   communique**. C'est ce qui crée les portes là où elles manquent, et c'est
   la garantie qu'on ne peut pas se retrouver enfermé ;
5. le blocage est recouvert par le plus petit nombre de rectangles qu'un
   balayage simple sache trouver.

Mesuré sur une tuile d'hôpital importée comme décor : **142 rectangles en
6 ms** à une case de 14 px. Au-delà de 320 rectangles le panneau prévient : le
jeu les teste tous, mieux vaut augmenter la finesse.

L'étiquette « Mur » ne s'affiche plus au-delà d'une vingtaine de rectangles —
elle noyait la vue.

### Le dernier prop touché passe devant

Les props se dessinent triés par hauteur : un prop posé haut dans la salle
passait derrière tout ce qui est plus bas, et devenait impossible à rattraper
quand il finissait sous un meuble. Cliquer un prop le remet maintenant en fin
de tableau — c'est lui que la détection trouve en premier — et le rendu de
l'éditeur le sort du tri pour le poser tout devant. La rotation et la
duplication le font aussi. En jeu, rien ne change : le tri par hauteur reste
la règle.

### Taille d'un prop, avant et après la pose

Chaque prop posé porte son propre facteur d'échelle (champ `s`), indépendant
des autres exemplaires du même prop. Le bloc *À poser → Taille* le règle :

| Réglage | Portée |
|---|---|
| Glissière *Taille* (10 → 400 %) | le prop **sélectionné**, au pour-cent près |
| `−1 %` `+1 %` `−10 %` `+10 %` `100 %` | le prop sélectionné |
| *Appliquer à tous les « … »* | tous les exemplaires du même prop dans la salle |
| Glissière *Taille des prochains props* | ce qui sera posé ensuite (retenu entre deux sessions) |

Cliquer un prop déjà posé le sélectionne : un contour bleu pointillé et son
pourcentage s'affichent dans la vue. La hitbox, la rotation et le tri par
profondeur suivent la taille, en jeu comme dans l'éditeur — vérifié par un
lit à 100 % et un lit à 250 % dans la même salle d'éditeur jouée : 42 px et
104 px de boîte de collision.

L'instantané d'annulation est pris au **début** du glissement de la glissière,
pas à la fin : annuler revient donc bien à la taille d'avant.

*Enregistrer* ajoute la salle à la bibliothèque (gardée dans le navigateur).
*Exporter* met tout le JSON dans la zone de texte et dans le presse-papier ;
*Importer* le relit.

### Onglet « Étage »

Une grille 9×7 : clic pour poser ou enlever une salle, clic droit pour changer
son type (combat, départ, boss, trésor, boutique, défi, mini-boss). Les salles
adjacentes se relient automatiquement. *Jouer cet étage* lance une partie
dessus.

### Réutiliser ses créations en partie

Deux interrupteurs dans le bac à sable :

- **Mes salles en jeu** : les salles de combat piochent dans la bibliothèque
  au lieu des plans intégrés (props *et* placement des ennemis).
- **Mon étage en jeu** : la génération procédurale est remplacée par le plan
  dessiné dans l'onglet Étage.

### Hitbox

Deux affichages, même code de dessin :

- **Dans l'éditeur** : bouton *Hitbox* dans la rangée « À poser ».
- **En jeu** : bac à sable → *Afficher les hitbox*.

| Couleur | Ce que c'est |
|---|---|
| Jaune plein | obstacle : bloque le joueur et les projectiles |
| Bleu pointillé | décor traversable |
| Rouge | zone de contact d'un ennemi |
| Vert | projectile du joueur |
| Violet | projectile ennemi |
| Blanc | ta hitbox réelle — 4 px, 24 px au-dessus de tes pieds |
| Cadre cyan | limites praticables de la salle |

### Importer ses propres assets

Éditeur → **Importer mes assets**. PNG ou WebP ; les bords transparents sont
rognés, l'image est réduite (décor en 480×320, prop ≤ 72 px, ennemi ≤ 40 px)
et convertie en WebP gardé dans le navigateur.

- **Un décor** devient un fond de salle sélectionnable, avec ses propres murs
  réglables (outil *Murs*, puis *Enregistrer* pour les garder).
- **Un prop** rejoint la palette. Bascule *Obstacle* / *Décor* pour décider
  s'il bloque.
- **Un ennemi** devient un vrai type jouable : nom, PV, vitesse et
  comportement (parmi les dix du jeu) éditables en ligne. Il apparaît dans la
  liste des ennemis de l'éditeur et se comporte comme les autres en partie.

*Exporter* inclut les assets importés dans le JSON ; *Charger un fichier* lit
un `.json` depuis le disque, puis *Importer* l'applique.

La mémoire du navigateur est limitée (quelques Mo) : si elle est pleine, un
message le dit — exporte puis supprime des assets.

## Combien de parties différentes ?

22 armes **cumulables** (chaque exemplaire rempile ses modificateurs) et
32 objets qui s'appliquent par-dessus, le tout plié par `prof()` en un seul
profil de tir. Ce ne sont pas des cases exclusives : deux exemplaires d'une
arme et trois objets de cadence se multiplient entre eux.

Couverture mesurée, pas estimée :

| Couples | Testés | Avec synergie |
|---|---|---|
| arme + arme | 190 | **190 (100 %)** |
| objet + objet | 496 | **496 (100 %)** |

Synergies : 57 écrites à la main, 21 paires de familles d'armes, 6
spécialisations, 36 paires de tags d'objets, une maîtrise par arme. S'y
ajoutent 5 transformations, 6 réactions élémentaires automatiques et 11 axes
transversaux. S'y ajoutent 6 réactions
élémentaires qui se déclenchent toutes seules et 11 axes transversaux qui
rejouent ton profil. Deux parties ne tombent pas sur le même ordre de
ramassage, et aucune paire ne reste muette.

## Combinaisons : états, axes et familles

Trois mécanismes pour que presque tout se combine avec tout, au lieu de paires
écrites une par une.

### États élémentaires et réactions

Quatre états cumulables posés par les tirs : **brûlure, poison, gel, choc**.
Chacun inflige des dégâts sur la durée. Toute paire déclenche une réaction,
sans qu'aucune soit écrite arme par arme :

| Paire | Réaction | Effet |
|---|---|---|
| feu + poison | Combustion toxique | les dégâts sur la durée doublent |
| feu + gel | Choc thermique | les deux s'annulent dans une détonation proportionnelle aux dégâts accumulés |
| gel + choc | Supraconduction | l'arc porte deux fois plus loin et touche deux fois plus de cibles |
| poison + choc | Toxine conductrice | le poison se propage par l'arc |
| feu + nuage | Déflagration | le nuage s'embrase sur tout son rayon |
| gel + explosion | Éclats de glace | la cible gelée se brise en projectiles |

### Huit axes transversaux

Ce sont des **objets**, pas des armes : ils s'appliquent à tout ce que tu
tires. Orbite, Charge, Mine, Gravité, Marque, Nécrose, Chrono, Élan.
Orbites, mines et alliés portent le même profil élémentaire que tes tirs et
déclenchent donc eux aussi les réactions.

### Tags d'objets

Les armes ont leurs familles ; les objets ont leurs **tags**. Chacun des 32
objets porte l'un de huit rôles, et il existe une règle pour **chaque couple**
de rôles, y compris un rôle avec lui-même : 8 règles de doublon + 28 règles
croisées = 36 synergies d'objets.

| Rôle | Objets |
|---|---|
| `force` | Poudre, Culpabilité, Cœur instable, Charge, Élan |
| `cadence` | Cuillère, Mitraille, Averse |
| `volume` | Déluge, Nuée |
| `element` | Briquet, Batterie |
| `escorte` | Souvenir, Crâne flottant, Orbite, Nécrose, Garde du corps, Meute, Chœur |
| `controle` | Œil ouvert, Gravité, Marque, Chrono |
| `survie` | Traitement, Pansement, Cœur doré, Semelles |
| `hasard` | Pillule X, Champi, Mine, Prisme éclaté, Instabilité |

Conséquence mesurée : **496 paires d'objets sur 496 produisent au moins une
synergie**, zéro paire muette, 36 synergies distinctes atteignables. Deux
exemplaires du même objet déclenchent la règle de doublon de son rôle.

Ces règles transforment le même profil de tir que les armes, donc elles se
multiplient avec tout le reste. Avec les 32 objets d'un coup, la couche de
synergie seule donne dégâts ×2,5, 7 tirs par salve, cadence ×2,2, vol de vie 8
et 83 % de critique — par-dessus l'effet direct des objets eux-mêmes.

`checkSyn` retrouve une synergie **par son nom** : deux entrées homonymes
feraient disparaître la seconde en silence. Un garde-fou le signale en console
au chargement (c'est ainsi que la collision entre la *Transfusion* des armes et
celle des objets a été trouvée, la seconde est devenue *Vase communicant*).

### Familles

Chaque arme a une famille (balistique, chimique, incendiaire, électrique,
cryogénique, tranchant, organique). Toute paire de familles différentes
produit une synergie générique, et deux armes d'une même famille donnent une
spécialisation : **21 paires croisées + 7 spécialisations**, une par famille.

**Résultat mesuré : 435 paires d'armes sur 435 produisent au moins une
synergie, contre 30 au départ.**

### Le compte exact

| Source | Nombre |
|---|---|
| Synergies écrites à la main | 98 |
| Paires de familles d'armes | 21 |
| Spécialisations de famille | 7 |
| Paires de rôles d'objets | 36 |
| Maîtrises d'arme (3ᵉ exemplaire) | 30 |
| **Total** | **192** |

Pour 31 armes et 37 objets, soit 435 paires d'armes et 666 paires d'objets,
toutes couvertes. Un ancien passage de ce fichier annonçait « 51 nommées +
27 de famille = 78 » et « 190 paires » : c'était le compte d'une version
antérieure, jamais remis à jour.

## Zones de salle (éditeur)

Éditeur → **Zones**. Glisse sur le jeu pour tracer un rectangle, clique dedans
pour l'effacer.

| Zone | Couleur | Effet en jeu |
|---|---|---|
| **Mur** | rouge | collision infranchissable, en plus des props |
| **Devant** | bleu | ce morceau de décor est redessiné par-dessus les personnages |
| **Rebord** | vert | le héros y paraît 16 % plus grand, comme s'il était plus proche |

Et quatre interrupteurs **Portes** : un côté muré est bloqué en jeu, sauf
celui par lequel tu es entré — tu ne peux donc pas t'enfermer.

## Découper une planche de props

Éditeur → *Importer mes assets* → **Une planche**. Deux modes :

- **Automatique** : détection par composantes connexes sur la transparence.
  Sur la planche de rue fournie, 72 morceaux sortent correctement isolés.
- **Grille** : découpe en lignes × colonnes réglables, chaque case étant
  ensuite rognée de ses bords transparents.

Chaque morceau s'affiche en vignette ; clique pour l'inclure ou l'exclure,
puis *Importer*. Ils rejoignent « Mes props ».

## Props importés : taille et intégration au jeu

Dans *Mes assets*, chaque prop importé porte trois réglages :

| Bouton | Effet |
|---|---|
| Glissière + `−` `+` | échelle de 5 à 400 %, au pour-cent près — **la hitbox suit** |
| *Obstacle / Décor* | bloque le passage, ou se traverse |
| *Navigateur / Jeu ✓* | garde le prop ici seulement, ou le destine au dossier du jeu |

Les props cochés *Jeu* sortent par **Exporter les props du jeu**, qui télécharge
`props-perso.js`. Ce fichier se dépose dans `assets/` à côté de `index.html` :
il est chargé par une balise `<script>`, donc il marche aussi en ouvrant le
jeu depuis le disque, sans serveur.

La différence compte : ce qui reste « navigateur » vit dans le `localStorage`
d'une seule machine et disparaît si on vide le cache ; ce qui passe par
`assets/props-perso.js` suit le dépôt, marche partout et se partage.

Vérifié de bout en bout : un prop importé à 50 %, coché *Jeu*, exporté, le
fichier déposé dans `assets/` et le `localStorage` vidé — au rechargement le
prop est là, à 30×20 au lieu de 60×40, hitbox comprise.

Cette échelle-ci vaut pour **tous** les exemplaires du prop. Pour ne changer
qu'un exemplaire déjà posé, c'est *À poser → Taille* (voir plus haut) ; les
deux se multiplient.

## Rotation des props

Une clé de prop peut porter un suffixe : `|1` un quart de tour à gauche, `|2`
un demi-tour, `|3` un quart à droite. `|h` reste accepté, c'est l'ancien nom de
`|1`, donc les salles déjà enregistrées se rechargent telles quelles.

La rotation s'applique à **toutes** les familles de props — rue, hôpital,
plante et imports — alors qu'elle était réservée aux props de rue. Elle fait
tourner trois choses d'un coup :

1. les dimensions (`propDims` échange largeur et hauteur sur un quart de tour) ;
2. l'empreinte au sol (`footRot` fait tourner le rectangle normalisé), donc la
   **hitbox suit** — un lit couché bloque sur sa longueur ;
3. le dessin (`drawProp` tourne autour du centre, les angles sont des multiples
   de 90° et les dimensions paires, donc les pixels restent nets).

Vérifié : `bed1` passe de 26×58 à 58×26 et sa hitbox de 42×101 à 101×42 ; en
jeu, le joueur est arrêté net à l'entrée de la boîte du lit pivoté.

## Profondeur et occlusion

Le fantôme à 30 % qui laissait deviner le corps à travers le décor a été
retiré : il cassait l'illusion. Trois cas, décidés par `playerCache()`, qui
renvoie `{top,h,plein}` :

| Situation | Ce qu'on voit |
|---|---|
| adossé à la **bande de mur du haut** | **tout** — dans la scène tu es devant elle, même si elle se dessine après toi |
| derrière une **caisse, table, lit** (≤ 84 px) | la tête dépasse : la coupe remonte aux épaules |
| derrière un **mur ou un grand meuble** (> 84 px) | rien |
| devant le **décor du bas** | le bas du corps passe derrière : l'ordre de dessin suffit |

Le piège était de traiter la bande du haut comme un mur : elle se dessine
après le joueur, mais c'est une question d'ordre, pas de profondeur.



Les obstacles du mode carte sont triés par profondeur et le mobilier ne bloque
que par sa base : on passe donc derrière la partie haute d'une étagère. La
bande de mur au-dessus de chaque salle repasse au premier plan.

Quand un décor te recouvre, deux passes se succèdent :

1. tout le personnage en **fantôme** à 30 % — on ne te perd jamais de vue ;
2. la partie haute **repassée en net**, coupée au bord du meuble mais jamais
   plus bas que tes épaules (`P.y - 34`).

Résultat : devant une caisse, **la tête dépasse** et le corps reste pris dans
la perspective de la caisse. Derrière une bande de mur, en revanche, aucune
coupe n'est posée : on passe entier derrière le mur.

## Statistiques à l'écran

Panneau à gauche, en **abréviations** pour tenir dans la colonne :

| Code | Sens | Code | Sens |
|---|---|---|---|
| `DPS` | dégâts par seconde estimés | `VIT` | vitesse de déplacement |
| `DGT` | dégâts par tir | `VTP` | vitesse des projectiles |
| `CAD` | cadence (tirs/s) | `POR` | portée |
| `TIR` | projectiles par salve | `TLL` | taille des tirs |
| `CRI` | chance de critique | `ESQ` | roulade : prête ou recharge |
| `CRX` | multiplicateur critique | `INV` | invocations actives |

Dessous, des pastilles pour les effets actifs du profil de tir (feu, toxique,
gel, arc, perforation, ricochet, vol de vie, tête chercheuse, explosion).

## Les trois créatures de boss

Découpées de trois planches 6×4 (`assets/planche-spectre|demon|bete.webp`).
Les colonnes sont les poses — **repos, repos, armement, frappe, retour,
repos** — et les lignes donnent deux vues : de face (`f`) et de trois quarts
(`q`). D'où les clés `spectre_farm`, `demon_qfrap`, `bete_fret`.

| Boss | Créature | Attaque dessinée d'après sa pose |
|---|---|---|
| **LE CHUCHOTEUR** (4A) | spectre encapuchonné | `faux` — sa pose de frappe trace un croissant de feu, donc l'attaque balaie un arc devant lui, d'un bord à l'autre, en passes alternées |
| **LE BRASIER** (4B) | démon cornu | `seisme` — sa pose de frappe est un coup au sol : onde de choc en anneau, puis des colonnes de feu qui remontent vers toi |
| **LA CHOSE À SIX YEUX** (4B mini) | bête à six yeux | `morsure` — elle fonce, mord en gerbe courte, et recommence |

La pose suit le **mode** du boss : repos en boucle lente, puis `arm` pendant
0,18 s, `frap` pendant 0,27 s, `ret` ensuite. La bonne image tombe donc pile
sur le bon moment de l'attaque, sans table d'animation séparée.

**Netteté.** La planche est stockée à l'échelle **2** (`BOSSA.ech`) et dessinée
à la moitié : un pixel de planche pour un pixel d'écran au lieu d'un
grossissement ×2. Et comme c'est de la peinture et non du pixel art, le
lissage est **activé** pour ces sprites-là — ici il sert la netteté au lieu de
lui nuire. 411 ko pour 36 cadres en WebP q92.

## Mini-carte

Une salle vide se confondait avec le fond : même gris, pas de bord. Chaque
salle porte maintenant un **contour jaune**, et c'est lui qui la rend lisible
quand il n'y a rien dedans.

| État | Fond | Contour |
|---|---|---|
| salle courante | crème | jaune vif, épais, qui bat lentement |
| vue, pas nettoyée | rouge sourd | jaune à 80 % |
| nettoyée | gris chaud | jaune à 40 % |
| devinée par une porte | presque noir | jaune à 20 % |

Les cases gagnent 2 px, le panneau un cadre, et les étages en salles reçoivent
un **trait de liaison** entre voisines connues, pour qu'on lise les couloirs
sans entrer. Les pastilles boss / trésor / mini-boss sont cerclées de noir
pour ressortir sur un fond clair.

## Roulade

`Espace` (ou double-tap à gauche sur tactile) : 0,3 s de roulement à 2,3× la
vitesse, **invincible du début à la fin**, et impossible de tirer pendant.
Recharge de 1,7 s, ramenée à 0,4 s avec assez de *Semelles*. L'état est lisible
en permanence sur la ligne `ESQ` du panneau.

## Invocations

L'objet *Garde du corps* (+1), *Meute* (+2) et *Chœur* (+3) remplissent un
cortège de familiers, plafonné à 14. Trois rôles tournent :

| Rôle | Ce qu'il fait |
|---|---|
| tireur | tire sur la cible la plus proche, à ta cadence |
| cogneur | quitte l'orbite, fonce au contact, revient |
| bombardier | pose une mine près des ennemis toutes les 2,1 s |

Tous portent **ton profil élémentaire** : ils déclenchent donc les mêmes
réactions que tes propres tirs.

## Prisme — le rayon qui ricoche

Arme `prisme` : un rayon qui se réfléchit sur les murs de la salle, traverse
tout ce qu'il croise et gagne un rebond par exemplaire ramassé, par point de
ricochet et par *Prisme éclaté* (plafond 8). L'**Œil flottant** bascule lui
aussi sur ce rayon réfléchi dès que tu possèdes du ricochet.
