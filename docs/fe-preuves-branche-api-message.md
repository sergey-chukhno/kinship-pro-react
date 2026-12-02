# Message — branchement API page Preuve (merge)

Branchement API page Preuve prêt pour merge staging.

- `REACT_APP_PROOF_PAGE_API=1` → proof token / project
- Nulls BE + vue organization (sans Titulaire)
- « Ouvrir ↗ » → nested API sans partage
- **Bypass `demo-`** : même avec API=1, `/proof/demo-*` lit les fixtures (`REACT_APP_PROOF_PAGE_FIXTURES=1`)

CR : `docs/fe-preuves-branche-api-cr.md` (détail bypass § merge)  
Smokes : `docs/fe-preuves-branche-api-smokes-cr.md`

Vercel staging : `REACT_APP_PROOF_PAGE_API=1` + `REACT_APP_PROOF_PAGE_FIXTURES=1`.  
Après merge : smokes sur données BE (7 points + titulaire tél).
