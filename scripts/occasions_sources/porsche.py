"""Porsche Finder (Belgique) : Taycan, Macan Electric, Cayenne Electric d'occasion (Porsche Approved ou non labellisées).

finder.porsche.com limite les robots : relevé dans Chrome (MISE_A_JOUR.md, section 6 ter) sur
https://finder.porsche.com/be/fr-BE/search/<taycan|macan|cayenne>?model=<…>&condition=used&page=N (15 s entre deux pages),
cartes dont le texte contient « Électrique », enregistrées dans sources/occasions/porsche_<AAAA-MM-JJ>.json ({"url", "texte"}).
"""
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from occasions_stock import AUJ, nb  # noqa: E402

NOM = "porsche"
releve = None  # relevé dans Chrome


def lignes(brut):
    L = []
    for v in brut:
        t = v["texte"]
        if "Électrique" not in t:
            continue
        titre = (re.search(r"Porsche (.+?) Véhicule d[’']occasion", t) or [None, ""])[1].strip()
        modele = "Taycan" if titre.startswith("Taycan") else "Macan Electric" if titre.startswith("Macan") else "Cayenne Electric" if titre.startswith("Cayenne") else titre.split(" ")[0]
        approved = "Porsche Approved" in t
        km_im = re.search(r"Électrique ([\d ]+) km (\d\d)/(\d{4})", t)
        prix = nb((re.search(r"([\d ]+) € (?:TVA|Détails)", t) or re.search(r"([\d ]+) €", t) or [None, ""])[1])
        tva = "récupérable" if "TVA déductible" in t else ""
        L.append({"source": NOM, "type_vendeur": "marque", "programme": "Porsche Approved" if approved else "Porsche Finder (centre Porsche)",
                  "marque": "Porsche", "modele": modele, "version": titre, "immatriculation": f"{km_im.group(3)}-{km_im.group(2)}" if km_im else "",
                  "km": nb(km_im.group(1)) if km_im else None, "prix_tvac": prix, "prix_htva": round(prix / 1.21, 2) if prix and tva else None, "tva": tva,
                  "autonomie_km": nb((re.search(r"Autonomie combinée \(WLTP\): ([\d ]+) km", t) or [None, ""])[1]), "batterie_kwh": None,
                  "kw": nb((re.search(r"(\d+) kW /", t) or [None, ""])[1]), "garantie_mois": 12 if approved else None, "etat_batterie": "",
                  "vendeur": (re.search(r"Enregistrer (Porsche Centre .+?)$", t) or re.search(r"(Porsche Centre [^·]+?)(?: Consommation|$)", t) or [None, ""])[1].strip(),
                  "ville": "", "renting": "aucun",
                  "renting_motif": "Porsche Financial Services (D'Ieteren Lease) : renting financier publié sans mention de l'occasion ; à demander au centre Porsche ou à une banque",
                  "loyer_mois": None, "loyer_info": "", "url": "https://finder.porsche.com" + v["url"], "date_releve": AUJ.isoformat()})
    return L
