'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Sidebar } from '../../components/layout/Sidebar';
import { Header } from '../../components/layout/Header';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { api } from '../../lib/api';
import { Approval } from '../../types';
import {
  CheckSquare,
  CheckCircle,
  XCircle,
  AlertTriangle,
  FileText,
  Building2,
  Calendar,
  Eye,
  MessageSquare
} from 'lucide-react';

export default function ApprovalsPage() {
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApproval, setSelectedApproval] = useState<Approval | null>(null);
  const [remarks, setRemarks] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [feedback, setFeedback] = useState('');

  const fetchApprovals = async () => {
    setLoading(true);
    try {
      const res = await api.get<{ data: Approval[] }>('/approvals/pending');
      setApprovals(res.data || []);
    } catch (err) {
      console.warn(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApprovals();
  }, []);

  const handleAction = async (action: 'APPROVE' | 'REJECT' | 'CORRECTION') => {
    if (!selectedApproval) return;
    setActionLoading(true);
    setFeedback('');

    try {
      const endpoint = action === 'APPROVE'
        ? `/approvals/${selectedApproval._id}/approve`
        : action === 'REJECT'
        ? `/approvals/${selectedApproval._id}/reject`
        : `/approvals/${selectedApproval._id}/request-correction`;

      await api.post(endpoint, { remarks: remarks || 'Action confirmed by reviewer' });
      setFeedback(`Document ${selectedApproval.document?.referenceNo} marked as ${action}.`);
      setSelectedApproval(null);
      setRemarks('');
      await fetchApprovals();
    } catch (err: any) {
      setFeedback(`Action failed: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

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
                <CheckSquare className="w-5 h-5 text-gov-800" />
                <span>Document Approval & Review Inbox</span>
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Review submitted draft orders, examine stipulations, request corrections, or authorize official approval.
              </p>
            </div>
            <span className="px-3 py-1 bg-amber-50 border border-amber-200 text-amber-800 rounded-full text-xs font-semibold">
              {approvals.length} Pending Actions
            </span>
          </div>

          {feedback && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-medium">
              {feedback}
            </div>
          )}

          {/* Table / List */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            {loading ? (
              <LoadingSpinner message="Checking pending approval queue..." />
            ) : approvals.length === 0 ? (
              <div className="p-12 text-center text-slate-500 text-xs">
                All assigned orders have been reviewed. No pending approvals in your queue.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold uppercase text-[11px] tracking-wider">
                      <th className="py-3 px-4">Ref Number</th>
                      <th className="py-3 px-4">Title & Subject</th>
                      <th className="py-3 px-4">Department</th>
                      <th className="py-3 px-4">Author</th>
                      <th className="py-3 px-4">Submitted At</th>
                      <th className="py-3 px-4 text-right">Review Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {approvals.map((app) => (
                      <tr key={app._id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-gov-800">
                          {app.document?.referenceNo || 'Pending'}
                        </td>
                        <td className="py-3 px-4 max-w-sm">
                          <Link
                            href={`/documents/${app.document?._id}`}
                            className="font-bold text-slate-900 hover:text-gov-800 line-clamp-1"
                          >
                            {app.document?.title}
                          </Link>
                          <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                            {app.document?.subject}
                          </p>
                        </td>
                        <td className="py-3 px-4 text-slate-700">
                          {app.document?.department?.name}
                        </td>
                        <td className="py-3 px-4 text-slate-600">
                          {app.document?.author?.name}
                        </td>
                        <td className="py-3 px-4 text-slate-400 text-[11px]">
                          {new Date(app.createdAt).toLocaleDateString('en-IN')}
                        </td>
                        <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                          <Link
                            href={`/documents/${app.document?._id}`}
                            className="inline-flex items-center space-x-1 px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Inspect</span>
                          </Link>
                          <button
                            onClick={() => setSelectedApproval(app)}
                            className="inline-flex items-center space-x-1 px-3 py-1 rounded bg-gov-900 hover:bg-gov-800 text-white font-semibold shadow-xs"
                          >
                            <CheckSquare className="w-3.5 h-3.5" />
                            <span>Take Action</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Action Modal */}
          {selectedApproval && (
            <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="bg-white rounded-xl shadow-xl w-full max-w-lg border border-slate-200 overflow-hidden animate-in fade-in">
                <div className="bg-gov-900 text-white px-5 py-3.5 flex justify-between items-center">
                  <h3 className="font-semibold text-sm">
                    Review Order: {selectedApproval.document?.referenceNo}
                  </h3>
                  <button onClick={() => setSelectedApproval(null)} className="text-slate-300 hover:text-white">
                    ✕
                  </button>
                </div>

                <div className="p-5 space-y-4">
                  <div>
                    <h4 className="font-bold text-xs text-slate-900">{selectedApproval.document?.title}</h4>
                    <p className="text-xs text-slate-600 mt-1">{selectedApproval.document?.subject}</p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Reviewer Remarks / Instructions <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                      placeholder="Enter formal sanction remarks, required corrections, or rejection notes..."
                      rows={3}
                      className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-gov-700 outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2">
                    <button
                      onClick={() => handleAction('APPROVE')}
                      disabled={actionLoading}
                      className="flex items-center justify-center space-x-1 py-2 px-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold transition-colors"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>

                    <button
                      onClick={() => handleAction('CORRECTION')}
                      disabled={actionLoading || !remarks}
                      className="flex items-center justify-center space-x-1 py-2 px-3 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold transition-colors disabled:opacity-50"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Correction</span>
                    </button>

                    <button
                      onClick={() => handleAction('REJECT')}
                      disabled={actionLoading || !remarks}
                      className="flex items-center justify-center space-x-1 py-2 px-3 bg-rose-700 hover:bg-rose-800 text-white rounded-lg text-xs font-semibold transition-colors disabled:opacity-50"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
