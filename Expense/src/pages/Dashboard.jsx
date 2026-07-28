import React from 'react';
import { Link } from 'react-router-dom';
import { Doughnut, Bar } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
import { useExpenses } from '../hooks/useExpenses';
import ExpenseForm from '../components/ExpenseForm';
import ExpenseList from '../components/ExpenseList';

import EditExpenseModal from '../components/EditExpenseModal';
import { useSettings } from '../hooks/useSettings';

// Register ChartJS elements
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

export default function Dashboard() {
  const { expenses, loading, addExpense, updateExpense, deleteExpense } = useExpenses();
  const [editingExpense, setEditingExpense] = React.useState(null);
  const { settings } = useSettings();
  const currencyCode = settings?.currency || 'USD';

  // 1. Calculations for dynamic budget & stats
  const totalSpent = expenses.reduce((acc, curr) => acc + curr.amount, 0);
  
  // Starting ledger balance is $15,000. Balance is dynamic
  const totalBalance = Math.max(0, 15000 - totalSpent);

  const currentMonthStr = new Date().toISOString().substring(0, 7); // YYYY-MM
  const thisMonthSpent = expenses
    .filter(exp => exp.date.startsWith(currentMonthStr))
    .reduce((acc, curr) => acc + curr.amount, 0);

  // Get last month's spending dynamically
  const getLastMonthPrefix = () => {
    const d = new Date();
    d.setMonth(d.getMonth() - 1);
    return d.toISOString().substring(0, 7);
  };
  const lastMonthPrefix = getLastMonthPrefix();
  const lastMonthSpent = expenses
    .filter(exp => exp.date.startsWith(lastMonthPrefix))
    .reduce((acc, curr) => acc + curr.amount, 0);

  const getTrendPercent = () => {
    if (lastMonthSpent === 0) return null;
    const diff = ((thisMonthSpent - lastMonthSpent) / lastMonthSpent) * 100;
    return Math.round(diff);
  };
  const trendPercent = getTrendPercent();

  // Set monthly budget limit to $4,000.
  const monthlyBudget = 4000;
  const remainingBudget = Math.max(0, monthlyBudget - thisMonthSpent);
  const budgetUsedPercentage = Math.min(100, Math.round((thisMonthSpent / monthlyBudget) * 100));

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencyCode
    }).format(val);
  };

  // 2. Spending by Category Data (Doughnut Chart)
  // Group all user logged expenses
  const categoryTotals = expenses.reduce((acc, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
    return acc;
  }, {});

  // If no expenses, supply mock categories just for UI preview matching
  const hasExpenses = expenses.length > 0;
  const donutLabels = hasExpenses ? Object.keys(categoryTotals) : ['Rent', 'Food', 'Entertainment', 'Travel'];
  const donutValues = hasExpenses ? Object.values(categoryTotals) : [1200, 750, 450, 600];

  const donutData = {
    labels: donutLabels,
    datasets: [
      {
        data: donutValues,
        backgroundColor: [
          '#006b5f', // Brand Teal
          '#ac59fb', // Brand Purple
          '#ff6b6b', // Brand Coral
          '#bec6e0', // Slate blue
          '#e0e3e5', // Muted Gray
          '#0f172a'  // Deep Navy
        ],
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.6)',
      },
    ],
  };

  const donutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            let label = context.label || '';
            if (label) label += ': ';
            if (context.parsed !== null) label += formatCurrency(context.parsed);
            return label;
          }
        }
      }
    },
    cutout: '65%'
  };

  // 3. Monthly Spend Trends Data (Bar Chart)
  const getMonthlyTrendData = () => {
    const months = [];
    const totals = [];
    
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const monthKey = d.toISOString().substring(0, 7); // YYYY-MM
      const monthLabel = d.toLocaleString('en-US', { month: 'short' }).toUpperCase(); // e.g. "JAN"
      
      const monthlySum = expenses
        .filter(exp => exp.date.startsWith(monthKey))
        .reduce((sum, exp) => sum + exp.amount, 0);
        
      months.push(monthLabel);
      totals.push(monthlySum);
    }
    
    return { months, totals };
  };

  const trend = getMonthlyTrendData();

  const barData = {
    labels: trend.months,
    datasets: [
      {
        label: 'Monthly Spending',
        data: trend.totals,
        backgroundColor: '#ff6b6b', // Brand Coral
        borderRadius: 4,
      }
    ]
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      x: {
        grid: {
          display: false
        },
        ticks: {
          color: '#45464d',
          font: {
            family: 'Inter',
            size: 10,
            weight: '700'
          }
        }
      },
      y: {
        border: {
          dash: [4, 4]
        },
        grid: {
          color: '#e6e8ea'
        },
        ticks: {
          color: '#45464d',
          font: {
            family: 'Inter',
            size: 10
          }
        }
      }
    }
  };

  return (
    <div className="space-y-8">
      {/* Summary Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Balance */}
        <div className="glass-card p-5 rounded-[16px] shadow-[0px_4px_20px_rgba(15,23,42,0.05)] relative overflow-hidden group">
          <div className="flex justify-between items-start mb-4">
            <p className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Total Balance</p>
            <span className="material-symbols-outlined text-brand-teal" style={{ fontVariationSettings: "'FILL' 1" }}>account_balance</span>
          </div>
          <div className="flex items-end gap-2">
            <h3 className="text-2xl md:text-3xl font-extrabold text-on-surface font-heading">{formatCurrency(totalBalance)}</h3>
            <div className="flex items-center text-brand-teal mb-1 shrink-0">
              <span className="material-symbols-outlined text-[16px]">trending_up</span>
              <span className="text-xs font-bold">+2.4%</span>
            </div>
          </div>
          <div className="mt-4 h-1 w-full bg-surface-container-highest rounded-full overflow-hidden">
            <div className="h-full bg-brand-teal" style={{ width: '66.6%' }}></div>
          </div>
        </div>

        {/* Monthly Spend */}
        <div className="glass-card p-5 rounded-[16px] shadow-[0px_4px_20px_rgba(15,23,42,0.05)]">
          <div className="flex justify-between items-start mb-4">
            <p className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Monthly Spend</p>
            <span className="material-symbols-outlined text-brand-coral" style={{ fontVariationSettings: "'FILL' 1" }}>payments</span>
          </div>
          <div className="flex items-end gap-2">
            <h3 className="text-2xl md:text-3xl font-extrabold text-on-surface font-heading">{formatCurrency(thisMonthSpent)}</h3>
            {trendPercent !== null && (
              <div className={`flex items-center mb-1 shrink-0 ${trendPercent > 0 ? 'text-brand-coral' : 'text-brand-teal'}`}>
                <span className="material-symbols-outlined text-[16px]">
                  {trendPercent > 0 ? 'trending_up' : 'trending_down'}
                </span>
                <span className="text-xs font-bold">{trendPercent > 0 ? `+${trendPercent}` : trendPercent}%</span>
              </div>
            )}
          </div>
          <p className="text-[11px] text-on-surface-variant mt-4 font-medium">Compared to {formatCurrency(lastMonthSpent)} last month</p>
        </div>

        {/* Remaining Budget */}
        <div className="glass-card p-5 rounded-[16px] shadow-[0px_4px_20px_rgba(15,23,42,0.05)]">
          <div className="flex justify-between items-start mb-4">
            <p className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Remaining Budget</p>
            <span className="material-symbols-outlined text-brand-purple" style={{ fontVariationSettings: "'FILL' 1" }}>pie_chart</span>
          </div>
          <div className="flex items-end gap-2">
            <h3 className="text-2xl md:text-3xl font-extrabold text-on-surface font-heading">{formatCurrency(remainingBudget)}</h3>
            <div className="flex items-center text-on-surface-variant/50 mb-1 shrink-0">
              <span className="text-xs font-bold">{budgetUsedPercentage}% used</span>
            </div>
          </div>
          <div className="mt-4 h-1.5 w-full bg-surface-container-highest rounded-full overflow-hidden">
            <div className="h-full bg-brand-purple" style={{ width: `${budgetUsedPercentage}%` }}></div>
          </div>
        </div>
      </div>

      {/* Analytics & Transactions Bento Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Analytics (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Spending by Category & Income Bar Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Donut Chart Card */}
            <div className="glass-card p-5 rounded-[16px] shadow-[0px_4px_20px_rgba(15,23,42,0.05)] flex flex-col items-center justify-center">
              <h4 className="text-xs font-bold uppercase tracking-wider text-on-surface-variant self-start mb-4">Spending by Category</h4>
              <div className="relative w-44 h-44 flex items-center justify-center">
                <Doughnut data={donutData} options={donutOptions} />
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-xl font-bold text-on-surface leading-none">
                    {formatCurrency(totalSpent || 3120.50)}
                  </span>
                  <span className="text-[10px] uppercase text-on-surface-variant font-bold mt-1">Total</span>
                </div>
              </div>
              {/* Custom HTML Legend Grid to prevent canvas overlapping */}
              <div className="grid grid-cols-2 gap-3 w-full mt-6 px-2">
                {donutLabels.map((label, idx) => (
                  <div key={label} className="flex items-center gap-2 text-xs font-semibold text-on-surface-variant">
                    <div 
                      className="w-2.5 h-2.5 rounded-full shrink-0" 
                      style={{ backgroundColor: donutData.datasets[0].backgroundColor[idx % donutData.datasets[0].backgroundColor.length] }}
                    ></div>
                    <span className="truncate">{label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bar Chart Card */}
            <div className="glass-card p-5 rounded-[16px] shadow-[0px_4px_20px_rgba(15,23,42,0.05)] flex flex-col">
              <div className="flex justify-between items-center mb-6">
                <h4 className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">Monthly Spending Trend</h4>
                <div className="text-[10px] font-bold uppercase tracking-wider bg-surface-container-low px-2 py-1 rounded-lg text-on-surface-variant">
                  Last 6 Months
                </div>
              </div>
              <div className="flex-1 min-h-[176px] relative">
                <Bar data={barData} options={barOptions} />
              </div>
            </div>
          </div>

          {/* Savings Goal Bento Card */}
          <div className="glass-card p-5 rounded-[16px] shadow-[0px_4px_20px_rgba(15,23,42,0.05)] flex flex-col md:flex-row gap-6 items-center">
            <div className="w-full md:w-1/3 shrink-0">
              <img 
                className="rounded-xl w-full h-28 object-cover border border-outline-variant/30" 
                alt="New Home Fund Goal Peak"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCaGb-ZPhCmSt1sa4mk12vS2VduCaRpf0wXEi0Ne9huycQkUkxmfuKV2CcTZrnFmuMQFSDAfi6rGUFaXMhmaGzV4-7rKMLPWXt7MiAVC5nBJN29nk_gdvs6A4UfiWSdRa4M8WddlC7747JJp-HZSA8XwJny3utQ2H-O1wfRFo-jPwITP4nwQKeBV7gYX9upVB2FIty8WnC_ubShDl_jIo54HbpthvQqBQLbwWvn9XtcqO0WNuSAz8q2aw"
              />
            </div>
            <div className="flex-1 space-y-2 w-full">
              <h4 className="text-lg font-bold text-on-surface font-heading">New Home Fund</h4>
              <p className="text-sm text-on-surface-variant font-medium">You've saved $12,000 of your $50,000 goal. Keep it up!</p>
              <div className="h-2 w-full bg-surface-container-highest rounded-full overflow-hidden mt-3">
                <div className="h-full bg-brand-teal" style={{ width: '24%' }}></div>
              </div>
            </div>
            <button className="bg-surface-container-highest text-primary px-6 py-2 rounded-lg font-bold text-xs hover:bg-surface-container-high transition-all shrink-0 cursor-pointer active:scale-[0.98]">
              Details
            </button>
          </div>
        </div>

        {/* Right Column: Recent Transactions & Form (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Add Expense Form (hidden on mobile, shown on desktop) */}
          <div className="hidden md:block">
            <ExpenseForm onAddExpense={addExpense} />
          </div>

          {/* Recent list panel */}
          <div className="glass-card p-5 rounded-[16px] shadow-[0px_4px_20px_rgba(15,23,42,0.05)]">
            <div className="flex justify-between items-center mb-4 border-b border-outline-variant/20 pb-2">
              <h4 className="text-sm font-bold text-on-surface font-heading">Recent Transactions</h4>
              <Link to="/expenses" className="text-brand-teal text-xs font-bold hover:underline">
                View All
              </Link>
            </div>
            
            {loading ? (
              <div className="text-center py-6 text-gray-400 text-xs">
                <div className="w-5 h-5 border-2 border-brand-primary border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                Loading recent logs...
              </div>
            ) : (
              <ExpenseList 
                expenses={expenses} 
                onDeleteExpense={deleteExpense} 
                onEditExpense={setEditingExpense}
                limit={4} 
              />
            )}

            {/* Pro Tip Box */}
            <div className="mt-6 p-4 bg-brand-teal/[0.03] rounded-2xl border border-brand-teal/15 text-center">
              <p className="text-[10px] text-brand-teal font-extrabold uppercase tracking-widest mb-1">PRO TIP</p>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                You've spent 15% less on dining out this week. Great progress!
              </p>
            </div>
          </div>
        </div>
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
