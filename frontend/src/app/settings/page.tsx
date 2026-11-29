'use client';

import React, { useState } from 'react';
import { Sidebar } from '../../components/layout/Sidebar';
import { Header } from '../../components/layout/Header';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { Settings, Shield, Globe, Bell, User, CheckCircle2 } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../../types';

export default function SettingsPage() {
  const { user } = useAuth();
  const { currentLanguage, setLanguage } = useLanguage();
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        <main className="p-6 space-y-6 flex-1 overflow-y-auto max-w-4xl">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex justify-between items-center">
            <div>
              <h1 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
                <Settings className="w-5 h-5 text-gov-800" />
                <span>Account & System Settings</span>
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Configure your official profile, preferred interface language, and publishing alerts.
              </p>
            </div>
          </div>

          {saved && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-lg flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Preferences saved successfully.</span>
            </div>
          )}

          {/* Profile Card */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
              <User className="w-4 h-4 text-gov-800" />
              <span>Officer Profile Details</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-slate-500 font-medium mb-1">Full Name</label>
                <input
                  type="text"
                  disabled
                  value={user?.name || ''}
                  className="w-full p-2.5 rounded-lg border border-slate-200 bg-slate-50 font-semibold text-slate-800"
                />
              </div>

              <div>
                <label className="block text-slate-500 font-medium mb-1">Email Address</label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-800 font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-500 font-medium mb-1">Assigned Role</label>
                <input
                  type="text"
                  disabled
                  value={user?.role || ''}
                  className="w-full p-2.5 rounded-lg border border-slate-200 bg-slate-50 font-mono font-bold text-gov-800"
                />
              </div>

              <div>
                <label className="block text-slate-500 font-medium mb-1">Department</label>
                <input
                  type="text"
                  disabled
                  value={user?.department?.name || 'Central Administration'}
                  className="w-full p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-800 font-semibold"
                />
              </div>
            </div>
          </div>

          {/* Language Preference Card */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
              <Globe className="w-4 h-4 text-purple-700" />
              <span>Default Preferred Language</span>
            </h3>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Select Interface Language</label>
              <select
                value={currentLanguage}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full max-w-sm text-xs p-2.5 rounded-lg border border-slate-300 bg-white font-medium outline-none"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeName} ({l.name})
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleSave}
              className="px-4 py-2 bg-gov-900 hover:bg-gov-800 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors"
            >
              Save Preferences
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}
