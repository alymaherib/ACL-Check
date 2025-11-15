import mongoose from 'mongoose';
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
    role: { type: String, enum: Object.values(Roles), required: true, lowercase: true },

    firstName: { type: String, trim: true },
    lastName:  { type: String, trim: true },
    name:      { type: String, trim: true },

    email:     { type: String, required: true, unique: true, lowercase: true, trim: true },
    password:  { type: String, required: true },

    studentId:   { type: String },
    staffId:     { type: String },
    companyName: { type: String },

    verified:       { type: Boolean, default: false },
    mustVerifyMail: { type: Boolean, default: false },
    blocked:        { type: Boolean, default: false },

    emailVerificationToken:   { type: String },
    emailVerificationExpires: { type: Date },
  },
  { timestamps: true }
);

userSchema.index({ role: 1 });

userSchema.virtual('displayName').get(function () {
  return this.name || [this.firstName, this.lastName].filter(Boolean).join(' ').trim();
});

export const User = mongoose.model('User', userSchema);
export default User;
