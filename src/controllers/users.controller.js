import usersService from "../services/users.service.js";

const createFarmer = async (req, res, next) => {
  try {
    const farmer = await usersService.createFarmer(req.validated.body);
    res.status(201).json({ data: farmer });
  } catch (error) {
    next(error);
  }
};

const createParavet = async (req, res, next) => {
  try {
    const paravet = await usersService.createParavet(req.validated.body);
    res.status(201).json({ data: paravet });
  } catch (error) {
    next(error);
  }
};

const listFarmers = async (req, res, next) => {
  try {
    const farmers = await usersService.listFarmers();
    res.json({ data: farmers });
  } catch (error) {
    next(error);
  }
};

const listParavets = async (req, res, next) => {
  try {
    const paravets = await usersService.listParavets();
    res.json({ data: paravets });
  } catch (error) {
    next(error);
  }
};

const listVillageSummaries = async (req, res, next) => {
  try {
    const summaries = await usersService.listVillageSummaries();
    res.json({ data: summaries });
  } catch (error) {
    next(error);
  }
};

export default {
  createFarmer,
  createParavet,
  listFarmers,
  listParavets,
  listVillageSummaries,
};
