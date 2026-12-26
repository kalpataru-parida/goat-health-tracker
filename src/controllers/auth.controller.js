import authService from "../services/auth.service.js";
import { AppError } from "../utils/app-error.js";

const createAdmin = async (req, res, next) => {
  try {
    const admin = await authService.createAdmin(
      req.validated.body,
      req.get("x-admin-secret"),
    );
    res.status(201).json({ data: admin });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const tokens = await authService.login(req.validated.body);
    res.json({ data: tokens });
  } catch (error) {
    next(error);
  }
};

const refresh = async (req, res, next) => {
  try {
    const tokens = await authService.refresh(req.validated.body.refreshToken);
    res.json({ data: tokens });
  } catch (error) {
    next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    await authService.logout(req.validated.body.refreshToken);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
};

const me = async (req, res, next) => {
  try {
    const user = await authService.getProfile(req.user.id);
    if (!user) return next(new AppError("User not found", 404));
    res.send({ user });
  } catch (error) {
    next(error);
  }
};

export default { createAdmin, login, refresh, logout, me };
