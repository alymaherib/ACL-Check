import mongoose from "mongoose";
const { Schema, Types } = mongoose;

const COURT_TYPES = ["basketball", "tennis", "football"];

const reservationSchema = new Schema(
  {
    type: { type: String, enum: COURT_TYPES, required: true },
    date: { type: Date, required: true }, // day bucket
    startAt: { type: Date, required: true },
    endAt: { type: Date, required: true },
    user: { type: Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

// one reservation per court-type per exact start time
reservationSchema.index({ type: 1, startAt: 1 }, { unique: true });
reservationSchema.index({ user: 1, startAt: 1 });

export const CourtReservation =
  mongoose.models.CourtReservation || mongoose.model("CourtReservation", reservationSchema);
