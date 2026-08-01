'use client';

import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link2, ShieldCheck, UserCheck, KeyRound, Mail, User as UserIcon, Percent } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const [isRegisterMode, setIsRegisterMode] = useState(false);

  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [payoutEmail, setPayoutEmail] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    const endpoint = isRegisterMode
      ? 'http://localhost:4000/api/auth/register'
      : 'http://localhost:4000/api/auth/login';

    const payload = isRegisterMode
      ? { email, password, name, role: 'AFFILIATE', payoutEmail: payoutEmail || email }
      : { email, password };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      login(data.token, data.user);
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Quick Demo Account Helpers
  const fillDemoAdmin = () => {
    setIsRegisterMode(false);
    setEmail('admin@store.com');
    setPassword('admin123');
  };

  const fillDemoAffiliate = () => {
    setIsRegisterMode(false);
    setEmail('affiliate@example.com');
    setPassword('affiliate123');
  };

  return (
    <div className="min-h-screen bg-[#090d16] text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Logo Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center mx-auto shadow-xl shadow-blue-500/25">
            <Link2 className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight">Micro-Affiliate Portal</h2>
          <p className="text-xs text-gray-400">Sign in to manage your tracking links and payouts</p>
        </div>

        {/* Card */}
        <div className="glass-panel p-6 rounded-2xl border border-gray-800 space-y-6 shadow-2xl">
          {/* Tabs */}
          <div className="grid grid-cols-2 p-1 bg-gray-900/60 rounded-xl border border-gray-800 text-xs font-semibold">
            <button
              onClick={() => { setIsRegisterMode(false); setError(''); }}
              className={`py-2 rounded-lg transition ${!isRegisterMode ? 'bg-blue-600 text-white shadow' : 'text-gray-400 hover:text-white'}`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setIsRegisterMode(true); setError(''); }}
              className={`py-2 rounded-lg transition ${isRegisterMode ? 'bg-blue-600 text-white shadow' : 'text-gray-400 hover:text-white'}`}
            >
              Join as Affiliate
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegisterMode && (
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">Full Name</label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-gray-500 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="Rahul Sharma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 transition"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-300">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-500 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 transition"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-300">Password</label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-gray-500 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 transition"
                />
              </div>
            </div>

            {isRegisterMode && (
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-300">Payout Handle / UPI / PayPal</label>
                <input
                  type="text"
                  placeholder="rahul@upi"
                  value={payoutEmail}
                  onChange={(e) => setPayoutEmail(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 transition"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm transition shadow-lg shadow-blue-600/30 disabled:opacity-50"
            >
              {isSubmitting
                ? 'Processing...'
                : isRegisterMode
                ? 'Register & Get Started'
                : 'Sign In to Dashboard'}
            </button>
          </form>

          {/* Demo Fill Buttons */}
          <div className="pt-2 border-t border-gray-800/80 space-y-2 text-center">
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Quick Demo Login</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={fillDemoAdmin}
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/20 text-purple-300 text-xs font-semibold transition"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Demo Admin</span>
              </button>
              <button
                type="button"
                onClick={fillDemoAffiliate}
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-300 text-xs font-semibold transition"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Demo Affiliate</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
