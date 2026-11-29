'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Sidebar } from '../../components/layout/Sidebar';
import { Header } from '../../components/layout/Header';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { api } from '../../lib/api';
import { GovDocument } from '../../types';
import {
  FileText,
  PlusCircle,
  Search,
  Filter,
  Eye,
  Download,
  Building2,
  Calendar,
  Clock
} from 'lucide-react';

export default function DocumentsListPage() {
  const [documents, setDocuments] = useState<GovDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const fetchDocs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (statusFilter) params.set('status', statusFilter);
      if (categoryFilter) params.set('category', categoryFilter);

      const res = await api.get<{ data: GovDocument[] }>(`/documents?${params.toString()}`);
      setDocuments(res.data || []);
    } catch (err) {
      console.warn(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, [statusFilter, categoryFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchDocs();
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        <main className="p-6 space-y-6 flex-1 overflow-y-auto">
          {/* Header Bar */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-wrap justify-between items-center gap-3">
            <div>
              <h1 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
                <FileText className="w-5 h-5 text-gov-800" />
                <span>Government Orders & Official Publications</span>
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage, draft, review, translate and publish authoritative orders across departments.
              </p>
            </div>

            <Link
              href="/documents/new"
              className="flex items-center space-x-1.5 px-4 py-2 bg-gov-900 hover:bg-gov-800 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors"
            >
              <PlusCircle className="w-4 h-4 text-emerald-400" />
              <span>Draft New Order</span>
            </Link>
          </div>

          {/* Search & Filters */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="sm:col-span-2 relative">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by title, subject, or reference number..."
                  className="w-full text-xs p-2.5 pl-8 rounded-lg border border-slate-300 focus:ring-2 focus:ring-gov-700 outline-none"
                />
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3" />
              </div>

              <div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-300 bg-white font-medium outline-none"
                >
                  <option value="">Status: All</option>
                  <option value="DRAFT">Draft</option>
                  <option value="UNDER_REVIEW">Under Review</option>
                  <option value="APPROVED">Approved</option>
                  <option value="PUBLISHED">Published</option>
                  <option value="CORRECTION_REQUIRED">Correction Required</option>
                  <option value="REJECTED">Rejected</option>
                </select>
              </div>

              <div>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-300 bg-white font-medium outline-none"
                >
                  <option value="">Category: All</option>
                  <option value="GOVERNMENT_ORDER">Government Order</option>
                  <option value="OFFICE_ORDER">Office Order</option>
                  <option value="CIRCULAR">Circular</option>
                  <option value="NOTIFICATION">Notification</option>
                  <option value="PUBLIC_NOTICE">Public Notice</option>
                  <option value="POLICY_DOCUMENT">Policy Document</option>
                </select>
              </div>
            </form>
          </div>

          {/* Orders Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            {loading ? (
              <LoadingSpinner message="Loading orders..." />
            ) : documents.length === 0 ? (
              <div className="p-12 text-center text-slate-500 text-xs">
                No government orders found matching criteria.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold uppercase text-[11px] tracking-wider">
                      <th className="py-3 px-4">Ref Number</th>
                      <th className="py-3 px-4">Title & Subject</th>
                      <th className="py-3 px-4">Department</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {documents.map((doc) => (
                      <tr key={doc._id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-gov-800 whitespace-nowrap">
                          {doc.referenceNo}
                        </td>
                        <td className="py-3 px-4 max-w-sm">
                          <Link
                            href={`/documents/${doc._id}`}
                            className="font-bold text-slate-900 hover:text-gov-800 line-clamp-1"
                          >
                            {doc.title}
                          </Link>
                          <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                            {doc.subject}
                          </p>
                        </td>
                        <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                          {doc.department?.name || 'General Administration'}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-medium">
                            {doc.category.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <StatusBadge status={doc.status} size="sm" />
                        </td>
                        <td className="py-3 px-4 text-slate-500 whitespace-nowrap text-[11px]">
                          {new Date(doc.issueDate || doc.createdAt).toLocaleDateString('en-IN')}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                          <Link
                            href={`/documents/${doc._id}`}
                            className="inline-flex items-center space-x-1 px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Details</span>
                          </Link>

                          <button
                            onClick={() => api.downloadFile(`/documents/${doc._id}/pdf`, `${doc.referenceNo}.pdf`)}
                            className="inline-flex items-center space-x-1 px-2.5 py-1 rounded bg-gov-50 hover:bg-gov-100 text-gov-800 font-medium transition-colors border border-gov-200"
                            title="Download PDF"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>PDF</span>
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
