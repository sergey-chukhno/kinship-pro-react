# CR — Correctifs DS page Preuve (mail 02/12) · GO merge

**Branche :** `feat/fe-preuves-ds-fix-0212`  
**Base :** `origin/staging` (tokens V5 / Inter #533)  
**API :** déjà branchée (hors scope)  
**Merge :** GO Patrick — merge staging manuel

## Ce que la branche porte du mail 02/12 (point par point)

| # | Point mail 02/12 | Sur la branche | Smoke |
| --- | --- | --- | --- |
| 1 | Inter + interligne preuve (tél = système) | OK | PASS |
| 2 | Acte **au-dessus** Titulaire ; pastille même ligne ; drapeau **dessiné** (pas « FR ») | OK — SVG `ProofCountryFlag` (emoji Windows = lettres) | PASS |
| 3 | `.ppg-acte` fond / arrondi / padding tokens | OK | PASS |
| 4 | Classes typo poste (description, plancher, libelle-capitales, initiales, footer…) | OK | PASS |
| 5 | Avatar famille (`--formation-autre` vs reconnu) + taille avatar titulaire poste | OK | PASS (`demo-formation-autre` bleu) |
| 6 | Onglets hauteur 43 px + `.preuve-onglets` | OK | PASS |
| 7 | Espaces `--preuve-entre-blocs`, cases, shell **sans** ombre, QR cadre tél | OK | PASS |
| 8 | Titres section `--texte-secondaire` | OK | PASS |
| 9 | Cadre « La structure » carte (avatar, nom+drapeau, rôle, pastille, secteur/territoire) + description filet | OK | PASS |
| 10 | Acteurs schéma + phrase « Cliquez… » ; orphelin **sans** pastille | OK | PASS (`…-orphelin`) |
| 11 | Nested : plancher ; **sans** « aucun partage » | OK | PASS (`/p/val`) |
| 12 | Zone titulaire Partager / Montrer / liens (classes partage) | OK | PASS (`demo-holder`) |
| 13–17 | Tél `tel-*` ; accordéon Détails (Description/Conservation, pas 5 onglets) ; preuves avant numéro ; visiteur sans panneau | OK | PASS @390 |
| 19 | Preuves « par le jury » si `jury_line` | OK | PASS |

**Hors mail 02/12, corrigé sur cette branche (retour Patrick 04/12) :**

| Point | Avant | Après |
| --- | --- | --- |
| Hint « Cliquer sur le QR code. » | Affiché chez le **visiteur** (inversé vs intention) | Affiché **uniquement chez la titulaire** (`isHolder`) ; **rien** sous le numéro chez le visiteur. « Vérifiable sans compte » / bouton Vérifier restent derrière l’interrupteur de vérification. |

## §18 — Valeurs encore sans nom de token

| Lieu | Valeur | Candidat |
| --- | --- | --- |
| `.ppg-tab` | `min-height: 43px` | `--preuve-onglets-hauteur` |
| `.ppg-panel > p.preuve-description` | `border-left: 3px` | `--preuve-citation-trait` |
| `.ppg-actors-ring` | `120px` × `120px` | à tokeniser |
| `.ppg-num` (tél) | `line-height: 1.25` | — |
| Gaps | `--carte-af-lien` / `--mini-signe-texte` | — |

## Smoke staging (04/12) + re-check QR après fix

### Critiques déjà PASS

| Contrôle | URL | Résultat |
| --- | --- | --- |
| Acte → Titulaire · drapeau SVG | `demo-link` | PASS |
| Cadre structure · Acteurs · orphelin | `demo-link` / `…-orphelin` | PASS |
| Nested sans « aucun partage » | `demo-link/p/val` | PASS |
| Titulaire Partager/Montrer | `demo-holder` | PASS |
| @390 Détails / preuves avant n° | `demo-holder` | PASS |
| Spots 9 `demo-*` | voir liste précédente | PASS |

### Re-check hint QR (après restage de ce commit)

| Vue | URL | Attendu |
| --- | --- | --- |
| Titulaire | `/proof/project/122` ou `demo-holder` | « Cliquer sur le QR code. » **sous** le numéro |
| Visiteur | `demo-link` (+ autres `demo-`) | **Rien** sous le numéro |

Joindre **1 capture titulaire + 1 capture visiteur** au GO merge.

## Suite

Merge staging (Patrick) → **étape 3** (CRUD liens / 410).
