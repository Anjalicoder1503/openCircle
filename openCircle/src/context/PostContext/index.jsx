import { createContext, useState, useEffect } from "react";
import { api } from "../../services/api";

export const PostContext = createContext();

export const PostProvider = ({ children }) => {
  const [posts, setPosts] = useState([]);

  const [loading, setLoading] = useState(true);

  // ==========================
  // GET POSTS
  // ==========================

  const fetchPosts = async (params = {}) => {
    try {
      setLoading(true);

      const data = await api.getPosts(params);

      setPosts(data || []);
    } catch (error) {
      console.log("Fetch posts error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  // ==========================
  // GET SINGLE POST
  // ==========================

  const getPostById = (id) => {
    return posts.find((post) => String(post._id || post.id) === String(id));
  };

  // ==========================
  // CREATE POST
  // ==========================

  const addPost = async (postData) => {
    try {
      const newPost = await api.createPost(postData);

      setPosts((prev) => [newPost, ...prev]);

      return newPost;
    } catch (error) {
      console.log("Create post error:", error);

      throw error;
    }
  };

  // ==========================
  // UPDATE POST STATE
  // ==========================

  const updatePost = (updatedPost) => {
    setPosts((prev) =>
      prev.map((post) =>
        String(post._id || post.id) ===
        String(updatedPost._id || updatedPost.id)
          ? updatedPost
          : post,
      ),
    );
  };

  // ==========================
  // VOTE POST
  // ==========================

  const votePost = async (id, type) => {
    let previousPosts = posts;

    // Optimistic update

    setPosts((prev) =>
      prev.map((post) => {
        if (String(post._id || post.id) !== String(id)) {
          return post;
        }

        let votes = post.votes || 0;

        let userVote = post.userVote;

        if (type === "up") {
          if (userVote === "up") {
            votes--;

            userVote = null;
          } else if (userVote === "down") {
            votes += 2;

            userVote = "up";
          } else {
            votes++;

            userVote = "up";
          }
        }

        if (type === "down") {
          if (userVote === "down") {
            votes++;

            userVote = null;
          } else if (userVote === "up") {
            votes -= 2;

            userVote = "down";
          } else {
            votes--;

            userVote = "down";
          }
        }

        return {
          ...post,

          votes,

          userVote,
        };
      }),
    );

    try {
      const updated = await api.votePost(id, type);

      if (updated) {
        updatePost(updated);
      }
    } catch (error) {
      console.log("Vote error:", error);

      // rollback

      setPosts(previousPosts);
    }
  };

  // ==========================
  // SAVE POST
  // ==========================

  const toggleSavePost = async (id) => {
    setPosts((prev) =>
      prev.map((post) =>
        String(post._id || post.id) === String(id)
          ? {
              ...post,
              isSaved: !post.isSaved,
            }
          : post,
      ),
    );

    try {
      await api.savePost(id);
    } catch (error) {
      console.log("Save error:", error);
    }
  };
  // ==========================
  // DELETE POST
  // ==========================

  const deletePost = async (id) => {
    try {
      await api.deletePost(id);
      setPosts((prev) =>
        prev.filter((post) => String(post._id || post.id) !== String(id))
      );
    } catch (error) {
      console.log("Delete post error:", error);
      throw error;
    }
  };

  // ==========================
  // EDIT POST
  // ==========================

  const editPost = async (id, postData) => {
    try {
      const updated = await api.updatePost(id, postData);
      updatePost(updated);
      return updated;
    } catch (error) {
      console.log("Edit post error:", error);
      throw error;
    }
  };

  return (
    <PostContext.Provider
      value={{
        posts,
        loading,
        fetchPosts,
        getPostById,
        addPost,
        editPost,
        updatePost,
        deletePost,
        votePost,
        toggleSavePost,
      }}
    >
      {children}
    </PostContext.Provider>
  );
};

