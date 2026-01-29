import express from 'express';
import { getAuditLogs, getAdminDashboard } from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/audit', protect, authorize(['Admin']), getAuditLogs);
router.get('/dashboard', protect, authorize(['Admin']), getAdminDashboard);

export default router;
