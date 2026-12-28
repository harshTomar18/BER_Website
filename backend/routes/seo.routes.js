import express from 'express';
import {
  getAllSeo,
  getSeoByPage,
  upsertSeo,
  uploadSeoImageHandler,
} from '../controllers/seo.controller.js';
import { requireAuth, requirePermission } from '../middlewares/auth.middleware.js';
import { uploadSeoImage } from '../middlewares/upload.middleware.js';

const router = express.Router();

// Public: Get all SEO records or specific page
router.get('/', getAllSeo);
router.get('/:pageKey', getSeoByPage);

// Protected: Update SEO metadata for a page
router.put('/:pageKey', requireAuth, requirePermission('seo'), upsertSeo);

// Protected: Upload Social Share OG Image
router.post('/upload-image', requireAuth, requirePermission('seo'), uploadSeoImage, uploadSeoImageHandler);

export default router;
