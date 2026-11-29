'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { Footer } from '../../components/layout/Footer';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { api } from '../../lib/api';
import { Building2, Mail, Phone, ArrowRight, ShieldCheck } from 'lucide-react';

export default function DepartmentsDirectoryPage() {
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<{ data: any[] }>('/public/departments')
      .then(res => setDepartments(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <PublicNavbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900 flex items-center space-x-2">
              <Building2 className="w-5 h-5 text-gov-800" />
              <span>Government Departments Directory</span>
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Authorized ministries, departments and directorates publishing official gazette notifications.
            </p>
          </div>
          <span className="hidden sm:inline-flex px-3 py-1 bg-gov-50 text-gov-800 border border-gov-200 rounded-full text-xs font-semibold">
            {departments.length} Active Departments
          </span>
        </div>

        {loading ? (
          <LoadingSpinner message="Retrieving departments directory..." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {departments.map((dept) => (
              <div
                key={dept._id}
                className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-mono font-bold text-gov-800 bg-gov-50 px-2.5 py-0.5 rounded border border-gov-100">
                      CODE: {dept.code}
                    </span>
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  </div>

                  <h3 className="font-bold text-sm text-slate-900 leading-snug">
                    {dept.name}
                  </h3>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    {dept.description || 'Oversees official departmental administration, policy formulation, and order notifications.'}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <Link
                    href={`/public/documents?department=${dept._id}`}
                    className="font-semibold text-gov-800 hover:text-gov-900 flex items-center space-x-1"
                  >
                    <span>View Gazette Orders</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
