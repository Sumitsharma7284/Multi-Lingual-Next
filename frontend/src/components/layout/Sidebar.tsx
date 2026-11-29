'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  FileText,
  FilePlus,
  CheckSquare,
  Languages,
  Receipt,
  Bell,
  Building2,
  ExternalLink,
  LogOut,
  ShieldAlert,
  Shield
} from 'lucide-react';

export const Sidebar = () => {
  const pathname = usePathname();
  const { user, logout, hasRole } = useAuth();

  const links = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['SUPER_ADMIN', 'DEPT_ADMIN', 'OFFICER', 'REVIEWER'] },
    { href: '/admin', label: 'Admin Panel', icon: Shield, roles: ['SUPER_ADMIN'] },
    { href: '/documents', label: 'Government Orders', icon: FileText, roles: ['SUPER_ADMIN', 'DEPT_ADMIN', 'OFFICER', 'REVIEWER'] },
    { href: '/documents/new', label: 'Create Order', icon: FilePlus, roles: ['SUPER_ADMIN', 'DEPT_ADMIN', 'OFFICER'] },
    { href: '/approvals', label: 'Approvals & Review', icon: CheckSquare, roles: ['SUPER_ADMIN', 'DEPT_ADMIN', 'REVIEWER'] },
    { href: '/translations', label: 'Multilingual Hub', icon: Languages, roles: ['SUPER_ADMIN', 'DEPT_ADMIN', 'OFFICER', 'REVIEWER'] },
    { href: '/invoices', label: 'Invoice Generator', icon: Receipt, roles: ['SUPER_ADMIN', 'DEPT_ADMIN', 'OFFICER'] },
    { href: '/notifications', label: 'Notifications', icon: Bell, roles: ['SUPER_ADMIN', 'DEPT_ADMIN', 'OFFICER', 'REVIEWER', 'CITIZEN'] },
    { href: '/departments', label: 'Departments', icon: Building2, roles: ['SUPER_ADMIN', 'DEPT_ADMIN'] },
  ];

  const allowedLinks = links.filter(link => {
    return user ? link.roles.includes(user.role) : false;
  });

  return (
    <aside className="w-64 bg-slate-900 text-white flex flex-col min-h-screen border-r border-slate-800">
      {/* Brand Header */}
      <div className="p-4 border-b border-slate-800 flex items-center space-x-3">
        <div className="w-9 h-9 rounded-lg bg-gov-700 flex items-center justify-center text-amber-400 font-bold shadow">
          GO
        </div>
        <div>
          <h1 className="text-sm font-bold text-white leading-tight">GOV PUBLISH</h1>
          <p className="text-[10px] text-slate-400 uppercase tracking-wider">Authorized Workspace</p>
        </div>
      </div>

      {/* User Information Tag */}
      {user && (
        <div className="p-3 mx-3 my-2 bg-slate-800/60 rounded-lg border border-slate-700/50">
          <div className="flex items-center space-x-2">
            <div className="w-7 h-7 rounded-full bg-gov-600 text-white flex items-center justify-center text-xs font-bold">
              {user.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-medium text-slate-200 truncate">{user.name}</p>
              <div className="flex items-center space-x-1">
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-gov-900 text-gov-200 border border-gov-700 font-mono">
                  {user.role}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
        <div className="text-[10px] uppercase font-bold text-slate-500 px-3 py-1 tracking-wider">
          Main Navigation
        </div>
        {allowedLinks.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href || (link.href !== '/dashboard' && pathname.startsWith(link.href));
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center space-x-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-gov-800 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-amber-400' : 'text-slate-400'}`} />
              <span>{link.label}</span>
            </Link>
          );
        })}

        <div className="pt-4 text-[10px] uppercase font-bold text-slate-500 px-3 py-1 tracking-wider">
          Public Portal
        </div>
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors"
        >
          <div className="flex items-center space-x-2.5">
            <ExternalLink className="w-4 h-4 text-emerald-400" />
            <span>Citizen Portal</span>
          </div>
          <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded">View</span>
        </Link>
      </nav>

      {/* Footer / Logout */}
      <div className="p-3 border-t border-slate-800">
        <button
          onClick={logout}
          className="w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-medium text-rose-300 hover:text-rose-100 hover:bg-rose-950/40 transition-colors"
        >
          <LogOut className="w-4 h-4 text-rose-400" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};
