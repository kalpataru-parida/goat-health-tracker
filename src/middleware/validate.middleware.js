import { AppError } from "../utils/app-error.js";

export function validate(schemas) {
  return (req, res, next) => {
    req.validated = {};
    for (const key of ["body", "params", "query"]) {
      if (!schemas[key]) continue;
      const { error, value } = schemas[key].validate(req[key], {
        abortEarly: false,
        convert: true,
        stripUnknown: true,
      });
      if (error) {
        return next(new AppError(error.details.map((detail) => detail.message).join(", "), 400));
      }
      req.validated[key] = value;
    }
    next();
  };
}
