import { FiArrowUp, FiArrowDown } from "react-icons/fi";
import usePosts from "../../hooks/ussePosts";
import './PostCard.css';

const VoteButtons = ({ post }) => {
  const { votePost } = usePosts();
  const postId = post.id || post._id;

  return (
    <div className="vote-buttons">
      <button
        className={`vote-btn ${post.userVote === "up" ? "active-up" : ""}`}
        onClick={() => votePost(postId, "up")}
      >
        <FiArrowUp />
      </button>

      <span className="fw-bold fs-6 mx-1">{post.votes || 0}</span>

      <button
        className={`vote-btn ${post.userVote === "down" ? "active-down" : ""}`}
        onClick={() => votePost(postId, "down")}
      >
        <FiArrowDown />
      </button>
    </div>
  );
};

export default VoteButtons;