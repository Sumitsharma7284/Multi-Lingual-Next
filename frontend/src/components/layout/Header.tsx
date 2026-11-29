'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { LanguageSelector } from '../common/LanguageSelector';
import { OneClickLanguageBar } from '../common/OneClickLanguageBar';
import { Bell, ShieldCheck } from 'lucide-react';
import { api } from '../../lib/api';
import { getSocket } from '../../lib/socket';

export const Header = () => {
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUnread = async () => {
    try {
      const res = await api.get<{ unreadCount: number }>('/notifications');
      setUnreadCount(res.unreadCount || 0);
    } catch {
      // Ignore if unauthenticated
    }
  };

  useEffect(() => {
    fetchUnread();

    const socket = getSocket();
    socket.on('notification:new', () => {
      setUnreadCount(prev => prev + 1);
    });

    return () => {
      socket.off('notification:new');
    };
  }, []);

  return (
    <header className="h-14 bg-white border-b border-slate-200 px-6 flex items-center justify-between shadow-xs sticky top-0 z-30">
      <div className="flex items-center space-x-3">
        <div className="flex items-center space-x-1.5 text-xs text-slate-600 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-md">
          <ShieldCheck className="w-3.5 h-3.5 text-gov-700" />
          <span className="font-semibold text-slate-800">Department:</span>
          <span>{user?.department?.name || 'Central Administration'}</span>
        </div>
      </div>

      <div className="flex items-center space-x-3">
        <div className="hidden lg:block">
          <OneClickLanguageBar />
        </div>
        <LanguageSelector />

        {/* Notifications Icon with Counter */}
        <Link
          href="/notifications"
          className="relative p-1.5 text-slate-500 hover:text-gov-800 hover:bg-slate-100 rounded-lg transition-colors"
          title="Notifications"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full min-w-4 text-center animate-pulse">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Link>

        {/* User Mini Profile */}
        <div className="flex items-center space-x-2 pl-2 border-l border-slate-200">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-semibold text-slate-800 leading-tight">{user?.name}</p>
            <p className="text-[10px] text-slate-500 font-mono">{user?.role}</p>
          </div>
          <div className="w-8 h-8 rounded-full bg-gov-800 text-white flex items-center justify-center text-xs font-bold shadow-xs">
            {user?.name?.charAt(0) || 'U'}
          </div>
        </div>
      </div>
    </header>
  );
};
