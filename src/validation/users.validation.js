import Joi from "joi";

const mobileNumber = Joi.string().trim().pattern(/^\+?[0-9]{7,15}$/).required();
const email = Joi.string().trim().lowercase().email().max(254).empty("").optional();
const password = Joi.string().min(5).max(128).required();
const villageName = Joi.string().trim().min(1).max(120);

export const userSchemas = {
  farmer: {
    body: Joi.object({
      name: Joi.string().trim().min(1).max(100).required(),
      mobileNumber,
      email,
      password,
      village: villageName.required(),
    }).required(),
  },
  paravet: {
    body: Joi.object({
      name: Joi.string().trim().min(1).max(100).required(),
      mobileNumber,
      email,
      password,
      villages: Joi.array().items(villageName.required()).min(1).unique().required(),
    }).required(),
  },
};
