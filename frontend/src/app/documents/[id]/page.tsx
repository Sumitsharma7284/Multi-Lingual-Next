'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Sidebar } from '../../../components/layout/Sidebar';
import { Header } from '../../../components/layout/Header';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { QRCodeDisplay } from '../../../components/common/QRCodeDisplay';
import { LoadingSpinner } from '../../../components/common/LoadingSpinner';
import { useAuth } from '../../../context/AuthContext';
import { api } from '../../../lib/api';
import { getSocket, joinTrackingRoom, leaveTrackingRoom } from '../../../lib/socket';
import { GovDocument, Translation, SUPPORTED_LANGUAGES } from '../../../types';
import {
  FileText,
  ArrowLeft,
  Download,
  Languages,
  CheckCircle,
  XCircle,
  AlertTriangle,
  History,
  Send,
  Building2,
  Calendar,
  Globe,
  Sparkles,
  ShieldCheck,
  Share2
} from 'lucide-react';

export default function DocumentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, hasRole } = useAuth();
  const id = params?.id as string;

  const [doc, setDoc] = useState<GovDocument | null>(null);
  const [translations, setTranslations] = useState<Translation[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'DOCUMENT' | 'TRANSLATIONS' | 'VERSIONS' | 'WORKFLOW'>('DOCUMENT');

  // Translation State
  const [targetLang, setTargetLang] = useState('hi');
  const [translating, setTranslating] = useState(false);
  const [selectedTranslation, setSelectedTranslation] = useState<Translation | null>(null);

  // Workflow Action State
  const [actionRemarks, setActionRemarks] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const fetchDocumentData = async () => {
    try {
      const [docRes, transRes] = await Promise.all([
        api.get<{ success: boolean; data: GovDocument }>(`/documents/${id}`),
        api.get<{ success: boolean; data: Translation[] }>(`/translations/${id}`)
      ]);

      setDoc(docRes.data);
      setTranslations(transRes.data || []);
      if (transRes.data && transRes.data.length > 0) {
        setSelectedTranslation(transRes.data[0]);
      }
    } catch (err: any) {
      console.warn(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchDocumentData();
      joinTrackingRoom(id);

      const socket = getSocket();
      socket.on('document:approved', () => fetchDocumentData());
      socket.on('document:published', () => fetchDocumentData());
      socket.on('document:rejected', () => fetchDocumentData());
      socket.on('document:correction_required', () => fetchDocumentData());

      return () => {
        leaveTrackingRoom(id);
        socket.off('document:approved');
        socket.off('document:published');
        socket.off('document:rejected');
        socket.off('document:correction_required');
      };
    }
  }, [id]);

  const handleGenerateTranslation = async () => {
    setTranslating(true);
    setStatusMessage('');
    try {
      const res = await api.post<{ success: boolean; data: Translation }>('/translations', {
        documentId: id,
        targetLanguage: targetLang
      });
      if (res.data) {
        setTranslations(prev => [res.data, ...prev.filter(t => t.languageCode !== targetLang)]);
        setSelectedTranslation(res.data);
        setStatusMessage(`Translation into ${res.data.languageName} generated successfully.`);
      }
    } catch (err: any) {
      setStatusMessage(`Translation error: ${err.message}`);
    } finally {
      setTranslating(false);
    }
  };

  const handleVerifyTranslation = async (transId: string) => {
    try {
      const res = await api.post<{ success: boolean; data: Translation }>(`/translations/${transId}/verify`, {
        verificationNotes: `Officially certified by ${user?.name} (${user?.role})`
      });
      if (res.data) {
        setTranslations(prev => prev.map(t => t._id === transId ? res.data : t));
        setSelectedTranslation(res.data);
      }
    } catch (err: any) {
      alert(`Verification failed: ${err.message}`);
    }
  };

  const handleWorkflowAction = async (action: 'SUBMIT' | 'APPROVE' | 'REJECT' | 'CORRECTION' | 'PUBLISH') => {
    setActionLoading(true);
    setStatusMessage('');
    try {
      if (action === 'SUBMIT') {
        await api.post(`/documents/${id}/submit`, { remarks: actionRemarks || 'Submitted for official review' });
      } else if (action === 'PUBLISH') {
        await api.post(`/documents/${id}/publish`);
      } else {
        // Find pending approval record or invoke approval route
        const approvalsRes = await api.get<{ data: any[] }>('/approvals/pending');
        const match = approvalsRes.data?.find(a => (a.document?._id || a.document) === id);

        if (match) {
          const endpoint = action === 'APPROVE'
            ? `/approvals/${match._id}/approve`
            : action === 'REJECT'
            ? `/approvals/${match._id}/reject`
            : `/approvals/${match._id}/request-correction`;

          await api.post(endpoint, { remarks: actionRemarks || `Action taken by ${user?.name}` });
        } else {
          // If super admin publishes directly
          if (action === 'APPROVE') {
            await api.post(`/documents/${id}/publish`);
          }
        }
      }
      await fetchDocumentData();
      setActionRemarks('');
    } catch (err: any) {
      setStatusMessage(`Workflow error: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading || !doc) {
    return (
      <div className="flex min-h-screen bg-slate-100">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <Header />
          <div className="flex-1 flex items-center justify-center">
            <LoadingSpinner message="Loading document details and gazette records..." />
          </div>
        </div>
      </div>
    );
  }

  const isReviewerOrAdmin = hasRole('SUPER_ADMIN', 'DEPT_ADMIN', 'REVIEWER');

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        <main className="p-6 space-y-6 flex-1 overflow-y-auto">
          {/* Top Return & Meta Header */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-wrap justify-between items-center gap-4">
            <div className="flex items-center space-x-3">
              <Link
                href="/documents"
                className="p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-600 hover:text-slate-900 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-mono text-xs font-bold text-gov-800 bg-gov-50 px-2.5 py-0.5 rounded border border-gov-100">
                    {doc.referenceNo}
                  </span>
                  <StatusBadge status={doc.status} />
                  <span className="text-[10px] text-slate-500 font-mono">v{doc.currentVersion}</span>
                </div>
                <h1 className="text-base font-bold text-slate-900 mt-1 line-clamp-1">
                  {doc.title}
                </h1>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Link
                href={`/track/${doc.referenceNo}`}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <Share2 className="w-3.5 h-3.5 text-gov-700" />
                <span>Live Tracker</span>
              </Link>

              <button
                onClick={() => api.downloadFile(`/documents/${doc._id}/pdf`, `${doc.referenceNo}.pdf`)}
                className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-gov-900 hover:bg-gov-800 text-white text-xs font-semibold shadow-xs transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                <span>Download Gazette PDF</span>
              </button>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex border-b border-slate-200 bg-white px-5 rounded-t-xl space-x-4 text-xs font-medium pt-2">
            <button
              onClick={() => setActiveTab('DOCUMENT')}
              className={`pb-3 border-b-2 flex items-center space-x-1.5 transition-colors ${
                activeTab === 'DOCUMENT'
                  ? 'border-gov-800 text-gov-900 font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Official Document</span>
            </button>

            <button
              onClick={() => setActiveTab('TRANSLATIONS')}
              className={`pb-3 border-b-2 flex items-center space-x-1.5 transition-colors ${
                activeTab === 'TRANSLATIONS'
                  ? 'border-gov-800 text-gov-900 font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Languages className="w-4 h-4 text-purple-600" />
              <span>Multilingual Hub ({translations.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('VERSIONS')}
              className={`pb-3 border-b-2 flex items-center space-x-1.5 transition-colors ${
                activeTab === 'VERSIONS'
                  ? 'border-gov-800 text-gov-900 font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <History className="w-4 h-4" />
              <span>Revision History ({doc.versions?.length || 1})</span>
            </button>

            <button
              onClick={() => setActiveTab('WORKFLOW')}
              className={`pb-3 border-b-2 flex items-center space-x-1.5 transition-colors ${
                activeTab === 'WORKFLOW'
                  ? 'border-gov-800 text-gov-900 font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Approval & Publishing</span>
            </button>
          </div>

          {/* TAB 1: Main Document View */}
          {activeTab === 'DOCUMENT' && (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Document Letterhead Content */}
              <div className="lg:col-span-3 bg-white p-8 rounded-b-xl rounded-tl-none border border-slate-200 shadow-sm space-y-6">
                <div className="h-1.5 bg-gov-900 rounded-t-sm mb-4"></div>

                {/* Header */}
                <div className="text-center pb-4 border-b border-slate-200">
                  <h2 className="text-sm font-bold text-slate-900 uppercase">GOVERNMENT OF INDIA / STATE ADMINISTRATION</h2>
                  <h3 className="text-xs font-bold text-gov-800 uppercase mt-0.5">
                    {doc.department?.name || 'CENTRAL DEPARTMENT'}
                  </h3>
                  <p className="text-[10px] text-slate-500">Official Gazette Order Publication</p>
                </div>

                {/* Meta details */}
                <div className="flex flex-wrap justify-between text-xs py-2 border-b border-slate-100 text-slate-600">
                  <div>
                    <span className="font-bold text-slate-900">Ref: </span>
                    <span className="font-mono text-gov-800 font-bold">{doc.referenceNo}</span>
                  </div>
                  <div>
                    <span className="font-bold text-slate-900">Date: </span>
                    <span>{new Date(doc.issueDate).toLocaleDateString('en-IN')}</span>
                  </div>
                  <div>
                    <span className="font-bold text-slate-900">Category: </span>
                    <span>{doc.category.replace(/_/g, ' ')}</span>
                  </div>
                  <div>
                    <span className="font-bold text-slate-900">Priority: </span>
                    <span className="uppercase font-semibold">{doc.priority}</span>
                  </div>
                </div>

                {/* Subject */}
                <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="font-bold text-xs text-gov-900">SUBJECT: </span>
                  <span className="text-xs font-semibold text-slate-800">{doc.subject}</span>
                </div>

                {/* Body */}
                <div className="text-xs text-slate-800 whitespace-pre-wrap leading-relaxed min-h-64 font-sans">
                  {doc.body}
                </div>

                {/* Signoff */}
                <div className="pt-6 border-t border-slate-200 flex justify-between items-end">
                  <div className="text-[10px] text-slate-500">
                    <p>Digitally Authenticated Document Record</p>
                    <p className="font-mono">Reference: {doc.referenceNo}</p>
                  </div>
                  <div className="text-right text-xs">
                    <p className="font-bold text-slate-900">By Order and in the name of the</p>
                    <p className="font-bold text-gov-800">Competent Authority,</p>
                    <p className="text-slate-600 mt-1">Authorized Issuing Officer</p>
                  </div>
                </div>
              </div>

              {/* Sidebar Meta & QR Code */}
              <div className="space-y-4">
                <QRCodeDisplay qrCodeUrl={doc.qrCodeUrl} referenceNo={doc.referenceNo} size={110} />

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs text-xs space-y-3">
                  <h4 className="font-bold text-slate-900 border-b border-slate-100 pb-2">Document Metadata</h4>
                  <div>
                    <span className="text-slate-500 block text-[10px] uppercase">Author / Creator</span>
                    <span className="font-medium text-slate-800">{doc.author?.name} ({doc.author?.role})</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px] uppercase">Created At</span>
                    <span>{new Date(doc.createdAt).toLocaleString('en-IN')}</span>
                  </div>
                  {doc.publishedAt && (
                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase">Gazette Published At</span>
                      <span className="font-semibold text-emerald-700">{new Date(doc.publishedAt).toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  {doc.recipients && doc.recipients.length > 0 && (
                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase">Recipients</span>
                      <ul className="list-disc pl-4 mt-1 space-y-0.5 text-slate-700">
                        {doc.recipients.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Multilingual Translation Hub */}
          {activeTab === 'TRANSLATIONS' && (
            <div className="bg-white p-6 rounded-b-xl rounded-tl-none border border-slate-200 shadow-xs space-y-6">
              {/* Translate Action Box */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center space-x-2">
                  <Languages className="w-5 h-5 text-purple-600" />
                  <div>
                    <h3 className="text-xs font-bold text-slate-900">Generate Official Indian Language Translation</h3>
                    <p className="text-[11px] text-slate-500">
                      Translate preserving reference numbers ({doc.referenceNo}), amounts, and terminology.
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <select
                    value={targetLang}
                    onChange={(e) => setTargetLang(e.target.value)}
                    className="text-xs border border-slate-300 rounded-lg px-3 py-1.5 bg-white font-medium outline-none cursor-pointer"
                  >
                    {SUPPORTED_LANGUAGES.filter(l => l.code !== doc.language).map(l => (
                      <option key={l.code} value={l.code}>
                        {l.nativeName} ({l.name})
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={handleGenerateTranslation}
                    disabled={translating}
                    className="flex items-center space-x-1.5 px-4 py-1.5 bg-purple-700 hover:bg-purple-800 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors disabled:opacity-50"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{translating ? 'Translating...' : 'Generate Translation'}</span>
                  </button>
                </div>
              </div>

              {statusMessage && (
                <p className="text-xs bg-purple-50 border border-purple-200 text-purple-900 p-2.5 rounded-lg">
                  {statusMessage}
                </p>
              )}

              {/* Translations List & Side-by-side View */}
              {translations.length === 0 ? (
                <div className="p-8 text-center text-slate-500 text-xs">
                  No translations generated yet. Select a language above and click "Generate Translation".
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Translation language switcher tabs */}
                  <div className="flex flex-wrap gap-2">
                    {translations.map((t) => (
                      <button
                        key={t._id}
                        onClick={() => setSelectedTranslation(t)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center space-x-1.5 transition-colors ${
                          selectedTranslation?._id === t._id
                            ? 'bg-purple-50 border-purple-300 text-purple-900 font-bold'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <Globe className="w-3.5 h-3.5 text-purple-600" />
                        <span>{t.languageName}</span>
                        <span className={`text-[10px] px-1.5 py-0.2 rounded font-semibold ${
                          t.verificationStatus === 'VERIFIED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {t.verificationStatus === 'VERIFIED' ? 'Verified' : 'Pending Review'}
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Side-by-Side Original vs Translated Document */}
                  {selectedTranslation && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                      {/* Original English */}
                      <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-3">
                        <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                          <span className="font-bold text-xs text-slate-800">Original English Text</span>
                          <span className="text-[10px] font-mono text-slate-500">Ref: {doc.referenceNo}</span>
                        </div>
                        <h4 className="font-bold text-xs text-slate-900">{doc.title}</h4>
                        <div className="text-[11px] text-slate-600 italic">{doc.subject}</div>
                        <pre className="text-xs text-slate-800 whitespace-pre-wrap font-sans leading-relaxed border-t border-slate-200 pt-3">
                          {doc.body}
                        </pre>
                      </div>

                      {/* Translated Version */}
                      <div className="bg-purple-50/40 p-5 rounded-xl border border-purple-200 space-y-3">
                        <div className="flex justify-between items-center border-b border-purple-200 pb-2">
                          <span className="font-bold text-xs text-purple-900">
                            {selectedTranslation.languageName} Official Translation
                          </span>
                          {selectedTranslation.verificationStatus !== 'VERIFIED' && isReviewerOrAdmin ? (
                            <button
                              onClick={() => handleVerifyTranslation(selectedTranslation._id)}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[11px] font-semibold transition-colors"
                            >
                              Certify as Verified
                            </button>
                          ) : (
                            <span className="text-[11px] font-semibold text-emerald-700 flex items-center space-x-1">
                              <CheckCircle className="w-3.5 h-3.5" />
                              <span>Verified Translation</span>
                            </span>
                          )}
                        </div>

                        <h4 className="font-bold text-xs text-slate-900">{selectedTranslation.translatedTitle}</h4>
                        <div className="text-[11px] text-purple-900 italic">{selectedTranslation.translatedSubject}</div>
                        <pre className="text-xs text-slate-800 whitespace-pre-wrap font-sans leading-relaxed border-t border-purple-200 pt-3">
                          {selectedTranslation.translatedBody}
                        </pre>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Revision History */}
          {activeTab === 'VERSIONS' && (
            <div className="bg-white p-6 rounded-b-xl rounded-tl-none border border-slate-200 shadow-xs space-y-4">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Document Revision Snapshots
              </h3>
              <div className="divide-y divide-slate-100">
                {(doc.versions || []).map((ver) => (
                  <div key={ver.versionNumber} className="py-4 space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <div className="flex items-center space-x-2">
                        <span className="px-2 py-0.5 rounded bg-gov-100 text-gov-800 font-mono font-bold">
                          v{ver.versionNumber}
                        </span>
                        <span className="font-semibold text-slate-800">{ver.title}</span>
                      </div>
                      <span className="text-slate-400 text-[11px]">
                        {new Date(ver.savedAt).toLocaleString('en-IN')}
                      </span>
                    </div>
                    {ver.changeNotes && (
                      <p className="text-xs text-slate-600 bg-slate-50 p-2 rounded border border-slate-200">
                        {ver.changeNotes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: Approval & Publishing Workflow */}
          {activeTab === 'WORKFLOW' && (
            <div className="bg-white p-6 rounded-b-xl rounded-tl-none border border-slate-200 shadow-xs space-y-6">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                  Official Status Transition
                </h3>
                <div className="flex items-center space-x-2 text-xs">
                  <span className="text-slate-500">Current Lifecycle Stage:</span>
                  <StatusBadge status={doc.status} />
                </div>
              </div>

              {/* Action Form */}
              <div className="space-y-4 max-w-xl">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Official Review Remarks / Instructions
                  </label>
                  <textarea
                    value={actionRemarks}
                    onChange={(e) => setActionRemarks(e.target.value)}
                    placeholder="Enter approval sanction notes, rejection reasons, or requested revisions..."
                    rows={3}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-gov-700 outline-none"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  {doc.status === 'DRAFT' && (
                    <button
                      onClick={() => handleWorkflowAction('SUBMIT')}
                      disabled={actionLoading}
                      className="flex items-center space-x-1.5 px-4 py-2 bg-gov-900 hover:bg-gov-800 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors"
                    >
                      <Send className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Submit for Official Review</span>
                    </button>
                  )}

                  {doc.status === 'UNDER_REVIEW' && isReviewerOrAdmin && (
                    <>
                      <button
                        onClick={() => handleWorkflowAction('APPROVE')}
                        disabled={actionLoading}
                        className="flex items-center space-x-1.5 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Approve Document</span>
                      </button>

                      <button
                        onClick={() => handleWorkflowAction('CORRECTION')}
                        disabled={actionLoading || !actionRemarks}
                        className="flex items-center space-x-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors disabled:opacity-50"
                      >
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Request Correction</span>
                      </button>

                      <button
                        onClick={() => handleWorkflowAction('REJECT')}
                        disabled={actionLoading || !actionRemarks}
                        className="flex items-center space-x-1.5 px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors disabled:opacity-50"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Reject Order</span>
                      </button>
                    </>
                  )}

                  {doc.status === 'APPROVED' && isReviewerOrAdmin && (
                    <button
                      onClick={() => handleWorkflowAction('PUBLISH')}
                      disabled={actionLoading}
                      className="flex items-center space-x-1.5 px-4 py-2 bg-gov-900 hover:bg-gov-800 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors"
                    >
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <span>Publish to Public Gazette</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
