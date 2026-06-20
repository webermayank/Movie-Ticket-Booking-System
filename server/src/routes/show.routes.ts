import { Router } from 'express';
import { getShows, getShowsByTheatre } from '../controllers/show.controller';

const router = Router();

// GET /api/shows?movieId=&date=&theatreId=
router.get('/', getShows);
// GET /api/shows/theatre/:theatreId?movieId=&date=
router.get('/theatre/:theatreId', getShowsByTheatre);

export default router;
