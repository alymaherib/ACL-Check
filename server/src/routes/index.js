import { Router } from "express";

import authRoutes from "./authRoutes.js";
import publicRoutes from "./publicRoutes.js";
import meRoutes from "./meRoutes.js";
import adminRoutes from "./adminRoutes.js";
import eventOfficeRoutes from "./eventOfficeRoutes.js";
import vendorRoutes from "./vendorRoutes.js";
import vendorRequestRoutes from "./vendorRequestRoutes.js";
import registrationRoutes from "./registrationRoutes.js";
import gymRoutes from "./gymRoutes.js";
import courtsRoutes from "./courtsRoutes.js";
import eventRoutes from "./eventRoutes.js";
import workshopRoutes from "./workshopRoutes.js";
import profRoutes from "./profRoutes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/public", publicRoutes);
router.use("/me", meRoutes);
router.use("/admin", adminRoutes);
router.use("/eo", eventOfficeRoutes);
router.use("/vendor", vendorRoutes);
router.use("/vendor-requests", vendorRequestRoutes);
router.use("/registrations", registrationRoutes);
router.use("/gym", gymRoutes);
router.use("/courts", courtsRoutes);
router.use("/events", eventRoutes);
router.use("/workshops", workshopRoutes);
router.use("/prof", profRoutes);

export default router;
