import React, { useState } from 'react';

const CATEGORIES = ['Food', 'Utilities', 'Transportation', 'Entertainment', 'Work', 'Housing', 'Healthcare', 'Other'];

export default function ExpenseForm({ onAddExpense }) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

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
    <div className="bg-card-bg backdrop-blur-md border border-border-main rounded-2xl p-6 shadow-2xl transition-all duration-300 hover:border-brand-primary/30">
      <h3 className="text-white font-semibold mb-5 text-lg font-heading flex items-center gap-2">
        <span>➕</span> Add New Expense
      </h3>
      
      {error && (
        <div className="bg-brand-danger/10 border border-brand-danger/20 text-red-300 p-3 rounded-lg text-sm mb-5 text-center">
          {error}
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="mb-4 flex flex-col gap-1.5">
          <label htmlFor="title" className="text-sm font-medium text-gray-200">Expense Name</label>
          <input
            id="title"
            type="text"
            className="w-full bg-white/3 border border-border-main rounded-lg py-2.5 px-4 text-white font-sans text-sm transition-all duration-200 focus:outline-none focus:border-brand-primary focus:ring-3 focus:ring-brand-primary-glow focus:bg-white/6"
            placeholder="e.g. Weekly Groceries"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="amount" className="text-sm font-medium text-gray-200">Amount ($)</label>
            <input
              id="amount"
              type="number"
              step="0.01"
              min="0.01"
              className="w-full bg-white/3 border border-border-main rounded-lg py-2.5 px-4 text-white font-sans text-sm transition-all duration-200 focus:outline-none focus:border-brand-primary focus:ring-3 focus:ring-brand-primary-glow focus:bg-white/6"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="category" className="text-sm font-medium text-gray-200">Category</label>
            <select
              id="category"
              className="w-full bg-white/3 border border-border-main rounded-lg py-2.5 px-4 text-white font-sans text-sm transition-all duration-200 focus:outline-none focus:border-brand-primary focus:ring-3 focus:ring-brand-primary-glow focus:bg-white/6"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat} className="bg-sidebar-bg text-white">
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mb-5 flex flex-col gap-1.5">
          <label htmlFor="date" className="text-sm font-medium text-gray-200">Date</label>
          <input
            id="date"
            type="date"
            className="w-full bg-white/3 border border-border-main rounded-lg py-2.5 px-4 text-white font-sans text-sm transition-all duration-200 focus:outline-none focus:border-brand-primary focus:ring-3 focus:ring-brand-primary-glow focus:bg-white/6"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        <button 
          type="submit" 
          className="w-full bg-brand-primary text-white font-sans font-semibold text-sm py-2.5 px-6 rounded-lg transition-all duration-200 shadow-[0_4px_14px_rgba(139,92,246,0.35)] hover:bg-brand-primary-hover hover:-translate-y-px hover:shadow-[0_6px_20px_rgba(139,92,246,0.35)] active:translate-y-0 disabled:opacity-50"
          disabled={submitting}
        >
          {submitting ? 'Adding...' : 'Add Expense'}
        </button>
      </form>
    </div>
  );
}
