import express from 'express';
import {
  generateSitemapXml,
  getAdminSitemapList,
  updateSitemapEntry,
  createCustomSitemapEntry,
  deleteCustomSitemapEntry,
  triggerSitemapSync,
} from '../controllers/sitemap.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Public: Directly get sitemap XML via API router as well
router.get('/xml', generateSitemapXml);
router.get('/sitemap.xml', generateSitemapXml);

// Protected: Admin Sitemap Management
router.get('/admin', requireAuth, getAdminSitemapList);
router.post('/custom', requireAuth, createCustomSitemapEntry);
router.post('/sync', requireAuth, triggerSitemapSync);
router.put('/:id', requireAuth, updateSitemapEntry);
router.delete('/:id', requireAuth, deleteCustomSitemapEntry);

export default router;
