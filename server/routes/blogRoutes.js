import express from 'express';
import { createBlog, getBlogs } from '../controllers/blogController.js';
import { verifyToken } from '../middleware/verifyToken.js';
import { restrictTo } from '../middleware/restrictTo.js';

const router = express.Router();

// 📝 Only 'admin' or 'editor' can create blogs
router.post('/', verifyToken, restrictTo('admin', 'editor'), createBlog);

// 🌐 Public route to fetch blogs
router.get('/', getBlogs);

export default router;