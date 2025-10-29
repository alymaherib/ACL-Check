import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";
import { Roles } from "../models/User.js";
import { myEvents } from "../controllers/vendorController.js";

const r = Router();
r.use(requireAuth, requireRole(Roles.VENDOR));

r.get("/my-events", myEvents);

export default r;
