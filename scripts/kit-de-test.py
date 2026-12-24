#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Fabrique les documents dont le testeur a besoin pendant le scénario, dans
docs/kit-de-test/ : deux fiches de laboratoire (conforme, non conforme) et
trois photos.

    python scripts/kit-de-test.py

Les fiches portent le nom d'un laboratoire fictif et la mention SPÉCIMEN :
elles ne doivent jamais pouvoir passer pour un vrai bulletin. Les lignes sont
dans l'ordre exact de l'écran Laboratoire (backend lab-parameters.ts).
"""
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps

RACINE = Path(__file__).resolve().parent.parent
SORTIE = RACINE / "docs" / "kit-de-test"
IMAGES = RACINE / "frontend" / "public" / "images"
sys.path.insert(0, str(RACINE / "scripts"))
from importlib import import_module  # noqa: E402

trouver_navigateur = import_module("md-to-pdf").trouver_navigateur

LIGNES = [
    ("Humidité", "17,2", "%", "20 au plus"),
    ("HMF (hydroxyméthylfurfural)", "9,5", "mg/kg", "40 au plus"),
    ("Indice diastasique", "14", "DN", "8 au moins"),
    ("Conductivité électrique", "0,42", "mS/cm", "0,8 au plus"),
    ("pH", "3,9", "–", "3,4 à 4,5"),
    ("Acidité libre", "21", "meq/kg", "50 au plus"),
    ("Profil des sucres", "Fructose 39 %, glucose 31 %", "–", "descriptif"),
    ("Analyse pollinique", "Thym dominant (52 %)", "–", "descriptif"),
    ("Résidus d'antibiotiques", "Non détecté", "–", "absence"),
]

CSS = """
@page{size:A4;margin:14mm} *{box-sizing:border-box}
body{font:11pt "Segoe UI",sans-serif;color:#1c1c1c;margin:0;-webkit-print-color-adjust:exact}
.fil{position:fixed;top:105mm;left:0;width:100%;text-align:center;font-size:88pt;font-weight:800;
 color:#B42323;opacity:.09;transform:rotate(-30deg);letter-spacing:6pt}
.av{background:#FDF2F2;border:1.2pt solid #B42323;color:#8f1d1d;border-radius:4pt;padding:3mm 4mm;font-weight:600;font-size:10pt}
h1{color:#0C261B;font-size:20pt;margin:7mm 0 1mm} .s{color:#555;margin:0 0 5mm}
table{width:100%;border-collapse:collapse;margin:3mm 0 6mm} th{background:#0C261B;color:#fff;text-align:left;font-size:9.5pt}
th,td{border:.5pt solid #c9c9c9;padding:2.3mm 3mm} .v{font-weight:700;font-size:12pt} .ko td{background:#FDF2F2} .ko .v{color:#B42323}
.i td:first-child{width:42%;color:#555} .c{border-radius:4pt;padding:4mm;font-weight:700;font-size:12.5pt}
.ok{background:#E8F5EC;border:1.2pt solid #1E6B56;color:#14533f} .non{background:#FDF2F2;border:1.2pt solid #B42323;color:#8f1d1d}
.p{margin-top:6mm;font-size:9pt;color:#666}
"""


def fiche(nom: str, conforme: bool) -> None:
    lignes = ""
    for libelle, valeur, unite, norme in LIGNES:
        hors = not conforme and libelle.startswith("HMF")
        valeur = "45" if hors else valeur
        lignes += (
            f'<tr class="{"ko" if hors else ""}"><td>{libelle}</td><td class="v">{valeur}</td>'
            f"<td>{unite}</td><td>{norme}</td></tr>"
        )
    conclusion = (
        '<div class="c ok">Conclusion attendue : Conforme aux normes qualité</div>'
        if conforme
        else '<div class="c non">Conclusion attendue : Non conforme (HMF 45 mg/kg, au-dessus de 40). '
        "L'approbation du miel devient impossible.</div>"
    )
    html = f"""<!doctype html><html lang="fr"><meta charset="utf-8"><title>Fiche de laboratoire - SPECIMEN</title>
<style>{CSS}</style><div class="fil">SPÉCIMEN</div>
<div class="av">SPÉCIMEN — document fictif, réservé au test de l'application. Aucune analyse n'a été réalisée.</div>
<h1>Fiche de résultats d'analyse</h1><p class="s">Laboratoire de démonstration (fictif) · fiche {"conforme" if conforme else "non conforme"}</p>
<table class="i"><tr><td>Produit analysé</td><td>Miel de thym, récolte Printemps 2026, Zaghouan</td></tr>
<tr><td>Échantillon n° (à recopier de l'écran)</td><td>SM-2026-............</td></tr></table>
<table><tr><th>Paramètre (ordre de l'écran)</th><th>Résultat à saisir</th><th>Unité</th><th>Norme</th></tr>{lignes}</table>
{conclusion}
<p class="p">Kounouz Alafiya, kit de test. Dans « Laboratoire » : saisissez ces résultats, puis joignez cette fiche avec
« Ajouter un fichier » avant de clôturer l'analyse.</p></html>"""
    with tempfile.TemporaryDirectory() as tmp:
        source = Path(tmp) / "fiche.html"
        source.write_text(html, encoding="utf-8")
        cible = SORTIE / nom
        cible.unlink(missing_ok=True)
        subprocess.run(
            [trouver_navigateur(), "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
             f"--user-data-dir={tmp}/profil", f"--print-to-pdf={cible}", source.as_uri()],
            capture_output=True, timeout=60, check=False,
        )
        if not cible.exists():
            sys.exit(f"PDF non produit : {nom}")


def bandeau(image: Image.Image, texte: str, nom: str) -> None:
    dessin = ImageDraw.Draw(image)
    l, h = image.size
    dessin.rectangle([0, h - 70, l, h], fill="#0C261B")
    police = ImageFont.truetype("segoeuib.ttf", 30)
    dessin.text((l / 2, h - 35), texte, font=police, fill="#E5AC44", anchor="mm")
    image.save(SORTIE / nom, quality=85)


def photos() -> None:
    taille = (1200, 900)
    bandeau(ImageOps.fit(Image.open(IMAGES / "beekeeper.webp").convert("RGB"), taille, centering=(0.12, 0.5)),
            "PHOTO DE TEST · prélèvement au rucher", "3-Photo-prelevement.jpg")
    scelle = Image.new("RGB", taille, "#EFE6D6")
    d = ImageDraw.Draw(scelle)
    gros, moyen = ImageFont.truetype("segoeuib.ttf", 64), ImageFont.truetype("segoeui.ttf", 36)
    d.rounded_rectangle([420, 130, 780, 230], 18, fill="#8C7A60")
    d.rounded_rectangle([370, 220, 830, 780], 50, fill="#D49B37", outline="#8C5E14", width=6)
    d.rectangle([180, 420, 1020, 590], fill="#B42323")
    d.text((600, 480), "SCELLÉ KOUNOUZ", font=gros, fill="white", anchor="mm")
    d.text((600, 552), "intact · ne pas ouvrir", font=moyen, fill="white", anchor="mm")
    bandeau(scelle, "IMAGE DE TEST · scellé posé sur l'échantillon", "4-Photo-scelle.jpg")
    # Carrée : la boutique recadre les photos au carré.
    ImageOps.fit(Image.open(IMAGES / "scan.png").convert("RGB"), (1000, 1000), centering=(0.3, 0.5)).save(
        SORTIE / "5-Photo-produit.jpg", quality=88)


if __name__ == "__main__":
    SORTIE.mkdir(parents=True, exist_ok=True)
    fiche("1-Fiche-laboratoire-CONFORME.pdf", True)
    fiche("2-Fiche-laboratoire-NON-CONFORME.pdf", False)
    photos()
    for f in sorted(SORTIE.iterdir()):
        print(f"  {f.name}  ({f.stat().st_size // 1024} Ko)")
