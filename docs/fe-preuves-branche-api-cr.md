# CR — Branchement API page Preuve (34 étape 2)

**Branche :** `feat/fe-preuves-branche-api`  
**Base :** `origin/staging`  
**Merge :** après GO écrit

## Contenu

| Zone | Fait |
| --- | --- |
| Flag | `REACT_APP_PROOF_PAGE_API=1` → `GET /api/v1/proof/:token` + `GET /api/v1/projects/:id/proof` |
| Normalize | Nulls BE sûrs (holder org, `open_path`, trust counts, tableaux) |
| Vue `organization` | Bloc Titulaire masqué |
| Ouvrir ↗ | Lien seulement si `open_path` non null |
| Nested | `GET /api/v1/proof/:token/p/:user_badge_id` · shell sans partage · fixtures si API off |

## Env staging (Vercel)

| Variable | Valeur |
| --- | --- |
| `REACT_APP_DB_BASE_URL` | URL BE staging (déjà) |
| `REACT_APP_PROOF_PAGE_API` | **`1`** |
| `REACT_APP_PROOF_PAGE_FIXTURES` | `1` pour demo locaux ; inutilisé tant que API=1 |

## Hors scope

Étape 3 (CRUD liens, Mes preuves) · PDF / Europass fichiers · microcertif UI riche.

## Suite

GO → merge staging → smokes sur token / project_id BE → étape 3.
