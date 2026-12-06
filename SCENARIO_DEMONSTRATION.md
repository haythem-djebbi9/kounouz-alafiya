# Kounouz Alafiya — Scénario de test complet

**Un miel, du rucher à la livraison, avec les cinq comptes de test · https://kounouzalafia.io**

Interface en arabe, français ou anglais (bouton 🌐) · Prix en dinars tunisiens · Mode d'emploi détaillé : *Guide de prise en main*, section 4, et **https://kounouzalafia.io/guide**. Ouvrez chaque compte dans une fenêtre de navigation privée différente. Durée : 40 minutes environ.

<!-- ACCES:DEBUT -->

*Identifiants et mots de passe des cinq comptes : voir la fiche d'accès remise avec ce document.*

<!-- ACCES:FIN -->

---

| N° | Compte | Où | Action | Résultat attendu |
|---|---|---|---|---|
| 1 | Admin | Catégories | **Nouvelle catégorie** « Miel de thym », parente « Miels » → Enregistrer | Nouveau filtre dans la boutique |
| 2 | Producteur | Demandes de vérification | **Nouvelle demande** : « Kounouz vient sur mon exploitation » · Miel de thym, 120 kg, Printemps 2026, Zaghouan → **Soumettre la demande** | Demande VR-2026-… en examen |
| 3 | Vérification | Revue des demandes | La demande → **Prendre en charge** → **Accepter la demande** | Demande acceptée |
| 4 | Vérification | La demande → Visite de collecte | **Assigner un agent** : Démo — Agent terrain, aujourd'hui → **Assigner la visite** | Mission chez l'agent |
| 5 | Agent | Mes missions | La mission → cocher le matériel → **Démarrer la collecte** | Assistant de collecte |
| 6 | Agent | Collecte d'échantillon | Échantillon (sur ordinateur, GPS `36.4029` / `10.1429` ; une photo) → Scellé (**Générer un numéro**, photo) → **Confirmer et clôturer** | SM-2026-… scellé KS-2026-… |
| 7 | Vérification | Gestion des échantillons | **Marquer comme réceptionné** → **Enregistrer l'échantillon de référence** → **Envoyer au laboratoire** | Échantillon au laboratoire |
| 8 | Vérification | Laboratoire | **Ouvrir l'analyse** → `17,2` · `9,5` · `14` · `0,42` · `3,9` · `21` · sucres · pollens · antibiotiques **Non détecté** → **Enregistrer les résultats** → **Clôturer l'analyse** | « Conforme aux normes qualité » |
| 9 | Vérification | Décision de vérification | **Examiner** → évaluation → **Approuver** → commentaire → **Confirmer la décision** | Miel VÉRIFIÉ |
| 10 | Vérification | Lots vérifiés | **Créer un lot vérifié** → Enregistrer → **Lancer l'emballage** | Lot KZ-BAT-2026-… |
| 11 | Vérification | Emballage | Pot en verre, 500 g, 200 unités → **Ouvrir l'emballage** → **Ajouter une unité** (200, Terminée) → **Finaliser l'emballage** | Lot emballé |
| 12 | Vérification | Produits | « Miel de thym de Zaghouan (test) », 45 DT, catégorie Miel de thym, stock 200 → **Créer le produit** | Produit en brouillon |
| 13 | Vérification | Gestion des QR | **Générer des QR codes** (200 proposés) → **Exporter les codes (CSV)** ; noter un code `KZ-QR-…` | 200 codes uniques |
| 14 | Vérification | Produits | **Mettre en marché** → **Voir dans la boutique** | Miel en vente, résultats affichés |
| 15 | Client | Boutique | Filtre Miel de thym → 500 g × 2 → Panier → **Commander · paiement à la livraison** → **Confirmer la commande** | Commande KZ… |
| 16 | Client | Mon compte | **Historique de mes commandes** | « En attente » |
| 17 | Client | Vérifier votre produit | Saisir le code noté à l'étape 13 | « Produit vérifié ✅ » et bulletin |
| 18 | Admin | Ventes → Commandes | **Confirmer** → **Marquer expédiée** → **Marquer livrée** | Le client voit « Livrée » |
| 19 | Producteur | Ventes & gains · Notifications | Consulter la vente | Vente, commission Kounouz, net |
| 20 | Admin | Journal d'audit | Parcourir les actions | Chaque étape tracée |

> **Fin du test — le site est réel :** Admin → **Produits** → le miel de test → **Suspendre** ; **Ventes → Commandes** → **Annuler** les commandes de test. Pour voir un refus, saisissez une HMF de `45` à l'étape 8 : le bulletin devient « Non conforme » et l'approbation est impossible.
