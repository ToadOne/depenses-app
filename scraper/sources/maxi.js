/**
 * Scraper Maxi — basé sur une vraie inspection du site (juillet 2026).
 *
 * Découverte clé : maxi.ca est bâti avec Next.js en rendu serveur (SSR).
 * La page de résultats de recherche embarque TOUTES les données produits
 * (nom, format, prix) directement dans le HTML initial, dans une balise :
 *   <script id="__NEXT_DATA__" type="application/json">...</script>
 * Pas besoin de Puppeteer : un simple GET + parsing HTML suffit.
 *
 * Chemin exact des données (peut changer si Loblaw modifie son site) :
 *   __NEXT_DATA__.props.pageProps.initialSearchData.layout
 *     .sections.mainContentCollection.components
 *     -> trouver componentId === 'productGridComponent'
 *     -> .data.productTiles[] = { title, packageSizing, pricing: { displayPrice, price }, productId, ... }
 *
 * Limites connues :
 * - Le site géolocalise le magasin (donc les prix) selon l'IP ou un cookie.
 *   Pour un scraping cohérent, fixe le storeId dans l'URL (voir STORE_ID ci-dessous),
 *   trouvable en cherchant manuellement ton magasin sur maxi.ca et en regardant
 *   l'URL ou le bouton "Afficher l'emplacement".
 * - Une recherche générique (ex: "lait") peut renvoyer très peu de résultats.
 *   Il vaut mieux itérer sur une LISTE de termes de recherche précis
 *   (voir SEARCH_TERMS) plutôt que d'essayer de tout cataloguer d'un coup.
 * - Respecte un délai entre les requêtes (voir DELAY_MS) pour rester discret.
 */

import axios from 'axios';
import * as cheerio from 'cheerio';

const STORE_ID = '8650'; // Maxi Val-d'Or — remplace par le storeId de ton magasin si différent
const DELAY_MS = 1500;   // pause entre chaque recherche, pour ne pas marteler le site

// Liste de départ — complète avec les produits que tu suis vraiment.
export const SEARCH_TERMS = [
  'pain tranche blanc',
  'lait 2 pourcent',
  'oeufs gros',
  'poulet poitrine',
  'pates spaghetti',
  'pommes gala',
  'fromage cheddar',
  'riz blanc'
];

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function fetchNextData(searchTerm) {
  const url = `https://www.maxi.ca/fr/search?search-bar=${encodeURIComponent(searchTerm)}&storeId=${STORE_ID}`;
  const { data: html } = await axios.get(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; usage-personnel-budget-app; +contact-perso)',
      'Accept-Language': 'fr-CA,fr;q=0.9'
    },
    timeout: 15000
  });
  const $ = cheerio.load(html);
  const raw = $('#__NEXT_DATA__').html();
  if (!raw) throw new Error('Bloc __NEXT_DATA__ introuvable — la structure du site a peut-être changé.');
  return JSON.parse(raw);
}

function extractProductTiles(nextData) {
  const layout = nextData?.props?.pageProps?.initialSearchData?.layout;
  const components = layout?.sections?.mainContentCollection?.components || [];
  const grid = components.find((c) => c.componentId === 'productGridComponent');
  return grid?.data?.productTiles || [];
}

export async function scrapeMaxi(searchTerms = SEARCH_TERMS) {
  const results = [];

  for (const term of searchTerms) {
    try {
      const nextData = await fetchNextData(term);
      const tiles = extractProductTiles(nextData);

      for (const tile of tiles) {
        results.push({
          store: 'Maxi',
          productId: tile.productId,
          nom: tile.title,
          format: tile.packageSizing || null,
          prix: parseFloat(tile.pricing?.price) || null,
          prixAffiche: tile.pricing?.displayPrice || null,
          searchTerm: term
        });
      }
      console.log(`Maxi — "${term}" : ${tiles.length} produit(s)`);
    } catch (e) {
      console.error(`Maxi — erreur sur "${term}" :`, e.message);
    }
    await sleep(DELAY_MS);
  }

  return results;
}

// Permet de lancer ce fichier seul pour tester : node sources/maxi.js
if (import.meta.url === `file://${process.argv[1]}`) {
  scrapeMaxi().then((r) => {
    console.log(JSON.stringify(r, null, 2));
    console.log(`Total : ${r.length} produits récupérés.`);
  });
}
