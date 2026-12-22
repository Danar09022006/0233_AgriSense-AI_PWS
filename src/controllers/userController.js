import bcrypt from "bcryptjs";
import { Op } from "sequelize";
import { User } from "../models/index.js";
import { AppError, asyncHandler } from "../utils/errors.js";
import { isValidEmail, isValidUuid } from "../utils/validators.js";

const SAFE_USER_ATTRIBUTES = ["id", "name", "email", "role", "created_at"];

export const getUsers = asyncHandler(async (req, res) => {
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  const role = typeof req.query.role === "string" ? req.query.role.trim() : "";

  const where = {};

  if (role) {
    if (!["user", "admin"].includes(role)) {
      throw new AppError("Invalid role filter. Must be user or admin", 400);
    }
    where.role = role;
  }

  if (search) {
    where[Op.or] = [
      { name: { [Op.iLike]: `%${search}%` } },
      { email: { [Op.iLike]: `%${search}%` } },
      { role: { [Op.iLike]: `%${search}%` } },
    ];
  }

  const users = await User.findAll({
    where,
    attributes: SAFE_USER_ATTRIBUTES,
    order: [["created_at", "DESC"]],
  });

  res.status(200).json({
    success: true,
    data: users,
  });
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.user.id, {
    attributes: SAFE_USER_ATTRIBUTES,
  });

  if (!user) {
    throw new AppError("User not found", 404);
  }

  res.status(200).json({
    success: true,
    data: user,
  });
});

export const getUserById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidUuid(id)) {
    throw new AppError("Invalid user UUID", 400);
  }

  if (req.user.role !== "admin" && req.user.id !== id) {
    throw new AppError("Forbidden: you can only view your own profile", 403);
  }

  const user = await User.findByPk(id, {
    attributes: SAFE_USER_ATTRIBUTES,
  });

  if (!user) {
    throw new AppError("User not found", 404);
  }

  res.status(200).json({
    success: true,
    data: user,
  });
});

export const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role = "user" } = req.body ?? {};

  if (!name || typeof name !== "string" || !name.trim()) {
    throw new AppError("Name is required", 400);
  }
  if (!isValidEmail(email)) {
    throw new AppError("Valid email is required", 400);
  }
  if (!password || typeof password !== "string" || password.length < 6) {
    throw new AppError("Password must be at least 6 characters", 400);
  }
  if (!["user", "admin"].includes(role)) {
    throw new AppError("Role must be either user or admin", 400);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const created = await User.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password_hash: passwordHash,
    role,
  });

  res.status(201).json({
    success: true,
    message: "User created successfully",
    data: {
      id: created.id,
      name: created.name,
      email: created.email,
      role: created.role,
      created_at: created.created_at,
    },
  });
});

export const updateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidUuid(id)) {
    throw new AppError("Invalid user UUID", 400);
  }

  if (req.user.role !== "admin" && req.user.id !== id) {
    throw new AppError("Forbidden: you can only update your own profile", 403);
  }

  const { name, email, password, role } = req.body ?? {};

  if (name === undefined && email === undefined && password === undefined && role === undefined) {
    throw new AppError("At least one field (name, email, password, role) is required", 400);
  }

  if (role !== undefined && req.user.role !== "admin") {
    throw new AppError("Forbidden: only admin can change user role", 403);
  }

  const user = await User.findByPk(id);
  if (!user) {
    throw new AppError("User not found", 404);
  }

  const updates = {};
  if (name !== undefined) {
    if (typeof name !== "string" || !name.trim()) {
      throw new AppError("Name cannot be empty", 400);
    }
    updates.name = name.trim();
  }
  if (email !== undefined) {
    if (!isValidEmail(email)) {
      throw new AppError("Valid email is required", 400);
    }
    updates.email = email.trim().toLowerCase();
  }
  if (password !== undefined) {
    if (typeof password !== "string" || password.length < 6) {
      throw new AppError("Password must be at least 6 characters", 400);
    }
    updates.password_hash = await bcrypt.hash(password, 10);
  }
  if (role !== undefined) {
    if (!["user", "admin"].includes(role)) {
      throw new AppError("Role must be either user or admin", 400);
    }
    updates.role = role;
  }

  await user.update(updates);

  res.status(200).json({
    success: true,
    message: "User updated successfully",
    data: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      created_at: user.created_at,
    },
  });
});

export const deleteUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidUuid(id)) {
    throw new AppError("Invalid user UUID", 400);
  }

  if (req.user.id === id) {
    throw new AppError("Cannot delete your own currently active account", 400);
  }

  const deletedCount = await User.destroy({ where: { id } });
  if (!deletedCount) {
    throw new AppError("User not found", 404);
  }

  res.status(200).json({
    success: true,
    message: "User deleted successfully",
  });
});
