import { Request } from 'express';

export type UserRole = 'SUPER_ADMIN' | 'DEPT_ADMIN' | 'OFFICER' | 'REVIEWER' | 'CITIZEN';

export type DocumentCategory = 
  | 'GOVERNMENT_ORDER' 
  | 'OFFICE_ORDER' 
  | 'CIRCULAR' 
  | 'NOTIFICATION' 
  | 'PUBLIC_NOTICE' 
  | 'POLICY_DOCUMENT' 
  | 'ADMINISTRATIVE_INSTRUCTION' 
  | 'RECRUITMENT_NOTIFICATION' 
  | 'OTHER';

export type DocumentStatus = 
  | 'DRAFT' 
  | 'SUBMITTED' 
  | 'UNDER_REVIEW' 
  | 'CORRECTION_REQUIRED' 
  | 'APPROVED' 
  | 'PUBLISHED' 
  | 'REJECTED';

export type DocumentPriority = 'ROUTINE' | 'URGENT' | 'IMMEDIATE';

export interface IUserTokenPayload {
  id: string;
  email: string;
  role: UserRole;
  department?: string;
  name: string;
}

export interface AuthenticatedRequest extends Request {
  user?: IUserTokenPayload;
}

export interface SupportedLanguage {
  code: string;
  name: string;
  nativeName: string;
  script: string;
}

export const SUPPORTED_LANGUAGES: SupportedLanguage[] = [
  { code: 'en', name: 'English', nativeName: 'English', script: 'Latin' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', script: 'Devanagari' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', script: 'Gurmukhi' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', script: 'Bengali' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', script: 'Tamil' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', script: 'Telugu' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', script: 'Devanagari' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', script: 'Gujarati' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', script: 'Arabic' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', script: 'Kannada' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', script: 'Malayalam' },
  { code: 'od', name: 'Odia', nativeName: 'ଓଡ଼ିଆ', script: 'Odia' }
];
