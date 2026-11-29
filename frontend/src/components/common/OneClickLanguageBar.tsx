'use client';

import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { SUPPORTED_LANGUAGES } from '../../types';
import { Languages } from 'lucide-react';

export const OneClickLanguageBar: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { currentLanguage, setLanguage } = useLanguage();

  const primaryLanguages = [
    { code: 'en', native: 'English' },
    { code: 'hi', native: 'हिन्दी' },
    { code: 'pa', native: 'ਪੰਜਾਬੀ' },
    { code: 'bn', native: 'বাংলা' },
    { code: 'ta', native: 'தமிழ்' },
    { code: 'te', native: 'తెలుగు' },
    { code: 'mr', native: 'मराठी' },
    { code: 'gu', native: 'ગુજરાતી' },
    { code: 'ur', native: 'اردو' },
  ];

  return (
    <div className="flex items-center space-x-1 overflow-x-auto py-1 scrollbar-none">
      <div className="flex items-center space-x-1 text-[11px] font-semibold text-slate-400 mr-1.5 flex-shrink-0">
        <Languages className="w-3.5 h-3.5 text-amber-400" />
        <span className="hidden sm:inline">1-Click Language:</span>
      </div>

      <div className="flex items-center space-x-1">
        {primaryLanguages.map((lang) => {
          const isSelected = currentLanguage === lang.code;
          return (
            <button
              key={lang.code}
              type="button"
              onClick={() => setLanguage(lang.code)}
              className={`px-2 py-0.5 rounded text-[11px] font-medium transition-all flex-shrink-0 ${
                isSelected
                  ? 'bg-amber-400 text-slate-950 font-bold shadow-xs scale-105'
                  : 'bg-slate-800/80 text-slate-200 hover:bg-slate-700 hover:text-white border border-slate-700/60'
              }`}
              title={`Switch entire portal language to ${lang.native}`}
            >
              {lang.native}
            </button>
          );
        })}
      </div>
    </div>
  );
};
