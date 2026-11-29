import mongoose, { Schema, Document as MongooseDocument } from 'mongoose';

export interface IInvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface IInvoiceRecipient {
  name: string;
  organization?: string;
  email?: string;
  address?: string;
  taxId?: string;
}

export interface IInvoice extends MongooseDocument {
  invoiceNo: string;
  recipient: IInvoiceRecipient;
  department: mongoose.Types.ObjectId;
  language: string;
  items: IInvoiceItem[];
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  totalAmount: number;
  currency: string;
  status: 'DRAFT' | 'ISSUED' | 'PAID' | 'CANCELLED';
  notes?: string;
  pdfUrl?: string;
  qrCodeUrl?: string;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const InvoiceItemSchema = new Schema<IInvoiceItem>(
  {
    description: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    amount: { type: Number, required: true, min: 0 }
  },
  { _id: false }
);

const InvoiceRecipientSchema = new Schema<IInvoiceRecipient>(
  {
    name: { type: String, required: true, trim: true },
    organization: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    address: { type: String, trim: true },
    taxId: { type: String, trim: true }
  },
  { _id: false }
);

const InvoiceSchema = new Schema<IInvoice>(
  {
    invoiceNo: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true
    },
    recipient: {
      type: InvoiceRecipientSchema,
      required: true
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
      required: true
    },
    language: {
      type: String,
      default: 'en',
      trim: true
    },
    items: {
      type: [InvoiceItemSchema],
      required: true,
      validate: [(val: IInvoiceItem[]) => val.length > 0, 'At least one item is required']
    },
    subtotal: {
      type: Number,
      required: true,
      min: 0
    },
    taxRate: {
      type: Number,
      default: 0,
      min: 0
    },
    taxAmount: {
      type: Number,
      default: 0,
      min: 0
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0
    },
    currency: {
      type: String,
      default: 'INR',
      trim: true
    },
    status: {
      type: String,
      enum: ['DRAFT', 'ISSUED', 'PAID', 'CANCELLED'],
      default: 'ISSUED'
    },
    notes: {
      type: String,
      trim: true
    },
    pdfUrl: {
      type: String
    },
    qrCodeUrl: {
      type: String
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: true
  }
);

InvoiceSchema.index({ department: 1, createdAt: -1 });

export const Invoice = mongoose.model<IInvoice>('Invoice', InvoiceSchema);
