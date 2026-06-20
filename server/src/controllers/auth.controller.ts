import { Request, Response } from 'express';
import User from '../models/User';
import { signToken } from '../utils/jwt';
import { sendSuccess, sendError } from '../utils/apiResponse';
import { DEMO_EMAIL, DEMO_PASSWORD } from '../config/constants';
import { AuthRequest } from '../middleware/auth';

export const signup = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      sendError(res, 'Name, email and password are required', 400);
      return;
    }

    const existing = await User.findOne({ email });
    if (existing) {
      sendError(res, 'Email already registered', 409);
      return;
    }

    const user = await User.create({ name, email, password });
    const token = signToken(String(user._id));

    sendSuccess(res, {
      token,
      user: { id: user._id, name: user.name, email: user.email },
    }, 201, 'Account created');
  } catch (err) {
    sendError(res, 'Signup failed', 500);
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      sendError(res, 'Email and password are required', 400);
      return;
    }

    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      sendError(res, 'Invalid email or password', 401);
      return;
    }

    const token = signToken(String(user._id));
    sendSuccess(res, {
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch {
    sendError(res, 'Login failed', 500);
  }
};

export const demoLogin = async (_req: Request, res: Response): Promise<void> => {
  try {
    let user = await User.findOne({ email: DEMO_EMAIL });

    if (!user) {
      user = await User.create({
        name: 'Demo User',
        email: DEMO_EMAIL,
        password: DEMO_PASSWORD,
        isDemo: true,
      });
    }

    const token = signToken(String(user._id));
    sendSuccess(res, {
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch {
    sendError(res, 'Demo login failed', 500);
  }
};

export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = req.user!;
    sendSuccess(res, { id: user._id, name: user.name, email: user.email });
  } catch {
    sendError(res, 'Failed to get user', 500);
  }
};
