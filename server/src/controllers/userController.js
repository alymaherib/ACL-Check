import { User, Roles } from "../models/User.js";
import { sendUserVerificationEmail } from "./verificationController.js";

/** GET /api/users  (admin only) */
export async function listUsers(req, res, next) {
  try {
    const users = await User.find({}).select("-passwordHash").sort({ createdAt: -1 }).lean();
    res.json({ users });
  } catch (e) { next(e); }
}

/** PATCH /api/users/:id/block  { blocked: true|false } */
export async function setBlocked(req, res, next) {
  try {
    const { id } = req.params;
    if (String(id) === String(req.user.id)) return res.status(400).json({ message: "Cannot block/unblock yourself" });
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.blocked = !!req.body.blocked;
    await user.save();
    res.json({ ok: true, user: { id: user._id, blocked: user.blocked } });
  } catch (e) { next(e); }
}

/** PATCH /api/users/:id/verify  { verified: true|false } */
export async function setVerified(req, res, next) {
  try {
    const { id } = req.params;
    if (String(id) === String(req.user.id)) return res.status(400).json({ message: "Cannot verify/unverify yourself" });
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const v = !!req.body.verified;
    user.verified = v;
    user.mustVerifyViaEmail = !v && user.mustVerifyViaEmail === true ? true : user.mustVerifyViaEmail;
    await user.save();
    res.json({ ok: true, user: { id: user._id, verified: user.verified } });
  } catch (e) { next(e); }
}

/** PATCH /api/users/:id/role  { role: staff|ta|professor } -> unverify & send verification */
export async function changeRole(req, res, next) {
  try {
    const { id } = req.params;
    const { role } = req.body || {};
    if (![Roles.STAFF, Roles.TA, Roles.PROFESSOR].includes(role)) {
      return res.status(400).json({ message: "Role can be staff/ta/professor only" });
    }
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });
    if ([Roles.ADMIN, Roles.EVENT_OFFICE, Roles.VENDOR].includes(user.role)) {
      return res.status(400).json({ message: "Cannot change role of admin/EO/vendor here" });
    }
    user.role = role;
    user.verified = false;
    user.mustVerifyViaEmail = true;
    await user.save();

    await sendUserVerificationEmail(user, { requestedBy: req.user?.email || "admin" });
    res.json({ ok: true });
  } catch (e) { next(e); }
}

/** DELETE /api/users/:id */
export async function deleteUser(req, res, next) {
  try {
    const { id } = req.params;
    if (String(id) === String(req.user.id)) return res.status(400).json({ message: "Cannot delete yourself" });
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });
    await user.deleteOne();
    res.json({ ok: true });
  } catch (e) { next(e); }
}
