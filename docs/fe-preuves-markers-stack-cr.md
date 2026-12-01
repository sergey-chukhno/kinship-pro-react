# CR — Fix repères tél (jamais 2+1)

**Branche :** `feat/fe-preuves-markers-stack` → mergée staging `#529`  
**Base :** `origin/staging` (post fixtures `#528`)  
**Re-smoke :** 01/12 — **PASS**

## Constat initial
@390 : layout 2+1 (60 h | 2, puis ESCO) au lieu de 3 empilés.

## Cause
Mesure stack : `classList.remove('ppg-markers-stack')` puis `setMarkersStack(true)`.  
Si l’état était déjà `true`, React ne re-rend pas → classe absente → 2+1 figé.

## Correctif
- Ré-appliquer `ppg-markers-stack` sur le DOM immédiatement si wrap détecté
- CSS stack : `flex-wrap: nowrap` · markers `flex: 0 0 auto; width: 100%`

## Re-smoke staging

| URL | Résultat |
| --- | --- |
| `/proof/demo-link` @390 | **PASS** — 3 empilés · `ppg-markers-stack` |
| `/proof/demo-flags-on` @390 | **PASS** |
