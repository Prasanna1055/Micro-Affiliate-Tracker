'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { Navbar } from '../../../components/Navbar';
import { Sidebar } from '../../../components/Sidebar';
import { StatCard } from '../../../components/StatCard';
import { MousePointerClick, ShoppingBag, DollarSign, Wallet, Link2, Plus, Copy, Check, ExternalLink } from 'lucide-react';

export default function AffiliateDashboard() {
  const { authFetch, user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Link Generator state
  const [destinationUrl, setDestinationUrl] = useState('');
  const [title, setTitle] = useState('');
  const [customSlug, setCustomSlug] = useState('');
  const [generating, setGenerating] = useState(false);
  const [genMsg, setGenMsg] = useState<{ type: 'success' | 'error'; text: string; url?: string } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const res = await authFetch('http://localhost:4002/api/analytics/affiliate');
      if (!res.ok) throw new Error('Failed to load affiliate analytics');
      const json = await res.json();
      setData(json);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const handleGenerateLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenMsg(null);
    setGenerating(true);

    try {
      const res = await authFetch('http://localhost:4000/api/links', {
        method: 'POST',
        body: JSON.stringify({
          destinationUrl,
          title: title || 'Affiliate Campaign',
          customSlug,
        }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Link creation failed');

      setGenMsg({ type: 'success', text: 'Link created successfully!', url: json.link.trackingUrl });
      setDestinationUrl('');
      setTitle('');
      setCustomSlug('');
      fetchAnalytics();
    } catch (err: any) {
      setGenMsg({ type: 'error', text: err.message });
    } finally {
      setGenerating(false);
    }
  };

  const copyToClipboard = (url: string, id: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="min-h-screen bg-[#090d16] text-white">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6 space-y-6 max-w-7xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-white">Affiliate Partner Dashboard</h2>
              <p className="text-xs text-gray-400">Welcome back, {user?.name}! Track your link performance and commissions.</p>
            </div>
            <button
              onClick={fetchAnalytics}
              className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-xs font-semibold text-gray-200 transition"
            >
              Refresh Stats
            </button>
          </div>

          {loading ? (
            <div className="p-12 text-center text-gray-400 text-sm glass-panel rounded-2xl">
              Loading Performance Stats...
            </div>
          ) : error ? (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
              {error}
            </div>
          ) : (
            <>
              {/* Stat Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                  title="My Total Clicks"
                  value={data?.summary?.totalClicks || 0}
                  subtitle="Unique redirections"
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
                  title="Total Earnings"
                  value={`$${data?.summary?.totalEarnings || '0.00'}`}
                  subtitle="Commissions earned"
                  icon={DollarSign}
                  color="purple"
                />
                <StatCard
                  title="Unpaid Balance"
                  value={`$${data?.summary?.unpaidBalance || '0.00'}`}
                  subtitle={`Paid: $${data?.summary?.paidAmount || '0.00'}`}
                  icon={Wallet}
                  color="amber"
                />
              </div>

              {/* Instant Link Generator */}
              <div className="glass-panel p-5 rounded-2xl border border-gray-800 space-y-4">
                <h3 className="font-bold text-sm text-gray-100 flex items-center gap-2">
                  <Link2 className="w-4 h-4 text-blue-400" />
                  Instant Tracking Link Generator
                </h3>

                {genMsg && (
                  <div
                    className={`p-3 rounded-xl text-xs font-medium border flex items-center justify-between ${
                      genMsg.type === 'success'
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                        : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                    }`}
                  >
                    <span>{genMsg.text}</span>
                    {genMsg.url && (
                      <button
                        onClick={() => copyToClipboard(genMsg.url!, 'gen-success')}
                        className="px-2 py-1 bg-emerald-600 text-white rounded font-mono text-[11px] font-bold flex items-center gap-1"
                      >
                        {copiedId === 'gen-success' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        <span>Copy URL</span>
                      </button>
                    )}
                  </div>
                )}

                <form onSubmit={handleGenerateLink} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div className="sm:col-span-2">
                    <input
                      type="url"
                      required
                      placeholder="Destination URL (e.g. http://localhost:3000/shop/deal)"
                      value={destinationUrl}
                      onChange={(e) => setDestinationUrl(e.target.value)}
                      className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      placeholder="Campaign Title (e.g. Instagram Bio Link)"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <button
                      type="submit"
                      disabled={generating}
                      className="w-full h-full flex items-center justify-center gap-2 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition shadow-lg shadow-blue-600/30 disabled:opacity-50"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{generating ? 'Generating...' : 'Generate Tracking URL'}</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Link Performance Breakdown */}
              <div className="glass-panel p-5 rounded-2xl border border-gray-800 space-y-4">
                <h3 className="font-bold text-sm text-gray-100">My Link Performance Breakdown</h3>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-gray-800 text-gray-400 uppercase text-[10px]">
                        <th className="pb-3 font-semibold">Title & Slug</th>
                        <th className="pb-3 font-semibold">Destination URL</th>
                        <th className="pb-3 font-semibold">Commission Rate</th>
                        <th className="pb-3 font-semibold">Clicks</th>
                        <th className="pb-3 font-semibold">Conversions</th>
                        <th className="pb-3 font-semibold">Attributed Sales</th>
                        <th className="pb-3 font-semibold">My Earnings</th>
                        <th className="pb-3 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800/50">
                      {data?.linkStats?.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-6 text-center text-gray-500 italic">
                            You haven't generated any tracking links yet. Create your first link above!
                          </td>
                        </tr>
                      ) : (
                        data?.linkStats?.map((link: any) => (
                          <tr key={link.id} className="hover:bg-gray-800/20 transition">
                            <td className="py-3.5">
                              <p className="font-semibold text-gray-200">{link.title}</p>
                              <span className="font-mono text-[10px] text-blue-400">/r/{link.slug}</span>
                            </td>
                            <td className="py-3.5 text-gray-400 truncate max-w-xs" title={link.destinationUrl}>
                              {link.destinationUrl}
                            </td>
                            <td className="py-3.5 font-bold text-purple-300">{parseFloat(link.commissionRate).toFixed(2)}%</td>
                            <td className="py-3.5 font-semibold text-gray-200">{link.clicks}</td>
                            <td className="py-3.5 font-semibold text-emerald-400">{link.conversions}</td>
                            <td className="py-3.5 font-semibold text-gray-200">${link.revenue}</td>
                            <td className="py-3.5 font-bold text-emerald-400 text-sm">${link.earnings}</td>
                            <td className="py-3.5 text-right">
                              <button
                                onClick={() => copyToClipboard(`http://localhost:4001/r/${link.slug}`, link.id)}
                                className="px-2.5 py-1 bg-gray-900 border border-gray-800 rounded hover:border-gray-700 text-xs transition inline-flex items-center gap-1"
                              >
                                {copiedId === link.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-gray-400" />}
                                <span>Copy Link</span>
                              </button>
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
