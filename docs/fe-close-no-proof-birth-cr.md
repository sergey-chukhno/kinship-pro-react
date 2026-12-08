# CR — Clôture projet : ne pas annoncer une Preuve absente

**Branche :** `feat/fe-close-no-proof-birth`  
**Base :** `origin/staging`  
**Merge :** après **GO Patrick** (indépendant de l’étape 3)

## Problème

`POST /projects/:id/close` peut réussir (200, projet clôturé) alors que la génération PP est bloquée côté serveur (`BLOCKED_NO_PLAN`). Le FE affichait quand même « Votre Preuve Projet est née. ».

## Fix

Helper `projectProofNumberFromCloseResponse` : overlay naissance **seulement** si `proof_number` présent dans la réponse (ou le projet rechargé). Sinon toast avec le message / details serveur (fallback FR).

Call sites : `ProjectSpacePage` · `ProjectAffichePage` · `Projects` · `ProjectManagement`.

## Smoke

| # | Test | Attendu |
| --- | --- | --- |
| 1 | Clôture org **avec** plan | Overlay « née » |
| 2 | Clôture org **sans** plan (BLOCKED_NO_PLAN) | Pas d’overlay · message serveur |
