# CR smokes — Branchement API page Preuve

**Statut :** smokes staging 02/12/2026 — **PASS** (points 3–7 + bypass) · **#1–#2 + 410 REPORTÉS étape 3**  
**Base URL FE :** staging Vercel · **API :** BE staging · `REACT_APP_PROOF_PAGE_API=1` + `FIXTURES=1`

## Note Patrick (GO 03/12)

Smokes holder / organization / 404 / Confiance / tél OK.  
**Reportés à l’étape 3 :** #1 lien public, #2 nested « Ouvrir ↗ », et **#5bis lien révoqué (410)** (pas de share révoqué à tester). Reprise au CRUD liens.

## Créé / utilisé en staging

| Élément | Valeur |
| --- | --- |
| Persona titulaire | **Test Diego** (fictif) |
| Projet / session | **122** · Journaliste — formation complète (RNCP40281) · CFPJ |
| Preuve | `PF·2026·FR·X8QFKRDK` · scellée 02/12/2026 |
| Org smoke | Projet **75** (vue organization) |
| Share public `{token}` | — (reporté étape 3) |

## Checklist

| # | Point | URL / action | Résultat |
| --- | --- | --- | --- |
| 0 | Bypass `demo-*` (API=1) | `/proof/demo-link` · `/p/val` | **PASS** |
| 1 | Link token → page | `/proof/{token}` | **REPORTÉ étape 3** |
| 2 | Nested Ouvrir | `/proof/{token}/p/…` | **REPORTÉ étape 3** |
| 3 | Holder JWT | `/proof/project/122` (Diego) | **PASS** |
| 4 | Organization | `/proof/project/122` (+ 75) | **PASS** |
| 5 | 404 | token inconnu | **PASS** |
| 5bis | 410 révoqué | share révoqué | **REPORTÉ étape 3** (Patrick 03/12) |
| 6 | Confiance | onglet · 122 | **PASS** |
| 7 | Téléphone | holder 122 @390 | **PASS** |
