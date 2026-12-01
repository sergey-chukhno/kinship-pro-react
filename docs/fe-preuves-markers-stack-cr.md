# CR — Fix repères tél (jamais 2+1)

**Branche :** `feat/fe-preuves-markers-stack`  
**Base :** `origin/staging` (post fixtures `#528`)  
**Constat smoke :** `@390` → 2 cases + 1 (ESCO) au lieu de 3 empilés.

## Cause

Mesure stack : `classList.remove('ppg-markers-stack')` puis `setMarkersStack(true)`.  
Si l’état était déjà `true`, React ne re-rend pas → la classe reste absente → layout 2+1 figé.

## Correctif

- Ré-appliquer `ppg-markers-stack` sur le DOM immédiatement si wrap détecté
- CSS stack : `flex-wrap: nowrap` · markers `flex: 0 0 auto; width: 100%`

## Re-smoke

`/proof/demo-link` et `/proof/demo-flags-on` @390 → 3 empilés ou 3 en ligne.
