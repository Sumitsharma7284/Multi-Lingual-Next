'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '../../context/LanguageContext';
import { LanguageSelector } from '../common/LanguageSelector';
import { OneClickLanguageBar } from '../common/OneClickLanguageBar';
import { Shield, Search, FileText, Compass, LogIn, UserCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const PublicNavbar = () => {
  const { t } = useLanguage();
  const { isAuthenticated, user } = useAuth();
  const pathname = usePathname();

  const navLinks = [
    { href: '/', label: t('nav_home'), icon: Compass },
    { href: '/public/documents', label: t('nav_orders'), icon: FileText },
    { href: '/track', label: t('nav_track'), icon: Search },
    { href: '/departments', label: t('nav_departments'), icon: Shield },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
      {/* Top National Header Bar with 1-Click Language Switcher */}
      <div className="bg-gov-900 text-white text-xs px-4 py-1.5 flex flex-wrap justify-between items-center gap-2">
        <div className="flex items-center space-x-2 font-medium tracking-wide">
          <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse"></span>
          <span>GOVERNMENT OF INDIA | STATE GAZETTE PLATFORM</span>
        </div>
        <div className="flex items-center space-x-3">
          <OneClickLanguageBar />
          <LanguageSelector />
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo / National Branding */}
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-lg bg-gov-900 flex items-center justify-center text-white shadow-sm group-hover:bg-gov-800 transition-colors">
              <Shield className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <div className="text-base font-bold text-slate-900 leading-tight">
                राजपत्र एवं शासनादेश पोर्टल
              </div>
              <div className="text-xs font-semibold text-gov-800 tracking-wide uppercase">
                Official Government Order Publishing Platform
              </div>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center space-x-1.5 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-gov-50 text-gov-900 font-semibold'
                      : 'text-slate-600 hover:text-gov-900 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-4 h-4 text-gov-700" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Action / Auth Button */}
          <div className="flex items-center space-x-2">
            {isAuthenticated ? (
              <Link
                href="/dashboard"
                className="flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-gov-900 text-white text-xs font-medium hover:bg-gov-800 transition-colors shadow-sm"
              >
                <UserCheck className="w-4 h-4 text-emerald-400" />
                <span>Portal ({user?.role})</span>
              </Link>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  href="/login"
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 text-xs font-medium hover:bg-slate-50 transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5 text-gov-700" />
                  <span>{t('nav_login')}</span>
                </Link>
                <Link
                  href="/register"
                  className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-lg bg-gov-900 text-white text-xs font-medium hover:bg-gov-800 transition-colors shadow-sm"
                >
                  {t('nav_register')}
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
