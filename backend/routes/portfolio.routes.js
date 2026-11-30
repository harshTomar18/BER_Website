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
import { requireAuth } from '../middlewares/auth.middleware.js';
import { uploadPortfolioImage } from '../middlewares/upload.middleware.js';

const router = express.Router();

// Public: Get all active portfolio projects
router.get('/', getPublicPortfolio);

// Protected: Get all projects (including inactive) with admin stats/filters
router.get('/admin', requireAuth, getAdminPortfolio);

// Public / Protected: Get single project by ID
router.get('/:id', getPortfolioById);

// Protected: Create a new project (Admin Only)
router.post('/', requireAuth, createPortfolio);

// Protected: Update project (Cover image, title, link, category, etc.)
router.put('/:id', requireAuth, updatePortfolio);

// Protected: Delete project
router.delete('/:id', requireAuth, deletePortfolio);

// Protected: Upload Cover Image
router.post('/upload-image', requireAuth, uploadPortfolioImage, uploadPortfolioImageHandler);

export default router;
