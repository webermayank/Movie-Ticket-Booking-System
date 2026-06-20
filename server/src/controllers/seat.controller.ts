import { Request, Response } from 'express';
import Show from '../models/Show';
import { sendSuccess, sendError } from '../utils/apiResponse';
import { acquireMultiLock, releaseMultiLock, get } from '../config/redis';
import { SEAT_LOCK_TTL_MS, MAX_SEATS, SEAT_ROWS, SEAT_COLS_COUNT, getLockKey } from '../config/constants';
import { AuthRequest } from '../middleware/auth';

type SeatStatus = 'available' | 'occupied' | 'locked';

interface SeatInfo {
  id: string;
  row: string;
  col: number;
  status: SeatStatus;
}

export const getSeatMap = async (req: Request, res: Response): Promise<void> => {
  try {
    const show = await Show.findById(req.params.showId);
    if (!show) {
      sendError(res, 'Show not found', 404);
      return;
    }

    const seatMap: SeatInfo[] = [];

    for (const row of SEAT_ROWS) {
      for (let col = 1; col <= SEAT_COLS_COUNT; col++) {
        const seatId = `${row}${col}`;
        let status: SeatStatus = 'available';

        if (show.occupiedSeats.includes(seatId)) {
          status = 'occupied';
        } else {
          // Check Redis lock
          const lockKey = getLockKey(String(show._id), seatId);
          const locked = await get(lockKey);
          if (locked) status = 'locked';
        }

        seatMap.push({ id: seatId, row, col, status });
      }
    }

    sendSuccess(res, {
      showId: show._id,
      seatMap,
      occupiedCount: show.occupiedSeats.length,
      totalSeats: show.totalSeats,
      pricePerSeat: show.pricePerSeat,
    });
  } catch {
    sendError(res, 'Failed to get seat map', 500);
  }
};

export const reserveSeats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { showId, seats } = req.body;
    const userId = String(req.user!._id);

    if (!showId || !seats || !Array.isArray(seats) || seats.length === 0) {
      sendError(res, 'showId and seats array are required', 400);
      return;
    }

    if (seats.length > MAX_SEATS) {
      sendError(res, `Maximum ${MAX_SEATS} seats allowed`, 400);
      return;
    }

    const show = await Show.findById(showId);
    if (!show) {
      sendError(res, 'Show not found', 404);
      return;
    }

    // Check if any requested seat is already occupied in DB
    const alreadyOccupied = seats.filter((s: string) => show.occupiedSeats.includes(s));
    if (alreadyOccupied.length > 0) {
      sendError(res, `Seats ${alreadyOccupied.join(', ')} are already booked`, 409);
      return;
    }

    // Acquire Redis locks atomically
    const lockKeys = seats.map((s: string) => getLockKey(showId, s));
    const acquired = await acquireMultiLock(lockKeys, userId, SEAT_LOCK_TTL_MS);

    if (!acquired) {
      sendError(res, 'One or more seats are being booked by another user. Please try different seats.', 409);
      return;
    }

    sendSuccess(res, {
      reserved: seats,
      expiresIn: SEAT_LOCK_TTL_MS / 1000, // seconds
    }, 200, 'Seats reserved temporarily');
  } catch {
    sendError(res, 'Failed to reserve seats', 500);
  }
};

export const releaseSeats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { showId, seats } = req.body;

    if (!showId || !seats || !Array.isArray(seats)) {
      sendError(res, 'showId and seats are required', 400);
      return;
    }

    const lockKeys = seats.map((s: string) => getLockKey(showId, s));
    await releaseMultiLock(lockKeys);

    sendSuccess(res, null, 200, 'Seats released');
  } catch {
    sendError(res, 'Failed to release seats', 500);
  }
};
