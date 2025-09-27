import Blog from '../models/blogs.js';

// 📝 Create Blog
export const createBlog = async (req, res) => {
  try {
    const { title, content, tags } = req.body;

    const blog = await Blog.create({
      title,
      content,
      tags,
      author: req.user.id
    });

    res.status(201).json({
      success: true,
      message: 'Blog created successfully',
      data: blog
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// 🌐 Get All Blogs
export const getBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find()
      .populate('author', 'username email role') // enrich with author info
      .sort({ createdAt: -1 }); // newest first

    res.status(200).json({
      success: true,
      count: blogs.length,
      data: blogs
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};