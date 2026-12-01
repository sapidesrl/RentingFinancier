"""Arval AutoSelect : voitures d'occasion de la flotte Arval, à l'achat ou en location (Arval Re-lease, leasing opérationnel).

Page publique : https://autoselect.arval.be/fr/voitures-occasion/index/
Sa configuration (window.APP_CONFIG.api.carSingle, visible dans le HTML) donne l'adresse que le JavaScript de la page
appelle pour la liste : GET https://portalapi-prod.autoselect.cloud/api/Announcements/13?energies=Electric&pageNumber=N&pageSize=10&orderBy=createdAt|desc
(mêmes paramètres que la page filtrée « Electrique »). Loyers publiés TVAC et HTVA (rentalStandardGross / Net),
durée et km/an par défaut de l'annonce ; prix de vente publié seulement si la voiture est aussi à vendre.
"""
import json
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from occasions_stock import AUJ, MARQUES, get  # noqa: E402

NOM = "arval"
PAGE = "https://autoselect.arval.be/fr/voitures-occasion/index/"
API_LISTE = "https://portalapi-prod.autoselect.cloud/api/Announcements/13"  # APP_CONFIG.api.carSingle de la page
TAILLE = 10  # taille de page par défaut du site (APP_CONFIG.listPage.pageSize absent → 10)
AUTRES = {"MERCEDES": "Mercedes-Benz", "DS": "DS", "BYD": "BYD", "MG": "MG", "LYNK & CO": "Lynk & Co", "POLESTAR": "Polestar",
          "SMART": "Smart", "JAGUAR": "Jaguar", "LEXUS": "Lexus", "TOYOTA": "Toyota", "FIAT": "Fiat", "DACIA": "Dacia", "JEEP": "Jeep"}
UTILITAIRES = {"VAN", "LCV", "PICKUP", "PICK-UP", "CHASSISCAB", "TRUCK"}


def marque(m):
    m = (m or "").strip()
    return MARQUES.get(m.upper()) or AUTRES.get(m.upper()) or m.title()


def releve():
    out, p = [], 1
    entetes = {"Origin": "https://autoselect.arval.be", "Referer": PAGE, "Accept": "application/json"}
    get(PAGE)  # la page publique elle-même (vérifie qu'elle répond) avant l'appel de sa liste
    time.sleep(1)
    while p <= 50:
        d = json.loads(get(f"{API_LISTE}?energies=Electric&pageNumber={p}&pageSize={TAILLE}&orderBy=createdAt%7Cdesc", headers=entetes))
        a = d.get("announcements") or {}
        lot = a.get("announcements") or []
        out += lot
        if not lot or p >= (a.get("allPageQuantity") or 0):
            break
        p += 1
        time.sleep(1)
    return out


def _fr(n):
    return f"{n:,.0f}".replace(",", " ") if n is not None else ""


def lignes(brut):
    L, vus = [], set()
    for v in brut:
        if v.get("id") in vus:
            continue
        vus.add(v.get("id"))
        det = v.get("details") or {}
        if (det.get("fuelTypeLabel") or "").lower() not in ("electrique", "électrique"):
            continue
        if (v.get("bodyTypeCode") or "").upper() in UTILITAIRES or "utilitaire" in (v.get("bodyType") or "").lower():
            continue
        if (v.get("reservationLabelCode") or "available") != "available":
            continue
        option = v.get("purchaseOption") or ""
        location = "release" in option
        vente = option in ("sale", "saleandrelease") and (v.get("salePriceGross") or 0) > 0
        mx = v.get("matrixReleasePrices") or {}
        loyer_ht = mx.get("rentalStandardNet") or v.get("reLeasePriceNet") or None
        loyer_tvac = mx.get("rentalStandardGross") or v.get("reLeasePriceGross") or None
        info = ""
        if location and loyer_ht:
            info = ", ".join(x for x in [f"{mx['term']} mois" if mx.get("term") else "", f"{_fr(mx['mileage'])} km/an" if mx.get("mileage") else "",
                                         "sans acompte" if not mx.get("deposit") else f"acompte {mx['deposit']} mois"] if x)
            info += f" ; HTVA ({loyer_tvac:.2f} € TVAC)".replace(".", ",") + " ; entretien, pneus été et hiver, assurance RC+, dommages, assistance et taxe d'immatriculation compris" if loyer_tvac else " ; HTVA"
        jj = (v.get("firstRegistrationDate") or "").split("/")
        immat = f"{jj[2]}-{jj[1]}" if len(jj) == 3 else str(det.get("registrationYear") or "")
        prix = v.get("salePriceGross") if vente else None
        prix_ht = v.get("salePriceNet") if vente and v.get("salePriceNet") else None
        L.append({"source": NOM, "type_vendeur": "leasing",
                  "programme": "Arval AutoSelect – Re-lease" if location and not vente else ("Arval AutoSelect – vente et Re-lease" if location else "Arval AutoSelect – vente"),
                  "marque": marque(v.get("make")), "modele": v.get("model") or "", "version": (v.get("trim") or "").replace("  ", " ").strip(),
                  "immatriculation": immat, "km": int(det["mileage"]) if det.get("mileage") is not None else None, "prix_tvac": prix, "prix_htva": prix_ht,
                  "tva": "récupérable" if prix_ht else "",
                  "autonomie_km": None, "batterie_kwh": None, "kw": None, "garantie_mois": det.get("warrantyMonths"), "etat_batterie": "",
                  "vendeur": "Arval AutoSelect", "ville": "" if (v.get("location") or "").lower() == "exclu web" else (v.get("location") or ""),
                  "renting": "operationnel" if location else "aucun",
                  "renting_motif": ("location d'occasion Arval Re-lease, leasing opérationnel tout compris" + ("" if vente else " ; pas de prix de vente publié"))
                  if location else "vente seule (Arval AutoSelect)",
                  "loyer_mois": loyer_ht if location else None, "loyer_info": info,
                  "url": v.get("offerUrl") or "", "date_releve": AUJ.isoformat()})
    return L
