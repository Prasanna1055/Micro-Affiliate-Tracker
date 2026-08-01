'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { Navbar } from '../../../components/Navbar';
import { Sidebar } from '../../../components/Sidebar';
import { StatCard } from '../../../components/StatCard';
import { MousePointerClick, ShoppingBag, DollarSign, Wallet, Users, ArrowUpRight, CheckCircle2, Clock } from 'lucide-react';

export default function AdminDashboard() {
  const { authFetch, user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const res = await authFetch('http://localhost:4002/api/analytics/admin');
      if (!res.ok) {
        throw new Error('Failed to load admin analytics');
      }
      const json = await res.json();
      setData(json);
    } catch (err: any) {
      setError(err.message || 'Error fetching analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  return (
    <div className="min-h-screen bg-[#090d16] text-white">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6 space-y-6 max-w-7xl">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-white">Store Admin Dashboard</h2>
              <p className="text-xs text-gray-400">Overview of affiliate performance, tracking clicks, and commission payouts.</p>
            </div>
            <button
              onClick={fetchAnalytics}
              className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-xs font-semibold text-gray-200 transition"
            >
              Refresh Data
            </button>
          </div>

          {loading ? (
            <div className="p-12 text-center text-gray-400 text-sm glass-panel rounded-2xl">
              Loading Store Analytics...
            </div>
          ) : error ? (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
              {error} (Make sure Analytics service on port 4002 is running)
            </div>
          ) : (
            <>
              {/* Stat Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                  title="Total Clicks"
                  value={data?.summary?.totalClicks || 0}
                  subtitle="Raw link redirections"
                  icon={MousePointerClick}
                  color="blue"
                />
                <StatCard
                  title="Conversions"
                  value={data?.summary?.totalConversions || 0}
                  subtitle={`CR: ${data?.summary?.conversionRate || '0.00%'}`}
                  icon={ShoppingBag}
                  color="emerald"
                />
                <StatCard
                  title="Total Revenue"
                  value={`$${data?.summary?.totalRevenue || '0.00'}`}
                  subtitle="Attributed sales volume"
                  icon={DollarSign}
                  color="purple"
                />
                <StatCard
                  title="Pending Payouts"
                  value={`$${data?.summary?.pendingPayoutBalance || '0.00'}`}
                  subtitle={`Paid: $${data?.summary?.totalPaidCommission || '0.00'}`}
                  icon={Wallet}
                  color="amber"
                />
              </div>

              {/* Grid: Top Affiliates & Recent Conversions */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Top Affiliates Leaderboard */}
                <div className="glass-panel p-5 rounded-2xl border border-gray-800 space-y-4">
                  <div className="flex items-center justify-between border-b border-gray-800 pb-3">
                    <h3 className="font-bold text-sm text-gray-100 flex items-center gap-2">
                      <Users className="w-4 h-4 text-blue-400" />
                      Top Performing Affiliates
                    </h3>
                  </div>

                  <div className="space-y-3">
                    {data?.topAffiliates?.length === 0 ? (
                      <p className="text-xs text-gray-500 italic py-4 text-center">No affiliate activity recorded yet.</p>
                    ) : (
                      data?.topAffiliates?.map((aff: any, index: number) => (
                        <div
                          key={aff.id}
                          className="flex items-center justify-between p-3 rounded-xl glass-card text-xs"
                        >
                          <div className="flex items-center gap-3">
                            <span className="w-6 h-6 rounded-full bg-blue-600/20 text-blue-400 font-bold flex items-center justify-center text-[11px]">
                              #{index + 1}
                            </span>
                            <div>
                              <p className="font-semibold text-gray-200">{aff.name}</p>
                              <p className="text-[10px] text-gray-400">{aff.totalClicks} clicks &bull; {aff.totalConversions} sales</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-emerald-400">${aff.revenueGenerated.toFixed(2)}</p>
                            <p className="text-[10px] text-purple-300">${aff.commissionEarned.toFixed(2)} comm</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Recent Attributed Conversions */}
                <div className="lg:col-span-2 glass-panel p-5 rounded-2xl border border-gray-800 space-y-4">
                  <div className="flex items-center justify-between border-b border-gray-800 pb-3">
                    <h3 className="font-bold text-sm text-gray-100 flex items-center gap-2">
                      <ShoppingBag className="w-4 h-4 text-emerald-400" />
                      Recent Attributed Conversions
                    </h3>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-gray-800 text-gray-400 uppercase text-[10px]">
                          <th className="pb-2 font-semibold">Order ID</th>
                          <th className="pb-2 font-semibold">Affiliate</th>
                          <th className="pb-2 font-semibold">Order Value</th>
                          <th className="pb-2 font-semibold">Commission</th>
                          <th className="pb-2 font-semibold">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-800/50">
                        {data?.recentConversions?.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="py-6 text-center text-gray-500 italic">
                              No conversions logged yet. Test with the conversion pixel!
                            </td>
                          </tr>
                        ) : (
                          data?.recentConversions?.map((conv: any) => (
                            <tr key={conv.id} className="hover:bg-gray-800/20 transition">
                              <td className="py-3 font-mono font-medium text-gray-200">{conv.orderId}</td>
                              <td className="py-3 font-medium text-gray-300">{conv.affiliateName}</td>
                              <td className="py-3 font-semibold text-gray-100">${Number(conv.orderValue).toFixed(2)}</td>
                              <td className="py-3 font-bold text-emerald-400">${Number(conv.commissionAmount).toFixed(2)}</td>
                              <td className="py-3">
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                  <CheckCircle2 className="w-3 h-3" /> {conv.status}
                                </span>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
