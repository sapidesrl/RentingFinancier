"""Ayvens 2life Lease (ex-ALD / LeasePlan) : location d'occasion en leasing opérationnel, réservée aux professionnels.

Page publique : https://used-cars.ayvens.com/fr-be/catalog?financetype=leasing
La page (Angular, rendue côté serveur) embarque dans <script id="app-root-state"> la réponse complète de sa recherche
(api.ayvens.com/rms/carmarket/b2c/vehicleads?…&financeModes=leasing) : toutes les annonces en une seule page HTML.
La vente (« cash ») est désactivée sur le site belge : uniquement des loyers mensuels HTVA (« Mois HTVA »),
24 mois / 15 000 km/an sans acompte, entretien, pneus, assistance, assurances et taxes compris.
"""
import json
import re
import sys
import unicodedata
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from occasions_stock import AUJ, MARQUES, get  # noqa: E402

NOM = "ayvens"
BASE = "https://used-cars.ayvens.com"
CATALOGUE = BASE + "/fr-be/catalog?financetype=leasing"
AUTRES = {"MERCEDES": "Mercedes-Benz", "DS": "DS", "BYD": "BYD", "MG": "MG", "LYNK & CO": "Lynk & Co", "POLESTAR": "Polestar", "SMART": "Smart",
          "JAGUAR": "Jaguar", "LEXUS": "Lexus", "MAZDA": "Mazda", "TOYOTA": "Toyota", "FIAT": "Fiat", "DACIA": "Dacia", "JEEP": "Jeep"}
UTILITAIRES = {"MASTER", "TRAFIC", "KANGOO VAN", "EXPRESS", "TRANSIT", "SPRINTER", "VITO", "CITAN", "ESPRINTER", "EVITO", "CRAFTER",
               "TRANSPORTER", "ID. BUZZ CARGO", "EXPERT", "JUMPY", "VIVARO", "PROACE", "BOXER", "JUMPER", "MOVANO", "DUCATO", "PARTNER",
               "BERLINGO VAN", "COMBO", "TOWNSTAR", "E-NV200", "ETRANSIT", "E-TRANSIT", "E-DELIVER 3", "E-DELIVER 7", "DELIVER 9"}


def marque(m):
    m = (m or "").strip()
    return MARQUES.get(m.upper()) or AUTRES.get(m.upper()) or m.title()


def slug(s):
    s = unicodedata.normalize("NFKD", s or "").encode("ascii", "ignore").decode().upper().replace(".", "")
    return re.sub(r"[^A-Z0-9]+", "-", s).strip("-")


def releve():
    h = get(CATALOGUE)
    m = re.search(r'<script[^>]*id="app-root-state"[^>]*>(.*?)</script>', h, re.S)
    if not m:
        raise RuntimeError("état de la page (app-root-state) introuvable")
    s = m.group(1)
    for a, b in (("&q;", '"'), ("&s;", "'"), ("&l;", "<"), ("&g;", ">"), ("&a;", "&")):  # échappement Angular TransferState
        s = s.replace(a, b)
    etat = json.loads(s)
    cle = next((k for k in etat if "/vehicleads?" in k and "financeModes=leasing" in k), None)
    if not cle:
        raise RuntimeError("résultats de recherche absents de la page")
    res = etat[cle]
    if res.get("count", 0) > len(res.get("items") or []):
        print(f"ayvens : {res['count']} annonces annoncées, {len(res['items'])} dans la page (relevé incomplet)")
    return {"url": CATALOGUE, "count": res.get("count"), "items": res.get("items") or []}


def lignes(brut):
    L = []
    for v in brut.get("items", []):
        if v.get("fuelType") != "ELECTRIC" or v.get("isCommercial") or v.get("isReserved") or v.get("status") not in (None, "onsale"):
            continue
        mod = (v.get("model") or "").upper()
        if mod in UTILITAIRES or (v.get("seatCount") or 0) in (1, 2, 3):  # Kangoo / Master 2-3 places : utilitaires
            continue
        f = next((x for x in v.get("financeData") or [] if x.get("financeMode") == "leasing"), None)
        if not f:
            continue
        duree, kman, acompte = f.get("term"), f.get("annualMileageValue"), f.get("deposit") or 0
        info = ", ".join(x for x in [f"{duree} mois" if duree else "", f"{kman:,} km/an".replace(",", " ") if kman else "",
                                     "sans acompte" if not acompte else f"acompte {acompte} €"] if x)
        L.append({"source": NOM, "type_vendeur": "leasing", "programme": "Ayvens 2life Lease", "marque": marque(v.get("make")),
                  "modele": v.get("model") or "", "version": v.get("version") or "",
                  "immatriculation": str(v["firstRegistrationYear"]) if v.get("firstRegistrationYear") else "",
                  "km": v.get("mileageValue"), "prix_tvac": None, "prix_htva": None, "tva": "",
                  "autonomie_km": None, "batterie_kwh": None, "kw": None, "garantie_mois": None, "etat_batterie": "",
                  "vendeur": "Ayvens", "ville": (v.get("location") or "").replace("BE_", "").title(),
                  "renting": "operationnel",
                  "renting_motif": "location d'occasion Ayvens 2life Lease (leasing opérationnel tout compris, réservé aux professionnels) ; pas de vente",
                  "loyer_mois": f.get("price"),
                  "loyer_info": info + " ; HTVA ; entretien, pneus, assistance, assurances et taxes compris",
                  "url": f"{BASE}/fr-be/car/{slug(v.get('make'))}/{slug(v.get('model'))}/{slug(v.get('version'))}/{v['id']}?financetype=leasing&quoteId={f.get('id')}",
                  "date_releve": AUJ.isoformat()})
    return L
