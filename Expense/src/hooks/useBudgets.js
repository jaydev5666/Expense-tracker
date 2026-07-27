import { useState, useEffect } from 'react';
import { collection, doc, setDoc, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from './useAuth';

export function useBudgets(selectedMonth) {
  const { currentUser } = useAuth();
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);

  const isMock = !import.meta.env.VITE_FIREBASE_API_KEY;
  const currentMonth = selectedMonth || new Date().toISOString().substring(0, 7); // YYYY-MM

  useEffect(() => {
    if (!currentUser) {
      setBudgets([]);
      setLoading(false);
      return;
    }

    if (isMock) {
      // Mock loading budgets from localStorage
      const localData = localStorage.getItem(`budgets_${currentUser.uid}`);
      if (localData) {
        const allBudgets = JSON.parse(localData);
        // Filter by current month
        const monthlyBudgets = allBudgets.filter(b => b.month === currentMonth);
        setBudgets(monthlyBudgets);
      } else {
        // Seed default dummy budget settings if empty
        const defaultBudgets = [
          { userId: currentUser.uid, category: 'Food', limitAmount: 500, month: currentMonth },
          { userId: currentUser.uid, category: 'Utilities', limitAmount: 300, month: currentMonth },
          { userId: currentUser.uid, category: 'Transportation', limitAmount: 200, month: currentMonth }
        ];
        localStorage.setItem(`budgets_${currentUser.uid}`, JSON.stringify(defaultBudgets));
        setBudgets(defaultBudgets);
      }
      setLoading(false);
      return;
    }

    // Live Firestore sync
    const q = query(
      collection(db, 'budgets'),
      where('userId', '==', currentUser.uid),
      where('month', '==', currentMonth)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const budgetList = [];
      snapshot.forEach((doc) => {
        budgetList.push({ id: doc.id, ...doc.data() });
      });
      setBudgets(budgetList);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching budgets: ", error);
      setLoading(false);
    });

    return unsubscribe;
  }, [currentUser, currentMonth, isMock]);

  const setBudget = async (category, limitAmount) => {
    if (!currentUser) return;

    const limit = parseFloat(limitAmount);
    if (isNaN(limit) || limit < 0) throw new Error("Invalid budget limit amount.");

    const budgetId = `${currentUser.uid}_${category}_${currentMonth}`;
    const budgetData = {
      userId: currentUser.uid,
      category,
      limitAmount: limit,
      month: currentMonth,
      updatedAt: new Date().toISOString()
    };

    if (isMock) {
      const localData = localStorage.getItem(`budgets_${currentUser.uid}`);
      let allBudgets = localData ? JSON.parse(localData) : [];
      // Remove existing budget for same category and month
      allBudgets = allBudgets.filter(b => !(b.category === category && b.month === currentMonth));
      allBudgets.push(budgetData);
      localStorage.setItem(`budgets_${currentUser.uid}`, JSON.stringify(allBudgets));
      
      // Update local state
      setBudgets(allBudgets.filter(b => b.month === currentMonth));
      return;
    }

    // Save to Firestore
    await setDoc(doc(db, 'budgets', budgetId), budgetData);
  };

  return { budgets, loading, setBudget };
}
