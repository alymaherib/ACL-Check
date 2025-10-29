import mongoose from "mongoose";
import validator from "validator";

const { Schema } = mongoose;

export const Roles = Object.freeze({
  STUDENT: "student",
  STAFF: "staff",
  TA: "ta",
  PROFESSOR: "professor",
  VENDOR: "vendor",
  EVENT_OFFICE: "event_office",
  ADMIN: "admin",
});

const userSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      unique: true,
      trim: true,
      validate: { validator: (v) => validator.isEmail(String(v || "")) },
    },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: Object.values(Roles),
      required: true,
    },

    firstName: { type: String, default: "" },
    lastName: { type: String, default: "" },

    // academic & student IDs
    studentId: { type: String },
    staffId: { type: String },

    // vendor
    companyName: { type: String },

    // flags
    createdByAdmin: { type: Boolean, default: false },
    verified: { type: Boolean, default: false },
    verifiedAt: { type: Date },
    mustVerifyViaEmail: { type: Boolean, default: false },
    blocked: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Helpful virtual
userSchema.virtual("name").get(function () {
  return [this.firstName, this.lastName].filter(Boolean).join(" ");
});

export const User = mongoose.models.User || mongoose.model("User", userSchema);
