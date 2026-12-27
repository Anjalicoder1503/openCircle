const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const getAuthHeaders = (isFormData = false) => {
  const token = localStorage.getItem("token");
  return {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const handleResponse = async (res) => {
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Something went wrong");
  }
  return data;
};

export const api = {
  // AUTH
  sendRegisterOTP: async (email) => {
    const res = await fetch(`${API_BASE_URL}/auth/send-register-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    return handleResponse(res);
  },

  resendRegisterOTP: async (email) => {
    const res = await fetch(`${API_BASE_URL}/auth/resend-register-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    return handleResponse(res);
  },

  register: async (username, email, password, otp) => {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, password, otp }),
    });
    return handleResponse(res);
  },

  login: async (email, password) => {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    return handleResponse(res);
  },

  sendForgotOTP: async (email) => {
    const res = await fetch(`${API_BASE_URL}/auth/forgot-password/send-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    return handleResponse(res);
  },

  resendForgotOTP: async (email) => {
    const res = await fetch(`${API_BASE_URL}/auth/forgot-password/resend-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    return handleResponse(res);
  },

  verifyForgotOTP: async (email, otp) => {
    const res = await fetch(`${API_BASE_URL}/auth/forgot-password/verify-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, otp }),
    });
    return handleResponse(res);
  },

  resetPassword: async (email, password) => {
    const res = await fetch(`${API_BASE_URL}/auth/forgot-password/reset`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    return handleResponse(res);
  },

  getMe: async () => {
    const res = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  updateProfile: async (data) => {
    const isFormData = data instanceof FormData;
    const res = await fetch(`${API_BASE_URL}/auth/profile`, {
      method: "PUT",
      headers: getAuthHeaders(isFormData),
      body: isFormData ? data : JSON.stringify(data),
    });
    return handleResponse(res);
  },

  // POSTS
  getPosts: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE_URL}/posts?${query}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  getPostById: async (id) => {
    const res = await fetch(`${API_BASE_URL}/posts/${id}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  createPost: async (formData) => {
    const res = await fetch(`${API_BASE_URL}/posts`, {
      method: "POST",
      headers: getAuthHeaders(true),
      body: formData,
    });
    return handleResponse(res);
  },

  updatePost: async (id, data) => {
    const isFormData = data instanceof FormData;
    const res = await fetch(`${API_BASE_URL}/posts/${id}`, {
      method: "PUT",
      headers: getAuthHeaders(isFormData),
      body: isFormData ? data : JSON.stringify(data),
    });
    return handleResponse(res);
  },

  deletePost: async (id) => {
    const res = await fetch(`${API_BASE_URL}/posts/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  votePost: async (id, type) => {
    const res = await fetch(`${API_BASE_URL}/posts/${id}/vote`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ type }),
    });
    return handleResponse(res);
  },

  savePost: async (id) => {
    const res = await fetch(`${API_BASE_URL}/posts/${id}/save`, {
      method: "POST",
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  getSavedPosts: async () => {
    const res = await fetch(`${API_BASE_URL}/posts/saved/all`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  // COMMUNITIES
  getCommunities: async (search = "") => {
    const query = search ? `?search=${encodeURIComponent(search)}` : "";
    const res = await fetch(`${API_BASE_URL}/communities${query}`);
    return handleResponse(res);
  },

  getCommunityByName: async (name) => {
    const res = await fetch(`${API_BASE_URL}/communities/${name}`);
    return handleResponse(res);
  },

  createCommunity: async (data) => {
    const res = await fetch(`${API_BASE_URL}/communities`, {
      method: "POST",
      headers: getAuthHeaders(true),
      body: data,
    });
    return handleResponse(res);
  },

  joinCommunity: async (name) => {
    const res = await fetch(`${API_BASE_URL}/communities/${name}/join`, {
      method: "POST",
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  leaveCommunity: async (name) => {
    const res = await fetch(`${API_BASE_URL}/communities/${name}/leave`, {
      method: "POST",
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  // COMMENTS
  getCommentsByPost: async (postId) => {
    const res = await fetch(`${API_BASE_URL}/comments/post/${postId}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  createComment: async (commentData) => {
    const res = await fetch(`${API_BASE_URL}/comments`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(commentData),
    });
    return handleResponse(res);
  },

  deleteComment: async (id) => {
    const res = await fetch(`${API_BASE_URL}/comments/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  voteComment: async (id, type) => {
    const res = await fetch(`${API_BASE_URL}/comments/${id}/vote`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ type }),
    });
    return handleResponse(res);
  },

  // CHAT SYSTEM
  getChatMessages: async (chatType, recipientId, communityName) => {
    const query = new URLSearchParams({
      chatType,
      recipientId: recipientId || "",
      communityName: communityName || "",
    }).toString();
    const res = await fetch(`${API_BASE_URL}/chat/messages?${query}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  getChatUsers: async () => {
    const res = await fetch(`${API_BASE_URL}/chat/users`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  // USERS & PROFILE
  getTopContributors: async () => {
    const res = await fetch(`${API_BASE_URL}/users/top-contributors`);
    return handleResponse(res);
  },

  // REPORTS
  createReport: async (reportData) => {
    const res = await fetch(`${API_BASE_URL}/reports`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(reportData),
    });
    return handleResponse(res);
  },

  getReports: async () => {
    const res = await fetch(`${API_BASE_URL}/reports`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  resolveReport: async (id, status) => {
    const res = await fetch(`${API_BASE_URL}/reports/${id}`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify({ status }),
    });
    return handleResponse(res);
  },

  // ADMIN PANEL
  getAdminStats: async () => {
    const res = await fetch(`${API_BASE_URL}/admin/stats`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  getAdminUsers: async (search = "") => {
    const query = search ? `?search=${encodeURIComponent(search)}` : "";
    const res = await fetch(`${API_BASE_URL}/admin/users${query}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  toggleBanUser: async (id) => {
    const res = await fetch(`${API_BASE_URL}/admin/users/${id}/ban`, {
      method: "PUT",
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  updateUserRole: async (id, role) => {
    const res = await fetch(`${API_BASE_URL}/admin/users/${id}/role`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify({ role }),
    });
    return handleResponse(res);
  },

  deletePostAdmin: async (id) => {
    const res = await fetch(`${API_BASE_URL}/admin/posts/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  deleteCommentAdmin: async (id) => {
    const res = await fetch(`${API_BASE_URL}/admin/comments/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  getAdminComments: async () => {
    const res = await fetch(`${API_BASE_URL}/admin/comments`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  getAdminCommunities: async () => {
    const res = await fetch(`${API_BASE_URL}/admin/communities`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  deleteCommunityAdmin: async (id) => {
    const res = await fetch(`${API_BASE_URL}/admin/communities/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },
};
