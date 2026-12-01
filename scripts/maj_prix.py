"""Outil de mise à jour mensuelle des prix et des offres.

Usage :
  python3 scripts/maj_prix.py etat                 # ce qui est à revérifier (offres expirées, tarifs anciens) -> output/a_verifier.md
  python3 scripts/maj_prix.py archiver             # copie output/*.csv dans output/historique/AAAA-MM-JJ/
  python3 scripts/maj_prix.py remplacer "Marque"   # archive puis retire les lignes de cette marque des deux CSV (avant nouvelle collecte)
  python3 scripts/maj_prix.py ecarts               # compare les prix actuels au dernier archivage -> output/ecarts_prix.md
  python3 scripts/maj_prix.py publier              # valider.py + build_site.py (+ export_classeur.py)

Déroulé conseillé chaque mois : voir MISE_A_JOUR.md.
"""
import csv
import re
import shutil
import subprocess
import sys
from collections import defaultdict
from datetime import date, datetime
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
OUT = RACINE / "output"
HIST = OUT / "historique"
FICHIERS = ("prix_be.csv", "offres_renting.csv")
AGE_MAX_JOURS = 45


def lire(p):
    with p.open(encoding="utf-8", newline="") as f:
        r = csv.DictReader(f)
        return r.fieldnames, list(r)


def ecrire(p, champs, lignes):
    with p.open("w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=champs)
        w.writeheader()
        w.writerows(lignes)


def num(v):
    try:
        return float(str(v).replace(",", "."))
    except (TypeError, ValueError):
        return None


def fin_validite(txt):
    txt = re.sub(r"(relevée?|consultée?|lue?) le \d{2}/\d{2}/\d{4}", "", txt or "")  # date de relevé, pas de fin
    d = re.findall(r"(\d{2})/(\d{2})/(\d{4})", txt)
    return date(int(d[-1][2]), int(d[-1][1]), int(d[-1][0])) if d else None


def date_releve(row):
    m = re.search(r"relevé le (\d{2})/(\d{2})/(\d{4})", row.get("remarque", ""))
    if m:
        return date(int(m[3]), int(m[2]), int(m[1]))
    try:
        return datetime.strptime(row.get("date_tarif", ""), "%Y-%m-%d").date()
    except ValueError:
        return None


def archiver(etiquette=None):
    cible = HIST / (etiquette or date.today().isoformat())
    cible.mkdir(parents=True, exist_ok=True)
    for f in FICHIERS + ("journal.md",):
        if (OUT / f).exists():
            shutil.copy2(OUT / f, cible / f)
    print(f"Archivé dans {cible.relative_to(RACINE)}")
    return cible


def etat():
    auj = date.today()
    _, prix = lire(OUT / "prix_be.csv")
    _, offres = lire(OUT / "offres_renting.csv")
    lignes = [f"# À vérifier au {auj.strftime('%d/%m/%Y')}", ""]

    par_marque = defaultdict(lambda: {"exp": 0, "sans": 0, "ok": 0, "prix_vieux": 0, "prix": 0, "dates": set()})
    for o in offres:
        fv = fin_validite(o["validite"])
        k = "sans" if not fv else ("exp" if fv < auj else "ok")
        par_marque[o["marque"]][k] += 1
    for p in prix:
        d = date_releve(p)
        s = par_marque[p["marque"]]
        s["prix"] += 1
        if d:
            s["dates"].add(d)
            if (auj - d).days > AGE_MAX_JOURS:
                s["prix_vieux"] += 1

    lignes += ["| Marque | Prix relevés | Plus vieux que 45 j | Dernier relevé | Offres valables | Expirées | Sans date |",
               "|---|---|---|---|---|---|---|"]
    prioritaires = []
    for m, s in sorted(par_marque.items()):
        dern = max(s["dates"]).strftime("%d/%m/%Y") if s["dates"] else "—"
        lignes.append(f"| {m} | {s['prix']} | {s['prix_vieux']} | {dern} | {s['ok']} | {s['exp']} | {s['sans']} |")
        if s["exp"] or s["prix_vieux"] or (s["sans"] and not s["ok"]):
            prioritaires.append(m)
    lignes += ["", "## Marques à reprendre en priorité", ""]
    lignes += [f"- {m}" for m in prioritaires] or ["- aucune"]
    lignes += ["", "## Offres expirées", ""]
    for o in offres:
        fv = fin_validite(o["validite"])
        if fv and fv < auj:
            lignes.append(f"- {o['marque']} {o['modele']} – {o['version_offre']} ({o['type_contrat']}, {o['loyer_htva']} €) : fin {fv.strftime('%d/%m/%Y')} – {o['url_source']}")
    (OUT / "a_verifier.md").write_text("\n".join(lignes) + "\n", encoding="utf-8")
    print("\n".join(lignes[:4 + len(par_marque) + 2]))
    print(f"\nDétail écrit dans output/a_verifier.md ({len(prioritaires)} marque(s) prioritaire(s)).")


def remplacer(marque):
    # Une seule archive par jour : la première (avant tout retrait) fait foi.
    if not (HIST / date.today().isoformat() / "prix_be.csv").exists():
        archiver()
    for f in FICHIERS:
        champs, rows = lire(OUT / f)
        garde = [r for r in rows if r["marque"] != marque]
        ecrire(OUT / f, champs, garde)
        print(f"{f} : {len(rows) - len(garde)} ligne(s) « {marque} » retirée(s), {len(garde)} conservée(s)")
    print(f"Collectez maintenant « {marque} » (voir MISE_A_JOUR.md), puis lancez : python3 scripts/maj_prix.py ecarts")


def ecarts():
    snaps = sorted(p for p in HIST.iterdir() if (p / "prix_be.csv").exists()) if HIST.exists() else []
    if not snaps:
        sys.exit("Aucun archivage : lancez d'abord « archiver ».")
    ref = snaps[-1]
    _, ancien = lire(ref / "prix_be.csv")
    _, actuel = lire(OUT / "prix_be.csv")
    cle = lambda r: (r["marque"], r["modele"], r["motorisation"], r["finition"])
    a = {cle(r): num(r["prix_tvac"]) for r in ancien}
    n = {cle(r): num(r["prix_tvac"]) for r in actuel}
    hausse, baisse, nouv, disp = [], [], [], []
    for k, v in n.items():
        if k not in a:
            nouv.append((k, v))
        elif v is not None and a[k] is not None and abs(v - a[k]) >= 1:
            (hausse if v > a[k] else baisse).append((k, a[k], v))
    disp = [(k, v) for k, v in a.items() if k not in n]
    L = [f"# Écarts de prix TVAC : {ref.name} → aujourd'hui", "",
         f"{len(hausse)} hausse(s), {len(baisse)} baisse(s), {len(nouv)} nouvelle(s) version(s), {len(disp)} version(s) disparue(s)", ""]
    for titre, liste in (("Hausses", hausse), ("Baisses", baisse)):
        L += [f"## {titre}", ""] + [f"- {' · '.join(k)} : {o:,.0f} € → {v:,.0f} € ({v - o:+,.0f} €)".replace(",", " ") for k, o, v in sorted(liste)] + [""]
    L += ["## Nouvelles versions", ""] + [f"- {' · '.join(k)} : {v:,.0f} €".replace(",", " ") for k, v in sorted(nouv) if v] + [""]
    L += ["## Versions disparues (à vérifier : retirées du catalogue ou non relevées ?)", ""] + [f"- {' · '.join(k)}" for k, _ in sorted(disp)]
    (OUT / "ecarts_prix.md").write_text("\n".join(L) + "\n", encoding="utf-8")
    print("\n".join(L[:4]))
    print("Détail : output/ecarts_prix.md")


def publier():
    for cmd in (["scripts/valider.py"], ["scripts/build_site.py"], ["scripts/export_classeur.py"]):
        print(f"$ python3 {' '.join(cmd)}")
        subprocess.run([sys.executable, *cmd], cwd=RACINE, check=cmd[0] != "scripts/valider.py")
    print("\nVérifiez puis publiez : git add -A && git commit -m \"Mise à jour des prix\" && git push")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    c = sys.argv[1]
    if c == "etat":
        etat()
    elif c == "archiver":
        archiver(sys.argv[2] if len(sys.argv) > 2 else None)
    elif c == "remplacer" and len(sys.argv) > 2:
        remplacer(sys.argv[2])
    elif c == "ecarts":
        ecarts()
    elif c == "publier":
        publier()
    else:
        sys.exit(__doc__)
