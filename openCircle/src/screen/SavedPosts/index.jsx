import { Container } from "react-bootstrap";
import PostCard from "../../components/PostCard";
import usePosts from "../../hooks/ussePosts";

const SavedPosts = () => {
  const { posts } = usePosts();

  const savedPosts = posts.filter(
    (post) => post.isSaved
  );

  return (
    <Container>
      <h3 className="mb-3">
        Saved Posts
      </h3>

      {savedPosts.length === 0 ? (
        <p className="text-muted">
          No saved posts yet
        </p>
      ) : (
        savedPosts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
          />
        ))
      )}
    </Container>
  );
};

export default SavedPosts;