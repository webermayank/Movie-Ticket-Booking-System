import { Router } from 'express';
import { processPayment } from '../controllers/payment.controller';
import { protect } from '../middleware/auth';

const router = Router();
router.post('/process', protect, processPayment);
export default router;
