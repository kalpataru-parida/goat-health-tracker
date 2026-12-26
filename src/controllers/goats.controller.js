import goatsService from "../services/goats.service.js";

const create = async (req, res, next) => {
  try {
    const goat = await goatsService.create(req.validated.body, req.user);
    res.status(201).json({ data: goat });
  } catch (error) {
    next(error);
  }
};

const list = async (req, res, next) => {
  try {
    res.json(await goatsService.list(req.validated.query, req.user));
  } catch (error) {
    next(error);
  }
};

const get = async (req, res, next) => {
  try {
    const goat = await goatsService.get(req.validated.params.goatId, req.user);
    res.json({ data: goat });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const goat = await goatsService.update(
      req.validated.params.goatId,
      req.validated.body,
      req.user,
    );
    res.json({ data: goat });
  } catch (error) {
    next(error);
  }
};

const recordVaccination = async (req, res, next) => {
  try {
    const vaccination = await goatsService.recordVaccination(
      req.validated.params.goatId,
      req.validated.body,
      req.user,
    );
    res.status(201).json({ data: vaccination });
  } catch (error) {
    next(error);
  }
};

const syncVaccinations = async (req, res, next) => {
  try {
    const result = await goatsService.syncVaccinations(req.validated.body.records, req.user);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export default { create, list, get, update, recordVaccination, syncVaccinations };
