"""Prépare output/maj_classeur.csv pour la mise à jour du classeur Claude Sheets.

Une ligne par ligne_classeur : prix TVAC de la finition la moins chère, source,
liste des finitions avec prix, et offres de renting publiées.
Usage : python3 scripts/export_classeur.py
"""
import csv
from collections import defaultdict
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent


def lire(nom):
    with (RACINE / nom).open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def nombre(v):
    try:
        return float(str(v).replace("€", "").replace(" ", "").replace(" ", "").replace(",", "."))
    except ValueError:
        return None


prix = defaultdict(list)
for r in lire("output/prix_be.csv"):
    lc = r.get("ligne_classeur", "").strip()
    tvac = nombre(r.get("prix_tvac")) or ((nombre(r.get("prix_htva")) or 0) * 1.21 or None)
    if lc and tvac:
        prix[lc].append((tvac, r))

offres = defaultdict(list)
for r in lire("output/offres_renting.csv"):
    lc = r.get("ligne_classeur", "").strip()
    if lc:
        bits = [f"{r['loyer_htva']} €/m HTVA", r.get("type_contrat", "").replace("_", " ")]
        for champ, etiquette in (("duree_mois", "m"), ("acompte_htva", "€ acompte"), ("oa_pct", "% OA")):
            if r.get(champ, "").strip():
                bits.append(f"{r[champ]} {etiquette}")
        if r.get("validite", "").strip():
            bits.append(f"valable {r['validite']}")
        offres[lc].append(" – ".join(bits) + f" ({r.get('version_offre', '').strip()})")

reference = {r["ligne_classeur"]: r for r in lire("data/a_chiffrer.csv")}
sortie = RACINE / "output/maj_classeur.csv"
with sortie.open("w", encoding="utf-8", newline="") as f:
    w = csv.writer(f)
    w.writerow(["ligne_classeur", "marque", "modele", "motorisation", "prix_tvac_entree", "source_prix", "finitions_be", "offre_renting", "url_source"])
    for lc in sorted(set(prix) | set(offres), key=int):
        ref = reference.get(lc, {})
        lignes = sorted(prix.get(lc, []), key=lambda t: t[0])
        entree = lignes[0] if lignes else None
        finitions = " · ".join(f"{(r.get('finition') or '?').strip()} {t:,.0f}".replace(",", " ") for t, r in lignes)
        source = ""
        if entree:
            r = entree[1]
            source = f"BE – {r['type_source'].replace('_', ' ')}" + (f" ({r['date_tarif']})" if r.get("date_tarif") else "")
        w.writerow([lc, ref.get("marque", ""), ref.get("modele", ""), ref.get("motorisation", ""),
                    round(entree[0], 2) if entree else "", source, finitions, " | ".join(offres.get(lc, [])),
                    entree[1].get("url_source", "") if entree else ""])

print(f"{sortie.relative_to(RACINE)} : {len(set(prix) | set(offres))} lignes du classeur à mettre à jour")
