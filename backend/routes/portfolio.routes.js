import express from 'express';
import {
  getPublicPortfolio,
  getAdminPortfolio,
  getPortfolioById,
  createPortfolio,
  updatePortfolio,
  deletePortfolio,
  uploadPortfolioImageHandler,
} from '../controllers/portfolio.controller.js';
import { requireAuth, requirePermission } from '../middlewares/auth.middleware.js';
import { uploadPortfolioImage } from '../middlewares/upload.middleware.js';

const router = express.Router();

// Public: Get all active portfolio projects
router.get('/', getPublicPortfolio);

// Protected: Get all projects (including inactive) with admin stats/filters
router.get('/admin', requireAuth, requirePermission('portfolio'), getAdminPortfolio);

// Public / Protected: Get single project by ID
router.get('/:id', getPortfolioById);

// Protected: Create a new project
router.post('/', requireAuth, requirePermission('portfolio'), createPortfolio);

// Protected: Update project (Cover image, title, link, category, etc.)
router.put('/:id', requireAuth, requirePermission('portfolio'), updatePortfolio);

// Protected: Delete project
router.delete('/:id', requireAuth, requirePermission('portfolio'), deletePortfolio);

// Protected: Upload Cover Image
router.post('/upload-image', requireAuth, requirePermission('portfolio'), uploadPortfolioImage, uploadPortfolioImageHandler);

export default router;
