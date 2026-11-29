import { GovDocument } from '../models/Document';
import { Invoice } from '../models/Invoice';

/**
 * Generate unique government order reference number.
 * Example: GO-2026-000124 or GO-FIN-2026-000045
 */
export const generateOrderReferenceNo = async (deptCode?: string): Promise<string> => {
  const currentYear = new Date().getFullYear();
  const prefix = deptCode ? `GO-${deptCode.toUpperCase()}-${currentYear}` : `GO-${currentYear}`;
  
  // Find highest sequence for current year prefix
  const regex = new RegExp(`^${prefix}-(\\d+)`);
  const latestDoc = await GovDocument.findOne({ referenceNo: regex })
    .sort({ referenceNo: -1 })
    .select('referenceNo')
    .lean();

  let nextSequence = 1;
  if (latestDoc && latestDoc.referenceNo) {
    const match = latestDoc.referenceNo.match(regex);
    if (match && match[1]) {
      nextSequence = parseInt(match[1], 10) + 1;
    }
  }

  const paddedSequence = String(nextSequence).padStart(6, '0');
  return `${prefix}-${paddedSequence}`;
};

/**
 * Generate unique invoice number.
 * Example: INV-2026-00001
 */
export const generateInvoiceNo = async (deptCode?: string): Promise<string> => {
  const currentYear = new Date().getFullYear();
  const prefix = deptCode ? `INV-${deptCode.toUpperCase()}-${currentYear}` : `INV-${currentYear}`;

  const regex = new RegExp(`^${prefix}-(\\d+)`);
  const latestInvoice = await Invoice.findOne({ invoiceNo: regex })
    .sort({ invoiceNo: -1 })
    .select('invoiceNo')
    .lean();

  let nextSequence = 1;
  if (latestInvoice && latestInvoice.invoiceNo) {
    const match = latestInvoice.invoiceNo.match(regex);
    if (match && match[1]) {
      nextSequence = parseInt(match[1], 10) + 1;
    }
  }

  const paddedSequence = String(nextSequence).padStart(5, '0');
  return `${prefix}-${paddedSequence}`;
};
