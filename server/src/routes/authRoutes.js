import { Router } from "express";
import { register, login, me } from "../controllers/authController.js";
import { verifyEmail } from "../controllers/verificationController.js";
import { requireAuth } from "../middleware/auth.js";

const r = Router();
r.post("/register", register);
r.post("/login", login);
r.get("/me", requireAuth, me);
r.get("/verify", verifyEmail);
export default r;
