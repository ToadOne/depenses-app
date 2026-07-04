import React, { useState, useMemo } from 'react';

const CATEGORIES_DEPENSES = [
  'Épicerie', 'Loyer / Hypothèque', 'Transport / Auto', 'Assurances',
  'Services (électricité, internet, téléphone)', 'Santé', 'Loisirs',
  'Restaurants', 'Vêtements', 'Épargne', 'Autre'
];

function moisCourant() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export default function ExpenseTracker({ expenses, setExpenses }) {
  const [mois, setMois] = useState(moisCourant());
  const [form, setForm] = useState({ description: '', categorie: 'Épicerie', montant: '' });

  const expensesDuMois = useMemo(
    () => expenses.filter((e) => e.date.startsWith(mois)),
    [expenses, mois]
  );

  const totalMois = expensesDuMois.reduce((s, e) => s + e.montant, 0);

  const parCategorie = useMemo(() => {
    const map = {};
    for (const e of expensesDuMois) {
      map[e.categorie] = (map[e.categorie] || 0) + e.montant;
    }
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [expensesDuMois]);

  function ajouter(e) {
    e.preventDefault();
    if (!form.description || !form.montant) return;
    setExpenses((prev) => [
      ...prev,
      {
        id: `exp-${Date.now()}`,
        description: form.description,
        categorie: form.categorie,
        montant: parseFloat(form.montant),
        date: new Date().toISOString().slice(0, 10)
      }
    ]);
    setForm({ description: '', categorie: form.categorie, montant: '' });
  }

  function supprimer(id) {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  }

  return (
    <div className="pb-5">
      <h2 className="h5 mb-3">Budget mensuel</h2>

      <div className="mb-3">
        <label className="form-label small mb-1">Mois</label>
        <input type="month" className="form-control form-control-sm" style={{ maxWidth: 200 }}
          value={mois} onChange={(e) => setMois(e.target.value)} />
      </div>

      <div className="card text-bg-primary mb-4">
        <div className="card-body">
          <div className="small opacity-75">Total dépensé ce mois-ci</div>
          <div className="fs-3 fw-bold">{totalMois.toFixed(2)} $</div>
        </div>
      </div>

      <form className="row g-2 mb-4 border rounded p-3 bg-light" onSubmit={ajouter}>
        <div className="col-12">
          <input className="form-control form-control-sm" placeholder="Description (ex: Épicerie IGA)"
            value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <div className="col-7">
          <select className="form-select form-select-sm" value={form.categorie}
            onChange={(e) => setForm({ ...form, categorie: e.target.value })}>
            {CATEGORIES_DEPENSES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="col-5">
          <input type="number" step="0.01" className="form-control form-control-sm" placeholder="Montant $"
            value={form.montant} onChange={(e) => setForm({ ...form, montant: e.target.value })} />
        </div>
        <div className="col-12">
          <button className="btn btn-primary btn-sm w-100" type="submit">Ajouter la dépense</button>
        </div>
      </form>

      {parCategorie.length > 0 && (
        <div className="mb-4">
          <h3 className="h6">Répartition par catégorie</h3>
          {parCategorie.map(([cat, montant]) => {
            const pct = totalMois ? (montant / totalMois) * 100 : 0;
            return (
              <div key={cat} className="mb-2">
                <div className="d-flex justify-content-between small">
                  <span>{cat}</span><span>{montant.toFixed(2)} $</span>
                </div>
                <div className="progress" style={{ height: 6 }}>
                  <div className="progress-bar" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <h3 className="h6">Transactions</h3>
      <ul className="list-group">
        {expensesDuMois.slice().reverse().map((e) => (
          <li key={e.id} className="list-group-item d-flex justify-content-between align-items-center">
            <div>
              <div>{e.description}</div>
              <div className="small text-muted">{e.categorie} · {e.date}</div>
            </div>
            <div className="d-flex align-items-center gap-2">
              <span className="fw-bold">{e.montant.toFixed(2)} $</span>
              <button className="btn btn-sm btn-outline-danger" onClick={() => supprimer(e.id)}>&times;</button>
            </div>
          </li>
        ))}
        {expensesDuMois.length === 0 && <li className="list-group-item text-muted">Aucune dépense ce mois-ci</li>}
      </ul>
    </div>
  );
}
