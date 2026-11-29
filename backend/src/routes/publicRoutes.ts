import { Router } from 'express';
import {
  getPublicDocuments,
  getPublicDocumentById,
  trackDocumentByReference,
  getPublicLanguages,
  getPublicDepartments,
  downloadPublicDocumentPDF
} from '../controllers/publicController';

const router = Router();

router.get('/documents', getPublicDocuments);
router.get('/documents/:id', getPublicDocumentById);
router.get('/documents/:id/pdf', downloadPublicDocumentPDF);
router.get('/track/:referenceNo', trackDocumentByReference);
router.get('/languages', getPublicLanguages);
router.get('/departments', getPublicDepartments);

export default router;
