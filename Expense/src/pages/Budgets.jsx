import React, { useState, useEffect } from 'react';
import { useExpenses } from '../hooks/useExpenses';
import { useBudgets } from '../hooks/useBudgets';
import { useSettings } from '../hooks/useSettings';

export default function Budgets() {
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().substring(0, 7)); // YYYY-MM
  const { expenses, loading: loadingExpenses } = useExpenses();
  const { budgets, loading: loadingBudgets, setBudget } = useBudgets(selectedMonth);
  const { settings } = useSettings();

  const CATEGORIES = settings?.categories || ['Food', 'Utilities', 'Transportation', 'Entertainment', 'Work', 'Housing', 'Healthcare', 'Other'];

  const [inputCategory, setInputCategory] = useState('Food');
  const [inputLimit, setInputLimit] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (CATEGORIES.length > 0 && !CATEGORIES.includes(inputCategory)) {
      setInputCategory(CATEGORIES[0]);
    }
  }, [CATEGORIES, inputCategory]);

  // Sum current month's expenses by category
  const getExpensesByCategory = () => {
    return expenses
      .filter(exp => exp.date.startsWith(selectedMonth))
      .reduce((acc, curr) => {
        acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
        return acc;
      }, {});
  };

  const expensesByCategory = getExpensesByCategory();

  const handleSetBudget = async (e) => {
    e.preventDefault();
    if (!inputLimit) {
      setError('Please enter a budget limit.');
      return;
    }
    if (isNaN(inputLimit) || parseFloat(inputLimit) < 0) {
      setError('Please enter a valid positive number.');
      return;
    }

    try {
      setError('');
      setSuccess('');
      setSubmitting(true);
      await setBudget(inputCategory, parseFloat(inputLimit));
      setSuccess(`Successfully updated the budget for ${inputCategory}!`);
      setInputLimit('');
    } catch (err) {
      setError(err.message || 'Failed to update budget.');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: settings?.currency || 'USD'
    }).format(val);
  };

  const getLimitForCategory = (catName) => {
    const b = budgets.find(b => b.category === catName);
    return b ? b.limitAmount : 0;
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-on-surface">Category Budgets</h1>
          <p className="text-on-surface-variant text-sm mt-1">Set monthly category limits and track your allocations</p>
        </div>
        
        {/* Month Selector */}
        <div className="flex items-center gap-3 bg-surface px-4 py-2 rounded-2xl border border-outline-variant/30 shadow-md">
          <label htmlFor="budget-month-select" className="text-xs font-bold uppercase tracking-wider text-on-surface-variant shrink-0">Active Month:</label>
          <input
            id="budget-month-select"
            type="month"
            className="bg-[#f1f5f9] border border-transparent rounded-lg py-1.5 px-3 text-on-surface font-sans text-sm focus:outline-none focus:bg-white focus:border-brand-teal"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side: Category Limits & Usage List (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="glass-card p-6 rounded-[16px] shadow-[0px_4px_20px_rgba(15,23,42,0.05)]">
            <h3 className="text-on-surface font-bold mb-6 text-base font-heading flex items-center gap-2">
              <span className="material-symbols-outlined text-brand-purple">account_balance_wallet</span>
              Allocations & Usage for {selectedMonth}
            </h3>

            {loadingExpenses || loadingBudgets ? (
              <div className="text-center py-12 text-gray-400 text-sm">
                <div className="w-6 h-6 border-2 border-brand-primary border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                Loading allocations...
              </div>
            ) : (
              <div className="space-y-6">
                {CATEGORIES.map(cat => {
                  const spent = expensesByCategory[cat] || 0;
                  const limit = getLimitForCategory(cat);
                  const hasBudget = limit > 0;
                  const isOverspent = spent > limit;
                  const overspentBy = spent - limit;
                  const percentage = hasBudget ? Math.min(100, Math.round((spent / limit) * 100)) : 0;

                  return (
                    <div key={cat} className="space-y-2 border-b border-outline-variant/20 pb-4 last:border-b-0 last:pb-0">
                      <div className="flex justify-between items-center text-sm font-semibold">
                        <span className="text-on-surface font-bold text-base">{cat}</span>
                        <div className="text-right shrink-0">
                          <span className="text-on-surface">{formatCurrency(spent)}</span>
                          <span className="text-on-surface-variant opacity-70"> of </span>
                          <span className="text-brand-purple">
                            {hasBudget ? formatCurrency(limit) : 'No Limit'}
                          </span>
                        </div>
                      </div>

                      {hasBudget ? (
                        <div className="space-y-1.5">
                          <div className="h-2 w-full bg-surface-container-highest rounded-full overflow-hidden">
                            <div 
                              className={`h-full transition-all duration-300 ${isOverspent ? 'bg-brand-coral' : 'bg-brand-teal'}`}
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-on-surface-variant font-medium">{percentage}% Allocated</span>
                            {isOverspent ? (
                              <span className="text-brand-coral font-bold flex items-center gap-1 shrink-0">
                                ⚠️ Overspent by {formatCurrency(overspentBy)}
                              </span>
                            ) : (
                              <span className="text-brand-teal font-semibold shrink-0">
                                {formatCurrency(limit - spent)} remaining
                              </span>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="text-xs text-on-surface-variant font-medium italic opacity-75">
                          No category budget limit set for this month.
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Set Budget Form (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="glass-card p-6 rounded-[16px] shadow-[0px_4px_20px_rgba(15,23,42,0.05)]">
            <h3 className="text-on-surface font-bold mb-4 text-base font-heading flex items-center gap-2">
              <span className="material-symbols-outlined text-brand-teal">settings</span>
              Set Category Limit
            </h3>

            {error && (
              <div className="bg-brand-coral/10 border border-brand-coral/20 text-red-700 p-2.5 rounded-xl text-xs mb-4 text-center">
                {error}
              </div>
            )}
            
            {success && (
              <div className="bg-brand-teal/10 border border-brand-teal/20 text-emerald-700 p-2.5 rounded-xl text-xs mb-4 text-center">
                {success}
              </div>
            )}

            <form onSubmit={handleSetBudget} className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="budget-category-select" className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Select Category</label>
                <select
                  id="budget-category-select"
                  className="w-full bg-[#f1f5f9] border border-transparent rounded-[12px] py-2.5 px-4 text-on-surface font-sans text-sm focus:outline-none focus:bg-white focus:border-brand-teal"
                  value={inputCategory}
                  onChange={(e) => setInputCategory(e.target.value)}
                  required
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="budget-limit-input" className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Monthly Limit ($)</label>
                <input
                  id="budget-limit-input"
                  type="number"
                  step="1"
                  min="0"
                  className="w-full bg-[#f1f5f9] border border-transparent rounded-[12px] py-2.5 px-4 text-on-surface font-sans text-sm focus:outline-none focus:bg-white focus:border-brand-teal"
                  placeholder="e.g. 500"
                  value={inputLimit}
                  onChange={(e) => setInputLimit(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-primary text-on-primary font-bold text-sm py-3 px-6 rounded-full hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer shadow-md disabled:opacity-50"
              >
                {submitting ? 'Setting Limit...' : 'Set Budget Limit'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
