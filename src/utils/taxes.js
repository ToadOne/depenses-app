// Taux en vigueur au Québec (à ajuster si le gouvernement les change)
export const TPS_RATE = 0.05;     // Taxe sur les produits et services (fédérale)
export const TVQ_RATE = 0.09975;  // Taxe de vente du Québec

// La plupart des produits d'épicerie de base (non préparés) sont détaxés
// (ni TPS ni TVQ). Chaque produit doit donc préciser s'il est taxable.
// Voir liste ARC : https://www.canada.ca/fr/agence-revenu/services/formulaires-publications/publications/gi-011.html
export function calculateTotals(cartItems) {
  const subtotal = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const taxableSubtotal = cartItems
    .filter((i) => i.taxable)
    .reduce((sum, i) => sum + i.price * i.quantity, 0);

  const tps = taxableSubtotal * TPS_RATE;
  const tvq = taxableSubtotal * TVQ_RATE;
  const total = subtotal + tps + tvq;

  return {
    subtotal: round(subtotal),
    tps: round(tps),
    tvq: round(tvq),
    total: round(total)
  };
}

function round(n) {
  return Math.round(n * 100) / 100;
}
