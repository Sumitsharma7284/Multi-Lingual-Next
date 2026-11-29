import { Router } from 'express';
import {
  getPendingApprovals,
  approveDocument,
  rejectDocument,
  requestCorrection,
  getApprovalHistory
} from '../controllers/approvalController';
import { authenticateToken } from '../middleware/auth';
import { authorizeRoles } from '../middleware/roleCheck';

const router = Router();

router.use(authenticateToken);

router.get('/pending', authorizeRoles('SUPER_ADMIN', 'DEPT_ADMIN', 'REVIEWER'), getPendingApprovals);
router.get('/history/:documentId', getApprovalHistory);
router.post('/:id/approve', authorizeRoles('SUPER_ADMIN', 'DEPT_ADMIN', 'REVIEWER'), approveDocument);
router.post('/:id/reject', authorizeRoles('SUPER_ADMIN', 'DEPT_ADMIN', 'REVIEWER'), rejectDocument);
router.post('/:id/request-correction', authorizeRoles('SUPER_ADMIN', 'DEPT_ADMIN', 'REVIEWER'), requestCorrection);

export default router;
