# CR smokes — Branchement API page Preuve

**Statut :** checklist — après merge + `REACT_APP_PROOF_PAGE_API=1` sur staging.  
**Base URL FE :** staging Vercel · **API :** BE staging

Prérequis données : formation clôturée avec `project_proof` + share public + au moins une compétence / validation avec `open_path`.

| # | Point | URL / action | Résultat |
| --- | --- | --- | --- |
| 1 | Link token → page (acte / onglets) | `/proof/{token}` | |
| 2 | Nested Ouvrir → sans partage | `/proof/{token}/p/{user_badge_id}` | |
| 3 | Holder JWT | `/proof/project/{id}` (compte titulaire) | |
| 4 | Organization | `/proof/project/{id}` (compte structure) · pas de bloc Titulaire | |
| 5 | 410 / 404 | token révoqué / inconnu | |
| 6 | Confiance | « vérifié sur pièce » si donnée · « Vérifiable… » si flag | |
| 7 | Téléphone | points 1–2 @390 | |

Remplir `{token}` / `{id}` / `{user_badge_id}` depuis le payload BE (champ `open_path`).
