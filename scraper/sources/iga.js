/**
 * Scraper IGA — basé sur une vraie inspection du site (juillet 2026).
 *
 * Découverte : la recherche produit se fait en fait sur le sous-domaine
 * commerce.iga.net (pas iga.net ni iga.ca, qui sont plutôt des vitrines/
 * contenu éditorial). C'est là que vit le vrai catalogue avec les prix.
 *
 * Protections détectées : Queue-it (file d'attente virtuelle, utilisée pour
 * gérer les pics de trafic — peut occasionnellement rediriger vers une salle
 * d'attente aux heures de pointe). Pas de Forter/PerimeterX/Akamai détecté.
 * Risque globalement plus faible que Super C et surtout Walmart, mais reste
 * prudent sur la fréquence.
 *
 * Le HTML est rendu côté serveur — confirmé par un fetch sans cookies qui
 * renvoie déjà les prix. Un simple axios + cheerio suffit.
 *
 * Sélecteurs identifiés :
 *   .item-product.js-product   -> conteneur d'un produit
 *   .js-ga-productname          -> nom du produit
 *   .item-product__price        -> prix affiché
 *
 * Note sur l'URL : la recherche utilise un paramètre "t" qui ressemble à un
 * identifiant de bannière/site (GUID Sitecore), ex:
 *   https://commerce.iga.net/search?t={D9CE4CBE-C8C3-4203-A58B-7CF7B830880E}&k=TERME
 * Ce GUID semble stable pour la bannière IGA Québec — s'il cesse de
 * fonctionner, refais une recherche manuelle sur commerce.iga.net et copie
 * le nouveau GUID depuis l'URL.
 */

import axios from 'axios';
import * as cheerio from 'cheerio';

const SITE_GUID = '{D9CE4CBE-C8C3-4203-A58B-7CF7B830880E}';
const DELAY_MS = 3000;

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

function cleanText(text) {
  return text.replace(/\s+/g, ' ').trim();
}

async function fetchSearchHtml(searchTerm) {
  const url = `https://commerce.iga.net/search?t=${encodeURIComponent(SITE_GUID)}&k=${encodeURIComponent(searchTerm)}`;
  const { data: html } = await axios.get(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; usage-personnel-budget-app; +contact-perso)',
      'Accept-Language': 'fr-CA,fr;q=0.9'
    },
    timeout: 15000
  });
  return html;
}

export async function scrapeIga(searchTerms = SEARCH_TERMS) {
  const results = [];

  for (const term of searchTerms) {
    try {
      const html = await fetchSearchHtml(term);
      const $ = cheerio.load(html);
      const tiles = $('.item-product.js-product');

      tiles.each((_, el) => {
        const $el = $(el);
        const nom = cleanText($el.find('.js-ga-productname').first().text());
        const prixText = cleanText($el.find('.item-product__price').first().text());
        const prix = parseFloat(prixText.replace(/[^0-9,.-]/g, '').replace(',', '.'));

        if (nom && !isNaN(prix)) {
          results.push({ store: 'IGA', nom, prix, prixAffiche: prixText, searchTerm: term });
        }
      });

      console.log(`IGA — "${term}" : ${tiles.length} produit(s)`);
    } catch (e) {
      console.error(`IGA — erreur sur "${term}" :`, e.message);
      if (e.response?.status === 403 || e.response?.status === 429) {
        console.error('⚠️ Blocage détecté — arrête et repasse en saisie manuelle pour IGA.');
        break;
      }
    }
    await sleep(DELAY_MS);
  }

  return results;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  scrapeIga().then((r) => {
    console.log(JSON.stringify(r, null, 2));
    console.log(`Total : ${r.length} produits récupérés.`);
  });
}
