import express from 'express';
import {
  createPost,
  getPosts,
  getPostById,
  updatePost,
  deletePost,
  toggleLike,
  addComment,
  deleteComment,
  editComment
} from '../controllers/postController.js';
import { verifyToken } from '../middleware/verifyToken.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// 📝 Post CRUD with image upload
router.post('/', verifyToken, upload.single('image'), createPost);
router.get('/', getPosts);
router.get('/:id', getPostById);
router.put('/:id', verifyToken, updatePost);
router.delete('/:id', verifyToken, deletePost);

// 💙 Likes
router.patch('/:id/like', verifyToken, toggleLike);

// 💬 Comments
router.post('/:id/comments', verifyToken, addComment);
router.delete('/:id/comments/:commentId', verifyToken, deleteComment);
router.put('/:id/comments/:commentId', verifyToken, editComment);

export default router;