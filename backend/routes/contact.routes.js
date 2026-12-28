import { Router } from 'express';
import {
  submitInquiry,
  getInquiries,
  deleteInquiry,
  updateInquiryStatus,
  getDashboardStats,
} from '../controllers/contact.controller.js';
import { validateContactInput } from '../middlewares/validate.middleware.js';
import { rateLimiter } from '../middlewares/rateLimiter.middleware.js';
import { requireAuth, requirePermission } from '../middlewares/auth.middleware.js';

const router = Router();

// PUBLIC: Submit Contact / Consultation Form
router.post('/', rateLimiter({ windowMs: 60 * 1000, max: 15 }), validateContactInput, submitInquiry);

// PROTECTED: Dashboard metrics (allowed for leads or overview)
router.get('/stats', requireAuth, requirePermission('leads', 'overview'), getDashboardStats);

// PROTECTED: Retrieve all inquiries
router.get('/', requireAuth, requirePermission('leads'), getInquiries);

// PROTECTED: Update inquiry status
router.patch('/:id/status', requireAuth, requirePermission('leads'), updateInquiryStatus);

// PROTECTED: Delete inquiry
router.delete('/:id', requireAuth, requirePermission('leads'), deleteInquiry);

export default router;
