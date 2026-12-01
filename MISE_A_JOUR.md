# Mise à jour mensuelle des prix et des offres

Les offres de loyer changent en général le 1er du mois, et les prix catalogue plusieurs fois par an. Cette procédure met à jour les données puis le site https://sapidesrl.github.io/RentingFinancier/.

## 1. Faire le point (2 minutes)

```bash
python3 scripts/maj_prix.py etat
```

La commande produit `output/a_verifier.md` : par marque, les offres expirées, les prix relevés il y a plus de 45 jours et les marques à reprendre en priorité.

## 2. Archiver l'état actuel

```bash
python3 scripts/maj_prix.py archiver
```

L'archive est une copie datée dans `output/historique/AAAA-MM-JJ/`. Le site s'en sert pour afficher l'évolution des prix (▲ / ▼).

## 3. Recollecter, marque par marque, avec Claude Code + Chrome

Dans VS Code, ouvrez Claude Code (connexion `/login`, Chrome activé avec `/chrome` ou `@browser`) et collez :

```
@browser Lis CLAUDE.md, MISE_A_JOUR.md, output/a_verifier.md et output/journal.md.
Mets à jour les marques listées dans « Marques à reprendre en priorité » de output/a_verifier.md, dans l'ordre de data/sites.md.
Pour chaque marque :
1. lance `python3 scripts/maj_prix.py remplacer "<Marque>"` (archive puis retire ses lignes des CSV) ;
2. recollecte ses prix (liste PDF datée > configurateur > page d'offre) et ses offres de loyer, en réutilisant les sources du journal (section de la marque) ;
3. lance `python3 scripts/valider.py` et corrige ;
4. ajoute au journal une section « <Marque> – mise à jour du JJ/MM/AAAA ».
Pour chaque version, complète data/caracteristiques.csv (autonomie WLTP min–max, consommation, puissance, batterie, transmission, recharge DC/AC, 10→80 %, 0→100) avec ce qu'affiche la même page : pas de second passage.
Les offres de bornes sont dans data/bornes.csv : mets à jour celles qui ont un prix publié et ajoute les fournisseurs qui en publient un.
À la fin : `python3 scripts/maj_prix.py ecarts`, puis montre-moi les hausses / baisses principales avant de publier.
Rappels : sites officiels belges uniquement, aucun formulaire, aucune connexion, rien d'inventé.
```

Conseils tirés du premier relevé (novembre 2026) :
- **Mercedes, Peugeot** : listes PDF datées. Mercedes refuse le téléchargement direct : Chrome les enregistre dans Téléchargements, à déplacer dans `sources/`.
- **VW, Audi, Škoda, Cupra** (D'Ieteren) : configurateurs ; offres pro sur `volkswagen.be/app/offers/fr/professionnel`, `promo.skoda.be`, `cupra.be/fr/professionnel`.
- **BMW** : `configure.bmw.be/fr_BE/configure/<série>/<code>` ; offres sur la page « Offres Exclusives ».
- **Hyundai** : configurateur lent ; le prix catalogue figure dans l'étape « Résumé ».
- **Kia** : offres pro sur `b2b.kia-showroom.be/fr/cars/<modèle>`.
- **Tesla** : configurateur, mode « Business : Renting Financier ».
- **BYD** (importateur Inchcape) : configurateur `bydauto.be/fr/configurator/models` (prix catalogue, autonomie, puissance par finition) ; offres pro sur `drive.bydauto.be/fr/professional/financial-renting` (bouton « info » de chaque carte).

Où lire l'autonomie WLTP (et les autres caractéristiques) :
- Mercedes, Peugeot : liste de prix PDF ; VW, Audi, Cupra : liste des motorisations du configurateur (« Afficher les détails ») ;
- Škoda : `cc.skoda-auto.com/bel/fr-BE/engine-scenic` (« Gamme WLTP combinée de/à ») ; BMW : cartes Moteurs du configurateur (« WLTP de la gamme électrique ») ;
- Hyundai : Motorisation > Caractéristiques techniques ; Renault : étape Moteur ; Polestar : `/configure/<modèle>/specifications` ; Tesla : en-tête du configurateur.

## 4. Vérifier et publier

```bash
python3 scripts/maj_prix.py ecarts     # output/ecarts_prix.md : hausses, baisses, versions nouvelles ou disparues
python3 scripts/maj_prix.py publier    # valider + régénérer site/data + export classeur
git add -A && git commit -m "Mise à jour des prix – $(date +%m/%Y)" && git push
```

Le push déclenche le workflow GitHub Pages (`.github/workflows/pages.yml`), qui régénère `site/data` et publie le site en 1 à 2 minutes.

## 5. Caractéristiques techniques

`data/caracteristiques.csv` : une ligne par motorisation (clé `ligne_classeur`, ou `marque|modele|motorisation` pour les versions hors classeur). Le site s'en sert pour le filtre « Autonomie min », les cartes et le comparateur. Valeur absente = vide (rien d'estimé).

## 6. Entretien, organismes et TCO

- `data/entretien.csv` : formules d'entretien publiées (constructeurs, sociétés de leasing, banques, plateformes), une ligne par palier de kilométrage (5 000, 10 000, 15 000, 20 000, 25 000 km/an) quand le prix en dépend. `periodicite` = mois, an ou total ; `base_prix` = HTVA ou TVAC. Prix non publié = vide.
- `data/organismes.csv` : ce que les banques, sociétés de leasing et plateformes publient sur le renting financier (conditions, entretien optionnel, exemples).
- `data/fiscalite.csv` : paramètres fiscaux utilisés par le calculateur TCO3 (déductibilité, ISOC, cotisation CO2, ATN, taxes de circulation par région), avec source et période. À revoir au 1er janvier (indexation).
- `data/tco_definitions.csv` : définitions TCO1 / TCO2 / TCO3 affichées dans l'onglet « TCO & entretien ».

## 6 bis. Occasions en renting financier

`data/occasions.csv` : un programme d'occasion par ligne (marque ou société de leasing). `renting_financier_occasion` = `oui` (la page officielle le dit), `leasing_financier` (option d'achat ≤ 15 % seulement), `non_indique` ou `non` ; `citation` = phrase exacte de la page `url_source`. À relire tous les trois mois, et dès qu'une marque lance un programme (Hyundai, MG, BYD n'en ont pas en Belgique au 01/12/2026). Les marques à `oui` reçoivent le badge « Occasion en renting possible » sur leurs cartes.

## 6 ter. Annonces d'occasion (onglet « Occasions »)

Liste des voitures électriques d'occasion des programmes officiels des marques (BMW Premium Selection, My Way, Mercedes-Benz Certified, Nissan, Renew, Toyota / Lexus, Spoticar) et des sociétés de leasing (Ayvens 2life Lease, Arval AutoSelect Re-lease, KBC Autolease), avec un lien vers chaque annonce. Le stock change chaque jour : rafraîchissez aussi souvent que vous le souhaitez.

Relevés dans Chrome (sites qui bloquent les robots ; 10 à 20 s entre deux pages, voir l'en-tête de chaque module dans scripts/occasions_sources/) : BMW, Tesla (tesla.py), Polestar (polestar.py), Porsche Finder (porsche.py), Volvo Selekt (volvo.py), Bravoauto (bravoauto.py). Le fichier brut va dans sources/occasions/<source>_<AAAA-MM-JJ>.json, puis `python3 scripts/occasions_stock.py --sans-web`.

Non relevés : Spoticar (abandonné, voir ci-dessus), Ford Approved (page vide), Mini (redirige vers le stock neuf), Kia (recherche retirée). Spoticar : abandonné le 01/12/2026 (10 pages maximum par recherche, puis « Access Denied » même à une page toutes les 30 s) ; ses annonces ne sont pas listées, le lien vers son stock électrique reste dans le tableau des programmes (onglet Renting). Module conservé sous scripts/occasions_sources/_spoticar.py.

```bash
python3 scripts/occasions_stock.py      # relève My Way, Mercedes, Nissan, Ayvens, Arval, KBC, Renew, Toyota/Lexus (≈ 3 minutes) -> data/occasions_stock.csv
python3 scripts/build_site.py           # régénère site/data/occasions_stock.json
git add -A && git commit -m "Occasions : relevé du $(date +%d/%m/%Y)" && git push
```

**BMW** : la recherche bmw.be ne se lit que dans un navigateur. Dans Claude Code avec Chrome : « @browser rafraîchis les occasions BMW (MISE_A_JOUR.md, section 6 ter) ». Ouvrir `https://www.bmw.be/fr-be/sl/vehiclefinder_uc/results?filters=%257B%2522ENGINE_VARIANT%2522%253A%255B%2522ELECTRIC%2522%255D%257D`, charger toutes les voitures avec « Montrer plus », exécuter `scripts/occasions_bmw.js` dans la page : il télécharge `bmw_<date>.json`, à placer dans `sources/occasions/`, puis relancer `python3 scripts/occasions_stock.py --sans-web` (ou sans option pour tout rafraîchir).

Colonne `renting` : `oui` = renting financier du programme, conditions publiées respectées (My Way : moins de 30 mois et 75 000 km ; Nissan : moins de 5 ans) ; `programme` = renting proposé sans limite publiée (BMW, Mercedes-Benz) ; `non` = hors conditions ; `leasing_financier` (Toyota) ; `operationnel` = location d'occasion tout compris (Ayvens, Arval) ; `aucun` = vente seule (financement bancaire possible sur devis : Crelan, Beobank, KBC Lease, Belfius Lease).

## 7. Images et pages de référence

`data/modeles_ref.csv` : une ligne par modèle (page officielle et image). Les images sont affichées depuis le site du constructeur, sans copie. Si une image casse, la carte affiche une silhouette : remplacez l'URL par l'`og:image` de la page modèle, ou par la plus grande image de la page.

## 8. Contrôles automatiques (GitHub Actions)

`.github/workflows/controles.yml` tourne tout seul :
- **le 1er de chaque mois** : `scripts/maj_prix.py etat` (offres expirées, prix anciens) + vérification des liens → issue GitHub « Mise à jour mensuelle à faire » avec le rapport ;
- **chaque lundi** : `scripts/verifier_liens.py` → issue « Liens à vérifier » seulement s'il y a des liens en erreur (404, 410, 5xx, DNS).

Lancer à la main : onglet Actions > « Contrôles automatiques » > *Run workflow*, ou en local `python3 scripts/verifier_liens.py` (résultat dans `output/liens.md`). Le script écrit aussi `data/liens_etat.json`, résumé affiché dans l'onglet Méthode (« Fraîcheur et fiabilité des données ») : à committer après la vérification mensuelle. Les statuts 401/403/429 sont listés à part : beaucoup de constructeurs bloquent les robots alors que le lien marche dans un navigateur (VW, DS, Porsche…).

## 9. Paramètres fiscaux à revoir

| Quand | Quoi | Clés de `data/fiscalite.csv` |
|---|---|---|
| chaque trimestre (circulaire SPF Finances) | forfait max. de remboursement de la recharge à domicile, par région | `creg_tarif_kwh_tvac_fla` / `_wal` / `_bru` |
| 1er janvier | minimum ATN, cotisation CO2 minimum, budget mobilité min/max, taxes de circulation | `atn_min_an_AAAA`, `co2_solidarite_min_mois_AAAA`, `budget_mobilite_min_AAAA` / `max_AAAA`, `taxe_circulation_ev_*` |
| quand la loi change | déductibilité ISOC par année de commande | `deductibilite_ev_AAAA_pct` |

Le site prend automatiquement, pour chaque paramètre annuel, la clé `…_AAAA` la plus récente qui ne dépasse pas l’année en cours : en janvier, il suffit d’ajouter les lignes de la nouvelle année (ex. `atn_min_an_2027`) puis de publier.

## 10. Partage, export et suivi des devis (rappel)

- « 🔗 Lien de partage » (onglets TCO et Renting) encode les paramètres dans l'URL (`#p=…`) : rien n'est envoyé à un serveur.
- « CSV » exporte le tableau (séparateur `;`, ouvrable dans Excel) ; « Imprimer / PDF » utilise l'impression du navigateur.
- Les devis saisis restent dans le navigateur (localStorage) ; badge « à relancer » après 7 jours sans réponse, alerte quand la date de validité de l'offre approche ou est dépassée.

## 11. Tests, historique et alertes

- **Tests des calculs** : `node --test tests/*.test.mjs` (TCO, ATN, loyers, comparaison des financements, paramètres fiscaux annuels). Ils tournent à chaque publication : si un test échoue, le site n'est pas mis à jour (onglet Actions de GitHub).
- **Tests dans Chrome** : `node tests/navigateur.mjs` ouvre le site dans Chrome sans interface (mobile 390 px et ordinateur 1 366 px, français et néerlandais) : erreurs JavaScript, débordement horizontal, contenus clés, profil fiscal, accessibilité de base (images, champs, boutons), poids de la page, contrastes de couleur WCAG AA (thème sombre sur mobile, clair sur ordinateur), pages fixes des modèles, lien `#modele=` et rechargement hors ligne. Rapport `output/navigateur.md`, captures `output/captures/`. Ils tournent aussi à chaque publication et la bloquent en cas d'échec.
- **Historique** : `python3 scripts/maj_prix.py archiver` *avant* la collecte du mois garde l'état précédent dans `output/historique/AAAA-MM-JJ/`. `scripts/evolution.py` (appelé par `build_site.py`) en tire :
  - les courbes « prix d'entrée » et « renting le moins cher » dans la fiche de chaque modèle ;
  - l'encadré « Nouveautés du relevé » (onglet Voitures) ;
  - le flux Atom `site/flux.xml` (https://sapidesrl.github.io/RentingFinancier/flux.xml), à ajouter dans un lecteur de flux ou dans Outlook pour être averti des changements de prix et d'offres.
- **Modèles suivis** : bouton « ☆ Suivre ce modèle » dans la fiche ; les changements depuis la dernière visite s'affichent en haut de l'onglet Voitures (mémorisé dans le navigateur).
- **Vue flotte** : dans l'onglet TCO, chaque scénario gardé a un nombre de véhicules ; le tableau donne le total mensuel et annuel de la flotte.

## 12. Nouvelles listes de prix : détection

- `python3 scripts/surveiller_listes.py` lit l'en-tête (date de modification, taille) de chaque PDF de prix cité comme source et le compare à `data/listes_prix_etat.json`. Résultat dans `output/listes.md` ; chaque lundi, le workflow « Contrôles » ouvre une issue « Nouvelle liste de prix détectée » s'il y a du nouveau.
- La plupart des sites de marques (Mercedes, Peugeot, Citroën, Jeep, Alfa Romeo, Ford) bloquent les robots : depuis GitHub, seules les listes Nissan sont vérifiables. Pour les autres, demander à Claude Code « vérifie les listes de prix » : il ouvre la page d'accueil de chaque marque dans Chrome, lit l'en-tête des PDF du même site (`fetch(url, {method: "HEAD"})`), écrit un fichier `url <TAB> statut <TAB> Last-Modified <TAB> taille`, puis lance `python3 scripts/surveiller_listes.py --importer fichier.tsv`. Le script signale les fichiers modifiés depuis la dernière collecte (`_collecte`).
- Après la mise à jour mensuelle : `python3 scripts/surveiller_listes.py --maj` mémorise le nouvel état et la date de collecte.

## 13. Version néerlandaise

- `site/nl/index.html` est **généré** par `scripts/traduire_nl.py` (appelé par `build_site.py`) à partir de `site/index.html` et du dictionnaire `data/i18n_nl.json` : ne pas l'éditer à la main.
- Après une modification de texte dans `site/index.html`, lancer `python3 scripts/build_site.py` : les textes fixes sans traduction sont listés dans `output/i18n_manquants.md`. Ajoutez-les dans `data/i18n_nl.json` → `textes`.
- Les textes générés par `app.js` sont traduits à l'affichage : correspondance exacte dans `textes`, sinon les règles `regles` (expressions régulières JavaScript, appliquées dans l'ordre). Les noms de versions (« Électrique 136 ch », « Version de base »…) sont traduits par ces règles, à l'affichage seulement : ils servent de clés à l'historique des prix.
- **Données** (remarques, conditions, contenu des formules, libellés fiscaux…) : dictionnaire `data/traductions_nl.json` (texte français exact → néerlandais), pour les champs listés dans `champs_donnees` de `data/i18n_nl.json`. Les citations entre « » restent dans la langue de la source.
- **À chaque mise à jour**, après `maj_prix.py publier` : `output/i18n_donnees_manquantes.json` liste les nouveaux textes sans traduction (`{"texte": ""}`). Complétez les valeurs (en reprenant la terminologie du dictionnaire), puis `python3 scripts/traduire_nl.py --fusionner` et relancez `python3 scripts/build_site.py`. Un texte non traduit s'affiche en français sur la page néerlandaise.
- Le test `node tests/navigateur.mjs` échoue si des textes français connus (« Électrique », « Version de base », « TVA non récupérable »…) restent sur la page néerlandaise.

## 14. Dossier de décision, calculateurs du guide

- Bouton « 📄 Dossier de décision » (onglet TCO) : document imprimable / PDF avec la synthèse, les hypothèses, les tableaux, la comparaison des financements, l'ATN, les devis et les sources.
- Calculateurs : recharge (guide 10 et onglet Bornes « Panneaux solaires »), voiture de société ou rémunération du dirigeant (guide 12), électrique ou thermique (guide 13). Les paramètres (IPP, INASTI, forfait CREG, taxes d'assurance…) sont dans `data/fiscalite.csv` : à revoir en janvier (barèmes 2027) et à chaque trimestre (forfait CREG).

## Relecture fiscale par un professionnel

- `python3 scripts/relecture.py` produit `docs/relecture_fiscale.md` : questions ouvertes, formules des calculateurs, tous les paramètres fiscaux avec leur source et le texte publié des sections fiscales du guide, avec des cases à cocher. À envoyer au comptable ou au conseiller fiscal ; à régénérer après chaque changement fiscal.
- Après la relecture, et avec l'accord du relecteur, remplir `data/relecture.json` (`relu_par`, `qualite`, `date` au format AAAA-MM-JJ, `perimetre`) puis lancer le build : le guide et l'onglet Méthode affichent « Partie fiscale relue par … ». Tant que le fichier est vide, le site indique « non relu ».
