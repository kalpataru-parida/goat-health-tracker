import express from "express";
import goatsController from "../controllers/goats.controller.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { goatSchemas } from "../validation/goats.validation.js";

const router = express.Router();

router.use(authenticate);
/**
 * @openapi
 * /api/goats:
 *   post:
 *     tags: [Goats]
 *     summary: Register a goat (admin only)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [tagNumber, breed, sex, dateOfBirth]
 *             properties:
 *               tagNumber: { type: string }
 *               breed: { type: string }
 *               sex: { type: string, enum: [MALE, FEMALE, UNKNOWN] }
 *               dateOfBirth: { type: string, format: date }
 *               ownerId: { type: string, format: uuid, description: Required for admins; ignored for farmers }
 *     responses:
 *       201: { description: Goat registered }
 */
router.post("/", authorize("ADMIN"), validate(goatSchemas.create), goatsController.create);
/**
 * @openapi
 * /api/goats:
 *   get:
 *     tags: [Goats]
 *     summary: List of goats
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, minimum: 1, maximum: 100, default: 20 }
 *       - in: query
 *         name: village
 *         schema: { type: string }
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [ACTIVE, SOLD, DEAD] }
 *     responses:
 *       200: { description: Paginated goat list }
 */
router.get("/", validate(goatSchemas.list), goatsController.list);
/**
 * @openapi
 * /api/goats/{goatId}:
 *   get:
 *     tags: [Goats]
 *     summary: Get a goat and vaccination history within the current user's scope
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: goatId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Goat and vaccination history }
 *       404: { description: Goat outside the user's access scope }
 */
router.get("/:goatId", validate(goatSchemas.id), goatsController.get);
/**
 * @openapi
 * /api/goats/{goatId}:
 *   patch:
 *     tags: [Goats]
 *     summary: Update a goat (admin or assigned para-vet)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: goatId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               breed: { type: string }
 *               sex: { type: string, enum: [MALE, FEMALE, UNKNOWN] }
 *               dateOfBirth: { type: string, format: date }
 *               status: { type: string, enum: [ACTIVE, SOLD, DEAD] }
 *     responses:
 *       200: { description: Updated goat }
 *       404: { description: Goat outside the user's access scope }
 */
router.patch("/:goatId", authorize("ADMIN", "PARAVET"), validate(goatSchemas.update), goatsController.update);

/**
 * @openapi
 * /api/goats/sync/vaccinations:
 *   post:
 *     tags: [Vaccinations]
 *     summary: Sync offline vaccination records
 *     description: Processes each record independently. Repeated clientRecordId values are idempotent; the first para-vet to record a scheduled dose wins.
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [records]
 *             properties:
 *               records:
 *                 type: array
 *                 maxItems: 100
 *                 items:
 *                   type: object
 *                   required: [clientRecordId, goatId, scheduledDoseId, vaccineName, givenAt]
 *                   properties:
 *                     clientRecordId: { type: string, format: uuid }
 *                     goatId: { type: string, format: uuid }
 *                     scheduledDoseId: { type: string, format: uuid }
 *                     vaccineName: { type: string }
 *                     givenAt: { type: string, format: date-time }
 *     responses:
 *       200: { description: Per-record results, including recorded, duplicate, conflict, rejected, and failed outcomes }
 *       400: { description: Invalid batch request }
 */
router.post(
  "/sync/vaccinations",
  authorize("ADMIN", "PARAVET"),
  validate(goatSchemas.vaccinationSync),
  goatsController.syncVaccinations,
);

/**
 * @openapi
 * /api/goats/{goatId}/vaccinations:
 *   post:
 *     tags: [Vaccinations]
 *     summary: Record a vaccination
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: goatId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [clientRecordId, vaccineName, givenAt]
 *             properties:
 *               clientRecordId: { type: string, format: uuid, description: Client-generated idempotency key }
 *               scheduledDoseId: { type: string, format: uuid, description: Optional scheduled dose to administer }
 *               vaccineName: { type: string }
 *               givenAt: { type: string, format: date-time }
 *     responses:
 *       201: { description: Vaccination saved or existing record returned }
 *       404: { description: Goat outside the user's access scope }
 */
router.post(
  "/:goatId/vaccinations",
  authorize("ADMIN", "PARAVET"),
  validate(goatSchemas.vaccination),
  goatsController.recordVaccination,
);

export default router;
