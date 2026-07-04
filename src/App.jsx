import React, { useState, useEffect, useMemo } from 'react';
import { initAuth } from './firebase';
import { useFirestoreState } from './hooks/useFirestoreState';
import { useScrapedPrices } from './hooks/useScrapedPrices';
import { SAMPLE_PRODUCTS } from './data/categories';
import ExpenseTracker from './components/ExpenseTracker';
import PriceComparator from './components/PriceComparator';
import CartBuilder from './components/CartBuilder';

const TABS = [
  { id: 'budget', label: 'Budget', icon: '💰' },
  { id: 'prix', label: 'Prix', icon: '🏷️' },
  { id: 'panier', label: 'Panier', icon: '🛒' }
];

export default function App() {
  const [uid, setUid] = useState(null);
  const [authError, setAuthError] = useState(null);
  const [tab, setTab] = useState('budget');

  useEffect(() => {
    initAuth(setUid, setAuthError);
  }, []);

  const [expenses, setExpenses] = useFirestoreState(uid, 'expenses', []);
  const [products, setProducts] = useFirestoreState(uid, 'products', SAMPLE_PRODUCTS);
  const [cart, setCart] = useFirestoreState(uid, 'cart', []);
  const [scrapedProducts] = useScrapedPrices();

  // Les produits scrapés (publics, mis à jour 1x/jour par le scraper) sont
  // fusionnés avec les produits ajoutés manuellement par l'utilisateur.
  const allProducts = useMemo(
    () => [...products, ...scrapedProducts],
    [products, scrapedProducts]
  );

  if (authError) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100 p-4">
        <div className="alert alert-danger" style={{ maxWidth: 500 }}>
          <h2 className="h6">Erreur de connexion à Firebase</h2>
          <p className="small mb-2">
            Code : <code>{authError.code || 'inconnu'}</code><br />
            {authError.message}
          </p>
          <p className="small mb-0">
            Vérifie dans <code>src/firebase.js</code> que les clés Firebase sont bien
            remplies (pas <code>REMPLACE_MOI</code>), et dans la console Firebase que
            <strong> Authentication &gt; Sign-in method &gt; Anonyme</strong> est activé.
          </p>
        </div>
      </div>
    );
  }

  if (!uid) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border text-primary" role="status" />
      </div>
    );
  }

  return (
    <div className="d-flex flex-column vh-100">
      <header className="bg-primary text-white p-3 shadow-sm">
        <h1 className="h5 mb-0">Mes Dépenses & Épicerie</h1>
      </header>

      <main className="flex-grow-1 overflow-auto p-3" style={{ paddingBottom: '5rem' }}>
        {tab === 'budget' && <ExpenseTracker expenses={expenses} setExpenses={setExpenses} />}
        {tab === 'prix' && <PriceComparator products={allProducts} setProducts={setProducts} />}
        {tab === 'panier' && <CartBuilder products={allProducts} cart={cart} setCart={setCart} />}
      </main>

      <nav className="navbar fixed-bottom bg-white border-top shadow-lg">
        <div className="container-fluid d-flex justify-content-around p-0">
          {TABS.map((t) => (
            <button
              key={t.id}
              className={`btn flex-fill py-2 rounded-0 ${tab === t.id ? 'text-primary fw-bold' : 'text-secondary'}`}
              onClick={() => setTab(t.id)}
            >
              <div className="fs-5">{t.icon}</div>
              <div className="small">{t.label}</div>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
