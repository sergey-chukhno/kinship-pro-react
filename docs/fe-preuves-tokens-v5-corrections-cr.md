# CR — tokens V5 (fonts Inter) + corrections page Preuve (Patrick 03/12)

**Branche :** `feat/fe-preuves-tokens-v5-corrections`  
**Base :** `origin/staging` (post hide financeur #532)

## Contenu

| Zone | Fait |
| --- | --- |
| Police | `src/styles/fonts/` (Inter 400–800 + licence) à côté de `kinship-tokens.css` |
| Tokens | `kinship-tokens.css` = TOKENS_CSS_03_12_2026_V5 (`@font-face` inclus) |
| 1 Dates hero | ISO BE OK ; 0 date → seulement « scellée… » ; 1 date sans flèche ; 2 dates `a → b · scellée…` |
| 2 Virgule FR | marqueurs `513,5 h` |
| 3 Singulier | `1 compétence` / `1 participant` |
| 4 `.ppg-acte` | fond structure + arrondi + padding tokens + `--texte-fort` |
| 5 Description | `.preuve-description` : citation, trait 3px, padding 12/14 |
| 6 Hint QR | ~~« Cliquer… » hors titulaire~~ → **corrigé 04/12** : hint **chez la titulaire seulement** (`feat/fe-preuves-ds-fix-0212`) |

Smokes API : `docs/fe-preuves-branche-api-smokes-cr.md` (GO Patrick + 410 → étape 3).

**Hors cette poussée :** corrections mail 02/12 si liste séparée non reçue ici · **étape 3** ensuite.

## Smoke rapide staging

`/proof/demo-link` + `/proof/project/122` : Inter chargée · dates · `513,5 h` / `1 compétence` · acte gris · description encadrée · hint QR absente en holder, présente en demo-link.
