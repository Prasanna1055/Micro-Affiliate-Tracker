'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { Navbar } from '../../../components/Navbar';
import { Sidebar } from '../../../components/Sidebar';
import { Users, UserPlus, Edit3, ShieldCheck, Check, X } from 'lucide-react';

export default function AdminAffiliatesPage() {
  const { authFetch } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState<any | null>(null);
  const [newRate, setNewRate] = useState('');
  const [newPayoutEmail, setNewPayoutEmail] = useState('');

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await authFetch('http://localhost:4000/api/auth/users');
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleUpdate = async (userId: string) => {
    try {
      const res = await authFetch(`http://localhost:4000/api/auth/users/${userId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          commissionRate: newRate ? parseFloat(newRate) : undefined,
          payoutEmail: newPayoutEmail || undefined,
        }),
      });

      if (res.ok) {
        setEditingUser(null);
        fetchUsers();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-[#090d16] text-white">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6 space-y-6 max-w-7xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-white">Affiliate Partner Directory</h2>
              <p className="text-xs text-gray-400">Manage registered affiliate accounts and customized commission structures.</p>
            </div>
          </div>

          <div className="glass-panel p-5 rounded-2xl border border-gray-800">
            {loading ? (
              <div className="py-12 text-center text-gray-400 text-sm">Loading affiliates...</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-800 text-gray-400 uppercase text-[10px]">
                      <th className="pb-3 font-semibold">Name & Email</th>
                      <th className="pb-3 font-semibold">Role</th>
                      <th className="pb-3 font-semibold">Default Commission %</th>
                      <th className="pb-3 font-semibold">Payout Account</th>
                      <th className="pb-3 font-semibold">Active Links</th>
                      <th className="pb-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/50">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-gray-800/20 transition">
                        <td className="py-3.5">
                          <p className="font-semibold text-gray-200">{u.name}</p>
                          <p className="text-[11px] text-gray-400">{u.email}</p>
                        </td>
                        <td className="py-3.5">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              u.role === 'ADMIN'
                                ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                                : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            }`}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3.5 font-semibold text-blue-400">
                          {editingUser?.id === u.id ? (
                            <input
                              type="number"
                              step="0.1"
                              value={newRate}
                              onChange={(e) => setNewRate(e.target.value)}
                              className="w-20 bg-gray-950 border border-blue-500 px-2 py-1 rounded text-white text-xs"
                            />
                          ) : (
                            `${u.commissionRate ? parseFloat(u.commissionRate).toFixed(2) : '10.00'}%`
                          )}
                        </td>
                        <td className="py-3.5 font-mono text-gray-300">
                          {editingUser?.id === u.id ? (
                            <input
                              type="text"
                              value={newPayoutEmail}
                              onChange={(e) => setNewPayoutEmail(e.target.value)}
                              className="w-40 bg-gray-950 border border-blue-500 px-2 py-1 rounded text-white text-xs"
                            />
                          ) : (
                            u.payoutEmail || u.email
                          )}
                        </td>
                        <td className="py-3.5 font-bold text-gray-300">{u._count?.links || 0} links</td>
                        <td className="py-3.5 text-right">
                          {editingUser?.id === u.id ? (
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => handleUpdate(u.id)}
                                className="p-1 text-emerald-400 hover:bg-emerald-500/10 rounded"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setEditingUser(null)}
                                className="p-1 text-rose-400 hover:bg-rose-500/10 rounded"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                setEditingUser(u);
                                setNewRate(u.commissionRate || '10.00');
                                setNewPayoutEmail(u.payoutEmail || u.email);
                              }}
                              className="p-1.5 text-gray-400 hover:text-blue-400 hover:bg-blue-500/10 rounded transition"
                              title="Edit Commission & Payout Info"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
