# Kounouz Alafiya — Guide de prise en main

**Version en ligne https://kounouzalafia.io : comptes de travail, scénario complet et mode d'emploi de chaque espace.**

Version 2.0 · Décembre 2026

---

## Sommaire

1. [Ce que fait la plateforme](#1-ce-que-fait-la-plateforme)
2. [Accéder à la plateforme](#2-accéder-à-la-plateforme)
3. [Les cinq rôles en un coup d'œil](#3-les-cinq-rôles-en-un-coup-dœil)
4. [Scénario de test complet : un miel, du rucher à la livraison](#4-scénario-de-test-complet--un-miel-du-rucher-à-la-livraison)
5. [Ajouter un miel à vendre : l'essentiel](#5-ajouter-un-miel-à-vendre--lessentiel)
6. [Gérer les catégories de la boutique](#6-gérer-les-catégories-de-la-boutique)
7. [Accueillir un nouveau producteur ou un membre de l'équipe](#7-accueillir-un-nouveau-producteur-ou-un-membre-de-léquipe)
8. [Vérifier un pot de miel](#8-vérifier-un-pot-de-miel)
9. [Après le test : retirer les données d'essai](#9-après-le-test--retirer-les-données-dessai)
10. [Bon à savoir](#10-bon-à-savoir)
11. [Questions fréquentes](#11-questions-fréquentes)

---

## 1. Ce que fait la plateforme

Kounouz Alafiya répond à la question que se pose l'acheteur devant un pot de miel :
**comment savoir s'il est authentique ?**

La règle de la plateforme : **aucun miel n'est mis en vente sans preuve.** Avant d'arriver en
boutique, le miel est prélevé chez l'apiculteur par un agent Kounouz, scellé, analysé dans un
laboratoire partenaire, puis approuvé par l'équipe de vérification. Chaque pot reçoit alors un code
QR unique : le client le scanne et voit le producteur, le lot, la date de mise en pot et les
résultats du laboratoire.

L'application couvre toute la chaîne — de la demande de l'apiculteur jusqu'à la livraison du
client — et garde la trace de chaque action dans un journal d'audit.

| | |
|---|---|
| **Preuve, pas promesse** | Chaque pot vendu renvoie à un bulletin de laboratoire enregistré. |
| **Traçabilité continue** | Prélèvement, scellé, transport, laboratoire, décision, emballage : chaque étape est datée et signée. |
| **Échantillon de référence** | Une portion de chaque lot est conservée par Kounouz pour une éventuelle contre-analyse. |
| **Anti-contrefaçon** | Un code scanné trop souvent ou depuis des lieux incohérents déclenche une alerte. |
| **Vente intégrée** | Boutique, panier, paiement à la livraison, suivi des commandes, commission et règlements producteurs. |

---

## 2. Accéder à la plateforme

### Le site

**https://kounouzalafia.io** — sur ordinateur comme sur téléphone, rien à installer.

- La langue est dans l'adresse : **https://kounouzalafia.io/ar** (arabe, par défaut),
  **https://kounouzalafia.io/fr** (français), **https://kounouzalafia.io/en** (anglais). Le bouton
  **AR / FR / EN** en haut de page change de langue sans quitter la page.
- Les prix sont en **dinars tunisiens (DT)**. Livraison : 25 DT, **offerte dès 200 DT** d'achat.
  Paiement à la livraison.
- Pour se connecter : icône **compte** en haut de page → **Se connecter** → e-mail et mot de
  passe. Chaque compte arrive directement dans son espace.

### Vos cinq comptes

<!-- ACCES:DEBUT -->

Cinq comptes permanents sont ouverts sur la version en ligne, un par rôle. Leurs identifiants et
mots de passe figurent sur la **fiche d'accès** remise avec ce guide (document confidentiel, à
ne pas publier).

| Rôle | Espace | Adresse de l'espace |
|---|---|---|
| **Administrateur** | Console d'administration | `/admin` |
| **Équipe de vérification** | Portail de vérification | `/verificateur` |
| **Agent terrain** | Espace agent | `/agent` |
| **Producteur** | Espace producteur — « Démo — Apiculteur », rucher de Zaghouan | `/producteur` |
| **Client** | Boutique et « Mon compte » | `/` |

<!-- ACCES:FIN -->

Ces comptes sont **permanents** : ils n'expirent pas et servent au travail de tous les jours.
Chacun peut changer son mot de passe dans **Paramètres → Sécurité et mot de passe**.

Le compte **Producteur** est prêt à l'emploi : profil validé, rucher déclaré (« Rucher de
démonstration », Zaghouan) et pièces obligatoires déjà vérifiées. Il peut envoyer une demande
de vérification immédiatement.

> **Astuce pour le test.** Pour garder plusieurs comptes ouverts : Chrome, Chrome en navigation
> privée, Edge, Edge en navigation privée, et votre téléphone pour l'agent. Les fenêtres privées
> d'un même navigateur partagent la même connexion.

### Le guide intégré à l'application

Le mode d'emploi est aussi disponible **dans l'application**, en arabe, français et anglais :

- **https://kounouzalafia.io/guide** — six onglets : *Parcours complet, Client, Producteur,
  Agent terrain, Équipe de vérification, Administrateur*.
- Dans chaque espace, le menu **Aide** affiche en premier la carte **« Guide d'utilisation »**,
  qui ouvre directement l'onglet du rôle connecté.

---

## 3. Les cinq rôles en un coup d'œil

| Rôle | Son travail | Menus principaux |
|---|---|---|
| **Producteur** | Demande la vérification de son miel, suit son dossier, voit ses lots, produits et ventes | Tableau de bord · Mon profil · Demandes de vérification · Mes échantillons · Mes lots · Mes produits · Ventes & gains · Notifications |
| **Agent terrain** | Se rend au rucher, prélève, scelle, trace le transport | Tableau de bord · Mes missions · Collecte d'échantillon · Enregistrement des scellés · Chaîne de possession · Mes visites |
| **Équipe de vérification** | Étudie les demandes, planifie la collecte, gère le laboratoire, décide, puis transforme le lot vérifié en miel à vendre | Revue des demandes · Gestion des échantillons · Laboratoire · Échantillons de référence · Décision de vérification · Lots vérifiés · Emballage · Produits · Gestion des QR |
| **Administrateur** | Pilote : comptes, producteurs, laboratoires, catégories, commandes, commission, alertes, audit | Utilisateurs & rôles · Producteurs · Laboratoires · Catégories · Produits · Analyses · Ventes (Commandes, Règlements producteurs, Commission) · Blog · Journal d'audit |
| **Client** | Achète, suit ses commandes, vérifie ses pots | Boutique · Vérifier votre produit · Mon compte · Panier |

---

## 4. Scénario de test complet : un miel, du rucher à la livraison

Le document **« Scénario de test complet »**, remis avec ce guide, fait passer un miel par toute
l'application en 25 étapes et 45 minutes environ. Le dossier **kit-de-test** fournit les pièces à
joindre : deux fiches de laboratoire d'exemple et trois photos.

| Acte | Compte | Étapes | Ce qui est vérifié |
|---|---|---|---|
| 1 | Administrateur | 1 à 2 | Créer une catégorie et un laboratoire |
| 2 | Producteur | 3 à 4 | Demander la vérification d'un miel |
| 3 | Équipe de vérification | 5 à 6 | Accepter la demande, envoyer un agent |
| 4 | Agent terrain | 7 à 10 | Prélever, photographier, sceller |
| 5 | Équipe de vérification | 11 à 14 | Laboratoire et décision |
| 6 | Équipe de vérification | 15 à 19 | Lot, emballage, produit, QR codes, mise en vente |
| 7 | Client | 20 à 22 | Acheter, suivre sa commande, vérifier un pot |
| 8 | Administrateur, producteur | 23 à 25 | Livrer, voir ses gains, relire le journal |

**La fiche de laboratoire.** Pour un vrai miel, l'équipe reçoit le bulletin du laboratoire
partenaire, saisit les neuf résultats dans **Laboratoire** et joint le document (**Ajouter un
fichier**, PDF ou image). L'application compare chaque valeur à la norme et calcule la conformité.
Pendant le test, la fiche d'exemple du kit remplace ce bulletin.

---

## 5. Ajouter un miel à vendre : l'essentiel

**Un produit ne se crée pas « à la main ».** C'est la garantie Kounouz : un miel ne devient
produit en vente qu'à partir d'un **lot vérifié et emballé** (étapes 15 à 19 du scénario). Il
est donc impossible de vendre un miel qui n'a pas été prélevé, scellé, analysé et approuvé.

| Je veux… | Qui | Où |
|---|---|---|
| Créer la catégorie du nouveau miel | Administrateur | **Catégories** → **Nouvelle catégorie** |
| Créer la fiche produit | Équipe de vérification | **Produits** → lot emballé → **Créer le produit** |
| Vendre plusieurs formats (250 g, 1 kg…) | Équipe de vérification | Fiche produit → *Formats vendus (SKU)* → **Ajouter un format** (prix et stock propres) |
| Ajouter des photos | Équipe de vérification | Fiche produit → *Images produit* |
| Changer le prix ou le stock d'un format | Équipe de vérification | Fiche produit → *Formats vendus (SKU)* |
| Imprimer les étiquettes QR | Équipe de vérification | **Gestion des QR** → **Exporter les codes (CSV)** |
| Mettre en rupture, suspendre ou republier | Administrateur | **Produits** → la fiche → **Marquer en rupture** / **Suspendre** / **Republier** |

Le nombre de QR codes ne peut pas dépasser le nombre de pots réellement emballés : un code sans
pot serait exploitable par un contrefacteur.

---

## 6. Gérer les catégories de la boutique

Console d'administration → **Catégories** :

- **Nouvelle catégorie** : nom, description, image (adresse web, facultative), **catégorie
  parente** (ex. « Miel de thym » sous « Miels »), ordre d'affichage, *Catégorie active*.
- Le crayon modifie une catégorie ; la corbeille la supprime.
- Une catégorie **inactive** disparaît de la boutique sans être supprimée.
- Les changements apparaissent dans la boutique **en une à deux minutes** (aussitôt pour
  l'administrateur qui les fait).

---

## 7. Accueillir un nouveau producteur ou un membre de l'équipe

**Un apiculteur qui veut vendre avec Kounouz**

1. Il crée son compte sur **https://kounouzalafia.io/inscription/producteur** (nom, rucher,
   emplacement).
2. Dans **Mon profil**, il complète ses informations et ses **Ruchers**, puis dépose ses deux
   pièces obligatoires dans **Documents** : carte d'identité et enregistrement du rucher.
3. L'administrateur examine le dossier dans **Producteurs** et le valide. Le producteur peut
   alors envoyer sa première demande de vérification (scénario, acte 2).

**Un membre de l'équipe Kounouz** (vérification, agent terrain, administrateur)

- Administrateur → **Utilisateurs & rôles** → **Ajouter un utilisateur**, choix du rôle.
  Un compte peut être désactivé à tout moment.

**Un laboratoire partenaire**

- Administrateur → **Laboratoires** : ajoutez-le puis approuvez-le. Seul un laboratoire
  **actif** peut recevoir des analyses. Le « Laboratoire National de Contrôle des Produits
  Apicoles » est déjà actif.

---

## 8. Vérifier un pot de miel

C'est la fonction que verra le grand public. Trois façons :

1. **Scanner le QR** du pot avec l'appareil photo du téléphone : la page s'ouvre directement.
2. **Saisir le code** imprimé sous le QR dans **Vérifier votre produit**.
3. Ouvrir l'adresse **https://kounouzalafia.io/verify/** suivie du code.

| Résultat | Signification | Ce que doit faire le client |
|---|---|---|
| **Produit vérifié** ✅ | Analysé en laboratoire et approuvé par Kounouz | Consulter l'origine, le lot et les résultats |
| **Produit temporairement suspendu** ⏸️ | Momentanément retiré de la vente | Contacter le point de vente ou Kounouz |
| **Produit rappelé** ⚠️ | Le lot a été rappelé | **Ne pas consommer** ; contacter le point de vente |
| **Ce produit est introuvable** ❌ | Code inconnu ou désactivé | Vérifier le code ; signaler une possible contrefaçon |

**Les codes des pots sont confidentiels.** Le site ne les affiche nulle part : ni sur l'accueil, ni
dans la boutique, ni sur les fiches produit. Seuls l'équipe Kounouz et l'acheteur qui a le pot en
main les connaissent. Ne les publiez pas (photos d'étiquettes, réseaux sociaux) : un contrefacteur
pourrait les recopier.

Sur chaque page de vérification, **« Étiquette abîmée ou douteuse ? Signalez-la »** crée une
alerte pour l'équipe Kounouz (**Analyses → Alertes anti-contrefaçon**).

---

## 9. Après le test : retirer les données d'essai

**kounouzalafia.io est le site réel** : le miel mis en vente pendant le test est visible par tous
les visiteurs. À la fin du test :

| Pour… | Faire |
|---|---|
| Retirer le miel de test de la boutique | Administrateur → **Produits** → la fiche → **Suspendre** (ou Équipe de vérification → **Lots vérifiés** → le lot → **Suspendre / rappeler**) |
| Annuler une commande de test | Administrateur → **Ventes → Commandes** → **Annuler** (le stock est restitué) |
| Masquer une catégorie de test | Administrateur → **Catégories** → décocher *Catégorie active* (ou supprimer) |

Gardez les cinq comptes : ils restent les vôtres. Rien n'est effacé de l'historique : toutes ces actions restent visibles dans le **Journal
d'audit**.

---

## 10. Bon à savoir

- **N'utilisez pas de données personnelles réelles** dans les commandes de test (téléphone,
  adresse).
- **Chaque étape débloque la suivante.** Si un bouton manque, l'écran indique ce qu'il reste à
  faire (pièces du producteur, scellé, portion de référence, bulletin…).
- **Saisie du laboratoire** : nombres avec virgule ou point (`17,2` ou `17.2`) ; les
  antibiotiques se choisissent dans une liste (*Non détecté* / *Détecté*). Une valeur illisible
  empêche la clôture du bulletin, avec un message explicite.
- **Position de l'agent** : si elle est à plus de 2 km du rucher déclaré, l'application le
  signale avant l'enregistrement.
- **Sécurité des connexions** : après 10 tentatives en une minute, le site demande de patienter
  une minute.
- **Commission** : 20 % par défaut sur chaque vente, modifiable par l'administrateur dans
  **Ventes → Commission** (le nouveau taux vaut pour les commandes suivantes).

---

## 11. Questions fréquentes

**Faut-il installer quelque chose ?**
Non. Un navigateur suffit, sur ordinateur comme sur téléphone. L'espace de l'agent terrain est
conçu d'abord pour le téléphone.

**Dans quelles langues ?**
Arabe (par défaut, de droite à gauche), français et anglais, au choix à tout moment (bouton **AR / FR / EN**, ou
adresses `/ar`, `/fr`, `/en`).

**Que se passe-t-il si un miel n'est pas conforme ?**
Il ne peut pas être approuvé, quel que soit l'opérateur, et donc jamais mis en vente. Le
producteur est informé. L'équipe peut aussi **demander une analyse complémentaire** : l'échantillon
retourne au laboratoire et une nouvelle analyse s'ouvre.

**Peut-on retirer un produit déjà en vente ?**
Oui : suspendre le produit ou rappeler son lot. Les clients qui scannent un pot de ce lot voient
immédiatement le changement, même sur les pots déjà vendus.

**Que devient l'échantillon après l'analyse ?**
Une portion est conservée par Kounouz comme échantillon de référence, pour une contre-analyse en
cas de contestation.

**Comment le producteur est-il payé ?**
Chaque vente livrée est partagée entre Kounouz (commission) et le producteur. Les montants dus
sont regroupés par mois dans **Ventes → Règlements producteurs**, où l'administrateur enregistre
les versements ; le producteur les retrouve dans **Ventes & gains**.

**Qui peut écrire sur le blog ?**
L'administrateur, depuis **Blog** : un article peut être rédigé en arabe, en français et en
anglais, avec une photo, puis publié ou retiré.

---

*Kounouz Alafiya — كنوز العافية*
*Traçabilité et vérification du miel tunisien*
