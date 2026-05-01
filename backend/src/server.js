import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { errorHandler } from './middlewares/errorHandler.js';
import connectDB from './config/db.js';

// 1. IMPORT YOUR NEW ROUTES HERE
import problemRoutes from './routes/problemRoutes.js'; 

dotenv.config();
connectDB();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json()); 

// 2. MOUNT THE ROUTER HERE
// Every request starting with /api/v1/problems goes to problemRoutes
app.use('/api/v1/problems', problemRoutes);

// Health Check
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({ success: true, message: "Server is breathing." });
});



// Global Error Handler
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 SnarkySolver Backend running on port ${PORT}`);
});