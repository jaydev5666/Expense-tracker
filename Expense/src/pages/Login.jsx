import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState('');
  const [loadingSubmit, setLoadingSubmit] = useState(false);

  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const isMock = !import.meta.env.VITE_FIREBASE_API_KEY;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all credentials.');
      return;
    }

    try {
      setError('');
      setLoadingSubmit(true);
      if (isSignUp) {
        await signup(email, password);
      } else {
        await login(email, password);
      }
      navigate('/');
    } catch (err) {
      console.error(err);
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setError('Invalid email or password.');
      } else if (err.code === 'auth/email-already-in-use') {
        setError('This email is already in use.');
      } else if (err.code === 'auth/weak-password') {
        setError('Password should be at least 6 characters.');
      } else {
        setError(err.message || 'An error occurred during authentication.');
      }
    } finally {
      setLoadingSubmit(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center p-6 relative">
      <div className="w-full max-w-[420px] bg-card-bg backdrop-blur-lg border border-border-main rounded-3xl p-8 shadow-2xl">
        <div className="text-center mb-8">
          <div className="bg-gradient-to-br from-brand-primary to-brand-secondary w-12 h-12 rounded-2xl flex items-center justify-center font-extrabold font-heading text-white text-2xl shadow-[0_4px_14px_rgba(139,92,246,0.35)] mx-auto">
            $
          </div>
          <h2 className="font-heading text-2xl font-bold text-white mt-4">
            {isSignUp ? 'Create an Account' : 'Welcome to SpendWise'}
          </h2>
          <p className="text-gray-400 text-sm mt-2">
            {isSignUp ? 'Start tracking your monthly expenses efficiently' : 'Sign in to manage your budgets and savings'}
          </p>
        </div>

        {isMock && (
          <div className="bg-brand-secondary/10 border border-brand-secondary/20 text-emerald-300 p-3 rounded-xl text-xs mb-5 text-center flex flex-col gap-1">
            <span className="font-semibold">⚙️ Developer Demo Mode Active</span>
            <span>Enter any email & password to test instantly.</span>
          </div>
        )}

        {error && (
          <div className="bg-brand-danger/10 border border-brand-danger/20 text-red-300 p-3 rounded-lg text-sm mb-5 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-4 flex flex-col gap-1.5">
            <label htmlFor="email" className="text-sm font-medium text-gray-200">Email Address</label>
            <input
              id="email"
              type="email"
              className="w-full bg-white/3 border border-border-main rounded-lg py-2.5 px-4 text-white font-sans text-sm transition-all duration-200 focus:outline-none focus:border-brand-primary focus:ring-3 focus:ring-brand-primary-glow focus:bg-white/6"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-5 flex flex-col gap-1.5">
            <label htmlFor="password" className="text-sm font-medium text-gray-200">Password</label>
            <input
              id="password"
              type="password"
              className="w-full bg-white/3 border border-border-main rounded-lg py-2.5 px-4 text-white font-sans text-sm transition-all duration-200 focus:outline-none focus:border-brand-primary focus:ring-3 focus:ring-brand-primary-glow focus:bg-white/6"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button 
            type="submit" 
            className="w-full bg-brand-primary text-white font-sans font-semibold text-sm py-2.5 px-6 rounded-lg transition-all duration-200 shadow-[0_4px_14px_rgba(139,92,246,0.35)] hover:bg-brand-primary-hover hover:-translate-y-px hover:shadow-[0_6px_20px_rgba(139,92,246,0.35)] active:translate-y-0 disabled:opacity-50" 
            disabled={loadingSubmit}
          >
            {loadingSubmit ? 'Authenticating...' : (isSignUp ? 'Sign Up' : 'Log In')}
          </button>
        </form>

        <div className="text-center mt-6 text-sm text-gray-400">
          {isSignUp ? (
            <>
              Already have an account?{' '}
              <a href="#" className="text-brand-primary font-semibold hover:underline hover:text-brand-primary-hover" onClick={(e) => { e.preventDefault(); setIsSignUp(false); setError(''); }}>
                Log In
              </a>
            </>
          ) : (
            <>
              Don't have an account?{' '}
              <a href="#" className="text-brand-primary font-semibold hover:underline hover:text-brand-primary-hover" onClick={(e) => { e.preventDefault(); setIsSignUp(true); setError(''); }}>
                Sign Up
              </a>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
