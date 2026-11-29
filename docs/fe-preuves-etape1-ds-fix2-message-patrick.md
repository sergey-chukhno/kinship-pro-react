# Message Patrick — correctif DS 2 · à coller

---

Patrick —

Poussée **correctif DS 2** (ton mail 29/11, points 1–9) sur `feat/fe-preuves-etape1-ds-fix2`, depuis staging à jour.  
**Pas d’accès** à l’artifact Claude Observateur — j’ai travaillé avec les fichiers locaux (`tokens.css`, SCEAUX, ICONES, LE-K).

CR : `docs/fe-preuves-etape1-ds-fix2-cr.md` · smokes : `docs/fe-preuves-etape1-ds-fix2-smokes-cr.md`  
Captures jointes.

### Fait
1. Sceau hero = `page-4-formation-reconnu.svg` à 104 px (tel quel)  
2. Icônes des 3 pilules (personne+, exporter, télécharger)  
3. Pied : une ligne au-dessus de la phrase / droits, une au-dessus de Découvrir  
4. N° téléphone entier sur 2 lignes (`PF·2027·FR·` puis `4K8NX2QM`)  
5. Bande téléphone pleine formation reconnue + texte blanc + carré blanc au K officiel  
6. Repères téléphone sans points de suspension ; wrap naturel  
7. Fond téléphone blanc plein  
8. Huit pastilles : `/proof/demo-trust-pills`  
9. Recherche mots + captures téléphone (voir CR smokes)

### Tokens
`kinship-tokens.css` importé comme source de vérité. Le CR liste les remplacements **en dur → token** et les quelques littéraux **sans token** (48 px tactile, 96 px QR, tailles de texte via classes typo plutôt que variables, breakpoint 520, opacités hero).

Sceaux des autres familles : pas encore câblés (cette poussée = formation reconnue seulement).

En attente de ton **GO étape 2**.

Merci,  
Rimma
