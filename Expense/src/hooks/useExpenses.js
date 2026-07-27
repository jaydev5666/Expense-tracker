import { useState, useEffect } from 'react';
import { collection, addDoc, deleteDoc, doc, getDoc, onSnapshot, query, where, orderBy, updateDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from './useAuth';
import { useNotifications } from './useNotifications';

export function useExpenses() {
  const { currentUser } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addNotification } = useNotifications();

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
        setExpenses([]);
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

    let docId;
    if (isMock) {
      const id = Math.random().toString(36).substr(2, 9);
      const updated = [{ id, ...newExpense }, ...expenses];
      localStorage.setItem(`expenses_${currentUser.uid}`, JSON.stringify(updated));
      setExpenses(updated);
      docId = id;
    } else {
      const docRef = await addDoc(collection(db, 'expenses'), newExpense);
      docId = docRef.id;
    }

    // Generate Notifications automatically
    try {
      // 1. Expense Added Log
      await addNotification(`Logged new expense: ${newExpense.title} ($${newExpense.amount.toFixed(2)})`, 'expense_added');

      // 2. Budget Overspend warning (>=90%)
      const monthPrefix = newExpense.date.substring(0, 7);
      const sameCategoryExpensesSum = expenses
        .filter(exp => exp.category === newExpense.category && exp.date.startsWith(monthPrefix))
        .reduce((sum, exp) => sum + exp.amount, 0) + newExpense.amount;

      const budgetLimitId = `${currentUser.uid}_${newExpense.category}_${monthPrefix}`;
      let budgetLimit = 0;

      if (isMock) {
        const localBudgets = localStorage.getItem(`budgets_${currentUser.uid}`);
        if (localBudgets) {
          const list = JSON.parse(localBudgets);
          const b = list.find(x => x.category === newExpense.category && x.month === monthPrefix);
          if (b) budgetLimit = b.limitAmount;
        }
      } else {
        const docSnap = await getDoc(doc(db, 'budgets', budgetLimitId));
        if (docSnap.exists()) {
          budgetLimit = docSnap.data().limitAmount;
        }
      }

      if (budgetLimit > 0) {
        const ratio = sameCategoryExpensesSum / budgetLimit;
        if (ratio >= 0.90) {
          const percent = Math.round(ratio * 100);
          await addNotification(`Warning: You have used ${percent}% of your ${newExpense.category} budget limit ($${budgetLimit})!`, 'budget_warning');
        }
      }
    } catch (err) {
      console.error("Error creating notifications on expense creation", err);
    }

    return docId;
  };

  const updateExpense = async (id, updatedData) => {
    if (!currentUser) return;

    const cleanData = {
      title: updatedData.title,
      amount: parseFloat(updatedData.amount),
      category: updatedData.category,
      date: updatedData.date
    };

    if (isMock) {
      const updated = expenses.map(exp => exp.id === id ? { ...exp, ...cleanData } : exp);
      localStorage.setItem(`expenses_${currentUser.uid}`, JSON.stringify(updated));
      setExpenses(updated);
      return;
    }

    await updateDoc(doc(db, 'expenses', id), cleanData);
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

  return { expenses, loading, addExpense, updateExpense, deleteExpense };
}
