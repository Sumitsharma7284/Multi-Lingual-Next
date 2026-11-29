import { Request, Response, NextFunction } from 'express';
import { GovDocument } from '../models/Document';
import { Translation } from '../models/Translation';
import { Department } from '../models/Department';
import { generateDocumentPDF } from '../services/pdf/pdfGeneratorService';
import { summarizeDocumentContent } from '../services/ai/aiWritingService';
import { SUPPORTED_LANGUAGES } from '../types';

export const getPublicDocuments = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const {
      search,
      department,
      category,
      language,
      startDate,
      endDate,
      page = 1,
      limit = 12
    } = req.query;

    const filter: any = { status: 'PUBLISHED' };

    if (department) filter.department = department;
    if (category) filter.category = category;
    if (language) filter.language = language;

    if (startDate || endDate) {
      filter.publishedAt = {};
      if (startDate) filter.publishedAt.$gte = new Date(startDate as string);
      if (endDate) filter.publishedAt.$lte = new Date(endDate as string);
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { referenceNo: { $regex: search, $options: 'i' } },
        { subject: { $regex: search, $options: 'i' } },
        { body: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [docs, total] = await Promise.all([
      GovDocument.find(filter)
        .select('referenceNo title subject category language department publishedAt issueDate viewCount')
        .populate('department', 'name code')
        .sort({ publishedAt: -1 })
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

export const getPublicDocumentById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const doc = await GovDocument.findOne({ _id: req.params.id, status: 'PUBLISHED' })
      .select('-versions.modifiedBy')
      .populate('department', 'name code contactEmail phone');

    if (!doc) {
      res.status(404).json({ success: false, message: 'Published document not found' });
      return;
    }

    // Increment view count
    doc.viewCount = (doc.viewCount || 0) + 1;
    await doc.save();

    // Fetch verified translations for this document
    const translations = await Translation.find({
      document: doc._id,
      verificationStatus: 'VERIFIED'
    }).select('languageCode languageName translatedTitle translatedSubject translatedBody');

    // Generate intelligent AI executive summary and key directives
    const aiSummary = await summarizeDocumentContent(doc.body);

    res.json({
      success: true,
      data: {
        ...doc.toObject(),
        availableTranslations: translations,
        aiSummary
      }
    });
  } catch (error) {
    next(error);
  }
};

export const trackDocumentByReference = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { referenceNo } = req.params;
    const cleanRef = referenceNo.trim().toUpperCase();

    const doc = await GovDocument.findOne({ referenceNo: cleanRef })
      .populate('department', 'name code');

    if (!doc) {
      res.status(404).json({ success: false, message: 'No government order found with this reference number' });
      return;
    }

    // Map internal status to citizen-friendly stage
    const stages = [
      { key: 'DRAFT', label: 'Order Drafted', completed: true, date: doc.createdAt },
      { key: 'UNDER_REVIEW', label: 'Submitted & In Review', completed: ['UNDER_REVIEW', 'APPROVED', 'PUBLISHED'].includes(doc.status), date: doc.status !== 'DRAFT' ? doc.updatedAt : undefined },
      { key: 'APPROVED', label: 'Competent Authority Approval', completed: ['APPROVED', 'PUBLISHED'].includes(doc.status), date: ['APPROVED', 'PUBLISHED'].includes(doc.status) ? doc.updatedAt : undefined },
      { key: 'PUBLISHED', label: 'Official Gazette Publication', completed: doc.status === 'PUBLISHED', date: doc.publishedAt }
    ];

    res.json({
      success: true,
      data: {
        referenceNo: doc.referenceNo,
        title: doc.status === 'PUBLISHED' ? doc.title : 'Official Order (In Processing)',
        subject: doc.status === 'PUBLISHED' ? doc.subject : 'Subject details restricted prior to publication',
        department: doc.department,
        status: doc.status,
        category: doc.category,
        issueDate: doc.issueDate,
        publishedAt: doc.publishedAt,
        isPublished: doc.status === 'PUBLISHED',
        trackingStages: stages,
        publicDocumentId: doc.status === 'PUBLISHED' ? doc._id : null
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getPublicLanguages = (_req: Request, res: Response): void => {
  res.json({ success: true, data: SUPPORTED_LANGUAGES });
};

export const getPublicDepartments = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const departments = await Department.find({ isActive: true })
      .select('name code description')
      .sort({ name: 1 });

    res.json({ success: true, data: departments });
  } catch (error) {
    next(error);
  }
};

export const downloadPublicDocumentPDF = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const doc = await GovDocument.findOne({ _id: req.params.id, status: 'PUBLISHED' })
      .populate('department', 'name code');

    if (!doc) {
      res.status(404).json({ success: false, message: 'Published document not found' });
      return;
    }

    const deptName = (doc.department as any)?.name || 'Government Administration';
    const pdfBuffer = await generateDocumentPDF(doc, deptName);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${doc.referenceNo}.pdf"`);
    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};
