import express from 'express';
import {
  getPublicActiveScripts,
  getAdminScripts,
  createScript,
  updateScript,
  toggleScriptActive,
  deleteScript,
} from '../controllers/script.controller.js';
import { requireAuth, requirePermission } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Public: Get all active published scripts for visitor injection
router.get('/public', getPublicActiveScripts);

// Protected: Admin Management Routes
router.get('/', requireAuth, requirePermission('scripts'), getAdminScripts);
router.post('/', requireAuth, requirePermission('scripts'), createScript);
router.put('/:id', requireAuth, requirePermission('scripts'), updateScript);
router.patch('/:id/toggle', requireAuth, requirePermission('scripts'), toggleScriptActive);
router.delete('/:id', requireAuth, requirePermission('scripts'), deleteScript);

export default router;
