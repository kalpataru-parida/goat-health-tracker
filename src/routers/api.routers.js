import express from "express";
const router = express.Router();
import authRouter from "./auth.router.js";
import usersRouter from "./users.router.js";
import goatsRouter from "./goats.router.js";

router.use("/auth", authRouter);
router.use("/users", usersRouter);
router.use("/goats", goatsRouter);

export default router;