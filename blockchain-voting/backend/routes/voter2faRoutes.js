// routes/voter2faRoutes.js
import express from 'express';
const router = express.Router();
import Voter from '../models/Voter.js';
import speakeasy from 'speakeasy'

// Route to generate a Google Authenticator secret
router.post("/generate-2fa", async (req, res) => {
  const { email } = req.body;

  try {
    // Find the voter by email
    const voter = await Voter.findOne({ email });
    if (!voter) return res.status(400).json({ error: "Voter not found" });
    
    // Generate the secret using speakeasy
    const secret = speakeasy.generateSecret({ length: 10 });
    
    // Save the secret in the voter's record and mark 2FA as not verified yet
    voter.google2FASecret = secret.base32;
    voter.is2faVerified = false;
    await voter.save();
    
    // Return the secret to the frontend
    res.status(200).json({ 
      message: "2FA secret generated. Enter this secret in Google Authenticator.",
      secret: secret.base32 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Route to verify the TOTP code from Google Authenticator
router.post("/verify-2fa", async (req, res) => {
  const { email, token } = req.body;

  try {
    // Find the voter by email
    const voter = await Voter.findOne({ email });
    if (!voter) return res.status(400).json({ error: "Voter not found" });
    if (!voter.google2FASecret) {
      return res.status(400).json({ error: "2FA is not set up for this user" });
    }

    // Verify the token using speakeasy
    const verified = speakeasy.totp.verify({
      secret: voter.google2FASecret,
      encoding: "base32",
      token: token,
      window: 1 // allows slight time drift
    });

    if (verified) {
      voter.is2faVerified = true;
      await voter.save();
      return res.status(200).json({ success: true, message: "2FA verified successfully" });
    } else {
      return res.status(400).json({ error: "Invalid 2FA code" });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;