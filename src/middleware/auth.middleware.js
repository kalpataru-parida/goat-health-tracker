import prisma from "../config/db.config.js";
import { AppError } from "../utils/app-error.js";
import { verifyAccessToken } from "../utils/tokens.js";

export async function authenticate(req, res, next) {
  const authorization = req.get("authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return next(new AppError("A bearer access token is required", 401));
  }

  let claims;
  try {
    claims = verifyAccessToken(authorization.slice(7));
  } catch {
    return next(new AppError("Invalid or expired access token", 401));
  }

  const user = await prisma.user.findUnique({
    where: { id: claims.sub },
    select: { id: true, name: true, mobileNumber: true, email: true, role: true, villageId: true },
  });
  if (!user || user.role !== claims.role) {
    return next(new AppError("Invalid or expired access token", 401));
  }
  req.user = user;
  next();
}

export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError("You are not allowed to perform this action", 403));
    }
    next();
  };
}
