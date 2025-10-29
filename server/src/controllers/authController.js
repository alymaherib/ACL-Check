import bcrypt from "bcryptjs";
import Joi from "joi";
import { User, Roles } from "../models/User.js";
import { signToken } from "../utils/jwt.js";
import { sendUserVerificationEmail } from "./verificationController.js";

const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().valid(...Object.values(Roles)).required(),
  firstName: Joi.string().min(1).max(60).required(),
  lastName: Joi.string().min(1).max(60).required(),
  studentId: Joi.string().allow(null, ""),
  staffId: Joi.string().allow(null, ""),
  companyName: Joi.string().allow(null, ""),
});
const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

function domainOkForRole(email, role) {
  const em = String(email || "").toLowerCase();
  if (role === Roles.STUDENT) return em.endsWith("student.guc.edu.eg");
  if ([Roles.STAFF, Roles.TA, Roles.PROFESSOR].includes(role))
    return em.endsWith("@guc.edu.eg") || em.endsWith("guc.edu.eg");
  return true;
}

export async function register(req, res, next) {
  try {
    const { value, error } = registerSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });

    const { email, password, role } = value;
    if (!domainOkForRole(email, role))
      return res.status(400).json({ message: "Email domain does not match selected role" });

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(409).json({ message: "Email already in use" });

    const isAcademic = [Roles.STAFF, Roles.TA, Roles.PROFESSOR].includes(role);
    const needsVerification = role === Roles.STUDENT || isAcademic;
    const isVendor = role === Roles.VENDOR;

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      email: email.toLowerCase(),
      passwordHash,
      role,
      firstName: value.firstName,
      lastName: value.lastName,
      studentId: role === Roles.STUDENT ? value.studentId : undefined,
      staffId: isAcademic ? value.staffId : undefined,
      companyName: isVendor ? value.companyName : undefined,
      createdByAdmin: false,
      mustVerifyViaEmail: needsVerification,
      verified: isVendor ? true : false,
    });

    if (role === Roles.STUDENT) {
      await sendUserVerificationEmail(user, { requestedBy: "signup" });
      console.log(`👩‍🎓 [VERIFY] Student signup — mail sent to ${user.email}`);
    }

    const token = signToken(user);
    return res.status(201).json({ token, user: { id: user._id, email: user.email, role: user.role } });
  } catch (e) { next(e); }
}

export async function login(req, res, next) {
  try {
    const { value, error } = loginSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });

    const user = await User.findOne({ email: value.email.toLowerCase() });
    if (!user) return res.status(401).json({ message: "Invalid email or password" });

    const ok = await bcrypt.compare(value.password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: "Invalid email or password" });

    if (user.blocked) return res.status(403).json({ message: "Account is blocked" });
    if (user.mustVerifyViaEmail && !user.verified)
      return res.status(403).json({ message: "Email not verified yet" });

    const token = signToken(user);
    return res.json({
      token,
      user: { id: user._id, email: user.email, role: user.role, firstName: user.firstName, lastName: user.lastName },
    });
  } catch (e) { next(e); }
}

export async function me(req, res) {
  return res.json({ user: req.user });
}
