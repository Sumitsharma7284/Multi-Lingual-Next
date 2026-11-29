import { Response, NextFunction } from 'express';
import { Translation } from '../models/Translation';
import { GovDocument } from '../models/Document';
import { AuthenticatedRequest, SUPPORTED_LANGUAGES } from '../types';
import { translateContent } from '../services/translation/translationService';
import { logAuditEvent } from '../services/audit/auditService';
import { emitPublic } from '../sockets/socketManager';

export const createOrGenerateTranslation = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { documentId, targetLanguage, manualTitle, manualSubject, manualBody } = req.body;

    const doc = await GovDocument.findById(documentId);
    if (!doc) {
      res.status(404).json({ success: false, message: 'Document not found' });
      return;
    }

    const langInfo = SUPPORTED_LANGUAGES.find(l => l.code === targetLanguage);
    if (!langInfo) {
      res.status(400).json({ success: false, message: `Unsupported language code: ${targetLanguage}` });
      return;
    }

    let translatedTitle = manualTitle;
    let translatedSubject = manualSubject;
    let translatedBody = manualBody;
    let provider = 'manual';

    // If manual content not supplied, invoke the translation engine
    if (!translatedTitle || !translatedBody) {
      const [titleRes, subjectRes, bodyRes] = await Promise.all([
        translateContent({ text: doc.title, sourceLanguage: doc.language, targetLanguage }),
        translateContent({ text: doc.subject, sourceLanguage: doc.language, targetLanguage }),
        translateContent({ text: doc.body, sourceLanguage: doc.language, targetLanguage })
      ]);

      translatedTitle = titleRes.translatedText;
      translatedSubject = subjectRes.translatedText;
      translatedBody = bodyRes.translatedText;
      provider = titleRes.provider;
    }

    // Upsert translation record
    const translation = await Translation.findOneAndUpdate(
      { document: doc._id, languageCode: targetLanguage },
      {
        document: doc._id,
        languageCode: targetLanguage,
        languageName: langInfo.name,
        translatedTitle,
        translatedSubject,
        translatedBody,
        provider,
        verificationStatus: 'PENDING_REVIEW',
        translatedBy: req.user?.id
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    emitPublic('translation:completed', {
      documentId: doc._id,
      referenceNo: doc.referenceNo,
      languageCode: targetLanguage,
      languageName: langInfo.name
    });

    await logAuditEvent({
      userId: req.user?.id,
      action: 'TRANSLATION_GENERATED',
      resourceType: 'Translation',
      resourceId: translation._id.toString(),
      details: { targetLanguage, provider }
    });

    res.status(201).json({
      success: true,
      message: `Translation into ${langInfo.name} generated successfully`,
      data: translation
    });
  } catch (error) {
    next(error);
  }
};

export const getTranslationsByDocument = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const translations = await Translation.find({ document: req.params.documentId })
      .populate('translatedBy', 'name email')
      .populate('verifiedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: translations.length, data: translations });
  } catch (error) {
    next(error);
  }
};

export const updateTranslation = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { translatedTitle, translatedSubject, translatedBody } = req.body;

    const translation = await Translation.findByIdAndUpdate(
      req.params.id,
      {
        translatedTitle,
        translatedSubject,
        translatedBody,
        verificationStatus: 'PENDING_REVIEW' // resetting to review after edit
      },
      { new: true }
    );

    if (!translation) {
      res.status(404).json({ success: false, message: 'Translation not found' });
      return;
    }

    res.json({ success: true, message: 'Translation updated successfully', data: translation });
  } catch (error) {
    next(error);
  }
};

export const verifyTranslation = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { verificationNotes } = req.body;

    const translation = await Translation.findByIdAndUpdate(
      req.params.id,
      {
        verificationStatus: 'VERIFIED',
        verifiedBy: req.user?.id,
        verifiedAt: new Date(),
        verificationNotes
      },
      { new: true }
    );

    if (!translation) {
      res.status(404).json({ success: false, message: 'Translation not found' });
      return;
    }

    await logAuditEvent({
      userId: req.user?.id,
      action: 'TRANSLATION_VERIFIED',
      resourceType: 'Translation',
      resourceId: translation._id.toString(),
      details: { languageCode: translation.languageCode }
    });

    res.json({ success: true, message: 'Translation officially verified', data: translation });
  } catch (error) {
    next(error);
  }
};
