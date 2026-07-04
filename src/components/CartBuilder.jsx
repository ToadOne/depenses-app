import React, { useState, useMemo } from 'react';
import { CATEGORIES, STORES } from '../data/categories';
import { calculateTotals } from '../utils/taxes';

export default function CartBuilder({ products, cart, setCart }) {
  const [categorieId, setCategorieId] = useState(CATEGORIES[0]?.id || '');
  const [sousCategorieId, setSousCategorieId] = useState('');
  const [produitId, setProduitId] = useState('');
  const [quantite, setQuantite] = useState(1);
  const [magasinChoisi, setMagasinChoisi] = useState('Maxi');

  const categorie = CATEGORIES.find((c) => c.id === categorieId);
  const sousCategories = categorie?.sousCategories || [];

  const produitsFiltres = useMemo(
    () => products.filter((p) => p.categorie === categorieId && (!sousCategorieId || p.sousCategorie === sousCategorieId)),
    [products, categorieId, sousCategorieId]
  );

  const produitSelectionne = products.find((p) => p.id === produitId);

  function ajouterAuPanier(e) {
    e.preventDefault();
    if (!produitSelectionne) return;
    setCart((prev) => {
      const existant = prev.find((i) => i.id === produitSelectionne.id);
      if (existant) {
        return prev.map((i) => i.id === produitSelectionne.id ? { ...i, quantity: i.quantity + quantite } : i);
      }
      return [...prev, {
        id: produitSelectionne.id,
        nom: produitSelectionne.nom,
        taxable: produitSelectionne.taxable,
        prixParMagasin: produitSelectionne.prix,
        quantity: quantite
      }];
    });
    setQuantite(1);
  }

  function retirer(id) {
    setCart((prev) => prev.filter((i) => i.id !== id));
  }

  function majQuantite(id, q) {
    setCart((prev) => prev.map((i) => i.id === id ? { ...i, quantity: Math.max(1, q) } : i));
  }

  // Panier au magasin choisi manuellement
  const cartItemsAuMagasin = cart.map((i) => ({
    ...i,
    price: i.prixParMagasin[magasinChoisi] ?? 0
  }));
  const totauxMagasinChoisi = calculateTotals(cartItemsAuMagasin);

  // Comparaison : total du panier dans CHAQUE magasin, pour trouver le moins cher
  const totauxParMagasin = STORES.map((store) => {
    const items = cart.map((i) => ({ ...i, price: i.prixParMagasin[store] ?? null }));
    const complet = items.every((i) => i.price != null);
    const totals = complet ? calculateTotals(items.map((i) => ({ ...i, price: i.price }))) : null;
    return { store, totals, complet };
  });

  const meilleur = totauxParMagasin
    .filter((t) => t.complet)
    .sort((a, b) => a.totals.total - b.totals.total)[0];

  return (
    <div className="pb-5">
      <h2 className="h5 mb-3">Créer mon panier</h2>

      <form className="row g-2 mb-4 border rounded p-3 bg-light" onSubmit={ajouterAuPanier}>
        <div className="col-6">
          <label className="form-label small mb-1">Catégorie</label>
          <select className="form-select form-select-sm" value={categorieId}
            onChange={(e) => { setCategorieId(e.target.value); setSousCategorieId(''); setProduitId(''); }}>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </div>
        <div className="col-6">
          <label className="form-label small mb-1">Sous-catégorie</label>
          <select className="form-select form-select-sm" value={sousCategorieId}
            onChange={(e) => { setSousCategorieId(e.target.value); setProduitId(''); }}>
            <option value="">Toutes</option>
            {sousCategories.map((sc) => <option key={sc.id} value={sc.id}>{sc.label}</option>)}
          </select>
        </div>
        <div className="col-12">
          <label className="form-label small mb-1">Article</label>
          <select className="form-select form-select-sm" value={produitId} onChange={(e) => setProduitId(e.target.value)}>
            <option value="">-- Choisir un article --</option>
            {produitsFiltres.map((p) => <option key={p.id} value={p.id}>{p.nom}</option>)}
          </select>
        </div>
        <div className="col-6">
          <label className="form-label small mb-1">Quantité</label>
          <input type="number" min="1" className="form-control form-control-sm"
            value={quantite} onChange={(e) => setQuantite(parseInt(e.target.value) || 1)} />
        </div>
        <div className="col-6 d-flex align-items-end">
          <button className="btn btn-primary btn-sm w-100" type="submit" disabled={!produitSelectionne}>
            Ajouter au panier
          </button>
        </div>
      </form>

      <h3 className="h6">Mon panier ({cart.length} article{cart.length > 1 ? 's' : ''})</h3>
      <ul className="list-group mb-3">
        {cart.map((i) => (
          <li key={i.id} className="list-group-item d-flex justify-content-between align-items-center gap-2">
            <span className="flex-grow-1">{i.nom}</span>
            <input type="number" min="1" className="form-control form-control-sm" style={{ width: 70 }}
              value={i.quantity} onChange={(e) => majQuantite(i.id, parseInt(e.target.value) || 1)} />
            <button className="btn btn-sm btn-outline-danger" onClick={() => retirer(i.id)}>&times;</button>
          </li>
        ))}
        {cart.length === 0 && <li className="list-group-item text-muted">Panier vide</li>}
      </ul>

      {cart.length > 0 && (
        <>
          <div className="mb-3">
            <label className="form-label small mb-1">Calculer les totaux pour le magasin</label>
            <select className="form-select form-select-sm" value={magasinChoisi} onChange={(e) => setMagasinChoisi(e.target.value)}>
              {STORES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div className="card mb-4">
            <div className="card-body">
              <h3 className="h6 card-title">Total chez {magasinChoisi}</h3>
              <div className="d-flex justify-content-between"><span>Sous-total (avant taxes)</span><span>{totauxMagasinChoisi.subtotal.toFixed(2)} $</span></div>
              <div className="d-flex justify-content-between"><span>TPS (5 %)</span><span>{totauxMagasinChoisi.tps.toFixed(2)} $</span></div>
              <div className="d-flex justify-content-between"><span>TVQ (9,975 %)</span><span>{totauxMagasinChoisi.tvq.toFixed(2)} $</span></div>
              <hr />
              <div className="d-flex justify-content-between fw-bold fs-5"><span>Total (TTC)</span><span>{totauxMagasinChoisi.total.toFixed(2)} $</span></div>
            </div>
          </div>

          <h3 className="h6">Où ce panier est-il le moins cher ?</h3>
          <div className="table-responsive">
            <table className="table table-sm">
              <thead><tr><th>Magasin</th><th className="text-end">Total TTC</th></tr></thead>
              <tbody>
                {totauxParMagasin.map(({ store, totals, complet }) => (
                  <tr key={store} className={meilleur?.store === store ? 'table-success fw-bold' : ''}>
                    <td>{store}{meilleur?.store === store ? ' 🏆' : ''}</td>
                    <td className="text-end">{complet ? `${totals.total.toFixed(2)} $` : 'incomplet'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="small text-muted">
            « incomplet » signifie qu'il manque un prix pour au moins un article de ce magasin
            dans le comparateur.
          </p>
        </>
      )}
    </div>
  );
}
