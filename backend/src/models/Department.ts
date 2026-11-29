import mongoose, { Schema, Document as MongooseDocument } from 'mongoose';

export interface IDepartment extends MongooseDocument {
  name: string;
  code: string;
  description?: string;
  administrator?: mongoose.Types.ObjectId;
  contactEmail?: string;
  phone?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const DepartmentSchema = new Schema<IDepartment>(
  {
    name: {
      type: String,
      required: [true, 'Department name is required'],
      unique: true,
      trim: true
    },
    code: {
      type: String,
      required: [true, 'Department code is required'],
      unique: true,
      trim: true,
      uppercase: true
    },
    description: {
      type: String,
      trim: true
    },
    administrator: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    contactEmail: {
      type: String,
      trim: true,
      lowercase: true
    },
    phone: {
      type: String,
      trim: true
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

export const Department = mongoose.model<IDepartment>('Department', DepartmentSchema);
