# CR — DPA : self-host tiers front (Google Fonts / cdnjs / jsDelivr)

**Branche :** `feat/dpa-self-host-third-parties` (depuis staging)  
**GO merge :** attendu Patrick avant merge

## Décision Patrick

Chaque visiteur (élèves compris) ne doit plus envoyer son IP à Google Fonts, cdnjs ou jsDelivr. Polices et libs servies par **mykinship.fr** (build front). Même rendu ; rien d’autre ne change. Preuve Network sur pages principales.

## Avant → après

| Avant (tiers) | Après |
| --- | --- |
| `fonts.googleapis.com` Poppins + Dancing Script (`public/index.html`) | `public/fonts/` + `fonts.css` |
| cdnjs Font Awesome 6.4.0 | `public/vendor/fontawesome/` |
| jsDelivr chart.js + html2canvas ; cdnjs jspdf UMD | **retirés** de `index.html` (jspdf via npm ; chart/html2canvas inutilisés) |
| cdnjs qrcodejs (4 chargeurs dynamiques) | `public/vendor/qrcodejs/qrcode.min.js` |

## Fichiers touchés

- `public/index.html`, `public/fonts/*`, `public/vendor/**`
- Modales / affiche QR : `ShareProjectLinkModal`, `ShareEventLinkModal`, `QRCodePrintModal`, `ProjectAffichePage`
- `package.json` : retrait `chart.js`, `react-chartjs-2`, `html2canvas`, `@types/html2canvas`

## Preuve Network (à coller après smoke staging)

Filtre : `googleapis|gstatic|cdnjs|jsdelivr`

| Page | Résultat |
| --- | --- |
| Connexion | |
| Espace personnel | |
| Une preuve | |
| Back-office structure | |
| Modale QR | |

**Attendu :** 0 requête vers ces domaines.

## Note

CR backend companion : `kinship_backend/docs/cr-dpa-self-host-third-parties.md` (mails + importmap + lottie).
