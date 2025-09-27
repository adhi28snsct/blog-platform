import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import API from "../services/api";

const PostCard = ({ post, currentUser, onPostDeleted }) => {
  const navigate = useNavigate();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [showErrorMessage, setShowErrorMessage] = useState(false);

  const isOwner = currentUser?._id === post.author._id;
  const isAdmin = currentUser?.role === "admin";

  const handleDeleteClick = () => {
    setShowConfirmModal(true);
  };

  const handleConfirmDelete = async () => {
    setShowConfirmModal(false);
    try {
      await API.delete(`/posts/${post._id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      setShowSuccessMessage(true);
      setTimeout(() => {
        setShowSuccessMessage(false);
      }, 3000); // Hide success message after 3 seconds

      if (onPostDeleted) {
        onPostDeleted(post._id);
      }
    } catch (err) {
      console.error("Delete failed:", err);
      // Check for an unauthorized error
      if (err.response && err.response.status === 401) {
        // Redirect to login if the token is invalid or expired
        navigate('/login');
      } else {
        // Show a general error message for other failures
        setShowErrorMessage(true);
        setTimeout(() => {
          setShowErrorMessage(false);
        }, 3000);
      }
    }
  };

  const handleCancelDelete = () => {
    setShowConfirmModal(false);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 flex flex-col transition-transform hover:scale-[1.02] hover:shadow-2xl duration-200">
      {/* Success Message */}
      {showSuccessMessage && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-green-500 text-white px-6 py-2 rounded-full shadow-lg z-50 animate-fade-in-out">
          Post deleted successfully
        </div>
      )}

      {/* Error Message */}
      {showErrorMessage && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-red-500 text-white px-6 py-2 rounded-full shadow-lg z-50 animate-fade-in-out">
          Failed to delete post
        </div>
      )}

      {/* Post Image */}
      {post.imageUrl && (
        <img
          src={post.imageUrl}
          alt={post.title}
          className="w-full h-48 object-cover rounded-lg mb-4"
        />
      )}

      {/* Post Title */}
      <h3 className="text-2xl font-bold mb-2 text-gray-800">{post.title}</h3>

      {/* Post Content Preview */}
      <p className="text-gray-600 line-clamp-3 mb-4">{post.content}</p>

      {/* Read More Link */}
      <Link
        to={`/posts/${post._id}`}
        className="mt-auto text-purple-600 hover:underline font-medium"
      >
        Read more →
      </Link>

      {/* Actions (Edit / Delete) */}
      {(isOwner || isAdmin) && (
        <div className="mt-4 flex gap-6 text-sm font-medium">
          {isOwner && (
            <button
              onClick={() => navigate(`/posts/${post._id}/edit`)}
              className="text-blue-600 hover:underline"
            >
              ✏️ Edit
            </button>
          )}
          <button
            onClick={handleDeleteClick}
            className="text-red-600 hover:underline"
          >
            🗑 Delete
          </button>
        </div>
      )}

      {/* Custom Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 shadow-xl max-w-sm w-full">
            <h4 className="text-xl font-semibold mb-4 text-gray-800">Confirm Deletion</h4>
            <p className="text-gray-600 mb-6">Are you sure you want to delete this post?</p>
            <div className="flex justify-end gap-4">
              <button
                onClick={handleCancelDelete}
                className="px-4 py-2 rounded-full text-gray-700 bg-gray-200 hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-full text-white bg-red-600 hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PostCard;
