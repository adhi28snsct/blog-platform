import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../services/api";

const EditPost = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateMessage, setUpdateMessage] = useState("");

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const token = localStorage.getItem("token");
        const { data } = await API.get(`/posts/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setPost(data);
        setLoading(false);
      } catch (error) {
        if (error.response?.status === 401) {
          setError("Session expired. Please log in again.");
          navigate("/login");
        } else {
          setError("Failed to fetch post. Please try again.");
          setLoading(false);
          console.error("Error fetching post:", error);
        }
      }
    };

    fetchPost();
  }, [id, navigate]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    setUpdateMessage("");
    try {
      const token = localStorage.getItem("token");
      await API.put(`/posts/${id}`, post, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setIsUpdating(false);
      setUpdateMessage("Post updated successfully!");
      // Redirect after a short delay to show success message
      setTimeout(() => {
        navigate(`/posts/${id}`);
      }, 1500);
    } catch (error) {
      if (error.response?.status === 401) {
        setError("Session expired. Please log in again.");
        navigate("/login");
      } else {
        setIsUpdating(false);
        setUpdateMessage("Failed to update post. Please try again.");
        console.error("Error updating post:", error);
      }
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPost({ ...post, [name]: value });
  };

  if (loading)
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <p className="text-xl text-gray-700">Loading post...</p>
      </div>
    );
  if (error)
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <p className="text-xl text-red-500">{error}</p>
      </div>
    );

  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,#e0c3fc,#f8d3e3,#fdfbfb)] py-12 font-sans text-gray-800">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/50">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-8 text-center">Edit Post</h1>
          <form onSubmit={handleUpdate} className="space-y-6">
            <div>
              <label htmlFor="title" className="block text-lg font-semibold text-gray-700 mb-2">
                Title
              </label>
              <input
                id="title"
                name="title"
                type="text"
                value={post.title}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
              />
            </div>
            <div>
              <label htmlFor="content" className="block text-lg font-semibold text-gray-700 mb-2">
                Content
              </label>
              <textarea
                id="content"
                name="content"
                rows="10"
                value={post.content}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all resize-none"
              ></textarea>
            </div>
            <div className="flex justify-end items-center gap-4">
              {updateMessage && (
                <p className={`font-semibold ${updateMessage.includes("success") ? "text-green-600" : "text-red-600"}`}>
                  {updateMessage}
                </p>
              )}
              <button
                type="submit"
                disabled={isUpdating}
                className={`px-6 py-3 rounded-full font-bold text-white transition-colors duration-200 shadow-lg ${
                  isUpdating
                    ? "bg-purple-300 cursor-not-allowed"
                    : "bg-purple-600 hover:bg-purple-700"
                }`}
              >
                {isUpdating ? "Updating..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditPost; 