import { Router } from 'express';
import {
  getRbacMeta,
  listUsers,
  createUser,
  updateUser,
  deleteUser,
} from '../controllers/user.controller.js';
import { requireAuth, requirePermission } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(requireAuth, requirePermission('users'));

router.get('/meta', getRbacMeta);
router.get('/', listUsers);
router.post('/', createUser);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

export default router;
