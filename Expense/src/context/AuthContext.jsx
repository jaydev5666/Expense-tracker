import React, { createContext, useState, useEffect } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut as fbSignOut } from 'firebase/auth';
import { auth, googleProvider, signInWithPopup } from '../services/firebase';

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // For development demo purposes if firebase configuration is placeholder
  const isMock = !import.meta.env.VITE_FIREBASE_API_KEY;

  useEffect(() => {
    if (isMock) {
      // Mock auth behavior for instant preview without active Firebase setup
      const savedUser = localStorage.getItem('demo_user');
      if (savedUser) {
        setCurrentUser(JSON.parse(savedUser));
      }
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, [isMock]);

  const login = async (email, password) => {
    if (isMock) {
      const user = { uid: 'demo-uid', email, displayName: email.split('@')[0], photoURL: null };
      localStorage.setItem('demo_user', JSON.stringify(user));
      setCurrentUser(user);
      return user;
    }
    return signInWithEmailAndPassword(auth, email, password);
  };

  const signup = async (email, password) => {
    if (isMock) {
      const user = { uid: 'demo-uid', email, displayName: email.split('@')[0], photoURL: null };
      localStorage.setItem('demo_user', JSON.stringify(user));
      setCurrentUser(user);
      return user;
    }
    return createUserWithEmailAndPassword(auth, email, password);
  };

  const loginWithGoogle = async () => {
    if (isMock) {
      const user = { uid: 'demo-google-uid', email: 'googleuser@example.com', displayName: 'Google User', photoURL: null };
      localStorage.setItem('demo_user', JSON.stringify(user));
      setCurrentUser(user);
      return user;
    }
    return signInWithPopup(auth, googleProvider);
  };

  const logout = async () => {
    if (isMock) {
      localStorage.removeItem('demo_user');
      setCurrentUser(null);
      return;
    }
    return fbSignOut(auth);
  };

  const value = {
    currentUser,
    login,
    signup,
    loginWithGoogle,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
