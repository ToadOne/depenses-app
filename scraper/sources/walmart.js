/**
 * Walmart.ca — PAS de scraper automatique fourni, volontairement.
 *
 * Inspection réalisée en juillet 2026 :
 *
 * 1. PerimeterX (client.px-cloud.net) est actif sur le site. C'est une
 *    protection anti-bot de niveau entreprise qui analyse l'empreinte
 *    réseau/navigateur (TLS fingerprint, comportement JS, etc.) et bloque
 *    couramment les clients non-navigateurs, même avec un User-Agent falsifié.
 *
 * 2. Les données produits ne sont PAS dans le HTML initial (contrairement à
 *    Maxi et Super C). Le site charge la recherche via un appel GraphQL
 *    déclenché après coup en JavaScript (indice trouvé dans __NEXT_DATA__ :
 *    "enableGqlCsrRedirect", "persistedQueriesConfig"). Un simple axios.get()
 *    renvoie donc une page sans les prix.
 *
 * 3. Pour obtenir les données, il faudrait un navigateur headless (Puppeteer)
 *    ET réussir à passer PerimeterX — ce qui n'est ni fiable, ni approprié
 *    pour un projet personnel gratuit (risque élevé de blocage d'IP, de
 *    CAPTCHA, et zone grise légale plus importante que pour les 2 autres
 *    enseignes).
 *
 * RECOMMANDATION : pour Walmart, utilise la saisie manuelle ou l'import CSV
 * déjà disponibles dans l'onglet "Prix" de l'application. Si Walmart publie
 * un jour une API officielle ou un flux de données ouvert, ce fichier pourra
 * être remplacé.
 */

export async function scrapeWalmart() {
  console.log(
    "Walmart n'est pas automatisé — voir les commentaires en haut de ce fichier. " +
    "Utilise la saisie manuelle/CSV dans l'app pour ce magasin."
  );
  return [];
}
