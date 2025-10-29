import authRoutes from "./authRoutes.js";
import adminRoutes from "./adminRoutes.js";
import adminRegistrationsRoutes from "./adminRegistrations.routes.js";
import courtsRoutes from "./courtsRoutes.js";
import eventOfficeRoutes from "./eventOfficeRoutes.js";
import eventsRoutes from "./eventsRoutes.js";
import gymRoutes from "./gymRoutes.js";
import registrationRoutes from "./registrationRoutes.js";
import userRoutes from "./userRoutes.js";
import vendorRoutes from "./vendorRoutes.js";
import vendorRequestRoutes from "./vendorRequestRoutes.js";
import workshopRoutes from "./workshopRoutes.js";

export default function mountRoutes(app) {
  app.use("/api/auth", authRoutes);
  app.use("/api/admin", adminRoutes);
  app.use("/api/admin/registrations", adminRegistrationsRoutes);
  app.use("/api/courts", courtsRoutes);
  app.use("/api/event-office", eventOfficeRoutes);
  app.use("/api/events", eventsRoutes);
  app.use("/api/gym", gymRoutes);
  app.use("/api/registrations", registrationRoutes);
  app.use("/api/users", userRoutes);
  app.use("/api/vendor", vendorRoutes);
  app.use("/api/vendor-requests", vendorRequestRoutes);
  app.use("/api/workshops", workshopRoutes);
}
