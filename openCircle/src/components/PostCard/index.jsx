import { Card } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import './PostCard.css';
import PostHeader from "./PostHeader";
import PostContent from "./PostContent";
import PostImage from "./PostImage";
import PostActions from "./PostActions";

const PostCard = ({ post }) => {
  const navigate = useNavigate();
  const postId = post.id || post._id;

  return (
    <Card className="post-card mb-3 shadow-sm border-0 rounded-3">
      <div
        onClick={() => navigate(`/post/${postId}`)}
        style={{ cursor: "pointer" }}
      >
        <PostHeader community={post.community} author={post.author || post.username || "anonymous"} />
        <PostContent title={post.title} description={post.description} />
        {post.image && <PostImage image={post.image} />}
      </div>
      <PostActions post={post} />
    </Card>
  );
};

export default PostCard;
