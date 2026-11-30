# CR smokes — Preuves étape 1 · correctif DS 3

**Statut :** checklist prête — à remplir **après** push + merge staging (branche fixtures).

**Base URL :** `kinship-pro-react-env-staging-sergeychukhno-3185s-projects.vercel.app`  
**Fixtures :** `REACT_APP_PROOF_PAGE_FIXTURES=1`

| # | Point | URL / action | Résultat |
| --- | --- | --- | --- |
| 1 | Zone toucher tél | `demo-flags-on` @≤ bascule | |
| 2 | QR 86 poste / 96 tél | `demo-link` poste + tél | |
| 3 | Typo classes / ≥ 12,5 | DevTools computed | |
| 4 | Dates `--blanc-78` | `demo-link` hero | |
| 5 | Bascule tokens (pas 520) | resize autour de la var | |
| 6 | Colonne tél ≤ 390 | viewport phone | |
| 7 | Fond `--fond-page-structure` | poste | |
| 8 | Pied holder 1 ligne | `demo-holder` | |
| 9 | Repères 3 ou stack | `demo-link` tél | |
| 10 | Association **avec** agrément + `✓ Certifié` (sans) | `demo-trust-pills` (galerie + bloc sans agrément) | |
| 11 | 404 / 410 indisponible-* | `token-inconnu` / `demo-gone` | |
| 12 | Mots §1.9 | CR technique | |
| 13 | Hero formation-autre · dates `--blanc` | `demo-formation-autre` | |
| 14 | Hero confiance-2 · encre `--blanc` | `demo-hero-c2` | |
| 15 | Hero confiance-3 · encre `--texte-fort` | `demo-hero-c3` | |

## URLs fixtures (staging)

| Token | Rôle smoke |
| --- | --- |
| `/proof/demo-link` | Socle + dates `--blanc-78` |
| `/proof/demo-holder` | Pied titulaire |
| `/proof/demo-flags-on` | Zone toucher + interrupteurs |
| `/proof/demo-trust-pills` | 8 pastilles + Association sans agrément → Certifié |
| `/proof/demo-formation-autre` | Famille `formation_other` · hero blanc |
| `/proof/demo-hero-c2` | Override hero confiance-2 (via `HERO·C2` dans `proof_number`) |
| `/proof/demo-hero-c3` | Override hero confiance-3 (via `HERO·C3`) |
| `/proof/demo-association-agrement` | Pastille association **avec** libellé d’agrément (Cadre) |
| `/proof/demo-gone` | 410 |
| `/proof/token-inconnu` | 404 |

> Confiance-5 / confiance-6 : même logique d’encre que C2 / C3 (`HERO·C5` / `HERO·C6` supportés dans le code ; fixtures C2 + C3 suffisent pour les captures Patrick).
