import mongoose from "mongoose";


const voterSchema = new mongoose.Schema({
  name: { type: String, required: true },
  registrationNumber: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  contact: { type: String, required: true, unique: true },
  walletAddress: { type: String, required: true, unique: true },
  department: { type: String, required: true },
  isVerified: { type: Boolean, default: false },
  blockchainVerification: { txHash: String, verifiedAt: Date },
  votingStatus: { type: String, default: "Not Voted" }, // Can be "Voted" or "Not Voted"

},
{
    timestamps: true
}
);

export default mongoose.model("Voters", voterSchema);
