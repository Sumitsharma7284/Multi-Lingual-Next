'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Sidebar } from '../../components/layout/Sidebar';
import { Header } from '../../components/layout/Header';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { api } from '../../lib/api';
import { Invoice } from '../../types';
import { Receipt, PlusCircle, Download, Eye, Building2 } from 'lucide-react';

export default function InvoicesListPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchInvoices = async () => {
    try {
      const res = await api.get<{ data: Invoice[] }>('/invoices');
      setInvoices(res.data || []);
    } catch (err) {
      console.warn(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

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
                <Receipt className="w-5 h-5 text-gov-800" />
                <span>Multilingual Invoices & Official Challans</span>
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Generate official government billing challans and invoices with QR verification in multiple Indian languages.
              </p>
            </div>

            <Link
              href="/invoices/new"
              className="flex items-center space-x-1.5 px-4 py-2 bg-gov-900 hover:bg-gov-800 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors"
            >
              <PlusCircle className="w-4 h-4 text-emerald-400" />
              <span>Create New Invoice</span>
            </Link>
          </div>

          {/* List Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            {loading ? (
              <LoadingSpinner message="Loading invoice history..." />
            ) : invoices.length === 0 ? (
              <div className="p-12 text-center text-slate-500 text-xs">
                No invoices generated yet. Click "Create New Invoice" to issue official challan.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold uppercase text-[11px] tracking-wider">
                      <th className="py-3 px-4">Invoice No</th>
                      <th className="py-3 px-4">Recipient</th>
                      <th className="py-3 px-4">Department</th>
                      <th className="py-3 px-4">Items</th>
                      <th className="py-3 px-4">Tax (GST)</th>
                      <th className="py-3 px-4">Total Amount</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4 text-right">Download PDF</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {invoices.map((inv) => (
                      <tr key={inv._id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-gov-800">
                          {inv.invoiceNo}
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-semibold text-slate-900 block">{inv.recipient.name}</span>
                          <span className="text-[11px] text-slate-500">{inv.recipient.organization || '-'}</span>
                        </td>
                        <td className="py-3 px-4 text-slate-700">
                          {inv.department?.name}
                        </td>
                        <td className="py-3 px-4 text-slate-600">
                          {inv.items?.length || 0} items
                        </td>
                        <td className="py-3 px-4 text-slate-600">
                          {inv.currency} {inv.taxAmount.toLocaleString('en-IN')} ({inv.taxRate}%)
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-900">
                          {inv.currency} {inv.totalAmount.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4 text-slate-500 text-[11px]">
                          {new Date(inv.createdAt).toLocaleDateString('en-IN')}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => api.downloadFile(`/invoices/${inv._id}/pdf`, `${inv.invoiceNo}.pdf`)}
                            className="inline-flex items-center space-x-1 px-3 py-1 bg-gov-50 hover:bg-gov-100 text-gov-800 border border-gov-200 rounded font-semibold transition-colors"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>PDF Challan</span>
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
