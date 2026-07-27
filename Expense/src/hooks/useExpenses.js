import { useState, useEffect } from 'react';
import { collection, addDoc, deleteDoc, doc, onSnapshot, query, where, orderBy } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from './useAuth';

export function useExpenses() {
  const { currentUser } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  const isMock = !import.meta.env.VITE_FIREBASE_API_KEY;

  useEffect(() => {
    if (!currentUser) {
      setExpenses([]);
      setLoading(false);
      return;
    }

    if (isMock) {
      // Mock loading expenses from localStorage
      const localData = localStorage.getItem(`expenses_${currentUser.uid}`);
      if (localData) {
        setExpenses(JSON.parse(localData));
      } else {
        // Seed default dummy data if empty
        const dummyExpenses = [
          { id: '1', title: 'Groceries', amount: 85.50, category: 'Food', date: '2026-07-25' },
          { id: '2', title: 'Electric Bill', amount: 120.00, category: 'Utilities', date: '2026-07-20' },
          { id: '3', title: 'Gas Fill-up', amount: 45.00, category: 'Transportation', date: '2026-07-26' },
          { id: '4', title: 'Netflix Subscription', amount: 15.49, category: 'Entertainment', date: '2026-07-15' },
          { id: '5', title: 'Office Chair', amount: 189.99, category: 'Work', date: '2026-07-18' }
        ];
        localStorage.setItem(`expenses_${currentUser.uid}`, JSON.stringify(dummyExpenses));
        setExpenses(dummyExpenses);
      }
      setLoading(false);
      return;
    }

    // Live Firebase Firestore integration
    const q = query(
      collection(db, 'expenses'),
      where('userId', '==', currentUser.uid),
      orderBy('date', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const expenseList = [];
      snapshot.forEach((doc) => {
        expenseList.push({ id: doc.id, ...doc.data() });
      });
      setExpenses(expenseList);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching expenses: ", error);
      setLoading(false);
    });

    return unsubscribe;
  }, [currentUser, isMock]);

  const addExpense = async (expenseData) => {
    if (!currentUser) return;

    const newExpense = {
      title: expenseData.title,
      amount: parseFloat(expenseData.amount),
      category: expenseData.category,
      date: expenseData.date,
      userId: currentUser.uid,
      createdAt: new Date().toISOString()
    };

    if (isMock) {
      const id = Math.random().toString(36).substr(2, 9);
      const updated = [{ id, ...newExpense }, ...expenses];
      localStorage.setItem(`expenses_${currentUser.uid}`, JSON.stringify(updated));
      setExpenses(updated);
      return id;
    }

    const docRef = await addDoc(collection(db, 'expenses'), newExpense);
    return docRef.id;
  };

  const deleteExpense = async (id) => {
    if (!currentUser) return;

    if (isMock) {
      const updated = expenses.filter(exp => exp.id !== id);
      localStorage.setItem(`expenses_${currentUser.uid}`, JSON.stringify(updated));
      setExpenses(updated);
      return;
    }

    await deleteDoc(doc(db, 'expenses', id));
  };

  return { expenses, loading, addExpense, deleteExpense };
}
