"""Contrôle output/prix_be.csv et output/offres_renting.csv.

Usage : python3 scripts/valider.py
Signale : champs obligatoires vides, TVAC ≠ HTVA × 1,21, écart > 35 % avec le prix
actuel du classeur, ligne_classeur inconnue, doublons, OA ≤ 15 % en renting financier.
Code de sortie 1 s'il y a des erreurs bloquantes.
"""
import csv
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
ERREURS, AVERTISSEMENTS = [], []


def nombre(v):
    if v is None or str(v).strip() == "":
        return None
    try:
        return float(str(v).replace("€", "").replace(" ", "").replace(" ", "").replace(",", "."))
    except ValueError:
        return "invalide"


def lire(nom):
    chemin = RACINE / nom
    with chemin.open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


reference = {r["ligne_classeur"]: r for r in lire("data/a_chiffrer.csv")}

# ---- prix
vus = set()
for i, r in enumerate(lire("output/prix_be.csv"), start=2):
    ou = f"prix_be.csv ligne {i}"
    for champ in ("marque", "modele", "motorisation", "type_source", "url_source"):
        if not r.get(champ, "").strip():
            ERREURS.append(f"{ou} : '{champ}' vide")
    tvac, htva = nombre(r.get("prix_tvac")), nombre(r.get("prix_htva"))
    if "invalide" in (tvac, htva):
        ERREURS.append(f"{ou} : prix non numérique")
        continue
    if tvac is None and htva is None:
        ERREURS.append(f"{ou} : aucun prix")
    if tvac and htva and abs(htva * 1.21 - tvac) > 2:
        ERREURS.append(f"{ou} : TVAC {tvac:.0f} ≠ HTVA {htva:.0f} × 1,21")
    lc = r.get("ligne_classeur", "").strip()
    if lc:
        if lc not in reference:
            ERREURS.append(f"{ou} : ligne_classeur {lc} inconnue")
        else:
            ancien = nombre(reference[lc]["prix_tvac_actuel"])
            prix = tvac or (htva * 1.21 if htva else None)
            if ancien and prix and abs(prix / ancien - 1) > 0.35:
                AVERTISSEMENTS.append(f"{ou} : {prix:.0f} € vs {ancien:.0f} € actuel (écart > 35 %), vérifier la correspondance")
    cle = (lc, r.get("marque", ""), r.get("modele", ""), r.get("finition", "").strip().lower(), r.get("motorisation", "").strip().lower())
    if cle in vus:
        AVERTISSEMENTS.append(f"{ou} : doublon {cle}")
    vus.add(cle)

# ---- offres
for i, r in enumerate(lire("output/offres_renting.csv"), start=2):
    ou = f"offres_renting.csv ligne {i}"
    for champ in ("marque", "modele", "type_contrat", "loyer_htva", "url_source"):
        if not r.get(champ, "").strip():
            ERREURS.append(f"{ou} : '{champ}' vide")
    if r.get("type_contrat") not in ("renting_financier", "leasing_financier", "leasing_operationnel", "credit"):
        ERREURS.append(f"{ou} : type_contrat '{r.get('type_contrat')}' non reconnu")
    oa = nombre(r.get("oa_pct"))
    if r.get("type_contrat") == "renting_financier" and isinstance(oa, float) and oa <= 15:
        AVERTISSEMENTS.append(f"{ou} : OA {oa} % ≤ 15 % → c'est plutôt du leasing financier")
    if r.get("ligne_classeur", "").strip() and r["ligne_classeur"].strip() not in reference:
        ERREURS.append(f"{ou} : ligne_classeur {r['ligne_classeur']} inconnue")

# ---- couverture
couvertes = {r["ligne_classeur"].strip() for r in lire("output/prix_be.csv") if r.get("ligne_classeur", "").strip()}
a_faire = [k for k, v in reference.items() if v["besoin"] != "offre_renting"]
manquantes = [k for k in a_faire if k not in couvertes]

print(f"Prix : {len(couvertes)} lignes du classeur couvertes, {len(manquantes)} encore sans prix belge sur {len(a_faire)}")
for e in ERREURS:
    print("ERREUR  ", e)
for a in AVERTISSEMENTS:
    print("ATTENTION", a)
if not ERREURS and not AVERTISSEMENTS:
    print("OK, rien à signaler.")
sys.exit(1 if ERREURS else 0)
