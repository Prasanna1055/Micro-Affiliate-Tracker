'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import { Link2, ArrowRight, ShieldCheck, Zap, DollarSign, BarChart3 } from 'lucide-react';

export default function Home() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) {
      if (user.role === 'ADMIN') {
        router.push('/admin/dashboard');
      } else {
        router.push('/affiliate/dashboard');
      }
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#090d16] flex items-center justify-center text-gray-400 text-sm">
        Loading Micro-Affiliate Tracker...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#090d16] text-white flex flex-col justify-between p-6">
      {/* Header */}
      <header className="max-w-6xl mx-auto w-full flex items-center justify-between py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Link2 className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight">Micro-Affiliate</span>
        </div>
        <Link
          href="/login"
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition shadow-lg shadow-blue-600/30"
        >
          Sign In
        </Link>
      </header>

      {/* Hero Section */}
      <main className="max-w-4xl mx-auto text-center my-auto py-12 space-y-8">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold">
          <Zap className="w-3.5 h-3.5" /> High-Speed Sub-Millisecond Redirect Engine
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
          Lightweight, Self-Hosted Affiliate Tracking for Local E-Commerce
        </h1>

        <p className="text-gray-400 text-base sm:text-lg max-w-2xl mx-auto">
          Empower your local business with dedicated affiliate links, zero-latency cookie tracking, automated commission attribution, and interactive payout analytics.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <Link
            href="/login"
            className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm transition shadow-xl shadow-blue-600/25"
          >
            <span>Access Portal</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-12 text-left">
          <div className="p-5 rounded-2xl glass-panel space-y-2">
            <Zap className="w-6 h-6 text-blue-400" />
            <h3 className="font-bold text-base text-gray-100">Zero-Latency Redirects</h3>
            <p className="text-xs text-gray-400">
              Tracking Service redirects buyers in sub-milliseconds while asynchronously logging click telemetry in Postgres.
            </p>
          </div>

          <div className="p-5 rounded-2xl glass-panel space-y-2">
            <DollarSign className="w-6 h-6 text-emerald-400" />
            <h3 className="font-bold text-base text-gray-100">Conversion Pixel</h3>
            <p className="text-xs text-gray-400">
              Embeddable JS tracking pixel reads secure cookies on purchase confirmation to attribute sales and commission automatically.
            </p>
          </div>

          <div className="p-5 rounded-2xl glass-panel space-y-2">
            <BarChart3 className="w-6 h-6 text-purple-400" />
            <h3 className="font-bold text-base text-gray-100">Dual Analytics</h3>
            <p className="text-xs text-gray-400">
              Dedicated Admin & Affiliate views for tracking link performance, earnings breakdown, and batch payout approvals.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center text-xs text-gray-500 py-4 border-t border-gray-800/60 max-w-6xl mx-auto w-full">
        Micro-Affiliate Tracker &copy; {new Date().getFullYear()} &bull; Microservice Architecture (Express + Prisma + Next.js)
      </footer>
    </div>
  );
}
