export type UserRole = 'SUPER_ADMIN' | 'DEPT_ADMIN' | 'OFFICER' | 'REVIEWER' | 'CITIZEN';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department?: {
    _id: string;
    name: string;
    code: string;
  };
  preferredLanguage: string;
}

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

export interface DocumentAttachment {
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
}

export interface DocumentVersion {
  versionNumber: number;
  title: string;
  subject: string;
  body: string;
  changeNotes?: string;
  savedAt: string;
  modifiedBy?: {
    name: string;
    email: string;
  };
}

export interface GovDocument {
  _id: string;
  referenceNo: string;
  title: string;
  subject: string;
  body: string;
  category: DocumentCategory;
  documentType: string;
  language: string;
  department: {
    _id: string;
    name: string;
    code: string;
  };
  author: {
    _id: string;
    name: string;
    email: string;
    role: string;
  };
  status: DocumentStatus;
  priority: DocumentPriority;
  recipients: string[];
  issueDate: string;
  effectiveDate: string;
  expiryDate?: string;
  attachments?: DocumentAttachment[];
  publishedAt?: string;
  currentVersion: number;
  versions?: DocumentVersion[];
  qrCodeUrl?: string;
  viewCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Translation {
  _id: string;
  document: string | GovDocument;
  languageCode: string;
  languageName: string;
  translatedTitle: string;
  translatedSubject: string;
  translatedBody: string;
  provider: string;
  verificationStatus: 'PENDING_REVIEW' | 'VERIFIED' | 'REJECTED';
  translatedBy?: { name: string; email: string };
  verifiedBy?: { name: string; email: string };
  verifiedAt?: string;
  verificationNotes?: string;
  createdAt: string;
}

export interface Approval {
  _id: string;
  document: GovDocument;
  reviewer: { _id: string; name: string; email: string; role: string };
  assignedBy?: { name: string; email: string };
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CORRECTION_REQUIRED';
  remarks?: string;
  sequence: number;
  actedAt?: string;
  createdAt: string;
}

export interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface Invoice {
  _id: string;
  invoiceNo: string;
  recipient: {
    name: string;
    organization?: string;
    email?: string;
    address?: string;
    taxId?: string;
  };
  department: {
    _id: string;
    name: string;
    code: string;
  };
  language: string;
  items: InvoiceItem[];
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  totalAmount: number;
  currency: string;
  status: 'DRAFT' | 'ISSUED' | 'PAID' | 'CANCELLED';
  notes?: string;
  qrCodeUrl?: string;
  createdAt: string;
}

export interface NotificationItem {
  _id: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  relatedDocument?: {
    _id: string;
    title: string;
    referenceNo: string;
    status: string;
  };
  createdAt: string;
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
  { code: 'od', name: 'Odia', nativeName: 'ଓଡ଼ਿਆ', script: 'Odia' }
];
