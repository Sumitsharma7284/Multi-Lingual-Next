import React from 'react';
import Link from 'next/link';
import { Shield, ExternalLink } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 text-xs border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1 */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2 text-white font-bold text-sm">
              <Shield className="w-5 h-5 text-amber-400" />
              <span>GOVERNMENT GAZETTE PLATFORM</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              Official centralized repository for government orders, notifications, circulars and policies published in real-time in multiple Indian languages.
            </p>
            <div className="text-[11px] text-slate-500">
              National Informatics & Administrative Publishing System
            </div>
          </div>

          {/* Col 2 */}
          <div className="space-y-2">
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider">Citizen Services</h4>
            <ul className="space-y-1.5">
              <li>
                <Link href="/public/documents" className="hover:text-white transition-colors">
                  Search Published Orders
                </Link>
              </li>
              <li>
                <Link href="/track" className="hover:text-white transition-colors">
                  Live Order Tracking
                </Link>
              </li>
              <li>
                <Link href="/departments" className="hover:text-white transition-colors">
                  Government Departments
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3 */}
          <div className="space-y-2">
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider">Language Support</h4>
            <p className="text-[11px] leading-relaxed">
              Full multilingual text rendering and voice transcription across Hindi, Punjabi, Bengali, Tamil, Telugu, Marathi, Gujarati, Urdu, and English.
            </p>
            <div className="text-[10px] text-emerald-400 font-mono">
              Unicode 15.0 & Bhashini Pipeline Compatible
            </div>
          </div>

          {/* Col 4 */}
          <div className="space-y-2">
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider">Security & Verification</h4>
            <p className="text-[11px] leading-relaxed">
              Every published order features an immutable cryptographic reference number and dynamic QR code for digital validation against official records.
            </p>
            <div className="pt-1">
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-slate-800 text-emerald-400 border border-slate-700">
                Tamper-Evident Digital Seals
              </span>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-800 flex flex-col sm:flex-row justify-between items-center text-slate-500 text-[11px]">
          <p>© 2026 Government of India / State Administration. All Rights Reserved.</p>
          <p className="mt-2 sm:mt-0">Designed according to Guidelines for Indian Government Websites (GIGW).</p>
        </div>
      </div>
    </footer>
  );
};
