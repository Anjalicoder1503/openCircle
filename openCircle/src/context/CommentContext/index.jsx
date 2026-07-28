import { createContext, useState } from "react";
import { api } from "../../services/api";

const CommentContext = createContext();

export const CommentProvider = ({ children }) => {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchCommentsForPost = async (postId) => {
    setLoading(true);
    try {
      const data = await api.getCommentsByPost(postId);
      setComments(data);
    } catch (error) {
      console.warn("Failed to fetch comments:", error);
    } finally {
      setLoading(false);
    }
  };

  const addComment = async (postId, text, parentId = null) => {
    try {
      const newComment = await api.createComment({ postId, content: text, parentId });
      setComments((prev) => [newComment, ...prev]);
      return newComment;
    } catch (error) {
      console.error("Failed to post comment:", error);
      throw error;
    }
  };

  const getCommentsByPostId = (postId) => {
    return comments.filter(
      (comment) => String(comment.postId) === String(postId)
    );
  };

  const deleteComment = (id) => {
    setComments((prev) =>
      prev.filter((comment) => String(comment.id) !== String(id))
    );
  };

  return (
    <CommentContext.Provider
      value={{
        comments,
        loading,
        fetchCommentsForPost,
        addComment,
        getCommentsByPostId,
        deleteComment,
      }}
    >
      {children}
    </CommentContext.Provider>
  );
};

export default CommentContext;