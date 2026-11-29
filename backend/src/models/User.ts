import mongoose, { Schema, Document as MongooseDocument } from 'mongoose';
import { UserRole } from '../types';

export interface IUser extends MongooseDocument {
  name: string;
  email: string;
  passwordHash?: string;
  googleId?: string;
  role: UserRole;
  department?: mongoose.Types.ObjectId;
  preferredLanguage: string;
  isVerified: boolean;
  isActive: boolean;
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, 'User name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please use a valid email address']
    },
    passwordHash: {
      type: String,
      default: ''
    },
    googleId: {
      type: String,
      default: null
    },
    resetPasswordToken: {
      type: String,
      default: null
    },
    resetPasswordExpires: {
      type: Date,
      default: null
    },
    role: {
      type: String,
      enum: ['SUPER_ADMIN', 'DEPT_ADMIN', 'OFFICER', 'REVIEWER', 'CITIZEN'],
      default: 'CITIZEN',
      required: true
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
      default: null
    },
    preferredLanguage: {
      type: String,
      default: 'en',
      trim: true
    },
    isVerified: {
      type: Boolean,
      default: true
    },
    isActive: {
      type: Boolean,
      default: true
    },
    lastLogin: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

// Indexes
UserSchema.index({ role: 1, department: 1 });

export const User = mongoose.model<IUser>('User', UserSchema);
