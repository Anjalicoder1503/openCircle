import { createContext, useState, useEffect } from "react";
import { api } from "../../services/api";

export const PostContext = createContext();

export const PostProvider = ({ children }) => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPosts = async (params = {}) => {
    setLoading(true);
    try {
      const data = await api.getPosts(params);
      setPosts(data);
    } catch (error) {
      console.warn("Error fetching posts:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const addPost = async (newPostData) => {
    try {
      const createdPost = await api.createPost(newPostData);
      setPosts((prev) => [createdPost, ...prev]);
      return createdPost;
    } catch (error) {
      console.error("Failed to add post:", error);
      throw error;
    }
  };

  const getPostById = (id) => {
    return posts.find((post) => String(post.id || post._id) === String(id));
  };

  const votePost = async (id, type) => {
    // Optimistic UI update
    setPosts((prev) =>
      prev.map((post) => {
        if (String(post.id || post._id) !== String(id)) return post;

        let votes = post.votes;
        let userVote = post.userVote;

        if (type === "up") {
          if (userVote === "up") {
            votes -= 1;
            userVote = null;
          } else if (userVote === "down") {
            votes += 2;
            userVote = "up";
          } else {
            votes += 1;
            userVote = "up";
          }
        } else if (type === "down") {
          if (userVote === "down") {
            votes += 1;
            userVote = null;
          } else if (userVote === "up") {
            votes -= 2;
            userVote = "down";
          } else {
            votes -= 1;
            userVote = "down";
          }
        }

        return { ...post, votes, userVote };
      })
    );

    try {
      await api.votePost(id, type);
    } catch (error) {
      console.warn("Vote API sync error:", error);
    }
  };

  const toggleSavePost = (id) => {
    setPosts((prevPosts) =>
      prevPosts.map((post) =>
        String(post.id || post._id) === String(id)
          ? { ...post, isSaved: !post.isSaved }
          : post
      )
    );
  };

  return (
    <PostContext.Provider
      value={{
        posts,
        loading,
        fetchPosts,
        addPost,
        getPostById,
        votePost,
        toggleSavePost,
      }}
    >
      {children}
    </PostContext.Provider>
  );
};