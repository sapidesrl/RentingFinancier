# Mission : prix belges et offres de renting financier des voitures électriques

Tu complètes un comparatif de voitures 100 % électriques pour un achat en **renting financier en Belgique** (société belge, TVA récupérable à 50 %).
Le fichier `data/a_chiffrer.csv` liste 254 versions (une ligne par motorisation). Pour 211 d'entre elles, le prix actuel est un **proxy allemand** ou un prix d'appel : il faut le **prix catalogue belge**. Pour toutes, on cherche les **offres de renting publiées** par la marque.

Tu travailles dans le Chrome de l'utilisateur via l'extension Claude in Chrome (`@browser` dans VS Code).

## Ce que tu produis

1. `output/prix_be.csv` : une ligne par **finition** trouvée (pas seulement l'entrée de gamme).
2. `output/offres_renting.csv` : une ligne par offre de loyer publiée.
3. `output/journal.md` : par marque, ce qui a été trouvé, où, ce qui manque et pourquoi.

Colonnes exactes (en-têtes déjà présents, ne pas les modifier) :

- `prix_be.csv` : `ligne_classeur,marque,modele,motorisation,finition,prix_tvac,prix_htva,date_tarif,type_source,url_source,remarque`
- `offres_renting.csv` : `ligne_classeur,marque,modele,version_offre,type_contrat,loyer_htva,duree_mois,acompte_htva,oa_pct,km_an,organisme,validite,url_source,remarque`

`ligne_classeur` = la valeur de `data/a_chiffrer.csv` qui correspond à la motorisation (même modèle, même batterie, même puissance ou transmission). Si la version trouvée ne correspond à aucune ligne, laisse `ligne_classeur` vide et décris-la dans `remarque` : ce sont des versions à ajouter.

## Règles de collecte

- **Sources** : uniquement les sites officiels belges des marques (FR ou NL), leurs listes de prix PDF, leur configurateur et leurs pages « Business / Professionnels / Fleet ». Pas de forums, comparateurs, sites de leasing tiers ou sites d'autres pays.
- **Ordre de préférence** : 1) liste de prix PDF datée, 2) configurateur, 3) page modèle « à partir de ». Indique-le dans `type_source` : `liste_pdf`, `configurateur`, `page_modele` ou `page_offre`.
- **PDF** : télécharge-le dans `sources/` (nom : `marque_modele_date.pdf`) puis extrais le texte avec `python3 scripts/pdf_texte.py sources/fichier.pdf`. Ne recopie pas les prix d'une capture d'écran quand le PDF est disponible.
- **TVA** : note les deux prix si la page les donne. Si un seul est affiché, calcule l'autre (× ou ÷ 1,21) et écris `htva calculé` ou `tvac calculé` dans `remarque`.
- **Prix catalogue, hors promo** : le prix catalogue sans remise ni prime. Si la page affiche aussi un prix promotionnel, mets-le dans `remarque`.
- **Date** : `date_tarif` = date de la liste de prix (« prix au … »), sinon la date du jour avec `remarque` = `relevé le JJ/MM/AAAA`.
- **Contrat** : `type_contrat` = `renting_financier`, `leasing_financier`, `leasing_operationnel` ou `credit`. Ne confonds pas : un loyer « tout compris » (entretien, assurance) est un leasing opérationnel.
- **N'invente rien**. Une valeur introuvable reste vide, avec la raison dans `journal.md`.

## Limites

- Ne te connecte à aucun compte. Ne remplis et n'envoie **aucun formulaire** de demande d'offre, d'essai ou de contact, et ne saisis aucune donnée personnelle.
- Cookies : refuse les cookies non essentiels quand c'est possible, sinon accepte pour continuer.
- CAPTCHA, page de connexion ou blocage : arrête-toi sur ce site et demande-moi.
- Un seul onglet de travail à la fois. Ferme les onglets dont tu n'as plus besoin.
- Si un site demande plus de 15 minutes sans résultat, note-le dans le journal et passe à la marque suivante.

## Méthode

1. Travaille **marque par marque**, dans l'ordre de `data/sites.md`.
2. Pour chaque marque : trouve la liste de prix ou le configurateur belge, relève toutes les finitions de chaque motorisation électrique, puis cherche les offres de renting (pages Business / Professionnels).
3. **Après chaque marque** : ajoute les lignes aux CSV (sans écraser les précédentes), lance `python3 scripts/valider.py`, corrige ce qu'il signale, puis complète `journal.md`.
4. Quand tout est fini, lance `python3 scripts/export_classeur.py`. Il produit `output/maj_classeur.csv`, que l'utilisateur rapportera dans sa conversation Claude pour mettre à jour le classeur.

## Notes

- Sous Windows, si `python3` n'existe pas, utilise `python` ou `py`. Les CSV sont en UTF-8, séparateur virgule, point décimal (24990.00).

- Kia et Volvo ont déjà des prix belges : pour eux, cherche surtout les offres de renting (et le prix des deux EX30 Cross Country, colonne `besoin`).
- Volkswagen, Audi, Škoda et Cupra sont importés par D'Ieteren : leurs listes de prix ont souvent la même présentation.
- Polestar s'entretient dans le réseau Volvo ; Tesla vend en direct.
