import Joi from "joi";

const uuid = Joi.string().guid({ version: ["uuidv4", "uuidv5"] });
const date = Joi.date().iso();
const vaccinationSyncRecord = Joi.object({
  clientRecordId: uuid.required(),
  goatId: uuid.required(),
  scheduledDoseId: uuid.required(),
  vaccineName: Joi.string().trim().min(1).max(120).required(),
  givenAt: date.required(),
}).required();

export const goatSchemas = {
  create: {
    body: Joi.object({
      tagNumber: Joi.string().trim().min(1).max(80).required(),
      breed: Joi.string().trim().min(1).max(100).required(),
      sex: Joi.string().valid("MALE", "FEMALE", "UNKNOWN").required(),
      dateOfBirth: date.max("now").required(),
      ownerId: uuid,
    }).required(),
  },
  list: {
    query: Joi.object({
      page: Joi.number().integer().min(1).default(1),
      limit: Joi.number().integer().min(1).max(100).default(20),
      village: Joi.string().trim().min(1).max(120),
      status: Joi.string().valid("ACTIVE", "SOLD", "DEAD"),
    }),
  },
  id: {
    params: Joi.object({ goatId: uuid.required() }).required(),
  },
  update: {
    params: Joi.object({ goatId: uuid.required() }).required(),
    body: Joi.object({
      breed: Joi.string().trim().min(1).max(100),
      sex: Joi.string().valid("MALE", "FEMALE", "UNKNOWN"),
      dateOfBirth: date.max("now"),
      status: Joi.string().valid("ACTIVE", "SOLD", "DEAD"),
    }).min(1).required(),
  },
  vaccination: {
    params: Joi.object({ goatId: uuid.required() }).required(),
    body: Joi.object({
      clientRecordId: uuid.required(),
      scheduledDoseId: uuid,
      vaccineName: Joi.string().trim().min(1).max(120).required(),
      givenAt: date.required(),
    }).required(),
  },
  vaccinationSync: {
    body: Joi.object({
      records: Joi.array().max(100).items(Joi.any()).required(),
    }).required(),
  },
  vaccinationSyncRecord,
};
