"""Tesla : véhicules d'occasion certifiés (vente directe).

tesla.com refuse les robots : relevé dans Chrome (MISE_A_JOUR.md, section 6 ter) sur
https://www.tesla.com/fr_be/inventory/used/{m3,my,ms,mx} (20 s entre deux pages) : pour chaque article.vehicle-card,
le VIN (attribut data-id) et le texte, enregistrés dans sources/occasions/tesla_<AAAA-MM-JJ>.json.
Lien d'une annonce : https://www.tesla.com/fr_BE/<m3|my|ms|mx>/order/<VIN>.
"""
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from occasions_stock import AUJ, nb  # noqa: E402

NOM = "tesla"
releve = None  # relevé dans Chrome
CODES = {"Model 3": "m3", "Model Y": "my", "Model S": "ms", "Model X": "mx"}
MOIS = {"janv": 1, "févr": 2, "mars": 3, "avr": 4, "mai": 5, "juin": 6, "juil": 7, "août": 8, "sept": 9, "oct": 10, "nov": 11, "déc": 12}


def lignes(brut):
    L = []
    for v in brut:
        t = v["texte"]
        version = (re.search(r"maintenant à \S+ (.+?) [\d ]+ €", t) or re.search(r"^(.+?) [\d ]+ €", t) or [None, ""])[1].strip()
        prix = nb((re.search(r"([\d ]+) €", t) or [None, ""])[1])
        annee = (re.search(r"Certifié(?: remis en état)? de (\d{4})", t) or [None, ""])[1]
        im = re.search(r"Première immatriculation : \d+ (\w+)\.? (\d{4})", t)
        immat = f"{im.group(2)}-{MOIS.get(im.group(1)[:4].rstrip('.'), MOIS.get(im.group(1)[:3], 1)):02d}" if im else annee
        L.append({"source": NOM, "type_vendeur": "marque", "programme": "Tesla – occasion certifiée", "marque": "Tesla",
                  "modele": v["modele"], "version": version, "immatriculation": immat,
                  "km": nb((re.search(r"avec ([\d ]+) km", t) or [None, ""])[1]), "prix_tvac": prix,
                  "prix_htva": round(prix / 1.21, 2) if prix and "TVA récupérable" in t else None,
                  "tva": "récupérable" if "TVA récupérable" in t else "",
                  "autonomie_km": nb((re.search(r"([\d ]+) km autonomie", t) or [None, ""])[1]), "batterie_kwh": None, "kw": None,
                  "garantie_mois": 12, "etat_batterie": "", "vendeur": "Tesla",
                  "ville": (re.search(r"disponible dès maintenant à (\S+)", t) or [None, ""])[1],
                  "renting": "aucun", "renting_motif": "Tesla n'affiche qu'un prix comptant pour ses occasions ; financement bancaire possible sur devis",
                  "loyer_mois": None, "loyer_info": "", "url": f"https://www.tesla.com/fr_BE/{CODES.get(v['modele'], 'm3')}/order/{v['vin']}",
                  "date_releve": AUJ.isoformat()})
    return L
