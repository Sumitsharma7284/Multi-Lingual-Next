import { Router } from 'express';
import { getUsers, getUserById, updateUser } from '../controllers/userController';
import { authenticateToken } from '../middleware/auth';
import { authorizeRoles } from '../middleware/roleCheck';

const router = Router();

router.use(authenticateToken);

router.get('/', authorizeRoles('SUPER_ADMIN', 'DEPT_ADMIN'), getUsers);
router.get('/:id', getUserById);
router.put('/:id', updateUser);

export default router;
