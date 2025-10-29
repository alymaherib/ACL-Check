import { User } from "../models/User.js";
import { sendUserVerificationEmail } from "./verificationController.js";

/** POST /api/admin/users/:id/send-verification */
export async function adminSendVerification(req, res, next) {
  try {
    const { id } = req.params;
    const u = await User.findById(id);
    if (!u) return res.status(404).json({ message: "User not found" });

    await sendUserVerificationEmail(u, { requestedBy: req.user?.email || "admin" });
    console.log(`📨 [VERIFY] Email enqueued to ${u.email} (${u.role}) by ${req.user?.email}`);
    res.json({ ok: true });
  } catch (e) { next(e); }
}
