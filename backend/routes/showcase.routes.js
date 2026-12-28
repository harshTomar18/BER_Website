import express from 'express';
import {
  getPublicShowcase,
  getAdminShowcase,
  updateAdminShowcase,
  uploadShowcaseImageHandler,
} from '../controllers/showcase.controller.js';
import { requireAuth, requirePermission } from '../middlewares/auth.middleware.js';
import { uploadShowcaseImage } from '../middlewares/upload.middleware.js';

const router = express.Router();

// Public route to fetch showcase data
router.get('/', getPublicShowcase);

// Protected Admin Routes
router.get('/admin', requireAuth, requirePermission('showcase'), getAdminShowcase);
router.put('/admin', requireAuth, requirePermission('showcase'), updateAdminShowcase);
router.post('/admin/upload-image', requireAuth, requirePermission('showcase'), uploadShowcaseImage, uploadShowcaseImageHandler);

export default router;
