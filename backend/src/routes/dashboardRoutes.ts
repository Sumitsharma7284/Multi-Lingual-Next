import { Router } from 'express';
import { getDashboardStats, getDashboardActivity } from '../controllers/dashboardController';
import { authenticateToken } from '../middleware/auth';
import { authorizeRoles } from '../middleware/roleCheck';

const router = Router();

router.use(authenticateToken);
router.use(authorizeRoles('SUPER_ADMIN', 'DEPT_ADMIN', 'OFFICER', 'REVIEWER'));

router.get('/stats', getDashboardStats);
router.get('/activity', getDashboardActivity);

export default router;
