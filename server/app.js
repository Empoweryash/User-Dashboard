import express from 'express';
import cors from 'cors';
import userRoutes from './routes/userRoutes.js';
import locationRoutes from './routes/locationRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import dotenv from 'dotenv';
dotenv.config();
import path from 'path';

const app = express();

app.use(cors());
// Increase payload limit for bulk uploads (10MB)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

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
app.use('/api/admin', adminRoutes);

export default app;
