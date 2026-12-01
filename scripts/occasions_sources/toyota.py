"""Toyota Approved Used (fr.toyota.be/occasions) et Lexus Select (fr.lexus.be/achat-et-offres/occasions).

Les deux pages injectent le composant « car-filter » de Toyota Europe ; sa configuration (point d'accès, code distributeur,
page de détail) est lue dans l'état initial inclus dans le HTML de la page, puis la liste est demandée comme le fait le
JavaScript du composant (POST <resourcePath>/v1/api/usedcars/results/<pays>/<langue>?brand=…), filtre carburant « Electrique ».
La mensualité affichée par Toyota est un crédit pour particuliers (Toyota FLEX, vente à tempérament) : non reprise.
"""
import html
import json
import re
import sys
import time
import unicodedata
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from occasions_stock import AUJ, MARQUES, get  # noqa: E402

NOM = "toyota"
PAGES = {"toyota": "https://fr.toyota.be/occasions/find", "lexus": "https://fr.lexus.be/achat-et-offres/occasions"}
PROGRAMMES = {"toyota": "Toyota Approved Used", "lexus": "Lexus Select"}
CARBURANT_ELECTRIQUE = "3"
MAX_PAGES = 60
RENTING = {
    "toyota": ("leasing_financier", "leasing financier Toyota Financial Services possible (24 à 60 mois) ; renting financier non indiqué"),
    "lexus": ("aucun", "le programme ne publie pas de renting financier sur occasion"),
}


def _config(page):
    h = get(page)
    m = re.search(r'<div[^>]*id="(tor-[a-z0-9]+-data)"[^>]*>(.*?)</div>', h, re.S)
    if not m:
        raise RuntimeError(f"état du composant car-filter absent de {page}")
    s = json.loads(html.unescape(m.group(2)))
    c, f = s["commonSettings"], s["carFilterSettings"]
    return {"api": f"{c['resourcePath']}/v1/api/usedcars/results/{c['country']}/{c['language']}?brand={c['query'].get('brand') or c['brand']}",
            "uscEnv": f["uscEnv"], "distributorCode": f["distributorCode"], "pageSize": s["carFilters"]["pagination"].get("pageSize") or 12,
            "detail": f["urlDetailPage"]["used"], "flags": {k: f[k]["used"] for k in ("enableBiasedSort", "enableExperimentalTotalCountQuery",
                                                                                      "enableVehicleAggregations", "vehicleAggregationsVersionCode",
                                                                                      "enableDirectStockBiasedSort")}}


def releve():
    out = {}
    for site, page in PAGES.items():
        cfg = _config(page)
        time.sleep(1)
        res, offset, n = [], 0, 0
        while n < MAX_PAGES:
            corps = dict({"uscEnv": cfg["uscEnv"], "filters": [{"filterId": "usedCarFuelType", "valueIds": [CARBURANT_ELECTRIQUE]}],
                          "filterContext": "used", "offset": offset, "resultCount": cfg["pageSize"], "sortOrder": "published",
                          "distributorCode": cfg["distributorCode"], "hasContentBlock": False}, **cfg["flags"])
            d = json.loads(get(cfg["api"], json.dumps(corps).encode(), {"Content-Type": "application/json"}))
            for r in d.get("results") or []:
                for o in r.get("financingOffers") or []:
                    o.pop("legalDisclaimers", None)
                    o.pop("legalDisclaimer", None)
                r.pop("financeInfo", None)
                res.append(r)
            n += 1
            offset += cfg["pageSize"]
            if not d.get("results") or offset >= (d.get("totalResultCount") or 0):
                break
            time.sleep(1)
        out[site] = {"detail": cfg["detail"], "results": res}
        time.sleep(1)
    return out


def _slug(x):
    x = unicodedata.normalize("NFD", x).replace("N/A", "")
    x = re.sub(r"[̀-ͯ]", "", x)
    x = re.sub(r"[()]", "", x)
    x = re.sub(r"[\s,/]+", "-", x).replace("+", "plus").replace(".", "")
    return x


def _url(detail, r):
    """Même construction que getUscUrl du composant : <page détail>.<marque>-<modèle>-<année>-<carrosserie>-<boîte>-<carburant>-<id>."""
    p = r["product"]
    marque, modele = p["brand"]["description"], p["model"]["description"]
    annee = (r.get("history") or {}).get("registrationDate") or ""
    parts = ["" if modele.lower().startswith(marque.lower()) else marque, modele, annee[:4], p.get("bodyType") or "",
             ((p.get("transmission") or {}).get("transmissionType") or {}).get("description", ""),
             p["engine"]["marketingFuelType"]["description"], r["id"]]
    s = "-".join(_slug(x) for x in parts if x)
    return f"{detail}.{re.sub(r'-+', '-', s).lower()}"


def lignes(brut):
    L, vus = [], set()
    for site in ("lexus", "toyota"):  # Lexus d'abord : une Lexus vendue aussi chez Toyota garde le programme Lexus Select
        bloc = brut.get(site) or {}
        for r in bloc.get("results") or []:
            if r["id"] in vus:
                continue
            p = r.get("product") or {}
            eng = p.get("engine") or {}
            if (eng.get("marketingFuelType") or {}).get("code") != CARBURANT_ELECTRIQUE or eng.get("hybrid"):
                continue
            if (p.get("carType") or {}).get("code") == "CV":
                continue  # utilitaires (Proace électrique…)
            if (r.get("vehicleStatus") or {}).get("code") == "3":
                continue  # vendu
            vus.add(r["id"])
            prix = r.get("price") or {}
            tvac, ht = prix.get("sellingPriceInclVAT"), prix.get("sellingPriceExclVAT")
            if tvac and ht and ht < tvac:
                tva, htva = "récupérable", ht
            elif tvac and ht == tvac:
                tva, htva = "régime de la marge", None
            else:
                tva, htva = "", None
            immat = (r.get("history") or {}).get("registrationDate") or ""
            kw = (eng.get("powerOutputKilowatts") or {}).get("value") if isinstance(eng.get("powerOutputKilowatts"), dict) else eng.get("powerOutputKilowatts")
            cv = (eng.get("powerOutputHorsepower") or {}).get("value")
            if not kw and cv:
                kw = round(cv / 1.36)  # puissance publiée en ch DIN
            bat = eng.get("batteryCapacity")
            bat = bat.get("value") if isinstance(bat, dict) else bat
            garantie = re.match(r"\d+", ((r.get("warranty") or {}).get("code") or ""))
            prog = PROGRAMMES[site]
            label = (r.get("ucProgram") or {}).get("description", "")
            version = p.get("versionName") or r.get("title") or ""
            if (r.get("ucProgram") or {}).get("code") == "3":
                version += f" (annonce « {label} »)"
            d = r.get("dealer") or {}
            renting, motif = RENTING[site]
            marque = p.get("brand", {}).get("description", "")
            L.append({"source": NOM, "type_vendeur": "marque", "programme": prog,
                      "marque": MARQUES.get(marque.upper(), marque), "modele": p.get("model", {}).get("description", ""), "version": version,
                      "immatriculation": immat[:7], "km": (r.get("mileage") or {}).get("value"), "prix_tvac": tvac, "prix_htva": htva, "tva": tva,
                      "autonomie_km": None, "batterie_kwh": bat, "kw": kw, "garantie_mois": int(garantie.group()) if garantie else None,
                      "etat_batterie": "", "vendeur": d.get("name", ""), "ville": ((d.get("address") or {}).get("city") or "").title(),
                      "renting": renting, "renting_motif": motif, "loyer_mois": None, "loyer_info": "",
                      "url": _url(bloc["detail"], r), "date_releve": AUJ.isoformat()})
    return L
