/**
 * Point d'entrée principal du scraper — orchestre les 3 sources fonctionnelles
 * (Maxi, Super C, IGA) et écrit les résultats dans Firestore.
 * Walmart est volontairement exclu (voir sources/walmart.js).
 *
 * Lancement local : node index.js
 * Lancement automatique : voir .github/workflows/scrape.yml (1x/jour)
 */

import admin from 'firebase-admin';
import { scrapeMaxi } from './sources/maxi.js';
import { scrapeSuperC } from './sources/superc.js';
import { scrapeIga } from './sources/iga.js';
import { scrapeWalmart } from './sources/walmart.js';

const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
const db = admin.firestore();

function slugify(text) {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').slice(0, 80);
}

async function saveResults(items) {
  // Regroupe par nom normalisé pour combiner les prix des différents magasins
  // sur un même document produit (facilite la comparaison côté app).
  const grouped = {};
  for (const item of items) {
    const key = slugify(item.nom);
    if (!grouped[key]) {
      grouped[key] = {
        nom: item.nom,
        categorie: 'produits-scrapes',
        sousCategorie: 'divers',
        taxable: item.taxable ?? false,
        prix: {},
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      };
    }
    grouped[key].prix[item.store] = item.prix;
  }

  const batchEntries = Object.entries(grouped);
  console.log(`Écriture de ${batchEntries.length} produits dans Firestore (prices_raw)...`);

  for (const [key, data] of batchEntries) {
    await db.collection('prices_raw').doc(key).set(data, { merge: true });
  }
}

async function main() {
  const [maxi, superc, iga, walmart] = await Promise.all([
    scrapeMaxi(),
    scrapeSuperC(),
    scrapeIga(),
    scrapeWalmart()
  ]);

  const all = [...maxi, ...superc, ...iga, ...walmart];
  console.log(`Total combiné : ${all.length} lignes de prix récupérées.`);

  await saveResults(all);
  console.log('Terminé.');
}

main().catch((e) => {
  console.error('Erreur fatale du scraper :', e);
  process.exit(1);
});
