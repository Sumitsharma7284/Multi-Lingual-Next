import { Response, NextFunction } from 'express';
import { Approval } from '../models/Approval';
import { GovDocument } from '../models/Document';
import { AuthenticatedRequest } from '../types';
import { createNotification } from '../services/notification/notificationService';
import { logAuditEvent } from '../services/audit/auditService';
import { emitToTracking, emitToUser } from '../sockets/socketManager';

export const getPendingApprovals = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const filter: any = { status: 'PENDING' };
    if (req.user.role === 'REVIEWER') {
      filter.reviewer = req.user.id;
    }

    const pending = await Approval.find(filter)
      .populate({
        path: 'document',
        populate: [
          { path: 'department', select: 'name code' },
          { path: 'author', select: 'name email' }
        ]
      })
      .populate('reviewer', 'name email role')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: pending.length, data: pending });
  } catch (error) {
    next(error);
  }
};

export const approveDocument = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { remarks = 'Approved by authorized reviewer' } = req.body;
    const approval = await Approval.findById(req.params.id);

    if (!approval) {
      res.status(404).json({ success: false, message: 'Approval record not found' });
      return;
    }

    approval.status = 'APPROVED';
    approval.remarks = remarks;
    approval.actedAt = new Date();
    await approval.save();

    const doc = await GovDocument.findById(approval.document);
    if (doc) {
      doc.status = 'APPROVED';
      await doc.save();

      emitToTracking(doc.referenceNo, 'document:approved', {
        referenceNo: doc.referenceNo,
        status: 'APPROVED',
        remarks
      });

      await createNotification({
        userId: doc.author,
        title: 'Order Approved',
        message: `Your document "${doc.title}" (${doc.referenceNo}) has been approved.`,
        type: 'DOCUMENT_APPROVED',
        relatedDocumentId: doc._id
      });
    }

    await logAuditEvent({
      userId: req.user?.id,
      action: 'DOCUMENT_APPROVED',
      resourceType: 'Approval',
      resourceId: approval._id.toString(),
      details: { remarks }
    });

    res.json({ success: true, message: 'Document approved successfully', data: approval });
  } catch (error) {
    next(error);
  }
};

export const rejectDocument = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { remarks } = req.body;
    if (!remarks) {
      res.status(400).json({ success: false, message: 'Rejection remarks are required' });
      return;
    }

    const approval = await Approval.findById(req.params.id);
    if (!approval) {
      res.status(404).json({ success: false, message: 'Approval record not found' });
      return;
    }

    approval.status = 'REJECTED';
    approval.remarks = remarks;
    approval.actedAt = new Date();
    await approval.save();

    const doc = await GovDocument.findById(approval.document);
    if (doc) {
      doc.status = 'REJECTED';
      await doc.save();

      emitToTracking(doc.referenceNo, 'document:rejected', {
        referenceNo: doc.referenceNo,
        status: 'REJECTED',
        remarks
      });

      await createNotification({
        userId: doc.author,
        title: 'Order Rejected',
        message: `Your document "${doc.title}" (${doc.referenceNo}) was rejected. Reason: ${remarks}`,
        type: 'DOCUMENT_REJECTED',
        relatedDocumentId: doc._id
      });
    }

    await logAuditEvent({
      userId: req.user?.id,
      action: 'DOCUMENT_REJECTED',
      resourceType: 'Approval',
      resourceId: approval._id.toString(),
      details: { remarks }
    });

    res.json({ success: true, message: 'Document rejected', data: approval });
  } catch (error) {
    next(error);
  }
};

export const requestCorrection = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { remarks } = req.body;
    if (!remarks) {
      res.status(400).json({ success: false, message: 'Correction remarks are required' });
      return;
    }

    const approval = await Approval.findById(req.params.id);
    if (!approval) {
      res.status(404).json({ success: false, message: 'Approval record not found' });
      return;
    }

    approval.status = 'CORRECTION_REQUIRED';
    approval.remarks = remarks;
    approval.actedAt = new Date();
    await approval.save();

    const doc = await GovDocument.findById(approval.document);
    if (doc) {
      doc.status = 'CORRECTION_REQUIRED';
      await doc.save();

      emitToTracking(doc.referenceNo, 'document:correction_required', {
        referenceNo: doc.referenceNo,
        status: 'CORRECTION_REQUIRED',
        remarks
      });

      await createNotification({
        userId: doc.author,
        title: 'Correction Requested for Document',
        message: `Corrections requested for "${doc.title}" (${doc.referenceNo}): ${remarks}`,
        type: 'CORRECTION_REQUESTED',
        relatedDocumentId: doc._id
      });
    }

    res.json({ success: true, message: 'Correction requested', data: approval });
  } catch (error) {
    next(error);
  }
};

export const getApprovalHistory = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const history = await Approval.find({ document: req.params.documentId })
      .populate('reviewer', 'name email role')
      .populate('assignedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: history.length, data: history });
  } catch (error) {
    next(error);
  }
};
