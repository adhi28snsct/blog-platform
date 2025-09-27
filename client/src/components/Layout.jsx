import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Layout = ({ children }) => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Navbar */}
      <nav className="bg-[#4B0082] text-white px-6 py-4 flex justify-between items-center shadow">
        <Link to="/" className="text-xl font-bold">MindScribble</Link>

        <div className="flex gap-4 items-center">
          <Link to="/posts" className="hover:underline">Posts</Link>
          {user?.role === 'admin' && <Link to="/admin" className="hover:underline">Dashboard</Link>}
          <Link to="/create" className="hover:underline">Create</Link>
          <span className="text-sm hidden sm:inline">Logged in as <strong>{user?.email}</strong></span>
          <button
            onClick={handleLogout}
            className="bg-[#DC143C] px-3 py-1 rounded hover:bg-red-700 text-sm"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow bg-gray-100 px-4 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-[#E6E6FA] text-center py-6 border-t">
        <p className="text-sm text-gray-700">
          &copy; {new Date().getFullYear()} MindScribble. Built with ❤️ by Adhithya.
        </p>
        <div className="mt-2 flex justify-center gap-4 text-sm text-[#4B0082]">
          <a href="https://github.com/yourusername" target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href="https://linkedin.com/in/yourprofile" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <Link to="/privacy-policy">Privacy Policy</Link>
        </div>
      </footer>
    </div>
  );
};

export default Layout;