"""Évolution des prix et des offres entre les relevés mensuels.

Utilisé par scripts/build_site.py. Sources : les archives output/historique/AAAA-MM-JJ/
(créées par « python3 scripts/maj_prix.py archiver ») + l'état actuel de output/.
Produit :
- par modèle : série du prix d'entrée TVAC et du loyer de renting financier le plus bas ;
- la liste des changements entre les deux derniers relevés (prix, versions, offres) ;
- un flux Atom (site/flux.xml) pour être averti des changements.
"""
import csv
from datetime import date
from pathlib import Path
from xml.sax.saxutils import escape

RACINE = Path(__file__).resolve().parent.parent
SITE_URL = "https://sapidesrl.github.io/RentingFinancier/"


def _num(v):
    try:
        return round(float(str(v).replace(",", ".")), 2)
    except (TypeError, ValueError):
        return None


def _lire(p):
    if not p.exists():
        return []
    with p.open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def releves():
    """Liste (date, prix, offres) : archives puis état actuel s'il est plus récent."""
    out = []
    d = RACINE / "output" / "historique"
    if d.exists():
        for rep in sorted(p for p in d.iterdir() if p.is_dir()):
            out.append((rep.name, _lire(rep / "prix_be.csv"), _lire(rep / "offres_renting.csv")))
    actuel = (date.today().isoformat(), _lire(RACINE / "output" / "prix_be.csv"), _lire(RACINE / "output" / "offres_renting.csv"))
    if not out or out[-1][0] < actuel[0]:
        out.append(actuel)
    elif out[-1][0] == actuel[0]:
        out[-1] = actuel  # même jour : l'état actuel fait foi
    return out


def _cle_v(r):
    return "|".join([r["marque"], r["modele"], r["motorisation"], r["finition"]])


def _cle_o(r):
    return "|".join([r["marque"], r["modele"], r["version_offre"], r["type_contrat"], r.get("duree_mois", "")])


def series_modeles(rel):
    s = {}
    for jour, prix, offres in rel:
        pm, lm = {}, {}
        for r in prix:
            v = _num(r["prix_tvac"])
            if v:
                k = f'{r["marque"]}|{r["modele"]}'
                pm[k] = min(pm.get(k, v), v)
        for r in offres:
            v = _num(r["loyer_htva"])
            if v and r["type_contrat"] == "renting_financier":
                k = f'{r["marque"]}|{r["modele"]}'
                lm[k] = min(lm.get(k, v), v)
        for k, v in pm.items():
            s.setdefault(k, {"prix": [], "loyer": []})["prix"].append([jour, v])
        for k, v in lm.items():
            s.setdefault(k, {"prix": [], "loyer": []})["loyer"].append([jour, v])
    return s


def changements(rel):
    if len(rel) < 2:
        return {"de": None, "a": rel[-1][0] if rel else None, "liste": []}
    (d0, p0, o0), (d1, p1, o1) = rel[-2], rel[-1]
    L = []
    a = {_cle_v(r): _num(r["prix_tvac"]) for r in p0}
    b = {_cle_v(r): _num(r["prix_tvac"]) for r in p1}
    for k in sorted(set(a) | set(b)):
        m, mo, mot, fin = k.split("|")
        base = {"marque": m, "modele": mo, "detail": f"{mot}{' – ' + fin if fin else ''}"}
        if k not in a:
            L.append({**base, "type": "nouvelle_version", "apres": b[k]})
        elif k not in b:
            L.append({**base, "type": "version_retiree", "avant": a[k]})
        elif a[k] and b[k] and a[k] != b[k]:
            L.append({**base, "type": "prix", "avant": a[k], "apres": b[k]})
    a = {_cle_o(r): _num(r["loyer_htva"]) for r in o0}
    b = {_cle_o(r): (_num(r["loyer_htva"]), r) for r in o1}
    for k, (v, r) in sorted(b.items()):
        base = {"marque": r["marque"], "modele": r["modele"], "detail": f'{r["version_offre"]} ({r["type_contrat"].replace("_", " ")}, {r.get("duree_mois", "")} mois)'}
        if k not in a:
            L.append({**base, "type": "nouvelle_offre", "apres": v})
        elif a[k] and v and a[k] != v:
            L.append({**base, "type": "loyer", "avant": a[k], "apres": v})
    return {"de": d0, "a": d1, "liste": L}


LIB = {"prix": "Prix modifié", "nouvelle_version": "Nouvelle version", "version_retiree": "Version retirée",
       "nouvelle_offre": "Nouvelle offre de loyer", "loyer": "Loyer modifié"}


def _eur(v):
    return "—" if v is None else f"{v:,.0f} €".replace(",", " ")


def flux_atom(ch, chemin):
    maj = (ch.get("a") or date.today().isoformat()) + "T06:00:00Z"
    entrees = []
    for i, c in enumerate(ch["liste"][:300]):
        val = (f'{_eur(c.get("avant"))} → {_eur(c.get("apres"))}' if c.get("avant") is not None and c.get("apres") is not None
               else _eur(c.get("apres") if c.get("apres") is not None else c.get("avant")))
        titre = f'{LIB[c["type"]]} : {c["marque"]} {c["modele"]} – {c["detail"]} : {val}'
        entrees.append(f"""  <entry>
    <id>{SITE_URL}#maj-{ch['a']}-{i}</id>
    <title>{escape(titre)}</title>
    <updated>{maj}</updated>
    <link href="{SITE_URL}#voitures"/>
  </entry>""")
    if not entrees:
        entrees.append(f"""  <entry>
    <id>{SITE_URL}#maj-{ch.get('a')}</id>
    <title>Relevé du {ch.get('a')} : pas de changement détecté par rapport au relevé précédent{'' if ch.get('de') else ' (premier relevé)'}</title>
    <updated>{maj}</updated>
    <link href="{SITE_URL}"/>
  </entry>""")
    xml = f"""<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>Voitures électriques – prix et offres de renting en Belgique : changements</title>
  <id>{SITE_URL}flux.xml</id>
  <link href="{SITE_URL}"/>
  <link rel="self" href="{SITE_URL}flux.xml"/>
  <updated>{maj}</updated>
{chr(10).join(entrees)}
</feed>
"""
    Path(chemin).write_text(xml, encoding="utf-8")
