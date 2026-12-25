# Kounouz Alafiya — Scénario de test complet

**Un miel, du rucher à la livraison, avec vos cinq comptes · https://kounouzalafia.io/fr**

Durée : 45 minutes environ. Suivez les étapes dans l'ordre : chacune débloque la suivante.

<!-- ACCES:DEBUT -->

*Identifiants et mots de passe des cinq comptes : voir la fiche d'accès remise avec ce document.*

<!-- ACCES:FIN -->

---

## Avant de commencer

1. Ouvrez **https://kounouzalafia.io/fr** (arabe : `/ar`, anglais : `/en`, ou le bouton **AR / FR / EN** en haut de page).
2. Pour garder plusieurs comptes ouverts : Chrome, Chrome en navigation privée, Edge, Edge en navigation privée, et votre téléphone pour l'agent. Les fenêtres privées d'un même navigateur partagent la même connexion. Sinon, déconnectez-vous entre deux rôles.
3. Gardez le dossier **kit-de-test** sous la main. Il contient tout ce que l'application demande de joindre :

| Fichier du kit | Sert à l'étape |
|---|---|
| `1-Fiche-laboratoire-CONFORME.pdf` | 13 — résultats à recopier, puis fiche à joindre |
| `2-Fiche-laboratoire-NON-CONFORME.pdf` | Variante « refus » seulement |
| `3-Photo-prelevement.jpg` | 8 — photo de l'échantillon |
| `4-Photo-scelle.jpg` | 9 — photo du scellé |
| `5-Photo-produit.jpg` | 17 — photo de la boutique |

> Les deux fiches de laboratoire sont des **spécimens fictifs**, réservés au test. Pour un vrai miel, l'équipe saisit et joint le bulletin reçu du laboratoire partenaire. L'application accepte aussi une analyse sans fichier joint : seuls les neuf résultats sont obligatoires.

## Acte 1 — Administrateur : préparer le test

| N° | Menu | À faire | Résultat attendu |
|---|---|---|---|
| 1 | Catégories | **Nouvelle catégorie** · Nom `Miel de thym (test)` · Catégorie parente `Miels` → **Enregistrer** | La catégorie est dans la liste |
| 2 | Laboratoires | **Ajouter un laboratoire** · Nom `Laboratoire de démonstration` · Pays `Tunisie` · Statut **Actif** → **Enregistrer** | Le laboratoire est « Actif » |

## Acte 2 — Producteur : demander la vérification

| N° | Menu | À faire | Résultat attendu |
|---|---|---|---|
| 3 | Demandes de vérification | **Nouvelle demande** · **Kounouz vient sur mon exploitation** → **Continuer** · Type `Miel de thym` · Origine florale `Thym` · Quantité `120` · Saison `Printemps` `2026` · Récolte du `10/05/2026` au `05/06/2026` → **Continuer vers la vérification** | Récapitulatif, « 2 sur 2 documents prêts » |
| 4 | Même écran | **Cochez « Je confirme l'exactitude… »** → **Soumettre la demande** | « Votre demande a été envoyée », numéro **VR-2026-…** |

## Acte 3 — Équipe de vérification : accepter et planifier

| N° | Menu | À faire | Résultat attendu |
|---|---|---|---|
| 5 | Revue des demandes | Ouvrez la demande → **Prendre en charge** → **Accepter la demande** | Le bouton « Assigner un agent » apparaît |
| 6 | Même écran | **Assigner un agent** · Agent `Démo — Agent terrain` · **Date de visite : aujourd'hui** (demain est proposé) → **Assigner la visite** | Visite **CO-2026-…** planifiée |

<div style="break-before: page"></div>

## Acte 4 — Agent terrain : prélever et sceller

| N° | Menu | À faire | Résultat attendu |
|---|---|---|---|
| 7 | Mes missions | Ouvrez la mission → **Tout cocher** → **Démarrer la collecte** (deux fois : fiche de mission, puis assistant) | L'étape « Collecte » s'ouvre |
| 8 | Collecte | Position GPS : autorisez-la, ou saisissez Latitude `36.4029` et Longitude `10.1429` · ajoutez **3-Photo-prelevement.jpg** → **Enregistrer et continuer** | Échantillon **SM-2026-…** |
| 9 | Scellé | **Générer un numéro** · ajoutez **4-Photo-scelle.jpg** · **cochez l'attestation** → **Enregistrer et continuer** | Scellé **KS-2026-…** |
| 10 | Confirmation | **Cochez la confirmation du producteur** → **Confirmer et clôturer** | « Terminé », avec les deux numéros |

## Acte 5 — Équipe de vérification : laboratoire et décision

| N° | Menu | À faire | Résultat attendu |
|---|---|---|---|
| 11 | Gestion des échantillons | L'échantillon → **Marquer comme réceptionné** · onglet **Référence** : Lieu `Chambre froide B`, Conditions `4 °C`, Durée `24 mois` → **Enregistrer l'échantillon de référence** → **Envoyer au laboratoire** | Statut « Au laboratoire » |
| 12 | Laboratoire | L'échantillon → `Laboratoire de démonstration` → **Ouvrir l'analyse** | Neuf paramètres à remplir |
| 13 | Laboratoire | Recopiez les valeurs ci-dessous → **Enregistrer les résultats** → **Ajouter un fichier** : **1-Fiche-laboratoire-CONFORME.pdf** → **Clôturer l'analyse** | « Dans la plage » partout, puis « Conforme » |
| 14 | Décision de vérification | **Examiner** · `Valide`, `Conforme`, `Confirmée`, `Conforme`, `Approuvé` · **Approuver** · un commentaire → **Confirmer la décision** | Le dossier quitte la file ; le producteur est notifié |

**Les neuf valeurs de l'étape 13**, dans l'ordre de l'écran :

| Paramètre | Valeur à saisir | Norme |
|---|---|---|
| Humidité | `17,2` | 20 % au plus |
| HMF (hydroxyméthylfurfural) | `9,5` | 40 mg/kg au plus |
| Indice diastasique | `14` | 8 DN au moins |
| Conductivité électrique | `0,42` | 0,8 mS/cm au plus |
| pH | `3,9` | 3,4 à 4,5 |
| Acidité libre | `21` | 50 meq/kg au plus |
| Profil des sucres | `Fructose 39 %, glucose 31 %` | descriptif |
| Analyse pollinique | `Thym dominant (52 %)` | descriptif |
| Résidus d'antibiotiques | **Non détecté** (liste) | absence |

<div style="break-before: page"></div>

## Acte 6 — Équipe de vérification : mettre en vente

| N° | Menu | À faire | Résultat attendu |
|---|---|---|---|
| 15 | Lots vérifiés | **Créer un lot vérifié** · la vérification `Démo — Apiculteur` · Date de péremption `31/05/2028` → **Enregistrer** → **Lancer l'emballage** | Lot **KZ-BAT-2026-…** « En emballage » |
| 16 | Emballage | `Pot en verre`, `500 g`, **`200` unités** → **Ouvrir l'emballage** → **Ajouter une unité** : `500 g`, `200`, Statut **Terminée** → **Enregistrer** → **Finaliser l'emballage** → **Passer à la création du produit** | « 200 / 200 unités conditionnées » |
| 17 | Produits | Nom `Miel de thym de Zaghouan (test)` · Prix `45` · Catégorie `Miel de thym (test)` · Stock `200` · *Images produit* : **5-Photo-produit.jpg** → **Créer le produit** | Produit « Brouillon » |
| 18 | Même écran | **Générer les QR codes** → 200 proposés → **Générer des QR codes** → **notez un code** `KZ-QR-2026-…` | 200 codes uniques, à garder confidentiels |
| 19 | Produits | Le lot → **Mettre en marché** → **Voir dans la boutique** | « Produit publié au catalogue » |

## Acte 7 — Client : acheter et vérifier

| N° | Menu | À faire | Résultat attendu |
|---|---|---|---|
| 20 | Boutique | Filtre **Miel de thym (test)** → **Ajouter au panier** → **Commander** · Téléphone `20 123 456`, Ville `Tunis`, une adresse → **Confirmer la commande** | Commande **KZ…** : 45 + 25 = 70 DT |
| 21 | Icône du compte, en haut de page | Sous *Historique de mes commandes*, consultez la commande | « En attente » |
| 22 | Vérifier votre produit | Saisissez le code noté à l'étape 18 | « Produit vérifié », lot et résultats |

## Acte 8 — Livrer et contrôler

| N° | Compte · menu | À faire | Résultat attendu |
|---|---|---|---|
| 23 | Administrateur · Ventes → Commandes | **Confirmer** → **Marquer expédiée** → **Marquer livrée** | Le client voit « Livrée » |
| 24 | Producteur · Ventes & gains | Consultez la vente | Vente 45 DT, commission 9 DT, gain 36 DT |
| 25 | Administrateur · Journal d'audit | Parcourez la liste | Chaque étape : qui, quoi, quand |

## Fin du test : à faire obligatoirement

Le site est réel : le miel de test est visible par tous. Les cinq comptes, eux, restent ouverts.

- Administrateur → **Produits** → *Miel de thym de Zaghouan (test)* → **Suspendre** → motif `Fin du test` → **Confirmer l'override**. Il quitte aussitôt la boutique.
- Administrateur → **Catégories** → *Miel de thym (test)* → crayon **Modifier** → décocher *Catégorie active* → **Enregistrer**. Elle disparaît de la boutique en une à deux minutes.

## Variante : voir un miel refusé, sans bloquer le test

À l'étape 13, utilisez d'abord la fiche **2-Fiche-laboratoire-NON-CONFORME.pdf** (HMF `45`) et clôturez : le bulletin devient « Non conforme ». À l'étape 14, **Approuver est grisé**. Choisissez **Demander une analyse complémentaire** avec un commentaire → **Confirmer la décision**. Revenez dans **Laboratoire** : ouvrez la nouvelle analyse, puis reprenez l'étape 13 avec la fiche conforme.
