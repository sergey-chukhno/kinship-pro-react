# CR général — Preuves étape 1 · DS 3 + smokes staging

**Date smokes :** 30/11–01/12/2026  
**Env :** staging Vercel · `REACT_APP_PROOF_PAGE_FIXTURES=1`  
**Résultat :** **PASS** (15/15) — prêt **étape 2** après GO Patrick

---

## Poussées mergées staging

| PR | Branche | Contenu |
| --- | --- | --- |
| `#527` | `feat/fe-preuves-etape1-ds-fix3` | Tokens 30/11 · bascule · QR · typo · encre hero (`heroInkForBandeau`) · Certifié sans agrément · 404/410 |
| `#528` | `feat/fe-preuves-smoke-fixtures` | Fixtures formation-autre / hero C2·C3 / association / galerie pastilles |
| `#529` | `feat/fe-preuves-markers-stack` | Fix repères tél : jamais 2+1 (stack après mesure) |

---

## Livré (code)

### Tokens & chrome
- `kinship-tokens.css` (Patrick 30/11) sans `@font-face`
- Bascule lue depuis `--bascule-telephone` (800) — pas de seuil 520 en dur
- QR `--taille-qr-poste` 86 / `--taille-qr-tel` 96
- Zone toucher tél `--zone-toucher` 48
- Colonne tél `--largeur-telephone` 390
- Fond page `--fond-page-structure` `#F3F5FA`
- Encre grand bandeau : `--blanc-78` défaut · `--blanc` formation-autre / confiance-2 / confiance-5 · `--texte-fort` confiance-3 / confiance-6

### Pastilles & association
- 8 libellés exacts V1.8.7
- Association **avec** agrément · **sans** → `✓ Certifié`

### Fixtures smoke
`demo-link` · `demo-holder` · `demo-flags-on` · `demo-trust-pills` · `demo-formation-autre` · `demo-hero-c2` · `demo-hero-c3` · `demo-association-agrement` · `demo-gone` · 404 `token-inconnu`

### Correctif #9
ResizeObserver retirait `ppg-markers-stack` puis `setState(true)` no-op → 2+1 figé.  
Fix : ré-appliquer la classe dès wrap + CSS stack strict.

---

## Smokes staging (1 capture / point)

| # | Point | Résultat |
| --- | --- | --- |
| 1 | Zone toucher tél | **PASS** — h=48 |
| 2 | QR 86 / 96 | **PASS** |
| 3 | Typo `.preuve-*` / `.tel-*` | **PASS** |
| 4 | Dates `--blanc-78` | **PASS** |
| 5 | Bascule 800 (pas 520) | **PASS** |
| 6 | Colonne ≤ 390 | **PASS** |
| 7 | Fond `#F3F5FA` | **PASS** |
| 8 | Pied holder | **PASS** |
| 9 | Repères 3 ou stack | **PASS** (re-smoke après `#529`) — `ppg-markers-stack` @390 |
| 10 | Assoc. avec + sans → Certifié | **PASS** |
| 11 | 404 / 410 | **PASS** |
| 12 | Mots §1.9 | **PASS** |
| 13 | Hero formation-autre blanc | **PASS** |
| 14 | Hero confiance-2 blanc | **PASS** |
| 15 | Hero confiance-3 texte-fort | **PASS** |

Détail : [`fe-preuves-etape1-ds-fix3-smokes-cr.md`](./fe-preuves-etape1-ds-fix3-smokes-cr.md)

---

## Suite

**GO Patrick → étape 2** (Sergey / API réelle).
