#!/usr/bin/env node
/**
 * Recette complémentaire : droits d'accès par rôle et cas limites.
 *
 *   node scripts/recette-droits-et-cas-limites.mjs livraison/comptes-demo.json
 *
 * Complète recette-parcours-complet.mjs (le parcours « tout va bien ») :
 *   1. chaque route de l'API × chaque rôle : accès accordé ou refusé comme déclaré
 *   2. connexion, inscription, mots de passe, comptes désactivés
 *   3. commandes : stock, prix, annulation, accès concurrents
 *   4. support, contact, notifications, vérification publique
 *
 * Crée des données d'essai : uniquement contre une API locale. Continue après
 * un échec et sort en code 1 s'il y en a au moins un.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const API = (process.env.API_URL ?? 'http://localhost:3000/api/v1').replace(/\/$/, '');
if (!/\/\/(localhost|127\.0\.0\.1)[:/]/.test(API)) {
  console.error(`Refus : ${API} n'est pas une API locale.`);
  process.exit(1);
}
const MDP = JSON.parse(readFileSync(process.argv[2] ?? 'livraison/comptes-demo.json', 'utf8'));
const DOMAINE = 'demo.kounouzalafia.io';
const PASSAGE = Date.now().toString(36);
const SRC = join(dirname(fileURLToPath(import.meta.url)), '..', 'backend', 'src');

let ok = 0;
const echecs = [];
const verifier = (nom, condition, detail = '') => {
  if (condition) ok += 1;
  else {
    echecs.push(nom);
    console.log(`  KO  ${nom}${detail ? ` — ${detail}` : ''}`);
  }
};

async function appel(methode, chemin, jeton, corps) {
  for (let essai = 0; ; essai += 1) {
    const res = await fetch(`${API}${chemin}`, {
      method: methode,
      headers: { ...(corps ? { 'Content-Type': 'application/json' } : {}), ...(jeton ? { Authorization: `Bearer ${jeton}` } : {}) },
      body: corps ? JSON.stringify(corps) : undefined,
    });
    // Connexion et inscription sont limitées par minute : on patiente.
    if (res.status === 429 && essai < 5) {
      await new Promise((r) => setTimeout(r, 15_000));
      continue;
    }
    const texte = await res.text();
    let d = texte;
    try {
      d = JSON.parse(texte);
    } catch {
      // réponse non JSON
    }
    return { s: res.status, d };
  }
}
const liste = (d) => (Array.isArray(d) ? d : (d?.items ?? d?.data ?? []));
const resume = (r) => `HTTP ${r.s} ${JSON.stringify(r.d?.message ?? '').slice(0, 160)}`;

// --- 1. Routes déclarées dans les contrôleurs ---------------------------------
function routes() {
  const fichiers = [];
  const parcourir = (dossier) => {
    for (const nom of readdirSync(dossier)) {
      const chemin = join(dossier, nom);
      if (statSync(chemin).isDirectory()) parcourir(chemin);
      else if (nom.endsWith('.controller.ts')) fichiers.push(chemin);
    }
  };
  parcourir(SRC);
  const resultat = [];
  for (const fichier of fichiers) {
    let attente = {};
    let classe = {};
    let route = null;
    const cloturer = () => {
      if (route) resultat.push({ ...route, roles: attente.roles ?? classe.roles, publique: attente.publique ?? classe.publique });
      route = null;
      attente = {};
    };
    let base = '';
    for (const ligne of readFileSync(fichier, 'utf8').split('\n')) {
      const roles = ligne.match(/^\s*@Roles\(([^)]*)\)/);
      const verbe = ligne.match(/^\s*@(Get|Post|Patch|Put|Delete)\((?:'([^']*)')?\)/);
      const controleur = ligne.match(/^@Controller\((?:'([^']*)')?\)/);
      if (roles) attente.roles = roles[1].split(',').map((r) => r.trim().replace('Role.', ''));
      if (/^\s*@Public\(\)/.test(ligne)) attente.publique = true;
      if (controleur) base = controleur[1] ?? '';
      if (verbe) route = { methode: verbe[1].toUpperCase(), chemin: `/${[base, verbe[2]].filter(Boolean).join('/')}` };
      if (/^export class/.test(ligne)) {
        classe = attente;
        attente = {};
      } else if (route && /^ {2}(async )?\w+\(/.test(ligne)) cloturer();
    }
  }
  return resultat;
}

const ROLES = { admin: 'ADMIN', verification: 'VERIFICATION_TEAM', agent: 'FIELD_AGENT', producteur: 'PRODUCER', client: 'CONSUMER' };
const J = {};
const FAUX_ID = '00000000-0000-4000-8000-000000000000';

console.log('Connexions');
for (const cle of Object.keys(ROLES)) {
  const r = await appel('POST', '/auth/login', null, { email: `${cle}@${DOMAINE}`, password: MDP[cle] });
  J[cle] = r.d?.accessToken;
  verifier(`connexion ${cle}`, !!J[cle], resume(r));
}

console.log("Droits d'accès");
const toutes = routes().filter((r) => !['/', '/health', '/ready'].includes(r.chemin));
let controles = 0;
const taches = [];
for (const r of toutes) {
  if (r.publique) continue;
  const chemin = r.chemin.replace(/:period/g, '2020-01').replace(/:\w+/g, FAUX_ID);
  taches.push(async () => {
    const x = await appel(r.methode, chemin);
    controles += 1;
    verifier(`${r.methode} ${r.chemin} sans connexion → 401`, x.s === 401, resume(x));
  });
  for (const [cle, role] of Object.entries(ROLES)) {
    const autorise = !r.roles || r.roles.includes(role);
    if (!autorise) {
      taches.push(async () => {
        const x = await appel(r.methode, chemin, J[cle]);
        controles += 1;
        verifier(`${r.methode} ${r.chemin} interdit à ${cle} → 403`, x.s === 403, resume(x));
      });
    } else if (r.methode === 'GET') {
      taches.push(async () => {
        const x = await appel('GET', chemin, J[cle]);
        controles += 1;
        const attendu = r.chemin.includes(':') ? x.s < 500 && x.s !== 401 : x.s < 400 || x.s === 400;
        verifier(`GET ${r.chemin} ouvert à ${cle}`, attendu, resume(x));
        if (x.s === 400) console.log(`      note : ${r.chemin} (${cle}) ${resume(x)}`);
      });
    }
  }
}
while (taches.length) await Promise.all(taches.splice(0, 8).map((t) => t()));
console.log(`  ${toutes.length} routes, ${controles} contrôles`);

console.log('Comptes');
{
  const maj = await appel('POST', '/auth/login', null, { email: ` Client@${DOMAINE.toUpperCase()} `, password: MDP.client });
  verifier('connexion avec majuscules et espaces dans l’e-mail', maj.s < 400, resume(maj));
  const faux = await appel('POST', '/auth/login', null, { email: `client@${DOMAINE}`, password: 'mauvais-mot-de-passe' });
  verifier('mauvais mot de passe refusé', faux.s === 401, resume(faux));

  const email = `Essai.${PASSAGE}@exemple.test`;
  const secret = `Essai-${PASSAGE}-1`;
  const insc = await appel('POST', '/auth/register', null, { name: 'Client Essai', email, password: secret, role: 'CONSUMER', country: 'Tunisie' });
  verifier('inscription client', insc.s < 400 && !!insc.d.accessToken, resume(insc));
  const double = await appel('POST', '/auth/register', null, { name: 'Bis', email: email.toLowerCase(), password: secret, role: 'CONSUMER' });
  verifier('même e-mail en minuscules refusé (409)', double.s === 409, resume(double));
  const pirate = await appel('POST', '/auth/register', null, { name: 'Pirate', email: `p${PASSAGE}@exemple.test`, password: secret, role: 'ADMIN' });
  verifier('inscription en administrateur refusée', pirate.s === 400, resume(pirate));
  const nouveau = insc.d?.accessToken;
  const nouveauMdp = await appel('PATCH', '/auth/change-password', nouveau, { currentPassword: secret, newPassword: `${secret}-bis` });
  verifier('changement de mot de passe', nouveauMdp.s < 400, resume(nouveauMdp));
  const re = await appel('POST', '/auth/login', null, { email, password: `${secret}-bis` });
  verifier('connexion avec le nouveau mot de passe', re.s < 400, resume(re));
  const refresh = await appel('POST', '/auth/refresh', null, { refreshToken: re.d?.refreshToken });
  verifier('prolongation de session', refresh.s < 400 && !!refresh.d.accessToken, resume(refresh));

  const id = insc.d?.user?.id;
  const off = await appel('PATCH', `/admin/users/${id}/status`, J.admin, { isActive: false });
  verifier('l’administrateur désactive un compte', off.s < 400, resume(off));
  const bloque = await appel('POST', '/auth/login', null, { email, password: `${secret}-bis` });
  verifier('compte désactivé : connexion refusée', bloque.s === 401, resume(bloque));

  // Nouveau producteur : inscription, demande refusée ou acceptée proprement.
  const prod = await appel('POST', '/auth/register', null, {
    name: 'Producteur Essai', email: `prod.${PASSAGE}@exemple.test`, password: secret, role: 'PRODUCER', farmName: 'Rucher Essai', location: 'Béja',
  });
  verifier('inscription producteur', prod.s < 400, resume(prod));
  const moi = await appel('GET', '/producers/me', prod.d?.accessToken);
  verifier('le nouveau producteur ouvre son profil', moi.s < 400, resume(moi));
  verifier('nouveau producteur en attente de validation', moi.d?.status === 'PENDING', String(moi.d?.status));
  const ventes = await appel('GET', '/orders/producer/sales', prod.d?.accessToken);
  verifier('le nouveau producteur ouvre ses ventes (vide)', ventes.s < 400, resume(ventes));
  const valide = await appel('PATCH', `/admin/producers/${moi.d?.id}/status`, J.admin, { status: 'ACTIVE' });
  verifier('l’administrateur valide le producteur', valide.s < 400, resume(valide));

  // L'administrateur crée un agent ; il se connecte aussitôt.
  const agentMail = `Agent.${PASSAGE}@exemple.test`;
  const agent = await appel('POST', '/admin/users', J.admin, { name: 'Agent Essai', email: agentMail, password: secret, role: 'FIELD_AGENT' });
  verifier('l’administrateur crée un agent', agent.s < 400, resume(agent));
  const agentCo = await appel('POST', '/auth/login', null, { email: agentMail, password: secret });
  verifier('le nouvel agent se connecte', agentCo.s < 400, resume(agentCo));
  const reinit = await appel('POST', `/admin/users/${agent.d?.id}/reset-password`, J.admin, { password: `${secret}-x` });
  verifier('réinitialisation du mot de passe par l’administrateur', reinit.s < 400, resume(reinit));
}

console.log('Commandes');
{
  const catalogue = liste((await appel('GET', '/products/catalog')).d);
  verifier('catalogue non vide', catalogue.length > 0);
  const brut = JSON.stringify(catalogue);
  verifier('catalogue sans donnée privée', !/passwordHash|"iban"|commissionRate|"email"/.test(brut));
  const complets = liste((await appel('GET', '/verification-portal/products/queue', J.verification)).d);
  verifier('file des produits lisible', Array.isArray(complets));
  const produit = (await appel('GET', `/products/catalog/${catalogue[0].id}`)).d;
  const variante = produit.variants.find((v) => v.stock > 3) ?? produit.variants[0];
  // Codes de sécurité (QR, lot, SKU…) : jamais publiés, un contrefacteur les recopierait.
  const codes = /\b(KZ|SM|KS|LAB|VR|FRM)-[A-Z0-9]|qrId|qrCode|batchCode|batchId|productCode|"sku"/;
  verifier('catalogue sans code de sécurité', !codes.test(brut), brut.match(codes)?.[0]);
  verifier('fiche publique sans code de sécurité', !codes.test(JSON.stringify(produit)), JSON.stringify(produit).match(codes)?.[0]);
  const base = { customerName: 'Client Essai', customerPhone: '+216 22 123 456', shippingAddress: '12 rue des Essais', city: 'Tunis' };
  const ligne = (quantity) => [{ productId: produit.id, variantId: variante.id, quantity }];
  const stock = async () => (await appel('GET', `/products/${produit.id}`, J.verification)).d.variants.find((v) => v.id === variante.id).stock;

  const avant = await stock();
  const cmd = await appel('POST', '/orders', null, { ...base, items: ligne(2) });
  verifier('commande sans compte', cmd.s < 400, resume(cmd));
  verifier('total = articles + livraison', Math.abs(Number(cmd.d?.total) - (Number(variante.price) * 2 + (Number(variante.price) * 2 > 200 ? 0 : 25))) < 0.01, String(cmd.d?.total));
  verifier('stock décrémenté', (await stock()) === avant - 2);
  verifier('la réponse publique ne montre pas la commission', !/commission|netAmount/i.test(JSON.stringify(cmd.d)));
  // Deux annulations simultanées : le stock ne doit revenir qu'une fois.
  const annul = await Promise.all([0, 1, 2].map(() => appel('PATCH', `/orders/${cmd.d.id}/status`, J.admin, { status: 'CANCELLED' })));
  verifier('une seule des annulations simultanées aboutit', annul.filter((r) => r.s < 400).length === 1, annul.map((r) => r.s).join(','));
  verifier('stock rendu une seule fois', (await stock()) === avant, `${await stock()} au lieu de ${avant}`);

  const trop = await appel('POST', '/orders', null, { ...base, items: ligne(999999) });
  verifier('commande au-delà du stock refusée', trop.s === 400, resume(trop));
  const zero = await appel('POST', '/orders', null, { ...base, items: ligne(0) });
  verifier('quantité nulle refusée', zero.s === 400, resume(zero));
  const prix = await appel('POST', '/orders', null, { ...base, items: [{ ...ligne(1)[0], unitPrice: 0.01 }] });
  verifier('prix envoyé par le navigateur refusé', prix.s === 400, resume(prix));
  const tel = await appel('POST', '/orders', null, { ...base, customerPhone: 'abc', items: ligne(1) });
  verifier('téléphone invalide refusé', tel.s === 400, resume(tel));

  const mienne = await appel('POST', '/orders/mine', J.client, { ...base, items: ligne(1) });
  verifier('commande du client connecté', mienne.s < 400, resume(mienne));
  const saute = await appel('PATCH', `/orders/${mienne.d.id}/status`, J.admin, { status: 'DELIVERED' });
  verifier('livrer sans confirmer ni expédier refusé', saute.s === 400, resume(saute));
  // Commandes simultanées : numéros distincts, aucune perdue.
  const lot = await Promise.all([1, 2, 3, 4].map(() => appel('POST', '/orders', null, { ...base, items: ligne(1) })));
  verifier('4 commandes simultanées acceptées', lot.every((r) => r.s < 400), lot.map(resume).join(' | '));
  verifier('numéros de commande distincts', new Set(lot.map((r) => r.d?.orderNumber)).size === 4);
  for (const r of [...lot, mienne]) if (r.d?.id) await appel('PATCH', `/orders/${r.d.id}/status`, J.admin, { status: 'CANCELLED' });
  verifier('stock revenu au niveau initial', (await stock()) === avant, `${await stock()} au lieu de ${avant}`);

  const notifs = liste((await appel('GET', '/notifications', J.admin)).d);
  verifier('l’administrateur est prévenu des nouvelles commandes', notifs.some((n) => n.type === 'NEW_ORDER'));
}

console.log('Support, contact, vérification publique');
{
  const t = await appel('POST', '/support/tickets', J.client, { subject: `Question ${PASSAGE}`, message: 'Bonjour, où est ma commande ?' });
  verifier('le client ouvre un ticket', t.s < 400, resume(t));
  const vu = await appel('GET', `/support/tickets/${t.d.id}`, J.producteur);
  verifier('un autre utilisateur ne lit pas ce ticket', vu.s === 403, resume(vu));
  const rep = await appel('POST', `/support/tickets/${t.d.id}/messages`, J.admin, { body: 'Elle part demain.' });
  verifier('l’administrateur répond', rep.s < 400, resume(rep));
  const mien = liste((await appel('GET', '/support/tickets/mine', J.client)).d).find((x) => x.id === t.d.id);
  verifier('le client voit la réponse', mien?.messages?.length === 2);
  const n = liste((await appel('GET', '/notifications', J.client)).d);
  verifier('le client est notifié de la réponse', n.some((x) => x.entiteId === t.d.id));

  const c = await appel('POST', '/contact', null, { name: 'Visiteur', email: 'visiteur@exemple.test', subject: 'Bonjour', message: 'Livrez-vous à Sfax ?' });
  verifier('formulaire de contact', c.s < 400, resume(c));
  verifier('message de contact visible par l’équipe', JSON.stringify((await appel('GET', '/contact', J.admin)).d).includes('Livrez-vous à Sfax'));

  const inconnu = await appel('GET', '/verify/KZ-QR-2026-999999');
  verifier('code inconnu : réponse claire, pas d’erreur serveur', inconnu.s < 500, resume(inconnu));
  const codes = liste((await appel('GET', '/verification-portal/qr/codes', J.verification)).d);
  const qr = codes.find((x) => x.isActive !== false);
  const id = qr?.qrId ?? qr?.code ?? qr?.id;
  const v = await appel('GET', `/verify/${id}`);
  verifier('vrai code : vérification publique', v.s === 200, `${id} ${resume(v)}`);
  verifier('vérification publique sans donnée privée', !/passwordHash|"iban"|"phone"|"email"/.test(JSON.stringify(v.d)));
}

console.log(`\n${ok} contrôles réussis, ${echecs.length} échec(s).`);
process.exit(echecs.length ? 1 : 0);
