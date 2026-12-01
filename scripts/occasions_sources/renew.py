"""Renew (Renault / Dacia / Alpine, stock multimarque des concessionnaires Renault Belgique).

Source : la page de recherche publique fr-be.renew.auto filtrée « électrique ». Les annonces sont incluses dans le HTML
(window.APP_STATE, rendu serveur) ; la pagination est le paramètre « page » de la même page (24 annonces par page).
Pas de mensualité professionnelle affichée ; Renew ne publie pas de renting financier sur occasion.
"""
import json
import re
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from occasions_stock import AUJ, MARQUES, get  # noqa: E402

NOM = "renew"
BASE = "https://fr-be.renew.auto"
LISTE = BASE + "/achat-vehicules-occasions.html?energy.groupLabel.raw=electrique"
MAX_PAGES = 60


def _etat(h):
    m = re.search(r'window\.APP_STATE=JSON\.parse\("(.*?)"\);?\s*</script>', h, re.S)
    if not m:
        raise RuntimeError("APP_STATE absent de la page Renew")
    s = json.loads(json.loads('"' + m.group(1) + '"'))
    for bloc in s["page"]["data"]["content"]["contentZone"].values():
        d = bloc.get("data") if isinstance(bloc, dict) else None
        if isinstance(d, dict) and "totalPages" in d and isinstance(d.get("data"), list):
            return d
    raise RuntimeError("résultats de recherche absents de la page Renew")


def releve():
    out, p, total = [], 1, 1
    while p <= min(total, MAX_PAGES):
        d = _etat(get(LISTE + (f"&page={p}" if p > 1 else "")))
        total = d.get("totalPages") or 1
        for v in d["data"]:
            v.pop("assets", None)  # photos : inutiles ici
            v.pop("equipments", None)
            out.append(v)
        p += 1
        if p <= total:
            time.sleep(1)
    return out


def _marque(label):
    return MARQUES.get((label or "").upper(), label or "")


def lignes(brut):
    L, vus = [], set()
    for v in brut:
        ident = v.get("productId") or v.get("identifier")
        if ident in vus:
            continue
        vus.add(ident)
        if (v.get("energy") or {}).get("group") != "ELECTRICAL" or (v.get("segment") or {}).get("code") != "VP":
            continue  # 100 % électriques, voitures particulières seulement (VU = utilitaires)
        if (v.get("brand") or {}).get("label") == "Mobilize" or (v.get("model") or {}).get("label") == "Twizy":
            continue  # quadricycles (Mobilize Duo, Twizy) : pas des voitures particulières
        prix = (v.get("prices") or [{}])[0]
        tvac = prix.get("priceWithTaxes") or prix.get("customerDisplayPrice")
        deductible = v.get("isTaxDeductible")
        tva = "récupérable" if deductible is True else ("régime de la marge" if deductible is False else "")
        htva = prix.get("priceWithoutTaxes") if tva == "récupérable" else None
        if tva == "récupérable" and (not htva or htva == tvac) and tvac:
            htva = round(tvac / 1.21, 2)
        bat = v.get("battery") or {}
        version = (v.get("version") or {}).get("label", "")
        kwh = bat.get("type") or bat.get("batteryCapacity")
        if not kwh:
            m = re.search(r"(\d+(?:[.,]\d+)?)\s*kwh", version, re.I)
            kwh = float(m.group(1).replace(",", ".")) if m else None
        autonomie = bat.get("autonomy")
        etat = []
        if bat.get("soh"):
            etat.append(f"état de santé {bat['soh']} %" + (f" ({bat['sohLabel'].lower()})" if bat.get("sohLabel") else ""))
        if bat.get("leasingMode") == "L":
            etat.append("batterie en location")
        dealer = v.get("dealer") or v.get("vehicleExhibitionSite") or {}
        ville = ((dealer.get("address") or {}).get("locality") or "").title()
        immat = v.get("firstRegistrationDate") or ""
        L.append({"source": NOM, "type_vendeur": "marque", "programme": "Renew",
                  "marque": _marque((v.get("brand") or {}).get("label")), "modele": (v.get("model") or {}).get("label", ""),
                  "version": version, "immatriculation": immat[:7] if len(immat) >= 7 else immat[:4],
                  "km": v.get("mileage"), "prix_tvac": tvac, "prix_htva": htva, "tva": tva,
                  "autonomie_km": autonomie if autonomie and autonomie >= 100 else None,  # valeurs < 100 = kWh saisis par erreur
                  "batterie_kwh": kwh, "kw": (v.get("engine") or {}).get("mainPowerOutput"),
                  "garantie_mois": (v.get("warrantyInfo") or {}).get("duration"), "etat_batterie": " ; ".join(etat),
                  "vendeur": (v.get("seller") or {}).get("name") or dealer.get("name", ""), "ville": ville,
                  "renting": "aucun", "renting_motif": "le programme ne publie pas de renting financier sur occasion",
                  "loyer_mois": None, "loyer_info": "",
                  "url": f"{BASE}/achat-vehicules-occasions/details.html?productId={v.get('productId') or 'VEH_' + str(v.get('identifier'))}",
                  "date_releve": AUJ.isoformat()})
    return L
