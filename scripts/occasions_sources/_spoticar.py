"""DÉSACTIVÉ le 01/12/2026 (le site bloque le relevé après quelques pages ; abandon décidé). Renommer en spoticar.py pour le réactiver.

Spoticar (label d'occasion Stellantis : Peugeot, Citroën, Opel, DS, Fiat, Jeep, Alfa Romeo, Leapmotor…).

Le site bloque les robots : le relevé se fait dans Chrome (MISE_A_JOUR.md, section 6 ter) depuis
https://www.spoticar.be/fr/voitures-occasion/electrique : pour chaque page
/fr/voitures-occasion?page=N&filters[0][energy]=electrique, texte et lien de chaque div.vehicle-card,
enregistrés dans sources/occasions/spoticar_<AAAA-MM-JJ>.json (liste de {"url", "texte"}).
"""
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from occasions_stock import AUJ, nb  # noqa: E402

NOM = "spoticar"
releve = None  # relevé dans Chrome
MARQUES = ["Alfa Romeo", "Peugeot", "Citroën", "Citroen", "Opel", "DS", "Fiat", "Abarth", "Jeep", "Lancia", "Leapmotor", "Dacia", "Renault",
           "Volkswagen", "Kia", "Hyundai", "Toyota", "Nissan", "MG", "BYD", "Tesla", "BMW", "Mini", "Mercedes-Benz", "Mercedes", "Audi", "Skoda", "Cupra", "Ford", "Volvo"]
UTILITAIRES = re.compile(r"\b(Fourgon|Van|Cargo|Ducato|Boxer|Jumper|Movano|Expert|Jumpy|Vivaro|Scudo|Doblo|Partner|Proace|Combo|Berlingo|Rifter Van|L\dH\d|LH\d|Maxi|Châssis|Plateau|eDeliver|Deliver)\b", re.I)


def lignes(brut):
    L = []
    for v in brut:
        t = v["texte"]
        m = re.search(r"Garantie Spoticar (\w+) (\d+) mois (.+?) ([\d ]+) km Electrique (\d\d)-(\d{4})", t)
        if not m:
            continue
        titre = m.group(3).strip()
        if UTILITAIRES.search(titre):
            continue
        marque = next((x for x in MARQUES if titre.lower().startswith(x.lower() + " ")), titre.split(" ")[0])
        reste = titre[len(marque):].strip()
        marque = {"Citroen": "Citroën", "Mercedes": "Mercedes-Benz", "Skoda": "Škoda"}.get(marque, marque)
        prix = nb((re.search(r"(\d{1,3}(?: \d{3})+|\d{4,6}) € (?:A partir de|$)", t[m.end():]) or [None, ""])[1])
        soh = (re.search(r"SOH (\d+) ?%", t) or [None, ""])[1]
        L.append({"source": NOM, "type_vendeur": "marque", "programme": "Spoticar", "marque": marque,
                  "modele": reste.split(" ")[0] if reste else "", "version": reste, "immatriculation": f"{m.group(6)}-{m.group(5)}",
                  "km": nb(m.group(4)), "prix_tvac": prix, "prix_htva": None, "tva": "",
                  "autonomie_km": None, "batterie_kwh": None, "kw": None, "garantie_mois": int(m.group(2)),
                  "etat_batterie": f"état de santé {soh} %" if soh else "", "vendeur": "", "ville": "",
                  "renting": "aucun", "renting_motif": "Spoticar ne publie pas de renting financier sur occasion (crédit, ou « financement indisponible »)",
                  "loyer_mois": None, "loyer_info": "", "url": "https://www.spoticar.be" + v["url"], "date_releve": v.get("date") or AUJ.isoformat()})
    return L
