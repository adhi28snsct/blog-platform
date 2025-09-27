import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';

const PostDetails = () => {
  const { id } = useParams();
  const { token, user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [error, setError] = useState('');
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editedText, setEditedText] = useState('');

  // A helper function to handle 401 errors
  const handleAuthError = (err) => {
    if (err.response?.status === 401) {
      setError('Session expired. Please log in again.');
      navigate('/login');
    } else {
      setError(err.response?.data?.error || err.message || 'An error occurred');
    }
  };

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await API.get(`/posts/${id}`);
        setPost(res.data.data);
      } catch (err) {
        handleAuthError(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [id, navigate]);

  const handleLike = async () => {
    try {
      const res = await API.patch(`/posts/${id}/like`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPost((prev) => ({
        ...prev,
        likes: res.data.totalLikes
      }));
    } catch (err) {
      handleAuthError(err);
    }
  };

  const handleAddComment = async () => {
    if (!commentText.trim()) return;
    try {
      const res = await API.post(`/posts/${id}/comments`, { text: commentText }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPost((prev) => ({
        ...prev,
        comments: res.data.comments
      }));
      setCommentText('');
    } catch (err) {
      handleAuthError(err);
    }
  };

  const handleUpdateComment = async (commentId) => {
    try {
      await API.put(`/posts/${id}/comments/${commentId}`, { text: editedText }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPost((prev) => ({
        ...prev,
        comments: prev.comments.map((c) =>
          c._id === commentId ? { ...c, text: editedText } : c
        )
      }));
      setEditingCommentId(null);
    } catch (err) {
      handleAuthError(err);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await API.delete(`/posts/${id}/comments/${commentId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPost((prev) => ({
        ...prev,
        comments: prev.comments.filter((c) => c._id !== commentId)
      }));
    } catch (err) {
      handleAuthError(err);
    }
  };

  if (loading) return <p className="text-center mt-10 text-gray-700">Loading post…</p>;
  if (error && !post) return <p className="text-center text-red-500 mt-10">{error}</p>;

  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,#e0c3fc,#f8d3e3,#fdfbfb)] py-12 font-sans text-gray-800">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Post Card */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl overflow-hidden mb-8 border border-white/50">
          {post.imageUrl && (
            <div className="relative h-64 sm:h-80 lg:h-96">
              <img
                src={post.imageUrl}
                alt="Post cover"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 to-transparent"></div>
              <div className="absolute bottom-0 left-0 p-6">
                <h1 className="text-4xl sm:text-5xl font-extrabold text-white leading-tight">
                  {post.title}
                </h1>
                <p className="text-white/80 mt-2 text-lg">By {post.author?.username || 'Unknown'}</p>
              </div>
            </div>
          )}

          {/* Post Content and Actions */}
          <div className="p-8">
            {!post.imageUrl && (
              <h1 className="text-4xl font-extrabold text-gray-900 mb-4">{post.title}</h1>
            )}
            <p className="text-lg text-gray-800 leading-relaxed whitespace-pre-wrap">{post.content}</p>

            <div className="flex flex-wrap gap-2 my-6">
              {post.tags.map((tag, i) => (
                <span key={i} className="bg-purple-300/60 text-purple-900 text-sm font-semibold px-3 py-1 rounded-full shadow-inner">
                  {tag}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={handleLike}
                className="flex items-center gap-2 bg-pink-500 text-white font-semibold px-6 py-3 rounded-full shadow-lg hover:bg-pink-600 transition-all transform hover:scale-105"
              >
                ❤️ Like ({Array.isArray(post.likes) ? post.likes.length : post.likes || 0})
              </button>
              {user?.id === post.author?._id && (
                <button
                  onClick={() => navigate(`/posts/${id}/edit`)}
                  className="bg-gray-200 text-gray-800 font-medium px-6 py-3 rounded-full shadow-md hover:bg-gray-300 transition-colors"
                >
                  Edit Post
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Comments Section */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/50">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">Comments ({post.comments?.length || 0})</h3>
          {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

          {/* Comment List */}
          <div className="space-y-6">
            {post.comments?.map((c) => {
              const isOwner = user?.id === c.user?._id || user?.role === 'admin';
              return (
                <div key={c._id} className="p-4 bg-gray-100 rounded-lg shadow-sm relative group">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-full bg-purple-400/50 flex items-center justify-center text-sm font-bold text-purple-900">
                      {c.user?.username ? c.user.username[0].toUpperCase() : 'U'}
                    </div>
                    <p className="font-semibold text-gray-800">{c.user?.username || 'Unknown'}</p>
                  </div>

                  {editingCommentId === c._id ? (
                    <>
                      <textarea
                        value={editedText}
                        onChange={(e) => setEditedText(e.target.value)}
                        rows={2}
                        className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                      <div className="mt-2 flex gap-2">
                        <button
                          onClick={() => handleUpdateComment(c._id)}
                          className="bg-green-600 text-white px-3 py-1 rounded-full text-sm hover:bg-green-700 transition-colors"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingCommentId(null)}
                          className="bg-gray-400 text-white px-3 py-1 rounded-full text-sm hover:bg-gray-500 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="text-gray-700 leading-snug">{c.text}</p>
                      {isOwner && (
                        <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => {
                              setEditingCommentId(c._id);
                              setEditedText(c.text);
                            }}
                            className="text-blue-600 text-sm hover:text-blue-800 transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteComment(c._id)}
                            className="text-red-600 text-sm hover:text-red-800 transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>

          {/* Add Comment Form */}
          <div className="mt-8">
            <h4 className="text-lg font-semibold text-gray-800 mb-2">Leave a Comment</h4>
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Share your thoughts..."
              rows={4}
              className="w-full border border-gray-300 rounded-xl p-4 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all resize-none"
            />
            <button
              onClick={handleAddComment}
              className="mt-4 bg-purple-600 text-white font-semibold px-6 py-3 rounded-full shadow-lg hover:bg-purple-700 transition-colors"
            >
              Submit Comment
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostDetails;
