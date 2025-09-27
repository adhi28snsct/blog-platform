import Post from '../models/posts.js';

export const addComment = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, error: 'Post not found' });

    const newComment = {
      text: req.body.text,
      user: req.user.id
    };

    post.comments.push(newComment);
    await post.save();

    await post.populate('comments.user', 'username');
    res.status(201).json({ success: true, comments: post.comments });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

export const editComment = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, error: 'Post not found' });

    const comment = post.comments.id(req.params.commentId);
    if (!comment) return res.status(404).json({ success: false, error: 'Comment not found' });

    if (comment.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, error: 'Unauthorized' });
    }

    comment.text = req.body.text;
    await post.save();

    await post.populate('comments.user', 'username');
    res.status(200).json({ success: true, comment });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

export const deleteComment = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      console.log("❌ Post not found:", req.params.id);
      return res.status(404).json({ success: false, error: "Post not found" });
    }

    const comment = post.comments.id(req.params.commentId);
    if (!comment) {
      console.log("❌ Comment not found:", req.params.commentId);
      return res.status(404).json({ success: false, error: "Comment not found" });
    }

    const userId = req.user?.id;
    const userRole = req.user?.role;

    console.log("🔍 Authenticated user:", userId);
    console.log("🔍 Comment owner:", comment.user.toString());

    if (comment.user.toString() !== userId && userRole !== "admin") {
      console.log("🚫 Unauthorized delete attempt");
      return res.status(403).json({ success: false, error: "Unauthorized" });
    }

    comment.remove();
    await post.save();

    res.status(200).json({ success: true, message: "Comment deleted" });
  } catch (err) {
    console.error("❌ Delete Comment Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
};