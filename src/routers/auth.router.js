import express from "express";
import authController from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { authSchemas } from "../validation/auth.validation.js";

const router = express.Router();

/**
 * @openapi
 * /api/auth/create-admin:
 *   post:
 *     tags: [Authentication]
 *     summary: Create the first administrator
 *     parameters:
 *       - in: header
 *         name: x-admin-secret
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, mobileNumber, password]
 *             properties:
 *               name: { type: string }
 *               mobileNumber: { type: string, example: "+919876543210" }
 *               email: { type: string, format: email }
 *               password: { type: string, minLength: 10 }
 *     responses:
 *       201: { description: Administrator created }
 *       403: { description: Invalid or missing admin secret }
 *       409: { description: An administrator already exists }
 */
router.post("/create-admin", validate(authSchemas.createAdmin), authController.createAdmin);
/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     tags: [Authentication]
 *     summary: Log in and receive access and refresh tokens
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [mobileNumber, password]
 *             properties:
 *               mobileNumber: { type: string, example: "+919876543210" }
 *               password: { type: string }
 *     responses:
 *       200: { description: Token pair and user profile }
 *       401: { description: Invalid credentials }
 */
router.post("/login", validate(authSchemas.login), authController.login);
/**
 * @openapi
 * /api/auth/refresh:
 *   post:
 *     tags: [Authentication]
 *     summary: Rotate a refresh token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken: { type: string }
 *     responses:
 *       200: { description: New access and refresh tokens }
 *       401: { description: Invalid or expired refresh token }
 */
router.post("/refresh", validate(authSchemas.refresh), authController.refresh);
/**
 * @openapi
 * /api/auth/logout:
 *   post:
 *     tags: [Authentication]
 *     summary: Revoke a refresh token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken: { type: string }
 *     responses:
 *       204: { description: Token revoked }
 */
router.post("/logout", validate(authSchemas.refresh), authController.logout);
/**
 * @openapi
 * /api/auth/me:
 *   get:
 *     tags: [Authentication]
 *     summary: Get the current user's profile
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Current user }
 */
router.get("/me", authenticate, authController.me);

export default router;
