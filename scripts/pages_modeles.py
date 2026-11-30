"""Pages fixes par modèle (FR et NL), index des modèles et plan du site (sitemap.xml, à déclarer dans Google Search Console : un robots.txt de sous-dossier n'est pas lu).

Appelé par scripts/build_site.py. Les pages se lisent sans JavaScript (partage, envoi au comptable, moteurs de recherche)
et renvoient vers l'application pour le calcul du coût net (société ou indépendant).
"""
import html
import re
import shutil
import unicodedata
from datetime import date
from pathlib import Path
from urllib.parse import quote

RACINE = Path(__file__).resolve().parent.parent
SITE_URL = "https://sapidesrl.github.io/RentingFinancier/"
E = lambda s: html.escape(str(s if s is not None else ""), quote=True)

L = {
    "fr": dict(dossier="modeles", accueil="Accueil", modeles="Modèles", titre_site="Voitures électriques · renting financier · Belgique",
               titre="{m} : prix belges, finitions et offres de renting", desc="{m} : {n} version(s) de {p1} à {p2} TVAC, prix catalogue belges relevés sur le site officiel de la marque, et {o} offre(s) de loyer publiées.",
               prix="Prix catalogue belges", de_a="De {p1} à {p2} TVAC", versions="{n} version(s)", auto="autonomie WLTP jusqu'à {a} km", batt="batterie jusqu'à {b} kWh",
               cols_v=["Motorisation", "Finition", "Transmission", "Batterie", "Autonomie WLTP", "Prix TVAC", "Prix HTVA", "Tarif du", "Source"],
               offres="Offres de loyer publiées", cols_o=["Version", "Contrat", "Loyer HTVA", "Durée", "km/an", "Organisme", "Validité", "Source"],
               aucune="Aucune offre de loyer publiée relevée pour ce modèle.", expiree="expirée", jusqu="jusqu'au {d}", validite_inc="non précisée",
               cta="Calculer le coût net (société ou indépendant) et comparer", tous="Tous les modèles", source="source", mois="mois",
               ref="Page officielle du modèle", note="Prix catalogue hors remise et offres relevés sur les sites officiels belges ; données du {d}. Ce site est un outil de comparaison : il ne constitue ni une offre ni un conseil financier ou fiscal.",
               index_titre="Voitures électriques en Belgique : tous les modèles", index_desc="Prix catalogue belges et offres de renting de {n} modèles 100 % électriques.",
               index_h1="Tous les modèles électriques ({n})", dès="dès {p} TVAC", offres_n="{o} offre(s) de loyer",
               trans={"FWD": "Traction", "RWD": "Propulsion", "AWD": "4 roues motrices"},
               types={"renting_financier": "Renting financier", "leasing_operationnel": "Leasing opérationnel", "leasing_financier": "Leasing financier", "credit": "Crédit"},
               autre="NL", autre_titre="Nederlandstalige versie", appli="Ouvrir l'application"),
    "nl": dict(dossier="nl/modellen", accueil="Startpagina", modeles="Modellen", titre_site="Elektrische wagens · financiële renting · België",
               titre="{m}: Belgische prijzen, uitvoeringen en rentingaanbiedingen", desc="{m}: {n} versie(s) van {p1} tot {p2} incl. btw, Belgische catalogusprijzen van de officiële website van het merk, en {o} gepubliceerd(e) huuraanbod(en).",
               prix="Belgische catalogusprijzen", de_a="Van {p1} tot {p2} incl. btw", versions="{n} versie(s)", auto="WLTP-rijbereik tot {a} km", batt="batterij tot {b} kWh",
               cols_v=["Motorisatie", "Uitvoering", "Aandrijving", "Batterij", "WLTP-rijbereik", "Prijs incl. btw", "Prijs excl. btw", "Tarief van", "Bron"],
               offres="Gepubliceerde huuraanbiedingen", cols_o=["Versie", "Contract", "Huur excl. btw", "Duur", "km/jaar", "Organisme", "Geldigheid", "Bron"],
               aucune="Geen gepubliceerd huuraanbod opgenomen voor dit model.", expiree="verlopen", jusqu="tot {d}", validite_inc="niet vermeld",
               cta="Nettokost berekenen (vennootschap of zelfstandige) en vergelijken", tous="Alle modellen", source="bron", mois="maanden",
               ref="Officiële pagina van het model", note="Catalogusprijzen zonder korting en aanbiedingen opgenomen op de officiële Belgische websites; gegevens van {d}. Deze site is een vergelijkingsinstrument: hij vormt geen aanbod en geen financieel of fiscaal advies.",
               index_titre="Elektrische wagens in België: alle modellen", index_desc="Belgische catalogusprijzen en rentingaanbiedingen van {n} volledig elektrische modellen.",
               index_h1="Alle elektrische modellen ({n})", dès="vanaf {p} incl. btw", offres_n="{o} huuraanbod(en)",
               trans={"FWD": "Voorwielaandrijving", "RWD": "Achterwielaandrijving", "AWD": "Vierwielaandrijving"},
               types={"renting_financier": "Financiële renting", "leasing_operationnel": "Operationele leasing", "leasing_financier": "Financiële leasing", "credit": "Krediet"},
               autre="FR", autre_titre="Version française", appli="De toepassing openen"),
}


def slug(marque, modele):
    s = unicodedata.normalize("NFKD", f"{marque} {modele}").encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def eur(v, lang):
    if v is None:
        return "—"
    n = f"{round(v):,}"
    return (n.replace(",", " ") + " €") if lang == "fr" else ("€ " + n.replace(",", "."))


def nb(v, lang, dec=0):
    if v is None:
        return "—"
    s = f"{v:,.{dec}f}"
    return s.replace(",", " ").replace(".", ",") if lang == "fr" else s.replace(",", "X").replace(".", ",").replace("X", ".")


def dfr(iso):
    return f"{iso[8:10]}/{iso[5:7]}/{iso[:4]}" if iso else "—"


def gabarit(lang, titre, desc, canon, alt, profondeur, corps, jsonld=""):
    t = L[lang]
    up = "../" * profondeur
    return f"""<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{E(titre)}</title>
<meta name="description" content="{E(desc)}">
<link rel="canonical" href="{E(SITE_URL + canon)}">
<link rel="alternate" hreflang="fr" href="{E(SITE_URL + (canon if lang == 'fr' else alt))}">
<link rel="alternate" hreflang="nl" href="{E(SITE_URL + (alt if lang == 'fr' else canon))}">
<link rel="stylesheet" href="{up}style.css">
<link rel="icon" href="{up}icon.svg" type="image/svg+xml">
<meta name="theme-color" content="#0b0f17">{jsonld}
</head>
<body class="page-fixe">
<header class="top"><div class="wrap">
  <a id="lang-switch" href="{up}{E(alt)}" hreflang="{'nl' if lang == 'fr' else 'fr'}" title="{E(t['autre_titre'])}">{t['autre']}</a>
  <p class="h1-site"><a href="{up}{'nl/' if lang == 'nl' else ''}"><span class="logo" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z"/></svg></span><span>{E(t['titre_site'])}</span></a></p>
</div></header>
<main class="wrap">
{corps}
</main>
<footer class="wrap foot">{E(t['note'].format(d=dfr(date.today().isoformat())))}</footer>
</body>
</html>
"""


def page_modele(lang, marque, modele, vs, os_, cle):
    t = L[lang]
    s = slug(marque, modele)
    nom = f"{marque} {modele}"
    prix = [v["prix_tvac"] for v in vs if v["prix_tvac"]]
    p1, p2 = (min(prix), max(prix)) if prix else (None, None)
    auj = date.today().isoformat()
    os_ = sorted(os_, key=lambda o: ((o.get("fin_validite") or "9999") < auj, o["loyer_htva"] or 0))
    auto = max([v["autonomie_max_km"] or 0 for v in vs] or [0])
    batt = max([v["batterie_kwh"] or 0 for v in vs] or [0])
    img = next((v["url_image"] for v in vs if v.get("url_image")), None)
    page = next((v["url_page"] for v in vs if v.get("url_page")), None)
    faits = [t["de_a"].format(p1=eur(p1, lang), p2=eur(p2, lang)) if p1 else "", t["versions"].format(n=len(vs))]
    if auto:
        faits.append(t["auto"].format(a=nb(auto, lang)))
    if batt:
        faits.append(t["batt"].format(b=nb(batt, lang, 1)))
    lignes_v = "".join(
        f"<tr><td>{E(v['motorisation'])}</td><td>{E(v['finition'])}</td><td>{E(t['trans'].get(v['transmission'] or '', '—'))}</td>"
        f"<td class=\"n\">{nb(v['batterie_kwh'], lang, 1) + ' kWh' if v['batterie_kwh'] else '—'}</td>"
        f"<td class=\"n\">{(nb(v['autonomie_max_km'], lang) + ' km') if v['autonomie_max_km'] else '—'}</td>"
        f"<td class=\"n\"><b>{eur(v['prix_tvac'], lang)}</b></td><td class=\"n\">{eur(v['prix_htva'], lang)}</td>"
        f"<td>{dfr(v['date_tarif'])}</td><td>{'<a href=\"' + E(v['url_source']) + '\" rel=\"noopener nofollow\" target=\"_blank\">' + t['source'] + '</a>' if v.get('url_source') else '—'}</td></tr>"
        for v in sorted(vs, key=lambda v: v["prix_tvac"] or 0))
    def validite(o):
        f = o.get("fin_validite")
        if not f:
            return t["validite_inc"]
        return f'<span class="badge bad">{t["expiree"]} {dfr(f)}</span>' if f < auj else f'<span class="badge ok">{t["jusqu"].format(d=dfr(f))}</span>'
    lignes_o = "".join(
        f"<tr><td>{E(o['version'])}</td><td>{E(t['types'].get(o['type_contrat'], o['type_contrat']))}</td><td class=\"n\"><b>{eur(o['loyer_htva'], lang)}</b></td>"
        f"<td class=\"n\">{(nb(o['duree_mois'], lang) + ' ' + t['mois']) if o.get('duree_mois') else '—'}</td><td class=\"n\">{nb(o.get('km_an'), lang)}</td>"
        f"<td>{E(o.get('organisme') or '—')}</td><td>{validite(o)}</td>"
        f"<td>{'<a href=\"' + E(o['url_source']) + '\" rel=\"noopener nofollow\" target=\"_blank\">' + t['source'] + '</a>' if o.get('url_source') else '—'}</td></tr>"
        for o in os_)
    th = lambda cols: "<tr>" + "".join(f"<th{' class=\"n\"' if c in ('Batterie', 'Batterij', 'Autonomie WLTP', 'WLTP-rijbereik', 'Prix TVAC', 'Prix HTVA', 'Prijs incl. btw', 'Prijs excl. btw', 'Loyer HTVA', 'Huur excl. btw', 'Durée', 'Duur', 'km/an', 'km/jaar') else ''}>{c}</th>" for c in cols) + "</tr>"
    up = "../" if lang == "fr" else "../../"
    appli = f"{up}{'nl/' if lang == 'nl' else ''}#modele={quote(cle)}"
    corps = f"""<nav class="fil" aria-label="Fil d'Ariane"><a href="{up}{'nl/' if lang == 'nl' else ''}">{t['accueil']}</a> › <a href="./">{t['modeles']}</a> › {E(nom)}</nav>
<div class="fiche">
  <div class="fiche-img">{f'<img src="{E(img)}" alt="{E(nom)}" loading="lazy" referrerpolicy="no-referrer">' if img else ''}</div>
  <div>
    <p class="small">{E(marque)}</p>
    <h1>{E(nom)}</h1>
    <p class="faits">{' · '.join(E(f) for f in faits if f)}</p>
    <p><a class="btn" href="{E(appli)}">{E(t['cta'])}</a></p>
    {f'<p class="small"><a href="{E(page)}" rel="noopener nofollow" target="_blank">{t["ref"]}</a></p>' if page else ''}
  </div>
</div>
<h2>{t['prix']}</h2>
<div class="table-wrap"><table class="data">{th(t['cols_v'])}{lignes_v}</table></div>
<h2>{t['offres']}</h2>
{f'<div class="table-wrap"><table class="data">{th(t["cols_o"])}{lignes_o}</table></div>' if os_ else f'<p class="hint">{t["aucune"]}</p>'}
<p><a href="./">{t['tous']}</a> · <a href="{E(appli)}">{t['appli']}</a></p>"""
    desc = t["desc"].format(m=nom, n=len(vs), p1=eur(p1, lang), p2=eur(p2, lang), o=len(os_))
    jsonld = ""
    if p1:
        import json
        jsonld = '\n<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@type": "Product", "name": nom, "brand": {"@type": "Brand", "name": marque},
            "offers": {"@type": "AggregateOffer", "priceCurrency": "EUR", "lowPrice": p1, "highPrice": p2, "offerCount": len(vs)}}, ensure_ascii=False).replace("</", "<\\/") + "</script>"
    canon = f"{t['dossier']}/{s}.html"
    alt = f"{L['nl' if lang == 'fr' else 'fr']['dossier']}/{s}.html"
    return gabarit(lang, t["titre"].format(m=nom), desc, canon, alt, 1 if lang == "fr" else 2, corps, jsonld)


def generer(versions, offres):
    groupes = {}
    for v in versions:
        groupes.setdefault((v["marque"], v["modele"]), {"v": [], "o": []})["v"].append(v)
    for o in offres:
        if (o["marque"], o["modele"]) in groupes:
            groupes[(o["marque"], o["modele"])]["o"].append(o)
    urls = ["", "nl/"]
    for lang in ("fr", "nl"):
        t = L[lang]
        dossier = RACINE / "site" / t["dossier"]
        shutil.rmtree(dossier, ignore_errors=True)
        dossier.mkdir(parents=True)
        cartes = []
        for (marque, modele), g in sorted(groupes.items(), key=lambda kv: (kv[0][0].lower(), kv[0][1].lower())):
            s = slug(marque, modele)
            (dossier / f"{s}.html").write_text(page_modele(lang, marque, modele, g["v"], g["o"], f"{marque}|{modele}"), encoding="utf-8")
            urls.append(f"{t['dossier']}/{s}.html")
            prix = [v["prix_tvac"] for v in g["v"] if v["prix_tvac"]]
            cartes.append(f'<li><a href="{s}.html"><b>{E(marque)} {E(modele)}</b></a> <span class="small">{t["dès"].format(p=eur(min(prix), lang)) if prix else ""}'
                          f'{" · " + t["offres_n"].format(o=len(g["o"])) if g["o"] else ""}</span></li>')
        corps = f"""<nav class="fil" aria-label="Fil d'Ariane"><a href="{'../' if lang == 'fr' else '../../'}{'nl/' if lang == 'nl' else ''}">{t['accueil']}</a> › {t['modeles']}</nav>
<h1>{t['index_h1'].format(n=len(groupes))}</h1>
<ul class="liste-modeles">{''.join(cartes)}</ul>"""
        canon, alt = f"{t['dossier']}/", f"{L['nl' if lang == 'fr' else 'fr']['dossier']}/"
        (dossier / "index.html").write_text(gabarit(lang, t["index_titre"], t["index_desc"].format(n=len(groupes)), canon, alt, 1 if lang == "fr" else 2, corps), encoding="utf-8")
        urls.append(canon)
    auj = date.today().isoformat()
    (RACINE / "site" / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
        "".join(f"  <url><loc>{E(SITE_URL + u)}</loc><lastmod>{auj}</lastmod></url>\n" for u in urls) + "</urlset>\n", encoding="utf-8")
    return len(groupes)
