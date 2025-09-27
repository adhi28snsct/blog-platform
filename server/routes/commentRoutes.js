import express from 'express';
import { verifyToken } from '../middleware/verifyToken.js';
import {
  addComment,
  editComment,
  deleteComment
} from '../controllers/commentController.js';

const router = express.Router();

router.post('/:id/comments', verifyToken, addComment);
router.put('/:id/comments/:commentId', verifyToken, editComment);
router.delete('/:id/comments/:commentId', verifyToken, deleteComment);

export default router;