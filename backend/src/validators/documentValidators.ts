import { z } from 'zod';

export const createDocumentSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(300),
  subject: z.string().min(5, 'Subject must be at least 5 characters').max(500),
  body: z.string().min(10, 'Document body must be at least 10 characters'),
  category: z.enum([
    'GOVERNMENT_ORDER',
    'OFFICE_ORDER',
    'CIRCULAR',
    'NOTIFICATION',
    'PUBLIC_NOTICE',
    'POLICY_DOCUMENT',
    'ADMINISTRATIVE_INSTRUCTION',
    'RECRUITMENT_NOTIFICATION',
    'OTHER'
  ]),
  documentType: z.string().default('Official Document'),
  language: z.string().default('en'),
  department: z.string().min(1, 'Department ID is required'),
  priority: z.enum(['ROUTINE', 'URGENT', 'IMMEDIATE']).default('ROUTINE'),
  recipients: z.array(z.string()).default([]),
  issueDate: z.string().optional(),
  effectiveDate: z.string().optional(),
  expiryDate: z.string().optional(),
  referenceNo: z.string().optional() // Auto-generated if omitted
});

export const updateDocumentSchema = createDocumentSchema.partial().extend({
  changeNotes: z.string().optional()
});

export const submitDocumentSchema = z.object({
  reviewerId: z.string().optional(),
  notes: z.string().optional()
});

export const approvalActionSchema = z.object({
  action: z.enum(['APPROVE', 'REJECT', 'REQUEST_CORRECTION']),
  remarks: z.string().min(1, 'Remarks are required for this action')
});
