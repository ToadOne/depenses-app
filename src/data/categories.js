// Structure de départ. Ces produits sont des EXEMPLES à modifier/compléter
// via l'écran "Comparateur de prix" (import CSV ou ajout manuel), en attendant
// que le scraper automatique soit branché (voir /scraper).
export const CATEGORIES = [
  {
    id: 'fruits-legumes',
    label: 'Fruits & Légumes',
    sousCategories: [
      { id: 'fruits', label: 'Fruits' },
      { id: 'legumes', label: 'Légumes' }
    ]
  },
  {
    id: 'epicerie',
    label: 'Épicerie',
    sousCategories: [
      { id: 'pates-riz', label: 'Pâtes & Riz' },
      { id: 'conserves', label: 'Conserves' },
      { id: 'cereales', label: 'Céréales' }
    ]
  },
  {
    id: 'produits-laitiers',
    label: 'Produits laitiers',
    sousCategories: [
      { id: 'lait', label: 'Lait' },
      { id: 'fromage', label: 'Fromage' },
      { id: 'yogourt', label: 'Yogourt' }
    ]
  },
  {
    id: 'viandes-poissons',
    label: 'Viandes & Poissons',
    sousCategories: [
      { id: 'boeuf', label: 'Bœuf' },
      { id: 'poulet', label: 'Poulet' },
      { id: 'poisson', label: 'Poisson' }
    ]
  },
  {
    id: 'boulangerie',
    label: 'Boulangerie',
    sousCategories: [{ id: 'pain', label: 'Pain' }]
  },
  {
    id: 'produits-scrapes',
    label: 'Produits scrapés (auto)',
    sousCategories: [{ id: 'divers', label: 'Divers' }]
  }
];

// taxable=false pour la plupart des produits d'épicerie de base (détaxés au Québec)
export const SAMPLE_PRODUCTS = [
  { id: 'p1', nom: 'Pain tranché blanc 675g', categorie: 'boulangerie', sousCategorie: 'pain', taxable: false, prix: { Maxi: 2.49, 'Super C': 2.59, Walmart: 2.47, IGA: 2.99 } },
  { id: 'p2', nom: 'Lait 2% 4L', categorie: 'produits-laitiers', sousCategorie: 'lait', taxable: false, prix: { Maxi: 5.99, 'Super C': 6.19, Walmart: 5.87, IGA: 6.49 } },
  { id: 'p3', nom: 'Poitrines de poulet désossées 1kg', categorie: 'viandes-poissons', sousCategorie: 'poulet', taxable: false, prix: { Maxi: 9.99, 'Super C': 10.49, Walmart: 9.77, IGA: 11.99 } },
  { id: 'p4', nom: 'Pâtes spaghetti 900g', categorie: 'epicerie', sousCategorie: 'pates-riz', taxable: false, prix: { Maxi: 1.99, 'Super C': 2.09, Walmart: 1.97, IGA: 2.29 } },
  { id: 'p5', nom: 'Pommes Gala (sac 3lb)', categorie: 'fruits-legumes', sousCategorie: 'fruits', taxable: false, prix: { Maxi: 4.99, 'Super C': 5.29, Walmart: 4.87, IGA: 5.49 } }
];

export const STORES = ['Maxi', 'Super C', 'Walmart', 'IGA'];
