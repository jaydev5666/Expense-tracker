import React from 'react';

const CATEGORY_ICONS = {
  Food: '🍔',
  Utilities: '💡',
  Transportation: '🚗',
  Entertainment: '🎬',
  Work: '💼',
  Housing: '🏠',
  Healthcare: '🏥',
  Other: '🏷️'
};

export default function ExpenseList({ expenses, onDeleteExpense, limit }) {
  const displayedExpenses = limit ? expenses.slice(0, limit) : expenses;

  if (expenses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-6 text-center text-gray-400 gap-4">
        <div className="text-4xl opacity-50">💸</div>
        <p className="text-sm">No expenses logged yet. Add your first expense to get started!</p>
      </div>
    );
  }

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(val);
  };

  return (
    <div className="flex flex-col gap-3 max-h-[480px] overflow-y-auto pr-1">
      {displayedExpenses.map((expense) => (
        <div key={expense.id} className="bg-white/[0.02] border border-border-main rounded-xl p-4 flex justify-between items-center transition-all duration-200 hover:bg-white/[0.04] hover:border-white/12">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center text-xl bg-white/5" title={expense.category}>
              {CATEGORY_ICONS[expense.category] || '🏷️'}
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="font-semibold text-sm text-white">{expense.title}</span>
              <span className="text-xs text-gray-400">
                {expense.category} • {expense.date}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="font-heading font-bold text-base text-brand-danger">
              -{formatCurrency(expense.amount)}
            </span>
            <button
              className="bg-transparent border-none text-gray-400 cursor-pointer p-1.5 rounded-md transition-all duration-200 hover:text-brand-danger hover:bg-brand-danger/10 flex items-center"
              onClick={() => onDeleteExpense(expense.id)}
              title="Delete Expense"
            >
              🗑️
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
