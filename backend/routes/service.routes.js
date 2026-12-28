import express from 'express';
import {
  getPublicServices,
  getPublicServiceBySlug,
  getPublicSubServiceBySlug,
  getAdminServices,
  createAdminService,
  updateAdminService,
  deleteAdminService,
  getAdminSubServices,
  createAdminSubService,
  updateAdminSubService,
  deleteAdminSubService,
  uploadServiceImageHandler,
} from '../controllers/service.controller.js';
import { requireAuth, requirePermission } from '../middlewares/auth.middleware.js';
import { uploadServiceImage } from '../middlewares/upload.middleware.js';

const router = express.Router();

// 1. Protected Admin Routes (must come before /:parentSlug/:subSlug and /:slug)
router.get('/admin/all', requireAuth, requirePermission('services'), getAdminServices);
router.post('/admin', requireAuth, requirePermission('services'), createAdminService);
router.put('/admin/:id', requireAuth, requirePermission('services'), updateAdminService);
router.delete('/admin/:id', requireAuth, requirePermission('services'), deleteAdminService);
router.post('/admin/upload-image', requireAuth, requirePermission('services'), uploadServiceImage, uploadServiceImageHandler);

router.get('/admin/sub-services', requireAuth, requirePermission('services'), getAdminSubServices);
router.post('/admin/sub-services', requireAuth, requirePermission('services'), createAdminSubService);
router.put('/admin/sub-services/:id', requireAuth, requirePermission('services'), updateAdminSubService);
router.delete('/admin/sub-services/:id', requireAuth, requirePermission('services'), deleteAdminSubService);

// 2. Public Routes
router.get('/', getPublicServices);
router.get('/:parentSlug/:subSlug', getPublicSubServiceBySlug);
router.get('/:slug', getPublicServiceBySlug);

export default router;
