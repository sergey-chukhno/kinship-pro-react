# CR — Preuves étape 2 · Formation

**Branche :** `feat/fe-preuves-etape2-formation` → mergée staging `#530`  
**Base :** `origin/staging` (post DS3 / fixtures / markers-stack)  
**Smokes fixtures :** 01/12 — **PASS** (voir `fe-preuves-etape2-formation-smokes-cr.md`)

## Contenu

| Zone | Fait |
| --- | --- |
| Ligne d’acte | « Formation dispensée par [structure] » + pastille · jury / Réussite validée · partenaire |
| Acteurs | Formateur (nom ou fonction) · participants jamais nommés · jury/partenaire · orphelin sans pastille |
| Étapes | Ouverture · séances si suivies · clôture scellée |
| Preuves | Titre · Réussite validée + Ouvrir · Compétences · ESCO · Présences · note holder only |
| Confiance | Cadre de la preuve + OF certifié si `certified_training_org` (pas d’interrupteur) · « Vérifiable… » sous interrupteur seul · rétention |
| Ouvrir ↗ | Route `/proof/:token/p/:sub` · page sans partage |
| Familles | `formation_certified` + `formation_other` |

## Précision Patrick (Confiance)

« Organisme de formation certifié — vérifié sur pièce » suit les **données** ; seul « Vérifiable sans compte par son numéro » est sous interrupteur. Confirmé au smoke #11.

## Suite

1. Brancher la page sur l’API Sergey (staging)  
2. Re-smokes sur ses données  
3. Puis **étape 3** (microcertif)
