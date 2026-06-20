import { Response } from 'express';
import mongoose from 'mongoose';
import Payment from '../models/Payment';
import Booking from '../models/Booking';
import Show from '../models/Show';
import { sendSuccess, sendError } from '../utils/apiResponse';
import { releaseMultiLock } from '../config/redis';
import { getLockKey, CONVENIENCE_FEE } from '../config/constants';
import { generateTransactionId } from '../utils/transactionId';
import { AuthRequest } from '../middleware/auth';

export const processPayment = async (req: AuthRequest, res: Response): Promise<void> => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { showId, seats, cardNumber, cardHolder, expiry, method = 'card' } = req.body;
    const userId = String(req.user!._id);

    if (!showId || !seats || !cardNumber || !cardHolder) {
      await session.abortTransaction();
      sendError(res, 'showId, seats, cardNumber and cardHolder are required', 400);
      return;
    }

    const show = await Show.findById(showId).session(session);
    if (!show) {
      await session.abortTransaction();
      sendError(res, 'Show not found', 404);
      return;
    }

    // Simulate payment: card ending in 0000 fails
    const last4 = cardNumber.replace(/\s/g, '').slice(-4);
    const paymentSucceeded = last4 !== '0000';

    const transactionId = generateTransactionId();
    const ticketSubtotal = seats.length * show.pricePerSeat;
    const totalAmount = ticketSubtotal + CONVENIENCE_FEE;

    if (!paymentSucceeded) {
      // Record failed payment, release locks, abort
      await Payment.create([{
        user: userId,
        amount: totalAmount,
        status: 'failed',
        cardLast4: last4,
        cardHolder,
        transactionId,
        method,
      }], { session });

      await session.commitTransaction();

      // Release Redis locks
      const lockKeys = seats.map((s: string) => getLockKey(showId, s));
      await releaseMultiLock(lockKeys);

      sendError(res, 'Payment failed. Please check your card details.', 402, {
        transactionId,
        status: 'failed',
      });
      return;
    }

    // Re-verify seats not occupied (double-check under session)
    const alreadyOccupied = seats.filter((s: string) => show.occupiedSeats.includes(s));
    if (alreadyOccupied.length > 0) {
      await session.abortTransaction();
      sendError(res, `Seats ${alreadyOccupied.join(', ')} were just booked by another user`, 409);
      return;
    }

    // Atomically create payment + booking + mark seats occupied
    const [payment] = await Payment.create([{
      user: userId,
      amount: totalAmount,
      status: 'success',
      cardLast4: last4,
      cardHolder,
      transactionId,
      method,
    }], { session });

    const [booking] = await Booking.create([{
      user: userId,
      show: showId,
      seats,
      ticketSubtotal,
      convenienceFee: CONVENIENCE_FEE,
      totalAmount,
      status: 'active',
      transactionId,
      paymentId: payment._id,
    }], { session });

    // Update payment with bookingId
    await Payment.findByIdAndUpdate(payment._id, { booking: booking._id }, { session });

    // Mark seats as occupied in the show
    await Show.findByIdAndUpdate(
      showId,
      { $addToSet: { occupiedSeats: { $each: seats } } },
      { session }
    );

    await session.commitTransaction();

    // Release Redis locks (they're now permanently occupied in DB)
    const lockKeys = seats.map((s: string) => getLockKey(showId, s));
    await releaseMultiLock(lockKeys);

    // Return booking with populated show details for success page
    const populatedBooking = await Booking.findById(booking._id)
      .populate({ path: 'show', populate: [{ path: 'movie' }, { path: 'theatre' }] });

    sendSuccess(res, {
      booking: populatedBooking,
      transactionId,
      status: 'success',
    }, 201, 'Payment successful');
  } catch (err) {
    await session.abortTransaction();
    console.error('Payment error:', err);
    sendError(res, 'Payment processing failed', 500);
  } finally {
    session.endSession();
  }
};
