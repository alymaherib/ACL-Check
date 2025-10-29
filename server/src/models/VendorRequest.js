import mongoose from "mongoose";
const { Schema, Types } = mongoose;

const STATUSES = ["pending", "accepted", "rejected", "needs_rerequest"];

const attendeeSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
  },
  { _id: false }
);

const vendorRequestSchema = new Schema(
  {
    type: { type: String, enum: ["bazaar", "platform"], required: true },

    // who
    vendor: { type: Types.ObjectId, ref: "User", required: true },
    vendorEmail: { type: String, lowercase: true, trim: true },
    companyName: { type: String },

    // common
    attendees: { type: [attendeeSchema], default: [] }, // 1..5
    boothSize: { type: String, enum: ["2x2", "4x4"], required: true },
    status: { type: String, enum: STATUSES, default: "pending" },

    // bazaar
    event: { type: Types.ObjectId, ref: "Event" }, // the bazaar being applied to

    // platform
    durationWeeks: { type: Number, min: 1, max: 4 }, // 1..4
    locationCells: [{ type: String }], // reserved cells if accepted
  },
  { timestamps: true }
);

vendorRequestSchema.index({ vendor: 1, type: 1, createdAt: -1 });

export const VendorRequest =
  mongoose.models.VendorRequest || mongoose.model("VendorRequest", vendorRequestSchema);
