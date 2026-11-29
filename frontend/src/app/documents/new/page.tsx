'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '../../../components/layout/Sidebar';
import { Header } from '../../../components/layout/Header';
import { DocumentEditor } from '../../../components/editor/DocumentEditor';
import { api } from '../../../lib/api';
import { ArrowLeft, FilePlus } from 'lucide-react';
import Link from 'next/link';

export default function CreateDocumentPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSaveDraft = async (data: any) => {
    setSubmitting(true);
    setError('');
    setMessage('');
    try {
      const res = await api.post<{ success: boolean; data: any }>('/documents', {
        ...data,
        status: 'DRAFT'
      });
      setMessage('Draft saved successfully! You can continue editing or submit for review.');
      if (res.data?._id) {
        router.push(`/documents/${res.data._id}`);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to save draft');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitOrder = async (data: any) => {
    setSubmitting(true);
    setError('');
    setMessage('');
    try {
      // Create document
      const res = await api.post<{ success: boolean; data: any }>('/documents', {
        ...data,
        status: 'DRAFT'
      });

      if (res.data?._id) {
        // Submit for review
        await api.post(`/documents/${res.data._id}/submit`, {
          remarks: 'Initial document submission for competent authority review.'
        });
        router.push(`/documents/${res.data._id}`);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to submit document');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        <main className="p-6 space-y-5 flex-1 overflow-y-auto">
          {/* Top Return & Title */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Link
                href="/documents"
                className="p-2 bg-white border border-slate-200 rounded-lg text-slate-600 hover:text-slate-900 transition-colors shadow-xs"
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <div>
                <h1 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
                  <FilePlus className="w-5 h-5 text-gov-800" />
                  <span>Draft New Government Order / Notification</span>
                </h1>
                <p className="text-xs text-slate-500">
                  Compose official administrative communication with AI drafting and voice dictation.
                </p>
              </div>
            </div>
          </div>

          {message && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-xs font-medium">
              {message}
            </div>
          )}

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-800 text-xs font-medium">
              {error}
            </div>
          )}

          <DocumentEditor
            onSaveDraft={handleSaveDraft}
            onSubmitOrder={handleSubmitOrder}
            isSubmitting={submitting}
          />
        </main>
      </div>
    </div>
  );
}
