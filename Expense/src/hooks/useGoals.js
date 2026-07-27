import { useState, useEffect } from 'react';
import { collection, addDoc, deleteDoc, doc, updateDoc, onSnapshot, query, where, orderBy } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from './useAuth';
import { useNotifications } from './useNotifications';

export function useGoals() {
  const { currentUser } = useAuth();
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addNotification } = useNotifications();

  const isMock = !import.meta.env.VITE_FIREBASE_API_KEY;

  useEffect(() => {
    if (!currentUser) {
      setGoals([]);
      setLoading(false);
      return;
    }

    if (isMock) {
      // Mock loading goals from localStorage
      const localData = localStorage.getItem(`goals_${currentUser.uid}`);
      if (localData) {
        setGoals(JSON.parse(localData));
      } else {
        // Seed default dummy goal settings if empty (e.g. New Home Fund)
        const defaultGoals = [
          { id: '1', userId: currentUser.uid, title: 'New Home Fund', targetAmount: 50000, savedAmount: 12000, deadline: '2027-12-31', createdAt: new Date().toISOString() },
          { id: '2', userId: currentUser.uid, title: 'Trip to Tokyo', targetAmount: 5000, savedAmount: 1500, deadline: '2026-10-15', createdAt: new Date().toISOString() }
        ];
        localStorage.setItem(`goals_${currentUser.uid}`, JSON.stringify(defaultGoals));
        setGoals(defaultGoals);
      }
      setLoading(false);
      return;
    }

    // Live Firestore sync
    const q = query(
      collection(db, 'goals'),
      where('userId', '==', currentUser.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const goalList = [];
      snapshot.forEach((doc) => {
        goalList.push({ id: doc.id, ...doc.data() });
      });
      setGoals(goalList);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching goals: ", error);
      setLoading(false);
    });

    return unsubscribe;
  }, [currentUser, isMock]);

  const addGoal = async (goalData) => {
    if (!currentUser) return;

    const newGoal = {
      userId: currentUser.uid,
      title: goalData.title,
      targetAmount: parseFloat(goalData.targetAmount),
      savedAmount: parseFloat(goalData.savedAmount || 0),
      deadline: goalData.deadline,
      createdAt: new Date().toISOString()
    };

    if (isMock) {
      const id = Math.random().toString(36).substr(2, 9);
      const updated = [{ id, ...newGoal }, ...goals];
      localStorage.setItem(`goals_${currentUser.uid}`, JSON.stringify(updated));
      setGoals(updated);
      return id;
    }

    const docRef = await addDoc(collection(db, 'goals'), newGoal);
    return docRef.id;
  };

  const contributeToGoal = async (id, amount) => {
    if (!currentUser) return;
    const contribution = parseFloat(amount);
    if (isNaN(contribution) || contribution <= 0) throw new Error("Invalid contribution amount.");

    const goal = goals.find(g => g.id === id);
    if (!goal) return;

    const newSaved = Math.min(goal.targetAmount, goal.savedAmount + contribution);
    const wasCompleted = goal.savedAmount >= goal.targetAmount;
    const isCompletedNow = newSaved >= goal.targetAmount;

    if (isMock) {
      const updated = goals.map(g => {
        if (g.id === id) {
          return { ...g, savedAmount: newSaved };
        }
        return g;
      });
      localStorage.setItem(`goals_${currentUser.uid}`, JSON.stringify(updated));
      setGoals(updated);
    } else {
      await updateDoc(doc(db, 'goals', id), { savedAmount: newSaved });
    }

    // Trigger completion notification if transitioned to complete
    if (isCompletedNow && !wasCompleted) {
      try {
        await addNotification(`Congratulations! You completed your "${goal.title}" savings goal!`, 'goal_completed');
      } catch (err) {
        console.error("Failed to trigger goals completion notification", err);
      }
    }
  };

  const deleteGoal = async (id) => {
    if (!currentUser) return;

    if (isMock) {
      const updated = goals.filter(g => g.id !== id);
      localStorage.setItem(`goals_${currentUser.uid}`, JSON.stringify(updated));
      setExpenses ? setGoals(updated) : setGoals(updated);
      return;
    }

    await deleteDoc(doc(db, 'goals', id));
  };

  return { goals, loading, addGoal, contributeToGoal, deleteGoal };
}
