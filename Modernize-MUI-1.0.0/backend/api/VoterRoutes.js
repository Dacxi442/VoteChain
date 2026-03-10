import express from 'express';
import Voter from '../models/VoterModels.js';
import { getContract } from "../../../Blockchain/scripts/vote.js";

const router = express.Router();

// Get all voters (for admin dashboard)
router.get('/', async (req, res) => {
  try {
    const voters = await Voter.find().sort({ createdAt: -1 }); 
    res.status(200).json(voters);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

//for statistics overview
router.get('/stats', async (req, res) => {
  try {
    const [total, verified] = await Promise.all([
      Voter.estimatedDocumentCount(),
      Voter.countDocuments({ isVerified: true })
    ]);

    const unverified = Math.max(total - verified, 0);

    return res.status(200).json({
      success: true,
      stats: {
        total,
        verified,
        unverified
      }
    });
  } catch (error) {
    console.error('Voter stats error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch voter statistics',
      error: error?.message || 'Unknown error'
    });
  }
});



// Get single voter by ID
router.get('/:id', async (req, res) => {
  try {
    const voter = await Voter.findById(req.params.id);
    if (!voter) {
      return res.status(404).json({ message: 'Voter not found' });
    }
    res.status(200).json(voter);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add new route for blockchain verification
router.patch('/:id/blockchain-verify', async (req, res) => {
  try {
    const { isVerified } = req.body;
    const voter = await Voter.findById(req.params.id);

    if (!voter) {
      return res.status(404).json({ 
        success: false,
        errorType: 'VOTER_NOT_FOUND',
        message: 'Voter not found' 
      });
    }

    if (!voter.walletAddress) {
      return res.status(400).json({
        success: false,
        errorType: 'NO_WALLET_ADDRESS',
        message: 'Voter has no wallet address'
      });
    }

    // Verify on blockchain
    const contract = getContract();
    const tx = await contract[isVerified ? 'verifyVoter' : 'unverifyVoter'](
      voter.walletAddress
    );
    const receipt = await tx.wait();

    // Update database only after blockchain success
    voter.isVerified = isVerified;
    voter.blockchainVerification = {
      txHash: receipt.transactionHash,
      verifiedAt: new Date()
    };
    await voter.save();

    res.json({
      success: true,
      message: `Voter ${isVerified ? 'verified' : 'unverified'} on blockchain`,
      txHash: receipt.transactionHash
    });

  } catch (error) {
    console.error('Blockchain verification error:', error);
    res.status(500).json({
      success: false,
      errorType: 'BLOCKCHAIN_ERROR',
      message: error.reason || 'Blockchain verification failed'
    });
  }
});

// Update existing verify route
router.patch('/:id/verify', async (req, res) => {
  try {
    const { isVerified } = req.body;
    const voter = await Voter.findById(req.params.id);

    if (!voter) {
      return res.status(404).json({
        success: false,
        errorType: 'VOTER_NOT_FOUND',
        message: 'Voter not found'
      });
    }

    // ⛔ Prevent backend verification if blockchain not verified
    if (isVerified && voter.walletAddress) {
      const contract = getContract();

      let onChainStatus;
      try {
        const [registered, verified] = await contract.getVoterStatus(voter.walletAddress);
        onChainStatus = { registered, verified };
      } catch (err) {
        console.error("Error reading blockchain voter status:", err);
        return res.status(500).json({
          success: false,
          errorType: 'BLOCKCHAIN_STATUS_ERROR',
          message: 'Could not fetch voter status from blockchain'
        });
      }

      if (!onChainStatus.verified) {
        return res.status(400).json({
          success: false,
          errorType: 'BLOCKCHAIN_UNVERIFIED',
          message: 'Voter not verified on blockchain'
        });
      }
    }

    // ✅ Update DB after contract state is confirmed
    voter.isVerified = isVerified;
    await voter.save();

    res.json({
      success: true,
      message: `Voter ${isVerified ? 'verified' : 'unverified'} successfully`,
      data: { voter }
    });

  } catch (error) {
    console.error('Verification error:', error);
    res.status(500).json({
      success: false,
      errorType: 'SERVER_ERROR',
      message: error.message
    });
  }
});

// Delete voter (admin only)
router.delete('/:id', async (req, res) => {
  try {
    const voter = await Voter.findByIdAndDelete(req.params.id);
    if (!voter) {
      return res.status(404).json({ message: 'Voter not found' });
    }
    res.status(200).json({ message: 'Voter deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Search voters (by name, registration number, or email)
router.get('/search/:query', async (req, res) => {
  try {
    const query = req.params.query;
    const voters = await Voter.find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { registrationNumber: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } }
      ]
    });
    res.status(200).json(voters);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;