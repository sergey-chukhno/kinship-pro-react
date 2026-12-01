# CR smokes — Preuves étape 2 · Formation

**Statut :** smokes staging 01/12/2026 — **PASS** (13/13) · fixtures.  
**Base URL :** `kinship-pro-react-env-staging-sergeychukhno-3185s-projects.vercel.app`  
**Fixtures :** `REACT_APP_PROOF_PAGE_FIXTURES=1`  
**Code :** mergé staging `#530`

| # | Point | URL / action | Résultat |
| --- | --- | --- | --- |
| 1 | Bande + acte certifié (jury + partenaire) | `demo-link` | **PASS** — Claire + Samir |
| 2 | Famille autre (bande bleue + acte) | `demo-formation-autre` | **PASS** |
| 3 | Sans jury / sans partenaire | `demo-formation-sans-jury` | **PASS** — « Réussite validée » seule |
| 4 | Formateur nommé vs fonction | `demo-formation-formateur` vs `demo-link` Acteurs | **PASS** — Inès Moreau / Formatrice seule |
| 5 | Partenaire sans compte (sans pastille) | `demo-formation-partenaire-orphelin` Acteurs | **PASS** — Collectif Les Passerelles |
| 6 | Étapes avec séances | `demo-link` Étapes | **PASS** — 7/8 |
| 7 | Étapes sans séances | `demo-formation-sans-seances` | **PASS** |
| 8 | Preuves · Réussite + ESCO + sans ESCO | `demo-link` Preuves | **PASS** |
| 9 | Ouvrir ↗ · page sans partage | `demo-link` → `/p/val` | **PASS** |
| 10 | Note résultats holder only | `demo-holder` Preuves | **PASS** — note visible (absente sur link) |
| 11 | Confiance · OF certifié (donnée, pas interrupteur) | `demo-link` Confiance | **PASS** — « vérifié sur pièce » ; pas « Vérifiable… » (flag off) |
| 12 | Repères niveau | `demo-formation-niveau` | **PASS** — Niveau 2 DigComp |
| 13 | Téléphone | `demo-link` @390 | **PASS** |

## Suite

Branchement API Sergey (`REACT_APP_PROOF_PAGE_API=1`) + re-smokes sur ses données · **puis** étape 3.
