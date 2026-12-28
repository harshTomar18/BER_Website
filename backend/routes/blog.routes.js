import { Router } from 'express';
import {
  getPublicBlogs,
  getPublicBlogBySlug,
  getSitemapXml,
  getAdminBlogs,
  getAdminBlogById,
  createBlog,
  updateBlog,
  deleteBlog,
  duplicateBlog,
  toggleBlogStatus,
  getInternalRoutes,
  uploadBlogImageHandler,
} from '../controllers/blog.controller.js';
import {
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/category.controller.js';
import { requireAuth, requirePermission } from '../middlewares/auth.middleware.js';
import { uploadBlogImage } from '../middlewares/upload.middleware.js';

const router = Router();

// ---------------------------------------------------------------------------
// PUBLIC ROUTES
// ---------------------------------------------------------------------------
router.get('/', getPublicBlogs);
router.get('/categories', getAllCategories);
router.get('/sitemap.xml', getSitemapXml);
router.get('/internal-routes', getInternalRoutes);
router.get('/slug/:slug', getPublicBlogBySlug);

// ---------------------------------------------------------------------------
// ADMIN PROTECTED ROUTES (Requires valid JWT session + RBAC permission)
// ---------------------------------------------------------------------------
router.get('/admin/list', requireAuth, requirePermission('blogs'), getAdminBlogs);
router.get('/admin/internal-routes', requireAuth, requirePermission('blogs'), getInternalRoutes);

// Category Management
router.get('/admin/categories', requireAuth, requirePermission('categories', 'blogs'), getAllCategories);
router.post('/admin/categories', requireAuth, requirePermission('categories'), createCategory);
router.put('/admin/categories/:id', requireAuth, requirePermission('categories'), updateCategory);
router.delete('/admin/categories/:id', requireAuth, requirePermission('categories'), deleteCategory);

// Blog CRUD & Actions
router.get('/admin/:id', requireAuth, requirePermission('blogs'), getAdminBlogById);
router.post('/admin', requireAuth, requirePermission('blogs'), createBlog);
router.put('/admin/:id', requireAuth, requirePermission('blogs'), updateBlog);
router.delete('/admin/:id', requireAuth, requirePermission('blogs'), deleteBlog);
router.post('/admin/:id/duplicate', requireAuth, requirePermission('blogs'), duplicateBlog);
router.patch('/admin/:id/status', requireAuth, requirePermission('blogs'), toggleBlogStatus);
router.post('/admin/upload-image', requireAuth, requirePermission('blogs'), uploadBlogImage, uploadBlogImageHandler);

export default router;
