"""Bravoauto (réseau de vente d'occasions d'Inchcape, importateur de BYD, Lexus, Toyota… ; site vers lequel renvoie bydauto.be).

Relevé dans Chrome (MISE_A_JOUR.md, section 6 ter) : https://www.bravoauto.be/fr/cars/?make=&fuel_type=ELECTRIQUE
(96 voitures par page) ; lien /fr/car/?model=…&id=… et texte de chaque carte, enregistrés dans
sources/occasions/bravoauto_<AAAA-MM-JJ>.json ({"url", "texte"}).
La mensualité affichée est un crédit (Alpha Credit) pour particuliers : elle n'est pas reprise.
"""
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from occasions_stock import AUJ, nb  # noqa: E402

NOM = "bravoauto"
releve = None  # relevé dans Chrome
MARQUES = {"BYD": "BYD", "LEXUS": "Lexus", "TOYOTA": "Toyota", "KIA": "Kia", "HYUNDAI": "Hyundai", "MG": "MG", "VOLKSWAGEN": "Volkswagen",
           "AUDI": "Audi", "BMW": "BMW", "MINI": "Mini", "MERCEDES-BENZ": "Mercedes-Benz", "NISSAN": "Nissan", "RENAULT": "Renault",
           "DACIA": "Dacia", "SKODA": "Škoda", "SEAT": "Seat", "FORD": "Ford", "VOLVO": "Volvo", "SUZUKI": "Suzuki", "TESLA": "Tesla"}
UTILITAIRES = re.compile(r"\b(Van|Cargo|Proace|Transit|Kangoo|Fourgon|L\dH\d)\b", re.I)


def lignes(brut):
    L = []
    for v in brut:
        t = v["texte"]
        if "ELECTRIQUE" not in t:
            continue
        m = re.match(r"(\d{4}) (.+?) ([\d.]+) €", t)
        if not m:
            continue
        titre = m.group(2).strip()
        if UTILITAIRES.search(titre):
            continue
        mots = titre.split(" ")
        marque = MARQUES.get(mots[0].upper(), mots[0].title())
        reste = " ".join(mots[1:])
        tva = "récupérable" if "TVA déductible" in t else ""
        prix = nb(m.group(3))
        L.append({"source": NOM, "type_vendeur": "marque", "programme": "Bravoauto (Inchcape)", "marque": marque,
                  "modele": reste.split(" ")[0] if reste else "", "version": reste, "immatriculation": m.group(1),
                  "km": nb((re.search(r"([\d.]+) Km", t) or [None, ""])[1]), "prix_tvac": prix,
                  "prix_htva": round(prix / 1.21, 2) if prix and tva else None, "tva": tva,
                  "autonomie_km": None, "batterie_kwh": None, "kw": None, "garantie_mois": None,
                  "etat_batterie": (re.search(r"(\d+% SoH)", titre) or [None, ""])[1], "vendeur": "Bravoauto", "ville": "",
                  "renting": "aucun", "renting_motif": "Bravoauto affiche un crédit pour particuliers (Alpha Credit) ; renting ou leasing financier via une banque, sur devis",
                  "loyer_mois": None, "loyer_info": "", "url": v["url"] if v["url"].startswith("http") else "https://www.bravoauto.be" + v["url"],
                  "date_releve": AUJ.isoformat()})
    return L
