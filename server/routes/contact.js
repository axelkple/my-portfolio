import express from 'express';
import * as controller from '../controllers/contact.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.post('/', controller.create);                              // public: the Contact page form
router.get('/', requireAuth, controller.getAll);                  // user + admin
router.get('/:id', requireAuth, controller.getById);
router.put('/:id', requireAuth, requireAdmin, controller.update); // admin only
router.delete('/:id', requireAuth, requireAdmin, controller.remove);
router.delete('/', requireAuth, requireAdmin, controller.removeAll);

export default router;