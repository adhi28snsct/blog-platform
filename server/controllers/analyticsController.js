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

// 🕒 Recent Posts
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