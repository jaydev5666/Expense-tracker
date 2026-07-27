import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useSettings } from '../hooks/useSettings';
import { useNavigate } from 'react-router-dom';

export default function Settings() {
  const { currentUser, logout } = useAuth();
  const { settings, loading, updateProfileDetails, updatePreferences, addCategory, deleteCategory } = useSettings();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [photoURL, setPhotoURL] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [theme, setTheme] = useState('light');
  
  const [newCategory, setNewCategory] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');
  const [prefSuccess, setPrefSuccess] = useState('');
  const [catSuccess, setCatSuccess] = useState('');
  const [error, setError] = useState('');
  
  // Independent submitting states to prevent button state collisions
  const [submittingProfile, setSubmittingProfile] = useState(false);
  const [submittingPrefs, setSubmittingPrefs] = useState(false);
  const [submittingCat, setSubmittingCat] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setName(settings.name || currentUser.displayName || '');
      setPhotoURL(currentUser.photoURL || '');
      setCurrency(settings.currency || 'USD');
      setTheme(settings.theme || 'light');
    }
  }, [currentUser, settings]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      setError('');
      setProfileSuccess('');
      setSubmittingProfile(true);
      await updateProfileDetails(name, photoURL);
      setProfileSuccess('Profile details successfully updated!');
    } catch (err) {
      console.error(err);
      setError('Failed to update profile details.');
    } finally {
      setSubmittingProfile(false);
    }
  };

  const handleUpdatePrefs = async (e) => {
    e.preventDefault();
    try {
      setError('');
      setPrefSuccess('');
      setSubmittingPrefs(true);
      await updatePreferences(currency, theme);
      setPrefSuccess('App preferences successfully saved!');
    } catch (err) {
      console.error(err);
      setError('Failed to save app preferences.');
    } finally {
      setSubmittingPrefs(false);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.trim()) return;
    try {
      setError('');
      setCatSuccess('');
      setSubmittingCat(true);
      await addCategory(newCategory);
      setCatSuccess('Category successfully added!');
      setNewCategory('');
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to add category.');
    } finally {
      setSubmittingCat(false);
    }
  };

  const handleDeleteCategory = async (catName) => {
    try {
      setError('');
      setCatSuccess('');
      await deleteCategory(catName);
      setCatSuccess('Category successfully removed!');
    } catch (err) {
      console.error(err);
      setError('Failed to delete category.');
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      console.error(err);
      setError('Failed to log out.');
    }
  };

  if (loading) {
    return (
      <div className="glass-card p-12 text-center text-gray-400 text-sm rounded-[16px]">
        <div className="w-6 h-6 border-2 border-brand-primary border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
        Loading preferences...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-[800px] mx-auto pb-12">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-on-surface">User Settings</h1>
        <p className="text-on-surface-variant text-sm mt-1">Configure profile details, currency, and custom tags</p>
      </div>

      {error && (
        <div className="bg-brand-coral/10 border border-brand-coral/20 text-red-700 p-2.5 rounded-xl text-xs text-center">
          {error}
        </div>
      )}

      {/* Grid containing Settings Cards */}
      <div className="space-y-6">
        {/* Card 1: Profile Details */}
        <div className="glass-card p-6 rounded-[16px] shadow-[0px_4px_20px_rgba(15,23,42,0.05)]">
          <h3 className="text-on-surface font-bold mb-4 text-base font-heading flex items-center gap-2">
            <span className="material-symbols-outlined text-brand-teal">person</span>
            Profile Credentials
          </h3>

          {profileSuccess && (
            <div className="bg-brand-teal/10 border border-brand-teal/20 text-emerald-700 p-2.5 rounded-xl text-xs mb-4 text-center">
              {profileSuccess}
            </div>
          )}

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="settings-name" className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Display Name</label>
                <input
                  id="settings-name"
                  type="text"
                  className="w-full bg-[#f1f5f9] border border-transparent rounded-[12px] py-2.5 px-4 text-on-surface font-sans text-sm focus:outline-none focus:bg-white focus:border-brand-teal"
                  placeholder="e.g. Alex Rivera"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="settings-photo" className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Avatar Image URL</label>
                <input
                  id="settings-photo"
                  type="url"
                  className="w-full bg-[#f1f5f9] border border-transparent rounded-[12px] py-2.5 px-4 text-on-surface font-sans text-sm focus:outline-none focus:bg-white focus:border-brand-teal"
                  placeholder="https://example.com/avatar.jpg"
                  value={photoURL}
                  onChange={(e) => setPhotoURL(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submittingProfile}
              className="bg-primary text-on-primary font-bold text-sm py-2.5 px-6 rounded-full hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer shadow-md disabled:opacity-50"
            >
              {submittingProfile ? 'Saving...' : 'Update Profile'}
            </button>
          </form>
        </div>

        {/* Card 2: Preferences */}
        <div className="glass-card p-6 rounded-[16px] shadow-[0px_4px_20px_rgba(15,23,42,0.05)]">
          <h3 className="text-on-surface font-bold mb-4 text-base font-heading flex items-center gap-2">
            <span className="material-symbols-outlined text-brand-purple">palette</span>
            App Preferences
          </h3>

          {prefSuccess && (
            <div className="bg-brand-teal/10 border border-brand-teal/20 text-emerald-700 p-2.5 rounded-xl text-xs mb-4 text-center">
              {prefSuccess}
            </div>
          )}

          <form onSubmit={handleUpdatePrefs} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="settings-currency" className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Active Currency</label>
                <select
                  id="settings-currency"
                  className="w-full bg-[#f1f5f9] border border-transparent rounded-[12px] py-2.5 px-4 text-on-surface font-sans text-sm focus:outline-none focus:bg-white focus:border-brand-teal"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                >
                  <option value="USD">USD ($)</option>
                  <option value="INR">INR (₹)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="settings-theme" className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Theme Mode</label>
                <select
                  id="settings-theme"
                  className="w-full bg-[#f1f5f9] border border-transparent rounded-[12px] py-2.5 px-4 text-on-surface font-sans text-sm focus:outline-none focus:bg-white focus:border-brand-teal"
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                >
                  <option value="light">Light Mode</option>
                  <option value="dark">Dark Mode (Demo)</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={submittingPrefs}
              className="bg-primary text-on-primary font-bold text-sm py-2.5 px-6 rounded-full hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer shadow-md disabled:opacity-50"
            >
              {submittingPrefs ? 'Saving...' : 'Save Preferences'}
            </button>
          </form>
        </div>

        {/* Card 3: Custom Categories Management */}
        <div className="glass-card p-6 rounded-[16px] shadow-[0px_4px_20px_rgba(15,23,42,0.05)]">
          <h3 className="text-on-surface font-bold mb-4 text-base font-heading flex items-center gap-2">
            <span className="material-symbols-outlined text-brand-teal">category</span>
            Manage Expense Categories
          </h3>

          {catSuccess && (
            <div className="bg-brand-teal/10 border border-brand-teal/20 text-emerald-700 p-2.5 rounded-xl text-xs mb-4 text-center">
              {catSuccess}
            </div>
          )}

          <form onSubmit={handleAddCategory} className="flex gap-3 mb-6">
            <input
              type="text"
              placeholder="e.g. Subscriptions"
              className="flex-1 bg-[#f1f5f9] border border-transparent rounded-[12px] py-2.5 px-4 text-on-surface font-sans text-sm focus:outline-none focus:bg-white focus:border-brand-teal"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              required
            />
            <button
              type="submit"
              disabled={submittingCat}
              className="bg-primary text-on-primary font-bold text-sm py-2.5 px-6 rounded-full hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer shadow-md shrink-0 flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[16px]">{submittingCat ? 'sync' : 'add'}</span> {submittingCat ? 'Adding...' : 'Add'}
            </button>
          </form>

          <div className="flex flex-wrap gap-2.5">
            {settings.categories.map(cat => (
              <div 
                key={cat} 
                className="bg-surface-container-high border border-outline-variant/30 text-on-surface text-xs font-semibold px-3.5 py-1.5 rounded-full flex items-center gap-2 shadow-sm"
              >
                <span>{cat}</span>
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(cat)}
                  className="text-on-surface-variant/40 hover:text-brand-coral cursor-pointer flex items-center"
                  title={`Delete ${cat}`}
                >
                  <span className="material-symbols-outlined text-[14px]">close</span>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Logout Action */}
        <div className="flex justify-end pt-4">
          <button
            onClick={handleLogout}
            className="bg-brand-coral text-white font-bold text-sm py-3 px-8 rounded-full hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer shadow-md flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span> Log Out of App
          </button>
        </div>
      </div>
    </div>
  );
}
