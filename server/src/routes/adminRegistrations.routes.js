import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";
import { Roles } from "../models/User.js";
import { listRegistrations, deleteRegistration } from "../controllers/adminRegistrationsController.js";

const router = Router();
router.use(requireAuth, requireRole(Roles.ADMIN));

router.get("/", listRegistrations);
router.delete("/:id", deleteRegistration);

export default router;
