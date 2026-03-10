// models/Election.js
import mongoose from 'mongoose';

const ElectionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    startTime: { type: String, required: true }, // e.g., "09:00"
    endTime: { type: String, required: true },   // e.g., "17:00"
    contractAddress: { type: String },
    status: { type: String, enum: ['upcoming', 'active', 'ended'], default: 'upcoming' },
    // actions: [{ type: String }] // For actions like "create", "update", etc.
  },
  { timestamps: true }
);

export default mongoose.model('Election', ElectionSchema);
