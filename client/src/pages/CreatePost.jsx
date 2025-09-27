import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';

const CreatePost = () => {
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');
  const [image, setImage] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) navigate('/login');
  }, [token, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('content', content);
      formData.append('tags', tags);
      if (image) formData.append('image', image);

      const res = await API.post('/posts', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`
        }
      });

      const newPost = res.data.data;

      setTitle('');
      setContent('');
      setTags('');
      setImage(null);

      navigate(`/posts/${newPost._id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to publish post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[linear-gradient(135deg,#e0c3fc,#f8d3e3,#fdfbfb)] font-sans flex items-center justify-center px-4 py-10 text-gray-800">
      {/* Background animation effect */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-pink-300 rounded-full mix-blend-multiply filter blur-2xl opacity-40 animate-blob"></div>
        <div className="absolute top-1/2 right-1/4 w-96 h-96 bg-purple-300 rounded-full mix-blend-multiply filter blur-2xl opacity-40 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-1/4 left-1/2 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-2xl opacity-40 animate-blob animation-delay-4000"></div>
      </div>
      
      <div className="relative z-10 w-full max-w-3xl p-8 md:p-12 bg-white/60 backdrop-blur-md rounded-3xl shadow-2xl border border-white/50">
        <div className="flex justify-center mb-8">
          <div className="w-24 h-24 bg-purple-600 rounded-full flex items-center justify-center shadow-xl transform rotate-12">
            <span className="text-white font-extrabold text-xl text-center">Mind<br/>Scribble</span>
          </div>
        </div>

        <h2 className="text-4xl font-extrabold text-center text-purple-800 mb-2">Create New Post</h2>
        <p className="text-center text-gray-600 mb-8">Share your thoughts with the world</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && <p className="text-center text-red-500 text-sm bg-red-100 p-3 rounded-lg border border-red-200">{error}</p>}

          <div>
            <label htmlFor="title" className="block text-sm font-semibold text-gray-700 mb-1">Title</label>
            <input
              id="title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Post Title"
              className="mt-1 block w-full px-5 py-3 border border-gray-300 rounded-full shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
            />
          </div>

          <div>
            <label htmlFor="content" className="block text-sm font-semibold text-gray-700 mb-1">Content</label>
            <textarea
              id="content"
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your blog post here..."
              rows={8}
              className="mt-1 block w-full px-5 py-3 border border-gray-300 rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all resize-none"
            />
          </div>

          <div>
            <label htmlFor="tags" className="block text-sm font-semibold text-gray-700 mb-1">Tags (comma-separated)</label>
            <input
              id="tags"
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="e.g. tech, react, backend"
              className="mt-1 block w-full px-5 py-3 border border-gray-300 rounded-full shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
            />
            <div className="mt-2 flex flex-wrap gap-2">
              {tags.split(',').map((tag, i) => (
                tag.trim() && (
                  <span key={i} className="bg-purple-300/60 text-purple-900 font-semibold px-3 py-1 rounded-full shadow-inner">
                    {tag.trim()}
                  </span>
                )
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="image" className="block text-sm font-semibold text-gray-700 mb-1">Header Image (optional)</label>
            <div className="relative">
              <input
                id="image"
                type="file"
                accept="image/*"
                onChange={(e) => setImage(e.target.files[0])}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
              />
            </div>
            {image && (
              <img
                src={URL.createObjectURL(image)}
                alt="Preview"
                className="mt-4 w-full h-48 object-cover rounded-xl shadow-md border border-gray-200"
              />
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-full font-bold text-white shadow-lg transition-all transform ${
              loading ? 'bg-purple-300 cursor-not-allowed' : 'bg-purple-600 hover:bg-purple-700 hover:scale-105'
            }`}
          >
            {loading ? 'Publishing...' : 'Publish Post'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreatePost;