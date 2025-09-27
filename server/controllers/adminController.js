import Post from '../models/posts.js';
import User from '../models/user.js';

// 📊 Total Posts Count
export const getTotalPosts = async (req, res) => {
  try {
    const count = await Post.countDocuments();
    res.status(200).json({ success: true, totalPosts: count });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// 👑 Top Authors by Post Count
export const getTopAuthors = async (req, res) => {
  try {
    const authors = await Post.aggregate([
      { $group: { _id: '$author', postCount: { $sum: 1 } } },
      { $sort: { postCount: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'authorDetails'
        }
      },
      {
        $project: {
          _id: 0,
          author: { $arrayElemAt: ['$authorDetails.username', 0] },
          postCount: 1
        }
      }
    ]);

    res.status(200).json({ success: true, topAuthors: authors });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ❤️ Most Liked Posts
export const getMostLikedPosts = async (req, res) => {
  try {
    const posts = await Post.find()
      .sort({ likes: -1 })
      .limit(5)
      .populate('author', 'username');

    res.status(200).json({ success: true, mostLiked: posts });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// 🕒 Recent Posts (Optional)
export const getRecentPosts = async (req, res) => {
  try {
    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('author', 'username');

    res.status(200).json({ success: true, recentPosts: posts });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
// 🔄 Promote or Demote User Role
export const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    // Validate role
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, error: 'Invalid role' });
    }

    // Update role
    const updatedUser = await User.findByIdAndUpdate(
      id,
      { role },
      { new: true }
    ).select('username email role');

    if (!updatedUser) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    res.status(200).json({
      success: true,
      message: `User role updated to ${role}`,
      user: updatedUser
    });
  } catch (err) {
    console.error('Role update failed:', err);
    res.status(500).json({ success: false, error: err.message });
  }
};