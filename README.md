# Mes Dépenses & Épicerie

App mobile web (PWA) pour suivre ton budget mensuel et comparer les prix
d'épicerie entre Maxi, Super C, Walmart et IGA au Québec.

Stack : **React + Bootstrap + Firebase (Firestore/Auth, plan gratuit Spark)**.

## Fonctionnalités

- **Budget** : suivi complet des dépenses mensuelles (épicerie, loyer, auto, etc.), réparties par catégorie.
- **Prix** : comparateur de prix par article entre les 4 bannières, alimenté manuellement ou par import CSV.
- **Panier** : création d'un panier par catégorie/sous-catégorie, quantités ajustables, calcul du sous-total, TPS (5 %), TVQ (9,975 %), total TTC — et indication du magasin le moins cher pour CE panier précis.

## 1. Installation locale

```bash
cd depenses-app
npm install
npm run dev
```

Ouvre `http://localhost:5173`.

## 2. Configurer Firebase (gratuit)

1. Va sur https://console.firebase.google.com et crée un projet.
2. Dans **Paramètres du projet > Général**, ajoute une application Web, copie les clés.
3. Colle-les dans `src/firebase.js`.
4. Active **Authentication > Sign-in method > Anonyme**.
5. Active **Firestore Database** (mode production).
6. Dans l'onglet **Règles** de Firestore, colle le contenu de `firestore.rules`.

Le plan gratuit (Spark) est largement suffisant pour un usage personnel :
50k lectures / 20k écritures par jour, 1 Go de stockage.

## 3. Déployer en PWA gratuite (Firebase Hosting)

```bash
npm install -g firebase-tools
firebase login
firebase init hosting   # choisir "dist" comme dossier public, SPA = oui
npm run build
firebase deploy
```

Tu obtiens une URL `https://ton-projet.web.app`. Sur ton téléphone, ouvre
cette URL dans Chrome/Safari puis **"Ajouter à l'écran d'accueil"** —
l'app s'installe comme une app native, sans App Store.

*(Il te faut aussi ajouter deux icônes `public/icon-192.png` et
`public/icon-512.png` — n'importe quelle image carrée fonctionne pour tester.)*

## 4. Alimenter les prix — phase manuelle (maintenant)

Dans l'onglet **Prix** de l'app :
- Ajoute des produits un par un avec le formulaire, ou
- Importe un CSV avec ce format exact :

```csv
nom,categorie,sousCategorie,taxable,Maxi,Super C,Walmart,IGA
Pain tranché blanc 675g,boulangerie,pain,false,2.49,2.59,2.47,2.99
```

Les catégories/sous-catégories disponibles sont définies dans
`src/data/categories.js` — ajoute-en si besoin.

## 5. Scraper automatique — état réel par magasin (inspecté en juillet 2026)

Le dossier `/scraper` contient un scraper **fonctionnel et testé** pour 3 des
4 magasins. Résumé des découvertes :

| Magasin | Statut | Technique | Risque anti-bot |
|---|---|---|---|
| **Maxi** | ✅ Fonctionnel | HTML rendu serveur (Next.js), JSON dans `__NEXT_DATA__` | Faible |
| **Super C** | ✅ Fonctionnel | HTML rendu serveur classique, sélecteurs CSS | Moyen (Forter + reCAPTCHA présents) |
| **IGA** | ✅ Fonctionnel | HTML rendu serveur classique (sur `commerce.iga.net`), sélecteurs CSS | Faible-moyen (Queue-it) |
| **Walmart** | ❌ Non automatisé (volontairement) | Données chargées en JS après coup (GraphQL) + PerimeterX actif | Élevé — voir `scraper/sources/walmart.js` |

Pour Walmart, reste sur la saisie manuelle/CSV dans l'onglet **Prix** de l'app.

### Mise en route

1. Génère une clé de service Firebase : **Paramètres du projet > Comptes de service > Générer une nouvelle clé privée**.
2. Dans ton repo GitHub, va dans **Settings > Secrets and variables > Actions**, crée un secret `FIREBASE_SERVICE_ACCOUNT_JSON` avec le contenu du fichier JSON.
3. Teste en local d'abord :
   ```bash
   cd scraper
   npm install
   export FIREBASE_SERVICE_ACCOUNT_JSON="$(cat chemin/vers/ta-cle.json)"
   npm start
   ```
4. Le workflow `.github/workflows/scrape.yml` lance `index.js` chaque jour, **gratuitement** (GitHub Actions offre 2000 min/mois gratuites), et écrit dans la collection Firestore `prices_raw`.
5. Les termes de recherche par défaut sont dans `SEARCH_TERMS` de chaque fichier `scraper/sources/*.js` — complète cette liste avec les produits que tu suis vraiment.
6. Il restera à écrire un petit script qui relit `prices_raw` et met à jour tes documents `products` dans le format attendu par l'app (voir `src/data/categories.js`) — actuellement `prices_raw` et `products` (utilisé par l'app) sont deux collections séparées, à relier manuellement ou via une petite fonction de synchronisation.

⚠️ Rappels importants :
- Tous les scrapers ont un délai entre requêtes et s'arrêtent automatiquement sur une erreur 403/429 (signe de blocage) plutôt que d'insister.
- Vérifie périodiquement que les sélecteurs CSS n'ont pas changé (les sites sont mis à jour sans préavis) — si le scraper renvoie 0 résultat partout, c'est probablement ça.
- Reste à une fréquence de 1x/jour maximum, comme configuré. N'essaie pas de contourner une protection anti-bot (CAPTCHA, etc.) si tu en rencontres une.

## Structure du projet

```
depenses-app/
├── src/
│   ├── components/
│   │   ├── ExpenseTracker.jsx   # Budget mensuel
│   │   ├── PriceComparator.jsx  # Comparateur de prix + import CSV
│   │   └── CartBuilder.jsx      # Panier + calcul taxes + magasin le moins cher
│   ├── data/categories.js       # Catégories + produits d'exemple
│   ├── hooks/useFirestoreState.js
│   ├── utils/taxes.js           # TPS/TVQ
│   ├── utils/csvImport.js
│   ├── firebase.js
│   ├── App.jsx
│   └── main.jsx
├── scraper/
│   ├── scrape-template.js
│   └── package.json
├── .github/workflows/scrape.yml
├── firestore.rules
└── vite.config.js               # PWA config
```
