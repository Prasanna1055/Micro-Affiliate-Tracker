'use client';

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, ShieldCheck, UserCheck, Code2, Link2 } from 'lucide-react';
import { PixelCodeModal } from './PixelCodeModal';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const [showPixelModal, setShowPixelModal] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 w-full glass-panel border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Link2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-white tracking-tight">Micro-Affiliate</h1>
            <p className="text-xs text-gray-400">Self-Hosted Tracking Platform</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {user?.role === 'ADMIN' && (
            <button
              onClick={() => setShowPixelModal(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 border border-blue-500/20 text-xs font-semibold transition"
            >
              <Code2 className="w-4 h-4" />
              <span>Conversion Pixel Code</span>
            </button>
          )}

          {user && (
            <div className="flex items-center gap-3 pl-3 border-l border-gray-800">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-gray-200">{user.name}</p>
                <div className="flex items-center justify-end gap-1">
                  {user.role === 'ADMIN' ? (
                    <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">
                      <ShieldCheck className="w-3 h-3" /> Admin
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                      <UserCheck className="w-3 h-3" /> Affiliate
                    </span>
                  )}
                </div>
              </div>

              <button
                onClick={logout}
                title="Logout"
                className="p-2 text-gray-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </header>

      {showPixelModal && <PixelCodeModal onClose={() => setShowPixelModal(false)} />}
    </>
  );
};
