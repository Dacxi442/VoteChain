/* eslint-disable no-undef */
/* eslint-disable no-unused-vars */
import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);


const app = express();
const port = process.env.PORT || 5000;

// Middleware

app.use(cors({ origin: ['http://localhost:5173' , 'http://localhost:5174'], credentials: true }));
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/pdf", express.static(path.join(__dirname, "pdf")));



// Connect to MongoDB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB Connected'))
  .catch((err) => console.error('❌ MongoDB Connection Error:', err));

import voterRoutes from './routes/voterRoutes.js';
import candidateRoutes from './routes/candidateRoutes.js';
import electionRoutes from './routes/electionRoutes.js';
import downloadRoutes from './routes/downloadRoutes.js';
import { error } from 'console';
// import voter2faRoutes from './routes/voter2faRoutes.js';

// Use Routes
app.use('/api/voters', voterRoutes);
app.use('/api/candidates', candidateRoutes);
app.use('/api/elections', electionRoutes);
app.use('/api/procedures', downloadRoutes);

// app.use('/api/uploads', express.static('uploads'));

// Default route
app.get('/', (req, res) => {
  res.send('Welcome to the Blockchain Election Backend API');
});

// Catch 404 and forward to error handler
app.use((req, res, next) => {
  const error = new Error('Not Found');
  error.status = 404;
  next(error);
});

// Centralized Error Handling Middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

// Start Server
app.listen(port, () => {
  console.log(`🚀 Server is running on port ${port}`);
});
