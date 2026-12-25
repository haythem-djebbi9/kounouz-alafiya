#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Prépare le dossier remis au client, AVEC les accès aux cinq comptes, dans
livraison/ (dossier ignoré par Git).

    python scripts/guide-avec-acces.py livraison/comptes-demo.json

Les documents du dépôt (GUIDE_CLIENT.md, SCENARIO_DEMONSTRATION.md) ne
contiennent aucun mot de passe : le bloc compris entre <!-- ACCES:DEBUT --> et
<!-- ACCES:FIN --> renvoie à la fiche d'accès. Ce script :

  1. écrit livraison/FICHE_ACCES.md (site, comptes, identifiants, mots de passe) ;
  2. recopie le guide et le scénario dans livraison/ en remplaçant ce bloc par
     le tableau des comptes ;
  3. convertit les trois documents en PDF (scripts/md-to-pdf.py) ;
  4. les assemble dans livraison/Kounouz-Alafiya-Dossier-client.pdf
     (fiche d'accès, scénario, guide).

Le fichier de mots de passe est celui passé à backend/prisma/creer-comptes-demo.mjs
(clés : admin, verification, agent, producteur, client). Les mots de passe ne
sont jamais affichés, et rien n'est écrit si livraison/ n'est pas ignoré par Git.
"""

from __future__ import annotations

import html
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
LIVRAISON = RACINE / "livraison"
SITE = "https://kounouzalafia.io"
DOMAINE = "demo.kounouzalafia.io"

# (clé du fichier de mots de passe, rôle affiché, espace d'arrivée)
COMPTES = [
    ("admin", "Administrateur", "/admin"),
    ("verification", "Équipe de vérification", "/verificateur"),
    ("agent", "Agent terrain", "/agent"),
    ("producteur", "Producteur", "/producteur"),
    ("client", "Client", "/ (boutique)"),
]

BLOC = re.compile(r"<!-- ACCES:DEBUT -->.*?<!-- ACCES:FIN -->", re.S)


def cellule(valeur: str) -> str:
    """Valeur littérale dans une cellule de tableau Markdown, quels que soient ses caractères."""
    return "<code>" + html.escape(valeur).replace("|", "&#124;") + "</code>"


def tableau(mots_de_passe: dict[str, str]) -> str:
    lignes = [
        "| Rôle | Identifiant (e-mail) | Mot de passe | Arrive sur |",
        "|---|---|---|---|",
    ]
    for cle, role, espace in COMPTES:
        lignes.append(
            f"| **{role}** | {cellule(f'{cle}@{DOMAINE}')} | {cellule(mots_de_passe[cle])} | `{espace}` |"
        )
    return "\n".join(lignes)


def fiche(mots_de_passe: dict[str, str]) -> str:
    return f"""# Kounouz Alafiya — Fiche d'accès

**Vos comptes sur la version en ligne — document confidentiel, à ne pas publier**

Site : **{SITE}/fr** (arabe : **/ar**, anglais : **/en**) · Guide intégré : **{SITE}/fr/guide**

---

## Vos cinq comptes

{tableau(mots_de_passe)}

Connexion : icône **compte** en haut de page → **Se connecter** → e-mail et mot de passe, à
recopier exactement (majuscules et caractères spéciaux compris). Chaque compte arrive
directement dans son espace.

## À savoir

- Ces comptes sont **permanents** : ils n'expirent pas et servent au travail de tous les jours.
  Le mot de passe se change dans **Paramètres → Sécurité et mot de passe**.
- L'administrateur peut ouvrir d'autres comptes d'équipe dans **Utilisateurs & rôles**.
- Pour garder plusieurs comptes ouverts : Chrome, Chrome en navigation privée, Edge, Edge en
  navigation privée, et le téléphone pour l'agent. Les fenêtres privées d'un même navigateur
  partagent la même connexion.
- Après **10 tentatives de connexion en une minute**, le site demande de patienter une minute.
- Le compte **Producteur** (« Démo — Apiculteur », rucher de démonstration à Zaghouan) a son
  profil et ses pièces déjà validés : il peut demander une vérification tout de suite.
- **Le site est réel** : ce que vous mettez en vente pendant le test est visible par tous.
  Nommez vos essais « (test) » et retirez-les à la fin (guide, section 9).

Le **scénario de test** (page suivante) fait passer un miel par toute l'application ; le
**guide de prise en main** détaille chaque écran.
"""


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit("Usage : python scripts/guide-avec-acces.py livraison/comptes-demo.json")

    ignore = subprocess.run(
        ["git", "check-ignore", "-q", str(LIVRAISON / "verification.pdf")], cwd=RACINE
    )
    if ignore.returncode != 0:
        sys.exit("livraison/ n'est pas ignoré par Git : arrêt, aucun fichier écrit.")

    mots_de_passe = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    manquants = [cle for cle, _, _ in COMPTES if not mots_de_passe.get(cle)]
    if manquants:
        sys.exit(f"Mot de passe absent pour : {', '.join(manquants)}")

    LIVRAISON.mkdir(exist_ok=True)
    (LIVRAISON / "FICHE_ACCES.md").write_text(fiche(mots_de_passe), encoding="utf-8")

    acces = (
        "<!-- ACCES:DEBUT -->\n\n"
        + tableau(mots_de_passe)
        + "\n\n*Document confidentiel : ces accès ne doivent pas être publiés.*\n\n"
        "<!-- ACCES:FIN -->"
    )
    for nom in ("GUIDE_CLIENT.md", "SCENARIO_DEMONSTRATION.md"):
        texte = (RACINE / nom).read_text(encoding="utf-8")
        if not BLOC.search(texte):
            sys.exit(f"{nom} : bloc <!-- ACCES:DEBUT --> … <!-- ACCES:FIN --> introuvable.")
        (LIVRAISON / nom).write_text(BLOC.sub(lambda _: acces, texte, count=1), encoding="utf-8")

    convertir = [sys.executable, str(RACINE / "scripts" / "md-to-pdf.py"), "--out-dir", str(LIVRAISON)]
    subprocess.run(
        convertir + ["--une-page", str(LIVRAISON / "FICHE_ACCES.md"), str(LIVRAISON / "SCENARIO_DEMONSTRATION.md")],
        check=True,
    )
    subprocess.run(convertir + [str(LIVRAISON / "GUIDE_CLIENT.md")], check=True)

    from pypdf import PdfReader, PdfWriter

    dossier = PdfWriter()
    for nom in ("FICHE_ACCES.pdf", "SCENARIO_DEMONSTRATION.pdf", "GUIDE_CLIENT.pdf"):
        for page in PdfReader(str(LIVRAISON / nom)).pages:
            dossier.add_page(page)
    dossier.add_metadata({"/Title": "Kounouz Alafiya - Dossier client", "/Author": "Kounouz Alafiya"})
    sortie = LIVRAISON / "Kounouz-Alafiya-Dossier-client.pdf"
    with open(sortie, "wb") as fh:
        dossier.write(fh)

    # Pièces à joindre pendant le scénario.
    kit = LIVRAISON / "kit-de-test"
    shutil.copytree(RACINE / "docs" / "kit-de-test", kit, dirs_exist_ok=True)

    # Les Markdown complétés contiennent les mots de passe : seuls les PDF restent.
    for nom in ("FICHE_ACCES.md", "GUIDE_CLIENT.md", "SCENARIO_DEMONSTRATION.md"):
        (LIVRAISON / nom).unlink(missing_ok=True)

    print(f"Dossier client : {sortie.relative_to(RACINE)} ({len(dossier.pages)} pages)")


if __name__ == "__main__":
    main()
