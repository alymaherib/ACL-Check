import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";
import { Roles } from "../models/User.js";
import { createWorkshopRequest, editWorkshopRequest, myWorkshopRequests } from "../controllers/workshopController.js";

const r = Router();
r.use(requireAuth, requireRole(Roles.PROFESSOR));

r.post("/", createWorkshopRequest);
r.patch("/:id", editWorkshopRequest);
r.get("/mine", myWorkshopRequests);

export default r;
