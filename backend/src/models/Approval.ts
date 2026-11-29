import mongoose, { Schema, Document as MongooseDocument } from 'mongoose';

export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CORRECTION_REQUIRED';

export interface IApproval extends MongooseDocument {
  document: mongoose.Types.ObjectId;
  reviewer: mongoose.Types.ObjectId;
  assignedBy?: mongoose.Types.ObjectId;
  status: ApprovalStatus;
  remarks?: string;
  sequence: number;
  actedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ApprovalSchema = new Schema<IApproval>(
  {
    document: {
      type: Schema.Types.ObjectId,
      ref: 'GovDocument',
      required: [true, 'Document reference is required']
    },
    reviewer: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Reviewer reference is required']
    },
    assignedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    status: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED', 'CORRECTION_REQUIRED'],
      default: 'PENDING',
      required: true
    },
    remarks: {
      type: String,
      trim: true
    },
    sequence: {
      type: Number,
      default: 1
    },
    actedAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

ApprovalSchema.index({ document: 1, sequence: 1 });
ApprovalSchema.index({ reviewer: 1, status: 1 });

export const Approval = mongoose.model<IApproval>('Approval', ApprovalSchema);
