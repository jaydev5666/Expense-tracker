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
      <div className="header-container" style={{ marginBottom: '2rem' }}>
        <div>
          <h1 className="page-title">All Expenses</h1>
          <p className="page-subtitle">Detailed transaction history and statement filters</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'var(--bg-card)', padding: '0.5rem 1rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total View:</span>
          <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '1.25rem', color: 'white' }}>
            {formatCurrency(totalFiltered)}
          </span>
        </div>
      </div>

      {/* Filter and Sort bar */}
      <div className="card" style={{ marginBottom: '2rem', padding: '1.25rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: '1rem', flex: 1, minWidth: '280px' }}>
            <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
              <label htmlFor="filter-cat" style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Category Filter</label>
              <select
                id="filter-cat"
                className="form-control"
                style={{ padding: '0.5rem 0.75rem' }}
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
              <label htmlFor="sort-by" style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Sort By</label>
              <select
                id="sort-by"
                className="form-control"
                style={{ padding: '0.5rem 0.75rem' }}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Newest Date</option>
                <option value="oldest">Oldest Date</option>
                <option value="highest">Amount: High to Low</option>
                <option value="lowest">Amount: Low to High</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Expense List display */}
      <div className="card">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#9ca3af' }}>Loading expenses...</div>
        ) : (
          <ExpenseList expenses={filteredExpenses} onDeleteExpense={deleteExpense} />
        )}
      </div>
    </div>
  );
}
