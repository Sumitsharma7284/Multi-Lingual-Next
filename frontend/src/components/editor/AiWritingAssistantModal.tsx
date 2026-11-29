'use client';

import React, { useState } from 'react';
import { Sparkles, Wand2, Check, X, FileText, CheckCheck, RefreshCw } from 'lucide-react';
import { api } from '../../lib/api';
import { DocumentCategory } from '../../types';

interface AiWritingAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentSubject: string;
  currentBody: string;
  category: DocumentCategory;
  departmentName: string;
  onApplyDraft: (draft: { title?: string; body: string }) => void;
}

export const AiWritingAssistantModal: React.FC<AiWritingAssistantModalProps> = ({
  isOpen,
  onClose,
  currentSubject,
  currentBody,
  category,
  departmentName,
  onApplyDraft
}) => {
  const [activeTab, setActiveTab] = useState<'DRAFT' | 'IMPROVE' | 'GRAMMAR' | 'SUMMARIZE'>('DRAFT');
  const [keyPointsInput, setKeyPointsInput] = useState('');
  const [targetText, setTargetText] = useState(currentBody);
  const [generatedResult, setGeneratedResult] = useState<{ title?: string; body: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  if (!isOpen) return null;

  const handleGenerateDraft = async () => {
    setLoading(true);
    setStatusMessage('Synthesizing authoritative administrative order draft...');
    try {
      const points = keyPointsInput.split('\n').filter(p => p.trim().length > 0);
      const res = await api.post<{ success: boolean; data: { title: string; body: string } }>('/ai/generate', {
        category,
        departmentName,
        subject: currentSubject || 'Administrative Implementation and Sanction Order',
        keyPoints: points
      });

      if (res.data) {
        setGeneratedResult({ title: res.data.title, body: res.data.body });
        setStatusMessage('Official draft generated. Review and click "Apply to Document".');
      }
    } catch (err: any) {
      setStatusMessage(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleImproveWriting = async () => {
    setLoading(true);
    setStatusMessage('Formalizing tone into official government phrasing...');
    try {
      const res = await api.post<{ success: boolean; data: { improvedText: string } }>('/ai/improve', {
        text: targetText || currentBody,
        action: 'formalize'
      });
      if (res.data) {
        setGeneratedResult({ body: res.data.improvedText });
        setStatusMessage('Tone formalized to gazette publishing standards.');
      }
    } catch (err: any) {
      setStatusMessage(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCorrectGrammar = async () => {
    setLoading(true);
    setStatusMessage('Checking syntax and official punctuation...');
    try {
      const res = await api.post<{ success: boolean; data: { correctedText: string; corrections: string[] } }>('/ai/correct-grammar', {
        text: targetText || currentBody
      });
      if (res.data) {
        setGeneratedResult({ body: res.data.correctedText });
        setStatusMessage(`Grammar corrected (${res.data.corrections.length} improvements made).`);
      }
    } catch (err: any) {
      setStatusMessage(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSummarize = async () => {
    setLoading(true);
    setStatusMessage('Generating executive summary...');
    try {
      const res = await api.post<{ success: boolean; data: { summary: string; keyPoints: string[] } }>('/ai/summarize', {
        text: targetText || currentBody
      });
      if (res.data) {
        const summaryText = `EXECUTIVE SUMMARY:\n${res.data.summary}\n\nKEY STIPULATIONS:\n${res.data.keyPoints.map((k, i) => `${i + 1}. ${k}`).join('\n')}`;
        setGeneratedResult({ body: summaryText });
        setStatusMessage('Summary generated.');
      }
    } catch (err: any) {
      setStatusMessage(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    if (generatedResult) {
      onApplyDraft(generatedResult);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-gov-900 text-white px-5 py-3.5 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <h3 className="font-semibold text-sm">AI Writing Assistant for Official Orders</h3>
          </div>
          <button onClick={onClose} className="text-slate-300 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-5 pt-2 space-x-2 text-xs font-medium">
          <button
            onClick={() => { setActiveTab('DRAFT'); setGeneratedResult(null); }}
            className={`px-3 py-2 border-b-2 transition-colors ${
              activeTab === 'DRAFT'
                ? 'border-gov-800 text-gov-900 font-bold bg-white rounded-t-md'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Draft from Points
          </button>
          <button
            onClick={() => { setActiveTab('IMPROVE'); setGeneratedResult(null); }}
            className={`px-3 py-2 border-b-2 transition-colors ${
              activeTab === 'IMPROVE'
                ? 'border-gov-800 text-gov-900 font-bold bg-white rounded-t-md'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Formalize Tone
          </button>
          <button
            onClick={() => { setActiveTab('GRAMMAR'); setGeneratedResult(null); }}
            className={`px-3 py-2 border-b-2 transition-colors ${
              activeTab === 'GRAMMAR'
                ? 'border-gov-800 text-gov-900 font-bold bg-white rounded-t-md'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Correct Grammar
          </button>
          <button
            onClick={() => { setActiveTab('SUMMARIZE'); setGeneratedResult(null); }}
            className={`px-3 py-2 border-b-2 transition-colors ${
              activeTab === 'SUMMARIZE'
                ? 'border-gov-800 text-gov-900 font-bold bg-white rounded-t-md'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Summarize
          </button>
        </div>

        {/* Tab Body */}
        <div className="p-5 space-y-4 max-h-[60vh] overflow-y-auto">
          {activeTab === 'DRAFT' && (
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700">Subject / Matter:</label>
                <p className="text-xs text-slate-800 font-medium bg-slate-50 p-2 rounded border border-slate-200 mt-1">
                  {currentSubject || 'General administrative order'}
                </p>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">
                  Key Points / Directives (one per line):
                </label>
                <textarea
                  value={keyPointsInput}
                  onChange={(e) => setKeyPointsInput(e.target.value)}
                  placeholder="e.g. Sanction ₹50 Lakhs for regional center&#10;Work to be completed by 31 March 2026&#10;Director to submit compliance report"
                  rows={4}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-300 mt-1 focus:ring-2 focus:ring-gov-700 outline-none"
                />
              </div>
              <button
                onClick={handleGenerateDraft}
                disabled={loading}
                className="flex items-center space-x-1.5 px-4 py-2 bg-gov-800 text-white rounded-lg text-xs font-medium hover:bg-gov-700 transition-colors shadow-sm disabled:opacity-50"
              >
                <Wand2 className="w-4 h-4 text-amber-400" />
                <span>{loading ? 'Synthesizing...' : 'Generate Official Draft'}</span>
              </button>
            </div>
          )}

          {activeTab === 'IMPROVE' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-600">
                Transforms colloquial notes and passive draft sentences into official authoritative government gazette vocabulary.
              </p>
              <textarea
                value={targetText}
                onChange={(e) => setTargetText(e.target.value)}
                rows={4}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-gov-700 outline-none"
              />
              <button
                onClick={handleImproveWriting}
                disabled={loading || !targetText}
                className="flex items-center space-x-1.5 px-4 py-2 bg-gov-800 text-white rounded-lg text-xs font-medium hover:bg-gov-700 transition-colors shadow-sm disabled:opacity-50"
              >
                <Wand2 className="w-4 h-4 text-amber-400" />
                <span>{loading ? 'Enhancing...' : 'Formalize Tone'}</span>
              </button>
            </div>
          )}

          {activeTab === 'GRAMMAR' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-600">
                Checks spelling, sentence punctuation, official capitalization, and standard numbering.
              </p>
              <textarea
                value={targetText}
                onChange={(e) => setTargetText(e.target.value)}
                rows={4}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-gov-700 outline-none"
              />
              <button
                onClick={handleCorrectGrammar}
                disabled={loading || !targetText}
                className="flex items-center space-x-1.5 px-4 py-2 bg-gov-800 text-white rounded-lg text-xs font-medium hover:bg-gov-700 transition-colors shadow-sm disabled:opacity-50"
              >
                <CheckCheck className="w-4 h-4 text-emerald-400" />
                <span>{loading ? 'Validating...' : 'Correct Grammar & Punctuation'}</span>
              </button>
            </div>
          )}

          {activeTab === 'SUMMARIZE' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-600">
                Synthesizes an administrative executive summary, extracts financial sanction amounts, and isolates key actionable directives.
              </p>
              <textarea
                value={targetText}
                onChange={(e) => setTargetText(e.target.value)}
                placeholder="Order text to summarize (defaults to current document body)..."
                rows={4}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-gov-700 outline-none"
              />
              <button
                onClick={handleSummarize}
                disabled={loading || (!targetText && !currentBody)}
                className="flex items-center space-x-1.5 px-4 py-2 bg-gov-800 text-white rounded-lg text-xs font-medium hover:bg-gov-700 transition-colors shadow-sm disabled:opacity-50"
              >
                <FileText className="w-4 h-4 text-amber-400" />
                <span>{loading ? 'Synthesizing...' : 'Summarize Order & Extract Directives'}</span>
              </button>
            </div>
          )}

          {statusMessage && (
            <p className="text-[11px] text-gov-800 font-medium bg-gov-50 p-2 rounded border border-gov-200">
              {statusMessage}
            </p>
          )}

          {/* Result Preview Box */}
          {generatedResult && (
            <div className="mt-4 p-3 bg-slate-50 border border-slate-300 rounded-lg space-y-2">
              <div className="flex justify-between items-center text-xs font-semibold text-slate-800">
                <span>AI Generated Content Preview:</span>
                <span className="text-[10px] text-slate-500 font-normal">Editable after insertion</span>
              </div>
              <pre className="text-xs font-mono bg-white p-3 rounded border border-slate-200 whitespace-pre-wrap max-h-48 overflow-y-auto text-slate-800">
                {generatedResult.body}
              </pre>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-5 py-3 border-t border-slate-200 flex justify-end space-x-2">
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            disabled={!generatedResult}
            className="flex items-center space-x-1.5 px-4 py-1.5 text-xs font-medium bg-gov-900 text-white hover:bg-gov-800 rounded-lg transition-colors disabled:opacity-50 shadow-sm"
          >
            <Check className="w-4 h-4 text-emerald-400" />
            <span>Apply to Document</span>
          </button>
        </div>
      </div>
    </div>
  );
};
