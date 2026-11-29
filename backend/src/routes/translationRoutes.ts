import { Router } from 'express';
import {
  createOrGenerateTranslation,
  getTranslationsByDocument,
  updateTranslation,
  verifyTranslation
} from '../controllers/translationController';
import { authenticateToken } from '../middleware/auth';
import { authorizeRoles } from '../middleware/roleCheck';

const router = Router();

router.use(authenticateToken);

router.post('/', createOrGenerateTranslation);
router.get('/:documentId', getTranslationsByDocument);
router.put('/:id', updateTranslation);
router.post('/:id/verify', authorizeRoles('SUPER_ADMIN', 'DEPT_ADMIN', 'REVIEWER'), verifyTranslation);

export default router;
