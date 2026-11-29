'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  FileText,
  Save,
  Send,
  Eye,
  Edit3,
  Mic,
  Sparkles,
  ShieldCheck,
  CheckCircle,
  HelpCircle,
  UploadCloud,
  Paperclip,
  Trash2
} from 'lucide-react';
import { DocumentCategory, DocumentPriority } from '../../types';
import { VoiceDictationModal } from './VoiceDictationModal';
import { AiWritingAssistantModal } from './AiWritingAssistantModal';
import { MissingFieldsAlert } from './MissingFieldsAlert';
import { api } from '../../lib/api';

interface DepartmentOption {
  _id: string;
  name: string;
  code: string;
}

interface DocumentEditorProps {
  initialData?: any;
  onSaveDraft: (data: any) => Promise<void>;
  onSubmitOrder: (data: any) => Promise<void>;
  isSubmitting?: boolean;
}

export const DocumentEditor: React.FC<DocumentEditorProps> = ({
  initialData,
  onSaveDraft,
  onSubmitOrder,
  isSubmitting = false
}) => {
  const [title, setTitle] = useState(initialData?.title || '');
  const [subject, setSubject] = useState(initialData?.subject || '');
  const [category, setCategory] = useState<DocumentCategory>(initialData?.category || 'GOVERNMENT_ORDER');
  const [priority, setPriority] = useState<DocumentPriority>(initialData?.priority || 'ROUTINE');
  const [departmentId, setDepartmentId] = useState(initialData?.department?._id || initialData?.department || '');
  const [body, setBody] = useState(initialData?.body || '');
  const [recipientsText, setRecipientsText] = useState(initialData?.recipients?.join(', ') || '');
  const [issueDate, setIssueDate] = useState(initialData?.issueDate ? initialData.issueDate.substring(0, 10) : new Date().toISOString().substring(0, 10));
  const [effectiveDate, setEffectiveDate] = useState(initialData?.effectiveDate ? initialData.effectiveDate.substring(0, 10) : new Date().toISOString().substring(0, 10));
  
  const [departments, setDepartments] = useState<DepartmentOption[]>([]);
  const [isPreview, setIsPreview] = useState(false);
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [hasValidated, setHasValidated] = useState(false);
  const [attachments, setAttachments] = useState<any[]>(initialData?.attachments || []);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const newItems = Array.from(files).map(file => ({
      filename: file.name,
      originalName: file.name,
      mimeType: file.type || 'application/pdf',
      size: file.size,
      url: `/uploads/${file.name}`,
      uploadedAt: new Date().toISOString()
    }));
    setAttachments(prev => [...prev, ...newItems]);
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  useEffect(() => {
    // Load departments
    api.get<{ data: DepartmentOption[] }>('/departments')
      .then(res => {
        setDepartments(res.data || []);
        if (!departmentId && res.data && res.data.length > 0) {
          setDepartmentId(res.data[0]._id);
        }
      })
      .catch(() => {});
  }, []);

  const handleValidateFields = async () => {
    try {
      const res = await api.post<{ success: boolean; data: any[] }>('/ai/suggest-fields', {
        title,
        subject,
        body,
        category,
        department: departmentId,
        recipients: recipientsText.split(',').map((s: string) => s.trim()).filter(Boolean),
        effectiveDate
      });
      setSuggestions(res.data || []);
      setHasValidated(true);
    } catch (err) {
      console.warn(err);
    }
  };

  const getFormData = () => {
    const recipients = recipientsText.split(',').map((s: string) => s.trim()).filter(Boolean);
    return {
      title,
      subject,
      category,
      priority,
      department: departmentId,
      body,
      recipients,
      issueDate,
      effectiveDate,
      attachments
    };
  };

  const handleSave = async () => {
    await onSaveDraft(getFormData());
  };

  const handleSubmit = async () => {
    await handleValidateFields();
    await onSubmitOrder(getFormData());
  };

  const wordCount = body.trim() ? body.trim().split(/\s+/).length : 0;
  const charCount = body.length;

  const selectedDept = departments.find(d => d._id === departmentId);

  return (
    <div className="space-y-6">
      {/* Editor Top Actions Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={() => setIsPreview(false)}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              !isPreview ? 'bg-gov-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Editor</span>
          </button>
          <button
            type="button"
            onClick={() => setIsPreview(true)}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              isPreview ? 'bg-gov-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Gazette Preview</span>
          </button>
        </div>

        {/* AI & Voice Tools */}
        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={() => setIsVoiceOpen(true)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Mic className="w-3.5 h-3.5 text-gov-700" />
            <span>Voice Dictation</span>
          </button>

          <button
            type="button"
            onClick={() => setIsAiOpen(true)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 border border-indigo-200 text-xs font-medium text-indigo-900 hover:bg-indigo-100 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>AI Writing Assistant</span>
          </button>

          <button
            type="button"
            onClick={handleValidateFields}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Check Fields</span>
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={handleSave}
            disabled={isSubmitting}
            className="flex items-center space-x-1.5 px-4 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Draft</span>
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting || !title || !subject || !body}
            className="flex items-center space-x-1.5 px-4 py-1.5 rounded-lg bg-gov-900 text-white text-xs font-medium hover:bg-gov-800 transition-colors shadow-xs disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5 text-emerald-400" />
            <span>Submit for Review</span>
          </button>
        </div>
      </div>

      {/* Field Suggestions Alert */}
      {hasValidated && (
        <MissingFieldsAlert
          suggestions={suggestions}
          onApplySuggestion={(field, val) => {
            if (field === 'title') setTitle(val);
            if (field === 'recipients') setRecipientsText(val);
          }}
        />
      )}

      {/* Main Content Area */}
      {!isPreview ? (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-5">
          {/* Top Form Fields Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Issuing Department <span className="text-rose-500">*</span>
              </label>
              <select
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-300 bg-white font-medium focus:ring-2 focus:ring-gov-700 outline-none"
              >
                {departments.map((dept) => (
                  <option key={dept._id} value={dept._id}>
                    {dept.name} ({dept.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Document Category <span className="text-rose-500">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as DocumentCategory)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-300 bg-white font-medium focus:ring-2 focus:ring-gov-700 outline-none"
              >
                <option value="GOVERNMENT_ORDER">Government Order (GO)</option>
                <option value="OFFICE_ORDER">Office Order (OO)</option>
                <option value="CIRCULAR">Circular (CIR)</option>
                <option value="NOTIFICATION">Notification (NOTIF)</option>
                <option value="PUBLIC_NOTICE">Public Notice (PN)</option>
                <option value="POLICY_DOCUMENT">Policy Document (POL)</option>
                <option value="ADMINISTRATIVE_INSTRUCTION">Administrative Instruction</option>
                <option value="RECRUITMENT_NOTIFICATION">Recruitment Notification</option>
                <option value="OTHER">Other Official Document</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as DocumentPriority)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-300 bg-white font-medium focus:ring-2 focus:ring-gov-700 outline-none"
              >
                <option value="ROUTINE">Routine</option>
                <option value="URGENT">Urgent</option>
                <option value="IMMEDIATE">Immediate</option>
              </select>
            </div>
          </div>

          {/* Dates & Reference Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Issue Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-gov-700 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Effective Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={effectiveDate}
                onChange={(e) => setEffectiveDate(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-gov-700 outline-none"
              />
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Official Document Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Sanction of Special Financial Grant for Digital Infrastructure Modernization"
              className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-gov-700 outline-none"
            />
          </div>

          {/* Subject */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Subject Line <span className="text-rose-500">*</span>
            </label>
            <textarea
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              rows={2}
              placeholder="Concise official summary of the matter and competent authority sanctions..."
              className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-gov-700 outline-none"
            />
          </div>

          {/* Recipients */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Recipients / Target Audience (comma-separated)
            </label>
            <input
              type="text"
              value={recipientsText}
              onChange={(e) => setRecipientsText(e.target.value)}
              placeholder="e.g. All District Magistrates, Directorate of Accounts, Guard File"
              className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-gov-700 outline-none"
            />
          </div>

          {/* Main Body Editor */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-semibold text-slate-700">
                Official Order Body Content <span className="text-rose-500">*</span>
              </label>
              <div className="text-[11px] text-slate-500 font-mono">
                {wordCount} words | {charCount} chars
              </div>
            </div>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={14}
              placeholder="Draft the official stipulations, paragraphs, financial sanctions, or administrative instructions here..."
              className="w-full text-xs font-mono p-3.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-gov-700 outline-none leading-relaxed"
            />
          </div>

          {/* Drag and Drop Supporting Attachments */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <label className="block text-xs font-semibold text-slate-700">
              Supporting Attachments & Official Documents (PDF, DOCX, Images)
            </label>

            <div
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleFileUpload(e.dataTransfer.files);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`p-6 border-2 border-dashed rounded-xl flex flex-col items-center justify-center text-center cursor-pointer transition-colors ${
                isDragging
                  ? 'border-gov-700 bg-gov-50'
                  : 'border-slate-300 bg-slate-50 hover:bg-slate-100/80 hover:border-slate-400'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.docx,.doc,.png,.jpg,.jpeg"
                onChange={(e) => handleFileUpload(e.target.files)}
                className="hidden"
              />
              <UploadCloud className="w-8 h-8 text-gov-700 mb-2" />
              <p className="text-xs font-bold text-slate-800">
                Drag and drop official files here, or <span className="text-gov-700 underline">browse</span>
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Supports official annexures, financial sanctions, or scanned signatures (Max 10MB each)
              </p>
            </div>

            {/* Uploaded File List */}
            {attachments.length > 0 && (
              <div className="space-y-1.5 pt-1">
                {attachments.map((file, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  >
                    <div className="flex items-center space-x-2 truncate">
                      <Paperclip className="w-4 h-4 text-gov-700 flex-shrink-0" />
                      <span className="font-semibold text-slate-800 truncate">{file.originalName || file.filename}</span>
                      <span className="text-[10px] text-slate-500">
                        ({Math.round((file.size || 0) / 1024)} KB)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); removeAttachment(idx); }}
                      className="text-slate-400 hover:text-rose-600 p-1"
                      title="Remove attachment"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Official Gazette Letterhead Preview */
        <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm max-w-4xl mx-auto">
          {/* Top Border */}
          <div className="h-1.5 bg-gov-900 rounded-t-sm mb-6"></div>

          {/* Official Letterhead */}
          <div className="text-center pb-6 border-b border-slate-200">
            <h2 className="text-base font-bold text-slate-900 uppercase tracking-wide">
              GOVERNMENT OF INDIA / STATE ADMINISTRATION
            </h2>
            <h3 className="text-sm font-bold text-gov-800 uppercase mt-0.5">
              {selectedDept?.name || 'CENTRAL ADMINISTRATIVE DEPARTMENT'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Official Gazette Publication & Order Management Portal
            </p>
          </div>

          {/* Meta Details Bar */}
          <div className="flex justify-between items-center py-4 border-b border-slate-100 text-xs text-slate-700">
            <div>
              <span className="font-bold text-slate-900">Reference: </span>
              <span className="font-mono text-gov-800 font-semibold">{initialData?.referenceNo || 'GO-DRAFT-2026-XXXXXX'}</span>
            </div>
            <div>
              <span className="font-bold text-slate-900">Date: </span>
              <span>{issueDate}</span>
            </div>
            <div>
              <span className="font-bold text-slate-900">Priority: </span>
              <span className="uppercase font-semibold text-amber-700">{priority}</span>
            </div>
          </div>

          {/* Subject Block */}
          <div className="my-5 p-3.5 bg-slate-50 rounded-lg border border-slate-200">
            <span className="font-bold text-xs text-gov-900">SUBJECT: </span>
            <span className="text-xs font-semibold text-slate-800">{subject || 'No subject entered yet.'}</span>
          </div>

          {/* Document Content */}
          <div className="my-6 text-xs text-slate-800 whitespace-pre-wrap leading-relaxed font-sans min-h-64">
            {body || 'Official order body content will appear here...'}
          </div>

          {/* Signoff Block */}
          <div className="mt-8 pt-6 border-t border-slate-200 flex justify-between items-end">
            <div className="text-[11px] text-slate-500">
              <p>Digitally Authenticated Document</p>
              <p className="font-mono">Verification: Scan QR on official published copy</p>
            </div>
            <div className="text-right text-xs">
              <p className="font-bold text-slate-900">By Order and in the name of the</p>
              <p className="font-bold text-gov-800">Competent Authority,</p>
              <p className="text-slate-600 mt-1">Authorized Issuing Officer</p>
            </div>
          </div>
        </div>
      )}

      {/* Voice Dictation Modal */}
      <VoiceDictationModal
        isOpen={isVoiceOpen}
        onClose={() => setIsVoiceOpen(false)}
        onInsertText={(spokenText) => {
          setBody((prev: string) => prev ? `${prev}\n\n${spokenText}` : spokenText);
        }}
      />

      {/* AI Assistant Modal */}
      <AiWritingAssistantModal
        isOpen={isAiOpen}
        onClose={() => setIsAiOpen(false)}
        currentSubject={subject}
        currentBody={body}
        category={category}
        departmentName={selectedDept?.name || 'Administrative Department'}
        onApplyDraft={(draft) => {
          if (draft.title) setTitle(draft.title);
          if (draft.body) setBody(draft.body);
        }}
      />
    </div>
  );
};
