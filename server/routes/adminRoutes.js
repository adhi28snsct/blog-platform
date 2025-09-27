import express from 'express';
import { verifyToken } from '../middleware/verifyToken.js';
import { checkAdmin } from '../middleware/checkAdmin.js';
import {
  getTotalPosts,
  getTopAuthors,
  getMostLikedPosts,
  getRecentPosts
} from '../controllers/analyticsController.js';
import { getAdminStats } from '../controllers/postController.js';

const router = express.Router();

// 📊 Analytics Routes (Admin Only)
router.get('/analytics/posts', verifyToken, checkAdmin, getTotalPosts);
router.get('/analytics/top-authors', verifyToken, checkAdmin, getTopAuthors);
router.get('/analytics/most-liked', verifyToken, checkAdmin, getMostLikedPosts);
router.get('/analytics/recent-posts', verifyToken, checkAdmin, getRecentPosts);

// 📋 Admin Stats (Also Admin Only)
router.get('/admin/stats', verifyToken, checkAdmin, getAdminStats);

export default router;