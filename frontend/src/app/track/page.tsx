'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { Footer } from '../../components/layout/Footer';
import { Search, ShieldCheck, ArrowRight, FileText } from 'lucide-react';

export default function TrackSearchPage() {
  const router = useRouter();
  const [referenceNo, setReferenceNo] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (referenceNo.trim()) {
      router.push(`/track/${encodeURIComponent(referenceNo.trim().toUpperCase())}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <PublicNavbar />

      <main className="flex-1 max-w-4xl mx-auto px-4 py-16 w-full space-y-8">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-gov-50 border border-gov-200 text-gov-800 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Digital Order Lifecycle Verification</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Official Government Order Real-Time Tracker
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto">
            Enter the unique reference number printed on any official government notification, office order or circular to track its live processing stage.
          </p>
        </div>

        {/* Input Form */}
        <div className="bg-white p-6 rounded-2xl shadow-md border border-slate-200 max-w-2xl mx-auto">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Government Order Reference Number
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={referenceNo}
                  onChange={(e) => setReferenceNo(e.target.value)}
                  placeholder="e.g. GO-FIN-2026-000101 or GO-2026-000124"
                  className="w-full text-sm font-mono p-3 pl-10 rounded-xl border border-slate-300 focus:ring-2 focus:ring-gov-700 outline-none uppercase"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-4" />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-gov-900 hover:bg-gov-800 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors flex items-center justify-center space-x-2"
            >
              <span>Track Document Processing Stage</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Sample References for Easy Evaluation */}
          <div className="mt-6 pt-4 border-t border-slate-100">
            <p className="text-[11px] font-semibold text-slate-500 mb-2">Sample Reference Numbers:</p>
            <div className="flex flex-wrap gap-2 text-xs font-mono">
              <button
                type="button"
                onClick={() => setReferenceNo('GO-FIN-2026-000101')}
                className="px-2.5 py-1 bg-slate-50 hover:bg-gov-50 text-gov-800 border border-slate-200 rounded transition-colors"
              >
                GO-FIN-2026-000101 (Published)
              </button>
              <button
                type="button"
                onClick={() => setReferenceNo('GO-FIN-2026-000103')}
                className="px-2.5 py-1 bg-slate-50 hover:bg-gov-50 text-gov-800 border border-slate-200 rounded transition-colors"
              >
                GO-FIN-2026-000103 (In Review)
              </button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
