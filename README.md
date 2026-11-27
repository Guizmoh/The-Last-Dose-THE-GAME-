# The Last Dose — THE GAME

Twin-stick shooter roguelite, inspiré de *The Binding of Isaac*.
Thème : l'addiction et le sevrage. 6 niveaux, 9 boss, 13 armes combinables.

## Jouer

Ouvrir `index.html` dans un navigateur. Aucune dépendance, aucun build.

## Commandes

| Action | Clavier / souris | Tactile |
|---|---|---|
| Se déplacer | `Z Q S D` (WASD) | stick gauche |
| Viser / tirer | flèches, ou maintenir la souris | stick droit |
| Sprint | `Maj` | pousser le stick à fond |
| Réglages (game feel) | `Échap` ou l'engrenage | engrenage |
| Couper le son | `M` | — |

## Système de dose

Les objets ajoutent de la **dose**. Plus elle est haute, plus tu es puissant —
et plus la réalité se déforme (faux ennemis, grading de couleur). À 100, c'est
l'**overdose** : puissance extrême, puis redescente et perte de vie. La tolérance
monte à chaque prise, réduisant l'euphorie suivante.

## Armes et synergies

13 armes qui **s'accumulent** au lieu de se remplacer : chaque exemplaire ramassé
empile ses modificateurs (dégâts, cadence, nombre de projectiles, perforation…).
Certaines paires débloquent des **synergies** nommées (Napalm, Regard total,
Seringue électrique, Fusil halluciné…).

## Raccourcis de debug (hash d'URL)

| Hash | Effet |
|---|---|
| `#niveau-3` | démarrer au niveau 3 |
| `#niveau-3-boss` | aller direct au boss du niveau 3 |
| `#niveau-3-mini` | aller direct au mini-boss |
| `#arme-magnum` | démarrer avec une arme |
| `#armes-pompe,oeil` | démarrer avec plusieurs armes |
| `#ennemi-crab` | salle de test remplie d'un seul type d'ennemi |
| `#plan-4` | forcer un plan de salle précis |
| `#variante-police` | forcer une variante d'ennemi |

La console expose aussi `window.__ld` (`kill()`, `tp(x,y)`, `pill()`, `rooms()`…).

## Structure

Fichier unique HTML/JS/Canvas 2D. Les assets (pixel art) sont des atlas WebP
encodés en base64 dans le fichier — d'où sa taille (~1 Mo).
