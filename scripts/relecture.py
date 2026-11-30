"""Dossier de relecture de la partie fiscale, pour un comptable ou un conseiller fiscal.

Usage : python3 scripts/relecture.py  →  docs/relecture_fiscale.md
Le dossier reprend le texte des sections fiscales du guide (tel qu'il est publié), tous les paramètres
fiscaux de data/fiscalite.csv avec leur source, les formules des calculateurs et les points incertains.
Une fois la relecture faite, renseignez data/relecture.json : le site affiche alors « relu par … le … ».
"""
import csv
import html
import re
from datetime import date
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
SECTIONS = ["g-fiscal", "g-atn", "g-recharge", "g-dirigeant", "g-independant", "g-thermique"]


def texte(fragment):
    f = re.sub(r"<(script|style)[^>]*>.*?</\1>", "", fragment, flags=re.S)
    f = re.sub(r'<a [^>]*href="([^"]+)"[^>]*>(.*?)</a>', lambda m: f"{m.group(2)} [{m.group(1)}]" if m.group(1).startswith("http") else m.group(2), f, flags=re.S)
    f = re.sub(r"<(li|dt|tr|p|h3|div)[^>]*>", "\n", f)
    f = re.sub(r"<(td|th)[^>]*>", " | ", f)
    f = re.sub(r"<[^>]+>", "", f)
    lignes = [" ".join(html.unescape(x).split()) for x in f.split("\n")]
    return [x for x in lignes if len(x) > 2]


def main():
    page = (RACINE / "site" / "index.html").read_text(encoding="utf-8")
    params = list(csv.DictReader((RACINE / "data" / "fiscalite.csv").open(encoding="utf-8")))
    # valeurs que le site insère à l'affichage (data-f, data-fper, data-fsrc)
    P = {p["cle"]: p for p in params}
    def val(k):
        v = P.get(k, {}).get("valeur", "?")
        try:
            x = float(v); return (f"{x:,.4f}".rstrip("0").rstrip(".")).replace(",", " ").replace(".", ",")
        except ValueError:
            return v.replace("|", " / ")
    page = re.sub(r'<span data-f="([^"]+)"></span>', lambda m: val(m.group(1)), page)
    page = re.sub(r'<span data-fper="([^"]+)"></span>', lambda m: P.get(m.group(1), {}).get("periode", "?"), page)
    page = re.sub(r'<span data-fsrc="([^"]+)"></span>', lambda m: f'(source : {P.get(m.group(1), {}).get("url", "?")})', page)
    L = [
        f"# Relecture de la partie fiscale – dossier pour le comptable ({date.today().strftime('%d/%m/%Y')})",
        "",
        "Site : https://sapidesrl.github.io/RentingFinancier/ (onglet Guide, sections 3, 5, 10, 12, 13 et 14 ; onglet TCO ; calculateurs du guide).",
        "",
        "## Ce que nous vous demandons",
        "",
        "1. Lire les affirmations ci-dessous et cocher, pour chacune, « exact » ou « à corriger » (avec la correction et, si possible, la source).",
        "2. Vérifier les paramètres fiscaux (tableau) : valeur, période d'application, source.",
        "3. Vérifier les formules des calculateurs et répondre aux questions ouvertes.",
        "4. Indiquer votre nom, votre qualité (expert-comptable, conseiller fiscal…), la date et le périmètre relu : ils seront affichés sur le site (« partie fiscale relue par … »), seulement avec votre accord.",
        "",
        "Le site est un outil de comparaison : il ne donne pas de conseil fiscal. Les sources officielles sont privilégiées (Fisconetplus, Moniteur belge, INASTI, ONSS) ; les sources secondaires sont signalées comme telles.",
        "",
        "## 1. Questions ouvertes (priorité)",
        "",
        "- [ ] **Règle des 40 jours pour l'indépendant** : le site considère qu'un lieu où l'indépendant travaille au moins 40 jours par an (consécutifs ou non), y compris chez un même client, est un lieu de travail fixe ; les trajets domicile-lieu fixe sont alors déduits au forfait de 0,15 €/km (art. 66, § 4 CIR 92). Source : circulaire Ci.RH.241/573.243 (écrite pour les salariés) et Ordre des experts-comptables (OECCBB). Est-ce la pratique admise ? Comment compter des visites régulières au domicile d'un même client (par exemple une par semaine) ?",
        "- [ ] **Distance maximale de 100 km** (aller simple) pour le forfait de 0,15 €/km, selon l'OECCBB : base légale ou pratique administrative ?",
        "- [ ] **Exclusion du forfait de 0,15 €/km** pour les « véhicules exonérés de la taxe de circulation en vertu de l'article 5, § 1er, 3° du CTA » : quels véhicules sont visés ? Une voiture électrique est-elle concernée dans l'une des trois régions ?",
        "- [ ] **Profil « Société »** : le coût net mensuel comprend le coût après TVA récupérée (50 %) et impôt des sociétés, plus 17 % de l'ATN en dépenses non admises et l'impôt du dirigeant sur l'ATN à son taux marginal (cotisations sociales du dirigeant non comprises, cotisation CO2 non comprise pour un dirigeant indépendant). Cette présentation vous semble-t-elle correcte pour comparer avec une voiture en personne physique ?",
        "- [ ] **Indépendant, TVA** : déduction limitée à la part professionnelle et plafonnée à 50 % (art. 45, § 1er, § 1erquinquies et § 2 Code TVA) ; trajet domicile-lieu d'activité = usage privé en TVA (circulaire 36/2015, n° 98) ; établissement d'un client jamais lieu de travail (n° 100). Rien à ajouter pour un indépendant dont le siège est à son domicile ?",
        "- [ ] **Indépendant, cotisations sociales** : le calculateur déduit les cotisations définitives de l'année (calculées sur les revenus de l'année même, INASTI) et les considère comme déductibles la même année. Approximation acceptable ?",
        "- [ ] **Leasing opérationnel tout compris** : le site applique la TVA de 21 % sur tout le loyer (assurance comprise) et récupère 50 % de cette TVA pour une société. Correct ?",
        "- [ ] **Électricité à domicile de l'indépendant** : comptée dans les frais de voiture, sans TVA récupérée, pour sa part professionnelle (pas de remboursement au forfait CREG, réservé à un employeur). Correct ?",
        "",
        "## 2. Formules des calculateurs",
        "",
        "- **Coût société d'un prix catalogue** : prix HTVA × 1,105 (TVA récupérée à 50 %).",
        "- **ATN** (voiture électrique) : valeur catalogue TVAC × 6/7 × 4 % × coefficient d'âge (100, 94, 88, 82, 76, 70 %), au minimum le montant légal de l'année ; diminué de la contribution personnelle.",
        "- **TCO1** (onglet TCO) : loyers + acompte + entretien + pneus + assurance + taxes + énergie + TVA non récupérable + cotisation CO2 (si conducteur salarié).",
        "- **TCO2** : TCO1 + impôt des sociétés sur les frais non déductibles + impôt sur la part rejetée de l'ATN (17 %, ou 40 % si la société paie le carburant ou l'électricité privés).",
        "- **TCO3** : TCO2 − impôt des sociétés économisé sur l'ensemble des frais.",
        "- **Indépendant** : frais réels déductibles = (coût TVAC − TVA récupérée) × km professionnels hors domicile-lieu fixe ÷ km totaux × taux de déductibilité de l'année ; + forfait de 0,15 €/km pour les trajets domicile-lieu fixe ; TVA récupérée = TVA × min(part professionnelle TVA, 50 %) ; économie = différence d'IPP (barème 2026, quotité exemptée, centimes additionnels) et de cotisations INASTI (20,5 % puis 14,16 %, minimum, frais de gestion) entre le revenu sans et avec la déduction.",
        "- **Dirigeant : voiture de société ou rémunération** : compare le coût total (société + dirigeant) de la voiture de société avec une hausse de rémunération brute qui permet au dirigeant de payer lui-même la voiture, diminuée des indemnités kilométriques.",
        "",
        "## 3. Paramètres fiscaux utilisés",
        "",
        "| ☐ | Paramètre | Valeur | Période | Source | Remarque |",
        "|---|---|---|---|---|---|",
    ]
    L += [f"| [ ] | {p['libelle']} | {p['valeur']} {p['unite']} | {p['periode']} | {p['url']} | {p['remarque']} |".replace("\n", " ") for p in params]
    L += ["", "## 4. Texte publié des sections fiscales du guide", "", "Pour chaque ligne : [ ] exact · [ ] à corriger (correction et source).", ""]
    for sid in SECTIONS:
        m = re.search(rf'<h2 id="{sid}">(.*?)</h2>(.*?)(?=<h2 id="g-|</div>\s*<div class="guide" id="guide-nl"|</section>)', page, flags=re.S)
        if not m:
            continue
        L += [f"### {texte(m.group(1))[0]}", ""]
        L += [f"- [ ] {x}" for x in texte(m.group(2))]
        L.append("")
    L += ["## 5. Votre relecture", "", "- Nom :", "- Qualité :", "- Date :", "- Périmètre relu (sections, calculateurs) :", "- Accord pour mentionner votre nom sur le site : oui / non", ""]
    out = RACINE / "docs" / "relecture_fiscale.md"
    out.parent.mkdir(exist_ok=True)
    out.write_text("\n".join(L), encoding="utf-8")
    print(f"{out.relative_to(RACINE)} : {len(params)} paramètres, {sum(1 for x in L if x.startswith('- [ ]'))} points à cocher")


if __name__ == "__main__":
    main()
