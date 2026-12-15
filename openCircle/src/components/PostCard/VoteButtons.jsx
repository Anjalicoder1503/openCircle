import { FiArrowUp, FiArrowDown } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import usePosts from "../../hooks/usePosts";
import { useAuth } from "../../context/AuthContext";
import "./PostCard.css";

const VoteButtons = ({ post }) => {
  const { votePost } = usePosts();
  const { user } = useAuth();
  const navigate = useNavigate();
  const postId = post.id || post._id;

  const handleVote = (type) => {
    if (!user) {
      navigate("/login");
      return;
    }
    votePost(postId, type);
  };

  return (
    <div className="vote-buttons">
      <button
        className={`vote-btn ${post.userVote === "up" ? "active-up" : ""}`}
        onClick={() => handleVote("up")}
        title="Upvote"
      >
        <FiArrowUp />
      </button>

      <span className="fw-bold fs-6 mx-1">{post.votes || 0}</span>

      <button
        className={`vote-btn ${post.userVote === "down" ? "active-down" : ""}`}
        onClick={() => handleVote("down")}
        title="Downvote"
      >
        <FiArrowDown />
      </button>
    </div>
  );
};

export default VoteButtons;