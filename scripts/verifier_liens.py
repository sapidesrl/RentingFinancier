"""Vérifie les liens sources et les images utilisés par le site.

Usage : python3 scripts/verifier_liens.py [--max N]
Produit output/liens.md : liens en erreur (404, 410, 5xx, DNS…), liens bloqués pour les robots
(401/403/429 ou délai dépassé : à vérifier à la main), et statistiques. Code de sortie 0 dans tous les cas.
"""
import csv
import sys
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
UA = "Mozilla/5.0 (compatible; verificateur-liens-comparatif-ve/1.0)"
SOURCES = [
    ("output/prix_be.csv", ["url_source"]), ("output/offres_renting.csv", ["url_source"]),
    ("data/modeles_ref.csv", ["url_page", "url_image"]), ("data/caracteristiques.csv", ["url_source"]),
    ("data/entretien.csv", ["url"]), ("data/organismes.csv", ["url"]), ("data/fiscalite.csv", ["url"]),
    ("data/regions_fiscalite.csv", ["url"]), ("data/bornes.csv", ["url"]), ("data/tco_definitions.csv", ["url"]),
]


def collecter():
    urls = {}
    for fichier, cols in SOURCES:
        p = RACINE / fichier
        if not p.exists():
            continue
        with p.open(encoding="utf-8", newline="") as f:
            for r in csv.DictReader(f):
                for c in cols:
                    u = (r.get(c) or "").strip()
                    if u.startswith("http"):
                        urls.setdefault(u, set()).add(f"{fichier}:{c}" + (f" ({r.get('marque', '')} {r.get('modele', '')})".rstrip(" ()") if r.get("marque") else ""))
    return urls


def tester(u):
    for methode in ("HEAD", "GET"):
        try:
            req = urllib.request.Request(u, method=methode, headers={"User-Agent": UA, "Accept": "*/*"})
            with urllib.request.urlopen(req, timeout=20) as r:
                return u, r.status
        except urllib.error.HTTPError as e:
            if methode == "HEAD" and e.code in (403, 405, 400, 404, 501):
                continue
            return u, e.code
        except Exception as e:  # DNS, timeout, TLS…
            if methode == "HEAD":
                continue
            return u, f"erreur : {type(e).__name__}"
    return u, "inconnu"


def main():
    n_max = int(sys.argv[sys.argv.index("--max") + 1]) if "--max" in sys.argv else None
    urls = collecter()
    liste = sorted(urls)[:n_max] if n_max else sorted(urls)
    with ThreadPoolExecutor(max_workers=12) as ex:
        res = dict(ex.map(tester, liste))
    # Délai dépassé : plusieurs constructeurs (BMW, Mini, Ford…) laissent les robots sans réponse alors que le site marche dans un navigateur.
    lent = lambda s: isinstance(s, str) and "Timeout" in s
    casses = {u: s for u, s in res.items() if ((isinstance(s, int) and (s in (404, 410) or s >= 500)) or isinstance(s, str)) and not lent(s)}
    bloques = {u: s for u, s in res.items() if s in (401, 403, 429) or lent(s)}
    ok = len(res) - len(casses) - len(bloques)
    L = [f"# Vérification des liens – {date.today().strftime('%d/%m/%Y')}", "",
         f"{len(res)} liens testés : {ok} OK, {len(casses)} en erreur, {len(bloques)} bloqués pour les robots (à vérifier à la main).", ""]
    if casses:
        L += ["## Liens en erreur", "", "| Statut | Lien | Utilisé dans |", "|---|---|---|"]
        L += [f"| {s} | {u} | {'; '.join(sorted(urls[u]))[:200]} |" for u, s in sorted(casses.items())]
        L.append("")
    if bloques:
        L += ["## Bloqués pour les robots ou sans réponse (souvent normaux : le lien marche dans un navigateur)", ""]
        L += [f"- {s} {u}" for u, s in sorted(bloques.items())]
    # résumé publié sur le site (onglet Méthode) : data/liens_etat.json
    import json
    (RACINE / "data" / "liens_etat.json").write_text(json.dumps({
        "date": date.today().isoformat(), "testes": len(res), "ok": ok, "erreurs": len(casses), "bloques": len(bloques),
        "liste_erreurs": [{"url": u, "statut": str(s)} for u, s in sorted(casses.items())]}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    out = RACINE / "output" / "liens.md"
    out.write_text("\n".join(L) + "\n", encoding="utf-8")
    print(f"{len(res)} liens : {ok} OK, {len(casses)} en erreur, {len(bloques)} bloqués → {out.relative_to(RACINE)}")


if __name__ == "__main__":
    main()
