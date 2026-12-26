import express from "express";
import usersController from "../controllers/users.controller.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { userSchemas } from "../validation/users.validation.js";

const router = express.Router();

router.use(authenticate, authorize("ADMIN"));

/**
 * @openapi
 * /api/users/villages/summary:
 *   get:
 *     tags: [Users(admin only)]
 *     summary: Get goat and vaccination summary for each village
 *     description: Counts pending doses due today through seven days ahead, overdue pending doses due before today, and vaccinations recorded in the last 30 days.
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Summary counts for every village, including villages with no goats
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     required: [villageId, villageName, activeGoats, dosesDueNext7Days, overdueDoses, dosesGivenLast30Days]
 *                     properties:
 *                       villageId: { type: string, format: uuid }
 *                       villageName: { type: string }
 *                       activeGoats: { type: integer }
 *                       dosesDueNext7Days: { type: integer }
 *                       overdueDoses: { type: integer }
 *                       dosesGivenLast30Days: { type: integer }
 *       401: { description: Authentication required }
 *       403: { description: Admin role required }
 */
router.get("/villages/summary", usersController.listVillageSummaries);

/**
 * @openapi
 * /api/users/farmers:
 *   post:
 *     tags: [Users(admin only)]
 *     summary: Register a farmer and village
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, mobileNumber, password, village]
 *             properties:
 *               name: { type: string }
 *               mobileNumber: { type: string, example: "+919876543210" }
 *               email: { type: string, format: email }
 *               password: { type: string, minLength: 10 }
 *               village: { type: string }
 *     responses:
 *       201: { description: Farmer created }
 *       403: { description: Admin role required }
 */
router.post("/farmers", validate(userSchemas.farmer), usersController.createFarmer);
/**
 * @openapi
 * /api/users/farmers:
 *   get:
 *     tags: [Users(admin only)]
 *     summary: List registered farmers 
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Farmers and their villages }
 */
router.get("/farmers", usersController.listFarmers);
/**
 * @openapi
 * /api/users/paravets:
 *   post:
 *     tags: [Users(admin only)]
 *     summary: Create a para-vet and assign villages 
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, mobileNumber, password, villages]
 *             properties:
 *               name: { type: string }
 *               mobileNumber: { type: string, example: "+919876543210" }
 *               email: { type: string, format: email }
 *               password: { type: string, minLength: 10 }
 *               villages:
 *                 type: array
 *                 items: { type: string }
 *     responses:
 *       201: { description: Para-vet created }
 *       403: { description: Admin role required }
 */
router.post("/paravets", validate(userSchemas.paravet), usersController.createParavet);
/**
 * @openapi
 * /api/users/paravets:
 *   get:
 *     tags: [Users(admin only)]
 *     summary: List para-vets and assigned villages
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Para-vets and their village assignments }
 */
router.get("/paravets", usersController.listParavets);

export default router;
