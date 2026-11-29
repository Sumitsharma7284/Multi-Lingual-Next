'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Sidebar } from '../../../components/layout/Sidebar';
import { Header } from '../../../components/layout/Header';
import { api } from '../../../lib/api';
import { ArrowLeft, Receipt, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../../../types';

interface InvoiceItemRow {
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export default function CreateInvoicePage() {
  const router = useRouter();
  const [departments, setDepartments] = useState<any[]>([]);
  const [departmentId, setDepartmentId] = useState('');
  const [language, setLanguage] = useState('en');

  // Recipient Details
  const [recipientName, setRecipientName] = useState('');
  const [recipientOrg, setRecipientOrg] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [recipientAddress, setRecipientAddress] = useState('');
  const [recipientTaxId, setRecipientTaxId] = useState('');

  // Items
  const [items, setItems] = useState<InvoiceItemRow[]>([
    { description: 'Quarterly Cloud Computing & Database Hosting Services', quantity: 1, unitPrice: 75000, amount: 75000 }
  ]);

  const [taxRate, setTaxRate] = useState<number>(18);
  const [notes, setNotes] = useState('Payment to be deposited into Consolidated Fund Treasury Account within 30 days.');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get<{ data: any[] }>('/departments')
      .then(res => {
        setDepartments(res.data || []);
        if (res.data && res.data.length > 0) {
          setDepartmentId(res.data[0]._id);
        }
      })
      .catch(() => {});
  }, []);

  const handleItemChange = (index: number, field: keyof InvoiceItemRow, val: any) => {
    const updated = [...items];
    (updated[index] as any)[field] = val;
    if (field === 'quantity' || field === 'unitPrice') {
      const q = Number(updated[index].quantity) || 0;
      const u = Number(updated[index].unitPrice) || 0;
      updated[index].amount = q * u;
    }
    setItems(updated);
  };

  const addItem = () => {
    setItems([...items, { description: '', quantity: 1, unitPrice: 0, amount: 0 }]);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const subtotal = items.reduce((acc, curr) => acc + (curr.amount || 0), 0);
  const taxAmount = (subtotal * taxRate) / 100;
  const totalAmount = subtotal + taxAmount;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const res = await api.post<{ success: boolean; data: any }>('/invoices', {
        recipient: {
          name: recipientName,
          organization: recipientOrg,
          email: recipientEmail,
          address: recipientAddress,
          taxId: recipientTaxId
        },
        department: departmentId,
        language,
        items,
        taxRate,
        notes
      });

      if (res.data?._id) {
        router.push('/invoices');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to create invoice');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        <main className="p-6 space-y-6 flex-1 overflow-y-auto">
          {/* Header */}
          <div className="flex items-center space-x-3">
            <Link
              href="/invoices"
              className="p-2 bg-white border border-slate-200 rounded-lg text-slate-600 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
                <Receipt className="w-5 h-5 text-gov-800" />
                <span>Create Official Multilingual Invoice / Challan</span>
              </h1>
              <p className="text-xs text-slate-500">
                Issue digitally verifiable government invoices with itemized entries, tax calculation, and QR code verification.
              </p>
            </div>
          </div>

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-6">
            {/* Dept and Language */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4 border-b border-slate-100">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Issuing Department</label>
                <select
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-300 bg-white font-medium outline-none"
                >
                  {departments.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.name} ({d.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Invoice Language</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-300 bg-white font-medium outline-none"
                >
                  {SUPPORTED_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.nativeName} ({l.name})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Recipient Details */}
            <div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
                Recipient / Billed To Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Recipient Name *</label>
                  <input
                    type="text"
                    required
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="e.g. Bharat Informatics Services"
                    className="w-full text-xs p-2 rounded-lg border border-slate-300 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Organization</label>
                  <input
                    type="text"
                    value={recipientOrg}
                    onChange={(e) => setRecipientOrg(e.target.value)}
                    placeholder="e.g. BIS Pvt Ltd"
                    className="w-full text-xs p-2 rounded-lg border border-slate-300 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Tax / GST Number</label>
                  <input
                    type="text"
                    value={recipientTaxId}
                    onChange={(e) => setRecipientTaxId(e.target.value)}
                    placeholder="e.g. 07AAAAA0000A1Z5"
                    className="w-full text-xs p-2 rounded-lg border border-slate-300 outline-none font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Items Table */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Itemized Entries
                </h3>
                <button
                  type="button"
                  onClick={addItem}
                  className="flex items-center space-x-1 text-xs font-semibold text-gov-800 hover:text-gov-900"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Line Item</span>
                </button>
              </div>

              <div className="space-y-2">
                {items.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center bg-slate-50 p-2 rounded-lg border border-slate-200">
                    <div className="col-span-6">
                      <input
                        type="text"
                        required
                        value={item.description}
                        onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                        placeholder="Description of service / equipment..."
                        className="w-full text-xs p-2 rounded border border-slate-300 outline-none"
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="number"
                        min={1}
                        required
                        value={item.quantity}
                        onChange={(e) => handleItemChange(idx, 'quantity', Number(e.target.value))}
                        placeholder="Qty"
                        className="w-full text-xs p-2 rounded border border-slate-300 outline-none text-center"
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="number"
                        min={0}
                        required
                        value={item.unitPrice}
                        onChange={(e) => handleItemChange(idx, 'unitPrice', Number(e.target.value))}
                        placeholder="Unit Price"
                        className="w-full text-xs p-2 rounded border border-slate-300 outline-none text-right"
                      />
                    </div>
                    <div className="col-span-1 text-right text-xs font-bold text-slate-800">
                      ₹{item.amount.toLocaleString('en-IN')}
                    </div>
                    <div className="col-span-1 text-center">
                      <button
                        type="button"
                        onClick={() => removeItem(idx)}
                        disabled={items.length === 1}
                        className="text-slate-400 hover:text-rose-600 disabled:opacity-30"
                      >
                        <Trash2 className="w-4 h-4 mx-auto" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Calculations Box */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-50 p-4 rounded-xl border border-slate-200 gap-4">
              <div className="space-y-1 w-full sm:w-1/2">
                <label className="block text-xs font-medium text-slate-700">Official Notes / Treasury Bank Head</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  className="w-full text-xs p-2 rounded border border-slate-300 outline-none"
                />
              </div>

              <div className="w-full sm:w-72 space-y-1 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal:</span>
                  <span className="font-semibold text-slate-900">₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between items-center text-slate-600">
                  <span>Tax / GST:</span>
                  <div className="flex items-center space-x-1">
                    <select
                      value={taxRate}
                      onChange={(e) => setTaxRate(Number(e.target.value))}
                      className="text-xs p-0.5 border border-slate-300 rounded"
                    >
                      <option value={0}>0%</option>
                      <option value={5}>5%</option>
                      <option value={12}>12%</option>
                      <option value={18}>18%</option>
                      <option value={28}>28%</option>
                    </select>
                    <span className="font-semibold text-slate-900">₹{taxAmount.toLocaleString('en-IN')}</span>
                  </div>
                </div>
                <div className="border-t border-slate-200 pt-1 flex justify-between font-bold text-sm text-gov-900">
                  <span>Total Amount:</span>
                  <span>₹{totalAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-2 pt-2">
              <Link
                href="/invoices"
                className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting || !recipientName}
                className="flex items-center space-x-1.5 px-5 py-2 bg-gov-900 hover:bg-gov-800 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>{submitting ? 'Generating...' : 'Issue & Download Challan'}</span>
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
