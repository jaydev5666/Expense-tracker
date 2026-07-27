import React, { useState, useEffect } from 'react';
import { useExpenses } from '../hooks/useExpenses';
import { useBudgets } from '../hooks/useBudgets';
import { useSettings } from '../hooks/useSettings';

export default function ExpenseForm({ onAddExpense }) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { settings } = useSettings();
  const CATEGORIES = settings?.categories || ['Food', 'Utilities', 'Transportation', 'Entertainment', 'Work', 'Housing', 'Healthcare', 'Other'];

  const selectedMonth = date.substring(0, 7); // YYYY-MM
  const { expenses } = useExpenses();
  const { budgets } = useBudgets(selectedMonth);

  // Set default category to first active config
  useEffect(() => {
    if (CATEGORIES.length > 0 && !CATEGORIES.includes(category)) {
      setCategory(CATEGORIES[0]);
    }
  }, [CATEGORIES, category]);

  // Calculate current month's expenses for this category
  const categorySpent = expenses
    .filter(exp => exp.category === category && exp.date.startsWith(selectedMonth))
    .reduce((sum, exp) => sum + exp.amount, 0);

  const budget = budgets.find(b => b.category === category);
  const budgetLimit = budget ? budget.limitAmount : 0;

  const parsedAmount = parseFloat(amount) || 0;
  const isOverBudget = budgetLimit > 0 && (categorySpent + parsedAmount > budgetLimit);
  const overspentAmount = (categorySpent + parsedAmount) - budgetLimit;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !amount || !date) {
      setError('Please fill in all fields.');
      return;
    }

    if (isNaN(amount) || parseFloat(amount) <= 0) {
      setError('Please enter a valid amount.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      await onAddExpense({ title, amount: parseFloat(amount), category, date });
      // Reset form
      setTitle('');
      setAmount('');
      setCategory('Food');
      setDate(new Date().toISOString().split('T')[0]);
    } catch (err) {
      setError('Failed to add expense. Please try again.');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="add-expense-section" className="glass-card rounded-[16px] p-6 shadow-[0px_4px_20px_rgba(15,23,42,0.05)] hover:shadow-md transition-all duration-300">
      <h3 className="text-on-surface font-bold mb-4 text-base font-heading flex items-center gap-2">
        <span className="material-symbols-outlined text-[20px] text-brand-teal">add_circle</span> Add New Expense
      </h3>
      
      {error && (
        <div className="bg-brand-coral/10 border border-brand-coral/20 text-red-700 p-2.5 rounded-xl text-xs mb-4 text-center">
          {error}
        </div>
      )}

      {isOverBudget && (
        <div className="bg-brand-coral/10 border border-brand-coral/20 text-red-700 p-2.5 rounded-xl text-xs mb-4 font-semibold text-center leading-normal">
          ⚠️ Budget Warning: This transaction will exceed your monthly limit for {category} by ${overspentAmount.toFixed(2)} (Limit: ${budgetLimit})!
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="mb-4 flex flex-col gap-1.5">
          <label htmlFor="title" className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Expense Name</label>
          <input
            id="title"
            type="text"
            className="w-full bg-[#f1f5f9] border border-transparent rounded-[12px] py-2.5 px-4 text-on-surface font-sans text-sm transition-all duration-200 focus:outline-none focus:bg-white focus:border-brand-teal"
            placeholder="e.g. Weekly Groceries"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="amount" className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Amount ($)</label>
            <input
              id="amount"
              type="number"
              step="0.01"
              min="0.01"
              className="w-full bg-[#f1f5f9] border border-transparent rounded-[12px] py-2.5 px-4 text-on-surface font-sans text-sm transition-all duration-200 focus:outline-none focus:bg-white focus:border-brand-teal"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="category" className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Category</label>
            <select
              id="category"
              className="w-full bg-[#f1f5f9] border border-transparent rounded-[12px] py-2.5 px-4 text-on-surface font-sans text-sm transition-all duration-200 focus:outline-none focus:bg-white focus:border-brand-teal"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat} className="bg-white text-on-surface">
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mb-5 flex flex-col gap-1.5">
          <label htmlFor="date" className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Date</label>
          <input
            id="date"
            type="date"
            className="w-full bg-[#f1f5f9] border border-transparent rounded-[12px] py-2.5 px-4 text-on-surface font-sans text-sm transition-all duration-200 focus:outline-none focus:bg-white focus:border-brand-teal"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        <button 
          type="submit" 
          className="w-full bg-primary text-on-primary font-bold text-sm py-3 px-6 rounded-full hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer shadow-md disabled:opacity-50"
          disabled={submitting}
        >
          {submitting ? 'Adding...' : 'Add Expense'}
        </button>
      </form>
    </div>
  );
}
