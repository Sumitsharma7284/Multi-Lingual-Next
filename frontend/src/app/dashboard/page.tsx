'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Sidebar } from '../../components/layout/Sidebar';
import { Header } from '../../components/layout/Header';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { getSocket } from '../../lib/socket';
import {
  FileText,
  Clock,
  CheckCircle,
  FileCheck,
  AlertTriangle,
  Languages,
  PlusCircle,
  TrendingUp,
  Building2,
  Users,
  ShieldCheck,
  ArrowUpRight,
  Activity
} from 'lucide-react';

export default function DashboardPage() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const router = useRouter();

  const [statsData, setStatsData] = useState<any>(null);
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
      return;
    }

    if (isAuthenticated) {
      fetchDashboardData();

      // Listen for real-time document and approval events
      const socket = getSocket();
      socket.on('document:published', () => fetchDashboardData());
      socket.on('document:created', () => fetchDashboardData());
      socket.on('document:submitted', () => fetchDashboardData());
      socket.on('document:approved', () => fetchDashboardData());

      return () => {
        socket.off('document:published');
        socket.off('document:created');
        socket.off('document:submitted');
        socket.off('document:approved');
      };
    }
  }, [authLoading, isAuthenticated]);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, actRes] = await Promise.all([
        api.get<{ success: boolean; data: any }>('/dashboard/stats'),
        api.get<{ success: boolean; data: any[] }>('/dashboard/activity')
      ]);

      setStatsData(statsRes.data);
      setActivities(actRes.data || []);
    } catch (err) {
      console.warn('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex h-screen bg-slate-100">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <Header />
          <div className="flex-1 flex items-center justify-center">
            <LoadingSpinner message="Loading live administrative statistics..." />
          </div>
        </div>
      </div>
    );
  }

  const s = statsData?.summary || {};

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        <main className="p-6 space-y-6 flex-1 overflow-y-auto">
          {/* Welcome Banner */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-wrap justify-between items-center gap-4">
            <div>
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[11px] font-bold text-gov-800 uppercase tracking-wider">
                  Live Operations Center
                </span>
              </div>
              <h1 className="text-xl font-bold text-slate-900 mt-1">
                Welcome back, {user?.name}
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Role: <span className="font-semibold text-slate-700">{user?.role}</span> | Department:{' '}
                <span className="font-semibold text-slate-700">{user?.department?.name || 'Central Administration'}</span>
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <Link
                href="/documents/new"
                className="flex items-center space-x-1.5 px-4 py-2 bg-gov-900 hover:bg-gov-800 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors"
              >
                <PlusCircle className="w-4 h-4 text-emerald-400" />
                <span>Create Government Order</span>
              </Link>
              <Link
                href="/approvals"
                className="flex items-center space-x-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg border border-slate-300 transition-colors"
              >
                <Clock className="w-4 h-4 text-amber-600" />
                <span>Pending Approvals ({s.pendingApprovals || 0})</span>
              </Link>
            </div>
          </div>

          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-1">
              <div className="flex justify-between items-center text-slate-400">
                <span className="text-[11px] font-semibold text-slate-600">Total Orders</span>
                <FileText className="w-4 h-4 text-gov-700" />
              </div>
              <div className="text-2xl font-bold text-slate-900">{s.totalDocuments || 0}</div>
              <div className="text-[10px] text-slate-500">All registered records</div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-1">
              <div className="flex justify-between items-center text-slate-400">
                <span className="text-[11px] font-semibold text-emerald-700">Published</span>
                <FileCheck className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-bold text-emerald-700">{s.publishedDocuments || 0}</div>
              <div className="text-[10px] text-emerald-600">Active in public gazette</div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-1">
              <div className="flex justify-between items-center text-slate-400">
                <span className="text-[11px] font-semibold text-amber-700">Under Review</span>
                <Clock className="w-4 h-4 text-amber-600" />
              </div>
              <div className="text-2xl font-bold text-amber-700">{s.underReviewDocuments || 0}</div>
              <div className="text-[10px] text-amber-600">Awaiting reviewer action</div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-1">
              <div className="flex justify-between items-center text-slate-400">
                <span className="text-[11px] font-semibold text-blue-700">Approved</span>
                <CheckCircle className="w-4 h-4 text-blue-600" />
              </div>
              <div className="text-2xl font-bold text-blue-700">{s.approvedDocuments || 0}</div>
              <div className="text-[10px] text-blue-600">Ready for publication</div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-1">
              <div className="flex justify-between items-center text-slate-400">
                <span className="text-[11px] font-semibold text-slate-600">Drafts</span>
                <FileText className="w-4 h-4 text-slate-400" />
              </div>
              <div className="text-2xl font-bold text-slate-700">{s.draftDocuments || 0}</div>
              <div className="text-[10px] text-slate-500">Unsubmitted working drafts</div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-1">
              <div className="flex justify-between items-center text-slate-400">
                <span className="text-[11px] font-semibold text-purple-700">Translations</span>
                <Languages className="w-4 h-4 text-purple-600" />
              </div>
              <div className="text-2xl font-bold text-purple-700">{s.totalTranslations || 0}</div>
              <div className="text-[10px] text-purple-600">{s.verifiedTranslations || 0} officially verified</div>
            </div>
          </div>

          {/* Department Breakdown & Language Distribution */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Department Breakdown */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-sm text-slate-900 flex items-center space-x-1.5">
                  <Building2 className="w-4 h-4 text-gov-800" />
                  <span>Orders by Department</span>
                </h3>
                <span className="text-[11px] text-slate-500">Database Live Count</span>
              </div>
              <div className="space-y-3">
                {(statsData?.departmentBreakdown || []).length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-4">No department documents recorded yet.</p>
                ) : (
                  statsData.departmentBreakdown.map((dept: any, index: number) => {
                    const maxCount = Math.max(...statsData.departmentBreakdown.map((d: any) => d.count), 1);
                    const pct = Math.round((dept.count / maxCount) * 100);
                    return (
                      <div key={index} className="space-y-1">
                        <div className="flex justify-between text-xs font-medium">
                          <span className="text-slate-700 truncate max-w-xs">{dept.name}</span>
                          <span className="text-slate-900 font-bold">{dept.count} orders</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-gov-800 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Language & Category Distribution */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-sm text-slate-900 flex items-center space-x-1.5">
                  <Languages className="w-4 h-4 text-gov-800" />
                  <span>Multilingual Publishing Distribution</span>
                </h3>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {(statsData?.languageDistribution || []).map((lang: any, i: number) => (
                  <div key={i} className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 text-center">
                    <span className="text-[10px] font-mono uppercase text-slate-500">{lang.language}</span>
                    <p className="text-lg font-bold text-slate-800">{lang.count}</p>
                    <span className="text-[10px] text-slate-500">orders</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-slate-100">
                <h4 className="text-xs font-semibold text-slate-700 mb-2">Document Categories:</h4>
                <div className="flex flex-wrap gap-1.5">
                  {(statsData?.categoryDistribution || []).map((cat: any, i: number) => (
                    <span key={i} className="px-2 py-1 bg-gov-50 text-gov-900 border border-gov-200 rounded text-xs font-medium">
                      {cat.category.replace(/_/g, ' ')}: <strong className="ml-1">{cat.count}</strong>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity Audit Trail */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
              <div className="flex items-center space-x-2">
                <Activity className="w-4 h-4 text-gov-800" />
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Real-Time Audit Trail & Document Activity
                </h3>
              </div>
              <span className="text-[11px] text-slate-500">Immutable Log Records</span>
            </div>

            <div className="divide-y divide-slate-100">
              {activities.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  No activity logged yet.
                </div>
              ) : (
                activities.slice(0, 8).map((act) => (
                  <div key={act._id} className="p-3.5 flex items-center justify-between text-xs hover:bg-slate-50 transition-colors">
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 rounded-full bg-gov-600"></div>
                      <div>
                        <span className="font-semibold text-slate-800">{act.action.replace(/_/g, ' ')}</span>
                        <span className="text-slate-500 ml-2">by {act.user?.name || 'System'}</span>
                        {act.details?.referenceNo && (
                          <span className="font-mono text-gov-700 bg-gov-50 px-1.5 py-0.2 rounded border border-gov-100 ml-2 text-[10px]">
                            {act.details.referenceNo}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {new Date(act.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
