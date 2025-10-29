// server/src/routes/adminRoutes.js
import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";
import * as ctrl from "../controllers/adminController.js";
import { deleteEventWithRules } from "../controllers/eventOfficeController.js";

const r = Router();
r.use(requireAuth, requireRole("admin"));

/** Users */
r.get("/users", ctrl.listUsers);
r.post("/create-operator", ctrl.createOperator);
r.patch("/users/:id/block", ctrl.blockUser(true));
r.patch("/users/:id/unblock", ctrl.blockUser(false));
r.patch("/users/:id/verify", ctrl.verifyUser(true));
r.patch("/users/:id/unverify", ctrl.verifyUser(false));
r.post("/users/:id/resend-verification", ctrl.resendVerification);
r.patch("/users/:id/change-role", ctrl.changeRole);
r.delete("/users/:id", ctrl.deleteUser);

/** Registrations (admin view) */
r.get("/registrations", ctrl.listAllRegistrations);
r.delete("/registrations/:id", ctrl.deleteRegistration);

/** Vendor requests (admin view) */
r.get("/vendor-requests", ctrl.listVendorRequests);
r.post("/vendor-requests/:id/accept", ctrl.acceptVendorRequest);
r.post("/vendor-requests/:id/reject", ctrl.rejectVendorRequest);

/** Events — delete (same rule as EO) */
r.delete("/events/:id", deleteEventWithRules);

export default r;
