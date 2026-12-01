# CR — Preuves étape 2 · Formation

**Branche :** `feat/fe-preuves-etape2-formation`  
**Base :** `origin/staging` (post DS3 / fixtures / markers-stack)  
**Merge :** après GO Patrick

## Contenu

| Zone | Fait |
| --- | --- |
| Ligne d’acte | « Formation dispensée par [structure] » + pastille · jury / Réussite validée · partenaire |
| Acteurs | Formateur (nom ou fonction) · participants jamais nommés · jury/partenaire · orphelin sans pastille |
| Étapes | Ouverture · séances si suivies · clôture scellée |
| Preuves | Titre · Réussite validée + Ouvrir · Compétences · ESCO · Présences · note holder only |
| Confiance | Cadre de la preuve + OF certifié si flag · rétention |
| Ouvrir ↗ | Route `/proof/:token/p/:sub` · page sans partage |
| Familles | `formation_certified` + `formation_other` (chrome étape 1) |

## Fichiers

- `src/components/ProofPage/proofPageFormation.ts`
- `src/components/ProofPage/ProofPage.tsx` / `.css`
- `src/components/ProofPage/ProofNestedOpen.tsx`
- `src/data/proofPageFixtures.ts`
- `src/App.tsx`

## Hors scope

Microcertif · partage / Mes preuves · API Sergey réelle.

## Suite

GO Patrick → merge staging → smokes §2.3 → étape 3.
