import { useState, useEffect } from "react";
import { Container, Card, Spinner, Alert } from "react-bootstrap";
import PostCard from "../../components/PostCard";
import { api } from "../../services/api";

const SavedPosts = () => {
  const [savedPosts, setSavedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchSavedPosts = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await api.getSavedPosts();
      setSavedPosts(data || []);
    } catch (err) {
      setError(err.message || "Failed to load saved posts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSavedPosts();
  }, []);

  return (
    <Container className="py-3">
      <h3 className="fw-bold mb-3">Saved Posts</h3>

      {error && <Alert variant="danger">{error}</Alert>}

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="warning" />
          <p className="text-muted mt-2">Loading saved posts...</p>
        </div>
      ) : savedPosts.length === 0 ? (
        <Card className="p-5 text-center border-0 shadow-sm rounded-3">
          <h5>No saved posts yet</h5>
          <p className="text-muted">
            Click the "Save" bookmark button on any post to store it here.
          </p>
        </Card>
      ) : (
        savedPosts.map((post) => (
          <PostCard key={post.id || post._id} post={post} />
        ))
      )}
    </Container>
  );
};

export default SavedPosts;