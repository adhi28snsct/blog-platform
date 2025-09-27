import { useState } from 'react';
import API from '../services/api';

const CommentItem = ({ postId, comment, currentUserId, onUpdate }) => {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(comment.text);
  const [loading, setLoading] = useState(false);

  const isOwner = comment.user._id === currentUserId;

  const handleDelete = async () => {
    if (!confirm('Delete this comment?')) return;
    setLoading(true);
    try {
      await API.delete(`/posts/${postId}/comments/${comment._id}`);
      onUpdate(comment._id, 'delete');
    } catch (err) {
      console.error('Delete failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async () => {
    setLoading(true);
    try {
      const res = await API.put(`/posts/${postId}/comments/${comment._id}`, { text });
      if (res.data.success) {
        onUpdate(comment._id, 'edit', res.data.comment);
        setEditing(false);
      }
    } catch (err) {
      console.error('Edit failed:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border-t py-4">
      <p className="text-sm text-gray-600">
        {comment.user.username} • {new Date(comment.createdAt).toLocaleString()}
      </p>

      {editing ? (
        <>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={2}
            className="w-full px-3 py-2 border rounded mt-2"
          />
          <div className="flex space-x-2 mt-2">
            <button
              onClick={handleEdit}
              disabled={loading}
              className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
            >
              Save
            </button>
            <button
              onClick={() => setEditing(false)}
              className="px-3 py-1 bg-gray-300 rounded hover:bg-gray-400"
            >
              Cancel
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="mt-2">{comment.text}</p>
          {isOwner && (
            <div className="flex space-x-2 mt-2">
              <button
                onClick={() => setEditing(true)}
                className="text-blue-600 hover:underline text-sm"
              >
                Edit
              </button>
              <button
                onClick={handleDelete}
                className="text-red-600 hover:underline text-sm"
              >
                Delete
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default CommentItem;