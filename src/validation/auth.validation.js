import Joi from "joi";

const mobileNumber = Joi.string().trim().pattern(/^\+?[0-9]{7,15}$/).required();
const email = Joi.string().trim().lowercase().email().max(254).empty("").optional();
const password = Joi.string().min(5).max(128).required();

export const authSchemas = {
  createAdmin: {
    body: Joi.object({ name: Joi.string().trim().min(1).max(100).required(), mobileNumber, email, password }).required(),
  },
  login: {
    body: Joi.object({ mobileNumber, password: Joi.string().required() }).required(),
  },
  refresh: {
    body: Joi.object({ refreshToken: Joi.string().min(32).required() }).required(),
  },
};
