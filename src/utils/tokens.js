import { createHash, randomBytes } from "node:crypto";
import jwt from "jsonwebtoken";
import { AppError } from "./app-error.js";

const ACCESS_TOKEN_TTL = process.env.ACCESS_TOKEN_TTL || "15m";
const REFRESH_TOKEN_TTL_DAYS = Number(process.env.REFRESH_TOKEN_TTL_DAYS || 30);

function accessSecret() {
  if (!process.env.JWT_ACCESS_SECRET) {
    throw new AppError("JWT_ACCESS_SECRET is not configured", 500);
  }
  return process.env.JWT_ACCESS_SECRET;
}

export function createAccessToken(user) {
  return jwt.sign(
    { role: user.role, mobileNumber: user.mobileNumber, email: user.email },
    accessSecret(),
    { subject: user.id, expiresIn: ACCESS_TOKEN_TTL },
  );
}

export function verifyAccessToken(token) {
  return jwt.verify(token, accessSecret());
}

export function createRefreshToken() {
  return randomBytes(48).toString("base64url");
}

export function hashRefreshToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

export function refreshTokenExpiry() {
  return new Date(Date.now() + REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000);
}
