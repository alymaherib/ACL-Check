import { Registration } from "../models/Registration.js";

/** GET /api/admin/registrations */
export async function listRegistrations(req, res, next) {
  try {
    const regs = await Registration.find({})
      .populate("event")
      .populate("user", "email firstName lastName role")
      .sort({ createdAt: -1 })
      .lean();
    res.json({ registrations: regs });
  } catch (e) { next(e); }
}

/** DELETE /api/admin/registrations/:id */
export async function deleteRegistration(req, res, next) {
  try {
    const { id } = req.params;
    const r = await Registration.findById(id);
    if (!r) return res.status(404).json({ message: "Registration not found" });
    await Registration.deleteOne({ _id: r._id });
    res.json({ ok: true });
  } catch (e) { next(e); }
}
