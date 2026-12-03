# CR — Correctifs DS page Preuve (mail Patrick 02/12)

**Branche :** `feat/fe-preuves-ds-fix-0212` (`e063a12`)  
**Base :** `origin/staging` (tokens V5 / Inter déjà mergés #533)  
**API :** déjà branchée (hors scope de cette poussée)  
**Merge :** après **GO Patrick**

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

## Smoke staging — **PASS** (04/12)

Staging Vercel · fixtures `demo-*` · largeur maquette + **@390**.

### Critiques

| # | Contrôle | URL / vue | Résultat |
| --- | --- | --- | --- |
| 1 | Inter / interligne | `demo-link` | **PASS** |
| 2 | Acte → Titulaire · pastille · drapeau SVG (pas « FR ») | `demo-link` | **PASS** (fix SVG après FAIL emoji Windows) |
| 3–4 | Acte fond / classes typo | `demo-link` | **PASS** |
| 5 | Avatar bleu famille autre | `demo-formation-autre` | **PASS** |
| 6 | Onglets ~43 px | `demo-link` | **PASS** |
| 7 | Shell sans ombre · QR · espaces | `demo-link` / @390 | **PASS** |
| 8–9 | Cadre carte structure + filet description | `demo-link` Cadre | **PASS** |
| 10 | Acteurs schéma + phrase · orphelin sans pastille | `demo-link` + `…-orphelin` | **PASS** |
| B | Nested sans « aucun partage » | `/proof/demo-link/p/val` | **PASS** |
| C | Zone titulaire Partager / Montrer / LinkedIn | `demo-holder` | **PASS** |
| D1 | Tél visiteur (pas panneau Détails) | `demo-link` @390 | **PASS** |
| D2 | Tél titulaire : preuves avant n° · Détails = Description + Conservation (pas 5 onglets) | `demo-holder` @390 | **PASS** |

### Spots contenu (9 pages)

| URL | Résultat |
| --- | --- |
| `/proof/demo-link` (+ 5 onglets) | **PASS** |
| `/proof/demo-holder` | **PASS** |
| `/proof/demo-link/p/val` | **PASS** |
| `/proof/demo-formation-autre` | **PASS** |
| `/proof/demo-formation-partenaire-orphelin` Acteurs | **PASS** |
| `/proof/demo-formation-sans-jury` | **PASS** |
| `/proof/demo-formation-formateur` | **PASS** (spot Cadre) |
| `/proof/demo-formation-sans-seances` | **PASS** (spot Cadre) |
| `/proof/demo-formation-niveau` (repère DigComp) | **PASS** |

**Note drapeau :** l’emoji régional Windows s’affichait en lettres « FR » → remplacé par SVG tricolore (`ProofCountryFlag`). Le `FR` du numéro `PF·…·FR·…` reste attendu.

## Suite

GO Patrick → merge staging → **étape 3** (CRUD liens / 410).
