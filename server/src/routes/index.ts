import { Router, type Router as ExpressRouter } from "express";
import { healthRouter } from "./health.routes.js";

export const apiRouter: ExpressRouter = Router();
apiRouter.use(healthRouter);
