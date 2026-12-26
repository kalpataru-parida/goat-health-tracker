import express from "express";
import {swaggerSpec} from "./config/swagger.js";
import swaggerUi from "swagger-ui-express";
import apiRouter from "./routers/api.routers.js";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware.js";

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Goat Health Tracker API");
});

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get("/api-docs.json", (req, res) => res.json(swaggerSpec));
app.use("/api", apiRouter);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;