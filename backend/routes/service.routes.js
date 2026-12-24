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
import { requireAuth } from '../middlewares/auth.middleware.js';
import { uploadServiceImage } from '../middlewares/upload.middleware.js';

const router = express.Router();

// 1. Protected Admin Routes (must come before /:parentSlug/:subSlug and /:slug)
router.get('/admin/all', requireAuth, getAdminServices);
router.post('/admin', requireAuth, createAdminService);
router.put('/admin/:id', requireAuth, updateAdminService);
router.delete('/admin/:id', requireAuth, deleteAdminService);
router.post('/admin/upload-image', requireAuth, uploadServiceImage, uploadServiceImageHandler);

router.get('/admin/sub-services', requireAuth, getAdminSubServices);
router.post('/admin/sub-services', requireAuth, createAdminSubService);
router.put('/admin/sub-services/:id', requireAuth, updateAdminSubService);
router.delete('/admin/sub-services/:id', requireAuth, deleteAdminSubService);

// 2. Public Routes
router.get('/', getPublicServices);
router.get('/:parentSlug/:subSlug', getPublicSubServiceBySlug);
router.get('/:slug', getPublicServiceBySlug);

export default router;
