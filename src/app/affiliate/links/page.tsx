'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { Navbar } from '../../../components/Navbar';
import { Sidebar } from '../../../components/Sidebar';
import { Link2, Plus, Copy, Check, ExternalLink } from 'lucide-react';

export default function AffiliateLinksPage() {
  const { authFetch } = useAuth();
  const [links, setLinks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // New Link State
  const [destinationUrl, setDestinationUrl] = useState('');
  const [title, setTitle] = useState('');
  const [customSlug, setCustomSlug] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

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

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setSubmitting(true);

    try {
      const res = await authFetch('http://localhost:4000/api/links', {
        method: 'POST',
        body: JSON.stringify({
          destinationUrl,
          title,
          customSlug,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate link');
      }

      setMsg({ type: 'success', text: `Tracking link created! URL: ${data.link.trackingUrl}` });
      setDestinationUrl('');
      setTitle('');
      setCustomSlug('');
      fetchLinks();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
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
              <h2 className="text-2xl font-extrabold tracking-tight text-white">My Tracking Links</h2>
              <p className="text-xs text-gray-400">Generate unique tracking links for your promotional channels.</p>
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

          {/* Form */}
          <div className="glass-panel p-5 rounded-2xl border border-gray-800 space-y-4">
            <h3 className="font-bold text-sm text-gray-100 flex items-center gap-2">
              <Plus className="w-4 h-4 text-blue-400" />
              Create Custom Campaign Link
            </h3>

            <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="font-semibold text-gray-300 block mb-1">Destination URL *</label>
                <input
                  type="url"
                  required
                  placeholder="http://localhost:3000/shop/deal"
                  value={destinationUrl}
                  onChange={(e) => setDestinationUrl(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="font-semibold text-gray-300 block mb-1">Campaign Label</label>
                <input
                  type="text"
                  placeholder="YouTube Video Banner"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="font-semibold text-gray-300 block mb-1">Custom Slug (Optional)</label>
                <input
                  type="text"
                  placeholder="yt-summer-sale"
                  value={customSlug}
                  onChange={(e) => setCustomSlug(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div className="sm:col-span-3 flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition shadow-lg shadow-blue-600/30 disabled:opacity-50"
                >
                  {submitting ? 'Generating...' : 'Create Tracking Link'}
                </button>
              </div>
            </form>
          </div>

          {/* Links List */}
          <div className="glass-panel p-5 rounded-2xl border border-gray-800">
            {loading ? (
              <div className="py-8 text-center text-gray-400 text-sm">Loading your links...</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-800 text-gray-400 uppercase text-[10px]">
                      <th className="pb-3 font-semibold">Title & Slug</th>
                      <th className="pb-3 font-semibold">Destination URL</th>
                      <th className="pb-3 font-semibold">Tracking URL</th>
                      <th className="pb-3 font-semibold">Clicks</th>
                      <th className="pb-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/50">
                    {links.map((link) => (
                      <tr key={link.id} className="hover:bg-gray-800/20 transition">
                        <td className="py-3.5">
                          <p className="font-semibold text-gray-200">{link.title || 'Campaign'}</p>
                          <span className="font-mono text-[10px] text-blue-400">/r/{link.slug}</span>
                        </td>
                        <td className="py-3.5 text-gray-400 truncate max-w-xs">{link.destinationUrl}</td>
                        <td className="py-3.5 font-mono text-gray-300">
                          <button
                            onClick={() => copyToClipboard(link.trackingUrl, link.id)}
                            className="flex items-center gap-1 px-2.5 py-1 bg-gray-900 border border-gray-800 rounded hover:border-gray-700 text-xs transition"
                          >
                            {copiedId === link.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5 text-gray-400" />
                            )}
                            <span className="truncate max-w-[180px]">{link.trackingUrl}</span>
                          </button>
                        </td>
                        <td className="py-3.5 font-bold text-gray-200">{link.totalClicks || 0}</td>
                        <td className="py-3.5 text-right">
                          <button
                            onClick={() => copyToClipboard(link.trackingUrl, link.id)}
                            className="px-3 py-1 bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 border border-blue-500/30 rounded-lg text-xs font-semibold transition"
                          >
                            Copy Link
                          </button>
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
