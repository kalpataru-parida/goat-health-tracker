import { AppError } from "../utils/app-error.js";

export function notFoundHandler(req, res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.path}`, 404));
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  let statusCode = error.statusCode || (error.status >= 400 && error.status < 500 ? error.status : 500);
  let message = error.isOperational ? error.message : "An unexpected error occurred";

  if (error.code === "P2002") {
    statusCode = 409;
    message = "A record with this value already exists";
  } else if (error.code === "P2025") {
    statusCode = 404;
    message = "The requested record was not found";
  } else if (error.code === "P2034") {
    statusCode = 409;
    message = "A concurrent update conflicted; retry the request";
  }

  if (statusCode >= 500 && !error.isOperational) {
    console.error(error);
  }
  res.status(statusCode).json({ error: { message } });
}
