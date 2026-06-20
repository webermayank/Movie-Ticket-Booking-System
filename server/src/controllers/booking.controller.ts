import { Response } from 'express';
import mongoose from 'mongoose';
import Booking from '../models/Booking';
import Show from '../models/Show';
import { sendSuccess, sendError } from '../utils/apiResponse';
import { releaseMultiLock } from '../config/redis';
import { getLockKey } from '../config/constants';
import { AuthRequest } from '../middleware/auth';

export const getMyBookings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = String(req.user!._id);
    const bookings = await Booking.find({ user: userId })
      .populate({
        path: 'show',
        populate: [
          { path: 'movie', select: 'title posterUrl bannerUrl genre' },
          { path: 'theatre', select: 'name location' },
        ],
      })
      .sort({ bookedAt: -1 });

    sendSuccess(res, bookings);
  } catch {
    sendError(res, 'Failed to fetch bookings', 500);
  }
};

export const cancelBooking = async (req: AuthRequest, res: Response): Promise<void> => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const userId = String(req.user!._id);
    const booking = await Booking.findById(req.params.id).session(session);

    if (!booking) {
      await session.abortTransaction();
      sendError(res, 'Booking not found', 404);
      return;
    }

    if (String(booking.user) !== userId) {
      await session.abortTransaction();
      sendError(res, 'Unauthorized', 403);
      return;
    }

    if (booking.status === 'cancelled') {
      await session.abortTransaction();
      sendError(res, 'Booking already cancelled', 400);
      return;
    }

    // Atomically: mark booking cancelled + release seats from Show
    await Booking.findByIdAndUpdate(
      booking._id,
      { status: 'cancelled', cancelledAt: new Date() },
      { session }
    );

    await Show.findByIdAndUpdate(
      booking.show,
      { $pull: { occupiedSeats: { $in: booking.seats } } },
      { session }
    );

    await session.commitTransaction();

    // Clean up any stale Redis locks
    const lockKeys = booking.seats.map((s) => getLockKey(String(booking.show), s));
    await releaseMultiLock(lockKeys);

    sendSuccess(res, null, 200, 'Booking cancelled successfully');
  } catch {
    await session.abortTransaction();
    sendError(res, 'Failed to cancel booking', 500);
  } finally {
    session.endSession();
  }
};
