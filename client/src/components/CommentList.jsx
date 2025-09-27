import CommentItem from './CommentItem';

const CommentList = ({ postId, comments, currentUserId, setComments }) => {
  const handleUpdate = (id, action, updatedComment = null) => {
    if (action === 'delete') {
      setComments((prev) => prev.filter((c) => c._id !== id));
    } else if (action === 'edit') {
      setComments((prev) =>
        prev.map((c) => (c._id === id ? updatedComment : c))
      );
    }
  };

  return (
    <div>
      <h3 className="text-xl font-semibold mb-4">Comments ({comments.length})</h3>
      {comments.map((comment) => (
        <CommentItem
          key={comment._id}
          postId={postId}
          comment={comment}
          currentUserId={currentUserId}
          onUpdate={handleUpdate}
        />
      ))}
    </div>
  );
};

export default CommentList;