# CR smokes — Preuves étape 2 · Formation

**Statut :** checklist — à remplir après merge staging.  
**Base URL :** staging Vercel · `REACT_APP_PROOF_PAGE_FIXTURES=1`

| # | Point | URL / action | Résultat |
| --- | --- | --- | --- |
| 1 | Bande + acte certifié (jury + partenaire) | `demo-link` | |
| 2 | Famille autre (bande bleue + acte) | `demo-formation-autre` | |
| 3 | Sans jury / sans partenaire | `demo-formation-sans-jury` | |
| 4 | Formateur nommé vs fonction | `demo-formation-formateur` vs `demo-link` Acteurs | |
| 5 | Partenaire sans compte (sans pastille) | `demo-formation-partenaire-orphelin` Acteurs | |
| 6 | Étapes avec séances | `demo-link` Étapes | |
| 7 | Étapes sans séances | `demo-formation-sans-seances` | |
| 8 | Preuves · Réussite + ESCO + sans ESCO | `demo-link` Preuves | |
| 9 | Ouvrir ↗ · page sans partage | `demo-link` → `/p/val` ou `/p/1` | |
| 10 | Note résultats holder only | `demo-holder` Preuves (pas sur `demo-link`) | |
| 11 | Confiance · OF certifié | `demo-link` Confiance | |
| 12 | Repères niveau | `demo-formation-niveau` | |
| 13 | Téléphone | mêmes points @390 | |

## URLs

```
/proof/demo-link
/proof/demo-holder
/proof/demo-formation-autre
/proof/demo-formation-sans-jury
/proof/demo-formation-formateur
/proof/demo-formation-sans-seances
/proof/demo-formation-partenaire-orphelin
/proof/demo-formation-niveau
/proof/demo-link/p/val
/proof/demo-link/p/1
```
