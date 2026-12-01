"""KBC Autolease : vente des voitures en fin de contrat de leasing (Londerzeel).

Pages publiques (site FR de https://carsales.autolease.kbc.com/autos/tweedehands/) :
- liste https://fr.carsales.autolease.kbc.com/voitures/occasion/?page=N (pages HTML, liens « page=N » de la page) ;
- pour chaque voiture électrique (lien …/electrique/…), sa page détail, dont le dataLayer (vehicleData) donne
  kW, autonomie, immatriculation, ville, crédit KBC.
Vente seule : le prix affiché est le prix de vente (sans mention de TVA) ; le seul financement publié est un crédit KBC.
"""
import html
import json
import re
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from occasions_stock import AUJ, MARQUES, get, nb  # noqa: E402

NOM = "kbc"
BASE = "https://fr.carsales.autolease.kbc.com"
LISTE = BASE + "/voitures/occasion/"
MAX_REQ = 60
AUTRES = {"MERCEDES": "Mercedes-Benz", "DS": "DS", "BYD": "BYD", "MG": "MG", "LYNK & CO": "Lynk & Co", "POLESTAR": "Polestar",
          "SMART": "Smart", "JAGUAR": "Jaguar", "LEXUS": "Lexus", "TOYOTA": "Toyota", "FIAT": "Fiat", "DACIA": "Dacia", "JEEP": "Jeep"}
GARDER = ["vehicleId", "make", "model", "name", "trim", "bodyType", "seats", "doors", "fuelTypeKey", "fuelType", "km", "registrationDate",
          "registrationYear", "registrationMonth", "price", "priceB2c_noVat", "listprice_noVat", "vat", "kw", "hp", "electricRange",
          "batteryCapacity", "batteryStateOfHealth", "hasBatteryCertificate", "warrantyMonth", "warranty", "status", "dealer_city",
          "companyName", "loan", "defaultInstalmentAmount", "mobileType", "classCode"]


def marque(m):
    m = (m or "").strip()
    return MARQUES.get(m.upper()) or AUTRES.get(m.upper()) or m.title()


def _texte(s):
    return html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", s))).strip()


def _cartes(h):
    """Cartes de la liste : id, lien, titre, version, éléments, prix, crédit (texte), statut."""
    out = []
    for bloc in re.split(r'(?=<div class="card card--boxed)', h)[1:]:
        m = re.search(r'vcard--status-(\w+)[^"]*"\s+data-id="(\d+)"', bloc[:600]) or re.search(r'data-id="(\d+)"', bloc[:600])
        lien = re.search(r'<h2>\s*<a href="([^"]+)" class="vcard--link">(.*?)</a>', bloc, re.S)
        if not lien:
            continue
        out.append({"id": m.group(m.lastindex) if m else "", "statut": m.group(1) if m and m.lastindex == 2 else "",
                    "url": html.unescape(lien.group(1)), "titre": _texte(lien.group(2)),
                    "version": _texte((re.search(r"<h3[^>]*>(.*?)</h3>", bloc, re.S) or [None, ""])[1]),
                    "elements": [_texte(x) for x in re.findall(r'vcard-extended-main-info--extra--item">(.*?)</span>', bloc, re.S)],
                    "prix": _texte((re.search(r'vcard-price__price[^"]*">(.*?)</div>', bloc, re.S) or [None, ""])[1]),
                    "credit": _texte(" ".join(re.findall(r'(?:vcard-financing-info__inline-button|ccd2-credit-information__row)[^>]*>(.*?)</(?:button|div)>', bloc, re.S))),
                    "autonomie": _texte((re.search(r"Autonomie électrique: <strong>(.*?)</strong>", bloc) or [None, ""])[1])})
    return out


def releve():
    cartes, details, n, url, vues = [], {}, 0, LISTE, set()
    while url and n < MAX_REQ:
        h = get(url)
        n += 1
        vues.add(url)
        cartes += _cartes(h)
        suiv = sorted({html.unescape(u) for u in re.findall(r'href="(' + re.escape(LISTE) + r'\?page=\d+)"', h)} - vues,
                      key=lambda u: int(u.rsplit("=", 1)[1]))
        url = suiv[0] if suiv else None
        time.sleep(1)
    elec = [c for c in cartes if "/electrique/" in c["url"]]
    for c in elec:
        if c["id"] in details:
            continue
        if n >= MAX_REQ:
            print("kbc : limite de 60 pages atteinte, détails incomplets")
            break
        h = get(c["url"])
        n += 1
        m = re.search(r'dataLayer\.push\((\{"dynx_itemid".*?\})\);', h, re.S)
        if m:
            vd = json.loads(m.group(1)).get("vehicleData") or {}
            details[c["id"]] = {k: vd.get(k) for k in GARDER if k in vd}
        time.sleep(1)
    return {"cartes": elec, "details": details}


def lignes(brut):
    L, vus = [], set()
    for c in brut.get("cartes", []):
        if c["id"] in vus or "/electrique/" not in c["url"]:
            continue
        vus.add(c["id"])
        d = brut.get("details", {}).get(c["id"], {})
        if d.get("fuelTypeKey") and d["fuelTypeKey"] != "ELECTRIC":
            continue
        if (d.get("status") or c.get("statut") or "free").lower() != "free":
            continue
        carrosserie = (d.get("bodyType") or "").upper()
        if re.search(r"\b(VU|UTILITAIRE|FOURGON|CAMIONNETTE|LCV)\b", carrosserie) or (d.get("seats") or 5) <= 3:
            continue
        el = c.get("elements") or []
        km = d.get("km") if d.get("km") is not None else nb(next((x for x in el if x.lower().endswith("km")), ""))
        if d.get("registrationDate"):
            immat = d["registrationDate"][:7]
        else:
            j = next((x for x in el if re.fullmatch(r"\d\d/\d\d/\d{4}", x)), "")
            immat = f"{j[6:]}-{j[3:5]}" if j else ""
        prix = d.get("price") or nb(c.get("prix"))
        loan = d.get("loan") or {}
        inst = (loan.get("instalments") or [{}])[0]
        credit = ""
        if inst.get("instalment"):
            duree = (re.search(r"Durée (\d+) mois", c.get("credit") or "") or [None, ""])[1]
            credit = f" ; crédit KBC publié : {inst['instalment']:.2f} €/mois".replace(".", ",") + (f" sur {duree} mois" if duree else "") + \
                     (f", TAEG {inst['taeg'] * 100:.2f} %".replace(".", ",") if inst.get("taeg") else "")
        auto = d.get("electricRange") or nb(c.get("autonomie"))
        soh = d.get("batteryStateOfHealth")
        titre = c.get("titre") or ""
        mq = marque(d.get("make") or titre.split(" ")[0])
        modele = d.get("model") or (titre[len(titre.split(" ")[0]):].strip() if titre else "")
        L.append({"source": NOM, "type_vendeur": "leasing", "programme": "KBC Autolease", "marque": mq, "modele": modele,
                  "version": d.get("name") or c.get("version") or "", "immatriculation": immat, "km": km,
                  "prix_tvac": prix, "prix_htva": None, "tva": "",
                  "autonomie_km": auto, "batterie_kwh": d.get("batteryCapacity") or nb((re.search(r"(\d+(?:[.,]\d+)?)\s*kwh", (d.get("name") or c.get("version") or "").lower()) or [None, ""])[1]),
                  "kw": d.get("kw"), "garantie_mois": int(d["warrantyMonth"]) if str(d.get("warrantyMonth") or "").isdigit() else None,
                  "etat_batterie": f"état de santé {soh} %" if soh else ("certificat de batterie" if d.get("hasBatteryCertificate") else ""),
                  "vendeur": "KBC Autolease", "ville": d.get("dealer_city") or next((x for x in el[:1]), ""),
                  "renting": "aucun", "renting_motif": "vente seule (fin de contrat KBC Autolease)" + credit,
                  "loyer_mois": None, "loyer_info": "",
                  "url": c["url"] if c["url"].startswith("http") else BASE + c["url"], "date_releve": AUJ.isoformat()})
    return L
