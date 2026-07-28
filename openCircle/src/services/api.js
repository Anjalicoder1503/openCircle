const API_BASE_URL = "http://localhost:5000/api";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const api = {
  // Auth API
  sendOtp: async (email) => {
    const res = await fetch(`${API_BASE_URL}/auth/send-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to send OTP");
    return data;
  },

  verifyOtp: async (email, otp) => {
    const res = await fetch(`${API_BASE_URL}/auth/verify-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, otp }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "OTP verification failed");
    return data;
  },

  login: async (email, password) => {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Login failed");
    return data;
  },

  register: async (username, email, password) => {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Registration failed");
    return data;
  },

  getMe: async () => {
    const res = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) return null;
    return await res.json();
  },

  // Posts API
  getPosts: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE_URL}/posts?${query}`);
    if (!res.ok) throw new Error("Failed to load posts");
    return await res.json();
  },

  getPostById: async (id) => {
    const res = await fetch(`${API_BASE_URL}/posts/${id}`);
    if (!res.ok) throw new Error("Failed to load post");
    return await res.json();
  },

  createPost: async (postData) => {
    const res = await fetch(`${API_BASE_URL}/posts`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(postData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to create post");
    return data;
  },

  votePost: async (id, type) => {
    const res = await fetch(`${API_BASE_URL}/posts/${id}/vote`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ type }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error("Vote failed");
    return data;
  },

  // Communities API
  getCommunities: async () => {
    const res = await fetch(`${API_BASE_URL}/communities`);
    if (!res.ok) throw new Error("Failed to load communities");
    return await res.json();
  },

  getCommunityByName: async (name) => {
    const res = await fetch(`${API_BASE_URL}/communities/${name}`);
    if (!res.ok) throw new Error("Community not found");
    return await res.json();
  },

  joinCommunity: async (name) => {
    const res = await fetch(`${API_BASE_URL}/communities/${name}/join`, {
      method: "POST",
      headers: getAuthHeaders(),
    });
    return await res.json();
  },

  createCommunity: async (commData) => {
    const res = await fetch(`${API_BASE_URL}/communities`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(commData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to create community");
    return data;
  },

  // Comments API
  getCommentsByPost: async (postId) => {
    const res = await fetch(`${API_BASE_URL}/comments/post/${postId}`);
    if (!res.ok) throw new Error("Failed to load comments");
    return await res.json();
  },

  createComment: async (commentData) => {
    const res = await fetch(`${API_BASE_URL}/comments`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(commentData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to create comment");
    return data;
  },
};
