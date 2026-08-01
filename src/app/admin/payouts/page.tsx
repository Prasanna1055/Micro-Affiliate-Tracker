'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { Navbar } from '../../../components/Navbar';
import { Sidebar } from '../../../components/Sidebar';
import { DollarSign, CheckCircle2, Clock, Plus, ArrowUpRight } from 'lucide-react';

export default function AdminPayoutsPage() {
  const { authFetch } = useAuth();
  const [payouts, setPayouts] = useState<any[]>([]);
  const [affiliates, setAffiliates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New Payout State
  const [selectedAffiliateId, setSelectedAffiliateId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [pRes, uRes] = await Promise.all([
        authFetch('http://localhost:4002/api/payouts'),
        authFetch('http://localhost:4000/api/auth/users'),
      ]);

      if (pRes.ok) {
        const pData = await pRes.json();
        setPayouts(pData.payouts || []);
      }
      if (uRes.ok) {
        const uData = await uRes.json();
        setAffiliates((uData.users || []).filter((u: any) => u.role === 'AFFILIATE'));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleGeneratePayout = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    if (!selectedAffiliateId) return;

    setIsSubmitting(true);
    try {
      const res = await authFetch('http://localhost:4002/api/payouts/create', {
        method: 'POST',
        body: JSON.stringify({ affiliateId: selectedAffiliateId }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate payout batch');
      }

      setMsg({ type: 'success', text: `Payout batch of $${data.payout.totalAmount} generated!` });
      setSelectedAffiliateId('');
      fetchData();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const markPaid = async (payoutId: string) => {
    try {
      const res = await authFetch(`http://localhost:4002/api/payouts/${payoutId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'PAID' }),
      });
      if (res.ok) {
        fetchData();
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
              <h2 className="text-2xl font-extrabold tracking-tight text-white">Payout Management</h2>
              <p className="text-xs text-gray-400">Generate payout batches for approved conversions and record payments.</p>
            </div>
          </div>

          {msg && (
            <div
              className={`p-3 rounded-xl text-xs font-medium border ${
                msg.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                  : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
              }`}
            >
              {msg.text}
            </div>
          )}

          {/* Generate Batch Form Card */}
          <div className="glass-panel p-5 rounded-2xl border border-gray-800 space-y-3">
            <h3 className="font-bold text-sm text-gray-100 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-400" />
              Generate Payout Batch for Affiliate
            </h3>

            <form onSubmit={handleGeneratePayout} className="flex flex-wrap items-center gap-3">
              <select
                required
                value={selectedAffiliateId}
                onChange={(e) => setSelectedAffiliateId(e.target.value)}
                className="bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 min-w-[240px]"
              >
                <option value="">Select Affiliate Partner...</option>
                {affiliates.map((aff) => (
                  <option key={aff.id} value={aff.id}>
                    {aff.name} ({aff.email})
                  </option>
                ))}
              </select>

              <button
                type="submit"
                disabled={isSubmitting || !selectedAffiliateId}
                className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition shadow-lg shadow-emerald-600/30 disabled:opacity-50"
              >
                <Plus className="w-4 h-4" />
                <span>{isSubmitting ? 'Generating...' : 'Calculate & Batch Unpaid Commissions'}</span>
              </button>
            </form>
          </div>

          {/* Payout History Table */}
          <div className="glass-panel p-5 rounded-2xl border border-gray-800 space-y-4">
            <h3 className="font-bold text-sm text-gray-100">Payout Ledger History</h3>

            {loading ? (
              <div className="py-8 text-center text-gray-400 text-sm">Loading payouts...</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-800 text-gray-400 uppercase text-[10px]">
                      <th className="pb-3 font-semibold">Affiliate Name</th>
                      <th className="pb-3 font-semibold">Payout Destination</th>
                      <th className="pb-3 font-semibold">Conversions Count</th>
                      <th className="pb-3 font-semibold">Total Amount</th>
                      <th className="pb-3 font-semibold">Status</th>
                      <th className="pb-3 font-semibold">Created Date</th>
                      <th className="pb-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/50">
                    {payouts.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-6 text-center text-gray-500 italic">
                          No payout batches generated yet. Select an affiliate above to generate one.
                        </td>
                      </tr>
                    ) : (
                      payouts.map((p) => (
                        <tr key={p.id} className="hover:bg-gray-800/20 transition">
                          <td className="py-3.5 font-semibold text-gray-200">{p.affiliate?.name}</td>
                          <td className="py-3.5 font-mono text-gray-300">{p.affiliate?.payoutEmail || p.affiliate?.email}</td>
                          <td className="py-3.5 font-semibold text-gray-300">{p._count?.conversions || 0} sales</td>
                          <td className="py-3.5 font-bold text-emerald-400 text-sm">${Number(p.totalAmount).toFixed(2)}</td>
                          <td className="py-3.5">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                p.status === 'PAID'
                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                  : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                              }`}
                            >
                              {p.status}
                            </span>
                          </td>
                          <td className="py-3.5 text-gray-400">{new Date(p.createdAt).toLocaleDateString()}</td>
                          <td className="py-3.5 text-right">
                            {p.status !== 'PAID' && (
                              <button
                                onClick={() => markPaid(p.id)}
                                className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg text-xs transition"
                              >
                                Mark as Paid
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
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
