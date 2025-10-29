// server/src/routes/registrationRoutes.js
import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";
import * as ctrl from "../controllers/registrationController.js";

const academic = ["student", "staff", "ta", "professor"];
const r = Router();

// academic users can register & view their registrations
r.use(requireAuth);

r.post("/", requireRole(...academic), ctrl.createRegistration);
r.get("/my", requireRole(...academic), ctrl.listMyRegistrations);
r.delete("/:id", requireRole(...academic), ctrl.deleteMyRegistration);

export default r;
