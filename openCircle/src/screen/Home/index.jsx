import { Container } from "react-bootstrap";
import PostCard from "../../components/PostCard";
import usePosts from "../../hooks/ussePosts";

const Home = () => {
  const { posts } = usePosts();
  return (
    <Container>
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
        />
      ))}
    </Container>
  );
};

export default Home;