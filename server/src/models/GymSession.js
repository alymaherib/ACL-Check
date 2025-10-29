import mongoose from "mongoose";
const { Schema, Types } = mongoose;

const GYM_TYPES = ["yoga", "pilates", "aerobics", "zumba", "cross circuit", "kick-boxing"];

const gymSchema = new Schema(
  {
    type: { type: String, enum: GYM_TYPES, required: true },
    startAt: { type: Date, required: true },
    endAt: { type: Date, required: true },
    duration: { type: Number, required: true }, // minutes
    maxParticipants: { type: Number, required: true, min: 1 },
    createdBy: { type: Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

gymSchema.index({ startAt: 1, type: 1 });

export const GymSession = mongoose.models.GymSession || mongoose.model("GymSession", gymSchema);
