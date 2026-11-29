import { z } from 'zod';

const invoiceItemSchema = z.object({
  description: z.string().min(1, 'Item description is required'),
  quantity: z.number().min(1, 'Quantity must be at least 1'),
  unitPrice: z.number().min(0, 'Unit price cannot be negative'),
  amount: z.number().min(0, 'Amount cannot be negative')
});

export const createInvoiceSchema = z.object({
  recipient: z.object({
    name: z.string().min(2, 'Recipient name is required'),
    organization: z.string().optional(),
    email: z.string().email().optional().or(z.literal('')),
    address: z.string().optional(),
    taxId: z.string().optional()
  }),
  department: z.string().min(1, 'Department ID is required'),
  language: z.string().default('en'),
  items: z.array(invoiceItemSchema).min(1, 'At least one item is required'),
  subtotal: z.number().min(0),
  taxRate: z.number().min(0).default(0),
  taxAmount: z.number().min(0).default(0),
  totalAmount: z.number().min(0),
  currency: z.string().default('INR'),
  notes: z.string().optional()
});
