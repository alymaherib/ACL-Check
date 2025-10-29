// Run with: node --env-file=.env src/scripts/seedAdmin.js
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { User, Roles } from "../models/User.js";

const ADMIN_EMAIL = "admin@guc.edu.eg";
const ADMIN_PASS = "Gfdsa12";
const ADMIN_FIRST = "admin";
const ADMIN_LAST = "";

async function main() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error("MONGO_URI missing");
  await mongoose.connect(uri);
  console.log("✅ MongoDB connected");

  const existing = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() });
  if (existing) {
    console.log(`ℹ️  Admin already exists: ${existing.email}`);
    await mongoose.disconnect();
    return;
  }

  const passwordHash = await bcrypt.hash(ADMIN_PASS, 10);
  await User.create({
    email: ADMIN_EMAIL.toLowerCase(),
    passwordHash,
    role: Roles.ADMIN,
    firstName: ADMIN_FIRST,
    lastName: ADMIN_LAST,
    createdByAdmin: true,
    verified: true,
    mustVerifyViaEmail: false,
  });

  console.log(`🎉 Admin created: ${ADMIN_EMAIL} / ${ADMIN_PASS}`);
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error("❌ seedAdmin failed:", e);
  process.exit(1);
});
