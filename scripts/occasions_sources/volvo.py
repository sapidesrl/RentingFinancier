"""Volvo Selekt (occasions certifiées Volvo, Belgique).

Relevé dans Chrome (MISE_A_JOUR.md, section 6 ter) : https://selekt.volvocars.be/fr-be/store/all/vehicles?fuel=Electric,
bouton « Next result » page par page (12 s entre deux pages) ; texte de chaque article.vehicle-grid__object et lien
/fr-be/store/all/vehicles/<id>, enregistrés dans sources/occasions/volvo_<AAAA-MM-JJ>.json ({"url", "texte"}).
"""
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from occasions_stock import AUJ, nb  # noqa: E402

NOM = "volvo"
releve = None  # relevé dans Chrome


def lignes(brut):
    L = []
    for v in brut:
        t = re.sub(r"^\d+/\d+ ", "", v["texte"])
        if "Électrique" not in t:
            continue
        titre = (re.match(r"(.+?) Ajouter à la comparaison", t) or [None, t[:80]])[1].strip()
        modele = titre.split(" ")[0] + (" Recharge" if titre.split(" ")[1:2] == ["Recharge"] else "")
        version = re.sub(r"^\S+( Recharge)?\s*", "", titre)
        version = re.sub(r"^\d{5,}\s*\|\s*", "", version)  # numéro de stock
        prix = nb((re.search(r"Prix ([\d ]+) €", t) or [None, ""])[1])
        tva = "récupérable" if re.search(r"TVA d[ée]ductible", t, re.I) else ""
        im = re.search(r"1ère immatriculation (\d\d)/(\d\d)/(\d{4})", t)
        ch = nb((re.search(r"Puissance du moteur (\d+) ch", t) or [None, ""])[1])
        soh = (re.search(r"État de santé de la batterie (\d+) ?%", t) or [None, ""])[1]
        vendeur = (re.search(r"batterie \d+ ?% (.+)$", t) or re.search(r"Couleur .+? \d+ ?% (.+)$", t) or [None, ""])[1].strip()
        L.append({"source": NOM, "type_vendeur": "marque", "programme": "Volvo Selekt", "marque": "Volvo", "modele": modele, "version": version,
                  "immatriculation": f"{im.group(3)}-{im.group(2)}" if im else "", "km": nb((re.search(r"Kilométrage ([\d .]+) km", t) or [None, ""])[1]),
                  "prix_tvac": prix, "prix_htva": round(prix / 1.21, 2) if prix and tva else None, "tva": tva,
                  "autonomie_km": None, "batterie_kwh": None, "kw": round(ch / 1.36) if ch else None, "garantie_mois": 24,
                  "etat_batterie": f"état de santé {soh} %" if soh else "", "vendeur": vendeur, "ville": "",
                  "renting": "aucun", "renting_motif": "Volvo Selekt ne présente que le financement ballon et le financement classique (crédits) ; renting ou leasing financier via une banque, sur devis",
                  "loyer_mois": None, "loyer_info": "", "url": "https://selekt.volvocars.be" + v["url"], "date_releve": AUJ.isoformat()})
    return L
