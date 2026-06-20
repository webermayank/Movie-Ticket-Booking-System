import { Request, Response } from 'express';
import Show from '../models/Show';
import { sendSuccess, sendError } from '../utils/apiResponse';

export const getShows = async (req: Request, res: Response): Promise<void> => {
  try {
    const { movieId, date, theatreId } = req.query;

    const filter: Record<string, unknown> = {};
    if (movieId) filter.movie = movieId;
    if (date) filter.date = date;
    if (theatreId) filter.theatre = theatreId;

    const shows = await Show.find(filter)
      .populate('movie', 'title posterUrl formats rating')
      .populate('theatre', 'name location')
      .sort({ screenNo: 1, time: 1 });

    sendSuccess(res, shows);
  } catch {
    sendError(res, 'Failed to fetch shows', 500);
  }
};

export const getShowsByTheatre = async (req: Request, res: Response): Promise<void> => {
  try {
    const { theatreId } = req.params;
    const { movieId, date } = req.query;

    const filter: Record<string, unknown> = { theatre: theatreId };
    if (movieId) filter.movie = movieId;
    if (date) filter.date = date;

    const shows = await Show.find(filter)
      .populate('movie', 'title')
      .sort({ screenNo: 1, time: 1 });

    // Group by screenNo
    const grouped: Record<number, typeof shows> = {};
    shows.forEach((show) => {
      if (!grouped[show.screenNo]) grouped[show.screenNo] = [];
      grouped[show.screenNo].push(show);
    });

    sendSuccess(res, grouped);
  } catch {
    sendError(res, 'Failed to fetch shows', 500);
  }
};
