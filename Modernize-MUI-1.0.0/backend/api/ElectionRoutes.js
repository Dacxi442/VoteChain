/* eslint-disable no-undef */
import express from 'express';
import Election from '../models/ElectionModel.js';
import Voter from '../models/VoterModels.js';
import { getContract } from '../../../Blockchain/utils/contractInstance.js';


const router = express.Router();
router.post('/', async (req, res) => {
  try {
    const {
      name,description, startDate, endDate,startTime,endTime, contractAddress, status, actions
    } = req.body;
    
    const newElection = new Election({
      name,description,startDate,endDate,startTime,endTime,contractAddress,status,actions
    });

    const savedElection = await newElection.save();
    res.status(201).json(savedElection);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error creating election', error: error.message });
  }
});


router.get('/', async (req, res) => {
  try {
    const elections = await Election.find();
    res.status(200).json(elections);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error retrieving elections', error: error.message });
  }
});

router.get('/stats', async (req, res) => {
  try {
    const totalVoters = await Voter.estimatedDocumentCount();
    // Count voters who have voted
    const voted = await Voter.countDocuments({ votingStatus: "Voted" });

    // Count voters who have not voted
    const notVoted = Math.max(totalVoters - voted, 0);

    return res.status(200).json({
      success: true,
      stats: {
        voted,
        notVoted,
        total: totalVoters
      }
    });
  } catch (error) {
    console.error('Election stats error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch election statistics',
      error: error?.message || 'Unknown error'
    });
  }
});


// Get a single election by ID
router.get('/:id', async (req, res) => {
  try {
    const election = await Election.findById(req.params.id);
    if (!election) return res.status(404).json({ message: 'Election not found' });
    res.status(200).json(election);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error retrieving election', error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const updatedElection = await Election.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );
    if (!updatedElection) return res.status(404).json({ message: 'Election not found' });
    res.status(200).json(updatedElection);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error updating election', error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const deletedElection = await Election.findByIdAndDelete(req.params.id);
    if (!deletedElection) return res.status(404).json({ message: 'Election not found' });
    res.status(200).json({ message: 'Election deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error deleting election', error: error.message });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const updatedElection = await Election.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!updatedElection) {
      return res.status(404).json({ message: 'Election not found' });
    }
    res.status(200).json(updatedElection);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error patching election', error: error.message });
  }
});

// START ELECTION
router.post('/:id/start', async (req, res) => {
  try {
    const election = await Election.findById(req.params.id);
    if (!election) return res.status(404).json({ message: 'Election not found' });

    const contract = await getContract();

    const startTimestamp = Math.floor(new Date(`${election.startDate}T${election.startTime}`).getTime() / 1000);
    const endTimestamp = Math.floor(new Date(`${election.endDate}T${election.endTime}`).getTime() / 1000);

    const tx = await contract.startElection(startTimestamp, endTimestamp);
    await tx.wait();

    election.status = 'ongoing';
    await election.save();

    res.status(200).json({ message: 'Election started successfully on-chain and in DB' });
  } catch (error) {
    console.error('Start election error:', error);
    res.status(500).json({ message: 'Failed to start election', error: error.message });
  }
});

// END ELECTION
router.post('/:id/end', async (req, res) => {
  try {
    const election = await Election.findById(req.params.id);
    if (!election) return res.status(404).json({ message: 'Election not found' });

    const contract = await getContract();

    const tx = await contract.endElection();
    await tx.wait();

    election.status = 'ended';
    await election.save();

    res.status(200).json({ message: 'Election ended successfully on-chain and in DB' });
  } catch (error) {
    console.error('End election error:', error);
    res.status(500).json({ message: 'Failed to end election', error: error.message });
  }
});


export default router;
