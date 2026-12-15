import { useState } from "react";
import { Container, Card, Badge, Button } from "react-bootstrap";
import { FiEdit2, FiShield } from "react-icons/fi";
import PostCard from "../../components/PostCard";
import usePosts from "../../hooks/usePosts";
import { useAuth } from "../../context/AuthContext";
import EditProfileModal from "../../components/EditProfileModal";

const Profile = () => {
  const { posts } = usePosts();
  const { user } = useAuth();
  const [showEditModal, setShowEditModal] = useState(false);

  const username = user?.username || "Guest";
  const currentUserId = (user?.id || user?._id)?.toString();

  const userPosts = posts.filter((post) => {
    const authorId = typeof post.author === "object" ? (post.author?._id || post.author?.id) : post.author;
    const authorUsername = typeof post.author === "object" ? post.author?.username : post.author;
    return (
      (currentUserId && authorId && String(currentUserId) === String(authorId)) ||
      (user?.username && authorUsername && user.username === authorUsername)
    );
  });

  return (
    <Container className="py-3">
      <Card className="mb-4 profile-card border-0 shadow-sm rounded-3">
        <Card.Body className="d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center gap-3">
            <img
              src={
                user?.avatar ||
                `https://api.dicebear.com/7.x/bottts/svg?seed=${username}`
              }
              alt="User avatar"
              style={{ width: "72px", height: "72px", borderRadius: "50%", objectFit: "cover" }}
            />
            <div>
              <div className="d-flex align-items-center gap-2">
                <h3 className="fw-bold mb-0">u/{username}</h3>
                {user?.role === "admin" && (
                  <Badge bg="warning" text="dark" className="fw-bold d-flex align-items-center gap-1">
                    <FiShield /> Admin
                  </Badge>
                )}
              </div>
              <p className="text-muted small mb-1">{user?.email || "Not logged in"}</p>
              {user?.bio && <p className="small text-secondary mb-2">{user.bio}</p>}
              <div className="d-flex gap-2 align-items-center">
                <Badge bg="warning" className="text-dark fw-bold">
                  {user?.karma || 1} Karma
                </Badge>
                <Badge bg="secondary">{userPosts.length} Posts</Badge>
              </div>
            </div>
          </div>

          <Button
            variant="outline-secondary"
            size="sm"
            className="rounded-pill px-3 fw-bold d-flex align-items-center gap-1"
            onClick={() => setShowEditModal(true)}
          >
            <FiEdit2 /> Edit Profile
          </Button>
        </Card.Body>
      </Card>

      <h4 className="mb-3 fw-bold">My Posts</h4>

      {userPosts.length === 0 ? (
        <p className="text-muted bg-white p-4 rounded-3 shadow-sm text-center">
          No posts created yet. Click "Create" in the top bar to publish a post!
        </p>
      ) : (
        userPosts.map((post) => (
          <PostCard key={post.id || post._id} post={post} />
        ))
      )}

      {/* Edit Profile Modal */}
      {showEditModal && (
        <EditProfileModal
          show={showEditModal}
          onHide={() => setShowEditModal(false)}
        />
      )}
    </Container>
  );
};

export default Profile;