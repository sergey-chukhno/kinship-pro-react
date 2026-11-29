# CR — Preuves étape 1 · correctif DS 2 (Patrick 29/11)

**Branche FE :** `feat/fe-preuves-etape1-ds-fix2`  
**Base :** `origin/staging` (correctif DS 1 déjà mergé #525)  
**Sources :** mail Patrick 29/11 · P6.1 V0.14.2 · téléphone V1.5 / V0.15.1 · fichiers DS locaux 27/11  
**Accès artifact Claude :** pas d’accès Observateur — travail sur les fichiers locaux reçus.

---

## Points 1–9

| # | Demande | Fait |
| --- | --- | --- |
| 1 | Sceau hero DS `page-4-formation-reconnu.svg` à 104 px | OK — SVG posé tel quel |
| 2 | Icônes pilules DS (3) | OK — `02_…PLUS`, `16_EXPORTER`, `17_TELECHARGER` |
| 3 | Pied : une ligne au-dessus phrase, une au-dessus Découvrir | OK — plus de doubles lignes collées |
| 4 | N° téléphone entier sur 2 lignes | OK — `PF·2027·FR·` / `4K8NX2QM` |
| 5 | Bande téléphone pleine `#1B5E20→#14481A` + texte blanc + carré blanc K | OK — K officiel DS |
| 6 | Repères téléphone sans ellipsis ; wrap naturel | OK — poste inchangé (valeur puis étiquette) |
| 7 | Fond téléphone blanc plein | OK |
| 8 | Capture 8 pastilles | Fixture `/proof/demo-trust-pills` |
| 9 | Recherche mots + captures téléphone | Voir CR smokes |

---

## Tokens — valeurs qui étaient en dur → noms DS

Source de vérité : [`src/styles/kinship-tokens.css`](../src/styles/kinship-tokens.css) (copie de `tokens.css` DS, sans `@font-face` Inter — polices absentes du repo).

| Ancien / en dur | Token DS |
| --- | --- |
| `#16255A` / ink | `--texte-fort` |
| `#637087` | `--texte-secondaire` |
| `#DDE3EE` | `--ligne` |
| `#FFFFFF` | `--blanc` |
| `#F3F5FA` | `--fond-page-structure` |
| `#F8F9FC` | `--fond-citation` |
| `#EDEBE5` (bg page poste) | `--fond-page` |
| `#1B5E20` / `#14481A` | `--formation-reconnu` / `--formation-reconnu-fonce` |
| bandes claires formation | `--formation-reconnu-bande-debut/fin` |
| `#D4960A` / `#854F0B` | `--or` / `--or-fonce` |
| pastille OF corail | `--confiance-3-of-certifie` |
| autres pastilles | `--confiance-1` … `--confiance-7-*` |
| largeur page 760 | `--largeur-preuve` |
| sceau 104 | `--taille-sceau-page` |
| K bande 22 | `--taille-signature-tel` |
| arrondi bandeau 14 | `--arrondi-preuve-bandeau` |
| arrondi bloc 16 | `--arrondi-bloc` |
| arrondi pastille ronde | `--arrondi-pastille-ronde` |
| trait 1 / 1.5 | `--trait-ligne` / `--trait-clair` |
| ombre carte | `--ombre-miniature` |
| paddings preuve | `--preuve-corps-x/y`, `--preuve-bandeau-*`, `--tel-*` |

### Sans token DS équivalent (à signaler)

| Valeur encore littérale | Usage | Note |
| --- | --- | --- |
| `48px` | hauteur min tactile boutons / onglets | pas de `--touch` dans tokens.css |
| `96px` | taille QR | pas de `--taille-qr` |
| `34px` / `20px` / `18px` / `16px` / `15px` / `14.5px` / `14px` / `13.5px` / `13px` / `12.5px` / `11px` | tailles de texte | classes typo DS existent (`.preuve-titre`, `.tel-titre-preuve`…) mais pas en variables CSS isolées — à migrer vers classes si tu le préfères |
| `rgba(255,255,255,0.78)` | dates hero | proche `--blanc-28` (0.28) — pas d’équivalent 78 % |
| `520px` | media query téléphone JS/CSS | proche `--largeur-telephone: 390px` (appareil) mais pas de breakpoint « page phone » |
| `4rem` / `2rem` / `1.15rem` | page 404/410 | hors tokens preuve |
| `letter-spacing: 0.7px` / `0.5px` / `0.4px` | libellés | partiel (`libelle-capitales` = 0.4px) |

---

## Assets ajoutés

```
public/ds-preuve/sceaux/page-4-formation-reconnu.svg
public/ds-preuve/k/k-officiel.svg
public/ds-preuve/icones/02_LA_PERSONNE_ET_LE_PLUS.svg
public/ds-preuve/icones/16_EXPORTER.svg
public/ds-preuve/icones/17_TELECHARGER.svg
src/styles/kinship-tokens.css
```

Sceaux des 5 autres familles : **non câblés** dans cette poussée (arbitrage Rimma) — à brancher quand on ouvre les familles.

---

## Suite

Captures + CR smokes → message Patrick → **GO étape 2**.
