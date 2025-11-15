import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import requireRole, { Roles } from "../middleware/requireRole.js";
import { myEvents, listBazaarsForVendor } from "../controllers/vendorController.js";

const r = Router();
r.use(requireAuth, requireRole(Roles.VENDOR));

r.get("/bazaars", listBazaarsForVendor);
r.get("/me/events", myEvents);

export default r;
