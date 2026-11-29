# CR smokes — Preuves étape 1 · correctif DS 2

**Date :** 29/11/2026  
**Env :** FE staging (Vercel) · `feat/fe-preuves-etape1-ds-fix2` déjà mergée  
**CR technique :** [`fe-preuves-etape1-ds-fix2-cr.md`](fe-preuves-etape1-ds-fix2-cr.md)  
**Fixtures :** `REACT_APP_PROOF_PAGE_FIXTURES=1` (confirmé)  
**Verdict :** **PASS** (points Patrick 1–9)

**Base URL :** `kinship-pro-react-env-staging-sergeychukhno-3185s-projects.vercel.app`

---

## Poste

| # | URL | Vérifier | Résultat |
| --- | --- | --- | --- |
| 1 | `/proof/demo-link` | Sceau SVG DS 104 (traits + hexagone intérieur + K proportionné) | **PASS** |
| 2 | `/proof/demo-flags-on` | 3 pilules avec icônes DS | **PASS** |
| 3 | `/proof/demo-link` / `demo-holder` | Pied : 2 lignes séparées, pas doubles collées | **PASS** |
| 8 | `/proof/demo-trust-pills` | 8 pastilles, libellés exacts, couleurs par niveau | **PASS** |

---

## Téléphone (~400 px)

| # | URL | Vérifier | Résultat |
| --- | --- | --- | --- |
| 4 | `/proof/demo-link-verify` | N° entier sur 2 lignes | **PASS** |
| 5 | idem | Bande pleine foncée + texte blanc + carré blanc K | **PASS** |
| 6 | `/proof/demo-link` (3 repères) | Pas d’ellipsis ; wrap naturel (`RÉFÉRENTIEL EUROPÉEN` entier) | **PASS** |
| 7 | pages preuve | Fond blanc plein (carte / viewport) | **PASS** |
| 9 | captures 4–7 | Jointes au message | **PASS** |

---

## Mots interdits (point 9)

Sur `/proof/demo-link` : Ctrl+F page (texte affiché)

| Mot | Attendu | Résultat |
| --- | --- | --- |
| badge | 0 | **PASS** (`0/0`) |
| hash | 0 | **PASS** |
| blockchain | 0 | **PASS** |
| NFT | 0 | **PASS** |
| wallet | 0 | **PASS** |
| Qualiopi | 0 | **PASS** |
| à vie | 0 | **PASS** |

---

## Régression

| URL | Vérifier | Résultat |
| --- | --- | --- |
| `/proof/token-inconnu` | 404 « Cette page n'est pas disponible. » + pied | **PASS** |
| `/proof/demo-gone` | 410 + phrase + pied | **PASS** |
| `/proof/demo-exportable` | ★ + contour or | **PASS** |
| `/proof/demo-sharing-closed` | gestes fermés + phrase email + Exercer mes droits | **PASS** |
| `/proof/demo-masked` | avatar `?` · Identité masquée | **PASS** |
| `/proof/demo-erased` | avatar `?` · Données civiles effacées | non capturé (non bloquant) |

---

## Suite

Captures jointes au message Patrick → **GO étape 2**.
