// models/Election.js
import mongoose from 'mongoose';

const electionSchema = new mongoose.Schema({
  name: { type: String, required: true },       // Election title
  description: { type: String },
  startDate: { type: Date },
  endDate: { type: Date },
  candidates: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Candidate' }],
  contractAddress: { type: String },  // Smart contract address (set after deployment)
  status: { type: String, default: 'active' }, // e.g., 'active' or 'ended'
  results: { type: Object } // This can store the final results received from the smart contract.
});

export default mongoose.model('Election', electionSchema);
