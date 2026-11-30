"""Surveille les listes de prix PDF officielles utilisées par le site.

Usage :
  python3 scripts/surveiller_listes.py          # compare à l'état mémorisé, écrit output/listes.md
  python3 scripts/surveiller_listes.py --maj    # mémorise l'état actuel (après la mise à jour mensuelle)

Pour chaque PDF cité comme source dans output/prix_be.csv, le script lit l'en-tête HTTP
(Last-Modified, ETag, taille) et le compare à data/listes_prix_etat.json :
- empreinte différente  -> « liste modifiée » (nouveaux prix probables) ;
- 404 / 410             -> « lien disparu » (une nouvelle liste a sans doute remplacé l'ancienne) ;
- 401 / 403 / délai     -> « non vérifiable automatiquement » : le site bloque les robots ;
  à contrôler dans un navigateur (procédure : MISE_A_JOUR.md, section 12).
Code de sortie 0 ; la première ligne de output/listes.md indique s'il y a du nouveau.

  python3 scripts/surveiller_listes.py --importer fichier.tsv
      importe un contrôle fait dans un navigateur (lignes : url <TAB> statut <TAB> Last-Modified <TAB> taille),
      signale les listes modifiées depuis le contrôle précédent et mémorise le nouvel état.
"""
import csv
import json
import sys
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
ETAT = RACINE / "data" / "listes_prix_etat.json"
UA = "Mozilla/5.0 (compatible; surveillance-listes-prix-comparatif-ve/1.0)"


def listes():
    out = {}
    with (RACINE / "output" / "prix_be.csv").open(encoding="utf-8", newline="") as f:
        for r in csv.DictReader(f):
            u = r["url_source"].strip()
            if u.lower().split("?")[0].endswith(".pdf"):
                e = out.setdefault(u, {"marque": r["marque"], "modeles": set(), "date_tarif": r["date_tarif"]})
                e["modeles"].add(r["modele"])
    return out


def empreinte(u):
    try:
        req = urllib.request.Request(u, method="HEAD", headers={"User-Agent": UA})
        with urllib.request.urlopen(req, timeout=25) as r:
            h = r.headers
            return u, {"statut": r.status, "empreinte": "|".join(x or "" for x in (h.get("Last-Modified"), h.get("ETag"), h.get("Content-Length"))),
                       "modifie_le": h.get("Last-Modified") or ""}
    except urllib.error.HTTPError as e:
        return u, {"statut": e.code}
    except Exception as e:  # délai, DNS, TLS
        return u, {"statut": type(e).__name__}


def plus_recent(last_modified, depuis):
    """Vrai si le fichier a été modifié le jour de la dernière collecte ou après (date ISO)."""
    from email.utils import parsedate_to_datetime
    try:
        return parsedate_to_datetime(last_modified).date() >= date.fromisoformat(depuis)
    except (TypeError, ValueError):
        return False


def importer(chemin):
    ancien = json.loads(ETAT.read_text(encoding="utf-8")) if ETAT.exists() else {}
    L = listes(); modif = []; recents = []
    for ligne in Path(chemin).read_text(encoding="utf-8").splitlines():
        if not ligne.strip():
            continue
        u, statut, lm, taille = (ligne.split("\t") + ["", "", ""])[:4]
        e = ancien.setdefault(u, {})
        nav = f"{lm}|{taille}"
        if e.get("navigateur") and e["navigateur"] != nav:
            info = L.get(u, {"marque": "?", "modeles": set(), "date_tarif": ""})
            modif.append(f'- {info["marque"]} {", ".join(sorted(info["modeles"]))} – tarif connu du {info["date_tarif"]} – modifié le {lm} – {u}')
        e.update({"navigateur": nav, "statut_navigateur": statut, "modifie_le": lm, "controle_le": date.today().isoformat()})
        info = L.get(u)
        if info and lm and plus_recent(lm, ancien.get("_collecte", "2026-11-30")):
            recents.append(f'- {info["marque"]} {", ".join(sorted(info["modeles"]))} – tarif relevé du {info["date_tarif"]}, fichier modifié le {lm} – {u}')
    ETAT.write_text(json.dumps(ancien, ensure_ascii=False, indent=1, sort_keys=True), encoding="utf-8")
    print(f"{len(modif)} liste(s) modifiée(s) depuis le contrôle précédent" + ("\n" + "\n".join(modif) if modif else ""))
    print(f"{len(recents)} fichier(s) modifié(s) depuis la dernière collecte du {ancien.get('_collecte', '2026-11-30')} (à relire)" + ("\n" + "\n".join(recents) if recents else ""))


def main():
    if "--importer" in sys.argv:
        return importer(sys.argv[sys.argv.index("--importer") + 1])
    L = listes()
    with ThreadPoolExecutor(max_workers=8) as ex:
        res = dict(ex.map(empreinte, L))
    ancien = json.loads(ETAT.read_text(encoding="utf-8")) if ETAT.exists() else {}
    modif, disparus, bloques, ok = [], [], [], []
    for u, r in res.items():
        info = L[u]; nom = f'{info["marque"]} {", ".join(sorted(info["modeles"]))}'
        s = r["statut"]
        if s == 200:
            a = ancien.get(u, {}).get("empreinte")
            (modif if a and a != r["empreinte"] else ok).append((nom, u, info["date_tarif"], r.get("modifie_le", "")))
        elif s in (404, 410):
            disparus.append((nom, u, info["date_tarif"], s))
        else:
            bloques.append((nom, u, info["date_tarif"], s))
    nouveau = bool(modif or disparus)
    T = [f"# Listes de prix – contrôle du {date.today().strftime('%d/%m/%Y')}", "",
         ("**Du nouveau** : " if nouveau else "Rien de nouveau détecté : ") +
         f"{len(modif)} liste(s) modifiée(s), {len(disparus)} lien(s) disparu(s), {len(ok)} inchangée(s), {len(bloques)} non vérifiable(s) automatiquement.", ""]
    if modif:
        T += ["## Listes modifiées (relever les nouveaux prix)", ""] + [f"- {n} – tarif connu du {d} – fichier modifié le {m} – {u}" for n, u, d, m in modif] + [""]
    if disparus:
        T += ["## Liens disparus (une nouvelle liste les a probablement remplacés)", ""] + [f"- {n} – tarif du {d} – {u} ({s})" for n, u, d, s in disparus] + [""]
    if bloques:
        T += ["## Non vérifiables automatiquement (site protégé contre les robots) – à contrôler dans un navigateur", ""] + \
             [f"- {n} – tarif connu du {d} – {u}" for n, u, d, s in sorted(bloques)] + [""]
    (RACINE / "output" / "listes.md").write_text("\n".join(T) + "\n", encoding="utf-8")
    if "--maj" in sys.argv:
        etat = {u: {k: v for k, v in r.items()} for u, r in res.items() if r["statut"] == 200}
        etat.update({u: v for u, v in ancien.items() if u not in etat and (u in L or u.startswith("_"))})
        etat["_collecte"] = date.today().isoformat()
        ETAT.write_text(json.dumps(etat, ensure_ascii=False, indent=1, sort_keys=True), encoding="utf-8")
        print(f"état mémorisé pour {len(etat)} liste(s)")
    print(T[2])


if __name__ == "__main__":
    main()
