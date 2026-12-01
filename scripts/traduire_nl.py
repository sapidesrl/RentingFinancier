"""Génère la version néerlandaise du site (site/nl/index.html) à partir de site/index.html.

Usage : python3 scripts/traduire_nl.py   (appelé aussi par scripts/build_site.py)
Dictionnaire : data/i18n_nl.json
  - "textes" : texte français exact (espaces normalisés) -> texte néerlandais ;
  - "regles" : expressions régulières (syntaxe JavaScript) pour les fragments générés par app.js.
Le dictionnaire est aussi copié dans site/data/i18n_nl.json : app.js l'utilise pour traduire
les textes générés quand la page est en néerlandais. Les textes fixes sans traduction sont
listés dans output/i18n_manquants.md.

Données (remarques, conditions, contenu des formules…) : data/traductions_nl.json (français exact → néerlandais),
pour les champs listés dans "champs_donnees" de data/i18n_nl.json. Seules les traductions utilisées par les
données actuelles sont copiées dans site/data/i18n_nl.json. Les textes sans traduction sont écrits dans
output/i18n_donnees_manquantes.json (à compléter puis à fusionner : python3 scripts/traduire_nl.py --fusionner).
"""
import sys
import html as htmlmod
import json
import re
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
ATTRS = ("placeholder", "title", "aria-label")


FICHIER_DONNEES = RACINE / "data" / "traductions_nl.json"


def textes_donnees(champs):
    """Textes libres des données publiées (site/data) : (traductions utilisées, textes sans traduction)."""
    tr = json.loads(FICHIER_DONNEES.read_text(encoding="utf-8")) if FICHIER_DONNEES.exists() else {}
    vus = []
    for jeu, cs in champs.items():
        f = RACINE / "site" / "data" / f"{jeu}.json"
        if not f.exists():
            continue
        d = json.loads(f.read_text(encoding="utf-8"))
        for x in (d.values() if isinstance(d, dict) else d):
            for c in cs:
                v = x.get(c) if isinstance(x, dict) else None
                if isinstance(v, str) and re.search(r"[A-Za-zÀ-ÿ]{3}", v) and not v.startswith("http"):
                    vus.append(v.strip())
    vus = sorted(set(vus))
    return {v: tr[v] for v in vus if tr.get(v)}, [v for v in vus if not tr.get(v)]


def fusionner():
    """Ajoute à data/traductions_nl.json les traductions complétées dans output/i18n_donnees_manquantes.json."""
    tr = json.loads(FICHIER_DONNEES.read_text(encoding="utf-8")) if FICHIER_DONNEES.exists() else {}
    nouv = json.loads((RACINE / "output" / "i18n_donnees_manquantes.json").read_text(encoding="utf-8"))
    ajout = {k: v.strip() for k, v in nouv.items() if v and v.strip()}
    tr.update(ajout)
    FICHIER_DONNEES.write_text(json.dumps(dict(sorted(tr.items())), ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{len(ajout)} traduction(s) ajoutée(s) à {FICHIER_DONNEES.relative_to(RACINE)} ({len(tr)} au total)")


def main():
    d = json.loads((RACINE / "data" / "i18n_nl.json").read_text(encoding="utf-8"))
    T = d["textes"]
    html = (RACINE / "site" / "index.html").read_text(encoding="utf-8")
    manquants = []

    # 1) le guide néerlandais abrégé et le sélecteur de langue du guide ne servent qu'à la page française
    html = re.sub(r'\s*<div class="lang-toggle".*?</div>', "", html, count=1, flags=re.S)
    html = re.sub(r'\s*<div class="guide" id="guide-nl".*?\n   </div>\n', "\n", html, count=1, flags=re.S)

    # 2) textes entre balises (hors script / style)
    def trad_texte(m):
        brut = m.group(1)
        t = htmlmod.unescape(" ".join(brut.split()))
        if not t or not re.search(r"[A-Za-zÀ-ÿ]{2}", t):
            return m.group(0)
        if t in T:
            pre = brut[: len(brut) - len(brut.lstrip())]
            post = brut[len(brut.rstrip()):]
            return ">" + pre + htmlmod.escape(T[t], quote=False) + post + "<"
        manquants.append(t)
        return m.group(0)

    parties = re.split(r"(<script.*?</script>|<style.*?</style>)", html, flags=re.S)
    for i, p in enumerate(parties):
        if p.startswith("<script") or p.startswith("<style"):
            continue
        p = re.sub(r">([^<>]+)<", trad_texte, p)

        def trad_attr(m):
            v = htmlmod.unescape(" ".join(m.group(2).split()))
            if v in T:
                return f'{m.group(1)}="{htmlmod.escape(T[v])}"'
            if re.search(r"[A-Za-zÀ-ÿ]{3}", v):
                manquants.append(v)
            return m.group(0)
        p = re.sub(r'\b(%s)="([^"]*)"' % "|".join(ATTRS), trad_attr, p)
        parties[i] = p
    html = "".join(parties)

    # pages fixes des modèles : version néerlandaise
    html = html.replace('href="modeles/"', 'href="nl/modellen/"')
    # 3) langue, base des liens relatifs, lien vers la version française
    html = html.replace('<html lang="fr">', '<html lang="nl">', 1)
    html = html.replace("<head>", '<head>\n<base href="../">', 1)
    html = html.replace('id="lang-switch" href="nl/" hreflang="nl" title="Nederlandstalige versie">NL<',
                        'id="lang-switch" href="./" hreflang="fr" title="Version française">FR<', 1)

    out = RACINE / "site" / "nl"
    out.mkdir(exist_ok=True)
    (out / "index.html").write_text(html, encoding="utf-8")
    (RACINE / "site" / "data").mkdir(exist_ok=True)
    donnees, manq_d = textes_donnees(d.get("champs_donnees", {}))
    (RACINE / "site" / "data" / "i18n_nl.json").write_text(json.dumps({"textes": T, "regles": d["regles"], "champs_donnees": d.get("champs_donnees", {}), "donnees": donnees}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    (RACINE / "output" / "i18n_donnees_manquantes.json").write_text(json.dumps({x: "" for x in manq_d}, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"données : {len(donnees)} texte(s) traduit(s), {len(manq_d)} sans traduction (output/i18n_donnees_manquantes.json)")
    m = sorted(set(manquants))
    (RACINE / "output" / "i18n_manquants.md").write_text("# Textes fixes sans traduction néerlandaise\n\n" + "\n".join(f"- {x}" for x in m) + "\n", encoding="utf-8")
    print(f"site/nl/index.html : {len(m)} texte(s) fixe(s) sans traduction (output/i18n_manquants.md)")


if __name__ == "__main__":
    if "--fusionner" in sys.argv:
        fusionner()
    main()
