#!/usr/bin/env node
/**
 * Recette du parcours complet de Kounouz Alafiya, rôle par rôle, avec les
 * cinq comptes de démonstration (backend/prisma/creer-comptes-demo.mjs).
 *
 *   node scripts/recette-parcours-complet.mjs livraison/comptes-demo.json
 *   API_URL=http://localhost:3000/api/v1 node scripts/recette-parcours-complet.mjs …
 *   KZ_RECETTE_ARRET=analyse node scripts/recette-parcours-complet.mjs …   (s'arrête à l'analyse ouverte)
 *   KZ_RECETTE_ARRET=vente node scripts/recette-parcours-complet.mjs …     (s'arrête avant la mise en vente)
 *
 * Rejoue exactement ce que le guide demande au client, dans l'ordre :
 *
 *   1. Administrateur   crée et modifie une catégorie de miel
 *   2. Producteur       dépose une demande de vérification pour un miel
 *   3. Vérification     étudie le dossier, l'accepte, planifie la collecte
 *   4. Agent terrain    démarre la mission, prélève, scelle, clôture
 *   5. Vérification     réceptionne, garde une portion de référence, confie
 *                       au laboratoire, saisit le bulletin, décide
 *   6. Vérification     crée le lot, l'emballe, crée le produit, génère les
 *                       QR codes, met le miel en vente
 *   7. Client           trouve le miel, le commande, vérifie un pot, retrouve
 *                       sa commande dans son compte
 *   8. Administrateur   suit la commande jusqu'à la livraison ; le producteur
 *                       voit sa vente
 *
 * Le parcours crée de vraies données (catégorie, demande, échantillon, lot,
 * produit publié, QR codes, commande) : il ne vise qu'une copie locale de la
 * base. Sur une autre adresse, il refuse de démarrer sans KZ_RECETTE_DISTANTE=1.
 *
 * S'arrête au premier échec (chaque acte dépend du précédent), code 1.
 */
import { readFileSync } from 'node:fs';

const API = (process.env.API_URL ?? 'http://localhost:3000/api/v1').replace(/\/$/, '');
const ROOT = API.replace(/\/api(\/v\d+)?$/, '');
const LOCAL = /\/\/(localhost|127\.0\.0\.1)[:/]/.test(API);
if (!LOCAL && process.env.KZ_RECETTE_DISTANTE !== '1') {
  console.error(`Refus : ${API} n'est pas une API locale. Ce parcours publie un produit et passe une commande.`);
  process.exit(1);
}

const FICHIER = process.argv[2] ?? 'livraison/comptes-demo.json';
const MOTS_DE_PASSE = JSON.parse(readFileSync(FICHIER, 'utf8'));
const DOMAINE = 'demo.kounouzalafia.io';
// Suffixe propre à ce passage : le parcours peut être rejoué sans collision.
const PASSAGE = new Date().toISOString().slice(5, 19).replace(/[-T:]/g, '');

const VERT = '\x1b[32m';
const ROUGE = '\x1b[31m';
const GRAS = '\x1b[1m';
const GRIS = '\x1b[90m';
const FIN = '\x1b[0m';

let reussis = 0;
const jetons = {};
const contexte = {};

class EchecEtape extends Error {}

async function appel(chemin, { methode = 'GET', jeton, corps, formulaire, entetes = {}, base = API } = {}) {
  const res = await fetch(`${base}${chemin}`, {
    method: methode,
    headers: {
      ...(corps ? { 'Content-Type': 'application/json' } : {}),
      ...(jeton ? { Authorization: `Bearer ${jeton}` } : {}),
      ...entetes,
    },
    body: formulaire ?? (corps ? JSON.stringify(corps) : undefined),
  });
  const texte = await res.text();
  let donnees = texte;
  try {
    donnees = texte ? JSON.parse(texte) : null;
  } catch {
    // Réponse non JSON (image, PDF…) : gardée telle quelle.
  }
  return { statut: res.status, donnees };
}

// Appel qui doit réussir : sinon l'étape échoue avec le message de l'API.
async function exiger(chemin, options = {}) {
  const res = await appel(chemin, options);
  if (res.statut >= 400) {
    const message = res.donnees?.message ?? res.donnees;
    throw new EchecEtape(
      `${options.methode ?? 'GET'} ${chemin} → HTTP ${res.statut} : ${Array.isArray(message) ? message.join(' ; ') : JSON.stringify(message)}`,
    );
  }
  return res.donnees;
}

function controler(condition, message) {
  if (!condition) throw new EchecEtape(message);
}

async function etape(nom, action) {
  try {
    const detail = await action();
    reussis += 1;
    console.log(`  ${VERT}OK${FIN}  ${nom}${detail ? ` ${GRIS}— ${detail}${FIN}` : ''}`);
  } catch (erreur) {
    console.log(`  ${ROUGE}KO${FIN}  ${nom}\n      ${ROUGE}${erreur.message}${FIN}`);
    console.log(`\n${ROUGE}${GRAS}Parcours interrompu après ${reussis} étape(s) réussie(s).${FIN}`);
    process.exit(1);
  }
}

const acte = (titre) => console.log(`\n${GRAS}${titre}${FIN}`);
const liste = (d) => (Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : Array.isArray(d?.items) ? d.items : []);

async function connexion(cle) {
  const email = `${cle}@${DOMAINE}`;
  // L'API limite les connexions (10 par minute et par adresse) : on patiente
  // plutôt que d'échouer quand le parcours est rejoué de près.
  let tentative;
  for (let essai = 1; essai <= 6; essai += 1) {
    tentative = await appel('/auth/login', { methode: 'POST', corps: { email, password: MOTS_DE_PASSE[cle] } });
    if (tentative.statut !== 429) break;
    console.log(`      ${GRIS}limite de connexions atteinte, nouvel essai dans 15 s…${FIN}`);
    await new Promise((r) => setTimeout(r, 15_000));
  }
  controler(tentative.statut < 400, `POST /auth/login → HTTP ${tentative.statut} : ${JSON.stringify(tentative.donnees?.message)}`);
  const res = tentative.donnees;
  controler(res?.accessToken, `pas de jeton pour ${email}`);
  jetons[cle] = res.accessToken;
  const moi = await exiger('/auth/me', { jeton: res.accessToken });
  return moi;
}

// Photo de preuve (PNG 1×1) : l'agent en joint une au prélèvement et au scellé.
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);

const ZAGHOUAN = { latitude: 36.4029, longitude: 10.1429 };
const aujourdhui = () => new Date().toISOString();
const dansJours = (n) => new Date(Date.now() + n * 86_400_000).toISOString();

async function main() {
  console.log(`${GRAS}Kounouz Alafiya — recette du parcours complet${FIN}`);
  console.log(`API : ${API}  ·  passage ${PASSAGE}`);

  const sante = await appel('/health', { base: ROOT });
  if (sante.statut !== 200) {
    console.error(`${ROUGE}L'API ne répond pas (/health : HTTP ${sante.statut}).${FIN}`);
    process.exit(1);
  }

  acte('Connexion des cinq comptes de démonstration');
  for (const [cle, role] of [
    ['admin', 'ADMIN'],
    ['verification', 'VERIFICATION_TEAM'],
    ['agent', 'FIELD_AGENT'],
    ['producteur', 'PRODUCER'],
    ['client', 'CONSUMER'],
  ]) {
    await etape(`${cle}@${DOMAINE}`, async () => {
      const moi = await connexion(cle);
      controler(moi.role === role, `rôle ${moi.role}, attendu ${role}`);
      contexte[`id_${cle}`] = moi.id;
      return role;
    });
  }

  // ---------------------------------------------------------------------------
  acte('Acte 1 — Administrateur : les catégories de la boutique');
  await etape('voit les catégories existantes', async () => {
    const toutes = liste(await exiger('/categories/admin', { jeton: jetons.admin }));
    contexte.miels = toutes.find((c) => c.slug === 'miels') ?? toutes.find((c) => !c.parentId);
    controler(contexte.miels, 'aucune catégorie racine');
    return `${toutes.length} catégorie(s), racine « ${contexte.miels.nom} »`;
  });
  await etape('crée la catégorie « Miel de thym » sous « Miels »', async () => {
    const cree = await exiger('/categories', {
      methode: 'POST',
      jeton: jetons.admin,
      corps: {
        nom: `Miel de thym ${PASSAGE}`,
        description: 'Miels monofloraux de thym des montagnes tunisiennes.',
        parentId: contexte.miels.id,
        ordre: 5,
      },
    });
    contexte.categorie = cree;
    return `slug ${cree.slug}`;
  });
  await etape('la modifie (description)', async () => {
    const maj = await exiger(`/categories/${contexte.categorie.id}`, {
      methode: 'PATCH',
      jeton: jetons.admin,
      corps: { description: 'Miel de thym : goût puissant, cristallisation fine.' },
    });
    controler(maj.description?.startsWith('Miel de thym'), 'description non enregistrée');
  });
  await etape('elle apparaît dans la boutique publique', async () => {
    const publiques = liste(await exiger('/categories'));
    const aplatir = (cs) => cs.flatMap((c) => [c, ...aplatir(c.children ?? c.enfants ?? [])]);
    controler(
      aplatir(publiques).some((c) => c.id === contexte.categorie.id),
      'catégorie absente de GET /categories',
    );
  });

  // ---------------------------------------------------------------------------
  acte('Acte 2 — Producteur : demande de vérification');
  await etape('ses deux pièces obligatoires sont validées', async () => {
    const pieces = liste(await exiger('/producer-documents/mine', { jeton: jetons.producteur }));
    const valides = pieces.filter((p) => p.status === 'VERIFIED').map((p) => p.type);
    controler(
      valides.includes('NATIONAL_ID') && valides.includes('FARM_REGISTRATION'),
      `pièces validées : ${valides.join(', ') || 'aucune'}`,
    );
    return valides.join(' + ');
  });
  await etape('retrouve son rucher', async () => {
    const ruchers = liste(await exiger('/producers/me/farms', { jeton: jetons.producteur }));
    contexte.rucher = ruchers.find((r) => r.isPrimary) ?? ruchers[0];
    controler(contexte.rucher, 'aucun rucher');
    return `${contexte.rucher.farmCode} — ${contexte.rucher.name}`;
  });
  await etape('crée la demande (brouillon)', async () => {
    const demande = await exiger('/verification-requests', {
      methode: 'POST',
      jeton: jetons.producteur,
      corps: {
        farmId: contexte.rucher.id,
        honeyType: 'Miel de thym',
        floralOrigin: 'Thym',
        floralCategory: 'MONOFLORAL',
        quantity: 120,
        productionSeason: 'Printemps 2026',
        harvestStartDate: '2026-05-01T00:00:00.000Z',
        harvestEndDate: '2026-06-15T00:00:00.000Z',
        governorate: 'Zaghouan',
        delegation: 'Zaghouan',
        ...ZAGHOUAN,
        hivesCount: 40,
        beekeepingMethod: 'Apiculture sédentaire',
        hiveType: 'Langstroth',
        preferredCollectionMethod: 'KOUNOUZ_VISIT',
        description: `Récolte de printemps, extraction à froid (recette ${PASSAGE}).`,
        submit: false,
      },
    });
    contexte.demande = demande;
    controler(demande.status === 'DRAFT', `statut ${demande.status}, attendu DRAFT`);
    return demande.status;
  });
  await etape('la soumet à Kounouz', async () => {
    const soumise = await exiger(`/verification-requests/${contexte.demande.id}/submit`, {
      methode: 'POST',
      jeton: jetons.producteur,
    });
    return `${soumise.requestCode} — ${soumise.status}`;
  });

  // ---------------------------------------------------------------------------
  acte('Acte 3 — Équipe de vérification : étude du dossier et planification');
  await etape('la demande est dans la file', async () => {
    const file = liste(await exiger('/verification-portal/requests?pageSize=50', { jeton: jetons.verification }));
    controler(file.some((d) => d.id === contexte.demande.id), 'demande absente de la file');
    return `${file.length} demande(s) visibles`;
  });
  await etape('démarre l’étude', async () => {
    const r = await exiger(`/verification-portal/requests/${contexte.demande.id}/review`, {
      methode: 'POST',
      jeton: jetons.verification,
      corps: { decision: 'START_REVIEW' },
    });
    return r.status;
  });
  await etape('accepte le dossier', async () => {
    const r = await exiger(`/verification-portal/requests/${contexte.demande.id}/review`, {
      methode: 'POST',
      jeton: jetons.verification,
      corps: { decision: 'APPROVE', message: 'Dossier complet : un agent passera prélever un échantillon.' },
    });
    return r.status;
  });
  await etape('confie la collecte à l’agent terrain', async () => {
    const agents = liste(await exiger('/collection-assignments/agents', { jeton: jetons.verification }));
    const agent = agents.find((a) => a.email === `agent@${DOMAINE}`) ?? agents.find((a) => a.id === contexte.id_agent);
    controler(agent, `agent de démonstration absent de la liste (${agents.length} agent(s))`);
    const mission = await exiger('/collection-assignments', {
      methode: 'POST',
      jeton: jetons.verification,
      corps: {
        requestId: contexte.demande.id,
        agentId: agent.id,
        scheduledDate: dansJours(1),
        timeWindowStart: '09:00',
        timeWindowEnd: '11:00',
        priority: 'NORMAL',
        expectedQuantityGrams: 500,
        numberOfSamples: 2,
        harvestSource: 'STORAGE',
        specialInstructions: 'Prélever dans deux fûts différents.',
      },
    });
    contexte.mission = mission;
    return `${mission.assignmentCode ?? mission.id} — ${mission.status}`;
  });

  // ---------------------------------------------------------------------------
  acte('Acte 4 — Agent terrain : prélèvement sur place');
  await etape('voit sa mission', async () => {
    const missions = liste(await exiger('/field-agent/assignments?scope=ALL', { jeton: jetons.agent }));
    const mission = missions.find((m) => m.id === contexte.mission.id || m.requestId === contexte.demande.id);
    controler(mission, `mission absente (${missions.length} mission(s))`);
    contexte.mission = mission;
    return mission.status;
  });
  await etape('démarre la mission', async () => {
    const m = await exiger(`/field-agent/assignments/${contexte.mission.id}/start`, { methode: 'PATCH', jeton: jetons.agent });
    return m.status;
  });
  await etape('coche son matériel', async () => {
    await exiger(`/field-agent/assignments/${contexte.mission.id}/equipment`, {
      methode: 'PATCH',
      jeton: jetons.agent,
      corps: { checkedEquipment: ['SAMPLING_KIT', 'STERILE_CONTAINERS', 'SECURE_SEALS', 'LABELS_QR', 'CAMERA', 'GPS'] },
    });
  });
  await etape('envoie une photo de preuve', async () => {
    const formulaire = new FormData();
    formulaire.append('file', new Blob([PNG], { type: 'image/png' }), 'prelevement.png');
    const r = await exiger('/uploads/sample-photo', { methode: 'POST', jeton: jetons.agent, formulaire });
    contexte.photo = r.url;
    return r.url;
  });
  await etape('enregistre l’échantillon', async () => {
    await exiger(`/field-agent/assignments/${contexte.mission.id}/sample`, {
      methode: 'POST',
      jeton: jetons.agent,
      corps: {
        honeyType: 'Miel de thym',
        quantity: 500,
        unit: 'g',
        numberOfSamples: 2,
        harvestSource: 'STORAGE',
        collectionDate: aujourdhui(),
        ...ZAGHOUAN,
        gpsAccuracy: 12,
        location: 'Rucher de démonstration, Zaghouan',
        notes: 'Deux flacons stériles de 250 g.',
        photos: [contexte.photo],
      },
    });
    const echantillons = liste(await exiger('/field-agent/samples', { jeton: jetons.agent }));
    contexte.echantillon = echantillons.find((e) => e.requestId === contexte.demande.id || e.request?.id === contexte.demande.id);
    controler(contexte.echantillon, 'échantillon introuvable après le prélèvement');
    return `${contexte.echantillon.sampleCode} — ${contexte.echantillon.status}`;
  });
  await etape('pose le scellé', async () => {
    const r = await exiger(`/field-agent/samples/${contexte.echantillon.id}/seal`, {
      methode: 'POST',
      jeton: jetons.agent,
      corps: { photoUrl: contexte.photo, ...ZAGHOUAN, integrityConfirmed: true, notes: 'Scellé posé devant le producteur.' },
    });
    return r?.seal?.sealCode ?? r?.sealCode ?? 'scellé enregistré';
  });
  await etape('signale la remise au transport', async () => {
    await exiger(`/field-agent/samples/${contexte.echantillon.id}/events`, {
      methode: 'POST',
      jeton: jetons.agent,
      corps: { type: 'RELEASED_FOR_TRANSPORT', location: 'Zaghouan', note: 'Départ vers le laboratoire Kounouz.' },
    });
  });
  await etape('clôture la mission (producteur présent)', async () => {
    const m = await exiger(`/field-agent/assignments/${contexte.mission.id}/complete`, {
      methode: 'PATCH',
      jeton: jetons.agent,
      corps: { producerConfirmed: true, notes: 'Collecte sans incident.' },
    });
    return m.status;
  });

  // ---------------------------------------------------------------------------
  acte('Acte 5 — Équipe de vérification : laboratoire et décision');
  const id = () => contexte.echantillon.id;
  await etape('réceptionne l’échantillon', async () => {
    const r = await exiger(`/verification-portal/samples/${id()}/receive`, {
      methode: 'POST',
      jeton: jetons.verification,
      corps: { note: 'Scellé intact à l’arrivée.' },
    });
    return r?.status;
  });
  await etape('conserve une portion de référence', async () => {
    const r = await exiger(`/verification-portal/samples/${id()}/reference-sample`, {
      methode: 'POST',
      jeton: jetons.verification,
      corps: {
        storageLocation: 'Échantillothèque — armoire R2',
        storageConditions: '18 °C, à l’abri de la lumière',
        retentionPeriod: '24 mois',
      },
    });
    return r?.referenceSample?.referenceCode ?? r?.referenceCode;
  });
  await etape('confie l’échantillon au laboratoire', async () => {
    const r = await exiger(`/verification-portal/samples/${id()}/move-to-laboratory`, {
      methode: 'POST',
      jeton: jetons.verification,
      corps: { note: 'Remis au laboratoire partenaire.' },
    });
    return r?.status;
  });
  await etape('ouvre l’analyse', async () => {
    const parametres = await exiger('/verification-portal/laboratory/parameters', { jeton: jetons.verification });
    const labos = liste(parametres?.laboratories ?? (await exiger('/admin/laboratories', { jeton: jetons.admin })));
    const labo = labos.find((l) => l.status === 'ACTIVE') ?? labos[0];
    controler(labo, 'aucun laboratoire actif');
    const analyse = await exiger('/verification-portal/laboratory/analyses', {
      methode: 'POST',
      jeton: jetons.verification,
      corps: { sampleId: id(), labId: labo.id, expectedCompletion: dansJours(5) },
    });
    contexte.analyse = analyse;
    return `${labo.name}`;
  });
  // Arrêt facultatif : laisse une analyse ouverte, à compléter à la main dans
  // le portail (démonstration, contrôle de l'écran Laboratoire).
  if (process.env.KZ_RECETTE_ARRET === 'analyse') {
    console.log(`\n${VERT}${GRAS}Arrêt demandé : analyse ouverte pour ${contexte.echantillon.sampleCode}.${FIN}`);
    return;
  }
  // Un premier bulletin hors norme : l'approbation est refusée, puis la
  // contre-analyse doit réellement permettre d'ouvrir un nouveau bulletin.
  const valeurs = (hmf) => [
    { parameterKey: 'moisture', value: '17.2' },
    { parameterKey: 'hmf', value: hmf },
    { parameterKey: 'diastase', value: '14.1' },
    { parameterKey: 'conductivity', value: '0.42' },
    { parameterKey: 'ph', value: '3.9' },
    { parameterKey: 'freeAcidity', value: '21' },
    { parameterKey: 'antibiotics', value: 'NOT_DETECTED' },
    { parameterKey: 'sugarProfile', value: 'Fructose 39 %, glucose 31 %' },
    { parameterKey: 'pollenAnalysis', value: 'Thymus capitatus dominant (52 %)' },
  ];
  await etape('bulletin non conforme (HMF 45) : approbation refusée', async () => {
    const base = `/verification-portal/laboratory/analyses/${contexte.analyse.id}`;
    const jeton = jetons.verification;
    await exiger(`${base}/results`, { methode: 'PATCH', jeton, corps: { analysisDate: aujourdhui(), results: valeurs('45') } });
    const r = await exiger(`${base}/complete`, { methode: 'POST', jeton });
    controler(r.status === 'NON_COMPLIANT', `bulletin ${r.status}, attendu NON_COMPLIANT`);
    contexte.refus = await exiger(`/verification-portal/decisions/open/${contexte.analyse.id}`, { methode: 'POST', jeton });
    const refuse = await exiger(`/verification-portal/decisions/${contexte.refus.id}/confirm`, {
      methode: 'POST',
      jeton,
      corps: { outcome: 'APPROVE', comments: 'Ne doit pas passer.' },
    }).then(() => false, () => true);
    controler(refuse, 'un miel non conforme a pu être approuvé');
    return r.status;
  });
  await etape('contre-analyse : une nouvelle analyse s’ouvre', async () => {
    const jeton = jetons.verification;
    await exiger(`/verification-portal/decisions/${contexte.refus.id}/confirm`, {
      methode: 'POST',
      jeton,
      corps: { outcome: 'REQUEST_ADDITIONAL_ANALYSIS', comments: 'HMF hors norme, analyse à refaire.' },
    });
    const labId = contexte.analyse.laboratory?.id ?? contexte.analyse.labId;
    contexte.analyse = await exiger('/verification-portal/laboratory/analyses', {
      methode: 'POST',
      jeton,
      corps: { sampleId: id(), labId },
    });
    return contexte.analyse.analysisCode;
  });
  await etape('saisit le bulletin (conforme)', async () => {
    await exiger(`/verification-portal/laboratory/analyses/${contexte.analyse.id}/results`, {
      methode: 'PATCH',
      jeton: jetons.verification,
      corps: {
        analysisDate: aujourdhui(),
        conclusion: 'Miel de thym conforme à la norme tunisienne et au Codex.',
        results: valeurs('9.5'),
      },
    });
  });
  await etape('clôture le bulletin', async () => {
    const r = await exiger(`/verification-portal/laboratory/analyses/${contexte.analyse.id}/complete`, {
      methode: 'POST',
      jeton: jetons.verification,
    });
    controler(r.status === 'COMPLIANT', `bulletin ${r.status}, attendu COMPLIANT`);
    return r.status;
  });
  await etape('ouvre le dossier de décision', async () => {
    const dossier = await exiger(`/verification-portal/decisions/open/${contexte.analyse.id}`, {
      methode: 'POST',
      jeton: jetons.verification,
    });
    contexte.verification = dossier;
    return dossier.verificationCode ?? dossier.id;
  });
  await etape('approuve : le miel est VÉRIFIÉ', async () => {
    const r = await exiger(`/verification-portal/decisions/${contexte.verification.id}/confirm`, {
      methode: 'POST',
      jeton: jetons.verification,
      corps: {
        outcome: 'APPROVE',
        comments: 'Toutes les preuves sont réunies.',
        evaluation: {
          authenticity: 'VALID',
          physicochemical: 'COMPLIANT',
          pollen: 'CONFIRMED',
          antibiotics: 'COMPLIANT',
          overall: 'APPROVED',
        },
      },
    });
    controler(r.status === 'VERIFIED', `statut ${r.status}`);
    return r.status;
  });

  // ---------------------------------------------------------------------------
  acte('Acte 6 — Équipe de vérification : du lot au miel en vente');
  await etape('crée le lot vérifié', async () => {
    const eligibles = liste(await exiger('/verification-portal/batches/eligible-verifications', { jeton: jetons.verification }));
    controler(eligibles.some((v) => v.id === contexte.verification.id), 'vérification absente des dossiers éligibles');
    const lot = await exiger('/verification-portal/batches', {
      methode: 'POST',
      jeton: jetons.verification,
      corps: {
        verificationId: contexte.verification.id,
        quantityKg: 20,
        productionDate: aujourdhui(),
        origin: 'Zaghouan',
        harvestSeason: 'Printemps 2026',
        bestBefore: dansJours(730),
      },
    });
    contexte.lot = lot;
    return `${lot.batchCode} — ${lot.status}`;
  });
  await etape('prépare l’emballage', async () => {
    await exiger(`/verification-portal/packaging/by-batch/${contexte.lot.id}`, {
      methode: 'PUT',
      jeton: jetons.verification,
      corps: { packageType: 'Pot en verre', size: '500 g', productionDate: aujourdhui(), unitsPlanned: 40 },
    });
  });
  await etape('enregistre 40 pots conditionnés', async () => {
    await exiger(`/verification-portal/packaging/by-batch/${contexte.lot.id}/units`, {
      methode: 'POST',
      jeton: jetons.verification,
      corps: { unitSize: '500 g', quantity: 40, status: 'COMPLETED', packagingDate: aujourdhui() },
    });
  });
  await etape('finalise l’emballage', async () => {
    await exiger(`/verification-portal/packaging/by-batch/${contexte.lot.id}/complete`, {
      methode: 'POST',
      jeton: jetons.verification,
    });
  });
  await etape('crée la fiche produit dans « Miel de thym »', async () => {
    const produit = await exiger('/verification-portal/products', {
      methode: 'POST',
      jeton: jetons.verification,
      corps: {
        batchId: contexte.lot.id,
        categorieId: contexte.categorie.id,
        nom: `Miel de thym de Zaghouan ${PASSAGE}`,
        description: 'Miel de thym récolté au printemps à Zaghouan, analysé et scellé par Kounouz.',
        prix: 45,
        stock: 40,
        netWeightG: 500,
        ingredients: '100 % miel de thym',
        storageInstructions: 'À conserver à température ambiante, à l’abri de l’humidité.',
        shelfLife: '24 mois',
        tags: ['thym', 'monofloral'],
      },
    });
    contexte.produit = produit;
    return `${produit.nom} — ${produit.statut}`;
  });
  await etape('génère les QR codes des pots', async () => {
    const r = await exiger('/verification-portal/qr/generate', {
      methode: 'POST',
      jeton: jetons.verification,
      corps: {
        productId: contexte.produit.id,
        quantity: 40,
        qrType: 'PRODUCT_VERIFICATION',
        qrFormat: 'DYNAMIC',
        language: 'fr',
        template: 'KOUNOUZ_STANDARD',
        options: { includeBatchNumber: true, includeSecurityFeatures: true, addSerialNumber: true, enableTracking: true },
      },
    });
    const codes = liste(await exiger(`/verification-portal/qr/codes?productId=${contexte.produit.id}&pageSize=5`, { jeton: jetons.verification }));
    contexte.qr = codes[0]?.qrId ?? codes[0]?.code;
    controler(contexte.qr, 'aucun QR code listé après la génération');
    return `${r?.quantity ?? r?.generation?.quantity ?? 40} codes, ex. ${contexte.qr}`;
  });
  // Arrêt facultatif : produit prêt et QR générés, mise en vente à faire à la
  // main dans le portail (contrôle de l'écran Produits).
  if (process.env.KZ_RECETTE_ARRET === 'vente') {
    console.log(`\n${VERT}${GRAS}Arrêt demandé : lot ${contexte.lot.batchCode} prêt à mettre en vente.${FIN}`);
    return;
  }
  await etape('met le miel en vente', async () => {
    const r = await exiger(`/verification-portal/products/${contexte.produit.id}/activate`, {
      methode: 'POST',
      jeton: jetons.verification,
    });
    return r?.statut ?? r?.product?.statut;
  });

  // ---------------------------------------------------------------------------
  acte('Acte 7 — Client : achat et vérification d’un pot');
  await etape('le miel est dans la boutique, au bon prix', async () => {
    const catalogue = liste(await exiger('/products/catalog'));
    const fiche = catalogue.find((p) => p.id === contexte.produit.id);
    controler(fiche, `produit absent du catalogue public (${catalogue.length} produit(s))`);
    controler(Number(fiche.prix) === 45, `prix ${fiche.prix}`);
    contexte.fiche = fiche;
    return `${fiche.nom} — ${Number(fiche.prix).toFixed(3)} DT`;
  });
  await etape('sa fiche publique s’ouvre', async () => {
    const fiche = await exiger(`/products/catalog/${contexte.produit.id}`);
    contexte.variante = (fiche.variants ?? [])[0];
    return `${(fiche.variants ?? []).length} format(s)`;
  });
  await etape('commande deux pots depuis son compte', async () => {
    const commande = await exiger('/orders/mine', {
      methode: 'POST',
      jeton: jetons.client,
      corps: {
        customerName: 'Démo — Client',
        customerPhone: '+216 20 000 000',
        customerEmail: `client@${DOMAINE}`,
        shippingAddress: '12 rue de la Démonstration',
        city: 'Tunis',
        items: [{ productId: contexte.produit.id, variantId: contexte.variante?.id, quantity: 2 }],
      },
    });
    contexte.commande = commande;
    return `${commande.orderNumber} — ${Number(commande.total).toFixed(3)} DT`;
  });
  await etape('retrouve la commande dans « Mes commandes »', async () => {
    const miennes = liste(await exiger('/orders/mine', { jeton: jetons.client }));
    controler(miennes.some((c) => c.id === contexte.commande.id), `commande absente (${miennes.length} commande(s))`);
    return `${miennes.length} commande(s)`;
  });
  await etape('scanne un pot : la vérification publique répond', async () => {
    const v = await exiger(`/verify/${encodeURIComponent(contexte.qr)}`);
    const texte = JSON.stringify(v);
    controler(texte.includes(contexte.lot.batchCode), 'numéro de lot absent de la vérification');
    return v.status ?? v.result ?? 'authentique';
  });

  // ---------------------------------------------------------------------------
  acte('Acte 8 — Suivi : administrateur et producteur');
  for (const statut of ['CONFIRMED', 'SHIPPED', 'DELIVERED']) {
    await etape(`l’administrateur passe la commande à ${statut}`, async () => {
      const r = await exiger(`/orders/${contexte.commande.id}/status`, {
        methode: 'PATCH',
        jeton: jetons.admin,
        corps: { status: statut },
      });
      controler(r.status === statut, `statut ${r.status}`);
    });
  }
  await etape('le client voit sa commande livrée', async () => {
    const miennes = liste(await exiger('/orders/mine', { jeton: jetons.client }));
    const c = miennes.find((x) => x.id === contexte.commande.id);
    controler(c?.status === 'DELIVERED', `statut ${c?.status}`);
  });
  await etape('le producteur voit sa vente', async () => {
    const ventes = await exiger('/orders/producer/sales', { jeton: jetons.producteur });
    const texte = JSON.stringify(ventes);
    controler(texte.includes(contexte.commande.orderNumber) || texte.includes(contexte.produit.id), 'vente absente');
  });
  await etape('le producteur voit son miel vérifié', async () => {
    const demandes = liste(await exiger('/verification-requests/mine', { jeton: jetons.producteur }));
    const d = demandes.find((x) => x.id === contexte.demande.id);
    controler(d, 'demande absente');
    return d.status;
  });

  console.log(`\n${VERT}${GRAS}Parcours complet réussi : ${reussis} étapes.${FIN}`);
  console.log(`${GRIS}Produit publié : ${contexte.produit.nom} · QR d'exemple : ${contexte.qr} · commande ${contexte.commande.orderNumber}${FIN}`);
}

main().catch((erreur) => {
  console.error(`${ROUGE}${erreur.stack ?? erreur}${FIN}`);
  process.exit(1);
});
