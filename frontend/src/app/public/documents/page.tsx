'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { PublicNavbar } from '../../../components/layout/PublicNavbar';
import { Footer } from '../../../components/layout/Footer';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { LoadingSpinner } from '../../../components/common/LoadingSpinner';
import { api } from '../../../lib/api';
import { GovDocument, SUPPORTED_LANGUAGES } from '../../../types';
import {
  Search,
  FileText,
  Download,
  Eye,
  Building2,
  Calendar,
  Languages,
  ShieldCheck
} from 'lucide-react';

function PublicDocumentsContent() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get('search') || '';
  const initialDept = searchParams.get('department') || '';
  const initialLang = searchParams.get('language') || '';

  const [search, setSearch] = useState(initialSearch);
  const [department, setDepartment] = useState(initialDept);
  const [language, setLanguage] = useState(initialLang);
  const [category, setCategory] = useState('');

  const [documents, setDocuments] = useState<GovDocument[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<{ data: any[] }>('/public/departments')
      .then(res => setDepartments(res.data || []))
      .catch(() => {});
  }, []);

  const fetchPublicDocs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (department) params.set('department', department);
      if (category) params.set('category', category);
      if (language) params.set('language', language);

      const res = await api.get<{ data: GovDocument[] }>(`/public/documents?${params.toString()}`);
      setDocuments(res.data || []);
    } catch (err) {
      console.warn(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPublicDocs();
  }, [department, category, language]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchPublicDocs();
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <PublicNavbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-6">
        {/* Header */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900 flex items-center space-x-2">
              <FileText className="w-5 h-5 text-gov-800" />
              <span>Public Government Gazette Order Repository</span>
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Access officially sanctioned and digitally signed public notifications, office orders, and policy circulars.
            </p>
          </div>
          <span className="hidden sm:inline-flex items-center space-x-1 text-xs text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 font-semibold">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Official Gazette Records</span>
          </span>
        </div>

        {/* Filter Controls */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="sm:col-span-2 relative">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search published orders by title, subject, or ref number..."
                className="w-full text-xs p-2.5 pl-8 rounded-lg border border-slate-300 focus:ring-2 focus:ring-gov-700 outline-none"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3" />
            </div>

            <div>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-300 bg-white font-medium outline-none cursor-pointer"
              >
                <option value="">Department: All</option>
                {departments.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <button
                type="submit"
                className="w-full py-2.5 px-4 bg-gov-900 hover:bg-gov-800 text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center space-x-1.5 shadow-xs"
              >
                <Search className="w-4 h-4" />
                <span>Search</span>
              </button>
            </div>
          </form>
        </div>

        {/* Orders Grid */}
        {loading ? (
          <LoadingSpinner message="Searching published gazette documents..." />
        ) : documents.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500 text-xs">
            No published government orders match your search criteria.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {documents.map((order) => (
              <div
                key={order._id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-mono font-bold text-gov-800 bg-gov-50 px-2 py-0.5 rounded border border-gov-100">
                      {order.referenceNo}
                    </span>
                    <span className="text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded uppercase font-medium">
                      {order.category.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <h3 className="font-bold text-sm text-slate-900 leading-snug line-clamp-2 hover:text-gov-800">
                    <Link href={`/public/documents/${order._id}`}>
                      {order.title}
                    </Link>
                  </h3>

                  <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                    {order.subject}
                  </p>

                  <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 space-y-1">
                    <div className="flex items-center space-x-1.5">
                      <Building2 className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                      <span className="truncate">{order.department?.name || 'Central Administration'}</span>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                      <span>Published: {new Date(order.publishedAt || order.createdAt).toLocaleDateString('en-IN')}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <Link
                    href={`/public/documents/${order._id}`}
                    className="text-xs font-semibold text-gov-800 hover:text-gov-900 flex items-center space-x-1"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Gazette Text</span>
                  </Link>

                  <button
                    onClick={() => api.downloadFile(`/public/documents/${order._id}/pdf`, `${order.referenceNo}.pdf`)}
                    className="flex items-center space-x-1 px-3 py-1 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-md border border-slate-200 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5 text-gov-700" />
                    <span>Official PDF</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default function PublicDocumentsPage() {
  return (
    <Suspense fallback={<LoadingSpinner message="Loading gazette documents..." />}>
      <PublicDocumentsContent />
    </Suspense>
  );
}
