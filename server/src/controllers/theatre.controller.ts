import { Request, Response } from 'express';
import Theatre from '../models/Theatre';
import { sendSuccess, sendError } from '../utils/apiResponse';

export const getTheatres = async (_req: Request, res: Response): Promise<void> => {
  try {
    const theatres = await Theatre.find().sort({ name: 1 });
    sendSuccess(res, theatres);
  } catch {
    sendError(res, 'Failed to fetch theatres', 500);
  }
};
