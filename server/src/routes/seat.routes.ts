import { Router } from 'express';
import { getSeatMap, reserveSeats, releaseSeats } from '../controllers/seat.controller';
import { protect } from '../middleware/auth';

const router = Router();

router.get('/:showId', getSeatMap);
router.post('/reserve', protect, reserveSeats);
router.delete('/release', protect, releaseSeats);

export default router;
