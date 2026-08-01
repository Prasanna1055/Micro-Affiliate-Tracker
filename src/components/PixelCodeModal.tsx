'use client';

import React, { useState } from 'react';
import { X, Copy, Check } from 'lucide-react';

interface PixelCodeModalProps {
  onClose: () => void;
}

export const PixelCodeModal: React.FC<PixelCodeModalProps> = ({ onClose }) => {
  const [copied, setCopied] = useState(false);

  const snippet = `<!-- Micro-Affiliate Conversion Tracking Pixel -->
<script src="http://localhost:4002/api/conversions/pixel.js"></script>
<script>
  // Call this on your checkout thank-you / confirmation page:
  if (window.MicroAffiliate) {
    window.MicroAffiliate.trackOrder({
      orderId: "ORD-98432",   // Replace with your actual store order ID
      orderValue: 149.99     // Replace with actual order value ($)
    });
  }
</script>`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl glass-panel rounded-2xl border border-gray-800 p-6 space-y-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-800 pb-4">
          <div>
            <h3 className="text-lg font-bold text-white">Conversion Tracking Pixel Integration</h3>
            <p className="text-xs text-gray-400">Embed this script on your e-commerce store checkout confirmation page.</p>
          </div>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-white rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          <p className="text-xs text-gray-300">
            When a buyer completes a purchase, this snippet reads the high-speed tracking cookie (<code className="text-blue-400 bg-blue-500/10 px-1 py-0.5 rounded">maff_track</code>), attributes the sale to the correct affiliate, and calculates their commission.
          </p>

          <div className="relative">
            <pre className="p-4 rounded-xl bg-gray-950 border border-gray-800 text-xs font-mono text-emerald-400 overflow-x-auto">
              {snippet}
            </pre>
            <button
              onClick={copyToClipboard}
              className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs transition border border-gray-700"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy Code'}</span>
            </button>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-semibold transition"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
