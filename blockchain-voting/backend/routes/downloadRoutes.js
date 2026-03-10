import express from 'express';
import path, { dirname } from 'path';
import { fileURLToPath } from 'url';

const router = express.Router();

// Fix for __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Route: GET /api/procedures/download-procedures
router.get('/download-procedures', (req, res) => {
  const filePath = path.join(__dirname, '../pdf/voting-procedures.pdf'); // go up one level to reach pdf folder
  console.log("Resolved PDF:", filePath);

  res.download(filePath, 'voting-procedures.pdf', (err) => {
    if (err) {
      console.error('Error downloading file:', err);
      res.status(500).send('Failed to download the file.');
    }
  });
});

export default router;
