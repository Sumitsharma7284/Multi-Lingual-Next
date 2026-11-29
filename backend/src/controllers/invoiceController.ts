import { Response, NextFunction } from 'express';
import { Invoice } from '../models/Invoice';
import { Department } from '../models/Department';
import { AuthenticatedRequest } from '../types';
import { generateInvoiceNo } from '../utils/referenceGenerator';
import { generateInvoicePDF } from '../services/pdf/pdfGeneratorService';
import { generateQRCodeDataURL } from '../services/pdf/qrService';
import { logAuditEvent } from '../services/audit/auditService';
import { env } from '../config/environment';

export const createInvoice = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const {
      recipient,
      department: reqDeptId,
      language = 'en',
      items,
      taxRate = 18,
      currency = 'INR',
      notes
    } = req.body;

    const departmentId = reqDeptId || req.user.department;
    const dept = await Department.findById(departmentId);
    if (!dept) {
      res.status(404).json({ success: false, message: 'Department not found' });
      return;
    }

    const invoiceNo = await generateInvoiceNo(dept.code);

    // Calculate subtotal and tax amounts safely
    const calculatedItems = items.map((item: any) => ({
      description: item.description,
      quantity: Number(item.quantity),
      unitPrice: Number(item.unitPrice),
      amount: Number(item.quantity) * Number(item.unitPrice)
    }));

    const subtotal = calculatedItems.reduce((acc: number, curr: any) => acc + curr.amount, 0);
    const taxAmount = (subtotal * Number(taxRate)) / 100;
    const totalAmount = subtotal + taxAmount;

    const qrCodeUrl = await generateQRCodeDataURL(`${env.CLIENT_URL}/invoices?no=${invoiceNo}`);

    const invoice = await Invoice.create({
      invoiceNo,
      recipient,
      department: dept._id,
      language,
      items: calculatedItems,
      subtotal,
      taxRate,
      taxAmount,
      totalAmount,
      currency,
      status: 'ISSUED',
      notes,
      qrCodeUrl,
      createdBy: req.user.id
    });

    await logAuditEvent({
      userId: req.user.id,
      action: 'INVOICE_CREATED',
      resourceType: 'Invoice',
      resourceId: invoice._id.toString(),
      details: { invoiceNo: invoice.invoiceNo, totalAmount }
    });

    res.status(201).json({
      success: true,
      message: 'Invoice generated successfully',
      data: invoice
    });
  } catch (error) {
    next(error);
  }
};

export const getInvoices = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { department, search, page = 1, limit = 20 } = req.query;
    const filter: any = {};

    if (department) filter.department = department;
    if (req.user?.role === 'OFFICER') {
      filter.createdBy = req.user.id;
    } else if (req.user?.role === 'DEPT_ADMIN' && req.user.department) {
      filter.department = req.user.department;
    }

    if (search) {
      filter.$or = [
        { invoiceNo: { $regex: search, $options: 'i' } },
        { 'recipient.name': { $regex: search, $options: 'i' } },
        { 'recipient.organization': { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [invoices, total] = await Promise.all([
      Invoice.find(filter)
        .populate('department', 'name code')
        .populate('createdBy', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Invoice.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data: invoices,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getInvoiceById = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate('department', 'name code contactEmail phone')
      .populate('createdBy', 'name email');

    if (!invoice) {
      res.status(404).json({ success: false, message: 'Invoice not found' });
      return;
    }

    res.json({ success: true, data: invoice });
  } catch (error) {
    next(error);
  }
};

export const downloadInvoicePDF = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const invoice = await Invoice.findById(req.params.id).populate('department', 'name code');
    if (!invoice) {
      res.status(404).json({ success: false, message: 'Invoice not found' });
      return;
    }

    const deptName = (invoice.department as any)?.name || 'Government Administration';
    const pdfBuffer = await generateInvoicePDF(invoice, deptName);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${invoice.invoiceNo}.pdf"`);
    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};
