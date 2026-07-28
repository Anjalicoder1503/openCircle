import { FiMessageCircle, FiShare2, FiBookmark } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import VoteButtons from "./VoteButtons";
import usePosts from "../../hooks/ussePosts";
import { FaBookmark } from "react-icons/fa";

const PostActions = ({ post }) => {
  const navigate = useNavigate();
  const { toggleSavePost } = usePosts();
  const postId = post.id || post._id;
  const commentsCount = post.commentsCount ?? post.comments ?? 0;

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
          navigator.clipboard.writeText(window.location.origin + `/post/${postId}`);
          alert("Post link copied to clipboard!");
        }}
      >
        <FiShare2 />
        <span>Share</span>
      </button>

      <button
        className={`action-btn ${post.isSaved ? "saved" : ""}`}
        onClick={() => toggleSavePost(postId)}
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
    </div>
  );
};

export default PostActions;
