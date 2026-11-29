import { Router } from 'express';
import authRoutes from './authRoutes';
import departmentRoutes from './departmentRoutes';
import userRoutes from './userRoutes';
import documentRoutes from './documentRoutes';
import approvalRoutes from './approvalRoutes';
import translationRoutes from './translationRoutes';
import aiRoutes from './aiRoutes';
import voiceRoutes from './voiceRoutes';
import invoiceRoutes from './invoiceRoutes';
import publicRoutes from './publicRoutes';
import notificationRoutes from './notificationRoutes';
import dashboardRoutes from './dashboardRoutes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/departments', departmentRoutes);
router.use('/users', userRoutes);
router.use('/documents', documentRoutes);
router.use('/approvals', approvalRoutes);
router.use('/translations', translationRoutes);
router.use('/ai', aiRoutes);
router.use('/voice', voiceRoutes);
router.use('/invoices', invoiceRoutes);
router.use('/public', publicRoutes);
router.use('/notifications', notificationRoutes);
router.use('/dashboard', dashboardRoutes);

export default router;
