# CR — Branchement API page Preuve (34 étape 2)

**Branche :** `feat/fe-preuves-branche-api`  
**Base :** `origin/staging`  
**Merge :** GO écrit — condition `demo-*` respectée (voir ci-dessous)

## Contenu

| Zone | Fait |
| --- | --- |
| Flag | `REACT_APP_PROOF_PAGE_API=1` → `GET /api/v1/proof/:token` + `GET /api/v1/projects/:id/proof` |
| Normalize | Nulls BE sûrs (holder org, `open_path`, trust counts, tableaux) |
| Vue `organization` | Bloc Titulaire masqué |
| Ouvrir ↗ | Lien seulement si `open_path` non null |
| Nested | `GET /api/v1/proof/:token/p/:user_badge_id` · shell sans partage |
| Bypass `demo-` | Voir § merge |

## Bypass `demo-` (condition merge)

Avec `REACT_APP_PROOF_PAGE_API=1`, un token dont l’adresse commence par **`demo-`** lit **toujours** les fixtures (`isDemoProofToken` dans `proofPageEnv.ts`) :

- `fetchProofByToken` : court-circuit avant l’appel BE  
- `ProofNestedOpen` : idem pour `/proof/demo-…/p/…`  

Les autres tokens → API BE.  
Nécessite aussi `REACT_APP_PROOF_PAGE_FIXTURES=1` en staging (sinon fixtures refusées).  
Prod : fixtures off → `demo-*` → 404.

## Env staging (Vercel)

| Variable | Valeur |
| --- | --- |
| `REACT_APP_DB_BASE_URL` | URL BE staging |
| `REACT_APP_PROOF_PAGE_API` | **`1`** |
| `REACT_APP_PROOF_PAGE_FIXTURES` | **`1`** (pages démo + cas absents du BE) |

## Hors scope

Étape 3 (CRUD liens, Mes preuves) · PDF / Europass fichiers · microcertif UI riche · corrections page / tokens.css (poussée suivante).

## Suite

Merge staging → smokes API (7 points + titulaire tél + liste créée) → corrections page → étape 3.
