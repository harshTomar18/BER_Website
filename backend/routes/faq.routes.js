import { Router } from 'express';
import {
  getPublicFaqs,
  getAdminFaqs,
  createFaq,
  updateFaq,
  deleteFaq,
  reorderFaqs,
} from '../controllers/faq.controller.js';
import { requireAuth, requirePermission } from '../middlewares/auth.middleware.js';

const router = Router();

// Public route: Fetch FAQs (supports ?landing=true or ?limit=1 to return ONLY 1 FAQ)
router.get('/', getPublicFaqs);

// Protected Admin routes
router.get('/admin', requireAuth, requirePermission('faqs'), getAdminFaqs);
router.post('/admin', requireAuth, requirePermission('faqs'), createFaq);
router.put('/admin/reorder', requireAuth, requirePermission('faqs'), reorderFaqs);
router.put('/admin/:id', requireAuth, requirePermission('faqs'), updateFaq);
router.delete('/admin/:id', requireAuth, requirePermission('faqs'), deleteFaq);

export default router;
