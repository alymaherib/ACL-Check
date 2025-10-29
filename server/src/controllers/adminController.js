// server/src/controllers/adminController.js
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dayjs from "dayjs";

// Robust import for User — supports both default and named exports
import * as UserModel from "../models/User.js";
const User = UserModel.default || UserModel.User;

let RegistrationModel = null;
let VendorRequestModel = null;

async function lazy(path, nameCandidates = []) {
  try {
    const mod = await import(path);
    if (mod.default) return mod.default;
    for (const n of nameCandidates) {
      if (mod[n]) return mod[n];
    }
    return null;
  } catch {
    return null;
  }
}

function isAcademic(role) {
  return ["student", "staff", "ta", "professor"].includes(String(role).toLowerCase());
}

export async function listUsers(req, res) {
  const meId = String(req.user?.id || "");
  const users = await User.find({}, "firstName lastName email role verified blocked").lean();
  const withFlags = users.map((u) => ({
    ...u,
    isSelf: String(u._id) === meId,
  }));
  res.json({ users: withFlags });
}

export async function createOperator(req, res) {
  const { role, firstName, lastName, email, password } = req.body || {};
  const r = String(role || "").toLowerCase();

  if (!["admin", "event_office"].includes(r)) {
    return res.status(400).json({ message: "role must be 'admin' or 'event_office'" });
  }
  if (!/@guc\.edu\.eg$/i.test(email || "")) {
    return res.status(400).json({ message: "email must be @guc.edu.eg" });
  }

  const exists = await User.findOne({ email });
  if (exists) return res.status(409).json({ message: "Email already used" });

  const passwordHash = await bcrypt.hash(String(password || ""), 10);
  const u = await User.create({
    role: r,
    email,
    passwordHash,
    firstName,
    lastName,
    createdByAdmin: true,
    verified: true,
    mustVerifyViaEmail: false,
    blocked: false,
  });

  res.status(201).json({ id: u._id, email: u.email, role: u.role, verified: u.verified });
}

export function blockUser(flag) {
  return async (req, res) => {
    const { id } = req.params;
    if (String(id) === String(req.user.id)) {
      return res.status(400).json({ message: "You cannot change your own block state" });
    }
    const u = await User.findByIdAndUpdate(id, { blocked: !!flag }, { new: true });
    if (!u) return res.status(404).json({ message: "User not found" });
    res.json({ ok: true, blocked: u.blocked });
  };
}

export function verifyUser(flag) {
  return async (req, res) => {
    const { id } = req.params;
    if (String(id) === String(req.user.id)) {
      return res.status(400).json({ message: "You cannot change your own verify state" });
    }
    const u = await User.findByIdAndUpdate(
      id,
      { verified: !!flag, mustVerifyViaEmail: false },
      { new: true }
    );
    if (!u) return res.status(404).json({ message: "User not found" });
    res.json({ ok: true, verified: u.verified });
  };
}

export async function resendVerification(req, res) {
  const { id } = req.params;
  const u = await User.findById(id);
  if (!u) return res.status(404).json({ message: "User not found" });
  if (!isAcademic(u.role)) {
    return res.status(400).json({ message: "Only academic roles get email verification" });
  }

  const secret = process.env.JWT_SECRET;
  const token = jwt.sign({ sub: String(u._id), purpose: "verify" }, secret, { expiresIn: "7d" });
  const link = `${process.env.SERVER_PUBLIC_URL || "http://localhost:5001"}/api/auth/verify?token=${token}`;

  // As requested: print in dev terminal
  console.log(`✉️  [SMTP] CampusConnect — Verify your email -> ${u.email}`);
  console.log(`🔗 [VERIFY] Link for ${u.email}: ${link} (requested by: admin)`);

  res.json({ ok: true, sent: true });
}

export async function changeRole(req, res) {
  const { id } = req.params;
  const { role } = req.body || {};
  const newRole = String(role || "").toLowerCase();

  if (!["staff", "ta", "professor"].includes(newRole)) {
    return res.status(400).json({ message: "Role must be staff, ta, or professor" });
  }

  const u = await User.findById(id);
  if (!u) return res.status(404).json({ message: "User not found" });

  u.role = newRole;
  u.verified = false;
  u.mustVerifyViaEmail = true;
  await u.save();

  const secret = process.env.JWT_SECRET;
  const token = jwt.sign({ sub: String(u._id), purpose: "verify" }, secret, { expiresIn: "7d" });
  const link = `${process.env.SERVER_PUBLIC_URL || "http://localhost:5001"}/api/auth/verify?token=${token}`;
  console.log(`🔄 [ROLE CHANGE] ${u.email} -> ${newRole}`);
  console.log(`🔗 [VERIFY] Link for ${u.email}: ${link} (requested by: change-role)`);

  res.json({ ok: true, role: u.role, verified: u.verified });
}

export async function deleteUser(req, res) {
  const { id } = req.params;
  if (String(id) === String(req.user.id)) {
    return res.status(400).json({ message: "You cannot delete yourself" });
  }
  const u = await User.findByIdAndDelete(id);
  if (!u) return res.status(404).json({ message: "User not found" });
  // TODO: cascade deletions if required
  res.json({ ok: true });
}

/* -------- Registrations (Admin view) -------- */

export async function listAllRegistrations(_req, res) {
  if (!RegistrationModel) {
    RegistrationModel = await lazy("../models/Registration.js", ["Registration"]);
  }
  if (!RegistrationModel) return res.json({ registrations: [] });

  const regs = await RegistrationModel.find({})
    .populate("event", "name type startDate endDate")
    .populate("user", "firstName lastName email role")
    .lean();

  const shaped = regs.map((r) => ({
    _id: r._id,
    eventName: r.event?.name,
    eventType: r.event?.type,
    when:
      r.event?.startDate && r.event?.endDate
        ? `${dayjs(r.event.startDate).format("YYYY-MM-DD")} → ${dayjs(r.event.endDate).format(
            "YYYY-MM-DD"
          )}`
        : null,
    userName: [r.user?.firstName, r.user?.lastName].filter(Boolean).join(" "),
    email: r.user?.email,
    role: r.user?.role,
  }));

  res.json({ registrations: shaped });
}

export async function deleteRegistration(req, res) {
  if (!RegistrationModel) RegistrationModel = await lazy("../models/Registration.js", ["Registration"]);
  if (!RegistrationModel) return res.status(404).json({ message: "Registration model missing" });

  const { id } = req.params;
  const r = await RegistrationModel.findByIdAndDelete(id);
  if (!r) return res.status(404).json({ message: "Registration not found" });
  res.json({ ok: true });
}

/* -------- Vendor Requests (safe stubs if model missing) -------- */

export async function listVendorRequests(_req, res) {
  if (!VendorRequestModel) VendorRequestModel = await lazy("../models/VendorRequest.js", ["VendorRequest"]);
  if (!VendorRequestModel) return res.json({ requests: [] });
  const items = await VendorRequestModel.find({}).lean();
  res.json({ requests: items });
}
export async function acceptVendorRequest(req, res) {
  if (!VendorRequestModel) VendorRequestModel = await lazy("../models/VendorRequest.js", ["VendorRequest"]);
  if (!VendorRequestModel) return res.json({ ok: true });
  const { id } = req.params;
  await VendorRequestModel.findByIdAndUpdate(id, { status: "accepted" });
  res.json({ ok: true });
}
export async function rejectVendorRequest(req, res) {
  if (!VendorRequestModel) VendorRequestModel = await lazy("../models/VendorRequest.js", ["VendorRequest"]);
  if (!VendorRequestModel) return res.json({ ok: true });
  const { id } = req.params;
  await VendorRequestModel.findByIdAndUpdate(id, { status: "rejected" });
  res.json({ ok: true });
}
