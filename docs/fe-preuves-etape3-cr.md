# CR — Preuves étape 3 (Partager, liens, OG, Mes preuves)

**Branche :** `feat/fe-preuves-etape3`  
**Base :** `origin/staging`  
**Merge :** après **GO Patrick**

## Contenu

| # | Point | Fait |
| --- | --- | --- |
| 1 | Partager · + Créer un lien · Vos liens (Copier / Envoyer=share sheet / Supprimer) · Montrer (QR + numéro) · 410 | OK |
| 2 | LinkedIn « Ajouter à un profil » → `POST …/profile_add` + formulaire pré-rempli | OK |
| 3 | Textes 404 « Cette page n'existe pas. » · 410 « Ce lien n'est plus actif. » (rien d’autre) | OK |
| 4 | Rewrite Vercel UA bots → `…cleverapps.io/proof/:token/og` (pas de redirect ; même URL) | OK — `vercel.json` |
| 5 | `/badges` · onglet Mes preuves · Par preuve \| Par série · `project_proofs` | OK |
| 6 | Pied `organization` : plus de « Cette page est partagée… » ; conservé sur `link` | OK |

**Hors scope :** Europass · PDF · compteurs « Ce que je partage ».

**Carte tél en tête de page reçue :** **pas faite à l’étape 2** (V1.8.7 §4.3) — hors cette poussée.

**Noindex** pages personnes : déjà `ProofPageRoute` / status / nested.

## Fichiers clés

- `src/api/proofShares.ts` · `src/types/proofShares.ts`
- `src/components/ProofPage/ProofHolderShareZone.tsx`
- `src/components/ProofPage/ProofPageStatus.tsx` · `ProofPage.tsx` (footer, QR → Montrer, back `/badges`)
- `vercel.json`
- `src/components/MesPreuves/*` · `Badges.tsx` · `getUserBadges` + `project_proofs`

## Smoke (1 ligne / test) — à remplir après staging

| # | Test | Résultat |
| --- | --- | --- |
| 1 | Créer un lien (titulaire) | |
| 2 | Copier / Envoyer / Supprimer | |
| 3 | 6ᵉ lien refusé | |
| 4 | `/proof/{token}` public | |
| 5 | Lien supprimé → 410 texte exact | |
| 6 | Token inconnu → 404 texte exact | |
| 7 | Montrer (QR plein écran + numéro) ; clic QR page | |
| 8 | LinkedIn pilule (créer/réutiliser + ouverture) | |
| 9 | Post Inspector LinkedIn sur URL **lien** (pas /og) → carte | |
| 10 | `/badges` Par preuve · miniatures · groupes non vides | |
| 11 | `/proof/project/{id}` sans phrase partagée | |
| 12 | `demo-link` avec phrase partagée | |

## Suite

GO Patrick → merge staging. Branche à part : clôture sans fausse « naissance » (`BLOCKED_NO_PLAN`).
