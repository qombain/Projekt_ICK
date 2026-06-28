const BASE_URL = 'http://localhost:5268/api';

const api = {
  getAuthHeaders: (token) => {
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  },

  getPosts: async (query) => {
    const queryString = new URLSearchParams(query).toString();
    const response = await fetch(`${BASE_URL}/Posts?${queryString}`);
    if (!response.ok) {
      throw new Error(`Fetch fail: ${response.statusText}`);
    }
    return await response.json();
  },

  getPost: async (id) => {
    const response = await fetch(`${BASE_URL}/Posts/${id}`);
    if (!response.ok) {
      throw new Error(`Fetch fail: ${response.statusText}`);
    }
    return await response.json();
  },

  deletePost: async (id, token) => {
    const response = await fetch(`${BASE_URL}/Posts/${id}`, {
      method: 'DELETE',
      headers: api.getAuthHeaders(token),
    });
    if (!response.ok) {
      throw new Error('Post deletion failed');
    }
    return true;
  },

  updatePost: async (id, postData, token) => {
    const response = await fetch(`${BASE_URL}/Posts/${id}`, {
        method: 'PUT',
        headers: api.getAuthHeaders(token),
        body: JSON.stringify(postData)
    });
    if (!response.ok) {
        throw new Error('Post update failed');
    }
    return await response.json();
  },

  getTags: async () => {
    const response = await fetch(`${BASE_URL}/Posts/tags`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    if (!response.ok) {
      throw new Error(`Fetch fail: ${response.statusText}`);
    }
    return await response.json();
  },

  createPost: async (postData, token) => {
    const response = await fetch(`${BASE_URL}/Posts`, {
      method: 'POST',
      headers: api.getAuthHeaders(token),
      body: JSON.stringify(postData)
    });
    if (!response.ok) {
      throw new Error('Post creation failed');
    }
    return await response.json();
  },

  uploadFile: async (file, token) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${BASE_URL}/Posts/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error('File upload failed with status:', response.status, 'and body:', errorBody);
      throw new Error('File upload failed');
    }
    return await response.json();
  },

  getComments: async (postId) => {
    const response = await fetch(`${BASE_URL}/Posts/${postId}/comments`);
    if (!response.ok) {
        throw new Error(`Failed to fetch comments: ${response.statusText}`);
    }
    // If the response is OK but has no content, return an empty array.
    const contentType = response.headers.get("content-type");
    if (response.status === 204 || !contentType || !contentType.includes("application/json")) {
        return [];
    }
    return await response.json();
  },

  addComment: async (postId, commentData, token) => {
    const response = await fetch(`${BASE_URL}/Posts/${postId}/comments`, {
        method: 'POST',
        headers: api.getAuthHeaders(token),
        body: JSON.stringify(commentData),
    });
    if (!response.ok) {
        const errorBody = await response.text();
        console.error("Error adding comment:", errorBody);
        throw new Error('Failed to add comment');
    }
    return await response.json();
  },

  deleteComment: async (commentId, token) => {
    const response = await fetch(`${BASE_URL}/Posts/comments/${commentId}`, {
      method: 'DELETE',
      headers: api.getAuthHeaders(token),
    });
    if (!response.ok) {
      throw new Error('Comment deletion failed');
    }
    return true;
  }
};

export default api;
