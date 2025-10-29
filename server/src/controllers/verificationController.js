import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { sendEmail } from "../services/mailer.js";
import { buildVerifyLink, verifiedRedirectUrl } from "../utils/verification.js";

const { JWT_SECRET } = process.env;
const APP = "CampusConnect";

export async function sendUserVerificationEmail(user, { requestedBy = "system" } = {}) {
  const link = buildVerifyLink(user);
  const html = `
    <div style="font-family:system-ui,Segoe UI,Arial">
      <h2>${APP} — Verify your email</h2>
      <p>Please verify your ${user.role} account:</p>
      <p><a href="${link}" style="background:#2563eb;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none">Verify my email</a></p>
      <p style="margin-top:12px">Or paste this link:</p>
      <code style="display:block;word-break:break-all;background:#f3f4f6;padding:8px;border-radius:6px">${link}</code>
    </div>`;
  await sendEmail({ to: user.email, subject: `${APP} — Verify your email`, html });
  console.log(`🔗 [VERIFY] Link for ${user.email}: ${link} (requested by: ${requestedBy})`);
  return link;
}

export async function verifyEmail(req, res) {
  try {
    const { token } = req.query;
    if (!token) return res.redirect(verifiedRedirectUrl(false));
    const payload = jwt.verify(token, JWT_SECRET);
    if (payload.purpose !== "verify") return res.redirect(verifiedRedirectUrl(false));

    const user = await User.findById(payload.sub);
    if (!user) return res.redirect(verifiedRedirectUrl(false));

    if (!user.verified) {
      user.verified = true;
      user.mustVerifyViaEmail = false;
      user.verifiedAt = new Date();
      await user.save();
      console.log(`✅ [VERIFY] ${user.email} verified`);
    }
    return res.redirect(verifiedRedirectUrl(true));
  } catch (e) {
    console.error("❌ [VERIFY] Failed:", e.message);
    return res.redirect(verifiedRedirectUrl(false));
  }
}
