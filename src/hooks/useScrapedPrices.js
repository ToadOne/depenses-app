import { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';

// prices_raw est une collection PUBLIQUE (lecture libre, écriture réservée au
// scraper via la clé Admin — voir firestore.rules). Contrairement au reste des
// données de l'app, ce n'est pas propre à un utilisateur : tout le monde qui
// utilise cette app voit les mêmes prix scrapés.
export function useScrapedPrices() {
  const [scrapedProducts, setScrapedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getDocs(collection(db, 'prices_raw'))
      .then((snap) => {
        if (!active) return;
        const products = snap.docs.map((doc) => {
          const data = doc.data();
          return {
            id: `scraped-${doc.id}`,
            nom: data.nom,
            categorie: data.categorie || 'produits-scrapes',
            sousCategorie: data.sousCategorie || 'divers',
            taxable: data.taxable ?? false,
            prix: data.prix || {}
          };
        });
        setScrapedProducts(products);
        setLoading(false);
      })
      .catch((e) => {
        console.error('Erreur lecture prices_raw:', e);
        setLoading(false);
      });
    return () => { active = false; };
  }, []);

  return [scrapedProducts, loading];
}
