import express from 'express';
import { register, login } from '../controllers/authController.js';
import { verifyToken } from '../middleware/verifyToken.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);

// ✅ Token verification endpoint
router.post('/verify-token', verifyToken, (req, res) => {
  res.json({ success: true, user: req.user });
});

export default router;