import React, { useState } from 'react';
import { useExpenses } from '../hooks/useExpenses';
import ExpenseList from '../components/ExpenseList';
import EditExpenseModal from '../components/EditExpenseModal';
import { useSettings } from '../hooks/useSettings';

export default function AllExpenses() {
  const { expenses, loading, updateExpense, deleteExpense } = useExpenses();
  const { settings } = useSettings();
  const [filterCategory, setFilterCategory] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [editingExpense, setEditingExpense] = useState(null);

  const categories = ['All', ...(settings?.categories || ['Food', 'Utilities', 'Transportation', 'Entertainment', 'Work', 'Housing', 'Healthcare', 'Other'])];

  const filteredExpenses = expenses
    .filter(exp => filterCategory === 'All' ? true : exp.category === filterCategory)
    .filter(exp => {
      if (startDate && exp.date < startDate) return false;
      if (endDate && exp.date > endDate) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.date) - new Date(a.date);
      if (sortBy === 'oldest') return new Date(a.date) - new Date(b.date);
      if (sortBy === 'highest') return b.amount - a.amount;
      if (sortBy === 'lowest') return a.amount - b.amount;
      return 0;
    });

  const totalFiltered = filteredExpenses.reduce((acc, curr) => acc + curr.amount, 0);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: settings?.currency || 'USD'
    }).format(val);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-on-surface">All Expenses</h1>
          <p className="text-on-surface-variant text-sm mt-1">Detailed transaction history and statement filters</p>
        </div>
        
        <div className="flex items-center gap-4 bg-surface px-5 py-3 rounded-2xl border border-outline-variant/30 shadow-md">
          <span className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Total View:</span>
          <span className="font-heading font-extrabold text-lg text-brand-coral">
            -{formatCurrency(totalFiltered)}
          </span>
        </div>
      </div>

      {/* Filter and Sort bar */}
      <div className="glass-card p-5 rounded-[16px] shadow-[0px_4px_20px_rgba(15,23,42,0.05)]">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
          <div className="flex flex-col gap-1.5 w-full">
            <label htmlFor="filter-cat" className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">Category Filter</label>
            <select
              id="filter-cat"
              className="w-full bg-[#f1f5f9] border border-transparent rounded-[12px] py-2 px-3 text-on-surface font-sans text-sm transition-all duration-200 focus:outline-none focus:bg-white focus:border-brand-teal"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              {categories.map(cat => (
                <option key={cat} value={cat} className="bg-white text-on-surface">{cat}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5 w-full">
            <label htmlFor="sort-by" className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">Sort By</label>
            <select
              id="sort-by"
              className="w-full bg-[#f1f5f9] border border-transparent rounded-[12px] py-2 px-3 text-on-surface font-sans text-sm transition-all duration-200 focus:outline-none focus:bg-white focus:border-brand-teal"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="newest" className="bg-white text-on-surface">Newest Date</option>
              <option value="oldest" className="bg-white text-on-surface">Oldest Date</option>
              <option value="highest" className="bg-white text-on-surface">Amount: High to Low</option>
              <option value="lowest" className="bg-white text-on-surface">Amount: Low to High</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5 w-full">
            <label htmlFor="filter-start-date" className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">Start Date</label>
            <input
              id="filter-start-date"
              type="date"
              className="w-full bg-[#f1f5f9] border border-transparent rounded-[12px] py-2 px-3 text-on-surface font-sans text-sm focus:outline-none focus:bg-white focus:border-brand-teal"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5 w-full">
            <label htmlFor="filter-end-date" className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">End Date</label>
            <input
              id="filter-end-date"
              type="date"
              className="w-full bg-[#f1f5f9] border border-transparent rounded-[12px] py-2 px-3 text-on-surface font-sans text-sm focus:outline-none focus:bg-white focus:border-brand-teal"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Expense List display */}
      <div className="glass-card p-5 rounded-[16px] shadow-[0px_4px_20px_rgba(15,23,42,0.05)]">
        {loading ? (
          <div className="text-center py-12 text-gray-400 text-sm">
            <div className="w-6 h-6 border-2 border-brand-primary border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
            Loading ledger...
          </div>
        ) : (
          <ExpenseList 
            expenses={filteredExpenses} 
            onDeleteExpense={deleteExpense} 
            onEditExpense={setEditingExpense}
          />
        )}
      </div>

      {editingExpense && (
        <EditExpenseModal 
          expense={editingExpense} 
          onClose={() => setEditingExpense(null)} 
          onUpdate={updateExpense} 
        />
      )}
    </div>
  );
}
