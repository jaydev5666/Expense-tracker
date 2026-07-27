import React, { useState, useEffect } from 'react';
import { useSettings } from '../hooks/useSettings';

export default function EditExpenseModal({ expense, onClose, onUpdate }) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [date, setDate] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { settings } = useSettings();
  const CATEGORIES = settings?.categories || ['Food', 'Utilities', 'Transportation', 'Entertainment', 'Work', 'Housing', 'Healthcare', 'Other'];

  useEffect(() => {
    if (expense) {
      setTitle(expense.title);
      setAmount(expense.amount.toString());
      setCategory(expense.category);
      setDate(expense.date);
    }
  }, [expense]);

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
      await onUpdate(expense.id, { title, amount: parseFloat(amount), category, date });
      onClose();
    } catch (err) {
      setError('Failed to update expense. Please try again.');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6 z-50 animate-fade-in">
      <div className="w-full max-w-[420px] glass-card rounded-[24px] p-6 shadow-2xl animate-scale-up">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-on-surface font-bold text-base font-heading flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px] text-brand-teal">edit</span> Edit Transaction
          </h3>
          <button 
            onClick={onClose} 
            className="text-on-surface-variant hover:text-brand-coral cursor-pointer p-1 rounded-md hover:bg-black/5 flex items-center"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {error && (
          <div className="bg-brand-coral/10 border border-brand-coral/20 text-red-700 p-2.5 rounded-xl text-xs mb-4 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-4 flex flex-col gap-1.5">
            <label htmlFor="edit-title" className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Expense Name</label>
            <input
              id="edit-title"
              type="text"
              className="w-full bg-[#f1f5f9] border border-transparent rounded-[12px] py-2.5 px-4 text-on-surface font-sans text-sm focus:outline-none focus:bg-white focus:border-brand-teal"
              placeholder="e.g. Weekly Groceries"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="edit-amount" className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Amount ($)</label>
              <input
                id="edit-amount"
                type="number"
                step="0.01;;"
                min="0.01"
                className="w-full bg-[#f1f5f9] border border-transparent rounded-[12px] py-2.5 px-4 text-on-surface font-sans text-sm focus:outline-none focus:bg-white focus:border-brand-teal"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="edit-category" className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Category</label>
              <select
                id="edit-category"
                className="w-full bg-[#f1f5f9] border border-transparent rounded-[12px] py-2.5 px-4 text-on-surface font-sans text-sm focus:outline-none focus:bg-white focus:border-brand-teal"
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

          <div className="mb-6 flex flex-col gap-1.5">
            <label htmlFor="edit-date" className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Date</label>
            <input
              id="edit-date"
              type="date"
              className="w-full bg-[#f1f5f9] border border-transparent rounded-[12px] py-2.5 px-4 text-on-surface font-sans text-sm focus:outline-none focus:bg-white focus:border-brand-teal"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="flex gap-3">
            <button 
              type="button"
              onClick={onClose}
              className="flex-1 bg-surface-container-high text-on-surface font-bold text-sm py-2.5 px-6 rounded-full hover:bg-outline-variant/30 active:scale-[0.98] transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="flex-1 bg-primary text-on-primary font-bold text-sm py-2.5 px-6 rounded-full hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer shadow-md disabled:opacity-50"
              disabled={submitting}
            >
              {submitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
