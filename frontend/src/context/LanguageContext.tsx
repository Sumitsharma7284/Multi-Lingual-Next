'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { SUPPORTED_LANGUAGES, SupportedLanguage } from '../types';

interface LanguageContextType {
  currentLanguage: string;
  currentLanguageObj: SupportedLanguage;
  setLanguage: (code: string) => void;
  t: (key: string) => string;
}

const UI_TRANSLATIONS: Record<string, Record<string, string>> = {
  en: {
    portal_title: 'Government of India Gazette & Order Publishing Platform',
    portal_subtitle: 'Official Real-Time Multilingual Publishing & Verification System',
    nav_home: 'Home',
    nav_orders: 'Published Orders',
    nav_track: 'Track Order',
    nav_departments: 'Departments',
    nav_dashboard: 'Employee Portal',
    nav_login: 'Official Sign In',
    nav_register: 'Citizen Registration',
    search_placeholder: 'Search orders by keyword, title, subject, or department...',
    track_input_placeholder: 'Enter Reference Number (e.g. GO-2026-000124)',
    btn_search: 'Search Gazette',
    btn_track: 'Track Status',
    btn_download_pdf: 'Download Official PDF',
    btn_translate: 'View in Another Language',
    filter_department: 'Filter by Department',
    filter_category: 'Filter by Category',
    filter_language: 'Filter by Language',
    latest_orders: 'Recently Published Official Orders',
    verified_authenticity: 'Official Digital Seal & QR Verified',
    status_published: 'Published to Gazette',
    status_under_review: 'Under Review',
    status_approved: 'Approved',
    status_draft: 'Draft',
    status_correction: 'Correction Requested',
    status_rejected: 'Rejected'
  },
  hi: {
    portal_title: 'भारत सरकार राजपत्र एवं शासनादेश प्रकाशन मंच',
    portal_subtitle: 'आधिकारिक वास्तविक समय बहुभाषी प्रकाशन एवं सत्यापन प्रणाली',
    nav_home: 'मुख्य पृष्ठ',
    nav_orders: 'प्रकाशित आदेश',
    nav_track: 'आदेश ट्रैक करें',
    nav_departments: 'विभाग',
    nav_dashboard: 'कर्मचारी पोर्टल',
    nav_login: 'अधिकारी लॉगिन',
    nav_register: 'नागरिक पंजीकरण',
    search_placeholder: 'कीवर्ड, शीर्षक, विषय या विभाग द्वारा आदेश खोजें...',
    track_input_placeholder: 'संदर्भ संख्या दर्ज करें (उदा. GO-2026-000124)',
    btn_search: 'राजपत्र खोजें',
    btn_track: 'स्थिति देखें',
    btn_download_pdf: 'आधिकारिक पीडीएफ डाउनलोड करें',
    btn_translate: 'अन्य भाषा में देखें',
    filter_department: 'विभाग अनुसार चुनें',
    filter_category: 'श्रेणी अनुसार चुनें',
    filter_language: 'भाषा अनुसार चुनें',
    latest_orders: 'हाल ही में प्रकाशित आधिकारिक शासनादेश',
    verified_authenticity: 'आधिकारिक डिजिटल मुहर एवं क्यूआर सत्यापित',
    status_published: 'राजपत्र में प्रकाशित',
    status_under_review: 'समीक्षाधीन',
    status_approved: 'स्वीकृत',
    status_draft: 'प्रारूप',
    status_correction: 'सुधार अपेक्षित',
    status_rejected: 'अस्वीकृत'
  },
  pa: {
    portal_title: 'ਭਾਰਤ ਸਰਕਾਰ ਗਜ਼ਟ ਅਤੇ ਸਰਕਾਰੀ ਹੁਕਮ ਪ੍ਰਕਾਸ਼ਨ ਪਲੇਟਫਾਰਮ',
    portal_subtitle: 'ਅਧਿਕਾਰਤ ਰੀਅਲ-ਟਾਈਮ ਬਹੁਭਾਸ਼ਾਈ ਪ੍ਰਕਾਸ਼ਨ ਅਤੇ ਤਸਦੀਕ ਪ੍ਰਣਾਲੀ',
    nav_home: 'ਮੁੱਖ ਪੰਨਾ',
    nav_orders: 'ਪ੍ਰਕਾਸ਼ਿਤ ਹੁਕਮ',
    nav_track: 'ਹੁਕਮ ਟ੍ਰੈਕ ਕਰੋ',
    nav_departments: 'ਵਿਭਾਗ',
    nav_dashboard: 'ਕਰਮਚਾਰੀ ਪੋਰਟਲ',
    nav_login: 'ਅਧਿਕਾਰੀ ਲੌਗਇਨ',
    nav_register: 'ਨਾਗਰਿਕ ਰਜਿਸਟ੍ਰੇਸ਼ਨ',
    search_placeholder: 'ਕੀਵਰਡ, ਸਿਰਲੇਖ, ਵਿਸ਼ਾ ਜਾਂ ਵਿਭਾਗ ਦੁਆਰਾ ਖੋਜ ਕਰੋ...',
    track_input_placeholder: 'ਹਵਾਲਾ ਨੰਬਰ ਦਾਖਲ ਕਰੋ (ਜਿਵੇਂ GO-2026-000124)',
    btn_search: 'ਗਜ਼ਟ ਖੋਜੋ',
    btn_track: 'ਸਥਿਤੀ ਟ੍ਰੈਕ ਕਰੋ',
    btn_download_pdf: 'ਅਧਿਕਾਰਤ ਪੀਡੀਐਫ ਡਾਊਨਲੋਡ ਕਰੋ',
    btn_translate: 'ਹੋਰ ਭਾਸ਼ਾ ਵਿੱਚ ਦੇਖੋ',
    filter_department: 'ਵਿਭਾਗ ਅਨੁਸਾਰ ਫਿਲਟਰ',
    filter_category: 'ਸ਼੍ਰੇਣੀ ਅਨੁਸਾਰ ਫਿਲਟਰ',
    filter_language: 'ਭਾਸ਼ਾ ਅਨੁਸਾਰ ਫਿਲਟਰ',
    latest_orders: 'ਹਾਲ ਹੀ ਵਿੱਚ ਪ੍ਰਕਾਸ਼ਿਤ ਸਰਕਾਰੀ ਹੁਕਮ',
    verified_authenticity: 'ਡਿਜੀਟਲ ਮੋਹਰ ਅਤੇ ਕਿਊਆਰ ਪ੍ਰਮਾਣਿਤ'
  },
  bn: {
    portal_title: 'ভারত সরকার গেজেট ও সরকারি আদেশ প্রকাশনা প্ল্যাটফর্ম',
    portal_subtitle: 'অফিসিয়াল রিয়েল-টাইম বহুভাষিক প্রকাশনা ও যাচাইকরণ ব্যবস্থা',
    nav_home: 'হোম',
    nav_orders: 'প্রকাশিত আদেশ',
    nav_track: 'আদেশ ট্র্যাক করুন',
    nav_departments: 'দপ্তরসমূহ',
    nav_dashboard: 'কর্মচারী পোর্টাল',
    nav_login: 'অফিসার সাইন ইন',
    nav_register: 'নাগরিক নিবন্ধন',
    search_placeholder: 'কীওয়ার্ড, শিরোনাম, বিষয় বা দপ্তর দিয়ে খুঁজুন...',
    track_input_placeholder: 'রেফারেন্স নম্বর লিখুন (উদাঃ GO-2026-000124)',
    btn_search: 'গেজেট অনুসন্ধান',
    btn_track: 'স্ট্যাটাস ট্র্যাক করুন',
    btn_download_pdf: 'অফিসিয়াল পিডিএফ ডাউনলোড',
    btn_translate: 'অন্য ভাষায় দেখুন',
    latest_orders: 'সম্প্রতি প্রকাশিত সরকারি আদেশ',
    verified_authenticity: 'ডিজিটাল সিল ও কিউআর যাচাইকৃত'
  },
  ta: {
    portal_title: 'இந்திய அரசு அரசிதழ் மற்றும் அரசாணை வெளியீட்டு தளம்',
    portal_subtitle: 'அதிகாரப்பூர்வ நிகழ்நேர பன்மொழி வெளியீடு மற்றும் சரிபார்ப்பு அமைப்பு',
    nav_home: 'முகப்பு',
    nav_orders: 'வெளியிடப்பட்ட ஆணைகள்',
    nav_track: 'ஆணையை கண்காணிக்கவும்',
    nav_departments: 'துறைகள்',
    nav_dashboard: 'பணியாளர் தளம்',
    nav_login: 'அதிகாரப்பூர்வ உள்நுழைவு',
    search_placeholder: 'தலைப்பு அல்லது துறை வாரியாக தேடவும்...',
    track_input_placeholder: 'குறிப்பு எண்ணை உள்ளிடவும் (எ.கா: GO-2026-000124)',
    btn_search: 'தேடுங்கள்',
    btn_track: 'கண்காணிப்பு நிலை',
    btn_download_pdf: 'அரசாணை பதிவிறக்கம்',
    latest_orders: 'சமீபத்திய அதிகாரப்பூர்வ அரசாணைகள்'
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [currentLanguage, setCurrentLanguage] = useState<string>('en');

  useEffect(() => {
    const saved = localStorage.getItem('gov_preferred_lang');
    if (saved && SUPPORTED_LANGUAGES.some(l => l.code === saved)) {
      setCurrentLanguage(saved);
    }
  }, []);

  const setLanguage = (code: string) => {
    setCurrentLanguage(code);
    localStorage.setItem('gov_preferred_lang', code);
  };

  const t = (key: string): string => {
    const langDict = UI_TRANSLATIONS[currentLanguage] || UI_TRANSLATIONS['en'];
    return langDict[key] || UI_TRANSLATIONS['en'][key] || key;
  };

  const currentLanguageObj = SUPPORTED_LANGUAGES.find(l => l.code === currentLanguage) || SUPPORTED_LANGUAGES[0];

  return (
    <LanguageContext.Provider value={{ currentLanguage, currentLanguageObj, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
