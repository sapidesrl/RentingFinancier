"""Génère les données JSON du site (site/data/) à partir des CSV du projet.

Usage : python3 scripts/build_site.py
Entrées : data/a_chiffrer.csv, data/modeles_ref.csv, data/bornes.csv, data/caracteristiques.csv,
          data/entretien.csv, data/organismes.csv, data/fiscalite.csv, data/tco_definitions.csv,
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


def num(v, dec=2):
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
        return round(float(s), dec)
    except ValueError:
        return None


def derniere_date(txt):
    """Renvoie la dernière date jj/mm/aaaa d'un texte au format ISO, ou None.
    Une date de relevé (« relevé le … », « consultée le … ») n'est pas une date de fin : elle est ignorée."""
    txt = re.sub(r"(relevée?|consultée?|lue?) le \d{2}/\d{2}/\d{4}", "", txt or "")
    dates = re.findall(r"(\d{2})/(\d{2})/(\d{4})", txt)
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
    # Caractéristiques techniques : par ligne du classeur, sinon par marque|modèle|motorisation
    carac_ligne, carac_nom = {}, {}
    for r in lire("data/caracteristiques.csv"):
        if r["ligne_classeur"].strip():
            carac_ligne[r["ligne_classeur"].strip()] = r
        carac_nom["|".join([r["marque"], r["modele"], r["motorisation"]])] = r

    versions = []
    for i, r in enumerate(lire("output/prix_be.csv")):
        lc = r["ligne_classeur"].strip()
        base = ref.get(lc, {})
        m = modeles.get((r["marque"], r["modele"]), {})
        au = carac_ligne.get(lc) or carac_nom.get("|".join([r["marque"], r["modele"], r["motorisation"]]), {})
        versions.append({
            "id": i,
            "ligne": lc or None,
            "marque": r["marque"],
            "modele": r["modele"],
            "motorisation": r["motorisation"],
            "motorisation_classeur": base.get("motorisation"),
            "finition": r["finition"],
            "transmission": base.get("transmission") or au.get("transmission") or deduire_transmission(r["motorisation"] + " " + r["finition"]),
            "batterie_kwh": num(base.get("batterie_kwh")) or num(au.get("batterie_kwh")),
            "puissance_kw": num(au.get("puissance_kw")),
            "conso_kwh_100km": num(au.get("conso_kwh_100km")),
            "charge_dc_max_kw": num(au.get("charge_dc_max_kw")),
            "charge_ac_kw": num(au.get("charge_ac_kw")),
            "recharge_10_80_min": num(au.get("recharge_10_80_min")),
            "acceleration_0_100_s": num(au.get("acceleration_0_100_s")),
            "autonomie_min_km": num(au.get("autonomie_min_km")),
            "autonomie_max_km": num(au.get("autonomie_max_km")),
            "url_carac": au.get("url_source") or "",
            "prix_tvac": num(r["prix_tvac"]),
            "prix_htva": num(r["prix_htva"]),
            "date_tarif": r["date_tarif"],
            "type_source": r["type_source"],
            "url_source": r["url_source"],
            "url_page": m.get("url_page") or "",
            "url_image": m.get("url_image") or "",
            "remarque": r["remarque"],
        })

    # Lignes du classeur déjà chiffrées avec un prix belge (Kia, Volvo…) et absentes de prix_be.csv
    deja = {v["ligne"] for v in versions if v["ligne"]}
    for lc, base in ref.items():
        if lc in deja or not base.get("source_actuelle", "").startswith("BE") or not num(base.get("prix_tvac_actuel")):
            continue
        m = modeles.get((base["marque"], base["modele"]), {})
        au = carac_ligne.get(lc) or carac_nom.get("|".join([base["marque"], base["modele"], base["motorisation"]]), {})
        tvac = num(base["prix_tvac_actuel"])
        versions.append({
            "id": len(versions), "ligne": lc, "marque": base["marque"], "modele": base["modele"],
            "motorisation": base["motorisation"], "motorisation_classeur": base["motorisation"], "finition": "",
            "transmission": base.get("transmission") or au.get("transmission") or deduire_transmission(base["motorisation"]),
            "batterie_kwh": num(base.get("batterie_kwh")) or num(au.get("batterie_kwh")),
            "puissance_kw": num(au.get("puissance_kw")), "conso_kwh_100km": num(au.get("conso_kwh_100km")),
            "charge_dc_max_kw": num(au.get("charge_dc_max_kw")), "charge_ac_kw": num(au.get("charge_ac_kw")),
            "recharge_10_80_min": num(au.get("recharge_10_80_min")), "acceleration_0_100_s": num(au.get("acceleration_0_100_s")),
            "autonomie_min_km": num(au.get("autonomie_min_km")), "autonomie_max_km": num(au.get("autonomie_max_km")),
            "url_carac": au.get("url_source") or "",
            "prix_tvac": tvac, "prix_htva": round(tvac / 1.21, 2), "date_tarif": "", "type_source": "classeur",
            "url_source": "", "url_page": m.get("url_page") or "", "url_image": m.get("url_image") or "",
            "remarque": f"prix belge repris du classeur ({base['source_actuelle']}) ; HTVA calculé",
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

    # Entretien, organismes, fiscalité, définitions TCO (onglet « TCO & entretien »)
    entretien = []
    for i, r in enumerate(lire("data/entretien.csv")):
        entretien.append({**r, "id": i, "km_an": num(r["km_an"]), "duree_mois": num(r["duree_mois"]), "prix": num(r["prix"])})
    organismes = lire("data/organismes.csv")
    fiscalite = {r["cle"]: {**r, "valeur": num(r["valeur"], 4) if num(r["valeur"], 4) is not None else r["valeur"]} for r in lire("data/fiscalite.csv")}
    tco = lire("data/tco_definitions.csv")
    regions = [{**r, "valeur": num(r["valeur"]) if num(r["valeur"]) is not None else r["valeur"]} for r in lire("data/regions_fiscalite.csv")]
    # Programmes d'occasion (renting financier sur véhicules d'occasion) : onglet Renting, cartes et fiches
    occasions = [{**r, "stock_ev": num(r.get("stock_ev"))} for r in lire("data/occasions.csv")] if (RACINE / "data" / "occasions.csv").exists() else []
    # Annonces d'occasion (scripts/occasions_stock.py) : onglet « Occasions », chargé à la demande
    occ_stock = []
    if (RACINE / "data" / "occasions_stock.csv").exists():
        for r in lire("data/occasions_stock.csv"):
            occ_stock.append({**r, **{k: num(r[k]) for k in ("km", "prix_tvac", "prix_htva", "autonomie_km", "batterie_kwh", "kw", "garantie_mois", "loyer_mois")}})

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
    # Fraîcheur et fiabilité (onglet Méthode) : dates des tarifs par marque, validité des offres, état des liens
    auj = date.today().isoformat()
    fr = {}
    for v in versions:
        f = fr.setdefault(v["marque"], {"versions": 0, "du": None, "au": None, "offres": 0, "valides": 0, "expirees": 0, "sans_date": 0})
        f["versions"] += 1
        if v["date_tarif"]:
            f["du"] = min(f["du"] or v["date_tarif"], v["date_tarif"]); f["au"] = max(f["au"] or v["date_tarif"], v["date_tarif"])
    for o in offres:
        f = fr.setdefault(o["marque"], {"versions": 0, "du": None, "au": None, "offres": 0, "valides": 0, "expirees": 0, "sans_date": 0})
        f["offres"] += 1
        fin = o.get("fin_validite")
        f["sans_date" if not fin else "expirees" if fin < auj else "valides"] += 1
    meta["fraicheur"] = [{"marque": k, **v} for k, v in sorted(fr.items())]
    relecture = RACINE / "data" / "relecture.json"
    if relecture.exists():
        meta["relecture"] = {k: v for k, v in json.loads(relecture.read_text(encoding="utf-8")).items() if k != "remarque"}
    etat_liens = RACINE / "data" / "liens_etat.json"
    if etat_liens.exists():
        meta["liens"] = json.loads(etat_liens.read_text(encoding="utf-8"))

    # Évolution par modèle, changements depuis le relevé précédent, flux Atom
    import evolution
    rel = evolution.releves()
    evol = {"modeles": evolution.series_modeles(rel), "changements": evolution.changements(rel), "releves": [r[0] for r in rel]}
    SORTIE.mkdir(parents=True, exist_ok=True)
    evolution.flux_atom(evol["changements"], RACINE / "site" / "flux.xml")
    for nom, data in (("versions", versions), ("offres", offres), ("bornes", bornes), ("evolution", evol),
                      ("historique", historique), ("meta", meta), ("entretien", entretien),
                      ("organismes", organismes), ("fiscalite", fiscalite), ("tco", tco), ("regions", regions), ("occasions", occasions), ("occasions_stock", occ_stock)):
        (SORTIE / f"{nom}.json").write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    import traduire_nl
    traduire_nl.main()
    import pages_modeles
    n_pages = pages_modeles.generer(versions, offres)
    print(f"site/modeles et site/nl/modellen : {n_pages} pages de modèle par langue, sitemap.xml")
    print(f"site/data : {len(versions)} versions, {len(offres)} offres, {len(bornes)} bornes, "
          f"{len(historique)} séries d'historique, {len(evol['releves'])} relevé(s), {len(evol['changements']['liste'])} changement(s)")


if __name__ == "__main__":
    main()
