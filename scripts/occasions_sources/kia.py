"""Kia Certified Used (kia.com/be).

Le 01/12/2026, la page de recherche liée depuis kia.com/be/fr/occasions/kia-certified-used/
(/be/fr/occasions/recherche-voiture/, et /be/nl/occasies/zoek-wagen/ en néerlandais) redirige vers la page d'accueil
de kia.com/be, y compris dans Chrome : aucune annonce publique à relever. kiastock.be ne liste que des voitures neuves.
releve() vérifie la redirection et échoue avec un message clair tant que la recherche n'est pas republiée ;
lignes() ne lit que le format de ce relevé (liste vide).
"""
import sys
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from occasions_stock import UA  # noqa: E402

NOM = "kia"
RECHERCHE = "https://www.kia.com/be/fr/occasions/recherche-voiture/"


def releve():
    req = urllib.request.Request(RECHERCHE, headers={"User-Agent": UA, "Accept-Language": "fr-BE,fr;q=0.9"})
    with urllib.request.urlopen(req, timeout=60) as r:
        final = r.geturl()
    if "/occasions/" not in final:
        raise RuntimeError(f"la recherche Kia Certified Used redirige vers {final} : aucune annonce publiée")
    raise RuntimeError(f"la recherche Kia Certified Used répond de nouveau ({final}) : module à compléter")


def lignes(brut):
    return []
