import Papa from 'papaparse';

// Format CSV attendu (en-têtes exacts) :
// nom,categorie,sousCategorie,taxable,Maxi,Super C,Walmart,IGA
// Pain tranché blanc 675g,boulangerie,pain,false,2.49,2.59,2.47,2.99
//
// C'est le format le plus simple pour transcrire une circulaire à la main
// ou coller des données récupérées ailleurs, en attendant le scraper auto.
export function parsePricesCsv(file, onSuccess, onError) {
  Papa.parse(file, {
    header: true,
    skipEmptyLines: true,
    complete: (results) => {
      try {
        const products = results.data.map((row, idx) => ({
          id: `csv-${Date.now()}-${idx}`,
          nom: row.nom?.trim(),
          categorie: row.categorie?.trim(),
          sousCategorie: row.sousCategorie?.trim(),
          taxable: String(row.taxable).toLowerCase() === 'true',
          prix: {
            Maxi: parseFloat(row.Maxi) || null,
            'Super C': parseFloat(row['Super C']) || null,
            Walmart: parseFloat(row.Walmart) || null,
            IGA: parseFloat(row.IGA) || null
          }
        })).filter((p) => p.nom);
        onSuccess(products);
      } catch (e) {
        onError(e);
      }
    },
    error: onError
  });
}

export function exportPricesCsv(products) {
  const rows = products.map((p) => ({
    nom: p.nom,
    categorie: p.categorie,
    sousCategorie: p.sousCategorie,
    taxable: p.taxable,
    Maxi: p.prix.Maxi ?? '',
    'Super C': p.prix['Super C'] ?? '',
    Walmart: p.prix.Walmart ?? '',
    IGA: p.prix.IGA ?? ''
  }));
  return Papa.unparse(rows);
}
