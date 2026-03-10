import mongoose from "mongoose";

const CandidateSchema = new mongoose.Schema({
    name: { 
        type: String, 
        required: [true]
    },
    position: {
        type: String,
        required: true
    },
    registrationNumber: {
        type: String, 
        required: [true],
        unique: true
    },
    department: {
        type: String,
        required: [true]
    },
    image: {
        filename: String,
        path: String,
        originalName: String,
        size: Number
    },
    votes: {
        type: Number,
        default: 0
    },
    isVerified: {
        type: Boolean, 
        default: false
    },
    blockchainId: {
        type: Number,
        unique: true,
        index: true,
        sparse: true
    },
    blockchainTx: {
  type: String
}
}, {
    timestamps: true
});

export default mongoose.model('Candidate', CandidateSchema);
