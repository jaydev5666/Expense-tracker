import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { useExpenses } from '../hooks/useExpenses';
import { useAuth } from '../hooks/useAuth';
import ExpenseForm from '../components/ExpenseForm';
import ExpenseList from '../components/ExpenseList';

// Register ChartJS elements
ChartJS.register(ArcElement, Tooltip, Legend);

export default function Dashboard() {
  const { currentUser } = useAuth();
  const { expenses, loading, addExpense, deleteExpense } = useExpenses();

  // Calculate stats
  const totalSpent = expenses.reduce((acc, curr) => acc + curr.amount, 0);
  
  const currentMonth = new Date().toISOString().substring(0, 7); // YYYY-MM
  const thisMonthSpent = expenses
    .filter(exp => exp.date.startsWith(currentMonth))
    .reduce((acc, curr) => acc + curr.amount, 0);

  const maxExpense = expenses.length > 0 
    ? Math.max(...expenses.map(e => e.amount)) 
    : 0;

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(val);
  };

  // Group by category for Doughnut Chart
  const categoryTotals = expenses.reduce((acc, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
    return acc;
  }, {});

  const chartData = {
    labels: Object.keys(categoryTotals),
    datasets: [
      {
        data: Object.values(categoryTotals),
        backgroundColor: [
          '#8b5cf6', // Violet
          '#10b981', // Emerald Green
          '#3b82f6', // Blue
          '#f59e0b', // Amber
          '#ec4899', // Pink
          '#ef4444', // Red
          '#06b6d4', // Cyan
          '#6b7280'  // Gray
        ],
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#f3f4f6',
          font: {
            family: 'Inter',
            size: 11
          },
          padding: 15
        }
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            let label = context.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed !== null) {
              label += formatCurrency(context.parsed);
            }
            return label;
          }
        }
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="font-heading text-3xl font-bold text-white">Welcome back, {currentUser?.displayName || 'User'}</h1>
          <p className="text-gray-400 text-sm mt-1">Here is your financial status overview</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-card-bg backdrop-blur-md border border-border-main rounded-2xl p-6 shadow-2xl transition-all duration-300 hover:border-brand-primary/30">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Total Spending</h4>
          <div className="font-heading text-3xl font-bold text-white">{formatCurrency(totalSpent)}</div>
          <div className="text-xs text-gray-400 mt-2">
            All-time logged expenses
          </div>
        </div>

        <div className="bg-card-bg backdrop-blur-md border border-border-main rounded-2xl p-6 shadow-2xl transition-all duration-300 hover:border-brand-primary/30">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">This Month</h4>
          <div className="font-heading text-3xl font-bold text-white">{formatCurrency(thisMonthSpent)}</div>
          <div className="text-xs text-gray-400 mt-2">
            Spending in current calendar month
          </div>
        </div>

        <div className="bg-card-bg backdrop-blur-md border border-border-main rounded-2xl p-6 shadow-2xl transition-all duration-300 hover:border-brand-primary/30">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Largest Single Expense</h4>
          <div className="font-heading text-3xl font-bold text-white">{formatCurrency(maxExpense)}</div>
          <div className="text-xs text-brand-danger mt-2 flex items-center gap-1 font-medium">
            ⚠️ Peak transaction value
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-8 items-start">
        {/* Left Side: Form and Recent Expenses */}
        <div className="flex flex-col gap-8">
          <ExpenseForm onAddExpense={addExpense} />
          
          <div className="bg-card-bg backdrop-blur-md border border-border-main rounded-2xl p-6 shadow-2xl transition-all duration-300 hover:border-brand-primary/30">
            <h3 className="text-white font-semibold mb-5 text-lg font-heading flex items-center gap-2">
              <span>⏰</span> Recent Expenses
            </h3>
            {loading ? (
              <div className="text-center py-8 text-gray-400 text-sm">
                <div className="w-6 h-6 border-2 border-brand-primary border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                Loading recent logs...
              </div>
            ) : (
              <ExpenseList expenses={expenses} onDeleteExpense={deleteExpense} limit={5} />
            )}
          </div>
        </div>

        {/* Right Side: Chart breakdown */}
        <div className="bg-card-bg backdrop-blur-md border border-border-main rounded-2xl p-6 shadow-2xl transition-all duration-300 hover:border-brand-primary/30 flex flex-col min-h-[380px] h-full">
          <h3 className="text-white font-semibold mb-6 text-lg font-heading flex items-center gap-2">
            <span>📊</span> Category Breakdown
          </h3>
          <div className="flex-1 min-h-[300px] relative flex items-center justify-center">
            {expenses.length === 0 ? (
              <div className="text-gray-400 text-sm text-center">
                Add expenses to see category breakdown chart.
              </div>
            ) : (
              <div className="w-full h-full max-h-[320px]">
                <Doughnut data={chartData} options={chartOptions} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
