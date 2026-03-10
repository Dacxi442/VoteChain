// --- Updated candidateRoutes.js (DB-only, no blockchain calls) ---

import express from 'express';
import Candidate from '../models/Candidate.js';
import Voter from '../models/Voter.js';
import upload from '../utils/multerConfig.js';

// import { vote as voteOnChain } from '@blockchain/scripts/vote.js';

const router = express.Router();

// Get verified candidates by department (DB-only)
router.get('/department/:department', async (req, res) => {
  try {
    const department = req.params.department;
    const baseUrl = `${req.protocol}://${req.get('host')}`;

    const dbCandidates = await Candidate.find({
      department: { $regex: new RegExp(`^${department}$`, 'i') },
      isVerified: true
    }).lean();

    if (!dbCandidates.length) {
      return res.status(404).json({
        success: false,
        message: `No verified candidates found for ${department}`
      });
    }

    const categorized = { male: {}, female: {}, general: {} };

    for (const candidate of dbCandidates) {
      const pos = candidate.position ? candidate.position.trim() : "Unknown";
      const lowerPos = pos.toLowerCase();

      let categoryKey = "general";
      if (lowerPos.includes('female')) categoryKey = "female";
      else if (lowerPos.includes('male')) categoryKey = "male";

      if (!categorized[categoryKey][pos]) categorized[categoryKey][pos] = [];

      categorized[categoryKey][pos].push({
        ...candidate,
        image: formatImagePath(candidate.image)
      });
    }

    res.status(200).json({
      success: true,
      count: dbCandidates.length,
      ...categorized
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching candidates",
      error: error.message
    });
  }
});
function formatImagePath(image, req) {
  if (!image) return null;

  let relativePath = '';

  if (typeof image === 'string') relativePath = image;
  else if (typeof image === 'object' && image.path) relativePath = image.path;
  else return null;

  relativePath = relativePath.replace(/\\/g, '/'); // normalize windows slashes

  if (!relativePath.startsWith('uploads')) return null;

  const baseUrl = `${req.protocol}://${req.get('host')}`; // e.g. http://localhost:5000
  return `${baseUrl}/${relativePath}`;
}


// Get candidates by position
router.get('/position/:position', async (req, res) => {
  try {
    const candidates = await Candidate.find({ position: req.params.position });
    if (!candidates.length) {
      return res.status(404).json({ success: false, message: 'No candidates found for this position' });
    }
    res.json({ success: true, data: candidates });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});



// Get all candidates
router.get('/', async (req, res) => {
  try {
    const candidates = await Candidate.find().sort({ createdAt: -1 });
    res.json({ success: true, count: candidates.length, data: candidates });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Submit vote (includes DB update + blockchain vote call)
router.post('/', async (req, res) => {
  try {
    const { votes, voterId } = req.body;

    if (!votes || typeof votes !== 'object') {
      return res.status(400).json({ message: 'Invalid vote format' });
    }

    const voter = await Voter.findById(voterId);
    if (!voter || voter.votingStatus === 'Voted') {
      return res.status(403).json({ message: 'You have already voted or are not registered' });
    }

    const candidateIds = Object.values(votes).map(id => parseInt(id));
    const blockchainResult = await voteOnChain(candidateIds);

    if (!blockchainResult.success) {
      return res.status(500).json({ message: `Blockchain vote failed: ${blockchainResult.error}` });
    }

    voter.votes = votes;
    voter.votingStatus = 'Voted';
    voter.voteTxHash = blockchainResult.txHash;
    await voter.save();

    res.status(201).json({
      message: 'Vote submitted successfully',
      txHash: blockchainResult.txHash
    });
  } catch (error) {
    console.error('Vote submission error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Simulate vote endpoint (for testing)
router.post('/simulate', async (req, res) => {
  try {
    const { candidateIds } = req.body;

    if (!Array.isArray(candidateIds) || candidateIds.length === 0) {
      return res.status(400).json({ success: false, message: 'No candidates provided' });
    }

    for (const id of candidateIds) {
      const candidate = await Candidate.findById(id);
      if (!candidate) continue;

      candidate.votes = (candidate.votes || 0) + 1;
      await candidate.save();
    }

    return res.status(200).json({ success: true, message: 'Vote recorded successfully' });
  } catch (err) {
    console.error('Simulated vote failed:', err);
    return res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
});


router.get('/results', async (req, res) => {
  try {
    const candidates = await Candidate.find({ isVerified: true }).select('name department position votes image');

    const formatted = candidates.map((c) => ({
      ...c.toObject(),
      image: formatImagePath(c.image, req)
    }));

    // Optional: Sort by vote count
    const sorted = formatted.sort((a, b) => b.votes - a.votes);

    res.status(200).json({
      success: true,
      data: sorted
    });
  } catch (err) {
    console.error('Error fetching results:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch election results',
      error: err.message
    });
  }
});


// Get candidate by ID
router.get('/:id', async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Candidate not found' });
    }
    res.json({ success: true, data: candidate });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
