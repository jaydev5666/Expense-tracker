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
      <div className="header-container">
        <div>
          <h1 className="page-title">Welcome back, {currentUser?.displayName || 'User'}</h1>
          <p className="page-subtitle">Here is your financial status overview</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="dashboard-grid">
        <div className="card">
          <h4 className="card-title">Total Spending</h4>
          <div className="card-value">{formatCurrency(totalSpent)}</div>
          <div className="card-desc">
            All-time logged expenses
          </div>
        </div>

        <div className="card">
          <h4 className="card-title">This Month</h4>
          <div className="card-value">{formatCurrency(thisMonthSpent)}</div>
          <div className="card-desc">
            Spending in current calendar month
          </div>
        </div>

        <div className="card">
          <h4 className="card-title">Largest Single Expense</h4>
          <div className="card-value">{formatCurrency(maxExpense)}</div>
          <div className="card-desc text-danger">
            ⚠️ Peak transaction value
          </div>
        </div>
      </div>

      <div className="visuals-container">
        {/* Left Side: Form and Recent Expenses */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <ExpenseForm onAddExpense={addExpense} />
          
          <div className="card">
            <h3 className="card-title" style={{ color: 'white', marginBottom: '1.25rem', fontSize: '1.1rem' }}>
              ⏰ Recent Expenses
            </h3>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: '#9ca3af' }}>Loading...</div>
            ) : (
              <ExpenseList expenses={expenses} onDeleteExpense={deleteExpense} limit={5} />
            )}
          </div>
        </div>

        {/* Right Side: Chart breakdown */}
        <div className="card chart-card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
          <h3 className="card-title" style={{ color: 'white', marginBottom: '1.5rem', fontSize: '1.1rem' }}>
            📊 Category Breakdown
          </h3>
          <div style={{ flex: 1, minHeight: '300px', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {expenses.length === 0 ? (
              <div style={{ color: '#9ca3af', textAlign: 'center' }}>
                Add expenses to see category breakdown chart.
              </div>
            ) : (
              <div style={{ width: '100%', height: '100%', maxMaxHeight: '320px' }}>
                <Doughnut data={chartData} options={chartOptions} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
