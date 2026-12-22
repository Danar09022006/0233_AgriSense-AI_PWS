import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/index.js";
import env from "../config/env.js";
import { AppError, asyncHandler } from "../utils/errors.js";
import { isValidEmail } from "../utils/validators.js";

function signAccessToken(user) {
  return jwt.sign({ sub: user.id, email: user.email, role: user.role }, env.jwt.accessSecret, {
    expiresIn: env.jwt.accessExpiresIn,
  });
}

function signRefreshToken(user) {
  return jwt.sign({ sub: user.id, email: user.email, role: user.role }, env.jwt.refreshSecret, {
    expiresIn: env.jwt.refreshExpiresIn,
  });
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body ?? {};

  if (!name || typeof name !== "string" || !name.trim()) {
    throw new AppError("Name is required", 400);
  }
  if (!isValidEmail(email)) {
    throw new AppError("Valid email is required", 400);
  }
  if (!password || typeof password !== "string" || password.length < 6) {
    throw new AppError("Password must be at least 6 characters", 400);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(password, 10);

  const created = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password_hash: passwordHash,
    role: "user",
  });

  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: {
      id: created.id,
      name: created.name,
      email: created.email,
      role: created.role,
      created_at: created.created_at,
    },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body ?? {};

  if (!isValidEmail(email) || !password || typeof password !== "string") {
    throw new AppError("Email and password are required", 400);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ where: { email: normalizedEmail } });

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    throw new AppError("Invalid email or password", 401);
  }

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  await user.update({ refresh_token: refreshToken });

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: {
      access_token: accessToken,
      refresh_token: refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        created_at: user.created_at,
      },
    },
  });
});

export const refresh = asyncHandler(async (req, res) => {
  const { refresh_token: refreshToken } = req.body ?? {};
  if (!refreshToken || typeof refreshToken !== "string") {
    throw new AppError("refresh_token is required", 400);
  }

  let payload;
  try {
    payload = jwt.verify(refreshToken, env.jwt.refreshSecret);
  } catch {
    throw new AppError("Invalid or expired refresh token", 401);
  }

  const user = await User.findByPk(payload.sub);
  if (!user || user.refresh_token !== refreshToken) {
    throw new AppError("Refresh token has been revoked or does not match", 401);
  }

  const newAccessToken = signAccessToken(user);
  const newRefreshToken = signRefreshToken(user);

  await user.update({ refresh_token: newRefreshToken });

  res.status(200).json({
    success: true,
    message: "Token refreshed successfully",
    data: {
      access_token: newAccessToken,
      refresh_token: newRefreshToken,
    },
  });
});

export const logout = asyncHandler(async (req, res) => {
  await User.update({ refresh_token: null }, { where: { id: req.user.id } });

  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
});
