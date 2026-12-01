"""Voitures électriques d'occasion : programmes officiels des marques et sociétés de leasing (onglet « Occasions »).

Usage :
  python3 scripts/occasions_stock.py            # relève My Way, Mercedes-Benz Certified et Nissan, importe le dernier relevé BMW
  python3 scripts/occasions_stock.py --sans-web # ne relève rien, reconstruit à partir des fichiers bruts déjà présents

Sortie : data/occasions_stock.csv (une ligne par voiture), lue par build_site.py (onglet « Occasions » du site).
Fichiers bruts datés : sources/occasions/<source>_<AAAA-MM-JJ>.json (hors git).

Sources (pages publiques des programmes, mêmes requêtes que la page elle-même) :
- My Way (D'Ieteren : VW, Audi Approved :plus, Cupra, Škoda…) : recherche de la page myway.be (GraphQL), filtre électrique ;
  renting financier My Way si véhicule de moins de 30 mois et 75 000 km au plus (conditions publiées).
- Mercedes-Benz Certified : liste certified.cars.mercedes-benz.be filtrée « Electrique » (pages HTML) ; renting pour professionnels publié.
- Nissan Intelligent Choice : liste usedcars.nissan.be « voiture électrique » ; renting / leasing financier si véhicule de moins de 5 ans.
- BMW Premium Selection : la recherche de bmw.be ne se lit que dans un navigateur ; le relevé est fait dans Chrome
  (MISE_A_JOUR.md, section 6 ter) et enregistré dans sources/occasions/bmw_<date>.json, importé ici.
- Modules de scripts/occasions_sources/ : ayvens (2life Lease), arval (AutoSelect Re-lease), kbc (KBC Autolease, vente),
  renew (Renault / Dacia / Alpine…), toyota (Toyota Approved Used, Lexus Select), kia (recherche retirée du site),
  spoticar (Stellantis ; relevé dans Chrome, le site bloque les robots).
Option : noms de sources après la commande pour ne relever qu'elles (ex. python3 scripts/occasions_stock.py ayvens arval).
"""
import csv
import html
import json
import re
import sys
import time
import urllib.request
from datetime import date
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
BRUT = RACINE / "sources" / "occasions"
SORTIE = RACINE / "data" / "occasions_stock.csv"
UA = "Mozilla/5.0 (compatible; comparatif-ve-occasions/1.0)"
AUJ = date.today()
# renting (financement proposé par le vendeur ou son programme) :
#   « oui » = renting financier du programme, conditions publiées respectées ;
#   « programme » = le programme propose le renting financier sans publier de limite (à confirmer) ;
#   « non » = programme avec renting, mais voiture hors conditions publiées ;
#   « operationnel » = location d'occasion en leasing opérationnel (Ayvens / Arval Re-lease…) ;
#   « aucun » = vente seule (achat comptant, crédit, ou renting / leasing financier demandé à une banque, sur devis).
# type_vendeur : « marque » (programme d'un constructeur ou de son importateur) ou « leasing » (société de leasing).
COLS = ["source", "type_vendeur", "programme", "marque", "modele", "version", "immatriculation", "km", "prix_tvac", "prix_htva", "tva",
        "autonomie_km", "batterie_kwh", "kw", "garantie_mois", "etat_batterie", "vendeur", "ville", "renting", "renting_motif",
        "loyer_mois", "loyer_info", "url", "date_releve"]
MARQUES = {"VOLKSWAGEN": "Volkswagen", "AUDI": "Audi", "CUPRA": "Cupra", "SKODA": "Škoda", "SEAT": "Seat", "CITROEN": "Citroën",
           "MERCEDES-BENZ": "Mercedes-Benz", "BMW": "BMW", "MINI": "Mini", "RENAULT": "Renault", "FORD": "Ford", "PORSCHE": "Porsche",
           "VOLVO": "Volvo", "KIA": "Kia", "HYUNDAI": "Hyundai", "PEUGEOT": "Peugeot", "OPEL": "Opel", "TESLA": "Tesla", "NISSAN": "Nissan"}


def get(url, data=None, headers=None):
    h = {"User-Agent": UA, "Accept-Language": "fr-BE,fr;q=0.9"}
    h.update(headers or {})
    req = urllib.request.Request(url, data=data, headers=h)
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read().decode("utf-8", errors="replace")


def mois_depuis(annee, mois):
    if not annee:
        return None
    return (AUJ.year - int(annee)) * 12 + AUJ.month - int(mois or 1)


def nb(s):
    s = re.sub(r"[^\d,.]", "", s or "").replace(".", "").replace(",", ".")
    return float(s) if s else None


# ---------------- My Way ----------------
Q_MYWAY = """query V($first:Int,$after:String,$fuels:String){ vehiclesV3(first:$first,after:$after,fuels:$fuels){ totalCount pageInfo{hasNextPage endCursor}
 edges{ node{ url make model version firstRegistrationMonth firstRegistrationYear mileage price priceExcl vatRegime wltpKmRange batteryCapacity kw warranty
 sold reserved dealer{name city} labelsV2{key} } } } }"""


def releve_myway():
    out, after = [], None
    while True:
        corps = json.dumps({"query": Q_MYWAY, "variables": {"first": 100, "after": after, "fuels": "electric"}}).encode()
        d = json.loads(get("https://www.myway.be/graphql", corps, {"Content-Type": "application/json"}))["data"]["vehiclesV3"]
        out += [e["node"] for e in d["edges"]]
        if not d["pageInfo"]["hasNextPage"]:
            return out
        after = d["pageInfo"]["endCursor"]
        time.sleep(1)


def lignes_myway(brut):
    L = []
    for n in brut:
        if n.get("sold"):
            continue
        age = mois_depuis(n.get("firstRegistrationYear"), n.get("firstRegistrationMonth"))
        km = n.get("mileage")
        ok = age is not None and age < 30 and km is not None and km <= 75000
        motif = "moins de 30 mois et 75 000 km au plus (conditions My Way)" if ok else \
            "hors conditions My Way (" + ", ".join(x for x in [f"{age} mois" if age is not None and age >= 30 else "", f"{km:,} km".replace(",", " ") if km and km > 75000 else ""] if x) + ")"
        labels = {l["key"] for l in n.get("labelsV2") or []}
        L.append({"source": "myway", "programme": "Audi Approved :plus" if "audi_approved_plus" in labels else "My Way",
                  "marque": MARQUES.get(n["make"], n["make"].title()), "modele": n.get("model") or "", "version": n.get("version") or "",
                  "immatriculation": f"{n['firstRegistrationYear']}-{int(n.get('firstRegistrationMonth') or 1):02d}" if n.get("firstRegistrationYear") else "",
                  "km": km, "prix_tvac": n.get("price"), "prix_htva": n.get("priceExcl"),
                  "tva": "récupérable" if n.get("vatRegime") is True else ("régime de la marge" if n.get("vatRegime") is False else ""),
                  "autonomie_km": n.get("wltpKmRange"), "batterie_kwh": n.get("batteryCapacity"), "kw": n.get("kw"),
                  "garantie_mois": (n["warranty"] * 12 if n.get("warranty") else None),
                  "etat_batterie": "certificat de batterie" if "battery-certificate" in labels else "",
                  "vendeur": (n.get("dealer") or {}).get("name", ""), "ville": (n.get("dealer") or {}).get("city", ""),
                  "renting": "oui" if ok else "non", "renting_motif": motif,
                  "url": "https://www.myway.be/fr/offre-voitures-occasion" + n["url"], "date_releve": AUJ.isoformat()})
    return L


# ---------------- Mercedes-Benz Certified ----------------
def releve_mercedes():
    pages, p = [], 1
    while p <= 60:
        h = get(f"https://certified.cars.mercedes-benz.be/cgi/voertuigen.cgi?site=mbcc;language=fr-BE;conpag=p000271;brandstof=E;page={p}")
        cartes = h.split('class="c-overview__item js-viewport"')[1:]
        if not cartes:
            break
        pages.append(h)
        if f"brandstof=E;page={p + 1}" not in h:
            break
        p += 1
        time.sleep(1)
    return pages


def lignes_mercedes(pages):
    L, vus = [], set()
    for h in pages:
        for c in re.split(r'<div data-href="', h)[1:]:
            lien = html.unescape(c.split('"', 1)[0])
            if not lien.startswith("/mercedes-benz/") or lien in vus:
                continue
            vus.add(lien)
            bloc = c.split('c-dealerbox__info', 1)
            corps, reste = bloc[0], (bloc[1] if len(bloc) > 1 else "")
            titre = html.unescape(re.sub(r"\s+", " ", (re.search(r'c-overview__item__title">(.*?)</div>', corps, re.S) or [None, ""])[1])).strip()
            prix = nb(html.unescape((re.search(r'c-overview__item__price">(.*?)</span>', corps, re.S) or [None, ""])[1]))
            items = [html.unescape(re.sub(r"<[^>]+>", " ", x)).strip() for x in re.findall(r'c-overview__item__list-item[^"]*">(.*?)</li>', corps, re.S)]
            annee = next((x for x in items if re.fullmatch(r"(19|20)\d\d", x)), "")
            km = nb(next((x for x in items if x.endswith("km")), ""))
            kw = nb((re.search(r"(\d+)\s*Kw", " ".join(items)) or [None, ""])[1])
            tva = next(("récupérable" if "récupérable" in x else "régime de la marge" for x in items if "TVA" in x), "")
            soh = next((x for x in items if re.fullmatch(r"\d+\s*%", x)), "")
            vendeur = html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", reste.split("</div>", 1)[0].split(">", 1)[-1]))).strip()
            modele = (re.match(r"/mercedes-benz/([^/]+)/", lien) or [None, ""])[1].upper().replace("-", " ")
            L.append({"source": "mercedes", "programme": "Mercedes-Benz Certified", "marque": "Mercedes-Benz", "modele": modele, "version": titre,
                      "immatriculation": annee, "km": km, "prix_tvac": prix, "prix_htva": round(prix / 1.21, 2) if prix and tva == "récupérable" else None,
                      "tva": tva, "autonomie_km": None, "batterie_kwh": None, "kw": kw, "garantie_mois": 24,
                      "etat_batterie": f"état de santé {soh}" if soh else "", "vendeur": vendeur, "ville": "",
                      "renting": "programme", "renting_motif": "renting pour professionnels publié par Mercedes-Benz Certified (24 à 60 mois) ; pas de limite d'âge publiée",
                      "url": "https://certified.cars.mercedes-benz.be" + lien.split("?")[0] + "?language=fr-BE", "date_releve": AUJ.isoformat()})
    return L


# ---------------- Nissan Intelligent Choice ----------------
def releve_nissan():
    return [get("https://usedcars.nissan.be/frbe/jump-points/voiture-electrique?&search=category_2&FUEL_TYPE_LST=ELECTRIC")]


def lignes_nissan(pages):
    L, vus = [], set()
    for h in pages:
        for m in re.finditer(r'href="(/frbe/recherchez-un-vehicule/nissan/[^"?]+)\?[^"]*referrer=headline_srp"', h):
            lien = m.group(1)
            if lien in vus:
                continue
            vus.add(lien)
            t = html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " | ", h[m.start():m.start() + 5000])))
            t = re.sub(r"(\s*\|\s*)+", " | ", t.replace("\xa0", " "))
            champs = [x.strip() for x in t.split("|")][1:]  # le premier champ est la fin de la balise du lien
            places = next((x for x in champs if x.endswith("Nombre des places")), "")
            if places.startswith("2 "):  # utilitaire (Townstar…)
                continue
            immat = (re.search(r"1e immatriculation (\d\d)\.(\d\d)\.(\d{4})", t) or [None, "", "", ""])
            age = mois_depuis(immat[3], immat[2]) if immat[3] else None
            ok = age is not None and age < 60
            prix = nb((re.search(r"\| ([\d.]+) € \|", t) or [None, ""])[1])
            tva = "récupérable" if "TVA déductible" in t else ("régime de la marge" if "TVA non déductible" in t else "")
            L.append({"source": "nissan", "programme": "Nissan Intelligent Choice", "marque": "Nissan", "modele": champs[0].replace("Nissan ", "").split(" - ")[0].title().replace("Ev", "EV") if champs else "",
                      "version": champs[1] if len(champs) > 1 else "", "immatriculation": f"{immat[3]}-{immat[2]}" if immat[3] else "",
                      "km": nb((re.search(r"\| ([\d.]+) km", t) or [None, ""])[1]), "prix_tvac": prix,
                      "prix_htva": round(prix / 1.21, 2) if prix and tva == "récupérable" else None, "tva": tva,
                      "autonomie_km": None, "batterie_kwh": nb((re.search(r"([\d,]+)\s*kWh", t) or [None, ""])[1]),
                      "kw": nb((re.search(r"\| (\d+) kW \|", t) or [None, ""])[1]), "garantie_mois": 12, "etat_batterie": "",
                      "vendeur": champs[2] if len(champs) > 2 else "", "ville": "", "renting": "oui" if ok else "non",
                      "renting_motif": "moins de 5 ans (conditions Nissan)" if ok else "plus de 5 ans : hors conditions Nissan",
                      "url": "https://usedcars.nissan.be" + lien, "date_releve": AUJ.isoformat()})
    return L


# ---------------- BMW (relevé fait dans Chrome) ----------------
def lignes_bmw():
    fichiers = sorted(BRUT.glob("bmw_*.json"))
    if not fichiers:
        return []
    brut = json.loads(fichiers[-1].read_text(encoding="utf-8"))
    d = fichiers[-1].stem.split("_", 1)[1]
    L = []
    for v in brut:
        prix = v.get("prix_tvac")
        L.append({"source": "bmw", "programme": "BMW Premium Selection", "marque": "BMW", "modele": v.get("modele", ""), "version": v.get("version", "") + (" (véhicule de démonstration)" if v.get("demonstration") else ""),
                  "immatriculation": v.get("immatriculation", ""), "km": v.get("km"), "prix_tvac": prix,
                  "prix_htva": round(prix / 1.21, 2) if prix and v.get("tva") == "récupérable" else None, "tva": v.get("tva", ""),
                  "autonomie_km": v.get("autonomie_km"), "batterie_kwh": None, "kw": None, "garantie_mois": 24, "etat_batterie": "",
                  "vendeur": v.get("vendeur", ""), "ville": "", "renting": "programme",
                  "renting_motif": "renting financier BMW Financial Services « pour les véhicules neufs et d'occasion » ; pas de limite d'âge publiée",
                  "url": "https://www.bmw.be" + v["url"] if v.get("url", "").startswith("/") else v.get("url", ""), "date_releve": d})
    return L


SOURCES = {"myway": (releve_myway, lignes_myway), "mercedes": (releve_mercedes, lignes_mercedes), "nissan": (releve_nissan, lignes_nissan),
           "bmw": (None, None)}


def charger_modules():
    """Sources supplémentaires : scripts/occasions_sources/<nom>.py avec NOM, releve() (None si relevé dans Chrome) et lignes(brut)."""
    import importlib.util
    for f in sorted((RACINE / "scripts" / "occasions_sources").glob("*.py")):
        if f.name.startswith("_"):
            continue
        spec = importlib.util.spec_from_file_location(f"occ_{f.stem}", f)
        m = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(m)
        SOURCES[m.NOM] = (getattr(m, "releve", None), m.lignes)


def main():
    BRUT.mkdir(parents=True, exist_ok=True)
    web = "--sans-web" not in sys.argv
    lignes = []
    charger_modules()
    seules = [a for a in sys.argv[1:] if not a.startswith("--")]  # ex. : python3 scripts/occasions_stock.py ayvens arval
    for nom, (releve, conv) in SOURCES.items():
        if nom == "bmw":
            L = lignes_bmw()
            print(f"bmw : {len(L)} voiture(s)")
            lignes += L
            continue
        f = BRUT / f"{nom}_{AUJ.isoformat()}.json"
        if web and releve and (not seules or nom in seules):
            try:
                brut = releve()
                f.write_text(json.dumps(brut, ensure_ascii=False), encoding="utf-8")
            except Exception as e:  # source indisponible : on garde le dernier relevé
                print(f"{nom} : relevé impossible ({e}) ; dernier relevé conservé")
        dispo = sorted(BRUT.glob(f"{nom}_*.json"))
        if dispo:
            L = conv(json.loads(dispo[-1].read_text(encoding="utf-8")))
            if releve is None:  # relevé fait dans Chrome : date du fichier
                for r in L:
                    r["date_releve"] = dispo[-1].stem.split("_", 1)[1]
            print(f"{nom} : {len(L)} voiture(s) ({dispo[-1].name})")
            lignes += L
    for r in lignes:
        r.setdefault("type_vendeur", "marque")
        if r.get("marque") in ("BMW", "Mini") and re.match(r"^I[X\d]", r.get("modele") or ""):  # « I4 », « IX1 » -> « i4 », « iX1 »
            r["modele"] = "i" + r["modele"][1:].replace("X", "X", 1)
            r["version"] = re.sub(r"^I([X\d])", r"i\1", r.get("version") or "")
    with SORTIE.open("w", encoding="utf-8", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=COLS)
        w.writeheader()
        for r in lignes:
            w.writerow({c: ("" if r.get(c) is None else r.get(c)) for c in COLS})
    print(f"{SORTIE.relative_to(RACINE)} : {len(lignes)} voiture(s), dont {sum(r['renting'] == 'oui' for r in lignes)} dans les conditions publiées et {sum(r['renting'] == 'programme' for r in lignes)} dans un programme sans limite publiée")
    import collections
    print("par source :", dict(collections.Counter(r["source"] for r in lignes)))


if __name__ == "__main__":
    main()
