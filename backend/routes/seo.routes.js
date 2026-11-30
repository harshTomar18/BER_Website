import express from 'express';
import {
  getAllSeo,
  getSeoByPage,
  upsertSeo,
  uploadSeoImageHandler,
} from '../controllers/seo.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { uploadSeoImage } from '../middlewares/upload.middleware.js';

const router = express.Router();

// Public: Get all SEO records or specific page
router.get('/', getAllSeo);
router.get('/:pageKey', getSeoByPage);

// Protected: Update SEO metadata for a page (Admin Only)
router.put('/:pageKey', requireAuth, upsertSeo);

// Protected: Upload Social Share OG Image (Admin Only)
router.post('/upload-image', requireAuth, uploadSeoImage, uploadSeoImageHandler);

export default router;
