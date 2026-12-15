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
      setComments(data || []);
    } catch (error) {
      console.warn("Failed to fetch comments:", error);
    } finally {
      setLoading(false);
    }
  };

  const addComment = async (postId, text, parentId = null) => {
    try {
      const newComment = await api.createComment({ postId, content: text, parentComment: parentId });
      setComments((prev) => [newComment, ...prev]);
      return newComment;
    } catch (error) {
      console.error("Failed to post comment:", error);
      throw error;
    }
  };

  const deleteComment = async (id) => {
    try {
      await api.deleteComment(id);
      setComments((prev) =>
        prev.filter((c) => String(c.id || c._id) !== String(id))
      );
    } catch (error) {
      console.error("Failed to delete comment:", error);
      throw error;
    }
  };

  const voteComment = async (id, type) => {
    try {
      const updated = await api.voteComment(id, type);
      setComments((prev) =>
        prev.map((c) =>
          String(c.id || c._id) === String(id) ? updated : c
        )
      );
    } catch (error) {
      console.error("Failed to vote comment:", error);
    }
  };

  return (
    <CommentContext.Provider
      value={{
        comments,
        loading,
        fetchCommentsForPost,
        addComment,
        deleteComment,
        voteComment,
      }}
    >
      {children}
    </CommentContext.Provider>
  );
};

export default CommentContext;