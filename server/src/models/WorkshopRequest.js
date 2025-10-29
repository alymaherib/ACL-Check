import mongoose from "mongoose";
const { Schema, Types } = mongoose;

const STATUS = ["pending", "accepted", "rejected"];

const workshopRequestSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    location: { type: String },
    startAt: { type: Date },
    endAt: { type: Date },
    shortDescription: { type: String },
    fullAgenda: { type: String },

    faculty: { type: String },
    professors: [{ type: Types.ObjectId, ref: "User" }],

    requiredBudget: { type: Number },
    fundingSource: { type: String },
    extraResources: { type: String },

    capacity: { type: Number },
    registrationDeadline: { type: Date },

    createdBy: { type: Types.ObjectId, ref: "User", required: true }, // professor
    status: { type: String, enum: STATUS, default: "pending" },
  },
  { timestamps: true }
);

workshopRequestSchema.index({ createdBy: 1, status: 1, createdAt: -1 });

export const WorkshopRequest =
  mongoose.models.WorkshopRequest || mongoose.model("WorkshopRequest", workshopRequestSchema);
