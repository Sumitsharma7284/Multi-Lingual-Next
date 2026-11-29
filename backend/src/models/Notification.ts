import mongoose, { Schema, Document as MongooseDocument } from 'mongoose';

export type NotificationType =
  | 'DOCUMENT_SUBMITTED'
  | 'APPROVAL_ASSIGNED'
  | 'DOCUMENT_APPROVED'
  | 'DOCUMENT_REJECTED'
  | 'CORRECTION_REQUESTED'
  | 'DOCUMENT_PUBLISHED'
  | 'TRANSLATION_COMPLETED'
  | 'SYSTEM';

export interface INotification extends MongooseDocument {
  user: mongoose.Types.ObjectId;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  relatedDocument?: mongoose.Types.ObjectId;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    message: {
      type: String,
      required: true,
      trim: true
    },
    type: {
      type: String,
      enum: [
        'DOCUMENT_SUBMITTED',
        'APPROVAL_ASSIGNED',
        'DOCUMENT_APPROVED',
        'DOCUMENT_REJECTED',
        'CORRECTION_REQUESTED',
        'DOCUMENT_PUBLISHED',
        'TRANSLATION_COMPLETED',
        'SYSTEM'
      ],
      default: 'SYSTEM'
    },
    read: {
      type: Boolean,
      default: false
    },
    relatedDocument: {
      type: Schema.Types.ObjectId,
      ref: 'GovDocument',
      default: null
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {}
    }
  },
  {
    timestamps: true
  }
);

NotificationSchema.index({ user: 1, read: 1, createdAt: -1 });

export const Notification = mongoose.model<INotification>('Notification', NotificationSchema);
