import React, { useState } from 'react';
import { useGoals } from '../hooks/useGoals';
import { useSettings } from '../hooks/useSettings';

export default function Goals() {
  const { goals, loading, addGoal, contributeToGoal, deleteGoal } = useGoals();
  const { settings } = useSettings();
  
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [savedAmount, setSavedAmount] = useState('');
  const [deadline, setDeadline] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Contribution inputs state mapping by goal ID
  const [contributionValues, setContributionValues] = useState({});

  const handleAddGoal = async (e) => {
    e.preventDefault();
    if (!title || !targetAmount || !deadline) {
      setError('Please fill in all required fields.');
      return;
    }
    if (isNaN(targetAmount) || parseFloat(targetAmount) <= 0) {
      setError('Please enter a valid target amount.');
      return;
    }

    try {
      setError('');
      setSuccess('');
      setSubmitting(true);
      await addGoal({
        title,
        targetAmount: parseFloat(targetAmount),
        savedAmount: savedAmount ? parseFloat(savedAmount) : 0,
        deadline
      });
      setSuccess('Savings Goal successfully created!');
      setTitle('');
      setTargetAmount('');
      setSavedAmount('');
      setDeadline('');
    } catch (err) {
      setError('Failed to create goal.');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleContribute = async (id) => {
    const value = contributionValues[id];
    if (!value || isNaN(value) || parseFloat(value) <= 0) {
      alert('Please enter a valid contribution amount.');
      return;
    }

    try {
      await contributeToGoal(id, parseFloat(value));
      // Clear specific input value
      setContributionValues(prev => ({ ...prev, [id]: '' }));
    } catch (err) {
      console.error(err);
      alert('Failed to process contribution.');
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: settings?.currency || 'USD'
    }).format(val);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center mb-2">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-on-surface">Savings Goals</h1>
          <p className="text-on-surface-variant text-sm mt-1">Plan for future events and track your milestones</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Active Goals list (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {loading ? (
            <div className="glass-card p-12 text-center text-gray-400 text-sm rounded-[16px]">
              <div className="w-6 h-6 border-2 border-brand-primary border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
              Loading goals...
            </div>
          ) : goals.length === 0 ? (
            <div className="glass-card p-12 text-center text-gray-400 text-sm rounded-[16px] flex flex-col items-center gap-4">
              <span className="material-symbols-outlined text-4xl opacity-50">ads_click</span>
              <p>No active savings goals found. Set up your first milestone on the right!</p>
            </div>
          ) : (
            <div className="space-y-6">
              {goals.map(goal => {
                const target = goal.targetAmount;
                const saved = goal.savedAmount || 0;
                const percentage = Math.min(100, Math.round((saved / target) * 100));
                const isCompleted = saved >= target;

                return (
                  <div key={goal.id} className="glass-card p-6 rounded-[16px] shadow-[0px_4px_20px_rgba(15,23,42,0.05)] hover:shadow-md transition-all space-y-4">
                    {/* Goal Title & Actions */}
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <h4 className="text-lg font-bold text-on-surface font-heading">{goal.title}</h4>
                        <p className="text-xs text-on-surface-variant font-medium">Target Deadline: {goal.deadline}</p>
                      </div>
                      <button 
                        onClick={() => deleteGoal(goal.id)}
                        className="text-on-surface-variant/40 hover:text-brand-coral cursor-pointer p-1 rounded-md transition-all flex items-center shrink-0"
                        title="Delete Goal"
                      >
                        <span className="material-symbols-outlined text-lg">delete</span>
                      </button>
                    </div>

                    {/* Progress details */}
                    <div className="flex justify-between items-end text-sm">
                      <div className="font-semibold">
                        <span className="text-brand-teal text-base font-extrabold">{formatCurrency(saved)}</span>
                        <span className="text-on-surface-variant opacity-75"> saved of </span>
                        <span className="text-on-surface">{formatCurrency(target)}</span>
                      </div>
                      <span className="font-bold text-on-surface shrink-0">{percentage}%</span>
                    </div>

                    {/* Progress track */}
                    <div className="h-2.5 w-full bg-surface-container-highest rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-500 ${isCompleted ? 'bg-brand-teal' : 'bg-brand-purple'}`}
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>

                    {/* Contribute panel */}
                    <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-outline-variant/20 items-center justify-between">
                      {isCompleted ? (
                        <span className="text-brand-teal font-bold text-xs flex items-center gap-1">
                          🎉 Milestone Met! Goal Achieved!
                        </span>
                      ) : (
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                          <input
                            type="number"
                            min="1"
                            placeholder="Amount ($)"
                            className="bg-[#f1f5f9] border border-transparent rounded-lg py-1.5 px-3 text-on-surface font-sans text-xs focus:outline-none focus:bg-white focus:border-brand-teal w-28 shrink-0"
                            value={contributionValues[goal.id] || ''}
                            onChange={(e) => setContributionValues(prev => ({ ...prev, [goal.id]: e.target.value }))}
                          />
                          <button
                            onClick={() => handleContribute(goal.id)}
                            className="bg-primary text-on-primary font-bold text-xs py-1.5 px-4 rounded-full hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer shadow-sm shrink-0"
                          >
                            Contribute
                          </button>
                        </div>
                      )}
                      
                      <div className="text-xs text-on-surface-variant font-medium shrink-0">
                        {isCompleted ? 'Finished' : `Needs ${formatCurrency(target - saved)} more`}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Add Goal Form (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="glass-card p-6 rounded-[16px] shadow-[0px_4px_20px_rgba(15,23,42,0.05)]">
            <h3 className="text-on-surface font-bold mb-4 text-base font-heading flex items-center gap-2">
              <span className="material-symbols-outlined text-brand-teal">add_circle</span>
              New Savings Goal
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

            <form onSubmit={handleAddGoal} className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="goal-title-input" className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Goal Target Name</label>
                <input
                  id="goal-title-input"
                  type="text"
                  className="w-full bg-[#f1f5f9] border border-transparent rounded-[12px] py-2.5 px-4 text-on-surface font-sans text-sm focus:outline-none focus:bg-white focus:border-brand-teal"
                  placeholder="e.g. Save for trip to Tokyo"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="goal-target-input" className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Target ($)</label>
                  <input
                    id="goal-target-input"
                    type="number"
                    min="1"
                    className="w-full bg-[#f1f5f9] border border-transparent rounded-[12px] py-2.5 px-4 text-on-surface font-sans text-sm focus:outline-none focus:bg-white focus:border-brand-teal"
                    placeholder="5000"
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="goal-initial-input" className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Starting ($)</label>
                  <input
                    id="goal-initial-input"
                    type="number"
                    min="0"
                    className="w-full bg-[#f1f5f9] border border-transparent rounded-[12px] py-2.5 px-4 text-on-surface font-sans text-sm focus:outline-none focus:bg-white focus:border-brand-teal"
                    placeholder="0"
                    value={savedAmount}
                    onChange={(e) => setSavedAmount(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="goal-deadline-input" className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Target Deadline</label>
                <input
                  id="goal-deadline-input"
                  type="date"
                  className="w-full bg-[#f1f5f9] border border-transparent rounded-[12px] py-2.5 px-4 text-on-surface font-sans text-sm focus:outline-none focus:bg-white focus:border-brand-teal"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-primary text-on-primary font-bold text-sm py-3 px-6 rounded-full hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer shadow-md disabled:opacity-50"
              >
                {submitting ? 'Creating Goal...' : 'Create Savings Goal'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
