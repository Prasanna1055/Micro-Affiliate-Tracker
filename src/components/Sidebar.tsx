'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Users, Link as LinkIcon, DollarSign, PieChart } from 'lucide-react';

export const Sidebar: React.FC = () => {
  const pathname = usePathname();
  const { user } = useAuth();

  if (!user) return null;

  const isAdmin = user.role === 'ADMIN';

  const adminNav = [
    { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Affiliates', href: '/admin/affiliates', icon: Users },
    { name: 'Tracking Links', href: '/admin/links', icon: LinkIcon },
    { name: 'Payouts', href: '/admin/payouts', icon: DollarSign },
  ];

  const affiliateNav = [
    { name: 'Dashboard', href: '/affiliate/dashboard', icon: LayoutDashboard },
    { name: 'My Links', href: '/affiliate/links', icon: LinkIcon },
    { name: 'Earnings & Payouts', href: '/affiliate/earnings', icon: PieChart },
  ];

  const navItems = isAdmin ? adminNav : affiliateNav;

  return (
    <aside className="w-64 glass-panel border-r border-gray-800 min-h-[calc(100vh-73px)] p-4 flex flex-col justify-between">
      <div className="space-y-6">
        <div>
          <p className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
            {isAdmin ? 'Store Admin Portal' : 'Affiliate Partner'}
          </p>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                    isActive
                      ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                      : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/40'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-gray-400'}`} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="p-3 rounded-xl glass-card text-xs text-gray-400 space-y-1">
        <p className="font-semibold text-gray-300">System Status</p>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>Engine Active (Port 4001)</span>
        </div>
      </div>
    </aside>
  );
};
