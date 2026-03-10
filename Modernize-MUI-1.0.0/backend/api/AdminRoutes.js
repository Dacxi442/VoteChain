/* eslint-disable no-undef */
import express from 'express';
import Admin from '../models/AdminModel.js';
import jwt from 'jsonwebtoken';
import { protect } from '../middleware/authmiddleware.js';

const router = express.Router();

// Register new admin (open registration - no superadmin restrictions)
router.post('/register', async (req, res) => {
  try {
    // eslint-disable-next-line no-unused-vars
    const { username, email, password, role } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Username, Email, and Password are required' });
    }

    const adminExists = await Admin.findOne({ $and: [{ email }, { username }] });
    if (adminExists) {
      return res.status(400).json({ 
        message: 'Admin with this email or username already exists' 
      });
    }

    const admin = await Admin.create({ 
      username, 
      email, 
      password, 
      role: 'admin' 
    });

    // Respond with success and the created admin data (excluding password)
    res.status(201).json({
      _id: admin._id,
      username: admin.username,
      email: admin.email,
      role: admin.role
    });
  } catch (error) {
    console.error(error);
    
    // Handle duplicate key errors (for unique fields)
    if (error.code === 11000) {
      return res.status(400).json({ 
        message: 'Admin with this email or username already exists' 
      });
    }
    
    res.status(500).json({ message: 'Server error during registration' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    

    const admin = await Admin.findOne({ email }).select('+password');
    
    if (!admin || !(await admin.comparePassword(password))) {
      return res.status(401).json({ 
        success: false,
        message: 'Invalid credentials',
        code: 'INVALID_CREDENTIALS'
      });
    }
  

    const token = jwt.sign(
      { 
        id: admin._id,
        role: admin.role
      },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '30d' }
    );
  
    // 3. Set HTTP-only cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
    });
  
    // 4. Send response
    res.json({
      success: true,
      data: {
        _id: admin._id,
        username: admin.username,
        email: admin.email,
        role: admin.role
      }
    });
    
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: error.message,
      code: 'SERVER_ERROR'
    });
  }
});

// Logout
router.post('/logout', (req, res) => {
  res.cookie('token', '', {
    httpOnly: true,
    expires: new Date(0)
  });
  res.status(200).json({ message: 'Logged out successfully' });
});

// Get current admin profile
router.get('/profile', protect, async (req, res) => {
  const admin = await Admin.findById(req.admin._id).select('-password');
  res.json(admin);
});

// Update admin profile
router.put('/profile', protect, async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin._id);

    if (admin) {
      admin.username = req.body.username || admin.username;
      admin.email = req.body.email || admin.email;

      if (req.body.password) {
        admin.password = req.body.password;
      }

      const updatedAdmin = await admin.save();

      res.json({
        _id: updatedAdmin._id,
        username: updatedAdmin.username,
        email: updatedAdmin.email,
        role: updatedAdmin.role
      });
    } else {
      res.status(404).json({ message: 'Admin not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/', protect, async (req, res) => {
  try {
    const admins = await Admin.find({}).select('-password');
    res.json(admins);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
