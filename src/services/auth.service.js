import { timingSafeEqual } from "node:crypto";
import prisma from "../config/db.config.js";
import { AppError } from "../utils/app-error.js";
import { hashPassword, verifyPassword } from "../utils/password.js";
import {
  createAccessToken,
  createRefreshToken,
  hashRefreshToken,
  refreshTokenExpiry,
} from "../utils/tokens.js";

const publicUser = (user) => {
  const { passwordHash, ...safeUser } = user;
  return safeUser;
};

const createTokenPair = (user, refreshToken) => ({
  accessToken: createAccessToken(user),
  refreshToken,
  tokenType: "Bearer",
  expiresIn: process.env.ACCESS_TOKEN_TTL || "15m",
});

const verifyAdminSecret = (providedSecret) => {
  const configuredSecret = process.env.ADMIN_SECRET || process.env.ADMIN_BOOTSTRAP_SECRET;
  if (!configuredSecret || !providedSecret) {
    throw new AppError("Admin registration is not available", 403);
  }
  const expected = Buffer.from(configuredSecret);
  const provided = Buffer.from(providedSecret);
  if (expected.length !== provided.length || !timingSafeEqual(expected, provided)) {
    throw new AppError("Invalid admin secret", 403);
  }
};

const createAdmin = async ({ name, mobileNumber, email, password }, providedSecret) => {
  verifyAdminSecret(providedSecret);
  return prisma.$transaction(async (tx) => {
    const adminExists = await tx.user.findFirst({ where: { role: "ADMIN" }, select: { id: true } });
    if (adminExists) throw new AppError("An admin account has already been created", 409);
    return tx.user.create({
      data: { name, mobileNumber, email: email || null, passwordHash: await hashPassword(password), role: "ADMIN" },
      select: { id: true, name: true, mobileNumber: true, email: true, role: true, createdAt: true },
    });
  }, { isolationLevel: "Serializable" });
};

const login = async ({ mobileNumber, password }) => {
  const user = await prisma.user.findUnique({ where: { mobileNumber } });
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    throw new AppError("Invalid mobile number or password", 401);
  }

  const refreshToken = createRefreshToken();
  await prisma.refreshToken.create({
    data: { tokenHash: hashRefreshToken(refreshToken), userId: user.id, expiresAt: refreshTokenExpiry() },
  });
  return { user: publicUser(user), ...createTokenPair(user, refreshToken) };
};

const refresh = async (token) => {
  const tokenHash = hashRefreshToken(token);
  const nextToken = createRefreshToken();
  const nextTokenHash = hashRefreshToken(nextToken);
  const user = await prisma.$transaction(async (tx) => {
    const storedToken = await tx.refreshToken.findUnique({ where: { tokenHash } });
    if (!storedToken || storedToken.expiresAt <= new Date()) {
      if (storedToken) await tx.refreshToken.delete({ where: { id: storedToken.id } });
      throw new AppError("Invalid or expired refresh token", 401);
    }

    const claimed = await tx.refreshToken.deleteMany({ where: { id: storedToken.id, tokenHash } });
    if (claimed.count !== 1) throw new AppError("Invalid or expired refresh token", 401);
    const account = await tx.user.findUnique({ where: { id: storedToken.userId } });
    if (!account) throw new AppError("Invalid or expired refresh token", 401);
    await tx.refreshToken.create({
      data: { tokenHash: nextTokenHash, userId: account.id, expiresAt: refreshTokenExpiry() },
    });
    return account;
  });
  return { user: publicUser(user), ...createTokenPair(user, nextToken) };
};

const logout = async (token) => {
  await prisma.refreshToken.deleteMany({ where: { tokenHash: hashRefreshToken(token) } });
};

const getProfile = async (userId) => prisma.user.findUnique({
  where: { id: userId },
  select: {
    id: true,
    name: true,
    mobileNumber: true,
    email: true,
    role: true,
    village: { select: { id: true, name: true } },
    assignedVillages: { select: { village: { select: { id: true, name: true } } } },
    createdAt: true,
  },
});

export default { createAdmin, login, refresh, logout, getProfile };
