/* eslint-disable no-unused-vars */
/* eslint-disable no-undef */
import dotenv from 'dotenv';
dotenv.config();
import cookieParser from 'cookie-parser';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);


const app = express();
// eslint-disable-next-line no-undef
const port = process.env.PORT || 5001;

// Enhanced CORS configuration
app.use(cors({
  origin: ['http://localhost:5173' , 'http://localhost:5174'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'], // Add OPTIONS
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'X-Requested-With']
}));
// Middleware
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// MongoDB Connection
// eslint-disable-next-line no-undef
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB Connected for Admin Panel'))
  .catch((err) => console.error('❌ MongoDB Connection Error:', err));

// Import Routes using ES module syntax (include the file extension)
import ElectionRoutes from './api/ElectionRoutes.js';
import AdminRoutes from './api/AdminRoutes.js';
import CandidateRoutes from './api/CandidateRoutes.js';
import VoterRoutes from './api/VoterRoutes.js';
import voterREGRoutes from './api/VoterREGRoutes.js';

// Use Routes
app.use('/api/admin', AdminRoutes); // Admin login, register
app.use('/api/election', ElectionRoutes); // Start/End election
app.use('/api/candidates', CandidateRoutes); // Manage candidates
app.use('/api/voters', VoterRoutes); // Verify voters
app.use('/api/voterReg', voterREGRoutes); // voter registration

// Default route
app.get('/', (req, res) => {
  res.send('Welcome to the Admin Panel Backend API');
});

// Catch 404 and forward to error handler
// Health Check Endpoint
app.get('/api/health', (req, res) => {
    res.status(200).json({
      status: 'healthy',
      timestamp: new Date().toISOString()
    });
  });
  
  // 404 Handler
  app.use((req, res, next) => {
    res.status(404).json({
      success: false,
      message: `Route not found`
    });
  });
  
  // Error Handler
  app.use((err, req, res, next) => {
    console.error('🔥 Server Error:', err.stack);
    res.status(500).json({
      success: false,
      message: 'Internal Server Error',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  });
  
  app.listen(port, () => {
    console.log(`🚀 Admin Panel Server running on port ${port}`);
    console.log(`➡️ Try these endpoints:
    - GET    http://localhost:${port}/api/health
    - POST   http://localhost:${port}/api/admin/login
    - POST   http://localhost:${port}/api/admin/register`);
  });