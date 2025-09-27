import { useEffect, useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';

const AdminDashboard = () => {
  const { token, user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [stats, setStats] = useState({});
  const [topAuthors, setTopAuthors] = useState([]);
  const [mostLiked, setMostLiked] = useState([]);
  const [recentPosts, setRecentPosts] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [postsRes, authorsRes, likedRes, recentRes] = await Promise.all([
          API.get('/admin/analytics/posts', { headers: { Authorization: `Bearer ${token}` } }),
          API.get('/admin/analytics/top-authors', { headers: { Authorization: `Bearer ${token}` } }),
          API.get('/admin/analytics/most-liked', { headers: { Authorization: `Bearer ${token}` } }),
          API.get('/admin/analytics/recent-posts', { headers: { Authorization: `Bearer ${token}` } })
        ]);

        setStats({ totalPosts: postsRes.data.totalPosts });
        setTopAuthors(authorsRes.data.topAuthors);
        setMostLiked(likedRes.data.mostLiked);
        setRecentPosts(recentRes.data.recentPosts);
      } catch (err) {
        console.error('Admin analytics error:', err);
        setError('Access denied or failed to load analytics');
      }
    };

    // Ensure token is available before making API calls
    if (token) {
      fetchAnalytics();
    } else {
      navigate('/login');
    }
  }, [token, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (error) {
    return (
      <div className="min-h-screen bg-[linear-gradient(135deg,#e0c3fc,#f8d3e3,#fdfbfb)] font-sans flex flex-col items-center justify-center text-center text-red-500 px-4 py-10">
        <p>{error}</p>
        <button
          onClick={() => navigate('/posts')}
          className="mt-4 px-6 py-3 bg-purple-600 text-white font-semibold rounded-full shadow-lg hover:bg-purple-700 transition-colors"
        >
          Go to Posts
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,#e0c3fc,#f8d3e3,#fdfbfb)] font-sans text-gray-800 px-4 py-10">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-10 pb-4 border-b-2 border-purple-300">
          <h1 className="text-4xl font-extrabold text-purple-800 tracking-tight">
            <span className="text-pink-500">Admin</span> Dashboard
          </h1>
          <div className="flex items-center gap-4">
            <span className="text-gray-600 font-medium hidden sm:block">Hello, {user?.username}</span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-6 py-3 bg-pink-500 text-white font-semibold rounded-full shadow-lg hover:bg-pink-600 transition-colors transform hover:scale-105"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Logout
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          <SummaryCard 
            title="Total Posts" 
            value={stats.totalPosts} 
            icon="📄" 
            description="Number of posts created"
          />
          <SummaryCard 
            title="Top Authors" 
            value={topAuthors.length} 
            icon="✍️"
            description="Authors with most posts"
          />
          <SummaryCard 
            title="Most Liked Posts" 
            value={mostLiked.length} 
            icon="❤️"
            description="Top trending content"
          />
        </div>

        {/* Data Tables */}
        <div className="space-y-12">
          <DataTable
            title="Top Authors"
            headers={['Author', 'Post Count']}
            rows={topAuthors.map((a) => [a.author, a.postCount])}
          />

          <DataTable
            title="Most Liked Posts"
            headers={['Title', 'Author', 'Likes']}
            rows={mostLiked.map((p) => [p.title, p.author.username, p.likes.length])}
          />

          <DataTable
            title="Recent Posts"
            headers={['Title', 'Author', 'Created At']}
            rows={recentPosts.map((p) => [
              p.title,
              p.author.username,
              new Date(p.createdAt).toLocaleDateString()
            ])}
          />
        </div>
      </div>
    </div>
  );
};

const SummaryCard = ({ title, value, icon, description }) => (
  <div className="bg-white/70 backdrop-blur-md p-6 rounded-3xl shadow-lg border border-white/50 flex flex-col items-center text-center transition-transform transform hover:scale-105">
    <div className="bg-purple-200 text-purple-800 rounded-full w-14 h-14 flex items-center justify-center text-3xl mb-4 shadow-inner">
      {icon}
    </div>
    <h2 className="text-xl font-bold text-gray-800 mb-1">{title}</h2>
    <p className="text-4xl font-extrabold text-pink-600">{value}</p>
    <p className="text-sm text-gray-500 mt-2">{description}</p>
  </div>
);

const DataTable = ({ title, headers, rows }) => (
  <div className="bg-white/70 backdrop-blur-md rounded-3xl shadow-lg p-6 border border-white/50">
    <h2 className="text-2xl font-bold mb-4 text-purple-700">{title}</h2>
    <div className="overflow-x-auto">
      <table className="min-w-full table-auto">
        <thead>
          <tr className="bg-purple-600 text-white rounded-t-lg">
            {headers.map((header, i) => (
              <th key={i} className="py-3 px-4 text-left font-semibold">{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className={`border-t border-gray-200 ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}>
              {row.map((cell, j) => (
                <td key={j} className="py-3 px-4 text-gray-700">{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export default AdminDashboard;