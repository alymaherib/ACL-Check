import { Router } from "express";
import { auth } from "../middleware/auth.js";
import requireRole, { Roles } from "../middleware/requireRole.js";
import {
  listUsers, toggleBlock, toggleVerify, resendVerification,
  changeRole, deleteUser, forceDeleteEvent, createUserByAdmin,
  listAllRegistrations, deleteRegistrationAdmin
} from "../controllers/adminController.js";
import { listAllVendorRequests } from "../controllers/vendorRequestController.js";

const r = Router();
r.use(auth, requireRole(Roles.ADMIN));

r.get("/users", listUsers);
r.post("/users", createUserByAdmin);
r.post("/users/:id/block", toggleBlock);
r.post("/users/:id/verify", toggleVerify);
r.post("/users/:id/resend", resendVerification);
r.post("/users/:id/role", changeRole);
r.delete("/users/:id", deleteUser);

// events
r.delete("/events/:id", forceDeleteEvent);

// registrations
r.get("/registrations", listAllRegistrations);
r.delete("/registrations/:id", deleteRegistrationAdmin);

// shared vendor queue
r.get("/vendor-requests", listAllVendorRequests);

export default r;
