import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";
import { Roles } from "../models/User.js";
import {
  createBazaarRequest,
  createPlatformRequest,
  listMyRequests,
  listPending,
  acceptRequest,
  rejectRequest,
} from "../controllers/vendorRequestController.js";

const r = Router();

/** Vendor self-service */
r.use("/me", requireAuth, requireRole(Roles.VENDOR));
r.post("/me/bazaar", createBazaarRequest);
r.post("/me/platform", createPlatformRequest);
r.get("/me", listMyRequests);

/** Admin/EO queue */
r.use("/queue", requireAuth, requireRole(Roles.ADMIN, Roles.EVENT_OFFICE));
r.get("/queue", listPending);
r.post("/queue/:id/accept", acceptRequest);
r.post("/queue/:id/reject", rejectRequest);

export default r;
