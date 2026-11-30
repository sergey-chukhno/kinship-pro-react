# CR — Fixtures smoke Preuves étape 1 · DS 3

**Branche :** `feat/fe-preuves-smoke-fixtures`  
**Base :** `origin/staging` (après merge fix3 `#527`)

## Contenu

| Fixture | Rôle |
| --- | --- |
| `demo-formation-autre` | Famille `formation_other` — dates hero `--blanc` |
| `demo-hero-c2` | Bandeau confiance-2 via `proof_number` `…HERO·C2` |
| `demo-hero-c3` | Bandeau confiance-3 via `…HERO·C3` |
| `demo-association-agrement` | Pastille Association **avec** agrément |
| `demo-trust-pills` | 8 libellés exacts + bloc **sans agrément** → `✓ Certifié` |

## Code

- `applySmokeHeroOverride()` — force hero confiance-2/3/5/6 selon marqueur dans `proof_number`
- Galerie pastilles : Association avec agrément dans les 8 + ligne sans agrément

## Suite

GO Patrick → merge staging → smokes (CR `fe-preuves-etape1-ds-fix3-smokes-cr.md`) → étape 2.
