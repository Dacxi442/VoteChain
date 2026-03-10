import mongoose from "mongoose";

const voterSchema = new mongoose.Schema({
  name: { type: String, required: true },
  registrationNumber: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  contact: { type: String, required: true, unique: true },
  walletAddress: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // Should be hashed before saving
  department: { type: String, required: true },
  isVerified: { type: Boolean, default: false }, // Verified voter status

  // New fields for Profile UI
  profileImage: {
    filename: String,
    path: String,
    originalName: String,
    size: Number
}, 

  address: { type: String, default: "" }, // Optional user address
  votingStatus: { type: String, default: "Not Voted" }, // Can be "Voted" or "Not Voted"
  
  // Optional 2FA fields (uncomment if needed in the future)
  // google2FASecret: { type: String, default: null },
  // is2faVerified: { type: Boolean, default: false },

  createdAt: { type: Date, default: Date.now } // Automatically stores registration date
},{
  timestamps: true
});

export default mongoose.model("Voter", voterSchema);
