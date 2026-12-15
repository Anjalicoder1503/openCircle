const BASE_URL = "http://localhost:5000/api";

export const api = {
  getCommunities: async () => {
    const res = await fetch(`${BASE_URL}/communities`);

    return await res.json();
  },

  getCommunityByName: async (name) => {
    const res = await fetch(`${BASE_URL}/communities/${name}`);

    return await res.json();
  },

  createCommunity: async (data) => {
    const token = localStorage.getItem("token");

    const res = await fetch(`${BASE_URL}/communities`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: data,
    });

    const result = await res.json();

    if (!res.ok) {
      throw new Error(result.message || "Failed to create community");
    }

    return result;
  },

  joinCommunity: async (name) => {
    const token = localStorage.getItem("token");

    const res = await fetch(`${BASE_URL}/communities/${name}/join`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return await res.json();
  },
  getTopContributors: async()=>{

 const res = await fetch(
 `${API_BASE_URL}/users/top-contributors`
 );

 return handleResponse(res);

},
};
