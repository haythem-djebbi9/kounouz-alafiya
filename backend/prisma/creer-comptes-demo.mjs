/**
 * Comptes de démonstration pour la plateforme EN LIGNE.
 *
 * La production n'avait que deux administrateurs réels et deux comptes
 * producteurs techniques (catalogue de départ) : aucun vérificateur, aucun
 * agent terrain, aucun client. Personne ne pouvait donc dérouler un scénario
 * au-delà de la console d'administration. Ce script crée un compte complet
 * pour chacun des cinq rôles :
 *
 *   admin@demo.kounouzalafia.io          Administrateur
 *   verification@demo.kounouzalafia.io   Équipe de vérification
 *   agent@demo.kounouzalafia.io          Agent terrain
 *   producteur@demo.kounouzalafia.io     Producteur (apiculteur)
 *   client@demo.kounouzalafia.io         Client
 *
 * Le producteur reçoit d'emblée son rucher et ses deux pièces obligatoires
 * (carte d'identité, enregistrement du rucher) : sans elles, l'application
 * refuse toute demande de vérification, et le scénario s'arrêterait à la
 * première étape.
 *
 * Garanties, la base visée étant celle de production :
 *   - n'efface jamais rien ;
 *   - relançable à volonté : un compte existant est mis à jour (nom, rôle,
 *     mot de passe, réactivation), jamais dupliqué ;
 *   - ne touche à aucun compte en dehors de @demo.kounouzalafia.io.
 *
 * Usage (dans le conteneur de l'API, sur le serveur) :
 *   docker compose exec -T backend node prisma/creer-comptes-demo.mjs /chemin/mots-de-passe.json
 *
 * Le fichier de mots de passe (hors Git) : {"admin": "…", "verification": "…",
 * "agent": "…", "producteur": "…", "client": "…"}. Sans fichier, des mots de
 * passe aléatoires sont générés et affichés une seule fois.
 */
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';

const DOMAINE = 'demo.kounouzalafia.io';

const COMPTES = [
  { cle: 'admin', email: `admin@${DOMAINE}`, name: 'Démo — Administration', role: 'ADMIN' },
  { cle: 'verification', email: `verification@${DOMAINE}`, name: 'Démo — Équipe de vérification', role: 'VERIFICATION_TEAM' },
  { cle: 'agent', email: `agent@${DOMAINE}`, name: 'Démo — Agent terrain', role: 'FIELD_AGENT', location: 'Zaghouan, Tunisie' },
  { cle: 'producteur', email: `producteur@${DOMAINE}`, name: 'Démo — Apiculteur', role: 'PRODUCER', location: 'Zaghouan, Tunisie' },
  { cle: 'client', email: `client@${DOMAINE}`, name: 'Démo — Client', role: 'CONSUMER', location: 'Tunis, Tunisie' },
];

// Rucher du producteur de démonstration : Zaghouan, région de thym et de
// romarin, plausible pour la plupart des miels qu'un testeur déclarera.
const RUCHER = {
  farmCode: 'FRM-DEMO-001',
  name: 'Rucher de démonstration',
  governorate: 'Zaghouan',
  delegation: 'Zaghouan',
  address: 'Route du Temple des Eaux, Zaghouan',
  latitude: 36.4029,
  longitude: 10.1429,
  hivesCount: 40,
  mainFlora: ['Thym', 'Romarin'],
  beekeepingMethod: 'Apiculture sédentaire',
};

// Mêmes chemins que l'API (producer-documents.service.ts) : process.cwd()
// vaut /app dans le conteneur, où private-uploads est un volume persistant.
const DOSSIER_DOCUMENTS = join(process.cwd(), 'private-uploads', 'documents');

const PIECES = [
  { type: 'NATIONAL_ID', fichier: 'demo-carte-identite.pdf', titre: "Carte d'identité" },
  { type: 'FARM_REGISTRATION', fichier: 'demo-enregistrement-rucher.pdf', titre: 'Enregistrement du rucher' },
];

function motDePasseAleatoire(cle) {
  // Lisible à la saisie (pas de 0/O ni 1/l), mais impossible à deviner.
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  const octets = randomBytes(10);
  const aleatoire = [...octets].map((b) => alphabet[b % alphabet.length]).join('');
  return `Kz-${cle}-${aleatoire.slice(0, 5)}-${aleatoire.slice(5)}`;
}

// PDF minimal valide d'une page, marqué « démonstration » : la pièce existe,
// s'ouvre, et ne peut être prise pour un vrai document.
function pdfDeDemonstration(titre) {
  const texte = `${titre} - document de demonstration, sans valeur legale.`.replace(/[()\\]/g, '');
  const contenu = `BT /F1 14 Tf 60 760 Td (${texte}) Tj ET`;
  const objets = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${contenu.length} >>\nstream\n${contenu}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  let pdf = '%PDF-1.4\n';
  const positions = [];
  objets.forEach((objet, i) => {
    positions.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${objet}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objets.length + 1}\n0000000000 65535 f \n`;
  for (const p of positions) pdf += `${String(p).padStart(10, '0')} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objets.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf, 'latin1');
}

async function main() {
  const fichier = process.argv[2];
  const fournis = fichier ? JSON.parse(readFileSync(fichier, 'utf8')) : {};
  const prisma = new PrismaClient();
  const rapport = [];

  try {
    for (const compte of COMPTES) {
      const motDePasse = fournis[compte.cle] ?? motDePasseAleatoire(compte.cle);
      const passwordHash = await bcrypt.hash(motDePasse, 10);
      // Seules les adresses @demo.kounouzalafia.io sont lues ou écrites : un
      // compte réel ne peut pas être touché, même par erreur.
      const existant = await prisma.user.findUnique({ where: { email: compte.email } });

      const user = await prisma.user.upsert({
        where: { email: compte.email },
        create: {
          email: compte.email,
          name: compte.name,
          role: compte.role,
          passwordHash,
          isActive: true,
          language: 'fr',
          location: compte.location ?? null,
          passwordChangedAt: new Date(),
        },
        update: {
          name: compte.name,
          role: compte.role,
          passwordHash,
          isActive: true,
          location: compte.location ?? null,
          passwordChangedAt: new Date(),
          // Nouveau mot de passe : les sessions ouvertes avec l'ancien
          // doivent se reconnecter.
          refreshTokenHash: null,
        },
      });

      if (compte.role === 'PRODUCER') await preparerProducteur(prisma, user);
      if (compte.role === 'CONSUMER') {
        await prisma.consumer.upsert({
          where: { userId: user.id },
          create: { userId: user.id, name: compte.name, country: 'Tunisie' },
          update: { name: compte.name },
        });
      }

      rapport.push({ ...compte, motDePasse, cree: !existant });
    }
  } finally {
    await prisma.$disconnect();
  }

  console.log('Comptes de démonstration prêts :\n');
  for (const r of rapport) {
    console.log(`  ${r.cree ? 'créé     ' : 'mis à jour'}  ${r.email.padEnd(38)} ${r.role}`);
  }
  if (!fichier) {
    console.log('\nMots de passe générés (affichés une seule fois) :');
    for (const r of rapport) console.log(`  ${r.email.padEnd(38)} ${r.motDePasse}`);
  }
}

async function preparerProducteur(prisma, user) {
  const producer = await prisma.producer.upsert({
    where: { userId: user.id },
    create: {
      userId: user.id,
      name: user.name,
      farmName: RUCHER.name,
      location: 'Zaghouan, Tunisie',
      description: 'Compte de démonstration : apiculteur fictif, pour tester le parcours complet.',
      status: 'ACTIVE',
      isVerified: true,
      governorate: RUCHER.governorate,
      farmGovernorate: RUCHER.governorate,
      farmDelegation: RUCHER.delegation,
      farmAddress: RUCHER.address,
      latitude: RUCHER.latitude,
      longitude: RUCHER.longitude,
      hivesCount: RUCHER.hivesCount,
      mainFlora: RUCHER.mainFlora,
      activityType: 'BEEKEEPING',
    },
    update: { name: user.name, status: 'ACTIVE', isVerified: true },
  });

  const rucher = await prisma.farm.findUnique({ where: { farmCode: RUCHER.farmCode } });
  if (!rucher) {
    await prisma.farm.create({ data: { ...RUCHER, producerId: producer.id, isPrimary: true } });
  }

  // Pièces obligatoires : déposées et déjà validées par Kounouz.
  if (!existsSync(DOSSIER_DOCUMENTS)) mkdirSync(DOSSIER_DOCUMENTS, { recursive: true });
  for (const piece of PIECES) {
    const deja = await prisma.producerDocument.findFirst({
      where: { producerId: producer.id, type: piece.type, status: { not: 'REJECTED' } },
    });
    if (deja) continue;
    const contenu = pdfDeDemonstration(piece.titre);
    const storedName = `demo-${producer.id}-${piece.type.toLowerCase()}.pdf`;
    writeFileSync(join(DOSSIER_DOCUMENTS, storedName), contenu);
    await prisma.producerDocument.create({
      data: {
        producerId: producer.id,
        type: piece.type,
        fileName: piece.fichier,
        storedName,
        mimeType: 'application/pdf',
        size: contenu.length,
        status: 'VERIFIED',
        reviewNote: 'Pièce de démonstration.',
        reviewedAt: new Date(),
      },
    });
  }
}

main().catch((erreur) => {
  console.error(erreur.message ?? erreur);
  process.exitCode = 1;
});
