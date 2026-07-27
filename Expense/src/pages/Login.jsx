import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState('');
  const [loadingSubmit, setLoadingSubmit] = useState(false);

  const { login, signup, loginWithGoogle } = useAuth();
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

  const handleGoogleLogin = async () => {
    try {
      setError('');
      setLoadingSubmit(true);
      await loginWithGoogle();
      navigate('/');
    } catch (err) {
      console.error(err);
      setError(err.message || 'Google authentication failed.');
    } finally {
      setLoadingSubmit(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center p-6 bg-bg-app relative">
      <div className="w-full max-w-[420px] glass-card rounded-[24px] p-8 shadow-xl">
        <div className="text-center mb-8">
          <div className="bg-gradient-to-br from-brand-teal to-brand-purple w-12 h-12 rounded-2xl flex items-center justify-center font-extrabold font-heading text-white text-2xl shadow-lg mx-auto">
            $
          </div>
          <h2 className="font-heading text-2xl font-bold text-on-surface mt-4">
            {isSignUp ? 'Create an Account' : 'Welcome to SpendWise'}
          </h2>
          <p className="text-on-surface-variant text-sm mt-2 font-medium">
            {isSignUp ? 'Start tracking your monthly expenses efficiently' : 'Sign in to manage your budgets and savings'}
          </p>
        </div>

        {isMock && (
          <div className="bg-brand-teal/10 border border-brand-teal/20 text-brand-teal p-3 rounded-xl text-xs mb-5 text-center flex flex-col gap-1">
            <span className="font-bold">⚙️ Developer Demo Mode Active</span>
            <span>Enter any email & password to test instantly.</span>
          </div>
        )}

        {error && (
          <div className="bg-brand-coral/10 border border-brand-coral/20 text-red-700 p-2.5 rounded-lg text-sm mb-5 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-4 flex flex-col gap-1.5">
            <label htmlFor="email" className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Email Address</label>
            <input
              id="email"
              type="email"
              className="w-full bg-[#f1f5f9] border border-transparent rounded-[12px] py-2.5 px-4 text-on-surface font-sans text-sm transition-all duration-200 focus:outline-none focus:bg-white focus:border-brand-teal"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-5 flex flex-col gap-1.5">
            <label htmlFor="password" className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">Password</label>
            <input
              id="password"
              type="password"
              className="w-full bg-[#f1f5f9] border border-transparent rounded-[12px] py-2.5 px-4 text-on-surface font-sans text-sm transition-all duration-200 focus:outline-none focus:bg-white focus:border-brand-teal"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button 
            type="submit" 
            className="w-full bg-primary text-on-primary font-bold text-sm py-3 px-6 rounded-full hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer shadow-md disabled:opacity-50" 
            disabled={loadingSubmit}
          >
            {loadingSubmit ? 'Authenticating...' : (isSignUp ? 'Sign Up' : 'Log In')}
          </button>
        </form>

        <div className="flex items-center my-5">
          <div className="flex-grow border-t border-outline-variant/30"></div>
          <span className="px-3 text-xs text-on-surface-variant font-semibold uppercase tracking-wider">Or continue with</span>
          <div className="flex-grow border-t border-outline-variant/30"></div>
        </div>

        <button
          onClick={handleGoogleLogin}
          disabled={loadingSubmit}
          className="w-full bg-white border border-[#E2E8F0] text-gray-700 font-semibold text-sm py-2.5 px-6 rounded-full hover:bg-gray-50 active:scale-[0.98] transition-all cursor-pointer shadow-sm flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Sign in with Google
        </button>

        <div className="text-center mt-6 text-sm text-on-surface-variant font-medium">
          {isSignUp ? (
            <>
              Already have an account?{' '}
              <a href="#" className="text-brand-teal font-bold hover:underline" onClick={(e) => { e.preventDefault(); setIsSignUp(false); setError(''); }}>
                Log In
              </a>
            </>
          ) : (
            <>
              Don't have an account?{' '}
              <a href="#" className="text-brand-teal font-bold hover:underline" onClick={(e) => { e.preventDefault(); setIsSignUp(true); setError(''); }}>
                Sign Up
              </a>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
