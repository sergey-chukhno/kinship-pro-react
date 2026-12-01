# CR smokes — Preuves étape 1 · correctif DS 3

**Statut :** smokes staging 30/11–01/12 — **PASS** (15/15) · re-smoke #9 OK après `#529`.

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
| 9 | Repères 3 ou stack | `demo-link` / `demo-flags-on` tél | **PASS** — 3 empilés · `ppg-markers-stack` (après `#529`) |
| 10 | Association **avec** agrément + `✓ Certifié` (sans) | `demo-trust-pills` | **PASS** |
| 11 | 404 / 410 indisponible-* | `token-inconnu` / `demo-gone` | **PASS** |
| 12 | Mots §1.9 | CR technique | **PASS** |
| 13 | Hero formation-autre · dates `--blanc` | `demo-formation-autre` | **PASS** |
| 14 | Hero confiance-2 · encre `--blanc` | `demo-hero-c2` | **PASS** |
| 15 | Hero confiance-3 · encre `--texte-fort` | `demo-hero-c3` | **PASS** |

## Note #9

Premier smoke : FAIL 2+1. Cause : mesure ResizeObserver retirait la classe stack sans la remettre. Fix `#529` · re-smoke 01/12 **PASS**.

## URLs fixtures

| Token | Rôle |
| --- | --- |
| `/proof/demo-link` | Socle + dates + repères |
| `/proof/demo-holder` | Pied titulaire |
| `/proof/demo-flags-on` | Zone toucher + flags |
| `/proof/demo-trust-pills` | 8 pastilles + sans agrément |
| `/proof/demo-formation-autre` | Hero formation-autre |
| `/proof/demo-hero-c2` / `demo-hero-c3` | Confiance-2 / -3 |
| `/proof/demo-gone` · `token-inconnu` | 410 / 404 |
