import mongoose, { Schema, Document as MongooseDocument } from 'mongoose';

export type TranslationVerificationStatus = 'PENDING_REVIEW' | 'VERIFIED' | 'REJECTED';

export interface ITranslation extends MongooseDocument {
  document: mongoose.Types.ObjectId;
  languageCode: string;
  languageName: string;
  translatedTitle: string;
  translatedSubject: string;
  translatedBody: string;
  provider: string; // e.g. 'bhashini', 'ai-assisted', 'manual'
  verificationStatus: TranslationVerificationStatus;
  translatedBy?: mongoose.Types.ObjectId;
  verifiedBy?: mongoose.Types.ObjectId;
  verifiedAt?: Date;
  verificationNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const TranslationSchema = new Schema<ITranslation>(
  {
    document: {
      type: Schema.Types.ObjectId,
      ref: 'GovDocument',
      required: [true, 'Target document reference is required']
    },
    languageCode: {
      type: String,
      required: [true, 'Language code is required'],
      trim: true,
      lowercase: true
    },
    languageName: {
      type: String,
      required: true,
      trim: true
    },
    translatedTitle: {
      type: String,
      required: true,
      trim: true
    },
    translatedSubject: {
      type: String,
      required: true,
      trim: true
    },
    translatedBody: {
      type: String,
      required: true
    },
    provider: {
      type: String,
      default: 'bhashini-modular',
      trim: true
    },
    verificationStatus: {
      type: String,
      enum: ['PENDING_REVIEW', 'VERIFIED', 'REJECTED'],
      default: 'PENDING_REVIEW',
      required: true
    },
    translatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    verifiedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    verifiedAt: {
      type: Date
    },
    verificationNotes: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate translation for same document and language
TranslationSchema.index({ document: 1, languageCode: 1 }, { unique: true });
TranslationSchema.index({ verificationStatus: 1 });

export const Translation = mongoose.model<ITranslation>('Translation', TranslationSchema);
