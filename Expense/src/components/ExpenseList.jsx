import React from 'react';
import { useSettings } from '../hooks/useSettings';

const CATEGORY_SYMBOLS = {
  Food: 'restaurant',
  Utilities: 'lightbulb',
  Transportation: 'directions_car',
  Entertainment: 'movie',
  Work: 'work',
  Housing: 'home',
  Healthcare: 'medical_services',
  Other: 'label'
};

const CATEGORY_COLOR_CLASSES = {
  Food: 'bg-brand-purple/10 text-brand-purple',
  Utilities: 'bg-brand-teal/10 text-brand-teal',
  Transportation: 'bg-brand-purple/10 text-brand-purple',
  Entertainment: 'bg-brand-purple/10 text-brand-purple',
  Work: 'bg-brand-teal/10 text-brand-teal',
  Housing: 'bg-brand-purple/10 text-brand-purple',
  Healthcare: 'bg-brand-teal/10 text-brand-teal',
  Other: 'bg-brand-teal/10 text-brand-teal'
};

export default function ExpenseList({ expenses, onDeleteExpense, onEditExpense, limit }) {
  const displayedExpenses = limit ? expenses.slice(0, limit) : expenses;
  const { settings } = useSettings();
  const currencyCode = settings?.currency || 'USD';

  if (expenses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-6 text-center text-on-surface-variant gap-4">
        <div className="text-4xl opacity-50">💸</div>
        <p className="text-sm">No transactions logged yet. Add your first transaction to get started!</p>
      </div>
    );
  }

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencyCode
    }).format(val);
  };

  return (
    <div className="space-y-4 flex-1 overflow-y-auto pr-2 max-h-[600px] transaction-scroll">
      {displayedExpenses.map((expense) => {
        const symbol = CATEGORY_SYMBOLS[expense.category] || 'label';
        const colorClass = CATEGORY_COLOR_CLASSES[expense.category] || 'bg-brand-teal/10 text-brand-teal';
        
        return (
          <div 
            key={expense.id} 
            className="flex items-center gap-4 group cursor-pointer p-2 hover:bg-surface-container-low rounded-xl transition-all"
          >
            <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${colorClass}`}>
              <span className="material-symbols-outlined">{symbol}</span>
            </div>
            
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-bold text-on-surface truncate">{expense.title}</p>
              <p className="text-xs text-on-surface-variant truncate">
                {expense.category} • {expense.date}
              </p>
            </div>
            
            <div className="flex items-center gap-2 shrink-0">
              <p className="text-sm font-bold text-brand-coral mr-1">
                -{formatCurrency(expense.amount)}
              </p>
              
              {onEditExpense && (
                <button
                  className="text-on-surface-variant/50 hover:text-brand-teal cursor-pointer p-1 rounded-md transition-all duration-200 hover:bg-black/5 flex items-center"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEditExpense(expense);
                  }}
                  title="Edit Transaction"
                >
                  <span className="material-symbols-outlined text-[18px]">edit</span>
                </button>
              )}

              <button
                className="text-on-surface-variant/50 hover:text-brand-coral cursor-pointer p-1 rounded-md transition-all duration-200 hover:bg-black/5 flex items-center"
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteExpense(expense.id);
                }}
                title="Delete Transaction"
              >
                <span className="material-symbols-outlined text-[18px]">delete</span>
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
