import { useState, useEffect } from 'react';
import { collection, addDoc, doc, updateDoc, writeBatch, onSnapshot, query, where, orderBy, limit } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from './useAuth';

export function useNotifications() {
  const { currentUser } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const isMock = !import.meta.env.VITE_FIREBASE_API_KEY;

  useEffect(() => {
    if (!currentUser) {
      setNotifications([]);
      setLoading(false);
      return;
    }

    if (isMock) {
      // Mock loading notifications from localStorage
      const localData = localStorage.getItem(`notifications_${currentUser.uid}`);
      if (localData) {
        setNotifications(JSON.parse(localData));
      } else {
        // Seed default notification if empty
        const defaultNotifications = [
          { id: 'n1', userId: currentUser.uid, message: 'Welcome to SpendWise! Set up your budgets to get started.', type: 'welcome', read: false, createdAt: new Date().toISOString() }
        ];
        localStorage.setItem(`notifications_${currentUser.uid}`, JSON.stringify(defaultNotifications));
        setNotifications(defaultNotifications);
      }
      setLoading(false);
      return;
    }

    // Live Firestore sync (limit to top 15)
    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', currentUser.uid),
      orderBy('createdAt', 'desc'),
      limit(15)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = [];
      snapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() });
      });
      setNotifications(list);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching notifications: ", error);
      setLoading(false);
    });

    return unsubscribe;
  }, [currentUser, isMock]);

  const addNotification = async (message, type) => {
    if (!currentUser) return;

    const payload = {
      userId: currentUser.uid,
      message,
      type,
      read: false,
      createdAt: new Date().toISOString()
    };

    if (isMock) {
      const localData = localStorage.getItem(`notifications_${currentUser.uid}`);
      const list = localData ? JSON.parse(localData) : [];
      const id = Math.random().toString(36).substr(2, 9);
      const updated = [{ id, ...payload }, ...list];
      localStorage.setItem(`notifications_${currentUser.uid}`, JSON.stringify(updated));
      setNotifications(updated);
      return id;
    }

    const docRef = await addDoc(collection(db, 'notifications'), payload);
    return docRef.id;
  };

  const markAsRead = async (id) => {
    if (!currentUser) return;

    if (isMock) {
      const updated = notifications.map(n => n.id === id ? { ...n, read: true } : n);
      localStorage.setItem(`notifications_${currentUser.uid}`, JSON.stringify(updated));
      setNotifications(updated);
      return;
    }

    await updateDoc(doc(db, 'notifications', id), { read: true });
  };

  const markAllAsRead = async () => {
    if (!currentUser) return;

    if (isMock) {
      const updated = notifications.map(n => ({ ...n, read: true }));
      localStorage.setItem(`notifications_${currentUser.uid}`, JSON.stringify(updated));
      setNotifications(updated);
      return;
    }

    // Create a batch update for all unread
    const unread = notifications.filter(n => !n.read);
    if (unread.length === 0) return;

    const batch = writeBatch(db);
    unread.forEach(n => {
      batch.update(doc(db, 'notifications', n.id), { read: true });
    });
    await batch.commit();
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return { notifications, unreadCount, loading, addNotification, markAsRead, markAllAsRead };
}
