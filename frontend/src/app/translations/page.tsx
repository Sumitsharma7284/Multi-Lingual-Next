'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Sidebar } from '../../components/layout/Sidebar';
import { Header } from '../../components/layout/Header';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { api } from '../../lib/api';
import { GovDocument, SUPPORTED_LANGUAGES } from '../../types';
import { Languages, Globe, Eye, Sparkles, CheckCircle, ShieldCheck } from 'lucide-react';

export default function TranslationsHubPage() {
  const [documents, setDocuments] = useState<GovDocument[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<{ data: GovDocument[] }>('/documents')
      .then(res => setDocuments(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        <main className="p-6 space-y-6 flex-1 overflow-y-auto">
          {/* Header */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex justify-between items-center">
            <div>
              <h1 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
                <Languages className="w-5 h-5 text-purple-700" />
                <span>Multilingual Translation & Verification Hub</span>
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Bhashini-compatible NMT engine for high-accuracy translation of government orders with token preservation.
              </p>
            </div>
            <span className="px-3 py-1 bg-purple-50 border border-purple-200 text-purple-800 rounded-full text-xs font-semibold">
              12 Indian Languages Enabled
            </span>
          </div>

          {/* Languages Supported Grid */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Supported Official Languages & Scripts
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
              {SUPPORTED_LANGUAGES.map((lang) => (
                <div key={lang.code} className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-center">
                  <div className="text-xs font-bold text-slate-900">{lang.nativeName}</div>
                  <div className="text-[11px] text-slate-600">{lang.name}</div>
                  <span className="text-[10px] text-purple-700 font-mono mt-0.5 inline-block">{lang.script}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Documents Translation Status Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-slate-50">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Document Translation Matrix
              </h3>
            </div>

            {loading ? (
              <LoadingSpinner message="Loading translation matrix..." />
            ) : documents.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-xs">
                No orders registered yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold uppercase text-[11px] tracking-wider">
                      <th className="py-3 px-4">Ref Number</th>
                      <th className="py-3 px-4">Title</th>
                      <th className="py-3 px-4">Source Lang</th>
                      <th className="py-3 px-4">Department</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Translation Workspace</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {documents.map((d) => (
                      <tr key={d._id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-gov-800">
                          {d.referenceNo}
                        </td>
                        <td className="py-3 px-4 max-w-xs font-semibold text-slate-900 truncate">
                          {d.title}
                        </td>
                        <td className="py-3 px-4 uppercase font-mono text-slate-600">
                          {d.language}
                        </td>
                        <td className="py-3 px-4 text-slate-700">
                          {d.department?.name}
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            {d.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <Link
                            href={`/documents/${d._id}`}
                            className="inline-flex items-center space-x-1 px-3 py-1 bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200 rounded font-semibold transition-colors"
                          >
                            <Languages className="w-3.5 h-3.5" />
                            <span>Translate & Verify</span>
                          </Link>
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
