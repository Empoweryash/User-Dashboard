import { createUser, getUserByEmail, getAllUsers, getUserById, updateUser as updateUserModel, deleteUser as deleteUserModel, resetUserPassword, getUserCount, setUserRole, getUsersPaginated } from '../models/userModel.js';
import { bulkCreateUsers } from '../models/userModel.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import fs from 'fs';
import path from 'path';
import pool from '../config/db.js';
import { Readable } from 'stream';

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

    // If this is the first user in system, promote to Admin
    try {
      const count = await getUserCount();
      if (count === 1) {
        await setUserRole(user.id, 'Admin');
      }
    } catch (roleErr) {
      console.warn('Could not set initial admin role:', roleErr.message);
    }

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

    // Update last_login timestamp
    try {
      await pool.query('UPDATE users SET last_login = NOW() WHERE id = $1', [user.id]);
      user.last_login = new Date(); // Update the user object to include the new timestamp
    } catch (updateErr) {
      console.warn('Failed to update last_login:', updateErr.message);
      // Don't fail login if timestamp update fails
    }

    const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '1h' });
    res.json({ message: 'Login successful', token, user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET ALL USERS WITH SERVER-SIDE PAGINATION, SEARCH, SORT, AND FILTERS
export const listUsers = async (req, res) => {
  try {
    const {
      page = 1,
      pageSize = 10,
      search = null,
      sortBy = 'id',
      sortOrder = 'ASC',
      filterState = null,
      filterGender = null,
      filterRole = null
    } = req.query;

    // Validate and parse numeric values
    const parsedPage = Math.max(1, parseInt(page) || 1);
    const parsedPageSize = Math.min(50, Math.max(1, parseInt(pageSize) || 10)); // Max 50 per page
    const parsedFilterState = filterState ? parseInt(filterState) : null;

    // Get paginated results
    const result = await getUsersPaginated({
      page: parsedPage,
      pageSize: parsedPageSize,
      search: search || null,
      sortBy: sortBy || 'id',
      sortOrder: sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC',
      filterState: parsedFilterState,
      filterGender: filterGender || null,
      filterRole: filterRole || null
    });

    // Extract total count from first row (all rows have same total_count)
    const totalCount = result.length > 0 ? parseInt(result[0].total_count) : 0;
    const totalPages = Math.ceil(totalCount / parsedPageSize);

    // Return response with pagination metadata
    res.json({
      users: result,
      pagination: {
        page: parsedPage,
        pageSize: parsedPageSize,
        totalCount: totalCount,
        totalPages: totalPages
      }
    });
  } catch (error) {
    console.error('Error in listUsers:', error);
    res.status(500).json({ message: error.message });
  }
};

// GET single user
export const getUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await getUserById(id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    // Only admin or the user themself can view
    if (req.user.id !== Number(id) && req.user.role !== 'Admin') return res.status(403).json({ message: 'Forbidden' });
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

    // Only admin or owner may update
    if (req.user.id !== Number(id) && req.user.role !== 'Admin') return res.status(403).json({ message: 'Forbidden' });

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
    // Only admins can delete users
    if (req.user.role !== 'Admin') return res.status(403).json({ message: 'Forbidden' });
    await deleteUserModel(id);
    // Audit log
    try {
      const auditDir = path.join(process.cwd(), 'server', 'logs');
      fs.mkdirSync(auditDir, { recursive: true });
      const auditFile = path.join(auditDir, 'audit.log');
      fs.appendFileSync(auditFile, `${new Date().toISOString()} - User ${req.user.email} (id=${req.user.id}) deleted user id=${id}\n`);
    } catch (logErr) {
      console.warn('Failed to write audit log:', logErr.message);
    }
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
    // Allow user to reset their own password or admins to reset others
    if (req.user.id !== Number(id) && req.user.role !== 'Admin') return res.status(403).json({ message: 'Forbidden' });
    const user = await resetUserPassword(id, password);

    try {
      const auditDir = path.join(process.cwd(), 'server', 'logs');
      fs.mkdirSync(auditDir, { recursive: true });
      const auditFile = path.join(auditDir, 'audit.log');
      fs.appendFileSync(auditFile, `${new Date().toISOString()} - User ${req.user.email} (id=${req.user.id}) reset password for user id=${id}\n`);
    } catch (logErr) {
      console.warn('Failed to write audit log:', logErr.message);
    }

    res.json({ message: 'Password reset successful', user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const changeUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    if (!role || !['Admin', 'User'].includes(role)) return res.status(400).json({ message: 'Invalid role' });
    // Only admins may change roles (route protected by authorize as well)
    const updated = await setUserRole(id, role);
    try {
      const auditDir = path.join(process.cwd(), 'server', 'logs');
      fs.mkdirSync(auditDir, { recursive: true });
      const auditFile = path.join(auditDir, 'audit.log');
      fs.appendFileSync(auditFile, `${new Date().toISOString()} - User ${req.user.email} (id=${req.user.id}) changed role for user id=${id} to ${role}\n`);
    } catch (logErr) {
      console.warn('Failed to write audit log:', logErr.message);
    }
    res.json({ message: 'User role updated', user: updated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// BULK CREATE users with batching for large datasets
export const bulkCreateUsersController = async (req, res) => {
  try {
    // Expect JSON array in req.body.users or req.body (if array sent directly)
    const payload = Array.isArray(req.body) ? req.body : req.body.users;
    if (!payload || !Array.isArray(payload) || payload.length === 0) {
      return res.status(400).json({ message: 'No users provided for bulk insert' });
    }

    console.log(`📊 Bulk insert started: ${payload.length} users`);
    const startTime = Date.now();

    // Process in batches of 50 to avoid overwhelming the database
    const BATCH_SIZE = 50;
    const allInserted = [];
    const totalBatches = Math.ceil(payload.length / BATCH_SIZE);

    for (let i = 0; i < payload.length; i += BATCH_SIZE) {
      const batch = payload.slice(i, i + BATCH_SIZE);
      const batchNumber = Math.floor(i / BATCH_SIZE) + 1;
      
      console.log(`⏳ Processing batch ${batchNumber}/${totalBatches} (${batch.length} users)...`);
      
      try {
        const inserted = await bulkCreateUsers(batch);
        allInserted.push(...inserted);
        console.log(`✅ Batch ${batchNumber}/${totalBatches} completed (${inserted.length} users inserted)`);
      } catch (batchError) {
        console.error(`❌ Batch ${batchNumber} failed:`, batchError.message);
        // Continue with next batch instead of failing completely
      }
    }

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log(`✅ Bulk insert completed: ${allInserted.length}/${payload.length} users in ${duration}s`);

    res.status(201).json({ 
      message: `Successfully inserted ${allInserted.length} out of ${payload.length} users`,
      inserted: allInserted.length,
      total: payload.length,
      duration: `${duration}s`,
      users: allInserted 
    });
  } catch (error) {
    console.error('❌ Bulk insert failed:', error.message);
    res.status(500).json({ message: error.message });
  }
};

// STREAMING BULK UPLOAD (for very large files via multipart/form-data)
export const bulkCreateUsersStreamController = async (req, res) => {
  try {
    // File will be in req.file (from multer)
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    console.log(`📊 Streaming bulk insert started: ${req.file.size} bytes`);
    const startTime = Date.now();

    // Parse JSON from buffer
    const fileContent = req.file.buffer.toString('utf-8');
    const users = JSON.parse(fileContent);

    if (!Array.isArray(users) || users.length === 0) {
      return res.status(400).json({ message: 'Invalid file format or empty array' });
    }

    console.log(`📊 Processing ${users.length} users from uploaded file`);

    // Process in batches
    const BATCH_SIZE = 50;
    const allInserted = [];
    const totalBatches = Math.ceil(users.length / BATCH_SIZE);

    for (let i = 0; i < users.length; i += BATCH_SIZE) {
      const batch = users.slice(i, i + BATCH_SIZE);
      const batchNumber = Math.floor(i / BATCH_SIZE) + 1;
      
      console.log(`⏳ Processing batch ${batchNumber}/${totalBatches} (${batch.length} users)...`);
      
      try {
        const inserted = await bulkCreateUsers(batch);
        allInserted.push(...inserted);
        console.log(`✅ Batch ${batchNumber}/${totalBatches} completed`);
      } catch (batchError) {
        console.error(`❌ Batch ${batchNumber} failed:`, batchError.message);
      }
    }

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log(`✅ Streaming bulk insert completed: ${allInserted.length}/${users.length} users in ${duration}s`);

    res.status(201).json({ 
      message: `Successfully inserted ${allInserted.length} out of ${users.length} users`,
      inserted: allInserted.length,
      total: users.length,
      duration: `${duration}s`
    });
  } catch (error) {
    console.error('❌ Streaming bulk insert failed:', error.message);
    res.status(500).json({ message: error.message });
  }
};
