import mongoose, { Schema, Document as MongooseDocument } from 'mongoose';
import { DocumentCategory, DocumentStatus, DocumentPriority } from '../types';

export interface IDocumentAttachment {
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  uploadedAt: Date;
}

export interface IDocumentVersionSnapshot {
  versionNumber: number;
  title: string;
  subject: string;
  body: string;
  modifiedBy: mongoose.Types.ObjectId;
  changeNotes?: string;
  savedAt: Date;
}

export interface IGovDocument extends MongooseDocument {
  referenceNo: string;
  title: string;
  subject: string;
  body: string;
  category: DocumentCategory;
  documentType: string;
  language: string;
  department: mongoose.Types.ObjectId;
  author: mongoose.Types.ObjectId;
  status: DocumentStatus;
  priority: DocumentPriority;
  recipients: string[];
  issueDate: Date;
  effectiveDate: Date;
  expiryDate?: Date;
  attachments: IDocumentAttachment[];
  publishedAt?: Date;
  currentVersion: number;
  versions: IDocumentVersionSnapshot[];
  qrCodeUrl?: string;
  pdfUrl?: string;
  viewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const AttachmentSchema = new Schema<IDocumentAttachment>(
  {
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    url: { type: String, required: true },
    uploadedAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const VersionSnapshotSchema = new Schema<IDocumentVersionSnapshot>(
  {
    versionNumber: { type: Number, required: true },
    title: { type: String, required: true },
    subject: { type: String, required: true },
    body: { type: String, required: true },
    modifiedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    changeNotes: { type: String },
    savedAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const DocumentSchema = new Schema<IGovDocument>(
  {
    referenceNo: {
      type: String,
      required: [true, 'Reference number is required'],
      unique: true,
      trim: true,
      uppercase: true
    },
    title: {
      type: String,
      required: [true, 'Document title is required'],
      trim: true,
      maxlength: [300, 'Title cannot exceed 300 characters']
    },
    subject: {
      type: String,
      required: [true, 'Document subject is required'],
      trim: true,
      maxlength: [500, 'Subject cannot exceed 500 characters']
    },
    body: {
      type: String,
      required: [true, 'Document body content is required']
    },
    category: {
      type: String,
      enum: [
        'GOVERNMENT_ORDER',
        'OFFICE_ORDER',
        'CIRCULAR',
        'NOTIFICATION',
        'PUBLIC_NOTICE',
        'POLICY_DOCUMENT',
        'ADMINISTRATIVE_INSTRUCTION',
        'RECRUITMENT_NOTIFICATION',
        'OTHER'
      ],
      default: 'GOVERNMENT_ORDER',
      required: true
    },
    documentType: {
      type: String,
      default: 'Official Document',
      trim: true
    },
    language: {
      type: String,
      default: 'en',
      trim: true
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Department is required']
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Author is required']
    },
    status: {
      type: String,
      enum: [
        'DRAFT',
        'SUBMITTED',
        'UNDER_REVIEW',
        'CORRECTION_REQUIRED',
        'APPROVED',
        'PUBLISHED',
        'REJECTED'
      ],
      default: 'DRAFT',
      required: true
    },
    priority: {
      type: String,
      enum: ['ROUTINE', 'URGENT', 'IMMEDIATE'],
      default: 'ROUTINE',
      required: true
    },
    recipients: [{
      type: String,
      trim: true
    }],
    issueDate: {
      type: Date,
      default: Date.now,
      required: true
    },
    effectiveDate: {
      type: Date,
      default: Date.now,
      required: true
    },
    expiryDate: {
      type: Date
    },
    attachments: [AttachmentSchema],
    publishedAt: {
      type: Date
    },
    currentVersion: {
      type: Number,
      default: 1
    },
    versions: [VersionSnapshotSchema],
    qrCodeUrl: {
      type: String
    },
    pdfUrl: {
      type: String
    },
    viewCount: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

// Indexes for performance and quick searching
DocumentSchema.index({ status: 1, department: 1 });
DocumentSchema.index({ status: 1, category: 1, publishedAt: -1 });
DocumentSchema.index({ title: 'text', subject: 'text', body: 'text' });
DocumentSchema.index({ createdAt: -1 });

export const GovDocument = mongoose.model<IGovDocument>('GovDocument', DocumentSchema);
