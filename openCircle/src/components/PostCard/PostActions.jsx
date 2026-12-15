import { FiMessageCircle, FiShare2, FiBookmark, FiEdit2, FiTrash2, FiFlag } from "react-icons/fi";
import { FaBookmark } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import VoteButtons from "./VoteButtons";
import usePosts from "../../hooks/usePosts";
import { useAuth } from "../../context/AuthContext";

const PostActions = ({ post, onEdit, onDelete, onReport }) => {
  const navigate = useNavigate();
  const { toggleSavePost } = usePosts();
  const { user } = useAuth();
  const postId = post.id || post._id;
  const commentsCount = post.commentsCount ?? post.comments ?? 0;

  const currentUserId = user?.id || user?._id;
  const authorId = post.author?._id || post.author?.id || post.author;
  const authorUsername = post.author?.username || (typeof post.author === "string" ? post.author : "");

  const isAuthor =
    (currentUserId && authorId && String(currentUserId) === String(authorId)) ||
    (user?.username && authorUsername && user.username === authorUsername);

  const isAdmin = user?.role === "admin";

  return (
    <div className="post-actions">
      <VoteButtons post={post} />

      <button
        className="action-btn"
        onClick={() => navigate(`/post/${postId}`)}
      >
        <FiMessageCircle />
        <span>{commentsCount} Comments</span>
      </button>

      <button
        className="action-btn"
        onClick={() => {
          if (!user) {
            navigate("/login");
            return;
          }
          toggleSavePost(postId);
        }}
      >
        {post.isSaved ? (
          <FaBookmark style={{ color: "#ff4500" }} />
        ) : (
          <FiBookmark />
        )}
        <span style={{ color: post.isSaved ? "#ff4500" : "inherit" }}>
          {post.isSaved ? "Saved" : "Save"}
        </span>
      </button>

      {/* Edit button for Author */}
      {isAuthor && onEdit && (
        <button className="action-btn text-primary" onClick={() => onEdit(post)}>
          <FiEdit2 />
          <span>Edit</span>
        </button>
      )}

      {/* Delete button for Author or Admin */}
      {(isAuthor || isAdmin) && onDelete && (
        <button className="action-btn text-danger" onClick={() => onDelete(postId)}>
          <FiTrash2 />
          <span>Delete</span>
        </button>
      )}

      {/* Report button for non-authors */}
      {!isAuthor && user && onReport && (
        <button className="action-btn text-secondary" onClick={() => onReport(postId)}>
          <FiFlag />
          <span>Report</span>
        </button>
      )}
    </div>
  );
};

export default PostActions;
