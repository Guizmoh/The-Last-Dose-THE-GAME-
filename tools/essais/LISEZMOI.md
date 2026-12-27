# Essais automatiques

Chacun se lance avec `node tools/essais/<nom>.js` (il faut Playwright et Chromium). `JEU=<fichier>` teste une autre version.

| essai | ce qu'il vérifie |
|---|---|
| `atteinte.js [niveaux] [tirages]` | chaque porte et chaque salle s'atteint, aucun recoin où un monstre serait à l'abri |
| `tour.js <s> [niveaux]` | un robot fait toutes les salles : erreurs, salles qui ne se rouvrent pas |
| `courbe.js <s> <niveaux>` | durée des combats, morts, vie perdue, avec un équipement moyen et sans soin |
| `lent.js <s> <niveau>` | ce qui fait durer un combat (1, 2 ou 8) |
| `breche.js <s>` · `casiers2.js` | les missions du 2B et du 3A |
| `accule.js <k> <n> [armes]` · `colle.js` | tirer sur un monstre collé au héros |
| `surv.js <n>` · `survm.js` | l'escorte du 3B, réussie puis ratée |
| `dureesbire.js <n> [niveaux]` | secondes de tir par sbire, sur des équipements tirés au hasard |
| `casse.js` | casse tout le décor cassable de chaque étage |
| `divers.js` · `reprise.js` | éditeur, images par seconde, passage d'étage, mort, rejouer, reprise |
| `planque.js` · `bruit.js` · `porteplq.js` | 1B : écoute réussie ou repérée, tirs entendus, alerte depuis une embrasure |
| `ecoute.js n` | taux de réussite de l'écoute par un robot prudent |
