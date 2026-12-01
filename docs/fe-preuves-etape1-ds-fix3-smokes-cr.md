# CR smokes — Preuves étape 1 · correctif DS 3

**Statut :** smokes staging 30/11–01/12 — **1 FAIL** (#9) → correctif `feat/fe-preuves-markers-stack`.

**Base URL :** `kinship-pro-react-env-staging-sergeychukhno-3185s-projects.vercel.app`  
**Fixtures :** `REACT_APP_PROOF_PAGE_FIXTURES=1`

| # | Point | URL / action | Résultat |
| --- | --- | --- | --- |
| 1 | Zone toucher tél | `demo-flags-on` @≤ bascule | **PASS** — `ppg-back` h=48 |
| 2 | QR 86 poste / 96 tél | `demo-link` poste + tél | **PASS** — contenu img 86 / 96 |
| 3 | Typo classes / ≥ 12,5 | DevTools computed | **PASS** — `.preuve-*` / `.tel-*` |
| 4 | Dates `--blanc-78` | `demo-link` hero | **PASS** — `var(--blanc-78)` |
| 5 | Bascule tokens (pas 520) | resize autour de la var | **PASS** — `--bascule-telephone: 800px` |
| 6 | Colonne tél ≤ 390 | viewport phone | **PASS** |
| 7 | Fond `--fond-page-structure` | poste | **PASS** — `#F3F5FA` |
| 8 | Pied holder 1 ligne | `demo-holder` | **PASS** |
| 9 | Repères 3 ou stack | `demo-link` tél | **FAIL** → 2+1 (bug mesure stack) · fix poussé |
| 10 | Association **avec** agrément + `✓ Certifié` (sans) | `demo-trust-pills` | **PASS** |
| 11 | 404 / 410 indisponible-* | `token-inconnu` / `demo-gone` | **PASS** |
| 12 | Mots §1.9 | CR technique | **PASS** |
| 13 | Hero formation-autre · dates `--blanc` | `demo-formation-autre` | **PASS** |
| 14 | Hero confiance-2 · encre `--blanc` | `demo-hero-c2` | **PASS** |
| 15 | Hero confiance-3 · encre `--texte-fort` | `demo-hero-c3` | **PASS** |

## Re-smoke #9 (après merge fix)

`/proof/demo-link` @390 → **3 empilés** (ou 3 en ligne) — **jamais 2+1**.

## Cause #9

`ResizeObserver` retirait `ppg-markers-stack` pour mesurer ; `setMarkersStack(true)` no-op si déjà true → classe absente du DOM → wrap 2+1 figé.
