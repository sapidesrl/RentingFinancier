@browser Lis CLAUDE.md, data/sites.md et data/a_chiffrer.csv, puis lance la collecte.

Objectif : pour chaque ligne de data/a_chiffrer.csv dont la colonne `besoin` vaut `prix_be+offre_renting`, trouver le prix catalogue belge de toutes les finitions sur le site officiel belge de la marque (liste de prix PDF en priorité, sinon configurateur). Pour toutes les marques, relever aussi les offres de loyer publiées (renting financier en priorité), sur les pages Business / Professionnels.

Déroulé :
1. Commence par Volkswagen. Quand la marque est terminée, remplis output/prix_be.csv, output/offres_renting.csv et output/journal.md, lance `python3 scripts/valider.py` et corrige ce qu'il signale.
2. Puis arrête-toi et montre-moi un résumé : lignes couvertes, sources utilisées (avec liens), ce qui manque, et 3 lignes de prix_be.csv pour que je vérifie le format.
3. Après mon accord, enchaîne les autres marques dans l'ordre de data/sites.md, avec valider.py après chacune, sans t'arrêter sauf CAPTCHA, connexion demandée ou blocage.
4. À la fin, lance `python3 scripts/export_classeur.py` et donne-moi le bilan par marque (lignes couvertes / à chiffrer, offres trouvées).

Rappels : sites officiels belges uniquement, aucun formulaire envoyé, aucune connexion, rien d'inventé (vide + raison dans le journal).
