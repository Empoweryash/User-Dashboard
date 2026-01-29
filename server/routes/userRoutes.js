import express from 'express';
import multer from 'multer';
import { registerUser, loginUser, listUsers, getUser, updateUser, deleteUser, resetPassword, forgotPassword, resetPasswordWithToken, bulkCreateUsersController, bulkCreateUsersStreamController, changeUserRole } from '../controllers/userController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Use memoryStorage so file fields are available on req.file without writing to disk.
const upload = multer({ storage: multer.memoryStorage() });

// Accept multipart/form-data for registration (profile file + fields)
router.post('/register', upload.single('profile'), registerUser);
router.post('/login', loginUser);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password-token', resetPasswordWithToken);
// Bulk create (accepts JSON array or { users: [...] })
router.post('/bulk', bulkCreateUsersController);
// Streaming bulk upload (accepts file upload for large datasets)
router.post('/bulk-stream', upload.single('file'), bulkCreateUsersStreamController);

// Public routes above. Protected user management routes below.
router.get('/', protect, authorize(['Admin']), listUsers);
router.get('/:id', protect, getUser);
// Accept multipart/form-data for update (profile file + fields)
router.put('/:id', protect, upload.single('profile'), updateUser);
router.delete('/:id', protect, authorize(['Admin']), deleteUser);
router.post('/reset-password/:id', protect, resetPassword);

// Change role
router.patch('/:id/role', protect, authorize(['Admin']), changeUserRole);

export default router;
