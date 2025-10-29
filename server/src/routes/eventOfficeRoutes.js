import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";
import { Roles } from "../models/User.js";
import {
  createBazaar, createTrip, createConference,
  patchBazaar, patchTrip, patchConference,
  listEO, createSession, deleteSession, updateSession,
  deleteEventWithRules,
} from "../controllers/eventOfficeController.js";

const r = Router();
r.use(requireAuth, requireRole(Roles.EVENT_OFFICE, Roles.ADMIN));

/** Create events */
r.post("/bazaars", createBazaar);
r.post("/trips", createTrip);
r.post("/conferences", createConference);

/** Edit events */
r.patch("/bazaars/:id", patchBazaar);
r.patch("/trips/:id", patchTrip);
r.patch("/conferences/:id", patchConference);

/** Delete event (zero-registrations rule; also handles vendor/workshop side-effects) */
r.delete("/events/:id", deleteEventWithRules);

/** Gym manage */
r.get("/gym", listEO);
r.post("/gym", createSession);
r.patch("/gym/:id", updateSession);
r.delete("/gym/:id", deleteSession);

export default r;
