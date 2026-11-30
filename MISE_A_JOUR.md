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

## 7. Images et pages de référence

`data/modeles_ref.csv` : une ligne par modèle (page officielle et image). Les images sont affichées depuis le site du constructeur, sans copie. Si une image casse, la carte affiche une silhouette : remplacez l'URL par l'`og:image` de la page modèle, ou par la plus grande image de la page.
