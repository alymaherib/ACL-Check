import { Router } from "express";
import { auth } from "../middleware/auth.js";
import requireRole, { Roles } from "../middleware/requireRole.js";
import {
  createWorkshopRequest, listMyWorkshops, editWorkshopRequest, deleteAcceptedWorkshop
} from "../controllers/professorWorkshopController.js";

const r = Router();

r.post("/workshops", auth, requireRole(Roles.PROFESSOR), createWorkshopRequest);
r.get("/workshops", auth, requireRole(Roles.PROFESSOR), listMyWorkshops);
r.put("/workshops/:id", auth, requireRole(Roles.PROFESSOR), editWorkshopRequest);
r.delete("/workshops/:id/accepted", auth, requireRole(Roles.PROFESSOR), deleteAcceptedWorkshop);

export default r;
