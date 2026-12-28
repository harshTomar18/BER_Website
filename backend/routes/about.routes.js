import { Router } from 'express';
import {
  getPublicAbout,
  getAdminAbout,
  updateAdminAbout,
  uploadAboutImageHandler,
} from '../controllers/about.controller.js';
import { requireAuth, requirePermission } from '../middlewares/auth.middleware.js';
import { uploadAboutImage } from '../middlewares/upload.middleware.js';

const router = Router();

// Public route: Get current active about section data
router.get('/', getPublicAbout);

// Protected Admin routes
router.get('/admin', requireAuth, requirePermission('about'), getAdminAbout);
router.put('/admin', requireAuth, requirePermission('about'), updateAdminAbout);
router.post('/admin/upload-image', requireAuth, requirePermission('about'), uploadAboutImage, uploadAboutImageHandler);

export default router;
