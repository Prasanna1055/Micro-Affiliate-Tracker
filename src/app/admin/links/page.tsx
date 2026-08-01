'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { Navbar } from '../../../components/Navbar';
import { Sidebar } from '../../../components/Sidebar';
import { Link2, Plus, Copy, Check, ExternalLink, Power } from 'lucide-react';

export default function AdminLinksPage() {
  const { authFetch } = useAuth();
  const [links, setLinks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // New Link Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [destinationUrl, setDestinationUrl] = useState('');
  const [title, setTitle] = useState('');
  const [customSlug, setCustomSlug] = useState('');
  const [commissionRate, setCommissionRate] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fetchLinks = async () => {
    try {
      setLoading(true);
      const res = await authFetch('http://localhost:4000/api/links');
      if (res.ok) {
        const data = await res.json();
        setLinks(data.links || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLinks();
  }, []);

  const copyToClipboard = (url: string, id: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await authFetch('http://localhost:4000/api/links', {
        method: 'POST',
        body: JSON.stringify({
          destinationUrl,
          title,
          customSlug,
          commissionRate: commissionRate ? parseFloat(commissionRate) : undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to create link');
      }

      setShowCreateModal(false);
      setDestinationUrl('');
      setTitle('');
      setCustomSlug('');
      setCommissionRate('');
      fetchLinks();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const toggleStatus = async (link: any) => {
    const nextStatus = link.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    try {
      await authFetch(`http://localhost:4000/api/links/${link.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      fetchLinks();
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
              <h2 className="text-2xl font-extrabold tracking-tight text-white">Tracking Link Directory</h2>
              <p className="text-xs text-gray-400">All active and paused tracking links across the platform.</p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl transition shadow-lg shadow-blue-600/30"
            >
              <Plus className="w-4 h-4" />
              <span>Create Tracking Link</span>
            </button>
          </div>

          <div className="glass-panel p-5 rounded-2xl border border-gray-800">
            {loading ? (
              <div className="py-12 text-center text-gray-400 text-sm">Loading links...</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-800 text-gray-400 uppercase text-[10px]">
                      <th className="pb-3 font-semibold">Title & Slug</th>
                      <th className="pb-3 font-semibold">Affiliate</th>
                      <th className="pb-3 font-semibold">Destination URL</th>
                      <th className="pb-3 font-semibold">Tracking URL</th>
                      <th className="pb-3 font-semibold">Clicks</th>
                      <th className="pb-3 font-semibold">Status</th>
                      <th className="pb-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/50">
                    {links.map((link) => (
                      <tr key={link.id} className="hover:bg-gray-800/20 transition">
                        <td className="py-3.5">
                          <p className="font-semibold text-gray-200">{link.title || 'Untitled'}</p>
                          <span className="font-mono text-[10px] text-blue-400">/r/{link.slug}</span>
                        </td>
                        <td className="py-3.5 text-gray-300 font-medium">{link.affiliate?.name}</td>
                        <td className="py-3.5 text-gray-400 truncate max-w-xs" title={link.destinationUrl}>
                          <a
                            href={link.destinationUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:underline flex items-center gap-1"
                          >
                            <span>{link.destinationUrl}</span>
                            <ExternalLink className="w-3 h-3 text-gray-500" />
                          </a>
                        </td>
                        <td className="py-3.5 font-mono text-gray-300">
                          <button
                            onClick={() => copyToClipboard(link.trackingUrl, link.id)}
                            className="flex items-center gap-1 px-2 py-1 bg-gray-900 border border-gray-800 rounded hover:border-gray-700 text-xs transition"
                          >
                            {copiedId === link.id ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3 text-gray-400" />
                            )}
                            <span className="truncate max-w-[150px]">{link.trackingUrl}</span>
                          </button>
                        </td>
                        <td className="py-3.5 font-bold text-gray-200">{link.totalClicks || 0}</td>
                        <td className="py-3.5">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              link.status === 'ACTIVE'
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            }`}
                          >
                            {link.status}
                          </span>
                        </td>
                        <td className="py-3.5 text-right">
                          <button
                            onClick={() => toggleStatus(link)}
                            className="p-1.5 text-gray-400 hover:text-amber-400 hover:bg-amber-500/10 rounded transition"
                            title={link.status === 'ACTIVE' ? 'Pause Link' : 'Activate Link'}
                          >
                            <Power className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Modal for Creating Link */}
          {showCreateModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
              <div className="w-full max-w-md glass-panel rounded-2xl border border-gray-800 p-6 space-y-4 shadow-2xl">
                <h3 className="text-lg font-bold text-white">Create New Tracking Link</h3>

                {error && <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-xl">{error}</div>}

                <form onSubmit={handleCreate} className="space-y-4 text-xs">
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-300">Campaign Title</label>
                    <input
                      type="text"
                      placeholder="Summer Festival Discount"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-gray-300">Destination URL *</label>
                    <input
                      type="url"
                      required
                      placeholder="http://localhost:3000/products/deal"
                      value={destinationUrl}
                      onChange={(e) => setDestinationUrl(e.target.value)}
                      className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-gray-300">Custom Slug (Optional)</label>
                    <input
                      type="text"
                      placeholder="diwali-deal (leave blank for random)"
                      value={customSlug}
                      onChange={(e) => setCustomSlug(e.target.value)}
                      className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-blue-500 font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-gray-300">Commission Rate Override % (Optional)</label>
                    <input
                      type="number"
                      step="0.5"
                      placeholder="15.00"
                      value={commissionRate}
                      onChange={(e) => setCommissionRate(e.target.value)}
                      className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowCreateModal(false)}
                      className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold shadow-lg shadow-blue-600/30"
                    >
                      {submitting ? 'Creating...' : 'Create Link'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
