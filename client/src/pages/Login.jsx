import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await API.post('/auth/login', { email, password });

      if (res.data.success) {
        const { token, user } = res.data.data;
        console.log('Logged in user:', user);
        login(token, user);

        if (user.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/posts');
        }
      } else {
        throw new Error(res.data.error || 'Login failed');
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Login failed');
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

      {/* Login form container */}
      <div className="relative z-10 w-full max-w-lg p-8 md:p-12 bg-white/60 backdrop-blur-md rounded-3xl shadow-2xl border border-white/50">
        <div className="flex justify-center mb-8">
          <div className="w-24 h-24 bg-purple-600 rounded-full flex items-center justify-center shadow-xl transform -rotate-12">
            <span className="text-white font-extrabold text-xl text-center">Mind<br/>Scribble</span>
          </div>
        </div>
        
        <h2 className="text-4xl font-extrabold text-center text-purple-800 mb-2">Welcome Back</h2>
        <p className="text-center text-gray-600 mb-8">Log in to your account to continue</p>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && <p className="text-center text-red-500 text-sm bg-red-100 p-3 rounded-lg border border-red-200">{error}</p>}

          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-1">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1 block w-full px-5 py-3 border border-gray-300 rounded-full shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-1">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 block w-full px-5 py-3 border border-gray-300 rounded-full shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-full font-bold text-white shadow-lg transition-all transform ${
              loading ? 'bg-purple-300 cursor-not-allowed' : 'bg-purple-600 hover:bg-purple-700 hover:scale-105'
            }`}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        
        <p className="mt-6 text-center text-sm text-gray-600">
          Don’t have an account?{' '}
          <Link to="/register" className="text-pink-600 font-semibold hover:underline">
            Register now
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;