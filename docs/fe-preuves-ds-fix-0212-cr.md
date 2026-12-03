# CR — Correctifs DS page Preuve (mail Patrick 02/12)

**Branche :** `feat/fe-preuves-ds-fix-0212`  
**Base :** `origin/staging` (tokens V5 / Inter déjà mergés #533)  
**API :** déjà branchée (hors scope de cette poussée)

## Contenu (points mail A–E)

| # | Point | Fait |
| --- | --- | --- |
| 1 | `.ppg-page` → `--font-inter` + `--preuve-interligne` (tél = système) | OK |
| 2 | Ordre acte **au-dessus** Titulaire ; pastille même ligne ; drapeau **SVG dessiné** (jamais lettres « FR » ; emoji Windows = lettres) | OK |
| 3 | `.ppg-acte` fond / arrondi / padding tokens | OK (déjà + conservé) |
| 4 | Classes typo poste (description 700, plancher, libelle-capitales, initiales, footer…) | OK |
| 5 | Avatar famille (`--formation-autre` vs reconnu) + `--taille-avatar-titulaire-poste` | OK |
| 6 | Onglets hauteur 43 px + `.preuve-onglets` | OK |
| 7 | `--preuve-entre-blocs`, cases `--preuve-bloc-y/x`, shell sans ombre, QR cadre tél | OK |
| 8 | Titres section `--texte-secondaire` | OK |
| 9 | Cadre « La structure » carte (avatar, nom+drapeau, rôle, pastille, secteur/territoire) | OK |
| 10 | Acteurs schéma (structures, intervenants, anneau, phrase) ; orphelin sans pastille | OK |
| 11 | Nested : classes plancher ; phrase « aucun partage » retirée | OK |
| 12 | Zone titulaire `.preuve-partage` / plancher + contour pilule | OK |
| 13–17 | Tél : classes `tel-*` ; Détails (Description/Conservation) sans 5 onglets ; preuves avant numéro ; visiteur sans panneau | OK |
| 19 | Preuves : « par le jury » si `jury_line` | OK |

## §18 — Valeurs encore sans nom de token (à nommer avec Patrick)

| Lieu | Valeur | Note |
| --- | --- | --- |
| `.ppg-tab` | `min-height: 43px` | Demande mail ; candidat `--preuve-onglets-hauteur` |
| `.ppg-panel > p.preuve-description` | `border-left: 3px` | Filet citation ; candidat `--preuve-citation-trait` |
| `.ppg-actors-ring` | `120px` × `120px` | Anneau participants ; à tokeniser |
| `.ppg-num` (tél) | `line-height: 1.25` | Encore littéral |
| Quelques gaps | `--carte-af-lien` / `--mini-signe-texte` | Remplacent d’anciens px / `--tel-entre-*` en poste |

**Desktop :** plus d’usage de `--tel-bloc-y-max`, `--tel-entre-8/10/12` hors sélecteurs `.ppg-page-phone` / marges tél nécessaires (`--tel-marge-preuve`, `--tel-qr-marge`, `--arrondi-tel-*`).

## Smoke (après staging)

9 pages `demo-*` · largeur maquette + **@390** · 1 capture / point critique (acte/titulaire, Cadre structure, Acteurs, nested, titulaire, tél Détails).  
Puis GO Patrick avant merge.
