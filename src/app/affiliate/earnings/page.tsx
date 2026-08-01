'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { Navbar } from '../../../components/Navbar';
import { Sidebar } from '../../../components/Sidebar';
import { DollarSign, Wallet, CheckCircle2, Clock } from 'lucide-react';

export default function AffiliateEarningsPage() {
  const { authFetch } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchEarnings = async () => {
    try {
      setLoading(true);
      const res = await authFetch('http://localhost:4002/api/analytics/affiliate');
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEarnings();
  }, []);

  return (
    <div className="min-h-screen bg-[#090d16] text-white">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6 space-y-6 max-w-7xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-white">Earnings & Payout History</h2>
              <p className="text-xs text-gray-400">View your lifetime commission earnings and payout batch disbursements.</p>
            </div>
          </div>

          {loading ? (
            <div className="py-12 text-center text-gray-400 text-sm">Loading earnings ledger...</div>
          ) : (
            <>
              {/* Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl glass-panel border border-purple-500/30 space-y-1">
                  <p className="text-xs font-semibold text-purple-300 uppercase">Lifetime Earnings</p>
                  <p className="text-3xl font-bold text-white">${data?.summary?.totalEarnings || '0.00'}</p>
                  <p className="text-xs text-gray-400">Total approved commissions</p>
                </div>

                <div className="p-5 rounded-2xl glass-panel border border-emerald-500/30 space-y-1">
                  <p className="text-xs font-semibold text-emerald-300 uppercase">Total Paid Out</p>
                  <p className="text-3xl font-bold text-emerald-400">${data?.summary?.paidAmount || '0.00'}</p>
                  <p className="text-xs text-gray-400">Disbursed to your account</p>
                </div>

                <div className="p-5 rounded-2xl glass-panel border border-amber-500/30 space-y-1">
                  <p className="text-xs font-semibold text-amber-300 uppercase">Current Unpaid Balance</p>
                  <p className="text-3xl font-bold text-amber-400">${data?.summary?.unpaidBalance || '0.00'}</p>
                  <p className="text-xs text-gray-400">Pending next payout run</p>
                </div>
              </div>

              {/* Payout Table */}
              <div className="glass-panel p-5 rounded-2xl border border-gray-800 space-y-4">
                <h3 className="font-bold text-sm text-gray-100">Disbursement History</h3>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-gray-800 text-gray-400 uppercase text-[10px]">
                        <th className="pb-3 font-semibold">Payout ID</th>
                        <th className="pb-3 font-semibold">Batch Amount</th>
                        <th className="pb-3 font-semibold">Status</th>
                        <th className="pb-3 font-semibold">Disbursement Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800/50">
                      {data?.payouts?.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-6 text-center text-gray-500 italic">
                            No payout disbursements recorded yet.
                          </td>
                        </tr>
                      ) : (
                        data?.payouts?.map((p: any) => (
                          <tr key={p.id} className="hover:bg-gray-800/20 transition">
                            <td className="py-3.5 font-mono text-gray-300">{p.id}</td>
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
                            <td className="py-3.5 text-gray-400">
                              {p.paidAt ? new Date(p.paidAt).toLocaleDateString() : 'Pending Processing'}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
