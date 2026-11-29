'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { PublicNavbar } from '../../../components/layout/PublicNavbar';
import { Footer } from '../../../components/layout/Footer';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { LoadingSpinner } from '../../../components/common/LoadingSpinner';
import { api } from '../../../lib/api';
import { getSocket, joinTrackingRoom, leaveTrackingRoom } from '../../../lib/socket';
import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  Building2,
  Calendar,
  FileText,
  Download,
  ArrowLeft,
  Share2
} from 'lucide-react';

export default function DocumentLiveTrackingPage() {
  const params = useParams();
  const rawRef = params?.referenceNo as string;
  const referenceNo = rawRef ? decodeURIComponent(rawRef).toUpperCase() : '';

  const [trackData, setTrackData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [realtimeNotice, setRealtimeNotice] = useState('');

  const fetchTracking = async () => {
    try {
      const res = await api.get<{ success: boolean; data: any }>(`/public/track/${referenceNo}`);
      setTrackData(res.data);
    } catch (err: any) {
      setError(err.message || 'Unable to find document with this reference number.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (referenceNo) {
      fetchTracking();
      joinTrackingRoom(referenceNo);

      const socket = getSocket();
      socket.on('document:published', (data) => {
        setRealtimeNotice(`Live Alert: Order ${referenceNo} has just been officially published!`);
        fetchTracking();
      });
      socket.on('document:submitted', () => {
        setRealtimeNotice(`Live Alert: Document stage updated to Submitted.`);
        fetchTracking();
      });
      socket.on('document:approved', () => {
        setRealtimeNotice(`Live Alert: Competent authority approval recorded.`);
        fetchTracking();
      });

      return () => {
        leaveTrackingRoom(referenceNo);
        socket.off('document:published');
        socket.off('document:submitted');
        socket.off('document:approved');
      };
    }
  }, [referenceNo]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <PublicNavbar />

      <main className="flex-1 max-w-4xl mx-auto px-4 py-10 w-full space-y-6">
        {/* Return Button */}
        <div className="flex justify-between items-center">
          <Link
            href="/track"
            className="inline-flex items-center space-x-1.5 text-xs font-semibold text-gov-800 hover:text-gov-900"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Track Another Reference Number</span>
          </Link>

          <div className="flex items-center space-x-1 text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Real-Time Socket Connected</span>
          </div>
        </div>

        {realtimeNotice && (
          <div className="p-3 bg-blue-50 border border-blue-200 text-blue-900 rounded-xl text-xs font-semibold animate-in fade-in">
            {realtimeNotice}
          </div>
        )}

        {loading ? (
          <LoadingSpinner message={`Querying official gazette ledger for ${referenceNo}...`} />
        ) : error ? (
          <div className="bg-white p-8 rounded-2xl border border-rose-200 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-full bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
              !
            </div>
            <h2 className="text-base font-bold text-slate-900">Reference Number Not Found</h2>
            <p className="text-xs text-slate-500">{error}</p>
            <Link
              href="/track"
              className="inline-block mt-2 px-4 py-2 bg-gov-900 text-white rounded-lg text-xs font-semibold"
            >
              Try Again
            </Link>
          </div>
        ) : trackData ? (
          <div className="space-y-6">
            {/* Top Tracking Card */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <div>
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
                    Gazette Reference
                  </span>
                  <span className="text-lg font-mono font-bold text-gov-900">
                    {trackData.referenceNo}
                  </span>
                </div>
                <StatusBadge status={trackData.status} />
              </div>

              <h2 className="text-base font-bold text-slate-900 leading-snug">
                {trackData.title}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100 text-xs text-slate-600">
                <div className="flex items-center space-x-2">
                  <Building2 className="w-4 h-4 text-gov-700 flex-shrink-0" />
                  <span className="truncate">{trackData.department?.name || 'Administrative Department'}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-gov-700 flex-shrink-0" />
                  <span>Issue Date: {new Date(trackData.issueDate).toLocaleDateString('en-IN')}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>{trackData.isPublished ? 'Published to Gazette' : 'Processing in Department'}</span>
                </div>
              </div>
            </div>

            {/* Lifecycle Stages Timeline */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Official Order Lifecycle & Processing Stages
              </h3>

              <div className="relative pl-6 space-y-8 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200">
                {trackData.trackingStages?.map((stage: any, index: number) => (
                  <div key={index} className="relative flex items-start space-x-4">
                    <div
                      className={`absolute -left-6 w-5 h-5 rounded-full flex items-center justify-center text-white ring-4 ring-white ${
                        stage.completed ? 'bg-emerald-600' : 'bg-slate-300'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </div>

                    <div className="flex-1 space-y-0.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className={`font-bold ${stage.completed ? 'text-slate-900' : 'text-slate-400'}`}>
                          {stage.label}
                        </span>
                        {stage.date && (
                          <span className="text-[11px] text-slate-400">
                            {new Date(stage.date).toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500">
                        {stage.completed
                          ? 'Stage verified and recorded in administrative register.'
                          : 'Pending completion by department officer.'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Public Access Link if Published */}
            {trackData.isPublished && trackData.publicDocumentId && (
              <div className="bg-emerald-50 border border-emerald-200 p-5 rounded-2xl flex flex-wrap justify-between items-center gap-3">
                <div className="space-y-0.5">
                  <h4 className="text-xs font-bold text-emerald-900">This order is officially published and public.</h4>
                  <p className="text-[11px] text-emerald-700">You can view the full text or download the official gazette PDF.</p>
                </div>
                <div className="flex items-center space-x-2">
                  <Link
                    href={`/public/documents/${trackData.publicDocumentId}`}
                    className="px-4 py-2 bg-gov-900 text-white rounded-lg text-xs font-semibold hover:bg-gov-800 transition-colors"
                  >
                    Read Public Order
                  </Link>
                  <button
                    onClick={() => api.downloadFile(`/public/documents/${trackData.publicDocumentId}/pdf`, `${trackData.referenceNo}.pdf`)}
                    className="px-3.5 py-2 bg-white border border-emerald-300 text-emerald-900 rounded-lg text-xs font-semibold hover:bg-emerald-100 transition-colors flex items-center space-x-1"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download PDF</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : null}
      </main>

      <Footer />
    </div>
  );
}
