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
      <div className="empty-state">
        <div className="empty-icon">💸</div>
        <p>No expenses logged yet. Add your first expense to get started!</p>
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
    <div className="expense-list-container">
      {displayedExpenses.map((expense) => (
        <div key={expense.id} className="expense-item">
          <div className="expense-meta">
            <div className="category-icon" title={expense.category}>
              {CATEGORY_ICONS[expense.category] || '🏷️'}
            </div>
            <div className="expense-info">
              <span className="expense-title">{expense.title}</span>
              <span className="expense-date-cat">
                {expense.category} • {expense.date}
              </span>
            </div>
          </div>
          <div className="expense-right">
            <span className="expense-amount text-danger">
              -{formatCurrency(expense.amount)}
            </span>
            <button
              className="btn-delete"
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
