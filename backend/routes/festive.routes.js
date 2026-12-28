import { Router } from 'express';
import {
  getPublicFestive,
  getAdminFestive,
  updateAdminFestive,
  uploadFestiveMediaHandler,
} from '../controllers/festive.controller.js';
import { requireAuth, requirePermission } from '../middlewares/auth.middleware.js';
import { uploadFestiveMedia } from '../middlewares/upload.middleware.js';

const router = Router();

// Public
router.get('/', getPublicFestive);

// Protected Admin
router.get('/admin', requireAuth, requirePermission('festive'), getAdminFestive);
router.put('/admin', requireAuth, requirePermission('festive'), updateAdminFestive);
router.post('/admin/upload-media', requireAuth, requirePermission('festive'), uploadFestiveMedia, uploadFestiveMediaHandler);

export default router;
