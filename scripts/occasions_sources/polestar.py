"""Polestar Pre-owned (Belgique).

Relevé dans Chrome (MISE_A_JOUR.md, section 6 ter) : https://www.polestar.com/fr-be/preowned-cars/search-result/polestar-{2,3,4,5}/
(bouton « Voir plus » jusqu'à la fin, 20 s entre deux pages). Chaque carte est réduite dans la page à
« url|gamme|modèle|moteur|lieu|km|MM.AAAA|prix|TVA déductible (1/0) », puis enregistrée dans
sources/occasions/polestar_<AAAA-MM-JJ>.json (liste de dicts : url, gamme, modele, moteur, lieu, km, immat, prix, tva).
Le site bloque les téléchargements : les lignes sont lues depuis la page.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from occasions_stock import AUJ  # noqa: E402

NOM = "polestar"
releve = None  # relevé dans Chrome


def lignes(brut):
    L = []
    for v in brut:
        mm, aaaa = (v.get("immat") or ".").split(".")
        prix = v.get("prix")
        modele = v["modele"].replace("coupé", "Coupé")
        L.append({"source": NOM, "type_vendeur": "marque", "programme": "Polestar Pre-owned", "marque": "Polestar",
                  "modele": modele, "version": f"{v['moteur']} ({v['gamme']})" if v["gamme"] != v["moteur"] else v["moteur"],
                  "immatriculation": f"{aaaa}-{mm}" if aaaa else "", "km": v.get("km"), "prix_tvac": prix,
                  "prix_htva": round(prix / 1.21, 2) if prix and v.get("tva") else None, "tva": "récupérable" if v.get("tva") else "",
                  "autonomie_km": None, "batterie_kwh": None, "kw": None, "garantie_mois": 24, "etat_batterie": "",
                  "vendeur": f"Polestar {v['lieu']}" if v.get("lieu") and v["lieu"] != "Belgium" else "Polestar", "ville": "" if v.get("lieu") == "Belgium" else v.get("lieu", ""),
                  "renting": "aucun", "renting_motif": "Polestar Pre-owned : « prêts et leasing », type non précisé ; financement bancaire possible sur devis",
                  "loyer_mois": None, "loyer_info": "", "url": "https://www.polestar.com" + v["url"], "date_releve": AUJ.isoformat()})
    return L
