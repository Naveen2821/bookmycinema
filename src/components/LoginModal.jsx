import React, { useState } from 'react';
import { X, ShieldCheck, Ticket, Mail, Lock, User, LogIn, UserPlus } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function LoginModal({ onClose, onAuthSuccess }) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  async function handleGoogleLogin() {
    setErrorMsg('');
    setGoogleLoading(true);

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });

    if (error) {
      setErrorMsg(error.message);
      setGoogleLoading(false);
    }
  }

  async function handleEmailAuth(e) {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    if (mode === 'signup') {
      const displayName =
        fullName.trim() || email.split('@')[0] || 'Cinema User';

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: displayName },
        },
      });

      setLoading(false);

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      if (data?.user) {
        if (onAuthSuccess) onAuthSuccess(data.user);
        onClose();
      }
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      setLoading(false);

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      if (data?.user) {
        if (onAuthSuccess) onAuthSuccess(data.user);
        onClose();
      }
    }
  }

  return (
    <div className="fixed inset-0 bg-[#141824]/75 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-gray-200 relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer z-10"
          aria-label="Close login modal"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="bg-gradient-to-br from-[#1F2533] via-[#262E40] to-[#141824] text-white px-7 pt-7 pb-6 text-center">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-[#F84464] shadow-lg mb-2.5">
            <Ticket className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight">
            BookMy<span className="text-[#F84464]">Cinema</span>
          </h2>
          <p className="text-xs text-gray-300 mt-1">
            {mode === 'signin'
              ? 'Sign in to book seats and view your private M-Tickets'
              : 'Create an account to start booking movie & concert tickets'}
          </p>
        </div>

        <div className="p-6 space-y-4">
          {errorMsg && (
            <div className="bg-red-50 border border-red-300 text-red-700 text-xs font-medium px-3.5 py-2.5 rounded-xl">
              {errorMsg}
            </div>
          )}

          <button
            type="button"
            disabled={googleLoading || loading}
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-3 bg-white hover:bg-gray-50 active:scale-[0.99] text-[#1F2533] font-bold text-sm py-3 px-5 rounded-2xl border-2 border-gray-200 hover:border-gray-300 shadow-sm transition cursor-pointer disabled:opacity-60"
          >
            <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>
              {googleLoading ? 'Redirecting to Google...' : 'Continue with Google'}
            </span>
          </button>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-gray-200 w-full" />
            <span className="bg-white px-3 text-[11px] uppercase tracking-wider text-gray-400 font-semibold">
              or with email
            </span>
            <div className="border-t border-gray-200 w-full" />
          </div>

          <div className="grid grid-cols-2 bg-[#F5F5F5] p-1 rounded-xl text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setErrorMsg('');
              }}
              className={`py-2 rounded-lg transition cursor-pointer ${
                mode === 'signin'
                  ? 'bg-white text-[#1F2533] shadow-sm'
                  : 'text-gray-500 hover:text-[#1F2533]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setErrorMsg('');
              }}
              className={`py-2 rounded-lg transition cursor-pointer ${
                mode === 'signup'
                  ? 'bg-white text-[#1F2533] shadow-sm'
                  : 'text-gray-500 hover:text-[#1F2533]'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleEmailAuth} className="space-y-3">
            {mode === 'signup' && (
              <div className="relative">
                <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full bg-[#F8F9FA] focus:bg-white text-sm pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#F84464] focus:outline-none"
                />
              </div>
            )}

            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="w-full bg-[#F8F9FA] focus:bg-white text-sm pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#F84464] focus:outline-none"
              />
            </div>

            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min 6 characters)"
                className="w-full bg-[#F8F9FA] focus:bg-white text-sm pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#F84464] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading || googleLoading}
              className="w-full bg-[#F84464] hover:bg-[#E53955] text-white font-bold text-sm py-3 rounded-xl shadow-md flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
            >
              {mode === 'signin' ? (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>{loading ? 'Signing In...' : 'Sign In'}</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>{loading ? 'Creating Account...' : 'Sign Up & Continue'}</span>
                </>
              )}
            </button>
          </form>

          <div className="bg-[#F8F9FA] rounded-xl p-3 flex items-start gap-2 border border-gray-100">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <p className="text-[11px] text-[#555555] leading-relaxed">
              Protected by Supabase Auth. Each user sees only their own M-Tickets while booked seats lock globally as <strong>SOLD</strong>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}