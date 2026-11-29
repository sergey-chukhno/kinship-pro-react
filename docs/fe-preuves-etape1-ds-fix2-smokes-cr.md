# CR smokes — Preuves étape 1 · correctif DS 2

**Date :** à compléter après merge / déploiement staging  
**Env :** FE staging · branche `feat/fe-preuves-etape1-ds-fix2`  
**CR technique :** [`fe-preuves-etape1-ds-fix2-cr.md`](fe-preuves-etape1-ds-fix2-cr.md)  
**Fixtures :** `REACT_APP_PROOF_PAGE_FIXTURES=1`

**Base URL :** `kinship-pro-react-env-staging-sergeychukhno-3185s-projects.vercel.app`

---

## Checklist captures (à cocher)

### Poste

| # | URL | Vérifier | Résultat |
| --- | --- | --- | --- |
| 1 | `/proof/demo-link` | Sceau SVG DS 104 (traits + hexagone intérieur + K proportionné) | |
| 2 | `/proof/demo-flags-on` | 3 pilules avec icônes DS | |
| 3 | `/proof/demo-link` ou `demo-holder` | Pied : 2 lignes séparées, pas doubles collées | |
| 8 | `/proof/demo-trust-pills` | 8 pastilles, libellés exacts, couleurs par niveau | |

### Téléphone (~400 px)

| # | URL | Vérifier | Résultat |
| --- | --- | --- | --- |
| 4 | `/proof/demo-link-verify` | N° sur 2 lignes, entier | |
| 5 | idem | Bande pleine foncée + texte blanc + carré blanc K | |
| 6 | `/proof/demo-link` (3 repères) | Pas d’ellipsis ; wrap naturel | |
| 7 | n’importe quelle preuve | Fond blanc plein | |
| 9 | une capture par point 4–7 | Joindre au message | |

### Mots interdits (point 9)

Sur `/proof/demo-link` et `/proof/demo-holder` : Ctrl+F

| Mot | Attendu | Résultat |
| --- | --- | --- |
| badge | 0 | |
| hash | 0 | |
| blockchain | 0 | |
| NFT | 0 | |
| wallet | 0 | |
| Qualiopi | 0 | |
| à vie | 0 | |

### Régression

| URL | Vérifier | Résultat |
| --- | --- | --- |
| `/proof/token-inconnu` | 404 texte + pied + noindex | |
| `/proof/demo-gone` | 410 + pied + noindex | |
| `/proof/demo-exportable` | ★ + contour or | |
| `/proof/demo-sharing-closed` | gestes fermés + droits | |
| `/proof/demo-masked` / `demo-erased` | avatar `?` | |

---

## Suite

Remplir cette grille après déploiement → coller le message Patrick + captures → attendre GO étape 2.
