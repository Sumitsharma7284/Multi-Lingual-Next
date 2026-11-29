'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Sidebar } from '../../components/layout/Sidebar';
import { Header } from '../../components/layout/Header';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { api } from '../../lib/api';
import { getSocket } from '../../lib/socket';
import { NotificationItem } from '../../types';
import { Bell, Check, Clock, FileText, ArrowRight } from 'lucide-react';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      const res = await api.get<{ data: NotificationItem[] }>('/notifications');
      setNotifications(res.data || []);
    } catch (err) {
      console.warn(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();

    const socket = getSocket();
    socket.on('notification:new', (newNotif) => {
      setNotifications(prev => [newNotif, ...prev]);
    });

    return () => {
      socket.off('notification:new');
    };
  }, []);

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (err) {
      console.warn(err);
    }
  };

  const markSingleRead = async (id: string) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n));
    } catch (err) {
      console.warn(err);
    }
  };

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
                <Bell className="w-5 h-5 text-gov-800" />
                <span>Real-Time Notifications & Workflow Alerts</span>
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Instant updates on order submissions, reviewer assignments, gazette publications and translation tasks.
              </p>
            </div>

            <button
              onClick={markAllRead}
              className="px-3.5 py-1.5 text-xs font-semibold text-gov-800 hover:text-gov-900 bg-gov-50 hover:bg-gov-100 border border-gov-200 rounded-lg transition-colors"
            >
              Mark All as Read
            </button>
          </div>

          {/* List */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden divide-y divide-slate-100">
            {loading ? (
              <LoadingSpinner message="Loading notifications..." />
            ) : notifications.length === 0 ? (
              <div className="p-12 text-center text-slate-500 text-xs">
                No notifications right now.
              </div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif._id}
                  className={`p-4 flex items-start justify-between space-x-4 transition-colors ${
                    !notif.read ? 'bg-gov-50/40' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-white ${
                        notif.type === 'DOCUMENT_PUBLISHED'
                          ? 'bg-emerald-600'
                          : notif.type === 'APPROVAL_ASSIGNED'
                          ? 'bg-amber-600'
                          : notif.type === 'DOCUMENT_APPROVED'
                          ? 'bg-blue-600'
                          : 'bg-gov-800'
                      }`}
                    >
                      <Bell className="w-4 h-4" />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <h4 className="text-xs font-bold text-slate-900">{notif.title}</h4>
                        {!notif.read && (
                          <span className="w-2 h-2 rounded-full bg-gov-600 animate-pulse"></span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{notif.message}</p>
                      <span className="text-[10px] text-slate-400 block">
                        {new Date(notif.createdAt).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 flex-shrink-0">
                    {notif.relatedDocument && (
                      <Link
                        href={`/documents/${notif.relatedDocument._id || notif.relatedDocument}`}
                        className="inline-flex items-center space-x-1 px-2.5 py-1 text-[11px] font-semibold text-gov-800 hover:text-gov-900 bg-white border border-slate-200 rounded-md shadow-xs"
                      >
                        <span>View</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    )}
                    {!notif.read && (
                      <button
                        onClick={() => markSingleRead(notif._id)}
                        className="p-1 text-slate-400 hover:text-slate-600"
                        title="Mark read"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
