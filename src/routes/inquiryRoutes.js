import { Router } from 'express';
import {
  createInquiry,
  listInquiries,
  updateInquiry,
  deleteInquiry,
} from '../controllers/inquiryController.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = Router();

// Public lead submission
router.post('/', createInquiry);

// Protected broker lead management
router.get('/', protect, requireRole('admin', 'agent'), listInquiries);
router.patch('/:id', protect, requireRole('admin', 'agent'), updateInquiry);
router.delete('/:id', protect, requireRole('admin'), deleteInquiry);

export default router;
