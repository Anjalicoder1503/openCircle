import { useEffect } from "react";
import { Container, Card, Spinner, Button } from "react-bootstrap";
import { useSearchParams } from "react-router-dom";
import PostCard from "../../components/PostCard";
import usePosts from "../../hooks/usePosts";

const Home = () => {
  const { posts, loading, fetchPosts } = usePosts();
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get("search");

  useEffect(() => {
    if (searchQuery) {
      fetchPosts({ search: searchQuery });
    } else {
      fetchPosts();
    }
  }, [searchQuery]);

  return (
    <Container className="py-3">
      {searchQuery && (
        <div className="d-flex align-items-center justify-content-between mb-3 bg-white p-3 rounded-3 shadow-sm">
          <span>
            Search results for: <strong>"{searchQuery}"</strong>
          </span>
          <Button variant="outline-secondary" size="sm" onClick={() => fetchPosts()}>
            Clear Search
          </Button>
        </div>
      )}

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="warning" />
          <p className="text-muted mt-2">Loading posts...</p>
        </div>
      ) : posts.length === 0 ? (
        <Card className="p-5 text-center border-0 shadow-sm rounded-3">
          <h5>No posts found</h5>
          <p className="text-muted">
            {searchQuery
              ? "No posts matched your search criteria."
              : "Be the first to publish a post!"}
          </p>
        </Card>
      ) : (
        posts.map((post) => (
          <PostCard key={post._id || post.id} post={post} />
        ))
      )}
    </Container>
  );
};

export default Home;