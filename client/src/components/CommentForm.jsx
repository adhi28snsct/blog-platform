import { useState } from 'react';
import API from '../services/api';

const CommentForm = ({ postId, onCommentAdded }) => {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    setLoading(true);
    try {
      const res = await API.post(`/posts/${postId}/comments`, { text });
      if (res.data.success) {
        onCommentAdded(res.data.comments);
        setText('');
      }
    } catch (err) {
      console.error('Failed to add comment:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mb-6">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Write a comment..."
        rows={3}
        className="w-full px-4 py-2 border rounded-md mb-2"
      />
      <button
        type="submit"
        disabled={loading}
        className="bg-[#A0522D] text-white px-4 py-2 rounded hover:bg-[#8B4513]"
      >
        {loading ? 'Posting…' : 'Post Comment'}
      </button>
    </form>
  );
};

export default CommentForm;