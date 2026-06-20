import { Router } from 'express';
import { getMyBookings, cancelBooking } from '../controllers/booking.controller';
import { protect } from '../middleware/auth';

const router = Router();

router.get('/my', protect, getMyBookings);
router.delete('/:id/cancel', protect, cancelBooking);

export default router;
