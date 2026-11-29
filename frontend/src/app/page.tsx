'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { Footer } from '../components/layout/Footer';
import { useLanguage } from '../context/LanguageContext';
import { StatusBadge } from '../components/common/StatusBadge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { api } from '../lib/api';
import { GovDocument, SUPPORTED_LANGUAGES } from '../types';
import {
  Search,
  FileText,
  ShieldCheck,
  Download,
  ArrowRight,
  Building2,
  Calendar,
  Eye,
  Languages,
  CheckCircle2,
  Share2
} from 'lucide-react';

export default function PublicHomePage() {
  const { t, currentLanguage } = useLanguage();
  const router = useRouter();

  const [trackRef, setTrackRef] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedLang, setSelectedLang] = useState('');
  const [departments, setDepartments] = useState<any[]>([]);
  const [recentOrders, setRecentOrders] = useState<GovDocument[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch departments
    api.get<{ data: any[] }>('/public/departments')
      .then(res => setDepartments(res.data || []))
      .catch(() => {});

    // Fetch published orders
    api.get<{ data: GovDocument[] }>('/public/documents?limit=6')
      .then(res => {
        setRecentOrders(res.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (trackRef.trim()) {
      router.push(`/track/${encodeURIComponent(trackRef.trim().toUpperCase())}`);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.set('search', searchQuery);
    if (selectedDept) params.set('department', selectedDept);
    if (selectedLang) params.set('language', selectedLang);
    router.push(`/public/documents?${params.toString()}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <PublicNavbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-gradient-to-b from-gov-900 via-gov-950 to-slate-900 text-white pt-12 pb-16 px-4 sm:px-6 lg:px-8 border-b border-gov-800">
          <div className="max-w-5xl mx-auto text-center space-y-4">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-gov-800/80 border border-gov-700 text-xs text-amber-300 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Official Centralized Gazette Repository & Verification System</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white max-w-3xl mx-auto leading-tight">
              {t('portal_title')}
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed">
              {t('portal_subtitle')} — Search, read, translate and verify official government orders across all Indian languages in real-time.
            </p>

            {/* Quick Track Input Bar */}
            <div className="pt-4 max-w-2xl mx-auto">
              <form onSubmit={handleTrackSubmit} className="flex rounded-xl shadow-lg overflow-hidden p-1.5 bg-white">
                <input
                  type="text"
                  value={trackRef}
                  onChange={(e) => setTrackRef(e.target.value)}
                  placeholder={t('track_input_placeholder')}
                  className="flex-1 px-4 py-2 text-xs sm:text-sm text-slate-800 outline-none"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-gov-800 hover:bg-gov-700 text-white text-xs sm:text-sm font-semibold rounded-lg transition-colors flex items-center space-x-1.5 shadow-sm"
                >
                  <Search className="w-4 h-4" />
                  <span>{t('btn_track')}</span>
                </button>
              </form>
            </div>

            {/* Quick 1-Click Test Demo Roles for Evaluators */}
            <div className="pt-3 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-300">
              <span className="text-[11px] font-semibold text-amber-300 flex items-center space-x-1">
                <span>⚡ Quick Test Logins:</span>
              </span>
              <Link
                href="/login"
                className="px-2.5 py-1 rounded-full bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-purple-300 font-medium transition-colors"
              >
                👑 Super Admin
              </Link>
              <Link
                href="/login"
                className="px-2.5 py-1 rounded-full bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-teal-300 font-medium transition-colors"
              >
                ✍️ Govt Officer
              </Link>
              <Link
                href="/login"
                className="px-2.5 py-1 rounded-full bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-amber-300 font-medium transition-colors"
              >
                🔍 Reviewer
              </Link>
              <Link
                href="/public/documents"
                className="px-2.5 py-1 rounded-full bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-blue-300 font-medium transition-colors"
              >
                🌐 Citizen Portal
              </Link>
            </div>
          </div>
        </section>

        {/* Search & Filter Bar Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
          <div className="bg-white rounded-xl shadow-md border border-slate-200 p-4">
            <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="sm:col-span-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('search_placeholder')}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-gov-700 outline-none"
                />
              </div>

              <div>
                <select
                  value={selectedDept}
                  onChange={(e) => setSelectedDept(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-300 bg-white font-medium outline-none cursor-pointer"
                >
                  <option value="">{t('filter_department')} (All)</option>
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
                  <span>{t('btn_search')}</span>
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* Recently Published Government Orders */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
                <FileText className="w-5 h-5 text-gov-800" />
                <span>{t('latest_orders')}</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Authentic gazette documents approved by competent authorities and signed digitally.
              </p>
            </div>
            <Link
              href="/public/documents"
              className="text-xs font-semibold text-gov-800 hover:text-gov-900 flex items-center space-x-1"
            >
              <span>View All Gazette Orders</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner message="Retrieving latest gazette orders from database..." />
          ) : recentOrders.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500 text-xs">
              No orders published yet. Log in to create and publish official documents.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentOrders.map((order) => (
                <div
                  key={order._id}
                  className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    {/* Top Tag & Status */}
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-mono font-bold text-gov-800 bg-gov-50 px-2 py-0.5 rounded border border-gov-100">
                        {order.referenceNo}
                      </span>
                      <StatusBadge status={order.status} size="sm" />
                    </div>

                    {/* Title */}
                    <h3 className="font-bold text-sm text-slate-900 leading-snug line-clamp-2 hover:text-gov-800">
                      <Link href={`/public/documents/${order._id}`}>
                        {order.title}
                      </Link>
                    </h3>

                    {/* Subject snippet */}
                    <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                      {order.subject}
                    </p>

                    {/* Department & Date */}
                    <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 space-y-1">
                      <div className="flex items-center space-x-1.5">
                        <Building2 className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                        <span className="truncate">{order.department?.name || 'Central Administration'}</span>
                      </div>
                      <div className="flex items-center space-x-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                        <span>Published: {new Date(order.publishedAt || order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <Link
                      href={`/public/documents/${order._id}`}
                      className="text-xs font-semibold text-gov-800 hover:text-gov-900 flex items-center space-x-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Read Order</span>
                    </Link>

                    <button
                      onClick={() => api.downloadFile(`/public/documents/${order._id}/pdf`, `${order.referenceNo}.pdf`)}
                      className="flex items-center space-x-1 px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-md border border-slate-200 transition-colors"
                      title="Download Official PDF"
                    >
                      <Download className="w-3.5 h-3.5 text-gov-700" />
                      <span>PDF</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Feature Highlights */}
        <section className="bg-white border-y border-slate-200 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
              <div className="space-y-2 p-4">
                <div className="w-12 h-12 mx-auto rounded-xl bg-gov-50 text-gov-800 flex items-center justify-center">
                  <Languages className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">Multilingual Indian Languages</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Every order is translated into Hindi, Punjabi, Bengali, Tamil, Telugu, and other languages with official glossary preservation.
                </p>
              </div>

              <div className="space-y-2 p-4">
                <div className="w-12 h-12 mx-auto rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">Digital Seal & QR Verification</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Every gazette download includes an official tamper-evident QR verification code linking directly to public database records.
                </p>
              </div>

              <div className="space-y-2 p-4">
                <div className="w-12 h-12 mx-auto rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">Transparent Real-Time Tracking</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Citizens and departments can track document lifecycles from drafting through multi-tier review to official publication.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
