
import express from 'express';
import Voter from '../models/voterREGmodel.js';

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { name,registrationNumber,contact,department,email } = req.body;

    if (!name || !registrationNumber || !contact || !email || !department) {
      return res.status(400).json({ error: 'Please fill all required fields' });
    }

    const existing = await Voter.findOne({ $or: [{ email },{ contact }, { registrationNumber }] });
    if (existing) {
      return res.status(400).json({ error: 'Email, contact or Registration Number already exists' });
    }

    const newVoter = new Voter({
      name,
      registrationNumber,
      contact: contact,
      department: department,
      email
    });

    await newVoter.save();

    res.status(201).json({ message: 'Voter registered successfully' });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Server error during registration' });
  }
});

export default router;