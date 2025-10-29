import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";
import { Roles } from "../models/User.js";
import { listUsers, setBlocked, setVerified, changeRole, deleteUser } from "../controllers/userController.js";

const r = Router();
r.use(requireAuth, requireRole(Roles.ADMIN));

r.get("/", listUsers);
r.patch("/:id/block", setBlocked);
r.patch("/:id/verify", setVerified);
r.patch("/:id/role", changeRole);
r.delete("/:id", deleteUser);

export default r;
