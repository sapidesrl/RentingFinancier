# Journal de collecte

<!-- Une section par marque : sources consultées, ce qui a été trouvé, ce qui manque et pourquoi. -->

## 1. Volkswagen (relevé le 30/11/2026)

**Sources**
- Pas de liste de prix PDF publiée sur volkswagen.be (aucun lien « liste de prix / tarifs » ; URL usuelles testées en 404 ; recherche limitée au site sans résultat). Source utilisée : **configurateur belge** https://www.volkswagen.be/fr/configurateur.html (étape « Moteur », champ « Prix incl. TVA » de chaque motorisation, par finition). HTVA calculé (÷ 1,21).
- ID. Buzz : configurateur du site Utilitaires D'Ieteren https://www.volkswagen-commercial-vehicles.be/fr/configurateur.html/__app/id-buzz.app (HTVA et TVAC affichés sur les cartes de finition ; HTVA seul à l'étape Moteur pour les variantes 4MOTION → TVAC calculé).
- Offres : https://www.volkswagen.be/app/offers/fr/professionnel (onglets « Renting Financier » et « Location Long Terme ») + page détail de chaque offre (mentions légales).

**Trouvé**
- 76 lignes de prix (toutes les finitions configurables) : ID. Polo (Trend, Life, Corporate, Style, Corporate Plus, GTI, Edition One Life/Style en stock), ID. Cross, ID.3 Neo, ID. Tiguan (Trend, Life, Corporate, Style, Corporate Plus), ID.7 et ID.7 Tourer (finitions Corporate, Corporate Plus, Corporate S, Corporate Plus GTX), ID. Buzz (Pure, Pro, Corporate, GTX, en court et long), ID.4 Pro Business Sport (stock).
- 27 des 30 lignes « prix_be » VW couvertes (+ lignes 2 et 6 recoupées).
- 40 offres : 20 renting financier + 20 location long terme (D'Ieteren Lease SA), valables du 01/11/2026 au 30/11/2026, 60 mois, RF « 20.000 kilomètres » avec acompte, LLT 15.000 km/an sans acompte.

**Manque / remarques**
- Lignes 14 (ID.4 Pro 4MOTION) et 15 (ID.4 GTX) : l'ID.4 n'est plus configurable (« ID.4 (stock only) », une seule finition Pro Business Sport 77 kWh RWD). Pas de prix catalogue publié.
- Ligne 12 (ID.4 Pure 58 kWh) : prix issu de la page d'offre pro uniquement (« Prix catalogue conseillé 35.479 € HTVA »), type_source `page_offre`.
- Ligne 18 (ID. Tiguan Pro 4MOTION) : pas de version 4MOTION dans le configurateur belge (uniquement 58 et 77 kWh propulsion).
- ID.7 / ID.7 Tourer : seules les finitions « Corporate » sont proposées en Belgique (pas de Pro/Pure en nom de finition) ; correspondance faite par batterie (59/77/86 kWh) et GTX.
- ID. Buzz 4MOTION (lignes 29 et 32) : la batterie n'est pas affichée pour la variante 4MOTION ; rattachée à 79 kWh (court) / 86 kWh (long) comme le GTX du même empattement.
- Le configurateur affiche en bas un « total » parfois inférieur au prix de la motorisation (avantage/prime déduit). On a retenu le prix de la motorisation = prix catalogue (concorde avec le « Prix catalogue conseillé » HTVA des pages d'offres pro, ex. ID. Cross Trend 23.083 € HTVA = 27.930 € TVAC).
- Offres : **OA (option d'achat) jamais publiée** pour le renting financier VW → `oa_pct` vide. Le kilométrage RF est écrit « 20.000 kilomètres » sans « par an ». Les mentions disent « Prix net HTVA … (incl. remise de X €) » alors que ce prix net égale le prix catalogue : reporté tel quel en remarque.
- ID. Buzz Pure : loyer 320 €/mois affiché, mais les mentions légales de la page reprennent une offre Caddy → conditions non vérifiables. ID. Polo Edition One Style : 315 €/mois sur la liste, page détail retirée. ID.5 Ultimate Black : mentions d'une ancienne offre, non retenue.
- ID.5 (Pro Business, Ultimate 79 kWh) : présent dans les offres pro mais absent du classeur et du configurateur → lignes sans `ligne_classeur`, à ajouter si utile.
- Les offres sont valables jusqu'au 30/11/2026 (jour du relevé) : à revérifier en décembre.

## 2. Audi (relevé le 30/11/2026)

**Sources**
- Pas de liste de prix PDF sur audi.be (aucun lien ; recherche limitée au site sans résultat). Source : **configurateur belge** (étape 1 « Finitions et motorisation », prix par finition × motorisation), ex. https://www.audi.be/fr/modeles/q6-e-tron/q6-suv-e-tron/configurateur/
- Le configurateur affiche « Prix catalogue recommandé » sans mention de TVA ; considéré TVAC (site grand public ; les promos du même configurateur sont exprimées en TVAC ; le prix total ajoute 60 € de contribution environnementale). HTVA calculé.
- Offres : https://www.audi.be/fr/fleet/corporate-editions/electriques/ et https://www.audi.be/fr/conditions-salon/professionnels/

**Trouvé**
- 118 lignes de prix : A2 e-tron (Advanced, Entry, S line, Corporate, Entry Plus, Design, Corporate S × 4 motorisations), Q4 et Q4 Sportback (Urban Edition, advanced, S line, Corporate, Corporate S × 4), Q6 et Q6 Sportback (Corporate, Advanced, S line, Corporate S × 3) + SQ6/SQ6 Sportback, A6 Sportback et Avant (Advanced, S line, Corporate, Corporate S × 3) + S6, e-tron GT quattro / S / RS / RS performance.
- **32 / 32 lignes Audi couvertes.**
- 5 offres de loyer « Location Long Terme » (leasing opérationnel, entretiens et réparations inclus) : Q4 Corporate 539 €, Q6 Corporate 609 €, A6 Avant Corporate 635 €, A6 Sportback Corporate 629 €, e-tron GT quattro Corporate 1 215 € /mois HTVA.

**Manque / remarques**
- **Aucune offre de renting financier chiffrée** publiée par Audi Belgique (la page Entreprises décrit le produit sans exemple de loyer).
- Les loyers LLT renvoient à une note « * » dont le texte n'est pas publié sur la page : durée, kilométrage, acompte, validité inconnus → laissés vides. Motorisation non précisée (« à partir de ») → rattachés à l'entrée de gamme de chaque modèle.
- A2 e-tron : batterie non affichée dans le configurateur ; rattachement aux lignes par puissance (125/140/170/240 kW). La finition « Entry » est affichée à 38 450,01 € (sic).
- Prix promo pro (Conditions Salon) non retenus comme prix catalogue : A2 Corporate Edition dès 27 990 € HTVA (offre du 08/09 au 31/10/2026, expirée), Q4 SUV Corporate Edition 36 785 € HTVA, Q6 SUV 43 635 € HTVA, A6 Avant 46 199 € HTVA, A6 Sportback 45 050 € HTVA (conditions Salon du 17/11/2026 au 01/02/2027).
- e-tron GT : packs offerts / bonus de vente affichés en promo, notés en remarque.

## 3. BMW (relevé le 30/11/2026)

**Sources**
- Pas de liste de prix PDF : le lien « Catalogue et liste de prix » (https://www.bmw.be/forms/rfi/catalog.fr.html) redirige vers la page des modèles. Source : **configurateur belge** https://configure.bmw.be/fr_BE/configure/<série>/<code> — pour chaque motorisation, prix « A partir de » de chaque « Version de modèle » (Version de base, xLine, Kit M Sport, M Sport Pack Pro…), « Prix total (TVAc) » → TVAC, HTVA calculé.
- Offres : https://www.bmw.be/fr/Shop-Online/bmw-offers/2026.html (« Offres Exclusives », mentions légales complètes) et https://www.bmw.be/fr/campaigns/bmw-for-business.html

**Trouvé**
- 61 lignes de prix : iX1, iX2, i5 Berline et Touring (dont M60), iX3, iX4, i3 (Neue Klasse), iX (dont M70), i7 (dont M70, finitions Individual Premiere Collection), + iX5 60 xDrive (absent du classeur).
- **23 / 27 lignes BMW couvertes.**
- 18 offres de **renting financier** BMW Financial Services Belgium, valables du 01/09/2026 au 30/11/2026 : 60 mois, 75.000 km max, acompte et valeur résiduelle publiés (OA calculée = VR / prix d'action HTVA, 29 à 42 %). Prix d'action (remisé) noté en remarque.

**Manque / remarques**
- **Lignes 70 à 73 (i4 Gran Coupé)** : l'i4 n'est plus dans le configurateur belge (la série G26 n'y propose que les thermiques) ; la page i4 indique « Voitures disponible directement » (stock). Pas de prix catalogue publié.
- Éditions « M Edition », « Pure Edition », « Business Edition », « First Edition » : le configurateur les affiche au même « A partir de » que la version de base ; leur prix catalogue réel n'est pas affiché → non relevées comme finitions. Les offres de renting portent souvent sur ces éditions (prix d'action en remarque).
- iX4 : annoncé « Bientôt disponible » mais déjà chiffré dans le configurateur (pas de version de base, Kit M Sport de série).
- Pour les M60/M70, la version « BMW M » correspond à la motorisation M ; le « BMW M » affiché sur les i3 (M350 thermique) et iX5 (X5 M60e hybride) n'a pas été retenu.
- Offres iX3 40 et i3 50 xDrive First Edition : « entretien et réparations compris » — c'est bien un **renting financier** avec valeur résiduelle (contrat nommé ainsi), complété d'un service d'entretien ; pas d'assurance → gardé en `renting_financier` avec remarque.
- i7 eDrive50 M Edition : loyer 955 € affiché sans mention légale → conditions vides. Les mentions d'anciennes offres (01/06–31/08/2026) encore présentes dans la page n'ont pas été retenues.
- Offres valables jusqu'au 30/11/2026 (jour du relevé).

## 4. Mercedes-Benz (relevé le 30/11/2026)

**Sources**
- **Listes de prix PDF datées** (page https://www.mercedes-benz.be/fr/passengercars/buy/pricelist.html), téléchargées dans `sources/` : CLA électrique berline + Shooting Brake (14/07/2026), GLA électrique (26/11/2026), GLB avec EQ technologie X244 (14/07/2026), GLC électrique (09/06/2026), Classe C électrique (16/09/2026), EQS (06/10/2026), AMG GT Coupé 4 portes C590 (13/08/2026), AMG GT SUV X591 (20/10/2026), Classe G électrique (01/10/2026). Prix HTVA et TVAC lus dans les PDF.
- Le serveur refuse le téléchargement direct (curl : « Access Denied ») : PDF téléchargés via Chrome puis déplacés dans `sources/`. Les tableaux sont en pages pivotées : extraction faite avec PyMuPDF (positions des mots) en plus de `scripts/pdf_texte.py`.
- VLE : pas de liste PDF ; configurateur https://www.mercedes-benz.be/fr/passengercars/mercedes-benz-cars/car-configurator.html/motorization/CCci/BE/fr/tc/E449
- Offres : https://www.mercedes-benz.be/fr/passengercars/campaigns/star-days.html

**Trouvé**
- 74 lignes de prix : Version de base / Business Line / AMG Line pour CLA, CLA SB, GLA, GLB, GLC, Classe C ; Version de base / AMG Line pour l'EQS ; AMG GT 53/55/63 4 portes, AMG GT 53 SUV, G 580, VLE 400 4MATIC.
- **30 / 32 lignes Mercedes couvertes.**
- 9 offres de renting financier (Mercedes-Benz Financial Services BeLux) : 60 mois, loyer prépayé 25 % + TVA, offre d'achat 35 % + TVA.

**Manque / remarques**
- Lignes 158 et 163 (CLA / CLA Shooting Brake AMG 45 4MATIC+) : absentes de la liste de prix CLA électrique (pas encore tarifées en Belgique).
- CLA 350 4MATIC, GLA 350 4MATIC, GLB 350 4MATIC : pas de « Version de base » (seulement Business Line et AMG Line).
- CLA Shooting Brake : colonne HTVA illisible dans le PDF (« ##### ») → HTVA calculé. La CLA 250 SB AMG Line est affichée au même prix que la 250+ SB AMG Line (62 315 €) : probable erreur de la liste, signalée en remarque.
- **Offres Star Days expirées** : valables du 14/09 au 31/10/2026, toujours affichées le 30/11/2026. Relevées quand même pour information, avec la remarque. Montant du loyer prépayé (25 %) et kilométrage non publiés.
- Versions hors classeur : GLA 250 electric (3 finitions), VLE 300 L1, offres EQE 300 et EQS SUV 450+.
- Listes plus anciennes présentes sur la page (Tarif-CLA janvier 2026, EQA, EQB, EQE…) non utilisées : modèles hors classeur ou remplacés.

## 5. Škoda (relevé le 30/11/2026)

**Sources**
- Les pages « liste des prix » de fr.skoda.be (ex. https://fr.skoda.be/modeles/epiq/epiq/epiq-liste-des-prix) affichent des prix « après déduction des remises commerciales » ; leur lien « Download in PDF » (en-master-v2.skoda-auto.com/_doc/…) renvoie une erreur 401 (document non public) → **pas de PDF exploitable**. Pas de page liste de prix pour Elroq (404).
- Source retenue : **configurateur belge** https://cc.skoda-auto.com/bel/fr-BE/ (étape « Motorisation », « Prix à partir de » par finition). Ces prix sont des prix catalogue : l'Epiq Active 40 y est à 27 490 €, valeur que Škoda appelle « prix catalogue conseillé » (avant la remise promo de 1 500 €). HTVA calculé.
- Offres : mentions légales de la page d'accueil https://fr.skoda.be/ ; le site des offres pro https://promo.skoda.be/fr/business/professional-overview répondait « 502 Bad Gateway » (2 essais).

**Trouvé**
- 57 lignes de prix : Epiq (Active, Selection, Clever, Sportline), Elroq (Selection, Sportline, Clever, Corporate, RS), Enyaq et Enyaq Coupé (Selection, Clever, Corporate, Sportline, RS), Peaq (Selection, Corporate, Sportline).
- **18 / 20 lignes Škoda couvertes.**
- 1 offre de renting financier : New Peaq Corporate 60, 395 €/mois HTVA, 60 mois, acompte 9 335 € HTVA, valable du 01/11 au 30/11/2026.

**Manque / remarques**
- Lignes 191 et 196 (Elroq / Enyaq « 85 (84 kWh) ») : aucune batterie 84 kWh dans le configurateur belge (seulement 61 et 82 kWh bruts).
- Le configurateur donne la capacité brute (61 / 82 / 63 / 91 kWh) ; rattachement aux lignes 60 / 85 / 85x / RS / 90 / 90x par puissance et transmission.
- valider.py signale l'Enyaq 60 Sportline (59 250 € contre 43 490 € pour le proxy DE) : correspondance vérifiée, la page modèle Enyaq Sportline annonce aussi 59 250 €. L'écart vient du proxy DE de l'Enyaq de base.
- Autres offres de renting Škoda (Elroq, Enyaq, Epiq) non relevées : le site des offres pro était en erreur 502. **À refaire.**
- Peaq Corporate 60 : l'offre indique un prix net de 37 340 € HTVA, remise de 6 015 € comprise ; elle ne recoupe pas directement le configurateur (47 490 € TVAC). Le loyer est noté tel que publié.

## 6. Cupra (relevé le 30/11/2026)

**Sources**
- Pas de liste de prix PDF trouvée sur cupra.be (www.cupraofficial.be redirige vers https://www.cupra.be/fr). Source : **configurateur belge**, liste « Modifier la motorisation / version » (« Total incl. TVA » ; prix barré = catalogue, second prix = promo en cours), ex. https://www.cupra.be/fr/configurateur/personnalisation/born
- Offres : https://www.cupra.be/fr/professionnel/modeles et pages modèle professionnelles (mentions légales).

**Trouvé**
- 25 lignes de prix : Raval (Core, sans nom, Corporate Light, Corporate, Corporate Plus, Endurance…, VZ), Born (sans nom, Corporate, Corporate Plus, Endurance…, VZ), Tavascan (Corporate Light, Corporate, Endurance Corporate Light/Corporate/Extreme/Corporate Plus, VZ Adrenaline, VZ Extreme). Prix promo en remarque.
- **9 / 10 lignes Cupra couvertes.**
- 3 offres de renting financier (CUPRA Financial Services / D'Ieteren Lease) : Raval 236,55 €, Born 359,05 €, Tavascan 396,27 € HTVA/mois. 60 mois, « 10000 kilomètres », premier loyer majoré (acompte) publié, **option d'achat 30 %**, prix au 30/10/2026, valables jusqu'au 07/12/2026.

**Manque / remarques**
- Ligne 206 (Raval 85 kW – 37 kWh) : pas de motorisation 85 kW en Belgique ; la Raval la moins chère (Core) fait 99 kW.
- Raval et Born ont une finition sans nom (« 135ch (99kW) 1v 37 kWh », « 190ch (140kW) 1v 58 kWh ») : notée « (sans nom de finition) ».
- Offres Born et Tavascan : la version n'est pas précisée (« à partir de ») → rattachées à l'entrée de gamme. Le « prix total » HTVA des offres pro (Born 32.183,60 €, Tavascan 35.506,12 €) est inférieur au prix catalogue : remise pro incluse.

## 7. Peugeot (relevé le 30/11/2026)

**Sources**
- **Listes de prix PDF « Tarif applicable au 1/11/2026 »** (page https://www.peugeot.be/fr/tools/catalogues.html), téléchargées dans `sources/` : 208, E-208 GTi, 2008, 308 & 308 SW, 408, 3008, 5008. 208 et 2008 : tableaux texte avec TVAC et HTVA. Les autres : tableau de prix en image dans le PDF, lu sur la page rendue du PDF, TVAC seul → HTVA calculé.
- Offres : https://www.peugeot.be/fr/acheter/offres-vehicules-societe.html (mentions légales complètes).

**Trouvé**
- 36 lignes de prix, toutes les finitions électriques : e-208 (Style, Business, Allure Plus, GT Plus), e-208 GTi, e-2008, e-308 / e-308 SW / e-408 (Allure Plus, GT Plus, GT Exclusive), e-3008 / e-5008 73 kWh, 97 kWh Long Range, Dual Motor AWD.
- **13 / 13 lignes Peugeot couvertes.**
- 8 offres de **renting financier** (Stellantis Financial Services Belux), valables du 01/11 au 30/11/2026 : 60 mois, 100.000 km, 1er loyer majoré optionnel et option d'achat publiés (OA = 30 % du prix de vente remisé).

**Manque / remarques**
- Offre E-308 : libellé « 75kWh 136 ch » incohérent avec la liste de prix (e-308 = 156 ch, 55 kWh) ; loyer noté tel que publié.
- Offres utilitaires électriques (e-Rifter, e-Traveller, e-Expert) non relevées : hors comparatif voitures.
- Pas d'offre publiée pour l'e-3008 / e-5008 Long Range ou Dual Motor.

## 8. Renault (relevé le 30/11/2026)

**Sources**
- Pas de liste de prix PDF en accès libre : la page « téléchargez une brochure » ne donne que des brochures, pas de tarif. Source : **configurateur belge** (ex. https://fr.renault.be/vehicules-electriques/r5-e-tech-electric/configurateur.html). Pour chaque combinaison version × moteur, il affiche « Prix catalogue : … € TVAc » dans l'exemple de financement.
- Offres : https://offres.renault.be/vehicules-de-societe et pages par modèle. Leur « prix catalogue conseillé hTVA » concorde avec le configurateur (ex. R5 evolution 120 hp : 23.388 € HTVA = 28.300 € TVAC).

**Trouvé**
- 21 lignes de prix : Twingo (evolution, techno), R5 (evolution, techno, iconic cinq, Roland Garros), R4 150 hp (6 versions dont « Plein Sud »), Mégane (esprit Alpine, techno+, esprit Alpine+), Scénic comfort range (techno) et long range (techno, esprit Alpine, iconic).
- **7 / 10 lignes Renault couvertes.**
- 9 offres de **renting financier**, valables du 03/11 au 30/11/2026 : 60 mois, acompte de 20 à 29 %, option d'achat de 29 à 40 %. Prix catalogue HTVA en remarque.

**Manque / remarques**
- Ligne 230 (R5 37 kWh 110 ch) et lignes 233-234 (R4 37 kWh et 40 kWh) : motorisations absentes du configurateur belge. R5 : 120 hp urban range et 150 hp comfort range seulement. R4 : 150 hp comfort range seulement.
- Offres : l'acompte n'est publié qu'en pourcentage (montant non calculé, `acompte_htva` vide). Kilométrage et organisme prêteur non indiqués dans les mentions.
- R5 Roland Garros : présente dans les offres pro (prix catalogue 30.413 € HTVA) mais pas dans le configurateur → `page_offre`, TVAC calculé.
- Utilitaire Kangoo E-Tech non relevé (hors comparatif).

## 9. Hyundai (relevé le 30/11/2026)

**Sources**
- Les « Brochures et listes de prix » (https://www.hyundai.com/be/fr/tools/catalogues.html) ne s'obtiennent que via un **formulaire avec données personnelles** → non utilisées (règle : aucun formulaire).
- Source : **configurateur belge** (ex. https://www.hyundai.com/be/fr/modeles/ioniq-5/configurateur.html). Chaque finition affiche deux prix : le second est le prix catalogue (infobulle : « TVAc, hors frais de livraison et de transport, sans les remises »), le premier est le prix promo. Pour les motorisations secondaires, j'ai lu le « Prix catalogue » de l'étape Résumé.

**Trouvé**
- 46 lignes de prix (toutes les finitions × motorisations) : Inster, Ioniq 3, Kona Electric, Ioniq 5, Ioniq 5 N, Ioniq 6, Ioniq 6 N, Ioniq 9 (7 places). Prix promo en remarque.
- **17 / 17 lignes Hyundai couvertes.**
- **Aucune offre de loyer publiée** : la page Business et la page « Financement professionnels » décrivent le leasing opérationnel / financier sans exemple chiffré ; les demandes passent par formulaire.

**Manque / remarques**
- Inster 42 kWh : seulement en finition Core. Kona 48 kWh : seulement en Feel. Ioniq 3 42 kWh : Select et Trend. Ioniq 5 63 kWh : Business et Business Plus. Ioniq 6 63 kWh : Business. Ioniq 9 Dual Motor AWD 226 kW (ligne 254) : seulement en Business Plus.
- Ioniq 5 N / Ioniq 6 N : un seul prix affiché, sans promotion, retenu comme prix catalogue.
- Ioniq 9 : prix de la carrosserie 7 places ; la 6 places (à partir de 85.995 € promo) n'est pas détaillée.
- Configurateur lent à piloter (une combinaison finition × motorisation demande ~4 étapes) : relevé complet, mais en plusieurs passes.

## 10. Polestar (relevé le 30/11/2026)

**Sources**
- Pas de liste de prix PDF. Source : **configurateur belge** https://www.polestar.com/fr-be/configure/<modèle>/ (prix par version ; mode particulier = TVAC ; le Polestar 5 s'affiche en mode professionnel « TVA exclue » → TVAC calculé).
- Offres : https://www.polestar.com/fr-be/offers/business/ et pages par modèle.

**Trouvé**
- 13 lignes de prix : Polestar 2 (Standard range, Long range Single / Dual motor, + Pack Performance), Polestar 3 (Rear, Dual, Performance), Polestar 4 SUV et coupé (Rear, Dual), Polestar 5 (Dual motor et Performance Launch edition).
- **12 / 12 lignes Polestar couvertes.**
- 4 offres « Polestar Lease » (**leasing opérationnel** tout compris, Polestar Leasing / Axus SA) : Polestar 2 SRSM 469 €, Polestar 3 Rear 669 €, Polestar 4 SUV Rear 499 €, Polestar 4 coupé Rear 535 € HTVA/mois. 60 mois, 10.000 km/an, acompte publié.

**Manque / remarques**
- **Pas de renting financier chiffré** : Polestar propose « leasing ou renting financier » via KBC avec un taux promotionnel de 0,0 % (offre jusqu'au 30/11/2026), sans loyer publié.
- Polestar 2 « Long Range Performance » (ligne 136) : pas de version distincte. Prix calculé = Long range Dual motor (67 840 €) + Pack Performance (5 000 €), indiqué en remarque.
- Polestar 5 : la page d'offre pro mentionne un Polestar Lease (Dual motor Launch Edition, 60 mois, 50.000 km/an, acompte 14 071,23 €) sans afficher le montant du loyer → non relevé.
- Validité propre aux loyers Polestar Lease non lue ; les autres offres de la page expirent le 30/11/2026.
- Avantages pro affichés : Polestar 4 SUV dès 45 150 € HTVA, Polestar 4 coupé dès 46 650 € HTVA (remises déduites), jusqu'à 5 500 € (P2) / 8 300 € (P3) d'avantage.

## 11. Tesla (relevé le 30/11/2026)

**Sources**
- Vente directe, pas de liste PDF. Source : **configurateurs belges** https://www.tesla.com/fr_be/model3/design et https://www.tesla.com/fr_be/modely/design. Les prix « Comptant » sont identiques en mode Personnel et Business → TVAC ; HTVA calculé.
- Offres : même configurateur, mode « Business : Renting Financier (Faible Valeur de Rachat) », conditions lues pour chaque version.

**Trouvé**
- 8 lignes de prix : Model 3 et Model Y (Propulsion, Premium Grande Autonomie Propulsion, Premium Grande Autonomie Transmission Intégrale, Performance).
- **6 / 6 lignes Tesla « prix_be » couvertes** (+ lignes 146 et 150 recoupées : Model Y Propulsion désormais à 40 990 € contre 39 990 € dans le classeur).
- 8 offres de **renting financier** : 60 mois, 1er loyer majoré de 6 500 à 8 950 €, option d'achat ≈ 20 % du prix HTVA, taux 0 % ou 4,49 % selon la version. Model 3 dès 299 €, Model Y dès 349 € HTVA/mois.

**Manque / remarques**
- Kilométrage, organisme et validité des offres de renting non affichés par le configurateur.
- Mode « Leasing Opérationnel » : le configurateur affiche « 60 mois, 10 000 km » mais pas de loyer sans aller plus loin dans la commande → non relevé.
- Les prix excluent le « Bonus de reprise Tesla » (3 000 € Model 3, 4 000 € Model Y).

## 12. Kia (relevé le 30/11/2026) — offres uniquement

**Sources**
- Prix belges déjà dans le classeur (listes de prix) → pas de relevé de prix.
- Offres : https://b2b.kia-showroom.be/fr/cars/<ev2|ev3|ev4|ev5|ev6|ev9>. Site « Promotions » de Kia Belgium pour les professionnels, lié depuis https://www.kia.com/be/fr (éditeur responsable : Kia Belgium SA).

**Trouvé**
- 27 versions, chacune avec 2 offres (54 lignes) :
  - **renting financier** (Alpha Credit SA) : 60 mois, acompte publié, option d'achat 30 % (EV2, EV6) ou 35 % (EV3, EV4, EV5, EV9), valable jusqu'au 30/11/2026 ;
  - **Kia Lease** (leasing opérationnel Arval) : 60 mois, 10.000 km/an, sans acompte.
- Exemples : EV2 Essential 42 kWh 239 €, EV3 Business 58 kWh 299 €, EV5 Business 379 €, EV6 Business 409 €, EV9 Business 76 kWh 499 € HTVA/mois en renting financier.

**Manque / remarques**
- Pas d'offre publiée pour EV4 58 kWh, EV4 Fastback, EV6 84 kWh AWD hors GT (ligne 107). EV4 : uniquement des versions « Stock ».
- Renting financier : kilométrage non précisé. Le prix catalogue HTVA des offres inclut la remise Fleet (noté en remarque).

## 13. Volvo (relevé le 30/11/2026) — EX30 Cross Country + offres

**Sources**
- Configurateur belge https://www.volvocars.com/fr-be/build/ex30-electric/ (version EX30 Cross Country, prix « Achat comptant (TVA incl.) » par niveau).
- Offres : https://www.volvocars.com/fr-be/promotions/ (filtres « Renting financier » et « Leasing opérationnel ») et https://www.volvocars.com/fr-be/business/

**Trouvé**
- Ligne 116 (EX30 Cross Country P5 Long Range) : Plus 49 290 €, Plus Business Edition 44 450 €, Ultra 52 690 €, Ultra Business Edition 47 850 € TVAC.

**Manque / remarques**
- Ligne 117 (EX30 Cross Country P8 AWD) : seule la motorisation P5 Long Range est proposée dans le configurateur belge → pas de prix.
- **Aucune offre de loyer publiée** : les filtres « Renting financier » et « Leasing opérationnel » de la page promotions ne renvoient aucune offre ; seules des offres d'achat (prix nets remisés) sont publiées, par ex. EX30 Cross Country P5 LR Plus Business Edition dès 34.606,12 € HTVA pour les professionnels.

## Autonomie WLTP et caractéristiques – relevé du 30/11/2026

- Nouveau fichier `data/caracteristiques.csv` (une ligne par motorisation) : autonomie WLTP min–max relevée sur les sites officiels belges pour 541 versions sur 556 (191 lignes du classeur + versions hors classeur).
- Sources par marque : listes de prix PDF (Mercedes, Peugeot), configurateurs (VW, Audi, Cupra, Škoda, BMW, Hyundai, Renault, Polestar, Tesla, Volvo). Fourchette min–max = selon jantes / finitions quand le site la donne, sinon valeur unique.
- Sans autonomie officielle trouvée : ID.4 Pure (ligne 12, page d'offre sans autonomie, modèle plus configurable), ID. Buzz sauf Pro court (lignes 27, 29–33 : le configurateur utilitaires n'affiche pas l'autonomie ; la page modèle ne donne que 470 km pour la Pro 77 kWh net), ID.5 Pro 79 kWh (stock), BMW iX5 (non affichée).
- Remarques : Škoda Enyaq 85x et Enyaq Coupé 85x affichent la même plage que la version 85 RWD (valeur reprise telle quelle). Renault Mégane : valeur unique « selon l'équipement » de la fiche caractéristiques. Hyundai Ioniq 6 84 kWh RWD : relevé en Balance Sunroof seulement.
- Les autres colonnes (puissance, consommation, recharge, 0→100) sont remplies quand la page parcourue les affichait (Tesla, BYD, Cupra…) ; elles seront complétées lors des prochaines mises à jour, en même temps que les prix (un seul passage par page).

## BYD – relevé du 30/11/2026 (marque hors classeur)

- BYD n'est pas dans `data/a_chiffrer.csv` : toutes les lignes ont `ligne_classeur` vide (versions à ajouter au classeur).
- Source : configurateur belge de l'importateur Inchcape https://www.bydauto.be/fr/configurator/models (prix catalogue TVAC par finition, hors remise commerciale ; HTVA calculé). byd.com/fr-be n'est qu'une page institutionnelle.
- 17 finitions 100 % électriques : Dolphin Surf (Active, Boost, Comfort), Dolphin (Comfort, Design), Atto 2 (Comfort), Atto 3 EVO (Design RWD 230 kW, Excellence AWD 330 kW), Seal (Comfort 170 kW, Design 230 kW, Excellence AWD 390 kW), Seal U (Comfort, Design), Sealion 7 (Comfort RWD, Design et Excellence AWD), Tang (AWD 380 kW, 7 places). Hybrides DM-i exclus.
- Caractéristiques : autonomie WLTP, puissance, 0→100, recharge DC selon ce que montre chaque carte de finition. Capacité de batterie non publiée sur le site belge (brochure derrière un formulaire, non utilisée).
- 6 offres de **renting financier** (Alpha Credit s.a., 60 mois, OA 30–35 %, du 01/11 au 30/11/2026 ; la page indique « 31/11/2026 ») : Dolphin Surf Active 149 €, Atto 2 249 €, Atto 3 EVO 309 €, Seal 289 €, Seal U 320 €, Sealion 7 339 € HTVA/mois, avec acompte (5 259 à 11 700 €). L'offre Dolphin (229 €/mois) de la page modèle date de septembre 2026 : non retenue.

# Marques ajoutées hors classeur – 30/11/2026

Toutes ces versions ont `ligne_classeur` vide (« version absente du classeur – à ajouter »). Les sources, limites et absences sont détaillées par marque ci-dessous.

## MG – relevé du 30/11/2026 (marque hors classeur)

- Source : configurateur belge https://www.mgmotor.be/fr/configurator/<modèle> (« Prix catalogue conseillé » par finition ; fiche « Comparer les finitions » pour batterie, puissance, autonomie WLTP, recharge). Cookies non essentiels refusés.
- 19 finitions 100 % électriques : MG4 EV Urban, MG4 EV, MGS5 EV, MGS6 EV, IM5, IM6, Cyberster. MGS5 Comfort Long Range = Comfort + option moteur Long Range (+3 500 €).
- Offres : aucune offre de renting financier publiée. La page Business renvoie vers un guide à demander par formulaire (non utilisé). Les promotions (MG4 329 €/mois, MGS5 289 €/mois) sont des prêts à tempérament TVAC pour particuliers, valables jusqu'au 30/11/2026 : non repris.

## Mini – relevé du 30/11/2026 (marque hors classeur)

- Source : pages « Modèles & Prix » de mini.be (Cooper Electric, Aceman, Countryman Electric) : prix « À partir de » par finition et caractéristiques (puissance, 0→100, gamme WLTP, batterie, consommation). Pas de liste de prix PDF trouvée. type_source = page_modele.
- 33 finitions électriques (E, SE, John Cooper Works électriques, Countryman SE ALL4).
- 4 offres de **renting financier** (BMW Financial Services Belgium, 60 mois, 75 000 km, acompte et valeur résiduelle publiés, du 01/11 au 30/11/2026) : Cooper E 260 €, Aceman E 285 €, Aceman SE 310 €, Countryman E 335 € HTVA/mois. Calculées sur un « prix d'action » remisé ; OA = valeur résiduelle / prix d'action.

## Ford – relevé du 30/11/2026 (marque hors classeur)

- Sources : listes de prix PDF datées (page « Brochures & listes de prix ») : Puma Gen-E (FR, B26-P20, publication 16/07/2026) et Capri (NL, B26-P37, publication 14/10/2026). date_tarif = date de publication ; la « gate release » est notée en remarque.
- 14 finitions : Puma Gen-E (Self, Premium, Black Edition, BlueCruise Edition) ; Capri (Style, Select, Business Edition, Premium, Collection × 58 kWh RWD / 79 kWh RWD / 77 kWh AWD).
- Capri : autonomies WLTP « en cours d'homologation, indicatives » selon Ford ; Business Edition et Collection « TBC ».
- **Explorer électrique et Mustang Mach-E : prix non relevés.** Chrome a bloqué les téléchargements automatiques suivants sur ford.be (après le premier), et le terminal est freiné par la protection anti-robot du site. Le visualiseur PDF de Chrome n'est pas lisible par l'extension. Les configurateurs n'affichent que des « prix nets » promotionnels. À reprendre en autorisant les téléchargements automatiques pour fr.ford.be / nl.ford.be dans Chrome.
- 5 offres de **renting financier** (Ford Lease / Axus, 60 mois, OA 20 %, acompte HTVA publié) : Puma Gen-E 239 €, Explorer Collection 305 €, Capri Premium 309 €, Mach-E Base 395 €, Mach-E Premium 439 € HTVA/mois. Validité affichée « jusqu'au 31/10/2026 » (offres encore en ligne au 30/11/2026, donc marquées expirées).

## Opel – relevé du 30/11/2026 (marque hors classeur)

- Pas de liste de prix PDF publiée sur opel.be. Source : configurateur (`/fr/omni/configurateur/`, filtre carburant « Électrique ») : prix « À partir de » TVAC par finition. Ces prix sont valables jusqu'à fin de mois et peuvent intégrer des remises : il n'existe pas de « prix catalogue » distinct publié (signalé en remarque). La prime de reprise de 2 000 € n'est pas déduite.
- 22 lignes : Corsa Electric (Edition 136/156 ch, YES, GS, Ultimate, GSe), Frontera Electric (44 / 54 kWh), Mokka Electric (Edition, GS, Ultimate, GSe), Astra et Astra Sports Tourer Electric (Edition, GS, Ultimate), Grandland Electric (73 kWh GS, Business Ultimate ; 97 kWh Long Range). Quand la finition ne précise pas le moteur, motorisation = « Electric (à partir de) ».
- Caractéristiques : autonomie et consommation WLTP des cartes Moteur. Batterie affichée seulement pour certaines motorisations. Autonomie du Grandland 73 kWh non affichée.
- 5 offres de **renting financier** (Stellantis Financial Services, 60 mois, 100 000 km, 1er loyer majoré optionnel, option d'achat publiée, du 01/11 au 30/11/2026) : Corsa 279 €, Frontera 239 €, Astra 349 €, Astra ST 359 €, Grandland 399 € HTVA/mois. La page « Mokka électrique » affiche une offre thermique : non reprise.
- Le configurateur s'ouvre dans un nouvel onglet hors du groupe de travail : un onglet Opel peut rester ouvert dans Chrome (je n'ai pas pu le fermer).

## Citroën – relevé du 30/11/2026 (marque hors classeur)

- ë-C3 : liste de prix PDF datée (tarif Belgique AM40 du 01/09/2026, `sources/citroen_e-c3_2026-09-01.pdf`), TVAC et HTVA.
- ë-C3 Aircross, ë-C4, ë-C4 X, ë-C5 Aircross : les tarifs PDF existent (ë-C3 Aircross 01/09/2026, C5 Aircross 19/10/2026) mais Chrome n'autorise qu'un téléchargement automatique par site (le serveur refuse curl : 403). Prix relevés dans le configurateur (filtre Électrique), « À partir de » par finition. Ils concordent avec le tarif PDF quand je pouvais comparer (ë-C3 Aircross YOU 26 690 €).
- 26 lignes de prix. Pour plusieurs finitions, seul le moteur le moins cher est affiché.
- 4 offres de **renting financier** (Stellantis Financial Services, 60 mois, 100 000 km, du 01/11 au 30/11/2026) : ë-C3 Outdoor 259 €, ë-C3 Aircross Outdoor 279 €, ë-C5 Aircross YOU 299 €, ë-C5 Aircross Emeraude 379 € HTVA/mois.

## Fiat – relevé du 30/11/2026 (marque hors classeur)

- Pas de liste de prix PDF. Source : configurateur (`/fr/omni/configurateur/`) : prix « À partir de » TVAC par finition. Grande Panda Électrique (POP, ICON, LA PRIMA ; 318 ou 392 km) et 600e (POP, ICON, BUSINESS, LA PRIMA, SPORT ; 156 ch, 405 km).
- 500e : le configurateur renvoie une page d'erreur. Seul le prix « À partir de 23.890 € sans options » de la page modèle est repris. Autonomie non relevée. Topolino (quadricycle) exclu.
- 2 offres de **renting financier** (Stellantis Financial Services Belux, 60 mois, 100 000 km, du 01/11 au 30/11/2026) : Grande Panda-e La Prima 239 €, 500e La Prima 299 € HTVA/mois.

## Jeep – relevé du 30/11/2026 (marque hors classeur)

- Compass Full Electric : liste de prix PDF « valables à partir du 01/07/2026 » (`sources/jeep_compass_2026-07.pdf`), 213 ch, Long Range 231 ch, 4xe 375 ch AWD, avec l'autonomie WLTP. Les colonnes de prix de la 4xe ne sont pas toutes remplies : lues comme Upland 52 650 € et Overland 56 150 €.
- Avenger Electric : configurateur (prix « À partir de » par finition). La liste PDF Avenger existe (juillet 2026) mais Chrome n'autorise qu'un téléchargement par site, et le serveur refuse curl (403).
- 3 offres de **renting financier** (Stellantis Financial Services, 60 mois, 100 000 km, du 01/11 au 30/11/2026) : Avenger Longitude 309 €, Compass First Edition 379 €, Compass 4xe Overland 479 € HTVA/mois.

## Alfa Romeo – relevé du 30/11/2026 (marque hors classeur)

- Junior Elettrica : configurateur (prix « À partir de » par finition : Junior, Sprint, Ti, Luna Rossa, Veloce ; 156 ch, 411 km WLTP). La liste PDF officielle (`/content/dam/alfa/be/fr/pricelists/junior/Junior.pdf`) existe, mais Chrome n'enregistre plus aucun téléchargement automatique et le serveur refuse curl. Veloce : motorisation et autonomie non détaillées.
- 1 offre de **renting financier** (Stellantis Financial Services) : Junior Elettrica 156 ch 54 kWh, 309 € HTVA/mois, 60 mois, 100 000 km, du 01/11 au 30/11/2026.
- Pas d'image officielle reprise (pas d'og:image).

## DS Automobiles – relevé du 30/11/2026 (marque hors classeur)

- Source : configurateur (`/fr/omni/configurateur/`, filtre Électrique) : prix « À partir de » par finition. DS 3 E-Tense (397 km), DS N°4 E-Tense 215 (450 km), DS N°7 E-Tense FWD 230 (autonomie non lue), DS N°8 FWD 230 (556 km) et Long Range 245 (757 km).
- 5 offres de **renting financier** (Stellantis Financial Services, 60 mois, 100 000 km, du 01/11 au 30/11/2026) : DS 3 E-Tense 389 €, N°4 E-Tense 369 €, N°7 E-Tense 339 / 359 / 459 € HTVA/mois.
- Pas d'image officielle reprise.

## Nissan – relevé du 30/11/2026 (marque hors classeur)

- Sources : fiches techniques PDF officielles (CDN Nissan, téléchargées dans `sources/`), qui contiennent le tableau « Prix conseillé » TVAc / hTVA : Leaf (novembre 2026), Ariya (avril 2026), Micra (janvier 2026). date_tarif = 1er du mois indiqué.
- 20 lignes : Leaf 52 / 75 kWh × Engage, Engage Plus, Advance, Evolve ; Ariya 63 / 87 kWh × Engage, Advance, Evolve, plus e-4ORCE Evolve+ ; Micra 40 kWh (Engage, Advance) et 52 kWh (Advance, Evolve).
- Ariya e-4ORCE Evolve+ : 57 900 € TVAc, moins cher que l'Evolve 87 kWh dans le PDF ; puissance 290 kW dans le tableau de prix mais 225 kW dans la fiche (Nismo 320 kW non tarifé). Repris tel quel, avec une remarque.
- 2 offres de **renting financier** (60 mois, du 01/11 au 30/11/2026) : Leaf Engage 52 kWh 219 € (OA 30 %, acompte 38 %) et Micra Engage 40 kWh 159 € (OA 35 %, acompte 32 %) HTVA/mois. L'organisme et le kilométrage ne sont pas précisés.

## Toyota – relevé du 30/11/2026 (marque hors classeur)

- Le site redirige vers nl.toyota.be. Les brochures et listes de prix sont « à demander » (formulaire) : non utilisées.
- Source : pages modèles, bloc « Vergelijk uitvoeringen en prijzen » (deux prix TVAC par finition : promotion puis catalogue ; je retiens le second comme prix catalogue et note la promotion en remarque). type_source = page_modele. Le moteur indiqué est celui proposé par défaut pour la finition.
- 14 finitions : bZ4X (Pure, Business, Executive, Style, Solar), bZ4X Touring (Business 2WD, Executive AWD), Urban Cruiser (49 / 61 kWh), C-HR+ (Dynamic, Business, Style AWD, Style Black AWD).
- Offres : aucune offre de renting financier publiée pour les modèles électriques. Les mentions « Financiële Renting » des pages concernent les utilitaires et le Land Cruiser.

## Lexus – relevé du 30/11/2026 (marque hors classeur)

- Le site redirige vers nl.lexus.be. Les modèles 100 % électriques sont RZ, ES et TZ.
- Relevé sommaire : prix « à partir de » par modèle, depuis le menu officiel (le 2e prix affiché, plus élevé, est retenu comme prix catalogue ; la promotion est en remarque). Le configurateur (Executive Line, etc.) demande trop d'étapes par finition dans le temps imparti : les finitions et l'autonomie par version (RZ jusqu'à 559 km) restent à compléter.
- Aucune offre de renting financier publiée relevée.

## Dacia – relevé du 30/11/2026 (marque hors classeur)

- Spring (seul modèle 100 % électrique) : configurateur (Expression 17 890 €, Journey 19 390 € TVAC ; electric 80, 27,5 kWh, 246 / 251 km). HTVA = « prix catalogue du véhicule » de l'offre pro (14 785 / 16 025 €), cohérent avec le TVAC.
- 2 offres de **renting financier** (offres.dacia.be/professionnels, 60 mois, OA 35 %, acompte optionnel 29 % / 26 %, du 01/11 au 30/11/2026) : Expression 129 €, Journey 149 € HTVA/mois.

## Alpine – relevé du 30/11/2026 (marque hors classeur)

- Site officiel belge fr.alpinecars.be (alpine-cars.com/fr-be ne répond pas). Configurateur de type Renault : « prix total » TVAC par finition et fiche moteur (puissance, 0→100, autonomie, batterie).
- A290 : GT, GT Collection (180 ch, 382–383 km), GT Performance, GT Performance Collection, GTS (220 ch, 365–367 km). A390 : GT (400 ch, 549 km), GTS (470 ch, 502 km), transmission intégrale.
- Offres : uniquement « demande d'offre pro » par formulaire (non utilisé). Aucune offre de renting financier publiée.

## Smart – relevé du 30/11/2026 (marque hors classeur)

- Relevé sommaire depuis be.smart.com : prix « À partir de » par modèle (#1 35 995 €, #3 40 155 €, #5 52 210 €). Les prix par finition (Pro, Pro+, Premium, Pulse, BRABUS) ne sont que dans le configurateur, non parcouru dans le temps imparti. #2 exclu (en cours d'homologation).
- Autonomie WLTP par ligne de finition (mentions légales) : #1 310 (Pro) / 420 (Pro+) / 440 (Premium) / 400 km (BRABUS, Pulse) ; #3 325 / 435 / 455 / 415 km. Seule la ligne d'entrée est reliée au prix. #5 : les mentions affichées reprennent celles du #1, donc non retenues.
- Aucune offre de renting financier publiée relevée (pages « for business » sans loyer).

## Porsche – relevé du 30/11/2026 (marque hors classeur)

- porsche.com/belgium n'affiche aucun prix sur les pages modèles. Prix relevés dans le configurateur officiel (configurator.porsche.com/fr-BE) : « Prix de base » TVAC (21 %), hors options, pour chaque variante électrique.
- 33 variantes : Taycan (berline, Sport Turismo, Cross Turismo), Macan Electric (5), Cayenne Electric et Cayenne Coupé Electric (3 + 3).
- Caractéristiques (puissance max., autonomie WLTP min–max, consommation, 0→100) relevées sur les pages « Modèles et configurateur » pour les berlines Taycan, Macan et Cayenne. Les Taycan Sport Turismo / Cross Turismo n'étaient pas affichées dans la liste (filtre), donc non reprises.
- Aucune offre de renting financier publiée.

## Zeekr – relevé du 30/11/2026 (marque hors classeur)

- Configurateur officiel shop.zeekr.eu/fr-BE : prix TVAC par version. 001 (Long Range RWD, Performance, Privilege, Sport Edition), 7X MY27 (Core, Long Range, Privilege), 7GT (Core, Long Range, Long Range Business Edition, Privilege), X (Long Range RWD, Privilege AWD). Le 9X est un « Super Hybrid » (hybride rechargeable), donc exclu ; l'ancien 7X n'est pas repris.
- L'autonomie n'est affichée que pour la version par défaut de chaque modèle (001 620 km, 7X 482 km, 7GT 519 km, X 405 km). Je l'ai rattachée à la version de base, avec une remarque.
- Offre « 7X Business Edition dès 539 €/mois pour professionnels » vue sur la page modèle : type de contrat et conditions non publiés sur la page, donc non reprise.

## Xpeng – relevé du 30/11/2026 (marque hors classeur)

- Configurateur officiel store.xpeng.com/be/nl-BE : prix TVAC et « Belangrijkste specificaties » par version (autonomie WLTP, puissance, batterie brute, consommation, 0→100, recharge DC).
- 11 versions : G6 (Standard Range, Long Range, AWD Performance), P7+ (RWD Long Range, AWD Performance), L03 (Standard, Long Range, AWD Performance, Performance Ultra), G9L 7 places (RWD Long Range Ultra, AWD Performance Ultra).
- G9 : le lien du configurateur renvoie vers la page d'accueil, donc non relevé. Aucune offre de renting financier publiée.

## Leapmotor – relevé du 30/11/2026 (marque hors classeur)

- Site officiel leapmotor.net/fr-be (distribution Stellantis). Pas de liste de prix publiée. Source : page « Offres pour les professionnels » (15 offres, dont 11 électriques). Pour chaque version : autonomie WLTP, prix TTC de l'offre (promotionnel, du 01/11 au 31/12/2026) et loyer HTVA en renting financier. type_source = page_offre.
- 11 versions : T03 ; B03X Life / Design ; B05 Life / Design ; B10 Life / Design ; C10 Life / Design (430, 460, 510 km).
- 11 offres de **renting financier** (159 à 369 € HTVA/mois). La durée, l'acompte, l'option d'achat et l'organisme ne figurent pas sur la page (mention générale « renting financier, usage professionnel, du 01/11 au 31/12/2026 »).

## Lynk & Co – relevé du 30/11/2026 (marque hors classeur)

- Seul modèle 100 % électrique : la 02 (les 01 et 08 sont hybrides rechargeables). Page modèle lynkco.com/fr-be : Core 37 495 € (435 km) et More 41 495 € (445 km). Prix barrés = offre d'automne, notée en remarque.
- Page « Business » sans loyer publié : aucune offre de renting relevée.

## Lotus – relevé du 30/11/2026 (marque hors classeur)

- Configurateur lotuscars.com/fr-BE : prix « À partir de » TVAC. Eletre électrique (600, 600 GT, 600 GT SE, 600 Sport SE, 900 Sport, 900 Sport Carbon ; les H550 / H1000 hybrides rechargeables sont exclues) et Emeya (600 GT à 900 Sport Carbon). Plusieurs prix de l'Eletre sont identiques à ceux de l'Emeya : repris tels qu'affichés, avec une remarque.
- Autonomie non affichée dans le configurateur. Transmission intégrale (bimoteur) pour toutes les versions.
- L'exemple de financement affiché est une « location avec option d'achat » pour particuliers : non repris (ce n'est pas un renting financier professionnel).

# Entretien, organismes et TCO – relevé du 30/11/2026

Sur demande de l'utilisateur, ce volet dépasse les sites des marques : sociétés de leasing, banques et plateformes. Recherches faites sans formulaire ni connexion.

## Formules d'entretien (`data/entretien.csv`)
- **Une seule grille publiée par kilométrage annuel : Kia EasyDrive EV / EasyDrive+ EV** (brochure PDF, `sources/kia_easydrive.pdf`). Tarifs TVAC pour tout le contrat, 15 000 / 20 000 / 25 000 km/an × 36 à 84 mois (25 000 km/an jusqu'à 72 mois). **Kia ne propose pas 5 000 et 10 000 km/an.**
- Hyundai Care / Care+ : prix indicatifs TVAC pour 5 ans / 75 000 km (= 15 000 km/an) par modèle électrique.
- Nissan : contrats de services 3 à 6 ans (paiement unique TVAC, kilométrage non précisé) pour Micra, Leaf, Ariya.
- Mercedes ServiceCare / CompleteCare : « à partir de » 21 / 26 € TVAC par mois, kilométrage non précisé.
- Volvo : entretien inclus 5 ans / 150 000 km sur les électriques (Care Offer ; source = extrait de recherche, page non vérifiée).
- Renault : contrat d'entretien « full pro » inclus dans les offres de renting financier pro.
- D'Ieteren weCare (VW, Audi, Škoda, Cupra), BMW / Mini Service Inclusive, Stellantis, Toyota, BYD, Tesla : **prix non publiés**. Ces lignes figurent avec leur contenu et la mention « non publié ».
- Aucune société de leasing ni banque ne publie de grille de prix par kilométrage : les offres en ligne sont à 10 000 km/an, entretien inclus dans le loyer (Ayvens, Arval, Polestar Leasing).

## Organismes (`data/organismes.csv`)
- Banques : KBC, Belfius, ING, BNP Paribas Fortis, Crelan, Beobank, Argenta / vdk / Keytrade. **Belfius est la seule à proposer un renting financier avec services (entretien de série)** ; les autres proposent l'entretien seulement via un leasing opérationnel (KBC Autolease, Athlon pour ING, Arval pour BNP Paribas Fortis), ou pas du tout. Aucun prix d'entretien n'est publié.
- Financières de marque : D'Ieteren (weCare), Toyota, Stellantis, Renault / Alpha Credit (entretien « full pro » inclus), BMW, Mercedes, Kia.
- Sociétés de leasing : Ayvens, Arval, Polestar Leasing, KBC Autolease, Belfius Car Lease, Athlon, Alphabet, Leasys. Offres chiffrées seulement en private lease (TVAC, 10 000 km/an).
- Aucune plateforme indépendante de renting financier trouvée en Belgique.
- BNP Paribas Fortis (erreur 503) et une partie des pages Polestar / Arval n'ont été lues qu'à travers les extraits de recherche : signalé en remarque.

## TCO1 / TCO2 / TCO3 et fiscalité (`data/tco_definitions.csv`, `data/fiscalite.csv`)
- Définitions de Fleet.be (13/02/2023), confirmées par Next Mobility :
  - TCO1 = loyer, entretien, pneus, taxes, assurance, énergie, TVA non récupérable et cotisation CO2 ;
  - TCO2 = TCO1 + impôt sur les dépenses non admises (y compris la part rejetée de l'ATN) ;
  - TCO3 = TCO2 − économie d'impôt.
  - Touring et Dragintra en donnent des variantes plus sommaires.
- Paramètres 2026 :
  - déductibilité 100 % pour une commande avant le 01/01/2027, puis 95 / 90 / 82,5 / 75 / 67,5 % ;
  - cotisation CO2 minimale 42,34 €/mois (ONSS, voiture achetée après le 30/06/2023) ;
  - ATN minimum 1 690 €/an, 4 % pour une électrique ;
  - TVA plafonnée à 50 % ;
  - taxe de circulation électrique : Wallonie 107,18 €, Bruxelles 107,18 € (source secondaire), Flandre 102,96 € pour les immatriculations 2026.
- Les pages de SPF Finances n'ont pas pu être ouvertes. Le taux ISOC de 25 % (taux réduit PME de 20 %) n'a pas été vérifié sur la page officielle et reste modifiable dans le calculateur.
- Le calculateur (onglet « TCO & entretien ») part de ces valeurs, toutes modifiables. Les hypothèses (taux, prix du kWh, pneus, assurance) sont signalées comme telles.

## ATN, fiscalité régionale et simulation pluriannuelle – 30/11/2026
- **ATN**, d'après les pages officielles du SPF Finances (page « voitures de société » et FAQ 2026) :
  - formule = valeur catalogue (TVAC, options comprises, sans remises) × 6/7 × 4 % (électrique) × coefficient d'âge (100 / 94 / 88 / 82 / 76 / 70 %) ;
  - minimum 1 690 €/an pour les revenus 2026 (2027 non publié : la valeur 2026 est réutilisée pour les années suivantes, ce qui est signalé dans l'app) ;
  - la contribution personnelle est déduite de l'ATN ;
  - côté employeur : 40 % de l'ATN rejeté si le carburant privé est payé, 17 % sinon (source secondaire). Assimiler l'électricité de recharge payée à domicile à du « carburant » n'est pas confirmé.
- **Fiscalité régionale** (`data/regions_fiscalite.csv`), voiture électrique :
  - **Bruxelles** : TMC forfaitaire 78,88 € hors leasing ; taxe annuelle 107,18 € (depuis le 01/07/2026).
  - **Flandre** : BIV forfaitaire 61,50 € ; taxe annuelle 107,16 € pour les immatriculations à partir de 2026 (avant 2026 : exemption) ; réforme annoncée au 01/01/2027.
  - **Wallonie** : TMC selon la formule MB × MMA/1 838 × C, entre 50 et 9 000 € (coefficient C non confirmé, car le dépliant SPW et le décret ne concordent pas) ; taxe annuelle 102,96 € (2025-26 ; montant 2026-27 non confirmé) ; éco-malus supprimé.
  - Le régime des sociétés de leasing reste partiellement non confirmé (Bruxelles, Wallonie, Flandre) ; c'est indiqué dans le tableau.
- **Simulation** : année par année pour 3, 4, 5 ou 6 ans (TCO1, TCO2, TCO3, ATN, impôt du conducteur estimé au taux marginal saisi), plus une comparaison des 4 durées (le loyer est recalculé au taux saisi, l'entretien est adapté à la durée quand un prix est publié).

## Améliorations « go tout implémenter » – 30/11/2026

**Corrections**
- **Lexus ES** : le prix relevé précédemment comme « ES électrique à partir de 61 125 € » était celui de l'**ES 300h hybride** (le menu Modellen classe l'ES en « Elektrisch »). Remplacé par les finitions électriques du sélecteur de versions (`/nieuwe-autos/es/grade-selector`) : 350e Executive 65 800 €, 350e Privilege 77 700 €, 500e Executive 70 900 € TVAC (prix catalogue ; prix « Black Deals » −5 000 € en remarque).
- Paramètres fiscaux : le site arrondissait les valeurs à 2 décimales (tarif CREG 0,3225 → 0,32) ; corrigé (4 décimales).

**Prix par finition**
- Lexus RZ : 5 finitions (350e Executive/Privilege, 500e Executive/Privilege, 550e F Sport) avec autonomie, consommation, AC 22 kW et 10-80 % en 28 min. Lexus TZ : pas encore de sélecteur de finitions → prix « à partir de » conservé.
- Smart : 16 finitions via le configurateur (`/fr/customizer/?pn18=…`) : #1 (Pure → BRABUS), #3 (Pro → BRABUS), #5 (Pro+ → BRABUS). **Nouveau modèle smart #2** (biplace, à partir de 19 990 €, 290 km, données d'homologation préliminaires) ; ses finitions (Pure, Pure+, Premium, Couture Edition) ne sont tarifées que via le formulaire de commande (non utilisé). Batterie et puissance non affichées par Smart.

**Offres**
- Lotus Eletre et Emeya : renting financier « à partir de 990 €/mois HTVA, 60 mois, 10 000 km/an », première facture majorée 20 346,36 € (Eletre) / 18 811,93 € (Emeya). Organisme et option d'achat non publiés ; les notes de bas de page ne correspondent pas aux en-têtes (Eletre : ancienne offre LOA particuliers CA Auto Bank échue le 30/09/2026 ; Emeya : premier loyer 19 200 €) → signalé en remarque.

**Caractéristiques techniques** (`data/caracteristiques.csv`)
- BMW (23 lignes, toutes les motorisations) : configurateur belge, panneau « Données techniques ».
- Mercedes (29) : tableaux techniques des listes de prix PDF ; VW (22) : pages « Caractéristiques techniques » de volkswagen.be ; Škoda (12) : pages modèles ; Audi/Cupra : puissance reprise du nom de motorisation du configurateur.
- Kia (20, listes de prix PDF), Polestar (12, pages spécifications fr-be), Peugeot (13, PDF de `sources/`), Renault (9), Hyundai (17 ; Ioniq 3/6/9 et Ioniq 6 N d'après les sites Hyundai Europe/Espagne, signalé en remarque).
- Zeekr (8 versions : tableaux « Comparer » des pages modèles) ; Lotus : autonomie maximale annoncée par gamme (600/900), pas par finition.
- **Non repris** : valeurs Volvo et Tesla trouvées seulement via des résumés de moteur de recherche (pages officielles bloquées pour les robots) → à relever dans Chrome lors de la prochaine mise à jour. Peugeot publie la recharge 20-80 % et Renault 15-80 % : non converties en 10-80 % (valeur publiée en remarque).
- Couverture : puissance 293/397 lignes, 0-100 265, consommation 256, AC 175, DC 173, temps 10-80 % 158.

**Recharge à domicile et budget mobilité** (`data/fiscalite.csv`)
- Forfait maximal de remboursement T4 2026 (circulaire 2026/C/86, base CREG) : Flandre 0,3225 €, Wallonie 0,3779 €, Bruxelles 0,3688 €/kWh TVAC ; le site prend la valeur de la région choisie. T1 2027 annoncé par la CREG (0,3616 / 0,4188 / 0,4136) mais pas encore confirmé par circulaire → non utilisé. Position ONSS après 2026 non confirmée.
- Budget mobilité 2026 : minimum 3 233 €, maximum 17 244 € (ONSS) et au plus 1/5 de la rémunération brute ; calcul forfaitaire AR 10/09/2023 (coût de leasing annuel employeur, ou valeur catalogue × 25 % + CO2). Le site affiche les deux méthodes.
- Électricité domestique remboursée = « carburant » pour la règle 40 %/17 % d'ATN rejeté : **non confirmé** par un texte officiel (paramètre laissé à 40 % modifiable).

**Images** : 31 images officielles ajoutées. Restent sans image propre au modèle : Škoda Peaq, Kia EV4 Fastback, Alfa Romeo Junior Elettrica, Lexus ES, Smart #1/#3/#5/#2, Porsche Taycan Cross Turismo, Cayenne Electric et Cayenne Coupé Electric, Leapmotor T03 (pages sans visuel spécifique ou visuels communs à plusieurs modèles).

**Toujours bloqué – action utilisateur requise**
- Listes de prix PDF Ford (Explorer, Mustang Mach-E), Citroën (ë-C3 Aircross, ë-C5 Aircross), Jeep Avenger, Alfa Romeo Junior : Chrome bloque les téléchargements automatiques répétés sur ces sites. Il faut autoriser les téléchargements automatiques pour fr.ford.be / nl.ford.be, citroen.be, jeep.be et alfaromeo.be (icône dans la barre d'adresse), puis relancer la collecte de ces marques.
- 16 lignes du classeur sans prix belge : motorisations non vendues ou non tarifées en Belgique (détail dans les sections de marque ci-dessus) — rien à ajouter tant que les marques ne les proposent pas.
- Autonomie non relevée : DS N°7 (FWD 230 ch), Opel Grandland 73 kWh, Zeekr 001 Sport Edition, Lotus Emeya 900.

## Reprise après autorisation des téléchargements – 30/11/2026

**Listes de prix PDF récupérées** (dans `sources/`, extraites avec `scripts/pdf_texte.py`) :
- **Alfa Romeo Junior** : « Tarifs & caractéristiques au 01.01.2026 » (`alfaromeo_junior_2026-11.pdf`). Elettrica 156 ch 54 kWh : Junior 38 700 €, Sprint 39 950 €, Ti 41 450 €, Sport Speciale 42 950 € ; **280 Veloce** 207 kW / 280 ch, 319–334 km : 47 700 € TVAC. Le configurateur (prix du mois, remises comprises) est noté en remarque ; la finition Luna Rossa, absente de la liste, reste au prix du configurateur.
- **Jeep Avenger** : liste juillet 2026 (MY27), prix au 01/07/2026 : Longitude 36 100 €, Altitude 38 200 €, 85th Anniversary 39 800 €, Summit 40 400 € TVAC ; batterie 54 kWh brute / 51 kWh nette, 389–400 km, chargeur 11 kW.
- **Citroën ë-C3 Aircross** (tarif AM40 du 01/09/2026) : Comfort Range 44 kWh YOU 26 980 € ; Extended Range 52,8 kWh YOU 29 980 €, PLUS 32 080 €, MAX 34 180 €. BUSINESS, COLLECTION et OUTDOOR, absents de ce tarif, restent au prix du configurateur.
- **Citroën ë-C5 Aircross** (tarif AM20 du 19/10/2026) : 11 lignes, Comfort Range 213 ch (73,7 kWh nets, 503–520 km) et **Long Range 231 ch** (96,9 kWh nets, 658–680 km, nouvelle motorisation) pour YOU, PLUS, BUSINESS, EMERAUDE, MAX et PRIME.
- **Ford Explorer** (B26-P36, publication 14/10/2026) : 10 lignes, de Style 58 kWh 43 750 € à Collection AWD 61 050 € TVAC. **Ford Mustang Mach-E** (B26-P18, publication 11/05/2026) : Base RWD 60 150 €, Premium RWD 67 550 €, Premium AWD 73 250 €, GT 82 220 € TVAC.
  - Le fichier Ford n'a pas pu être enregistré : Chrome l'ouvre dans la visionneuse PDF sans téléchargement. Les montants ont donc été lus dans la visionneuse officielle (zoom), et chaque ligne a été contrôlée par HTVA × 1,21 = TVAC (écart < 0,02 €).
  - Pour enregistrer les deux PDF : `fr.ford.be/content/dam/guxeu/be/fr_be/documents/pricelist/cars/new-electric-explorer/PL-ford-new_electric_explorer.pdf` et `…/mustang-mach-e/PL-Mustang_Mach_E.pdf`.

**Caractéristiques Volvo et Tesla** (relevées dans Chrome) :
- **Volvo** : 18 lignes, depuis les pages « Spécifications » de volvocars.com/fr-be (EX30, EX40, EC40, EX60, EX90, ES90) : autonomie combinée, consommation, puissance, 0-100, batterie nominale et temps 10-80 %. La puissance DC indiquée entre parenthèses est celle de la borne de test (ex. « DC 350 kW »), pas celle de la voiture : elle n'est pas reprise comme puissance max. EX30 Cross Country et EX60 Cross Country n'ont pas de page de spécifications sur le site belge.
- **Tesla** : les 8 lignes Model 3 et Model Y, depuis la section « Caractéristiques » des pages modèle fr_be : autonomie WLTP, 0-100, consommation officielle et Supercharge max. (175 kW pour les versions Standard, 250 kW pour les autres). Tesla ne publie pas la puissance moteur.

## Images des modèles – 30/11/2026

Objectif : une seule voiture par image, au format horizontal, de préférence détourée (rendu studio officiel).
- **64 images remplacées**, toutes issues des sites officiels belges : vignettes « gamme » ou menus (Škoda, Peugeot, Cupra, Renault, Toyota, Lexus, Alfa Romeo, Kia, MG en version détourée), configurateurs (Volkswagen, Volvo, Smart), vues latérales Porsche et fiches techniques Tesla.
- **Images manquantes trouvées** : Škoda Peaq, Porsche Taycan Cross Turismo, Cayenne Electric et Cayenne Coupé Electric, Lexus ES, Smart #1/#3/#5/#2, Alfa Romeo Junior Elettrica, Kia EV4 Fastback, Leapmotor T03. Tous les modèles ont désormais une image.
- **Images écartées** : intérieurs (Škoda), bandeaux de prix (VW), étiquettes énergie et planches (Peugeot), photos de groupe (Tesla), détails (prise de recharge Zeekr X), silhouettes (Lotus), images carrées (Mini, Lotus), liens cassés (Volvo EX30/EX90/ES90).
- Sur le site, l'image est désormais affichée en entier (`object-fit: contain`) sur fond clair, dans un cadre 16/9 identique pour tous les modèles.
- Restent des photos d'ambiance, montrant toutefois une seule voiture à l'horizontale : Mini, Lotus, MG IM5/IM6, BYD, Xpeng, Hyundai et Audi. Ces marques ne publient pas de rendu détouré accessible sans configurateur.
- Les URL VW (rendus du configurateur) sont longues et pourraient changer à un nouveau millésime : le contrôle hebdomadaire des liens les signalera.

## Audi : caractéristiques et comparateur de financement – 30/11/2026

- **Audi** : les 32 lignes du classeur sont complétées depuis le configurateur belge (fiches motorisation et panneau « Données techniques », une motorisation à la fois) : puissance, recharge max. AC/HPC, temps 10-80 %, 0-100 et consommation. Pour les e-tron GT, la puissance retenue est la « puissance moteur électrique max. », hors mode launch control.
- Couverture des caractéristiques : puissance 328, consommation 323, 0-100 323, DC 213, temps 10-80 % 208 lignes sur 424.
- **Comparateur des formules de financement** (onglet TCO) : renting financier, leasing opérationnel (loyer de devis ou offre publiée), crédit et achat comptant, sur la même base de frais. Les intérêts de crédit sont déductibles à 100 % (hors frais de voiture limités), selon Ayvens (https://www.ayvens.com/fr-be/leasing/fiscalite/).

## Guide, tests et alertes – 30/11/2026

- Onglet **Guide** (FR et NL) :
  - formules de financement et renting financier ;
  - avantages fiscaux, TCO, ATN (avec un tableau calculé) ;
  - optimisation, lecture d'une offre, check-list, fin de contrat ;
  - recharge (coût pour 100 km), exemple chiffré, FAQ du dirigeant, électrique ou thermique (calculateur), glossaire.
- **Paramètres ajoutés** à `data/fiscalite.csv` (sources officielles lues : loi du 18/12/2025 sur Justel, SPF Finances, ONSS) :
  - déductibilité thermique/hybride acquise en 2026 : 0 % ;
  - références CO2 de l'ATN 2026 : 70 g essence, 58 g diesel ;
  - cotisation CO2 : indexation 1,6291, multiplicateur ×4 en 2026 et ×5,5 dès 2027 ;
  - indemnité kilométrique : 0,4452 €/km au trimestre (T4 2026) ou 0,4761 €/km à l'année (07/2026–06/2027).
- **Non confirmé** :
  - déduction par la société d'une indemnité kilométrique pour une voiture privée thermique acquise en 2026 ;
  - mention expresse de l'ATN dans la base des cotisations INASTI ;
  - valeurs 2027 (références CO2, minimum ATN).
- **Tests automatiques** des calculs (14 tests), qui bloquent la publication en cas d'échec.
- **Historique, nouveautés et suivi** :
  - historique par modèle ;
  - flux Atom `flux.xml` ;
  - modèles suivis ;
  - vue flotte.

## Lot « 2, 3, données, décision, néerlandais » – 30/11/2026

- **Nouvelles listes de prix** : `scripts/surveiller_listes.py`, avec le contrôle du lundi.
  - Depuis GitHub, seules 3 listes sur 29 sont vérifiables (Nissan) : les autres sites bloquent les robots.
  - Les 26 autres sont contrôlées dans Chrome avec `--importer`.
  - Premier contrôle : **la liste Peugeot 2008 a été modifiée le 30/11/2026 à 13 h 14 (GMT)**, après notre relevé du 1er novembre ; elle est à relire lors de la mise à jour de décembre.
- **Dossier de décision** imprimable (onglet TCO) et lien « ✉ demander le prix » pour les formules d'entretien non publiées.
- **Caractéristiques complétées** :
  - Škoda (18 lignes, configurateur : kW, 0-100, consommation ; le temps « jusqu'à 80 % » est en remarque, car le niveau de départ n'est pas précisé) ;
  - listes PDF Alfa, Citroën, Ford, Jeep, Mercedes GLA et Nissan (24 lignes) ;
  - Toyota (10-80 % par modèle).
  - Non repris : le DC 30 kW de l'ë-C3 Urban Range, qui est une option payante.
- **Calculateurs** :
  - panneaux solaires et recharge remboursée par l'employeur : circulaire 2024/C/77, forfait CREG, compteur de classe B, ONSS jusqu'à fin 2026 ; aucun texte officiel sur le solaire ;
  - voiture de société ou rémunération du dirigeant : IPP 2026, INASTI 2026, taux réduit ISOC (minimum de rémunération et ATN ≤ 20 %, secondaire).
- **Bornes** : 17 offres publiées ajoutées (Kia/Pluginvest, Hyundai/Eneco, BMW, KBC Autolease/50five, Ayvens, Frank Energie). Écartés : la fourchette Easee (pays non confirmé) et l'ordre de grandeur Arval de 2024.
- **Repères publiés** :
  - assurance : aucune prime publiée ; taxe de 9,6 % depuis le 01/07/2026 et cotisation INAMI de 10 % ; le chiffre de « 24 % » n'est pas confirmé ;
  - pneus : packs Tesla et BMW ;
  - tarifs publics des cartes de recharge.
- **Version néerlandaise complète** du site (`/nl/`) : 850 textes fixes et 196 règles pour les textes générés. Les données restent dans la langue de la source.
- **Reste à faire** :
  - caractéristiques Porsche (DC, 10-80), MG, BYD, Lotus, Leapmotor, Cupra par version, Opel, Mini, Zeekr ;
  - prix des voitures en stock (« stock deals ») ;
  - Volvo DC max (non publié) ;
  - temps 10-80 % Tesla (non publié).

## Sociétés de leasing belges – 30/11/2026

Demande : relever les offres publiées par les sociétés de leasing connues en Belgique. Sources : sites belges officiels uniquement. Aucun formulaire envoyé, aucune connexion.

**Constat général** : les loueurs indépendants (Ayvens, Arval, Alphabet, Leasys, Athlon) ne publient **que du leasing opérationnel** tout compris, avec assurance, taxes, entretien et pneus. Aucun ne publie de loyer en **renting financier**.
- Le renting financier publié vient des captives des marques (D'Ieteren Lease, BMW FS, Mercedes FS, Stellantis FS, Alpha Credit/Mobilize, Toyota FS), déjà relevées marque par marque.
- Les banques (KBC, Belfius, ING, BNP Paribas Fortis, Crelan, Beobank) proposent le renting financier sur devis seulement.
- Les offres ajoutées sont toutes typées `leasing_operationnel`. Le comparateur de financement les utilise comme « loyer opérationnel publié ».

| Organisme | Lignes | Source | Conditions | Validité |
|---|---|---|---|---|
| Ayvens (Axus SA), ex-LeasePlan/ALD | 406 | catalogue Business Lease : API publique de la page `ayvens.com/api2/cars/queries/carCatalog`, 1 743 versions électriques, copie dans `sources/ayvens_business_ev_2026-11-30.tsv` | 72 mois, 10 000 km/an, sans acompte | relevé le 30/11/2026 ; prix garanti 30 jours sur devis |
| Arval Belgium SA | 17 | `arval.be` (offres PME) et campagne BNP Paribas Fortis | 60 mois, 10 000 km/an, avec ou sans prépaiement de 3 000 € | Autumn Deals du 14/09 au 18/12/2026 ; stock |
| Alphabet Belgium | 5 | page « stock & deals » (Black Friday) | 60 mois, 10 000 km/an, prix indicatifs | 23/11 – 06/12/2026 |
| Leasys Belgium | 25 | liste des offres `leasys.com/be/francais/offres` | 60 mois, 50 000 km au total, sans apport | non précisée (voir ci-dessous) |

**Ayvens**
- Pour chaque motorisation du classeur, je garde la version la moins chère (181 motorisations rattachées).
- Les autres versions des modèles du site sont regroupées par motorisation, sans `ligne_classeur` (225 lignes).
- Rattachement :
  - automatique, par nom du modèle, batterie, kW, transmission et codes (60/85/85x, 200/250/250+, P5/P8, xDrive40…), puis vérifié ligne par ligne ;
  - pour les versions Stellantis configurables, je me fonde sur la puissance en ch (e-3008 210 = 73 kWh, 230 = 97 kWh, 325 = Dual Motor ; e-208 136 = 50 kWh, 156 = 54 kWh) ;
  - les cas ambigus (Volvo « Single Motor », Inster Standard Range, ID.4 GTX…) ne sont pas rattachés.
- Non repris :
  - utilitaires et camionnettes ;
  - modèles absents du site : EQE SUV, XPENG G9, Geely, Suzuki, Mazda, Lancia, Abarth, Subaru, NIO, etc. (environ 100 versions).

**Arval**
- 6 lignes Autumn Deals Mercedes (GLA 200, GLB 200, C 300 4MATIC), avec et sans prépaiement.
- 6 lignes pour le canal BNP Paribas Fortis / Fintro, moins chères (GLA 495 €, GLB 519 €, C 569 € avec prépaiement), réservées aux clients professionnels de la banque.
- 5 véhicules électriques en stock.
- Petit écart : la page Autumn Deals affiche 534 € (GLB) et 584 € (C), la liste des offres 535 € et 585 €. Je retiens la liste.
- Exclus : Mercedes C 300 e Break (hybride rechargeable), Mitsubishi Grandis et Audi Q3 (thermiques).

**Alphabet**
- 5 voitures électriques. Le Ford Transit Custom (utilitaire) est exclu.
- Le CX-6e (Mazda) est hors du site, et le Countryman E n'est pas rattaché au classeur.

**Leasys**
- Validité **non affichée** sur la liste. La seule mention légale lisible (Leapmotor T03) indique « valable jusqu'au 31-08-2025 » : ces offres sont donc peut-être périmées et à confirmer par devis.
- La plupart des cartes n'ont pas de page détaillée.

**Rien à reprendre**
- **Athlon** : les « Lease Deals » électriques ne donnent qu'une remise supplémentaire (500 à 2 000 €), sans loyer, et ont expiré le 26/06/2026.
- **KBC Autolease, Belfius Car Lease/Auto Lease, ING Lease, Crelan, Beobank** : aucun loyer publié par modèle, seulement des formules sur devis.
- **D'Ieteren Lease** : pas de site d'offres propre ; ses loyers (renting financier et « Location Long Terme ») sont publiés sur les pages Business de VW, Audi, Škoda et Cupra, déjà dans le fichier.
- **Toyota FS** : la liste des offres professionnelles (bZ4X 359 €, Urban Cruiser 309 €, C-HR+ 329 €, bZ4X Touring 409 €, « valable du 01.11.2026 au 30.11.2026 ») contredit les fiches (319, 319, 399, 499 €) et les mentions légales (renting financier, offre valable jusqu'au 31/07/2026). Rien n'est repris à cause de ces contradictions ; à relire à la mise à jour de décembre.

## Mise à jour du 01/12/2026 (partielle)

Archivage : `output/historique/2026-12-01/` (état au 30/11/2026).

**Fait**
- **Ayvens** (Business Lease, leasing opérationnel) : catalogue repris par l'API publique de la page (`sources/ayvens_business_ev_2026-12-01.tsv`, 1 814 versions électriques). 417 lignes (186 motorisations du classeur, 231 groupes hors classeur) au lieu de 406 ; 292 loyers ont changé depuis le 30/11 (fin des promotions de novembre pour l'essentiel). Ayvens ne publie pas de date de fin : `validite` est désormais vide (avant : « relevé le … », lu à tort comme date de fin) ; la date du relevé reste dans `remarque`.
- **Audi** (Corporate Editions, Location Long Terme) : loyers inchangés (Q4 539 €, Q6 609 €, A6 Avant 635 €, A6 Sportback 629 €, e-tron GT 1 215 €), toujours sans durée, km ni validité publiés.

**Pas encore mis à jour le 01/12 au matin** (les offres de novembre sont toujours affichées) :
- **Volkswagen** : mêmes loyers (ID. Polo 219 € renting, 319 € LLT), mentions légales « du 01/11/2026 au 30/11/2026 ».
- **BMW** : « Action valable du 01/09/2026 jusqu'au 30/11/2026 inclus ».
- **Mercedes-Benz** : page Star Days encore datée du 14/09 au 31/10/2026.
Ces offres restent dans le fichier avec leur validité d'origine : le site les marque expirées et les masque par défaut.

**Interrompu** : l'extension Claude in Chrome s'est déconnectée pendant le tour des pages d'offres. Le domaine `fr.skoda.be` est refusé par l'extension (autorisation de site à donner). Reste à faire, de préférence dans quelques jours, quand les marques auront publié leurs offres de décembre : toutes les pages d'offres des marques, Arval, Alphabet, Leasys, les offres pro Toyota (contradictions de novembre) et la relecture de la liste Peugeot 2008.

**Version néerlandaise** : les textes libres des données (remarques, conditions, formules d'entretien, paramètres fiscaux, régions, définitions TCO) sont maintenant traduits via `data/traductions_nl.json` (759 textes) ; les noms de versions le sont à l'affichage par des règles. Les citations « … » des sources restent dans leur langue.

## Mise à jour du 01/12/2026 – suite (après-midi)

Plusieurs marques ont ouvert leurs **conditions Salon** (Brussels Motor Show) dès le 1er décembre.

| Marque | Résultat | Validité | Source |
|---|---|---|---|
| **BMW** | 22 offres de renting financier (i3, i5 Berline et Touring, i7, iX1, iX2, iX3, iX4, iX5), 60 mois, 75 000 km max, entretien et réparation inclus ; remplacent les 18 offres « Offres Exclusives » expirées le 30/11 | 01/12/2026 – 31/01/2027 | `bmw.be/fr/Shop-Online/conditions-salon-2027-professional.html` |
| **Mercedes-Benz** | 9 offres de renting financier (GLA 339 €, C 200 359 €, GLC 449 €, CLA 349 €, CLA SB 359 €, GLB 369 €, EQS 729 €, AMG GT 53 4 portes 929 €, AMG GT 53 SUV 919 €), 60 mois, loyer prépayé 25 % + TVA, offre d'achat 35 % + TVA, loyer financier seul ; remplacent les offres Star Days (expirées le 31/10). Acompte = 25 % du prix action (calculé) ; km non précisé. La C 200 electric n'est pas dans le classeur | 01/12/2026 – 01/02/2027 | `mercedes-benz.be/fr/passengercars/campaigns/bms-2027/professional.html` |
| **Mini** | 10 offres de renting financier (Cooper E/SE/JCW, Aceman E/SE/JCW, Countryman E/SE ALL4/Untamed), 60 mois, 75 000 km max, entretien et réparation inclus (mention vérifiée sur chaque offre) ; Cooper E 249 € au lieu de 260 € | 01/12/2026 – 28/02/2027 | pages « offers » de chaque modèle |
| **Renault** | 9 offres reconduites à l'identique | 01/12/2026 – 31/12/2026 | `offres.renault.be/vehicules-de-societe/…` |
| **Polestar** | Polestar Lease : loyers inchangés (2 : 469 €, 3 : 669 €, 4 SUV : 499 €, 4 Coupé : 535 €) | P2 jusqu'au 10/12/2026 ; P3 et P4 jusqu'au 31/12/2026 | pages Business |
| **Nissan** | Leaf : 219 €, acompte 36 % (38 % en novembre) ; Micra : plus d'offre de renting (seulement une offre particuliers) | Leaf 01/12/2026 – 31/01/2027 | fiches modèle |
| **Toyota** | 4 offres de renting financier ajoutées (bZ4X 359 €, Urban Cruiser 309 €, C-HR+ 329 €, bZ4X Touring 409 €) : la liste et les fiches concordent désormais. Réserve : les mentions légales des fiches indiquent toujours « valable jusqu'au 31/07/2026 » ; la validité retenue est celle de la liste (signalé dans `remarque`) | 01/12/2026 – 31/12/2026 | `fr.toyota.be/professionnels/vehicules/offres-pro` |
| **Arval** | Liste inchangée (Autumn Deals Mercedes jusqu'au 18/12, véhicules de stock) | — | |
| **Alphabet** | Black Friday inchangé (jusqu'au 06/12) | — | |
| **Leasys** | Premiers loyers identiques (T03 259 €, B03X 388 €), validité toujours non affichée | — | |
| **Peugeot (prix)** | Liste 2008 « Tarif applicable au 1/12/2026 » (`sources/peugeot_2008_2026-11-30.pdf`) : e-2008 Style 40 920 € (+170), Business 41 740 € (+190), Allure Plus 43 180 € (+330), GT Plus 45 280 € (+330) TVAC ; HTVA lus dans la liste. Les autres listes Peugeot n'ont pas changé (contrôle des en-têtes dans Chrome) | | |

**Toujours aux conditions de novembre (relu le 01/12)** : Volkswagen (mentions « du 01/11/2026 au 30/11/2026 », y compris via `offers.volkswagen.be`), Peugeot (offres « du 01-11-2026 au 30-11-2026 »), BYD (« du 01/11/2026 au 31/11/2026 »), Ford (« jusqu'au 31/10/2026 »), Audi (sans date).

**Non relus** :
- Kia : la page des offres pro affiche « Nous mettons actuellement les prix promotionnels de nos modèles à jour ».
- Fiat : page figée (rendu bloqué) ; Citroën, Jeep, Alfa Romeo, DS non ouverts (même financier que Peugeot, pas encore à jour chez Peugeot).
- Domaines refusés par l'extension Chrome : `opel.be`, `offres.dacia.be`, `cross.skoda-auto.com` (redirection de `fr.skoda.be`).
- Tesla : pas de date de validité ; le configurateur demanderait un reparamétrage par version.
- Cupra (jusqu'au 07/12) et Leapmotor (jusqu'au 31/12) : encore valables.

**Correction** : une date de relevé dans `validite` (« relevé le … », « liste consultée le … ») n'est plus lue comme une date de fin (`build_site.py`, `maj_prix.py`) ; les offres de stock Arval et les offres Leasys ne passent donc plus à tort en « expirées ».

Listes de prix : `surveiller_listes.py --maj` exécuté ; aucune nouvelle liste Mercedes pour les électriques sur la page des tarifs.

## Mise à jour du 01/12/2026 – suite (16 h)

- **Kia** (site pro de nouveau en ligne) : les 27 offres de renting (Alpha Credit) sont identiques à novembre, désormais « valable jusqu'au 31/12/2026 ». Les loyers Kia Lease (leasing opérationnel) sont aussi inchangés.
- **Dacia** (domaine désormais autorisé) : Spring Expression 129 € et Journey 149 €, inchangées, « du 01/12/2026 au 31/12/2026 » ; prêteur nommé dans la mention : Alpha Credit S.A. (ajouté).
- **Toujours aux conditions de novembre** : Volkswagen, Škoda (D'Ieteren : « du 01/11/2026 au 30/11/2026 »), BYD (« du 01/11/2026 au 31/11/2026 »), Ford (« jusqu'au 31/10/2026 »).
- **Stellantis** (Peugeot, Opel, Jeep) : pages des offres affichées vides dans Chrome cet après-midi, même après plusieurs chargements ; non relues.

## Voitures électriques d'occasion en renting financier – 01/12/2026

Demande : vérifier si le programme d'occasion de BMW est compatible avec un renting financier, puis faire de même pour les autres marques et les sociétés de leasing, et le montrer sur le site. Sources : sites officiels belges uniquement ; aucune demande d'offre envoyée. Données : `data/occasions.csv` (une ligne par programme, avec citation et source).

**Renting financier sur occasion confirmé par la page officielle**
- **BMW Premium Selection** : tableau BMW Financial Services pour professionnels, colonne Renting financier « Pour les véhicules neufs et d'occasion » (valeur résiduelle ≥ 16 %) ; le leasing opérationnel est « uniquement pour véhicules neufs ». 776 BMW électriques d'occasion en stock le 01/12/2026 ; certaines annonces affichent un « exemple de location pour les professionnels » (60 mois, 15 000 km/an), dont la formule exacte n'a pas pu être lue.
- **My Way (D'Ieteren : Volkswagen, Škoda, Cupra)** : page « Renting financier » : véhicule de moins de 30 mois, 75 000 km max, premier loyer majoré de 16 à 20 % du prix catalogue. La garantie My Way exclut la batterie.
- **Audi Approved :plus** : page « Financement … pour professionnels », bloc Renting financier (conditions non chiffrées).
- **Mercedes-Benz Certified** : page Leasing & financement : « Renting », professionnels, 24 à 60 mois, premier loyer majoré facultatif de 35 % au plus.
- **Nissan Intelligent Choice** : « Le leasing peut également se faire sur les VO < 5 ans » (renting et leasing financier) ; durée max 60 mois (< 2 ans) ou 84 mois moins l'âge.

**Leasing financier seulement** (option d'achat ≤ 15 % ou non précisée) : Toyota Approved Used (24 à 60 mois), KBC Lease (valeur résiduelle 4 % par défaut), Belfius Lease. Crelan (EB-Lease) et Beobank acceptent l'occasion en renting financier sur devis.

**Non indiqué** (la page officielle ne le dit pas) : Mini (la page pro ne parle pas de l'occasion, contrairement à BMW), Porsche, Polestar, Volvo (financement ballon et classique seulement), Tesla (prix comptant), Stellantis/Spoticar, Renault/Dacia/Alpine (Renew), Kia, Lexus, Ford. Pas de programme belge trouvé : Hyundai, MG, smart, BYD.

**Sociétés de leasing** : Ayvens (Re-lease) et Arval (Re-lease / AutoSelect) louent des occasions, mais en **leasing opérationnel** seulement ; Alphabet vend ; Athlon et Leasys : rien en Belgique. BNP Paribas Fortis : site en maintenance, mention « neufs et d'occasion » vue seulement dans un extrait de moteur de recherche, à relire.

**Site** : section « Voitures électriques d'occasion en renting financier » (onglet Renting) ; badge « Occasion en renting possible » sur les cartes et filtre correspondant (onglet Voitures) ; bloc « Occasion » dans chaque fiche modèle, avec le lien vers le stock électrique officiel. Les loyers d'occasion ne sont pas repris un par un : le stock change chaque jour et aucun programme ne publie de loyer de renting financier par véhicule.

## Occasions : marques complétées, liste des annonces, règle fiscale – 01/12/2026

- **Marques complétées** (absentes du premier tableau) : Leapmotor (occasions via Spoticar, financement « indisponible » sur les annonces), Lotus, Lynk & Co, Xpeng, Zeekr (aucun programme d'occasion belge). Les 35 marques du site sont désormais couvertes dans `data/occasions.csv`.
- **Onglet « Occasions »** : liste des annonces électriques des programmes où le renting financier est proposé, avec lien vers chaque annonce (`scripts/occasions_stock.py` → `data/occasions_stock.csv`) :
  - My Way (D'Ieteren, recherche GraphQL de la page, filtre électrique) : 803 voitures, dont les Audi Approved :plus ; renting « possible » si moins de 30 mois et 75 000 km (672 voitures) ;
  - Mercedes-Benz Certified (liste publique filtrée « Electrique ») : 242 voitures ; renting publié sans limite d'âge → « possible (à confirmer) » ;
  - Nissan Intelligent Choice : 4 voitures (utilitaire exclu) ; renting si moins de 5 ans ;
  - BMW Premium Selection : relevé dans Chrome modèle par modèle (filtre `MARKETING_MODEL_RANGE`, `scripts/occasions_bmw.js`) : 773 voitures sur 778 annoncées (5 hors des gammes i/iX relevées) ; renting financier BMW FS « pour les véhicules neufs et d'occasion », sans limite publiée → « possible (à confirmer) ». Les véhicules de démonstration n'affichent pas de kilométrage.
  Total : 1 822 voitures, dont 674 dans les conditions publiées (My Way, Nissan) et 1 015 dans un programme sans limite publiée (BMW, Mercedes).
  La mensualité affichée par Mercedes est un crédit ballon pour particuliers : non reprise.
- **Question : une occasion ancienne garde-t-elle les anciennes règles ?** Non. Art. 66, § 1er CIR 92 (Fisconetplus, version revenus 2027) : 100 % « s'il concerne un véhicule qui est acheté, pris en leasing ou en location avant le 1er janvier 2027 », 95 % en 2027 ; c'est la date d'acquisition par le contribuable qui compte, pas l'âge du véhicule. L'ATN reste calculé sur la valeur catalogue à neuf avec le coefficient d'âge. Régime de la marge : mention « Régime particulier – Biens d'occasion » (AR n° 53).
- Refus : l'appel direct à l'API de audiapprovedplus.be (adresse déduite, non publiée par la page) a été bloqué par le mode automatique ; inutile, ces voitures sont dans My Way (label `audi_approved_plus`).

## Occasions : toutes les électriques des programmes officiels et des sociétés de leasing – 01/12/2026

L'onglet « Occasions » liste maintenant 2 207 voitures électriques d'occasion (lien vers chaque annonce) :

| Source | Voitures | Financement proposé par le vendeur |
|---|---|---|
| My Way (D'Ieteren, dont Audi Approved :plus) | 803 | renting financier My Way (672 dans les conditions : < 30 mois, ≤ 75 000 km) |
| BMW Premium Selection | 773 | renting financier BMW FS, sans limite publiée |
| Mercedes-Benz Certified | 242 | renting pro, sans limite publiée |
| Spoticar (Stellantis, Leapmotor…) | 109 sur 405 | vente (crédit) ; relevé partiel : 10 pages maximum par recherche, puis blocage |
| Renew (Renault, Dacia, Alpine, multimarque) | 79 | vente |
| Ayvens 2life Lease | 72 | location d'occasion, leasing opérationnel (loyer HTVA publié, 24 mois, 15 000 km/an) |
| Arval AutoSelect Re-lease | 60 | location d'occasion, leasing opérationnel (36 mois, 10 000 km/an) |
| Toyota Approved Used / Lexus Select | 39 / 7 | leasing financier Toyota FS (Toyota) / vente (Lexus) |
| KBC Autolease | 19 | vente (crédit KBC) |
| Nissan Intelligent Choice | 4 | renting si < 5 ans |

- **Financement bancaire** pour un indépendant ou une société : encadré dans l'onglet (Crelan EB-Lease « neuf ou d'occasion », Beobank, KBC Lease, Belfius Lease ; sur devis).
- **Non relevés** : Volvo Selekt (liste non chargée au-delà de 23 fiches), Tesla, Porsche, Polestar, Ford (sites qui bloquent les robots), Mini (redirige vers le neuf), Kia (recherche d'occasions retirée du site), Alphabet (vente par des partenaires tiers), Athlon et Leasys (rien en Belgique).
- Modules : `scripts/occasions_sources/` (ayvens, arval, kbc, renew, toyota, kia, spoticar). Toyota : requête de l'API appelée par la page (adresse lue dans la page). Arval : adresse de l'API lue dans `window.APP_CONFIG` de la page.

## Occasions : rafraîchissement BMW et Spoticar – 01/12/2026 (18 h 45)

- **BMW Premium Selection** : 770 voitures (773 à 16 h) ; 3 annonces retirées, aucune nouvelle, aucun prix modifié.
- **Spoticar** : le site renvoie 403 à toutes les requêtes du relevé (protection anti-robots déclenchée), y compris pour les filtres par catégorie ; relevé arrêté. Les 109 voitures relevées à 16 h restent affichées.

## Occasions : Volvo, Porsche, Polestar, Tesla ajoutés – 01/12/2026 (soir)

Relevés dans Chrome, une page toutes les 10 à 20 s (sites qui bloquent les robots) :
- **Volvo Selekt** : 248 électriques (filtre `fuel=Electric`, 11 pages) ; financement publié : crédit ballon ou classique seulement.
- **Porsche Finder** : 164 électriques (84 Taycan, 69 Macan Electric, 11 Cayenne Electric), dont 110 Porsche Approved.
- **Polestar Pre-owned** : 80 voitures (Polestar 2, 3, 4, 5) ; téléchargement bloqué par le site, lignes lues depuis la page.
- **Tesla** (occasion certifiée) : 5 voitures ; prix comptant seulement.
Ces programmes ne publient pas de renting financier sur occasion : financement bancaire possible (Crelan, Beobank, KBC Lease, Belfius Lease), sur devis.

Toujours non relevés : Ford (page vide), Mini (redirige vers le neuf), Kia (recherche retirée), Bravoauto (domaine non autorisé dans l'extension), Spoticar au-delà de 109 voitures (blocage « Access Denied »).

Total de l'onglet Occasions : 2 701 voitures électriques.
- **Bravoauto** (réseau d'occasions d'Inchcape, vers lequel renvoie bydauto.be ; domaine autorisé ensuite) : 31 électriques (16 BYD, 14 Lexus, 1 Toyota), filtre `fuel_type=ELECTRIQUE`. Mensualité affichée = crédit Alpha Credit pour particuliers, non reprise. Certaines Lexus RZ peuvent aussi figurer dans Lexus Select. Total : 2 732 voitures.

## Spoticar : nouvel essai lent – 01/12/2026 (nuit)

Une page toutes les 30 s environ, en navigation normale, découpée par catégorie (SUV : 132 électriques). Après 4 pages (accueil électrique, SUV pages 1 à 3), le site a de nouveau répondu « Access Denied ». Les 31 fiches lues figuraient déjà dans le relevé : toujours 109 voitures Spoticar retenues (sur 405). Relevé arrêté, conformément à la consigne en cas de blocage.

## Spoticar : abandonné – 01/12/2026

Décision de l'utilisateur après trois essais bloqués (« Access Denied »). Les 109 annonces Spoticar sont retirées de l'onglet Occasions : sans rafraîchissement possible, elles seraient vite périmées. Le lien vers le stock électrique Spoticar reste dans le tableau des programmes (onglet Renting). Module conservé, désactivé, sous `scripts/occasions_sources/_spoticar.py` (renommer en `spoticar.py` pour le réactiver). Liste des occasions : 2 623 voitures, 14 sources.

## Mise à jour du 03/12/2026

Archivage : `output/historique/2026-12-03/`. Relecture des marques restées aux conditions de novembre.

| Marque | Résultat | Validité |
|---|---|---|
| **Opel** | 5 offres de renting financier : loyers inchangés (Corsa 279 €, Frontera 239 €, Astra 349 €, Astra ST 359 €, Grandland 399 €) ; prix de vente, 1er loyer majoré et option d'achat légèrement revus (Corsa 23 117 € HTVA, 1er loyer 4 825,07 € ; Frontera 22 046 € ; Astra 30 536 € ; Astra ST 30 956 € ; Grandland 35 237 €) | 01/12/2026 – 31/12/2026 |
| **DS** | 5 offres électriques reconduites à l'identique ; **ajout DS N°8** : Pallas FWD 230 à 369 € (60 mois, 100 000 km, 1er loyer 8 516,40 €, OA 19 801,65 €, prix 42 582 € HTVA) et Etoile Long Range 245 « à partir de » 459 € (sa mention légale reprend celle de la Pallas : détails non publiés) | 01/12/2026 – 31/12/2026 |
| **Alfa Romeo** | Junior Elettrica 309 € reconduite à l'identique | 01/12/2026 – 31/12/2026 |
| **Škoda** | Peaq Corporate 60 à 395 € reconduite (offre en bas de la page d'accueil) | 01/12/2026 – 07/12/2026 |

**Toujours aux conditions de novembre le 03/12** (laissées telles quelles, marquées expirées sur le site) :
- Volkswagen : loyers et acomptes identiques ; la mention du renting financier dit toujours « du 01/11/2026 au 30/11/2026 », alors que l'offre d'achat pro de la même page est datée du 01/12 au 14/12.
- Peugeot et Citroën : « du 01-11-2026 au 30-11-2026 ».
- Jeep (Avenger) et Fiat (Grande Panda) : « du 01/11/2026 au 30/11/2026 ».
- BYD : « au 31/11/2026 ».
- Ford : « au 31/10/2026 », loyers inchangés.

Note technique : pour Opel, le HTML récupéré par `fetch` renvoie encore la version de novembre ; seule la page affichée donne les conditions de décembre. Les pages ont donc été ouvertes une à une.

Occasions (sources web) rafraîchies : 2 631 voitures (My Way 815, Mercedes 248, Arval 50, Ayvens 74, KBC 17…). Les sources relevées dans Chrome (BMW, Volvo, Porsche, Polestar, Tesla, Bravoauto) gardent le relevé du 01/12.

## Mise à jour du 04/12/2026

Archivage : `output/historique/2026-12-04/`. Relecture des pages d'offres restées aux conditions de novembre : **aucun changement**.
- Volkswagen : ID. Polo 219 €, acompte 5 260,36 €, mention du renting toujours « du 01/11/2026 au 30/11/2026 ».
- Peugeot, Citroën : « du 01-11-2026 au 30-11-2026 ».
- Jeep (Avenger 309 €), Fiat (Grande Panda 239 €) : « du 01/11/2026 au 30/11/2026 ».
- BYD : « au 31/11/2026 », mêmes loyers « à partir de ».
- Ford : « au 31/10/2026 », mêmes loyers (Puma Gen-E 239 €, Explorer 305 €, Capri 309 €, Mach-E 395 € et 439 €).
Encore valables : Cupra et Škoda (07/12), Alphabet (06/12), Arval (18/12), les autres marques jusqu'à fin décembre ou au-delà.

Occasions (sources web) rafraîchies : 2 646 voitures (My Way 814, Mercedes 252, Arval 60, Ayvens 76, KBC 17…). Les sources relevées dans Chrome gardent le relevé du 01/12.
