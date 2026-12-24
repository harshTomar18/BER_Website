import { Router } from 'express';
import {
  getPublicFestive,
  getAdminFestive,
  updateAdminFestive,
  uploadFestiveMediaHandler,
} from '../controllers/festive.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { uploadFestiveMedia } from '../middlewares/upload.middleware.js';

const router = Router();

// Public
router.get('/', getPublicFestive);

// Protected Admin
router.get('/admin', requireAuth, getAdminFestive);
router.put('/admin', requireAuth, updateAdminFestive);
router.post('/admin/upload-media', requireAuth, uploadFestiveMedia, uploadFestiveMediaHandler);

export default router;
