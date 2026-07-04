import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';

// 1. Va sur https://console.firebase.google.com
// 2. Crée un projet gratuit (plan Spark)
// 3. Ajoute une "application web" et copie les clés ici
// 4. Active Firestore (mode production) et Authentication > Anonyme
const firebaseConfig = {

  apiKey: "AIzaSyDpsPHmrlUKyQwBetao2ukknddcrlFidKU",

  authDomain: "mes-depenses-f972a.firebaseapp.com",

  projectId: "mes-depenses-f972a",

  storageBucket: "mes-depenses-f972a.firebasestorage.app",

  messagingSenderId: "800328974510",

  appId: "1:800328974510:web:5938c1ac0239b19c5ded3f"

};


export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

// Auth anonyme automatique : chaque utilisateur a ses propres données
// sans avoir besoin de créer un compte (suffisant pour un usage personnel).
export function initAuth(onReady) {
  onAuthStateChanged(auth, (user) => {
    if (user) {
      onReady(user.uid);
    } else {
      signInAnonymously(auth).catch((e) => console.error('Erreur auth:', e));
    }
  });
}
