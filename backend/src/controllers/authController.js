import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { Task } from '../models/Task.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function signToken(userId) {
  return jwt.sign({ sub: String(userId) }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

/**
 * POST /api/auth/register
 * Registers a new user and returns a signed JWT.
 */
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const user = await User.create({ name, email, password });
  const token = signToken(user._id);

  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    data: {
      user,
      token,
    },
  });
});

/**
 * POST /api/auth/login
 * Authenticates user credentials and returns a signed JWT.
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = signToken(user._id);
  const userObj = user.toJSON();

  res.status(200).json({
    success: true,
    message: 'Logged in successfully',
    data: {
      user: userObj,
      token,
    },
  });
});

/**
 * GET /api/auth/me
 * Returns the authenticated user's profile.
 */
export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: req.user,
    },
  });
});

/**
 * DELETE /api/auth/me
 * Permanently deletes the authenticated user's account and all their tasks.
 */
export const deleteMe = asyncHandler(async (req, res) => {
  await Task.deleteMany({ user: req.user._id });
  await User.findByIdAndDelete(req.user._id);

  res.status(200).json({
    success: true,
    message: 'Account and all associated tasks deleted successfully',
  });
});
