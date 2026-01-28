import express from 'express';
import cors from 'cors';
import userRoutes from './routes/userRoutes.js';
import locationRoutes from './routes/locationRoutes.js';
import dotenv from 'dotenv';
dotenv.config();
import path from 'path';

const app = express();

app.use(cors());
app.use(express.json());

// Serve uploaded profile images from /uploads. Support multiple possible upload dirs.
const uploadsPublic = path.join(process.cwd(), 'server', 'public', 'uploads');
const uploadsLegacy = path.join(process.cwd(), 'server', 'uploads');
const uploadsDouble = path.join(process.cwd(), 'server', 'server', 'uploads');
app.use('/uploads', express.static(uploadsPublic));
app.use('/uploads', express.static(uploadsLegacy));
app.use('/uploads', express.static(uploadsDouble));

// Routes
app.use('/api/users', userRoutes);
app.use('/api/locations', locationRoutes);

export default app;
