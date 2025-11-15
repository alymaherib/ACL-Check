import mongoose from 'mongoose';
const { Schema, Types } = mongoose;

export const EVENT_TYPES = ['workshop','trip','bazaar','platform','conference'];

const eventSchema = new Schema({
  type: { type: String, enum: EVENT_TYPES, required: true },
  creator: { type: Types.ObjectId, ref: 'User' },

  title: { type: String, required: true, trim: true },
  location: { type: String },
  description: { type: String },

  startAt: { type: Date, required: true },
  endAt: { type: Date, required: true },

  capacity: { type: Number },
  registrationDeadline: { type: Date },

  fullAgenda: { type: String },
  faculty: { type: String },
  professors: [{ type: String }],
  website: { type: String },
  requiredBudget: { type: Number },
  fundingSource: { type: String },
  extraResources: { type: String },

  vendorRequestRef: { type: Types.ObjectId, ref: 'VendorRequest' },
  locationCells: [{ type: String }],
  boothSize: { type: String, enum: ['2x2','4x4'] },

  workshopRequestRef: { type: Types.ObjectId, ref: 'WorkshopRequest' }
}, { timestamps: true });

eventSchema.index({ type: 1, startAt: 1 });
eventSchema.index({ title: 'text', description: 'text', faculty: 'text' });

eventSchema.virtual('status').get(function () {
  const now = new Date();
  if (this.startAt > now) return 'upcoming';
  if (this.startAt <= now && this.endAt >= now) return 'live';
  return 'past';
});

export const Event = mongoose.model('Event', eventSchema);
export default Event;
