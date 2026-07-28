import { Container, Card, Badge } from "react-bootstrap";
import PostCard from "../../components/PostCard";
import usePosts from "../../hooks/ussePosts";
import { useAuth } from "../../context/AuthContext";

const Profile = () => {
  const { posts } = usePosts();
  const { user } = useAuth();

  const username = user?.username || "Guest";
  const userPosts = posts.filter(
    (post) => post.author === username || post.author === "currentUser"
  );

  return (
    <Container className="py-3">
      <Card className="mb-4 profile-card border-0 shadow-sm rounded-3">
        <Card.Body className="d-flex align-items-center gap-3">
          <img
            src={user?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${username}`}
            alt="User avatar"
            style={{ width: "64px", height: "64px", borderRadius: "50%" }}
          />
          <div>
            <h3 className="fw-bold mb-1">u/{username}</h3>
            <p className="text-muted small mb-1">{user?.email || "Not logged in"}</p>
            <div className="d-flex gap-2 align-items-center">
              <Badge bg="warning" className="text-dark fw-bold">
                {user?.karma || 1} Karma
              </Badge>
              <Badge bg="secondary">
                {userPosts.length} Posts
              </Badge>
            </div>
          </div>
        </Card.Body>
      </Card>

      <h4 className="mb-3 fw-bold">My Posts</h4>

      {userPosts.length === 0 ? (
        <p className="text-muted bg-white p-3 rounded-3 shadow-sm text-center">
          No posts created yet. Click "Create" in the top bar to publish a post!
        </p>
      ) : (
        userPosts.map((post) => (
          <PostCard key={post.id || post._id} post={post} />
        ))
      )}
    </Container>
  );
};

export default Profile;