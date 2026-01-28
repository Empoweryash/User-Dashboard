import { createUser, getUserByEmail, getAllUsers, getUserById, updateUser as updateUserModel, deleteUser as deleteUserModel, resetUserPassword } from '../models/userModel.js';
import { bulkCreateUsers } from '../models/userModel.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import fs from 'fs';
import path from 'path';
import pool from '../config/db.js';

const JWT_SECRET = process.env.JWT_SECRET;

// REGISTER
export const registerUser = async (req, res) => {
  try {
    // req.body will be populated by express.json() or multer for multipart/form-data
    const { email, password, first_name, last_name, gender, city_id, state_id, country_id, zip } = req.body || {};

    if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });

    const existingUser = await getUserByEmail(email);
    if (existingUser) return res.status(400).json({ message: 'Email already registered' });

    // Debug: log incoming file and body keys + content-type header
    console.log('registerUser - content-type:', req.headers['content-type']);
    console.log('registerUser - req.file:', !!req.file, 'req.body keys:', Object.keys(req.body || {}));
    if (req.file) console.log('registerUser - file info:', { originalname: req.file.originalname, size: req.file.size, mimetype: req.file.mimetype });

    // Create user record first (password is hashed by model)
    const user = await createUser({ first_name, last_name, gender, email, password, city_id, state_id, country_id, zip });

    // If a file was uploaded, save it and update the user's profile field
    if (req.file && user && user.id) {
      try {
        // Support multiple possible upload locations; prefer existing folders, else create public/uploads
        const uploadsPublic = path.join(process.cwd(), 'server', 'public', 'uploads');
        const uploadsLegacy = path.join(process.cwd(), 'server', 'uploads');
        const uploadsDouble = path.join(process.cwd(), 'server', 'server', 'uploads');
        let uploadsDir = uploadsPublic;
        if (fs.existsSync(uploadsDouble)) uploadsDir = uploadsDouble;
        else if (fs.existsSync(uploadsPublic)) uploadsDir = uploadsPublic;
        else if (fs.existsSync(uploadsLegacy)) uploadsDir = uploadsLegacy;
        else uploadsDir = uploadsPublic;

        fs.mkdirSync(uploadsDir, { recursive: true });
        const ext = path.extname(req.file.originalname) || '.jpg';
        const filename = `${Date.now()}-${user.id}${ext}`;
        const filepath = path.join(uploadsDir, filename);
        fs.writeFileSync(filepath, req.file.buffer);
        console.log('Saved profile file to', filepath);
        // Normalize profile URL to '/uploads/filename' (static middleware will serve from available dirs)
        const profileUrl = `/uploads/${filename}`;
        await pool.query('UPDATE users SET profile_picture = $1 WHERE id = $2', [profileUrl, user.id]);
      } catch (fileErr) {
        console.error('Failed to save uploaded profile file:', fileErr);
      }
    }

    // Return fresh user record (including profile if saved)
    const fresh = await getUserByEmail(email);
    res.status(201).json({ message: 'Registration successful', user: fresh });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// LOGIN
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await getUserByEmail(email);
    if (!user) return res.status(400).json({ message: 'Incorrect email or password' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Incorrect email or password' });

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '1h' });
    res.json({ message: 'Login successful', token, user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET ALL USERS
export const listUsers = async (req, res) => {
  try {
    const users = await getAllUsers();
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET single user
export const getUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await getUserById(id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE user
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Support JSON body or multipart/form-data (fields will be in req.body)
    const { first_name, last_name, gender, city_id, state_id, country_id, zip, interests } = req.body;

    const updated = await updateUserModel(id, {
      first_name,
      last_name,
      gender,
      city_id,
      state_id,
      country_id,
      zip,
      interests,
    });

    // If profile file uploaded during update, save and update profile_picture column
    if (req.file && id) {
      try {
        const uploadsDir = path.join(process.cwd(), 'server', 'public', 'uploads');
        fs.mkdirSync(uploadsDir, { recursive: true });
        const ext = path.extname(req.file.originalname) || '.jpg';
        const filename = `${Date.now()}-${id}${ext}`;
        const filepath = path.join(uploadsDir, filename);
        fs.writeFileSync(filepath, req.file.buffer);
        const profileUrl = `/uploads/${filename}`;
        await pool.query('UPDATE users SET profile_picture = $1 WHERE id = $2', [profileUrl, id]);
      } catch (fileErr) {
        console.error('Failed to save uploaded profile file during update:', fileErr);
      }
    }

    // Return fresh user record (including updated profile_picture)
    const freshUser = await getUserById(id);
    res.json({ message: 'User updated', user: freshUser });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE user
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    await deleteUserModel(id);
    res.json({ message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// FORGOT PASSWORD
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required' });

    const user = await getUserByEmail(email);
    if (!user) return res.status(400).json({ message: 'Email not found' });

    // Generate a reset token (valid for 1 hour)
    const resetToken = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '1h' });

    // In a real application, you would send an email with the reset link
    // For demo purposes, we'll just return the token
    const resetLink = `http://localhost:3000/reset-password?token=${resetToken}`;

    res.json({ 
      message: 'Password reset link sent to your email', 
      resetLink // In production, don't return this - only send via email
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// RESET PASSWORD with token
export const resetPasswordWithToken = async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) return res.status(400).json({ message: 'Token and password are required' });

    // Verify the token
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await resetUserPassword(decoded.userId, password);

    res.json({ message: 'Password reset successful', user });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(400).json({ message: 'Reset token has expired' });
    }
    res.status(500).json({ message: error.message });
  }
};

// RESET password (admin/user resets)
export const resetPassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { password } = req.body;
    if (!password) return res.status(400).json({ message: 'Password required' });
    const user = await resetUserPassword(id, password);
    res.json({ message: 'Password reset successful', user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// BULK CREATE users
export const bulkCreateUsersController = async (req, res) => {
  try {
    // Expect JSON array in req.body.users or req.body (if array sent directly)
    const payload = Array.isArray(req.body) ? req.body : req.body.users;
    if (!payload || !Array.isArray(payload) || payload.length === 0) {
      return res.status(400).json({ message: 'No users provided for bulk insert' });
    }

    const inserted = await bulkCreateUsers(payload);
    res.status(201).json({ message: `Inserted ${inserted.length} users`, users: inserted });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
