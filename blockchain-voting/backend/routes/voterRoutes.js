/* eslint-disable no-undef */
/* eslint-disable no-unused-vars */
import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import auth from '../middleware/auth.js';
import Voter from '../models/Voter.js';
import upload from '../utils/multerConfig.js';
import sanitizeHtml from 'sanitize-html';
import { body, validationResult } from 'express-validator';



const router = express.Router();

// ==============================
// VOTER REGISTRATION ROUTE
// ==============================

// Registration route with validation and sanitization
router.post('/register', async (req, res) => {
  try {
    const {
      name,
      registrationNumber,
      contact,
      department,
      email,
      password,
      walletAddress,
    } = req.body;

    // Minimal required fields check
    if (!name || !registrationNumber || !email || !password) {
      return res.status(400).json({ error: 'Please fill all required fields' });
    }

    // Check if email or reg number already exists (optional)
    const existing = await Voter.findOne({ $or: [{ email }, { registrationNumber }] });
    if (existing) {
      return res.status(400).json({ error: 'Email or Registration Number already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const newVoter = new Voter({
      name,
      registrationNumber,
      contact: contact || "",
      department: department || "General",
      email,
      password: hashedPassword,
      walletAddress: walletAddress || "",
      verified: false,
      hasVoted: false,
    });

    await newVoter.save();

    res.status(201).json({ message: 'Voter registered successfully' });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Server error during registration' });
  }
});



// ==============================
// VOTER LOGIN ROUTE
// ==============================
router.post("/login", async (req, res) => {
  console.log("POST /voters/login route hit", req.body);
  const { email, password, walletAddress } = req.body;

  try {
    // Find voter by email
    const voter = await Voter.findOne({ email });
    if (!voter) return res.status(400).json({ msg: "User not found" });

    // If walletAddress is provided, verify it matches the voter's walletAddress
    if (walletAddress && voter.walletAddress !== walletAddress) {
      return res.status(401).json({ msg: "Invalid wallet address" });
    }

    // Compare provided password with stored hashed password
    const isMatch = await bcrypt.compare(password, voter.password);
    if (!isMatch) return res.status(400).json({ msg: "Invalid credentials" });

    // Generate JWT with 24-hour expiration
    const token = jwt.sign({ id: voter._id }, process.env.JWT_SECRET, { expiresIn: "24h" });

    // Return token and voter details
    res.json({
      token,
      user: {
        name: voter.name,
        registrationNumber: voter.registrationNumber,
        email: voter.email,
        contact: voter.contact,
        walletAddress: voter.walletAddress,
        department: voter.department,
        isVerified: voter.isVerified,
        profileImage: voter.profileImage,
        votingStatus: voter.votingStatus || "Not Voted",
      }
    });
  } catch (error) {
    res.status(500).json({ msg: "Server error" });
  }
});

// ==============================
// GET VOTER PROFILE (Protected)
// ==============================
router.get("/profile", auth, async (req, res) => {
  try {
    const voter = await Voter.findById(req.user.id).select("-password");
    if (!voter) {
      return res.status(404).json({ 
        success: false,
        message: 'Voter not found',
        data: null 
      });
    }

    // Standardized successful response
    res.status(200).json({
      success: true,
      message: 'Profile retrieved successfully',
      data: {
        user: {  // Wrap in 'user' object to match frontend expectations
          id: voter._id,
          name: voter.name,
          registrationNumber: voter.registrationNumber,
          email: voter.email,
          contact: voter.contact,
          walletAddress: voter.walletAddress,
          department: voter.department,
          isVerified: voter.isVerified,
          profileImage: voter.profileImage,
          votingStatus: voter.votingStatus || "Not Voted"
        }
      }
    });
  } catch (error) {
    console.error('Error getting voter profile:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      data: null
    });
  }
});



router.get("/dashboard", auth, async (req, res) => {
  try {
    // Retrieve voter data for dashboard (excluding password)
    const voter = await Voter.findById(req.user.id).select("-password");
    if (!voter) return res.status(404).json({ msg: "User not found" });
    res.json({
      hasVoted: voter.votingStatus === "Voted",
      walletAddress: voter.walletAddress,
      // Fallback election details for demonstration
      electionTitle: "Student Council Elections 2025",
      electionStatus: "Active",
      remainingTime: 9000
    });
  } catch (err) {
    console.error("Dashboard error:", err.message);
    res.status(500).json({ msg: "Internal server error" });
  }
});


router.get("/results", auth, async (req, res) => {
  try {
    // Retrieve voter data (excluding password)
    const voter = await Voter.findById(req.user.id).select("-password");
    if (!voter) return res.status(404).json({ msg: "User not found" });
    res.json({ msg: "Results endpoint under construction", voter });
  } catch (err) {
    console.error("Results page error:", err.message);
    res.status(500).json({ msg: "Internal server error" });
  }
});

// ==============================
// VOTER LOGOUT (Handled on frontend)
// ==============================
router.post("/logout", auth, async (req, res) => {
  try {
    res.json({ msg: "Logged out successfully" });
  } catch (err) {
    console.error("Logout error:", err.message);
    res.status(500).json({ msg: "Server error" });
  }
});

// ==============================
// VOTER VERIFICATION ROUTES
// ==============================

// Verify voter code
router.post("/verify-code", async (req, res) => {
  const { email, code } = req.body;
  try {
    const voter = await Voter.findOne({ email });
    if (!voter) return res.status(400).json({ msg: "User not found" });
    if (voter.isVerified) return res.status(400).json({ msg: "User already verified" });

    if (voter.verificationCode !== code) {
      return res.status(400).json({ msg: "Invalid verification code" });
    }
    if (new Date() > voter.verificationExpires) {
      return res.status(400).json({ msg: "Verification code expired" });
    }

    // Update verification status
    voter.isVerified = true;
    voter.verificationCode = null;
    voter.verificationExpires = null;
    await voter.save();
    res.json({ msg: "Email verified successfully!" });
  } catch (error) {
    res.status(500).json({ msg: "Server error" });
  }
});

// Resend verification code to voter
router.post("/resend-code", async (req, res) => {
  const { email } = req.body;
  try {
    const voter = await Voter.findOne({ email });
    if (!voter) return res.status(400).json({ msg: "User not found" });
    if (voter.isVerified) return res.status(400).json({ msg: "User already verified" });

    // Generate new verification code and expiration time
    const verificationCode = generateCode(); // Make sure generateCode() is defined if used
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    voter.verificationCode = verificationCode;
    voter.verificationExpires = expiresAt;
    await voter.save();
    res.json({ msg: "New verification code sent. Check your email." });
  } catch (error) {
    res.status(500).json({ msg: "Server error" });
  }
});


router.get("/", async (req, res) => {
  try {
    const voters = await Voter.find();
    res.json(voters);
  } catch (error) {
    res.status(500).json({ msg: "Server error" });
  }
});

// Record a ballot
// router.post('/votes', auth, async (req, res) => {
//   const { votes } = req.body;

//   if (!votes || typeof votes !== 'object') {
//     return res.status(400).json({ success: false, msg: 'Invalid vote data' });
//   }

//   try {
//     const voter = await Voter.findById(req.user.id);
//     if (!voter) {
//       return res.status(404).json({ success: false, msg: 'Voter not found' });
//     }

//     if (voter.votingStatus === 'Voted') {
//       return res.status(403).json({ success: false, msg: 'You have already voted' });
//     }

//     // Optional: Save vote data in the voter document
//     voter.votes = votes; // Add a "votes" field to your Voter schema if not already present
//     voter.votingStatus = 'Voted';

//     await voter.save();

//     // TODO: Optionally send votes to the blockchain
//     // await blockchainService.submitVotes(voter._id, votes);

//     res.status(201).json({
//       success: true,
//       msg: 'Votes recorded successfully',
//       votingStatus: voter.votingStatus,
//     });
//   } catch (err) {
//     console.error('Vote error:', err);
//     res.status(500).json({ success: false, msg: 'Server error' });
//   }
// });


// Record blockchain-verified vote (NEW - MAIN ENTRY POINT)
router.post('/submit-vote', auth, async (req, res) => {
  try {
    const { candidateIds } = req.body;
    const voter = await Voter.findById(req.user.id);

    // Validation checks
    if (!voter) {
      return res.status(404).json({ 
        success: false,
        errorType: 'VOTER_NOT_FOUND',
        message: 'Voter not found' 
      });
    }

    if (voter.votingStatus === 'Voted') {
      return res.status(400).json({
        success: false,
        errorType: 'ALREADY_VOTED',
        message: 'Already voted'
      });
    }

    if (!voter.isVerified) {
      return res.status(403).json({
        success: false,
        errorType: 'NOT_VERIFIED',
        message: 'Complete verification first'
      });
    }

    // 1. First submit to blockchain (via frontend)
    // Frontend will call contract.voteForMultipleCandidates()
    // and get txHash before calling this endpoint

    // 2. Then record in backend
    voter.votes = candidateIds.reduce((acc, id, index) => {
      const position = ['male', 'female', 'general'][index];
      acc[position] = id;
      return acc;
    }, {});

    voter.blockchainVotes = {
      txHash: req.body.txHash,
      candidateIds,
      votedAt: new Date()
    };
    voter.votingStatus = 'Voted';
    
    await voter.save();

    res.json({
      success: true,
      message: 'Vote recorded on blockchain and backend',
      txHash: req.body.txHash
    });

  } catch (error) {
    console.error('Vote submission error:', error);
    
    // Specific error for duplicate TX hash
    if (error.message.includes('duplicate key')) {
      return res.status(409).json({
        success: false,
        errorType: 'DUPLICATE_TX',
        message: 'This transaction was already recorded'
      });
    }

    res.status(500).json({
      success: false,
      errorType: 'SERVER_ERROR',
      message: 'Vote recording failed',
      error: error.message
    });
  }
});

// Legacy endpoint (keep for compatibility)
router.post('/votes', auth, async (req, res) => {
  return res.status(410).json({
    success: false,
    errorType: 'DEPRECATED_ENDPOINT',
    message: 'Use /submit-vote instead'
  });
});

router.post('/simulate', async (req, res) => {
    try {
        const { candidateIds } = req.body;
        if (!candidateIds || !Array.isArray(candidateIds)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Invalid candidateIds format.' 
            });
        }

        const updatedCandidates = [];

        for (const id of candidateIds) {
            const candidate = await Candidate.findById(id);
            if (!candidate) continue;

            candidate.votes = (candidate.votes || 0) + 1;
            await candidate.save();
            updatedCandidates.push(candidate);
        }

        res.status(200).json({ 
            success: true, 
            message: 'Votes recorded successfully', 
            data: updatedCandidates 
        });
    } catch (error) {
        console.error('[Simulate Vote Error]', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error while simulating vote' 
        });
    }
});
export default router;
