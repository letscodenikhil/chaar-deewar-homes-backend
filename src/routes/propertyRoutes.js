import { Router } from 'express';
import {
  listProperties,
  getPropertyByIdOrSlug,
  createProperty,
  updateProperty,
  deleteProperty,
  getDashboardStats,
} from '../controllers/propertyController.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = Router();

// Public
router.get('/', listProperties);

// Protected broker stats (placed before /:id so it isn't swallowed as a slug)
router.get('/stats', protect, requireRole('admin', 'agent'), getDashboardStats);

// Public detail view
router.get('/:id', getPropertyByIdOrSlug);

// Protected mutations
router.post('/', protect, requireRole('admin', 'agent'), createProperty);
router.patch('/:id', protect, requireRole('admin', 'agent'), updateProperty);
router.delete('/:id', protect, requireRole('admin'), deleteProperty);

export default router;
