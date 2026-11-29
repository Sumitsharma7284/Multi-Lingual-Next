import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
import {
  generateOfficialDraft,
  improveWritingTone,
  correctGrammar,
  summarizeDocumentContent,
  suggestMissingFields
} from '../services/ai/aiWritingService';

export const generateDraft = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { category, departmentName = 'General Administration Department', subject, keyPoints = [], recipient } = req.body;
    const result = await generateOfficialDraft({ category, departmentName, subject, keyPoints, recipient });
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const improveWriting = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { text, action = 'formalize' } = req.body;
    const result = await improveWritingTone({ text, action });
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const correctGrammarHandler = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { text } = req.body;
    const result = await correctGrammar({ text });
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const summarizeDocument = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { text } = req.body;
    const result = await summarizeDocumentContent(text);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const suggestFields = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const suggestions = suggestMissingFields(req.body);
    res.json({ success: true, data: suggestions });
  } catch (error) {
    next(error);
  }
};
