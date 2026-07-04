import React, { useState, useMemo } from 'react';
import { STORES } from '../data/categories';
import { parsePricesCsv, exportPricesCsv } from '../utils/csvImport';

export default function PriceComparator({ products, setProducts }) {
  const [search, setSearch] = useState('');
  const [manual, setManual] = useState({ nom: '', categorie: '', sousCategorie: '', taxable: false, Maxi: '', 'Super C': '', Walmart: '', IGA: '' });
  const [importError, setImportError] = useState(null);

  const filtered = useMemo(
    () => products.filter((p) => p.nom.toLowerCase().includes(search.toLowerCase())),
    [products, search]
  );

  function cheapestStore(prix) {
    let best = null;
    for (const store of STORES) {
      const val = prix[store];
      if (val != null && (best === null || val < prix[best])) best = store;
    }
    return best;
  }

  function handleFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    setImportError(null);
    parsePricesCsv(
      file,
      (newProducts) => setProducts((prev) => [...prev, ...newProducts]),
      (err) => setImportError('Erreur de lecture du CSV : ' + err.message)
    );
    e.target.value = '';
  }

  function handleExport() {
    const csv = exportPricesCsv(products);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'prix-epicerie.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  function addManualProduct(e) {
    e.preventDefault();
    if (!manual.nom) return;
    setProducts((prev) => [
      ...prev,
      {
        id: `manual-${Date.now()}`,
        nom: manual.nom,
        categorie: manual.categorie || 'autre',
        sousCategorie: manual.sousCategorie || 'autre',
        taxable: manual.taxable,
        prix: {
          Maxi: manual.Maxi ? parseFloat(manual.Maxi) : null,
          'Super C': manual['Super C'] ? parseFloat(manual['Super C']) : null,
          Walmart: manual.Walmart ? parseFloat(manual.Walmart) : null,
          IGA: manual.IGA ? parseFloat(manual.IGA) : null
        }
      }
    ]);
    setManual({ nom: '', categorie: '', sousCategorie: '', taxable: false, Maxi: '', 'Super C': '', Walmart: '', IGA: '' });
  }

  return (
    <div className="pb-5">
      <h2 className="h5 mb-3">Comparateur de prix</h2>

      <div className="alert alert-info small">
        Les prix sont saisis manuellement ou importés par CSV pour l'instant.
        Le scraper automatique (voir <code>/scraper</code>) pourra alimenter cette
        même liste plus tard, sans changer l'interface.
      </div>

      <div className="d-flex gap-2 mb-3 flex-wrap">
        <label className="btn btn-outline-primary btn-sm mb-0">
          Importer un CSV
          <input type="file" accept=".csv" onChange={handleFile} hidden />
        </label>
        <button className="btn btn-outline-secondary btn-sm" onClick={handleExport}>
          Exporter en CSV
        </button>
      </div>
      {importError && <div className="alert alert-danger small">{importError}</div>}

      <form className="row g-2 mb-4 border rounded p-3 bg-light" onSubmit={addManualProduct}>
        <div className="col-12">
          <input className="form-control form-control-sm" placeholder="Nom du produit"
            value={manual.nom} onChange={(e) => setManual({ ...manual, nom: e.target.value })} />
        </div>
        <div className="col-6">
          <input className="form-control form-control-sm" placeholder="Catégorie (ex: epicerie)"
            value={manual.categorie} onChange={(e) => setManual({ ...manual, categorie: e.target.value })} />
        </div>
        <div className="col-6">
          <input className="form-control form-control-sm" placeholder="Sous-catégorie"
            value={manual.sousCategorie} onChange={(e) => setManual({ ...manual, sousCategorie: e.target.value })} />
        </div>
        {STORES.map((store) => (
          <div className="col-3" key={store}>
            <input type="number" step="0.01" className="form-control form-control-sm" placeholder={store}
              value={manual[store]} onChange={(e) => setManual({ ...manual, [store]: e.target.value })} />
          </div>
        ))}
        <div className="col-12 form-check">
          <input className="form-check-input" type="checkbox" id="taxable"
            checked={manual.taxable} onChange={(e) => setManual({ ...manual, taxable: e.target.checked })} />
          <label className="form-check-label small" htmlFor="taxable">Produit taxable (TPS/TVQ)</label>
        </div>
        <div className="col-12">
          <button className="btn btn-primary btn-sm w-100" type="submit">Ajouter le produit</button>
        </div>
      </form>

      <input
        className="form-control mb-3"
        placeholder="Rechercher un article..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="table-responsive">
        <table className="table table-sm align-middle">
          <thead>
            <tr>
              <th>Article</th>
              {STORES.map((s) => <th key={s} className="text-end">{s}</th>)}
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => {
              const best = cheapestStore(p.prix);
              return (
                <tr key={p.id}>
                  <td>{p.nom}</td>
                  {STORES.map((store) => (
                    <td key={store} className={`text-end ${store === best ? 'table-success fw-bold' : ''}`}>
                      {p.prix[store] != null ? `${p.prix[store].toFixed(2)} $` : '—'}
                    </td>
                  ))}
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr><td colSpan={5} className="text-center text-muted py-3">Aucun article</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
