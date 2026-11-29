import { Response, NextFunction } from 'express';
import { GovDocument, IGovDocument } from '../models/Document';
import { Department } from '../models/Department';
import { Approval } from '../models/Approval';
import { AuthenticatedRequest } from '../types';
import { generateOrderReferenceNo } from '../utils/referenceGenerator';
import { logAuditEvent } from '../services/audit/auditService';
import { createNotification } from '../services/notification/notificationService';
import { generateDocumentPDF } from '../services/pdf/pdfGeneratorService';
import { generateQRCodeDataURL } from '../services/pdf/qrService';
import { emitPublic, emitToTracking, emitToDepartment } from '../sockets/socketManager';
import { env } from '../config/environment';

export const createDocument = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const {
      title,
      subject,
      body,
      category = 'GOVERNMENT_ORDER',
      documentType = 'Official Document',
      language = 'en',
      department: reqDeptId,
      priority = 'ROUTINE',
      recipients = [],
      issueDate,
      effectiveDate,
      expiryDate,
      status = 'DRAFT'
    } = req.body;

    const departmentId = reqDeptId || req.user.department;
    if (!departmentId) {
      res.status(400).json({ success: false, message: 'Department is required to create a document' });
      return;
    }

    const dept = await Department.findById(departmentId);
    if (!dept) {
      res.status(404).json({ success: false, message: 'Department not found' });
      return;
    }

    const referenceNo = req.body.referenceNo || await generateOrderReferenceNo(dept.code);

    const qrCodeUrl = await generateQRCodeDataURL(`${env.CLIENT_URL}/track/${referenceNo}`);

    const doc = await GovDocument.create({
      referenceNo,
      title,
      subject,
      body,
      category,
      documentType,
      language,
      department: dept._id,
      author: req.user.id,
      status,
      priority,
      recipients,
      issueDate: issueDate ? new Date(issueDate) : new Date(),
      effectiveDate: effectiveDate ? new Date(effectiveDate) : new Date(),
      expiryDate: expiryDate ? new Date(expiryDate) : undefined,
      qrCodeUrl,
      currentVersion: 1,
      versions: [{
        versionNumber: 1,
        title,
        subject,
        body,
        modifiedBy: req.user.id as any,
        changeNotes: 'Initial Draft Created',
        savedAt: new Date()
      }]
    });

    await logAuditEvent({
      userId: req.user.id,
      action: 'DOCUMENT_CREATED',
      resourceType: 'GovDocument',
      resourceId: doc._id.toString(),
      details: { referenceNo: doc.referenceNo, title: doc.title, status: doc.status }
    });

    res.status(201).json({
      success: true,
      message: 'Government order created successfully',
      data: doc
    });
  } catch (error) {
    next(error);
  }
};

export const getDocuments = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const {
      status,
      category,
      department,
      language,
      search,
      page = 1,
      limit = 20
    } = req.query;

    const filter: any = {};

    if (status) filter.status = status;
    if (category) filter.category = category;
    if (department) filter.department = department;
    if (language) filter.language = language;

    // Role restrictions for non-admin users
    if (req.user?.role === 'OFFICER') {
      filter.$or = [
        { author: req.user.id },
        { department: req.user.department }
      ];
    } else if (req.user?.role === 'DEPT_ADMIN' && req.user.department) {
      filter.department = req.user.department;
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { referenceNo: { $regex: search, $options: 'i' } },
        { subject: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [docs, total] = await Promise.all([
      GovDocument.find(filter)
        .populate('department', 'name code')
        .populate('author', 'name email role')
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      GovDocument.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data: docs,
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

export const getDocumentById = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const doc = await GovDocument.findById(req.params.id)
      .populate('department', 'name code')
      .populate('author', 'name email role')
      .populate('versions.modifiedBy', 'name email');

    if (!doc) {
      res.status(404).json({ success: false, message: 'Document not found' });
      return;
    }

    res.json({ success: true, data: doc });
  } catch (error) {
    next(error);
  }
};

export const updateDocument = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const doc = await GovDocument.findById(req.params.id);
    if (!doc) {
      res.status(404).json({ success: false, message: 'Document not found' });
      return;
    }

    // Archived snapshot of current version
    const newVersionNumber = doc.currentVersion + 1;
    doc.versions.push({
      versionNumber: newVersionNumber,
      title: req.body.title || doc.title,
      subject: req.body.subject || doc.subject,
      body: req.body.body || doc.body,
      modifiedBy: req.user?.id as any,
      changeNotes: req.body.changeNotes || `Updated to revision ${newVersionNumber}`,
      savedAt: new Date()
    });

    doc.currentVersion = newVersionNumber;
    if (req.body.title) doc.title = req.body.title;
    if (req.body.subject) doc.subject = req.body.subject;
    if (req.body.body) doc.body = req.body.body;
    if (req.body.category) doc.category = req.body.category;
    if (req.body.priority) doc.priority = req.body.priority;
    if (req.body.recipients) doc.recipients = req.body.recipients;
    if (req.body.effectiveDate) doc.effectiveDate = new Date(req.body.effectiveDate);
    if (req.body.expiryDate) doc.expiryDate = new Date(req.body.expiryDate);

    await doc.save();

    await logAuditEvent({
      userId: req.user?.id,
      action: 'DOCUMENT_UPDATED',
      resourceType: 'GovDocument',
      resourceId: doc._id.toString(),
      details: { version: newVersionNumber }
    });

    res.json({ success: true, message: 'Document updated successfully', data: doc });
  } catch (error) {
    next(error);
  }
};

export const submitDocument = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const doc = await GovDocument.findById(req.params.id);
    if (!doc) {
      res.status(404).json({ success: false, message: 'Document not found' });
      return;
    }

    const { reviewerId, remarks = 'Submitted for official administrative review' } = req.body;

    doc.status = 'UNDER_REVIEW';
    await doc.save();

    // Create Approval record
    if (reviewerId) {
      await Approval.create({
        document: doc._id,
        reviewer: reviewerId,
        assignedBy: req.user?.id,
        status: 'PENDING',
        remarks
      });

      await createNotification({
        userId: reviewerId,
        title: 'New Document Assigned for Review',
        message: `Order "${doc.title}" (${doc.referenceNo}) has been submitted for your review.`,
        type: 'APPROVAL_ASSIGNED',
        relatedDocumentId: doc._id
      });
    }

    emitToTracking(doc.referenceNo, 'document:submitted', {
      referenceNo: doc.referenceNo,
      status: 'UNDER_REVIEW',
      updatedAt: new Date()
    });

    res.json({ success: true, message: 'Document submitted for review successfully', data: doc });
  } catch (error) {
    next(error);
  }
};

export const publishDocument = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const doc = await GovDocument.findById(req.params.id).populate('department', 'name code');
    if (!doc) {
      res.status(404).json({ success: false, message: 'Document not found' });
      return;
    }

    doc.status = 'PUBLISHED';
    doc.publishedAt = new Date();
    await doc.save();

    // Real-time broadcasts
    emitPublic('document:published', {
      referenceNo: doc.referenceNo,
      title: doc.title,
      category: doc.category,
      department: doc.department,
      publishedAt: doc.publishedAt
    });

    emitToTracking(doc.referenceNo, 'document:published', {
      referenceNo: doc.referenceNo,
      status: 'PUBLISHED',
      publishedAt: doc.publishedAt
    });

    await createNotification({
      userId: doc.author,
      title: 'Order Officially Published',
      message: `Your document "${doc.title}" (${doc.referenceNo}) is now published to the public gazette.`,
      type: 'DOCUMENT_PUBLISHED',
      relatedDocumentId: doc._id
    });

    await logAuditEvent({
      userId: req.user?.id,
      action: 'DOCUMENT_PUBLISHED',
      resourceType: 'GovDocument',
      resourceId: doc._id.toString(),
      details: { referenceNo: doc.referenceNo }
    });

    res.json({ success: true, message: 'Document published successfully', data: doc });
  } catch (error) {
    next(error);
  }
};

export const downloadDocumentPDF = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const doc = await GovDocument.findById(req.params.id).populate('department', 'name code');
    if (!doc) {
      res.status(404).json({ success: false, message: 'Document not found' });
      return;
    }

    const deptName = (doc.department as any)?.name || 'Government of India';
    const pdfBuffer = await generateDocumentPDF(doc, deptName);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${doc.referenceNo}.pdf"`);
    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};

export const uploadAttachmentHandler = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, message: 'No file uploaded' });
      return;
    }

    const doc = await GovDocument.findById(req.params.id);
    if (!doc) {
      res.status(404).json({ success: false, message: 'Document not found' });
      return;
    }

    const attachment = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      url: `/uploads/${req.file.filename}`,
      uploadedAt: new Date()
    };

    doc.attachments.push(attachment);
    await doc.save();

    await logAuditEvent({
      userId: req.user?.id,
      action: 'ATTACHMENT_UPLOADED',
      resourceType: 'GovDocument',
      resourceId: doc._id.toString(),
      details: { filename: req.file.originalname }
    });

    res.json({ success: true, message: 'File uploaded and attached successfully', data: attachment });
  } catch (error) {
    next(error);
  }
};
