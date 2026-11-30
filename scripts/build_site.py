"""Génère les données JSON du site (site/data/) à partir des CSV du projet.

Usage : python3 scripts/build_site.py
Entrées : data/a_chiffrer.csv, data/modeles_ref.csv, data/bornes.csv,
          output/prix_be.csv, output/offres_renting.csv, output/historique/ (facultatif)
"""
import csv
import json
import re
from datetime import date
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
SORTIE = RACINE / "site" / "data"


def lire(chemin):
    p = RACINE / chemin
    if not p.exists():
        return []
    with p.open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def num(v):
    if v is None:
        return None
    s = str(v).strip().replace("€", "").replace(" ", "").replace(" ", "").replace(" ", "")
    if not s:
        return None
    if "," in s and "." in s:
        s = s.replace(".", "").replace(",", ".")
    elif "," in s:
        s = s.replace(",", ".")
    try:
        return round(float(s), 2)
    except ValueError:
        return None


def derniere_date(txt):
    """Renvoie la dernière date jj/mm/aaaa d'un texte au format ISO, ou None."""
    dates = re.findall(r"(\d{2})/(\d{2})/(\d{4})", txt or "")
    if not dates:
        return None
    j, m, a = dates[-1]
    return f"{a}-{m}-{j}"


def deduire_transmission(txt):
    """Transmission déduite du libellé de motorisation quand le classeur ne la donne pas."""
    t = (txt or "").lower()
    if re.search(r"awd|4matic|4motion|quattro|xdrive|4x4|dual motor|intégrale|integrale|\b\d+x\b", t):
        return "AWD"
    if re.search(r"rwd|propulsion|rear", t):
        return "RWD"
    if re.search(r"fwd|traction avant", t):
        return "FWD"
    return None


def main():
    ref = {r["ligne_classeur"]: r for r in lire("data/a_chiffrer.csv")}
    modeles = {(r["marque"], r["modele"]): r for r in lire("data/modeles_ref.csv")}

    versions = []
    for i, r in enumerate(lire("output/prix_be.csv")):
        lc = r["ligne_classeur"].strip()
        base = ref.get(lc, {})
        m = modeles.get((r["marque"], r["modele"]), {})
        versions.append({
            "id": i,
            "ligne": lc or None,
            "marque": r["marque"],
            "modele": r["modele"],
            "motorisation": r["motorisation"],
            "motorisation_classeur": base.get("motorisation"),
            "finition": r["finition"],
            "transmission": base.get("transmission") or deduire_transmission(r["motorisation"] + " " + r["finition"]),
            "batterie_kwh": num(base.get("batterie_kwh")),
            "prix_tvac": num(r["prix_tvac"]),
            "prix_htva": num(r["prix_htva"]),
            "date_tarif": r["date_tarif"],
            "type_source": r["type_source"],
            "url_source": r["url_source"],
            "url_page": m.get("url_page") or "",
            "url_image": m.get("url_image") or "",
            "remarque": r["remarque"],
        })

    offres = []
    for i, r in enumerate(lire("output/offres_renting.csv")):
        lc = r["ligne_classeur"].strip()
        m = modeles.get((r["marque"], r["modele"]), {})
        fin = derniere_date(r["validite"])
        offres.append({
            "id": i,
            "ligne": lc or None,
            "marque": r["marque"],
            "modele": r["modele"],
            "version": r["version_offre"],
            "type_contrat": r["type_contrat"],
            "loyer_htva": num(r["loyer_htva"]),
            "duree_mois": num(r["duree_mois"]),
            "acompte_htva": num(r["acompte_htva"]),
            "oa_pct": num(r["oa_pct"]),
            "km_an": num(r["km_an"]),
            "organisme": r["organisme"],
            "validite": r["validite"],
            "fin_validite": fin,
            "url_source": r["url_source"],
            "url_image": m.get("url_image") or "",
            "remarque": r["remarque"],
        })

    bornes = []
    for i, r in enumerate(lire("data/bornes.csv")):
        bornes.append({**r, "id": i, "prix": num(r["prix"]), "puissance_max_kw": num(r["puissance_max_kw"])})

    # Historique des prix (snapshots de scripts/maj_prix.py archiver)
    historique = {}
    hist_dir = RACINE / "output" / "historique"
    if hist_dir.exists():
        for d in sorted(p for p in hist_dir.iterdir() if p.is_dir()):
            f = d / "prix_be.csv"
            if not f.exists():
                continue
            with f.open(encoding="utf-8", newline="") as fh:
                for r in csv.DictReader(fh):
                    cle = "|".join([r["marque"], r["modele"], r["motorisation"], r["finition"]])
                    historique.setdefault(cle, []).append([d.name, num(r["prix_tvac"])])

    meta = {
        "genere_le": date.today().isoformat(),
        "nb_versions": len(versions),
        "nb_offres": len(offres),
        "nb_bornes": len(bornes),
        "dates_tarif": sorted({v["date_tarif"] for v in versions if v["date_tarif"]}),
    }

    SORTIE.mkdir(parents=True, exist_ok=True)
    for nom, data in (("versions", versions), ("offres", offres), ("bornes", bornes),
                      ("historique", historique), ("meta", meta)):
        (SORTIE / f"{nom}.json").write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"site/data : {len(versions)} versions, {len(offres)} offres, {len(bornes)} bornes, "
          f"{len(historique)} séries d'historique")


if __name__ == "__main__":
    main()
