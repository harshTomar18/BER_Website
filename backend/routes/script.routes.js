import express from 'express';
import {
  getPublicActiveScripts,
  getAdminScripts,
  createScript,
  updateScript,
  toggleScriptActive,
  deleteScript,
} from '../controllers/script.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Public: Get all active published scripts for visitor injection
router.get('/public', getPublicActiveScripts);

// Protected: Admin Management Routes
router.get('/', requireAuth, getAdminScripts);
router.post('/', requireAuth, createScript);
router.put('/:id', requireAuth, updateScript);
router.patch('/:id/toggle', requireAuth, toggleScriptActive);
router.delete('/:id', requireAuth, deleteScript);

export default router;
