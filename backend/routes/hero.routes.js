import { Router } from 'express';
import {
  getPublicHero,
  getAdminHero,
  updateAdminHero,
  uploadHeroImageHandler,
  uploadHeroMediaHandler,
} from '../controllers/hero.controller.js';
import { requireAuth, requirePermission } from '../middlewares/auth.middleware.js';
import { uploadHeroImage, uploadHeroMedia } from '../middlewares/upload.middleware.js';

const router = Router();

// Public route: Get current active hero section
router.get('/', getPublicHero);

// Protected Admin routes
router.get('/admin', requireAuth, requirePermission('hero'), getAdminHero);
router.put('/admin', requireAuth, requirePermission('hero'), updateAdminHero);
router.post('/admin/upload-image', requireAuth, requirePermission('hero'), uploadHeroImage, uploadHeroImageHandler);
router.post('/admin/upload-media', requireAuth, requirePermission('hero'), uploadHeroMedia, uploadHeroMediaHandler);

export default router;
