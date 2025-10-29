import mongoose from "mongoose";
const { Schema, Types } = mongoose;

const EVENT_TYPES = ["workshop", "trip", "bazaar", "platform", "conference"];

const eventSchema = new Schema(
  {
    type: { type: String, enum: EVENT_TYPES, required: true },
    title: { type: String, required: true, trim: true },

    startAt: { type: Date },
    endAt: { type: Date },

    location: { type: String },
    description: { type: String },

    // optional rich/event-specific
    fullAgenda: { type: String },
    faculty: { type: String },
    professors: [{ type: Types.ObjectId, ref: "User" }],

    registrationDeadline: { type: Date },
    capacity: { type: Number },
    price: { type: Number },

    website: { type: String }, // for conference
    requiredBudget: { type: Number },
    fundingSource: { type: String },
    extraResources: { type: String },

    // platform booth extras (when created from accepted vendor platform request)
    vendorRequestRef: { type: Types.ObjectId, ref: "VendorRequest" },
    boothSize: { type: String, enum: ["2x2", "4x4"] },
    locationCells: [{ type: String }], // e.g. ["r1c3","r1c4"]

    // request back-reference (for workshops accepted from a request)
    requestRef: { type: Types.ObjectId, ref: "WorkshopRequest" },

    createdBy: { type: Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

eventSchema.index({ type: 1, startAt: 1 });

export const Event = mongoose.models.Event || mongoose.model("Event", eventSchema);
