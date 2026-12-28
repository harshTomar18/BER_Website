import express from 'express';
import {
  generateSitemapXml,
  getAdminSitemapList,
  updateSitemapEntry,
  createCustomSitemapEntry,
  deleteCustomSitemapEntry,
  triggerSitemapSync,
} from '../controllers/sitemap.controller.js';
import { requireAuth, requirePermission } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Public: Directly get sitemap XML via API router as well
router.get('/xml', generateSitemapXml);
router.get('/sitemap.xml', generateSitemapXml);

// Protected: Admin Sitemap Management
router.get('/admin', requireAuth, requirePermission('sitemap'), getAdminSitemapList);
router.post('/custom', requireAuth, requirePermission('sitemap'), createCustomSitemapEntry);
router.post('/sync', requireAuth, requirePermission('sitemap'), triggerSitemapSync);
router.put('/:id', requireAuth, requirePermission('sitemap'), updateSitemapEntry);
router.delete('/:id', requireAuth, requirePermission('sitemap'), deleteCustomSitemapEntry);

export default router;
