import { Request, Response } from 'express';
import Movie from '../models/Movie';
import { sendSuccess, sendError } from '../utils/apiResponse';

export const getMovies = async (req: Request, res: Response): Promise<void> => {
  try {
    const { type } = req.query; // 'now_showing' | 'coming_soon'

    let filter: Record<string, boolean> = {};
    if (type === 'now_showing') filter = { isNowShowing: true };
    else if (type === 'coming_soon') filter = { isNowShowing: false };

    const movies = await Movie.find(filter).select('-cast').sort({ createdAt: -1 });
    sendSuccess(res, movies);
  } catch {
    sendError(res, 'Failed to fetch movies', 500);
  }
};

export const getMovieById = async (req: Request, res: Response): Promise<void> => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) {
      sendError(res, 'Movie not found', 404);
      return;
    }
    sendSuccess(res, movie);
  } catch {
    sendError(res, 'Failed to fetch movie', 500);
  }
};
