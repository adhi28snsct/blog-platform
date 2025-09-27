import Post from "../models/posts.js";

// 📌 Create Post
export const createPost = async (req, res) => {
  try {
    const { title, content, tags } = req.body;
    const imageUrl = req.file?.path || "";

    if (!title || !content) {
      return res.status(400).json({ success: false, message: "Title and content are required" });
    }

    if (!req.user || !req.user.id) {
      return res.status(401).json({ success: false, message: "User not authenticated" });
    }

    const parsedTags = typeof tags === "string"
      ? tags.split(",").map(tag => tag.trim()).filter(tag => tag.length > 0)
      : [];

    const post = await Post.create({
      title,
      content,
      tags: parsedTags,
      imageUrl,
      author: req.user.id,
    });

    res.status(201).json({ success: true, message: "Post created", data: post });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message || "Internal Server Error" });
  }
};

// 📥 Get All Posts
export const getPosts = async (req, res) => {
  try {
    const { search, tag, category, page = 1, limit = 6 } = req.query;
    const query = {};

    // 🔍 Search filter
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } }
      ];
    }

    // 🏷️ Tag filter (case-insensitive match inside array)
    if (tag && tag !== 'All Tags') {
      query.tags = {
        $elemMatch: { $regex: tag, $options: 'i' }
      };
    }

    // 📂 Category filter
    if (category && category !== 'All Categories') {
      query.category = category;
    }

    const posts = await Post.find(query)
      .populate('author', 'name')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    const total = await Post.countDocuments(query);

    res.json({
      data: posts,
      pagination: {
        totalPages: Math.ceil(total / limit),
        currentPage: Number(page)
      }
    });
  } catch (err) {
    console.error('Error fetching posts:', err);
    res.status(500).json({ error: 'Failed to fetch posts' });
  }
};

// 🔍 Get Single Post
export const getPostById = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate("author", "username email")
      .populate("comments.user", "username");

    if (!post) {
      return res.status(404).json({ success: false, message: "Post not found" });
    }

    res.status(200).json({ success: true, data: post });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
// ✏️ Update Post
export const updatePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: "Post not found" });

    // ✅ Use normalized req.user.id
    if (post.author.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: "Only the post owner can edit" });
    }

    const { title, content, tags } = req.body;
    const imageUrl = req.file?.path;

    const updated = await Post.findByIdAndUpdate(
      req.params.id,
      {
        ...(title && { title }),
        ...(content && { content }),
        ...(tags && { tags: tags.split(",").map(t => t.trim()) }),
        ...(imageUrl && { imageUrl }),
      },
      { new: true, runValidators: true }
    );

    res.status(200).json({ success: true, message: "Post updated", data: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};


// 🗑️ Delete Post
export const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: "Post not found" });

    if (post.author.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Unauthorized" });
    }

    await Post.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: "Post deleted" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// 💙 Toggle Like (✅ updated to return full array)
export const toggleLike = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: "Post not found" });

    const userId = req.user.id;
    const liked = post.likes.includes(userId);

    liked ? post.likes.pull(userId) : post.likes.push(userId);
    await post.save();

    res.status(200).json({
      success: true,
      liked: !liked,
      totalLikes: post.likes, // ✅ return full array
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// 💬 Add Comment
export const addComment = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || text.trim() === "") {
      return res.status(400).json({ success: false, message: "Comment text is required" });
    }

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: "Post not found" });

    post.comments.push({ user: req.user.id, text });
    await post.save();

    res.status(201).json({ success: true, message: "Comment added", comments: post.comments });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// 🧼 Delete Comment
export const deleteComment = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: "Post not found" });

    const comment = post.comments.id(req.params.commentId);
    if (!comment) return res.status(404).json({ success: false, message: "Comment not found" });

    if (comment.user.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Unauthorized" });
    }

    // ✅ Replace .remove() with .splice() to avoid prototype issues
    const index = post.comments.indexOf(comment);
    if (index > -1) {
      post.comments.splice(index, 1);
    }

    await post.save();
    res.status(200).json({ success: true, message: "Comment deleted" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ✏️ Edit Comment
export const editComment = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    const comment = post.comments.id(req.params.commentId);

    if (!comment) return res.status(404).json({ success: false, message: "Comment not found" });

    if (comment.user.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Unauthorized" });
    }

    comment.text = req.body.text || comment.text;
    await post.save();

    res.status(200).json({ success: true, message: "Comment updated", comment });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// 📊 Admin Stats
export const getAdminStats = async (req, res) => {
  try {
    const totalPosts = await Post.countDocuments();
    const totalLikes = await Post.aggregate([
      { $group: { _id: null, total: { $sum: { $size: "$likes" } } } }
    ]);

    const tagStats = await Post.aggregate([
      { $unwind: "$tags" },
      { $group: { _id: "$tags", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalPosts,
        totalLikes: totalLikes[0]?.total || 0,
        topTags: tagStats
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};