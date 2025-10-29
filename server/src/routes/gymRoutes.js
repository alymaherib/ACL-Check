// server/src/routes/gymRoutes.js
import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import * as ctrl from "../controllers/gymController.js";

const r = Router();

r.use(requireAuth);
r.get("/schedule", ctrl.getScheduleByDate);

export default r;
