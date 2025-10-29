import mongoose from "mongoose";
const { Schema, Types } = mongoose;

const registrationSchema = new Schema(
  {
    event: { type: Types.ObjectId, ref: "Event", required: true },
    user: { type: Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    idNumber: { type: String }, // studentId / staffId entered at registration
  },
  { timestamps: true }
);

// 1 registration per user per event
registrationSchema.index({ event: 1, user: 1 }, { unique: true });

export const Registration =
  mongoose.models.Registration || mongoose.model("Registration", registrationSchema);
