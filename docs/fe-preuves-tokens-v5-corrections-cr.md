# CR — tokens V5 (fonts Inter) + corrections page Preuve (Patrick 03/12)

**Branche :** `feat/fe-preuves-tokens-v5-corrections` (`300b4ab`)  
**Base :** `origin/staging` (post hide financeur #532)  
**Statut smokes staging :** **PASS** (03/12/2026)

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
| 6 Hint QR | « Cliquer sur le QR code. » **hors** titulaire |

## Smokes staging (checklist)

| # | Point | URL / contrôle | Résultat |
| --- | --- | --- | --- |
| 0 | Inter | `h1.preuve-titre` → Inter ExtraBold (Network) | **PASS** |
| 1 | Dates hero | `demo-link` + `/proof/project/122` | **PASS** |
| 2–3 | Virgule + singulier | 122 : `513,5 h` · `1 compétence` · `1 participant` | **PASS** |
| 4 | Bloc acte | 122 · Formation dispensée… | **PASS** |
| 5 | Description citation | Cadre · paragraphe DESCRIPTION | **PASS** |
| 6 | Hint QR | absente holder 122 · présente `demo-link` | **PASS** |

Données : **122** · Test Diego · `PF·2026·FR·X8QFKRDK` · fixtures `demo-link`.

Smokes API (précédents) : `docs/fe-preuves-branche-api-smokes-cr.md` — #1 / #2 / **410** reportés **étape 3**.

## Suite

Corrections mail 02/12 s’il reste une liste · puis **étape 3** (CRUD liens + smoke lien public / nested / 410).
