"""Extrait le texte d'une liste de prix PDF, page par page.

Usage : python3 scripts/pdf_texte.py sources/fichier.pdf [--pages 1-5]
Écrit aussi sources/<fichier>.txt pour relecture.
"""
import sys
from pathlib import Path

try:
    from pypdf import PdfReader
except ImportError:
    sys.exit("pypdf manquant : pip install -r requirements.txt")


def plage(arg, total):
    if not arg:
        return range(total)
    debut, _, fin = arg.partition("-")
    return range(int(debut) - 1, min(int(fin or debut), total))


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    pdf = Path(sys.argv[1])
    pages = sys.argv[sys.argv.index("--pages") + 1] if "--pages" in sys.argv else None
    lecteur = PdfReader(str(pdf))
    morceaux = []
    for i in plage(pages, len(lecteur.pages)):
        morceaux.append(f"===== page {i + 1} =====\n{lecteur.pages[i].extract_text() or ''}")
    texte = "\n".join(morceaux)
    pdf.with_suffix(".txt").write_text(texte, encoding="utf-8")
    print(texte)


if __name__ == "__main__":
    main()
