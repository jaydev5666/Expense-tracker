import React, { useState } from 'react';
import { useExpenses } from '../hooks/useExpenses';
import ExpenseList from '../components/ExpenseList';

export default function AllExpenses() {
  const { expenses, loading, deleteExpense } = useExpenses();
  const [filterCategory, setFilterCategory] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  const categories = ['All', 'Food', 'Utilities', 'Transportation', 'Entertainment', 'Work', 'Housing', 'Healthcare', 'Other'];

  const filteredExpenses = expenses
    .filter(exp => filterCategory === 'All' ? true : exp.category === filterCategory)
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
      currency: 'USD'
    }).format(val);
  };

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="font-heading text-3xl font-bold text-white">All Expenses</h1>
          <p className="text-gray-400 text-sm mt-1">Detailed transaction history and statement filters</p>
        </div>
        
        <div className="flex items-center gap-4 bg-card-bg px-5 py-3 rounded-2xl border border-border-main shadow-lg">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Total View:</span>
          <span className="font-heading font-extrabold text-xl text-white">
            {formatCurrency(totalFiltered)}
          </span>
        </div>
      </div>

      {/* Filter and Sort bar */}
      <div className="bg-card-bg backdrop-blur-md border border-border-main rounded-2xl p-5 shadow-2xl transition-all duration-300 hover:border-brand-primary/30 mb-8">
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto sm:flex-1">
            <div className="flex flex-col gap-1.5 flex-1">
              <label htmlFor="filter-cat" className="text-xs font-semibold uppercase tracking-wider text-gray-400">Category Filter</label>
              <select
                id="filter-cat"
                className="w-full bg-white/3 border border-border-main rounded-lg py-2 px-3 text-white font-sans text-sm transition-all duration-200 focus:outline-none focus:border-brand-primary focus:bg-white/6"
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
              >
                {categories.map(cat => (
                  <option key={cat} value={cat} className="bg-sidebar-bg text-white">{cat}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5 flex-1">
              <label htmlFor="sort-by" className="text-xs font-semibold uppercase tracking-wider text-gray-400">Sort By</label>
              <select
                id="sort-by"
                className="w-full bg-white/3 border border-border-main rounded-lg py-2 px-3 text-white font-sans text-sm transition-all duration-200 focus:outline-none focus:border-brand-primary focus:bg-white/6"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest" className="bg-sidebar-bg text-white">Newest Date</option>
                <option value="oldest" className="bg-sidebar-bg text-white">Oldest Date</option>
                <option value="highest" className="bg-sidebar-bg text-white">Amount: High to Low</option>
                <option value="lowest" className="bg-sidebar-bg text-white">Amount: Low to High</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Expense List display */}
      <div className="bg-card-bg backdrop-blur-md border border-border-main rounded-2xl p-6 shadow-2xl transition-all duration-300 hover:border-brand-primary/30">
        {loading ? (
          <div className="text-center py-12 text-gray-400 text-sm">
            <div className="w-6 h-6 border-2 border-brand-primary border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
            Loading ledger...
          </div>
        ) : (
          <ExpenseList expenses={filteredExpenses} onDeleteExpense={deleteExpense} />
        )}
      </div>
    </div>
  );
}
