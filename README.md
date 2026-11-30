# Kit : prix belges et offres de renting (Claude Code + Chrome)

Ce dossier fait relever par Claude Code, dans votre Chrome, les **prix catalogue belges** et les **offres de renting** publiées par 13 marques. Les résultats reviennent ensuite dans le classeur « Comparatif renting financier ».

## Contenu

| Fichier | Rôle |
|---|---|
| `CLAUDE.md` | Instructions lues automatiquement par Claude Code : mission, règles, format |
| `PROMPT_DEMARRAGE.md` | Le premier message à coller dans Claude Code |
| `data/a_chiffrer.csv` | Les 254 versions du classeur (211 sans prix belge) |
| `data/sites.md` | Ordre des marques et sites de départ |
| `output/*.csv` | Fichiers de résultats (en-têtes prêts) et journal |
| `scripts/valider.py` | Contrôle des résultats (TVA, écarts, doublons, type de contrat) |
| `scripts/export_classeur.py` | Produit `output/maj_classeur.csv` à rapporter dans la conversation Claude |
| `scripts/pdf_texte.py` | Extrait le texte des listes de prix PDF |

## Mise en route (une fois)

1. Dézippez le dossier et ouvrez-le dans VS Code (**Fichier → Ouvrir le dossier**).
2. Installez les dépendances Python : `pip install -r requirements.txt`.
3. Installez l'extension **Claude in Chrome** (version 1.0.36 ou plus) dans Chrome ou Edge, et connectez-la au même compte et à la même organisation claude.ai que Claude Code.
4. Dans le panneau Claude Code de VS Code, connectez-vous avec `/login` (pas avec une clé API : l'intégration Chrome reste alors désactivée).
5. Tapez `/chrome` et activez **Enabled by default**, ou tapez `@browser` dans votre message pour connecter le navigateur à la session.

Pas sous WSL : l'intégration Chrome n'y fonctionne pas. Lancez VS Code directement sous Windows ou macOS.

## Lancer la collecte

1. Choisissez le mode **Edit automatically** pour que Claude écrive les CSV sans demander à chaque fois.
2. Collez le contenu de `PROMPT_DEMARRAGE.md`.
3. À la première action sur chaque site, Chrome demande l'autorisation : choisissez d'autoriser ce site pour la session.
4. Claude s'arrête après Volkswagen pour vous montrer le résultat. Validez, puis il enchaîne les autres marques.
5. En cas de CAPTCHA ou de connexion demandée, il s'arrête et vous demande d'intervenir.

Si les outils navigateur décrochent pendant une longue session : `/chrome` → **Reconnect extension**.

## Retour vers le classeur

À la fin, envoyez dans la conversation Claude du comparatif :
- `output/maj_classeur.csv` (prix d'entrée, finitions, offres par ligne du classeur) ;
- `output/journal.md`.

Les lignes sans `ligne_classeur` dans `prix_be.csv` sont des versions absentes du classeur, à ajouter.

## Site de comparaison (GitHub Pages)

https://sapidesrl.github.io/RentingFinancier/

- **Voitures** : un modèle par carte (image officielle et page de référence), toutes les finitions avec prix TVAC/HTVA, coût société (TVA 50 %), source et date du tarif, comparateur de 4 versions.
- **Renting & organismes** : offres de loyer publiées par les marques (validité signalée) et simulateur multi-devis (coût total, taux implicite, coût actualisé, effet TVA). Les devis restent dans le navigateur.
- **Bornes de recharge** : calculateur (raccordement, puissance utile, temps de charge, coût annuel), offres relevées, points de comparaison.

Le site est statique (`site/`). Ses données (`site/data/*.json`) sont générées par `python3 scripts/build_site.py` à partir des CSV ; le workflow `.github/workflows/pages.yml` les régénère et publie à chaque push sur `main`.

## Mise à jour mensuelle

Voir [MISE_A_JOUR.md](MISE_A_JOUR.md) et `scripts/maj_prix.py` (`etat`, `archiver`, `remplacer`, `ecarts`, `publier`).

| Fichier | Rôle |
|---|---|
| `data/modeles_ref.csv` | Page officielle et image de chaque modèle |
| `data/bornes.csv` | Offres de bornes de recharge relevées |
| `output/historique/` | Archives datées des CSV (évolution des prix) |
| `scripts/build_site.py` | Génère `site/data/*.json` |
| `scripts/maj_prix.py` | Outil de mise à jour |

Les listes de prix PDF des constructeurs (`sources/*.pdf`) restent en local : elles ne sont pas publiées dans le dépôt.
