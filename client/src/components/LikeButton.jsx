import { useState } from 'react';
import API from '../services/api';

const LikeButton = ({ postId, initialLiked, initialCount }) => {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [loading, setLoading] = useState(false);

  const toggleLike = async () => {
    if (loading) return;
    setLoading(true);

    try {
      const res = await API.patch(`/posts/${postId}/like`);
      if (res.data.success) {
        setLiked(res.data.liked);
        setCount(res.data.totalLikes);
      }
    } catch (err) {
      console.error('Like failed:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={toggleLike}
      disabled={loading}
      className="flex items-center space-x-2 text-[#A0522D] hover:text-[#8B4513]"
    >
      <span>{liked ? '💖' : '🤍'}</span>
      <span>{count}</span>
    </button>
  );
};

export default LikeButton;