import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import PostCard from "../components/PostCard";
import { AuthContext } from "../context/AuthContext";

const Home = () => {
  const { token, user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTag, setSelectedTag] = useState("All Tags");

  const tags = ["All Tags", "Web Development", "Data Science", "AI", "JavaScript", "Technology"];

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    const fetchPosts = async () => {
      setLoading(true);
      try {
        const params = {
          page,
          limit: 6,
          ...(searchTerm && { search: searchTerm }),
          ...(selectedTag !== "All Tags" && { tag: selectedTag }),
        };

        const res = await API.get("/posts", {
          params,
          headers: { Authorization: `Bearer ${token}` }, // ✅ attach token
        });

        setPosts(Array.isArray(res.data.data) ? res.data.data : []);
        setTotalPages(res.data.pagination?.totalPages || 1);
      } catch (err) {
        setError("Failed to load posts");
        console.error("Error fetching posts:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [token, navigate, page, searchTerm, selectedTag]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,#e0c3fc,#f8d3e3,#fdfbfb)] font-sans text-gray-800">
      {/* Header */}
      <header className="bg-white/70 backdrop-blur-md shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-purple-800">
              MindScribble ✒️
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Logged in as <strong>{user?.email}</strong>
            </p>
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => navigate("/create")}
              className="bg-purple-600 text-white font-medium px-4 py-2 rounded-full shadow-lg hover:bg-purple-700 transition-transform transform hover:scale-105"
            >
              + New Post
            </button>
            <button
              onClick={handleLogout}
              className="bg-pink-500 text-white font-medium px-4 py-2 rounded-full shadow-lg hover:bg-pink-600 transition-transform transform hover:scale-105"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="container mx-auto px-6 py-10">
        <h2 className="text-4xl font-extrabold text-center mb-10 text-gray-900 tracking-tight">
          Explore Our Blog Posts
        </h2>

        {/* Filter + Search */}
        <div className="bg-white/80 backdrop-blur-sm p-6 rounded-3xl shadow-xl mb-8 border border-white/50">
          <div className="flex flex-col md:flex-row items-center gap-4">
            {/* Search */}
            <div className="w-full md:w-1/2 relative">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <input
                type="text"
                placeholder="Search by title..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
              />
            </div>

            {/* Tag filter */}
            <div className="w-full md:w-1/2">
              <select
                value={selectedTag}
                onChange={(e) => {
                  setSelectedTag(e.target.value);
                  setPage(1);
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all appearance-none bg-white pr-8"
              >
                {tags.map((tag) => (
                  <option key={tag} value={tag}>
                    {tag}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Clear filters */}
          {(searchTerm || selectedTag !== "All Tags") && (
            <div className="mt-4 text-center">
              <button
                onClick={() => {
                  setSearchTerm("");
                  setSelectedTag("All Tags");
                  setPage(1);
                }}
                className="text-sm text-purple-600 hover:text-purple-800 font-medium transition-colors"
              >
                ⟲ Clear Filters
              </button>
            </div>
          )}
        </div>

        {/* Post List */}
        {loading ? (
          <p className="text-center text-gray-600 text-lg py-10">
            Loading posts... 🚀
          </p>
        ) : error ? (
          <p className="text-center text-red-500 font-medium py-10">{error}</p>
        ) : posts.length === 0 ? (
          <p className="text-center text-gray-500 py-10">
            No posts found. Try a different search or filter. 🧐
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((p) => (
              <PostCard key={p._id} post={p} currentUser={user} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-12 flex justify-center gap-2">
            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                className={`w-12 h-12 rounded-full font-bold transition-all shadow-md ${
                  page === i + 1
                    ? "bg-purple-600 text-white shadow-lg transform scale-110"
                    : "bg-white/80 border border-gray-300 text-gray-700 hover:bg-gray-100"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Home;
