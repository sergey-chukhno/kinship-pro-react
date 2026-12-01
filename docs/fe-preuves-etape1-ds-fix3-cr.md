# CR — Preuves étape 1 · correctif DS 3 (final)

**Branche FE :** `feat/fe-preuves-etape1-ds-fix3`  
**Base :** `origin/staging`  
**Tokens :** `tokens.css` complété Patrick 30/11 (14 204 o) → [`src/styles/kinship-tokens.css`](../src/styles/kinship-tokens.css) sans `@font-face`  
**Merge :** **après GO Patrick**

---

## Points 1–2 (rappel)

| Demande | Fait |
| --- | --- |
| `--zone-toucher` tél only | OK |
| QR poste/tel | OK |
| Typo classes · ≥ 12,5 | OK |
| Bascule `--bascule-telephone` (pas de seuil en dur) | OK |
| Colonne tél ≤ 390 | OK |
| Fond poste `--fond-page-structure` | OK |
| 404/410 `--indisponible-*` | OK |
| Association → `✓ Certifié` si sans agrément | OK |
| Pied holder sans droits : 1 ligne Découvrir | OK |
| Repères tél : 3 ou stack | OK |

## Point 3 (+ précision dates)

| Demande | Fait |
| --- | --- |
| `.tel-libelle-capitales` / `.tel-bande-famille` | OK (poste : `.libelle-capitales` / `.bande-famille`) |
| `.preuve-dates` · `.preuve-bouton` | OK |
| `.preuve-numero` / `.tel-numero` letter-spacing 0,5 (tokens) | OK |
| `.tel-numero-montrer` | Classe tokens prête — feuille « Montrer » (étape 4) pas encore UI |
| `--partager-y` Partager/Montrer | OK |
| Dates `--blanc-78` ; `--blanc` si formation-autre **ou** confiance-2 **ou** confiance-5 | OK — `heroInkForBandeau()` |
| Confiance-3 / confiance-6 : tout en `--texte-fort` | OK — même helper |

## Mots §1.9 (code écrans Preuve)

| Mot | Résultat |
| --- | --- |
| badge | 0 affiché · clé API `badge_label` fixtures/types seulement |
| hash | 0 |
| sha256 | 0 |
| à vie | 0 |
| Porteur | 0 |
| Porteuse | 0 |
| Stagiaire (devant un nom) | 0 |
| Qualiopi | 0 |
| Mixte | 0 |

## Suite

Mergé staging `#527` · fixtures `#528` · fix repères `#529`.  
Smokes staging **PASS** — CR final : `docs/fe-preuves-etape1-ds3-final-cr.md` → **GO étape 2**.
