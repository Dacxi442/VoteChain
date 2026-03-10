// routes/electionRoutes.js
import express from 'express';
const router = express.Router();
import Election from '../models/election.js';

// Create a new election
router.post('/create', async (req, res) => {
  const { name, description, startDate, endDate, candidateIds } = req.body;
  try {
    // Optionally, validate candidateIds (an array of candidate ObjectIDs)
    const newElection = new Election({
      name,
      description,
      startDate,
      endDate,
      candidates: candidateIds,
      status: 'active'
    });
    await newElection.save();
    // At this point, you could deploy a smart contract and save its address.
    // newElection.contractAddress = deployedContractAddress;
    // await newElection.save();
    res.status(201).json({ message: 'Election created successfully!', election: newElection });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update an election (e.g., manage candidates, update details)
router.put('/:id', async (req, res) => {
  try {
    const election = await Election.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!election) {
      return res.status(404).json({ message: 'Election not found' });
    }
    res.json({ message: 'Election updated successfully!', election });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// End an election (set status to 'ended', trigger smart contract vote tally)
router.post('/:id/end', async (req, res) => {
  try {
    const election = await Election.findById(req.params.id);
    if (!election) {
      return res.status(404).json({ message: 'Election not found' });
    }
    // Here you can integrate with your smart contract to tally votes.
    // After tallying, update the election's status and store results.
    election.status = 'ended';
    // election.results = { ...finalResultsFromContract };
    await election.save();
    res.json({ message: 'Election ended successfully!', election });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get details of an election (with candidates populated)
router.get('/:id', async (req, res) => {
  try {
    const election = await Election.findById(req.params.id).populate('candidates');
    if (!election) {
      return res.status(404).json({ message: 'Election not found' });
    }
    res.json(election);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;