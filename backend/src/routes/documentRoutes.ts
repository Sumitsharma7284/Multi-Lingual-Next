import { Router } from 'express';
import {
  createDocument,
  getDocuments,
  getDocumentById,
  updateDocument,
  submitDocument,
  publishDocument,
  downloadDocumentPDF,
  uploadAttachmentHandler
} from '../controllers/documentController';
import { authenticateToken } from '../middleware/auth';
import { authorizeRoles } from '../middleware/roleCheck';
import { validateRequest } from '../middleware/validation';
import { uploadAttachment } from '../middleware/upload';
import { createDocumentSchema, updateDocumentSchema, submitDocumentSchema } from '../validators/documentValidators';

const router = Router();

router.use(authenticateToken);

router.get('/', getDocuments);
router.get('/:id', getDocumentById);
router.get('/:id/pdf', downloadDocumentPDF);

router.post(
  '/:id/attachments',
  authorizeRoles('SUPER_ADMIN', 'DEPT_ADMIN', 'OFFICER'),
  uploadAttachment.single('file'),
  uploadAttachmentHandler
);

router.post(
  '/',
  authorizeRoles('SUPER_ADMIN', 'DEPT_ADMIN', 'OFFICER'),
  validateRequest({ body: createDocumentSchema }),
  createDocument
);

router.put(
  '/:id',
  authorizeRoles('SUPER_ADMIN', 'DEPT_ADMIN', 'OFFICER'),
  validateRequest({ body: updateDocumentSchema }),
  updateDocument
);

router.post(
  '/:id/submit',
  authorizeRoles('SUPER_ADMIN', 'DEPT_ADMIN', 'OFFICER'),
  validateRequest({ body: submitDocumentSchema }),
  submitDocument
);

router.post(
  '/:id/publish',
  authorizeRoles('SUPER_ADMIN', 'DEPT_ADMIN', 'REVIEWER'),
  publishDocument
);

export default router;
