import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";
import { Roles } from "../models/User.js";
import { getAvailability, reserveSlot, unreserveSlot } from "../controllers/courtsController.js";

const router = Router();
router.use(requireAuth);

router.get("/availability", requireRole(Roles.STUDENT), getAvailability);
router.post("/reserve", requireRole(Roles.STUDENT), reserveSlot);
router.delete("/reserve/:id", requireRole(Roles.STUDENT), unreserveSlot);

export default router;
