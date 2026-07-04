import { useEffect, useState, useRef } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';

// Synchronise un état React avec un document Firestore : users/{uid}/data/{key}
// Charge la valeur au démarrage, puis sauvegarde à chaque changement (debounce simple).
export function useFirestoreState(uid, key, defaultValue) {
  const [value, setValue] = useState(defaultValue);
  const [loaded, setLoaded] = useState(false);
  const saveTimer = useRef(null);

  useEffect(() => {
    if (!uid) return;
    let active = true;
    getDoc(doc(db, 'users', uid, 'data', key)).then((snap) => {
      if (!active) return;
      if (snap.exists()) setValue(snap.data().value ?? defaultValue);
      setLoaded(true);
    }).catch((e) => {
      console.error(`Erreur chargement ${key}:`, e);
      setLoaded(true);
    });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid, key]);

  useEffect(() => {
    if (!uid || !loaded) return;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      setDoc(doc(db, 'users', uid, 'data', key), { value }).catch((e) =>
        console.error(`Erreur sauvegarde ${key}:`, e)
      );
    }, 600); // évite d'écrire à chaque frappe
    return () => clearTimeout(saveTimer.current);
  }, [value, uid, loaded, key]);

  return [value, setValue, loaded];
}
