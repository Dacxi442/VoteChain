import express from 'express';
import Candidate from '../models/CandidateModel.js';
import upload from '../utils/multerConfig.js';

const router = express.Router();

// Get all candidates
router.get('/', async (req, res) => {
    try {
        const candidates = await Candidate.find().sort({ createdAt: -1 });
        res.json({
            success: true,
            count: candidates.length,
            data: candidates
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

router.get('/stats', async (req, res) => {
  try {
    const total = await Candidate.countDocuments();
    const departments = await Candidate.distinct('department');

    res.json({ total, departments });
  } catch (error) {
    console.error('Error fetching candidate data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single candidate
router.get('/:id', async (req, res) => {
    try {
        const candidate = await Candidate.findById(req.params.id);
        if (!candidate) {
            return res.status(404).json({
                success: false,
                message: 'Candidate not found'
            });
        }
        res.json({
            success: true,
            data: candidate
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});



// Create candidate with image upload
router.post('/', upload.single('image'), async (req, res) => {
    try {
        const { name, position, registrationNumber, department } = req.body;

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Candidate image is required'
            });
        }

        const newCandidate = new Candidate({
            name,
            position,
            registrationNumber,
            department,
            image: {
                filename: req.file.filename,
                path: `/uploads/${req.file.filename}`,
                originalName: req.file.originalname,
                size: req.file.size
            }
        });

        await newCandidate.save();

        res.status(201).json({
            success: true,
            data: newCandidate
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Update candidate with image
router.put('/:id', upload.single('image'), async (req, res) => {
    try {
        const candidate = await Candidate.findById(req.params.id);
        if (!candidate) {
            return res.status(404).json({
                success: false,
                message: 'Candidate not found'
            });
        }

        // Update fields
        candidate.name = req.body.name || candidate.name;
        candidate.position = req.body.position || candidate.position;
        candidate.registrationNumber = req.body.registrationNumber || candidate.registrationNumber;
        candidate.department = req.body.department || candidate.department;

        // Update image if new file uploaded
        if (req.file) {
            candidate.image = {
                filename: req.file.filename,
                path: `/uploads/${req.file.filename}`,
                originalName: req.file.originalname,
                size: req.file.size
            };
        }

        await candidate.save();
        
        res.json({
            success: true,
            data: candidate
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// Delete candidate
router.delete('/:id', async (req, res) => {
    try {
        const candidate = await Candidate.findByIdAndDelete(req.params.id);
        if (!candidate) {
            return res.status(404).json({
                success: false,
                message: 'Candidate not found'
            });
        }
        res.json({
            success: true,
            data: {}
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Verify candidate
router.patch('/:id/verify', async (req, res) => {
    try {
        const { isVerified } = req.body;
        
        if (typeof isVerified !== 'boolean') {
            return res.status(400).json({ 
                success: false,
                message: 'Invalid verification status' 
            });
        }

        const candidate = await Candidate.findByIdAndUpdate(
            req.params.id,
            { isVerified },
            { new: true, runValidators: true }
        );

        if (!candidate) {
            return res.status(404).json({ 
                success: false,
                message: 'Candidate not found' 
            });
        }

        res.status(200).json({
            success: true,
            message: `Candidate ${isVerified ? 'verified' : 'unverified'} successfully`,
            data: candidate
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

router.patch('/:id/blockchain', async (req, res) => {
  const { id } = req.params;
  // Now correctly destructure blockchainId from the request body
  const { blockchainId, blockchainTx } = req.body;

  try {
    console.log(`[Backend] Received PATCH /${id}/blockchain: blockchainId=${blockchainId}, blockchainTx=${blockchainTx}`);

    // Construct the update object dynamically
    const updateFields = {};
    if (blockchainId !== undefined) { // Check for undefined, allowing null to be set
      updateFields.blockchainId = blockchainId;
    }
    if (blockchainTx !== undefined) {
      updateFields.blockchainTx = blockchainTx;
    }
    // Note: isVerified is usually updated by the /:id/verify route,
    // but if it's sent here and makes sense to update, you could include it.
    // For our design, updateVerification handles the overall isVerified flag.

    const updated = await Candidate.findByIdAndUpdate(
      id,
      updateFields, // Use the dynamically constructed update object
      { new: true, runValidators: true } // runValidators ensures your model's schema validations run
    );

    if (!updated) {
      console.warn(`[Backend] Candidate with ID ${id} not found for blockchain update.`);
      return res.status(404).json({
        success: false, // Adding success flag for consistency
        message: 'Candidate not found'
      });
    }

    console.log(`[Backend] Candidate ${id} updated with blockchain info: ${JSON.stringify(updated.toObject())}`);
    res.json({
      success: true, // Adding success flag for consistency
      data: updated
    });
  } catch (err) {
    console.error('[Backend ERROR] Updating candidate with blockchain info:', err);
    res.status(500).json({
      success: false, // Adding success flag for consistency
      message: `Server error updating blockchain status: ${err.message}` // More descriptive error
    });
  }
});
  

export default router;