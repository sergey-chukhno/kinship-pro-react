# CR — Preuves étape 1 · correctif DS 3 (tokens 30/11 · points 1–2)

**Branche FE :** `feat/fe-preuves-etape1-ds-fix3`  
**Base :** `origin/staging`  
**Tokens :** `tokens.css` 30/11 (13 636 o) → [`src/styles/kinship-tokens.css`](../src/styles/kinship-tokens.css) sans `@font-face`  
**Push :** **en attente** du `tokens.css` complété (§3 Patrick) — une seule poussée.

---

## Point 1 — nouveaux noms

| Demande | Fait |
| --- | --- |
| `--zone-toucher` téléphone only | OK — Partager/Montrer/accordéon/liens/icônes |
| QR `--taille-qr-poste` / `--taille-qr-tel` | OK — lu depuis tokens (CSS + JS) |
| Texte ≥ 12,5 · classes typo | OK — `.preuve-*` / `.tel-*` |
| Dates `--blanc-78` ; `--blanc` formation-autre | OK — `heroDatesOn` par famille |
| `--bascule-telephone` (pas de seuil en dur) | OK — `getComputedStyle` |
| Colonne tél ≤ `--largeur-telephone` | OK |
| 404/410 `--indisponible-*` | OK |
| `.bande-famille` / `.libelle-capitales` | OK — unités repères sans letter-spacing |
| Fond poste `--fond-page-structure` | OK |

## Point 2

| Demande | Fait |
| --- | --- |
| Tailles via classes tokens | OK |
| Association sans agrément → `✓ Certifié` | OK — `displayTrustLabel` |
| Pied holder sans droits : une ligne Découvrir | OK — pas de `.ppg-footer-top` vide |
| Repères tél : 3 côte à côte ou 3 empilés | OK — ResizeObserver + `.ppg-markers-stack` |
| Mots §1.9 dans le code écrans | Voir table ci-dessous |

## Mots §1.9 (code écrans Preuve)

Périmètre : `src/components/ProofPage/*`, `ProofPageRoute.tsx`, fixtures preuve.

| Mot | Résultat |
| --- | --- |
| badge | **0** en libellé affiché. Clé API `badge_label` présente dans fixtures/types (snake_case serveur, non rendue à l’écran) |
| hash | **0** |
| sha256 | **0** |
| à vie | **0** |
| Porteur | **0** |
| Porteuse | **0** |
| Stagiaire (devant un nom) | **0** |
| Qualiopi | **0** |
| Mixte | **0** |

## §3 — pas encore reçu

Police capitales tél · tailles dates bandeau / « Vérifier » · espacement numéro · hauteur Partager/Montrer.  
**Ne pas merger / ne pas pousser** tant que le tokens complété n’est pas intégré.
