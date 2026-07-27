import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, updateDoc, onSnapshot } from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';
import { db, auth } from '../services/firebase';
import { useAuth } from './useAuth';

const DEFAULT_CATEGORIES = ['Food', 'Utilities', 'Transportation', 'Entertainment', 'Work', 'Housing', 'Healthcare', 'Other'];

export function useSettings() {
  const { currentUser } = useAuth();
  const [settings, setSettings] = useState({
    name: '',
    currency: 'USD',
    theme: 'light',
    categories: DEFAULT_CATEGORIES
  });
  const [loading, setLoading] = useState(true);

  const isMock = !import.meta.env.VITE_FIREBASE_API_KEY;

  useEffect(() => {
    if (!currentUser) {
      setLoading(false);
      return;
    }

    if (isMock) {
      // Mock settings from localStorage
      const localData = localStorage.getItem(`settings_${currentUser.uid}`);
      if (localData) {
        setSettings(JSON.parse(localData));
      } else {
        const defaultSettings = {
          name: currentUser.displayName || currentUser.email.split('@')[0] || 'User',
          currency: 'USD',
          theme: 'light',
          categories: DEFAULT_CATEGORIES
        };
        localStorage.setItem(`settings_${currentUser.uid}`, JSON.stringify(defaultSettings));
        setSettings(defaultSettings);
      }
      setLoading(false);
      return;
    }

    // Live Firestore user sync
    const userDocRef = doc(db, 'users', currentUser.uid);
    const unsubscribe = onSnapshot(userDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setSettings({
          name: data.name || currentUser.displayName || currentUser.email.split('@')[0],
          currency: data.currency || 'USD',
          theme: data.theme || 'light',
          categories: data.categories || DEFAULT_CATEGORIES
        });
      } else {
        // Create initial settings doc
        const initialSettings = {
          name: currentUser.displayName || currentUser.email.split('@')[0],
          currency: 'USD',
          theme: 'light',
          categories: DEFAULT_CATEGORIES
        };
        setDoc(userDocRef, initialSettings);
        setSettings(initialSettings);
      }
      setLoading(false);
    }, (error) => {
      console.error("Error fetching settings: ", error);
      setLoading(false);
    });

    return unsubscribe;
  }, [currentUser, isMock]);

  const updateProfileDetails = async (name, photoURL) => {
    if (!currentUser) return;

    if (!isMock && auth.currentUser) {
      // Update Firebase Auth Profile
      await updateProfile(auth.currentUser, { displayName: name, photoURL });
    }

    // Update Firestore User Profile Doc
    const userDocRef = doc(db, 'users', currentUser.uid);
    const updatedData = { name };

    if (isMock) {
      const updatedSettings = { ...settings, name };
      localStorage.setItem(`settings_${currentUser.uid}`, JSON.stringify(updatedSettings));
      setSettings(updatedSettings);
      return;
    }

    await setDoc(userDocRef, updatedData, { merge: true });
  };

  const updatePreferences = async (currency, theme) => {
    if (!currentUser) return;

    const userDocRef = doc(db, 'users', currentUser.uid);
    const updatedData = { currency, theme };

    if (isMock) {
      const updatedSettings = { ...settings, currency, theme };
      localStorage.setItem(`settings_${currentUser.uid}`, JSON.stringify(updatedSettings));
      setSettings(updatedSettings);
      return;
    }

    await setDoc(userDocRef, updatedData, { merge: true });
  };

  const addCategory = async (category) => {
    if (!currentUser) return;
    const cleanCat = category.trim();
    if (!cleanCat) return;
    if (settings.categories.includes(cleanCat)) throw new Error("Category already exists.");

    const updatedCategories = [...settings.categories, cleanCat];
    const userDocRef = doc(db, 'users', currentUser.uid);

    if (isMock) {
      const updatedSettings = { ...settings, categories: updatedCategories };
      localStorage.setItem(`settings_${currentUser.uid}`, JSON.stringify(updatedSettings));
      setSettings(updatedSettings);
      return;
    }

    await setDoc(userDocRef, { categories: updatedCategories }, { merge: true });
  };

  const deleteCategory = async (category) => {
    if (!currentUser) return;
    const updatedCategories = settings.categories.filter(c => c !== category);
    const userDocRef = doc(db, 'users', currentUser.uid);

    if (isMock) {
      const updatedSettings = { ...settings, categories: updatedCategories };
      localStorage.setItem(`settings_${currentUser.uid}`, JSON.stringify(updatedSettings));
      setSettings(updatedSettings);
      return;
    }

    await setDoc(userDocRef, { categories: updatedCategories }, { merge: true });
  };

  return { settings, loading, updateProfileDetails, updatePreferences, addCategory, deleteCategory };
}
