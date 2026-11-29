'use client';

import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { SUPPORTED_LANGUAGES } from '../../types';
import { Globe } from 'lucide-react';

export const LanguageSelector = () => {
  const { currentLanguage, setLanguage } = useLanguage();

  return (
    <div className="flex items-center space-x-1.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 shadow-sm hover:border-slate-300 transition-colors">
      <Globe className="w-3.5 h-3.5 text-gov-700" />
      <select
        value={currentLanguage}
        onChange={(e) => setLanguage(e.target.value)}
        className="bg-transparent font-medium text-slate-800 outline-none cursor-pointer"
        aria-label="Select Interface Language"
      >
        {SUPPORTED_LANGUAGES.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.nativeName} ({lang.name})
          </option>
        ))}
      </select>
    </div>
  );
};
