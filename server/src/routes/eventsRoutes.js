// server/src/routes/eventsRoutes.js
import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import * as ctrl from "../controllers/eventsController.js";

const r = Router();

r.use(requireAuth);
r.get("/", ctrl.listEvents); // supports ?scope=shared or ?scope=admin

export default r;
