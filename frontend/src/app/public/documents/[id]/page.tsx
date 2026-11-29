'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { PublicNavbar } from '../../../../components/layout/PublicNavbar';
import { Footer } from '../../../../components/layout/Footer';
import { QRCodeDisplay } from '../../../../components/common/QRCodeDisplay';
import { LoadingSpinner } from '../../../../components/common/LoadingSpinner';
import { api } from '../../../../lib/api';
import { GovDocument, Translation, SUPPORTED_LANGUAGES } from '../../../../types';
import {
  FileText,
  ArrowLeft,
  Download,
  Languages,
  Building2,
  Calendar,
  ShieldCheck,
  Globe,
  Share2,
  Sparkles
} from 'lucide-react';

export default function PublicDocumentViewPage() {
  const params = useParams();
  const id = params?.id as string;

  const [doc, setDoc] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeLang, setActiveLang] = useState<string>('en');

  useEffect(() => {
    if (id) {
      api.get<{ success: boolean; data: any }>(`/public/documents/${id}`)
        .then(res => {
          setDoc(res.data);
          setActiveLang(res.data?.language || 'en');
        })
        .catch(err => console.warn(err))
        .finally(() => setLoading(false));
    }
  }, [id]);

  if (loading || !doc) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <PublicNavbar />
        <div className="flex-1 flex items-center justify-center">
          <LoadingSpinner message="Retrieving authentic gazette record..." />
        </div>
        <Footer />
      </div>
    );
  }

  const translations: any[] = doc.availableTranslations || [];
  const currentTranslation = translations.find(t => t.languageCode === activeLang);

  const displayTitle = currentTranslation?.translatedTitle || doc.title;
  const displaySubject = currentTranslation?.translatedSubject || doc.subject;
  const displayBody = currentTranslation?.translatedBody || doc.body;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <PublicNavbar />

      <main className="flex-1 max-w-5xl mx-auto px-4 py-8 w-full space-y-6">
        {/* Top Return & Action Bar */}
        <div className="flex flex-wrap justify-between items-center gap-3">
          <Link
            href="/public/documents"
            className="inline-flex items-center space-x-1.5 text-xs font-semibold text-gov-800 hover:text-gov-900"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Gazette Directory</span>
          </Link>

          <div className="flex items-center space-x-2">
            <Link
              href={`/track/${doc.referenceNo}`}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Share2 className="w-3.5 h-3.5 text-gov-700" />
              <span>Track Lifecycle</span>
            </Link>

            <button
              onClick={() => api.downloadFile(`/public/documents/${doc._id}/pdf`, `${doc.referenceNo}.pdf`)}
              className="flex items-center space-x-1.5 px-4 py-1.5 rounded-lg bg-gov-900 hover:bg-gov-800 text-white text-xs font-semibold shadow-xs transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span>Download Official PDF</span>
            </button>
          </div>
        </div>

        {/* Language Switcher Bar */}
        {translations.length > 0 && (
          <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center space-x-2 text-xs font-semibold text-slate-700">
              <Languages className="w-4 h-4 text-purple-700" />
              <span>Read Gazette Order in Available Languages:</span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setActiveLang(doc.language || 'en')}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                  activeLang === (doc.language || 'en')
                    ? 'bg-gov-900 text-white font-bold'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                Original ({doc.language?.toUpperCase() || 'EN'})
              </button>

              {translations.map((t) => (
                <button
                  key={t.languageCode}
                  onClick={() => setActiveLang(t.languageCode)}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                    activeLang === t.languageCode
                      ? 'bg-gov-900 text-white font-bold'
                      : 'bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200'
                  }`}
                >
                  {t.languageName}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Official AI Executive Summary & Key Directives */}
        {doc.aiSummary && (
          <div className="bg-gradient-to-r from-gov-50/90 via-teal-50/40 to-slate-50 p-5 rounded-2xl border border-gov-200/80 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center space-x-2">
                <div className="w-7 h-7 rounded-lg bg-gov-800 text-amber-300 flex items-center justify-center shadow-xs">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-gov-900 uppercase tracking-wide">
                    Official AI Executive Summary & Gazette Intelligence
                  </h3>
                  <p className="text-[10px] text-slate-500">Automated key directives and financial sanction extraction</p>
                </div>
              </div>
              {doc.aiSummary.financialSanctions?.length > 0 && (
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 text-[11px] font-bold font-mono">
                  Sanction: {doc.aiSummary.financialSanctions[0]}
                </span>
              )}
            </div>

            <p className="text-xs text-slate-700 leading-relaxed font-medium">
              {doc.aiSummary.summary}
            </p>

            {doc.aiSummary.keyPoints?.length > 0 && (
              <div className="pt-2 border-t border-slate-200/60 space-y-1">
                <p className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Key Directives & Action Items:</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
                  {doc.aiSummary.keyPoints.map((pt: string, idx: number) => (
                    <div key={idx} className="flex items-start space-x-1.5 text-[11px] text-slate-600">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-600 mt-1 flex-shrink-0"></span>
                      <span>{pt}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Main Gazette Letterhead Presentation */}
        <div className="bg-white p-8 sm:p-12 rounded-2xl border border-slate-200 shadow-md space-y-6">
          <div className="h-1.5 bg-gov-900 rounded-t-sm mb-4"></div>

          {/* Letterhead */}
          <div className="text-center pb-6 border-b border-slate-200 space-y-1">
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 uppercase tracking-wider">
              GOVERNMENT OF INDIA / STATE ADMINISTRATION
            </h2>
            <h3 className="text-xs sm:text-sm font-bold text-gov-800 uppercase">
              {doc.department?.name || 'CENTRAL ADMINISTRATIVE DEPARTMENT'}
            </h3>
            <p className="text-[11px] text-slate-500">
              Official Digital Gazette Publication | Authentic State Record
            </p>
          </div>

          {/* Metadata Row */}
          <div className="flex flex-wrap justify-between text-xs py-3 border-b border-slate-100 text-slate-700">
            <div>
              <span className="font-bold text-slate-900">Reference: </span>
              <span className="font-mono text-gov-800 font-bold">{doc.referenceNo}</span>
            </div>
            <div>
              <span className="font-bold text-slate-900">Issue Date: </span>
              <span>{new Date(doc.issueDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
            </div>
            <div>
              <span className="font-bold text-slate-900">Category: </span>
              <span className="uppercase">{doc.category.replace(/_/g, ' ')}</span>
            </div>
            <div>
              <span className="font-bold text-slate-900">Status: </span>
              <span className="text-emerald-700 font-bold">OFFICIALLY PUBLISHED</span>
            </div>
          </div>

          {/* Subject Box */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <span className="font-bold text-xs text-gov-900">SUBJECT: </span>
            <span className="text-xs font-semibold text-slate-800 leading-relaxed">{displaySubject}</span>
          </div>

          {/* Body Content */}
          <div className="text-xs sm:text-sm text-slate-800 whitespace-pre-wrap leading-relaxed min-h-64 font-sans">
            {displayBody}
          </div>

          {/* Signoff & Official Seal Footer */}
          <div className="pt-8 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
            <div className="flex items-center space-x-3">
              <QRCodeDisplay qrCodeUrl={doc.qrCodeUrl} referenceNo={doc.referenceNo} size={85} />
              <div className="text-[11px] text-slate-500 space-y-0.5">
                <p className="font-semibold text-slate-700">Digitally Authenticated Official Document</p>
                <p>Public Gazette Verification Verified</p>
                <p className="font-mono text-[10px]">Reference: {doc.referenceNo}</p>
              </div>
            </div>

            <div className="text-left sm:text-right text-xs">
              <p className="font-bold text-slate-900">By Order and in the name of the</p>
              <p className="font-bold text-gov-800">Competent Authority,</p>
              <p className="text-slate-600 mt-1">Authorized Issuing Officer</p>
              <p className="text-slate-500 text-[10px]">{doc.department?.name}</p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
