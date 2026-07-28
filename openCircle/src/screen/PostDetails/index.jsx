import { useEffect, useState } from "react";
import { Container, Spinner } from "react-bootstrap";
import { useParams } from "react-router-dom";
import PostCard from "../../components/PostCard";
import { CommentForm, CommentList } from "../../components/Comments";
import usePosts from "../../hooks/ussePosts";
import useComments from "../../hooks/useComments";
import { api } from "../../services/api";
import "./PostDetail.css";

const PostDetails = () => {
  const { id } = useParams();
  const { getPostById } = usePosts();
  const { comments, fetchCommentsForPost, addComment, deleteComment } = useComments();

  const [post, setPost] = useState(() => getPostById(id));
  const [loading, setLoading] = useState(!post);

  useEffect(() => {
    // Sync post if missing from context
    const loadPost = async () => {
      const existing = getPostById(id);
      if (existing) {
        setPost(existing);
        setLoading(false);
      } else {
        try {
          const fetched = await api.getPostById(id);
          setPost(fetched);
        } catch (err) {
          console.warn("Failed to load post details", err);
        } finally {
          setLoading(false);
        }
      }
    };

    loadPost();
    if (id) {
      fetchCommentsForPost(id);
    }
  }, [id]);

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" variant="warning" />
      </Container>
    );
  }

  if (!post) {
    return (
      <Container className="mt-5 text-center">
        <h4>Post not found</h4>
      </Container>
    );
  }

  return (
    <Container className="post-details py-3">
      <PostCard post={post} />
      <div className="comments-section bg-white p-3 rounded-3 shadow-sm mt-3">
        <h5 className="fw-bold mb-3">Comments</h5>
        <CommentForm onSubmit={(text) => addComment(id, text)} />
        <CommentList comments={comments} onDelete={deleteComment} />
      </div>
    </Container>
  );
};

export default PostDetails;