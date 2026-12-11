# CR — Masquer « + Ajouter un financeur » avant MEP 24

**Branche :** `feat/fe-hide-funder-add-pre-24`  
**Demande Patrick :** prod — bouton désactivé en bleu + infobulle `D-FORMATION-SHARE-01` visible clients.

## Correctif

| Fichier | Fait |
| --- | --- |
| `ProjectAffichePage.tsx` | Bouton retiré (section Financeurs reste) |
| `ProjectSpacePage.tsx` | Idem |
| `FormationSessionSpacePage.tsx` | Idem (cohérence) |

Aucune infobulle / nom de spec. Réactivation à la MEP de la **24**.

## Smoke

Affiche projet (porteur) · Équipe & partenaires → **pas** de « + Ajouter un financeur ». Capture prod pour Patrick après MEP.
