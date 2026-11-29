import { Router } from 'express';
import {
  createInvoice,
  getInvoices,
  getInvoiceById,
  downloadInvoicePDF
} from '../controllers/invoiceController';
import { authenticateToken } from '../middleware/auth';
import { authorizeRoles } from '../middleware/roleCheck';
import { validateRequest } from '../middleware/validation';
import { createInvoiceSchema } from '../validators/invoiceValidators';

const router = Router();

router.use(authenticateToken);

router.get('/', getInvoices);
router.get('/:id', getInvoiceById);
router.get('/:id/pdf', downloadInvoicePDF);
router.post(
  '/',
  authorizeRoles('SUPER_ADMIN', 'DEPT_ADMIN', 'OFFICER'),
  validateRequest({ body: createInvoiceSchema }),
  createInvoice
);

export default router;
