/**
 * Scraper Super C — basé sur une vraie inspection du site (juillet 2026).
 *
 * ⚠️ ATTENTION particulière pour ce site : superc.ca utilise Forter (anti-fraude/
 * anti-bot) et reCAPTCHA, contrairement à maxi.ca. C'est un signal clair que
 * le site surveille activement le trafic automatisé.
 * Recommandations :
 *   - Fréquence FAIBLE (1x/jour maximum, jamais plus)
 *   - Délai généreux entre requêtes (voir DELAY_MS, volontairement plus long que pour Maxi)
 *   - Si tu commences à voir des erreurs 403/429 ou des pages de challenge,
 *     ARRÊTE le scraper et repasse en saisie manuelle pour ce magasin — ne
 *     cherche jamais à contourner un CAPTCHA ou une protection anti-bot.
 *
 * Découverte technique : les données produits sont dans le HTML rendu par le
 * serveur (pas de bloc JSON ni d'appel API distinct détecté). Un simple GET +
 * parsing cheerio suffit, comme pour Maxi.
 *
 * Sélecteurs identifiés :
 *   .default-product-tile        -> conteneur d'un produit
 *   .pt-name-container            -> nom (texte brut, marque/nom/format sur
 *                                    plusieurs lignes séparées par \n)
 *   .pricing__sale-price          -> prix courant affiché
 *   .pricing__secondary-price     -> prix à l'unité (ex: 0,24 $/100ml)
 *   .tax-abbr                     -> présent seulement si le produit est taxable
 */

import axios from 'axios';
import * as cheerio from 'cheerio';

const DELAY_MS = 4000; // volontairement plus prudent qu'avec Maxi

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
  const url = `https://www.superc.ca/recherche?filter=${encodeURIComponent(searchTerm)}`;
  const { data: html } = await axios.get(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; usage-personnel-budget-app; +contact-perso)',
      'Accept-Language': 'fr-CA,fr;q=0.9'
    },
    timeout: 15000
  });
  return html;
}

export async function scrapeSuperC(searchTerms = SEARCH_TERMS) {
  const results = [];

  for (const term of searchTerms) {
    try {
      const html = await fetchSearchHtml(term);
      const $ = cheerio.load(html);
      const tiles = $('.default-product-tile');

      tiles.each((_, el) => {
        const $el = $(el);
        const nomBrut = cleanText($el.find('.pt-name-container').first().text());
        const prixText = cleanText($el.find('.pricing__sale-price').first().text());
        const prix = parseFloat(prixText.replace(/[^0-9,.-]/g, '').replace(',', '.'));
        const taxable = $el.find('.tax-abbr').length > 0;

        if (nomBrut && !isNaN(prix)) {
          results.push({
            store: 'Super C',
            nom: nomBrut,
            prix,
            prixAffiche: prixText,
            taxable,
            searchTerm: term
          });
        }
      });

      console.log(`Super C — "${term}" : ${tiles.length} produit(s)`);
    } catch (e) {
      console.error(`Super C — erreur sur "${term}" :`, e.message);
      if (e.response?.status === 403 || e.response?.status === 429) {
        console.error('⚠️ Blocage détecté (403/429) — arrête le scraper et repasse en saisie manuelle pour Super C.');
        break;
      }
    }
    await sleep(DELAY_MS);
  }

  return results;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  scrapeSuperC().then((r) => {
    console.log(JSON.stringify(r, null, 2));
    console.log(`Total : ${r.length} produits récupérés.`);
  });
}
