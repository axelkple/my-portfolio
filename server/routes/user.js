import express from 'express';
import * as controller from '../controllers/user.js';
import { requireAuth, requireAdmin, requireSelfOrAdmin } from '../middleware/auth.js';

const router = express.Router();

router.post('/', controller.create);
router.post('/signin', controller.signin);
router.post('/signout', requireAuth, controller.signout);
router.get('/me', requireAuth, controller.me);

router.get('/', requireAuth, requireAdmin, controller.getAll);
router.delete('/', requireAuth, requireAdmin, controller.removeAll);
router.get('/:id', requireAuth, requireSelfOrAdmin, controller.getById);
router.put('/:id', requireAuth, requireSelfOrAdmin, controller.update);
router.delete('/:id', requireAuth, requireAdmin, controller.remove);

export default router;